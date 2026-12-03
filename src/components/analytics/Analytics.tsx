"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { useT } from "@/components/i18n/LangProvider";
import { LEGAL } from "@/lib/legal";
import { SITE } from "@/lib/site";

/*
 * Google Analytics (por Google Tag Manager) SOLO con permiso. Hasta que la persona acepta,
 * no se carga ningún script de Google ni se guarda ninguna cookie de analítica.
 * La decisión se guarda en este navegador y se puede cambiar desde “Preferencias de cookies” en el pie.
 */

export const CONSENT_KEY = "ciberlearn-analytics";
const EVENT = "ciberlearn-consent-change";
type Choice = "granted" | "denied" | null;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

function read(): Choice {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return "denied";
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

export function setAnalyticsConsent(choice: "granted" | "denied" | null) {
  try {
    if (choice) localStorage.setItem(CONSENT_KEY, choice);
    else localStorage.removeItem(CONSENT_KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

let loaded = false;
function loadGtm(id: string) {
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  // Snippet de Google: gtag() pone sus argumentos en dataLayer
  // Google espera el objeto `arguments`, no un arreglo
  const gtag: (...args: unknown[]) => void = function () {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
  gtag("js", new Date());
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

/** true mientras el aviso de cookies está en pantalla (para que otros avisos flotantes esperen su turno). */
export function useCookieNoticeOpen() {
  const choice = useSyncExternalStore(subscribe, read, () => "denied" as Choice);
  return process.env.NODE_ENV === "production" && !!SITE.gtmId && choice === null;
}

/** Aviso de cookies + carga de Google Tag Manager cuando hay permiso (solo en producción). */
export function Analytics() {
  const t = useT();
  const choice = useSyncExternalStore(subscribe, read, () => "denied" as Choice);
  const id = SITE.gtmId;
  const active = process.env.NODE_ENV === "production" && !!id;

  useEffect(() => {
    if (active && choice === "granted") loadGtm(id);
  }, [active, choice, id]);

  // Si la persona retira el permiso, se recarga la página para que Google deje de medir
  useEffect(() => {
    if (choice === "denied" && loaded) window.location.reload();
  }, [choice]);

  if (!active || choice !== null) return null;

  return (
    <div
      role="dialog"
      aria-label={t("Aviso de cookies", "Cookie notice")}
      // Barra delgada abajo: no tapa el contenido (en celular ocupa una franja; en computadora, una esquina)
      className="fixed inset-x-0 bottom-0 z-50 flex items-center gap-3 border-t border-desk-line bg-desk-2/95 px-4 py-2.5 shadow-2xl backdrop-blur sm:inset-x-auto sm:bottom-4 sm:left-4 sm:max-w-md sm:rounded-2xl sm:border"
    >
      <p className="min-w-0 flex-1 text-xs leading-snug text-graphite">
        {t("Usamos Google Analytics solo si aceptas.", "We use Google Analytics only if you accept.")}{" "}
        <Link href={LEGAL.cookies.path} className="font-medium text-chalk underline underline-offset-2">
          {t("Más info", "Learn more")}
        </Link>
      </p>
      <div className="flex shrink-0 gap-1.5">
        <button type="button" onClick={() => setAnalyticsConsent("denied")} className="btn btn-ghost h-9 px-3 text-xs">
          {t("Rechazar", "Reject")}
        </button>
        <button type="button" onClick={() => setAnalyticsConsent("granted")} className="btn btn-primary h-9 px-3 text-xs">
          {t("Aceptar", "Accept")}
        </button>
      </div>
    </div>
  );
}

/** Enlace del pie para volver a decidir. */
export function CookiePrefsLink() {
  const t = useT();
  if (!SITE.gtmId) return null;
  return (
    <button type="button" onClick={() => setAnalyticsConsent(null)} className="font-medium text-chalk hover:text-brand">
      {t("Preferencias de cookies", "Cookie preferences")}
    </button>
  );
}
