"use client";

import { Download, Share, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useCookieNoticeOpen } from "@/components/analytics/Analytics";
import { useT } from "@/components/i18n/LangProvider";

/** Registra el service worker (solo en producción: en desarrollo estorbaría a la recarga en caliente). */
export function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const noSubscribe = () => () => {};
const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
// iPadOS se presenta como Mac: se distingue por la pantalla táctil
const isIos = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isMobile = () =>
  isIos() || /Android|Mobi|Tablet|Silk|Kindle/i.test(navigator.userAgent) || window.matchMedia("(pointer: coarse)").matches;

/** Estado compartido de la instalación: Android/Chrome usan el aviso del navegador; en iPhone/iPad se explica cómo. */
function useInstall() {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [justInstalled, setJustInstalled] = useState(false);
  // En el servidor se asume “instalada” para no mostrar nada hasta saberlo en el navegador
  const standalone = useSyncExternalStore(noSubscribe, isStandalone, () => true);
  const ios = useSyncExternalStore(noSubscribe, isIos, () => false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as InstallEvent);
    };
    const onInstalled = () => setJustInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const available = !(standalone || justInstalled) && (!!evt || ios);
  /** Abre el aviso del navegador. Devuelve false si hay que mostrar la ayuda de iPhone. */
  const install = async () => {
    if (!evt) return false;
    await evt.prompt();
    const r = await evt.userChoice;
    if (r.outcome === "accepted") setJustInstalled(true);
    setEvt(null);
    return true;
  };
  return { available, install };
}

function IosHelp({ onClose, className }: { onClose: () => void; className: string }) {
  const t = useT();
  return (
    <span role="dialog" className={`z-40 block w-72 rounded-2xl border border-desk-line bg-desk-2 p-4 text-left text-sm text-graphite shadow-xl ${className}`}>
      <button type="button" onClick={onClose} className="absolute right-2 top-2 p-1 text-fog" aria-label={t("Cerrar", "Close")}>
        <X className="h-4 w-4" aria-hidden />
      </button>
      {t("Toca ", "Tap ")}
      <Share className="inline h-4 w-4 align-[-3px]" aria-hidden /> <strong>{t("Compartir", "Share")}</strong>{" "}
      {t("en Safari y luego ", "in Safari and then ")}
      <strong>{t("“Agregar a inicio”", "“Add to Home Screen”")}</strong>.
    </span>
  );
}

/** Botón “Instalar app” del menú y la cabecera. */
export function InstallApp({ className = "" }: { className?: string }) {
  const t = useT();
  const { available, install } = useInstall();
  const [help, setHelp] = useState(false);
  if (!available) return null;

  return (
    <span className="relative">
      <button
        type="button"
        onClick={async () => {
          if (!(await install())) setHelp((h) => !h);
        }}
        className={className || "font-medium text-chalk hover:text-brand"}
      >
        <Download className="mr-1 inline h-4 w-4 align-[-3px]" aria-hidden />
        {t("Instalar app", "Install app")}
      </button>
      {help && <IosHelp onClose={() => setHelp(false)} className="absolute bottom-full left-0 mb-2" />}
    </span>
  );
}

// Si la persona cierra la burbuja, no vuelve a salir en una semana
const DISMISS_KEY = "unhooked-install-bubble";
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000;
const wasDismissed = () => {
  try {
    return Date.now() - Number(localStorage.getItem(DISMISS_KEY) || 0) < DISMISS_MS;
  } catch {
    return false;
  }
};
// Con o sin /es o /en delante. Pantallas con su propia barra de abajo (lecciones, simulador) o que no son para el público
const HIDE_ON = /^(?:\/(?:es|en))?\/(?:ruta\/[^/]+|simulador|simulacro|admin|pago|empresa\/informe)/;

/** Burbuja flotante abajo a la derecha, solo en celulares y tabletas. */
export function InstallBubble() {
  const t = useT();
  const pathname = usePathname();
  const { available, install } = useInstall();
  const mobile = useSyncExternalStore(noSubscribe, isMobile, () => false);
  const cookieOpen = useCookieNoticeOpen();
  const [dismissed, setDismissed] = useState(true);
  const [help, setHelp] = useState(false);

  // Aparece un momento después de cargar para no tapar la primera impresión
  useEffect(() => {
    if (wasDismissed()) return;
    const id = setTimeout(() => setDismissed(false), 2500);
    return () => clearTimeout(id);
  }, []);

  if (!available || !mobile || dismissed || cookieOpen || HIDE_ON.test(pathname)) return null;

  const close = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {}
    setDismissed(true);
  };

  return (
    <div className="pop-in fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 flex flex-col items-end gap-2">
      {help && <IosHelp onClose={() => setHelp(false)} className="relative" />}
      <div className="flex items-center gap-1 rounded-full bg-brand py-1 pl-1 pr-1 text-white shadow-[0_12px_30px_-8px_rgba(37,99,235,.6)]">
        <button
          type="button"
          onClick={async () => {
            if (!(await install())) setHelp((h) => !h);
          }}
          className="flex items-center gap-2 rounded-full py-2 pl-3 pr-2 text-sm font-semibold"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white/20">
            <Download className="h-4 w-4" aria-hidden />
          </span>
          {t("Descargar app móvil", "Get the mobile app")}
        </button>
        <button type="button" onClick={close} className="grid h-8 w-8 place-items-center rounded-full text-white/80 hover:bg-white/15" aria-label={t("Cerrar", "Close")}>
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
