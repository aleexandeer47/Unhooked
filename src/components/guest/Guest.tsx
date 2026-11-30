"use client";

import { Check, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { claimGuest } from "@/app/actions/guest";
import { useT } from "@/components/i18n/LangProvider";
import { dayKey } from "@/lib/dayKey";
import { GUEST_LESSONS } from "@/lib/guest";
import { LAUNCH_DISCOUNT } from "@/lib/sales";
import { clearGuest, readGuestRaw, useGuest } from "./store";

const noop = () => () => {};
// El descuento de lanzamiento se anuncia hasta que termina. En el servidor no se muestra (no hay reloj al prerenderizar).
const usePromo = () => useSyncExternalStore(noop, () => Date.now() < LAUNCH_DISCOUNT.until.getTime(), () => false);

const registerHref = (next: string) => `/registro?next=${encodeURIComponent(next)}`;

/** Cuánto falta para el descuento de lanzamiento (nada si ya pasó). */
function PromoBar({ xp }: { xp: number }) {
  const t = useT();
  const promo = usePromo();
  if (!promo) return null;
  const { minXp, percent } = LAUNCH_DISCOUNT;
  return (
    <div className="mt-3">
      <div className="h-2.5 overflow-hidden rounded-full bg-desk-3" aria-hidden>
        <div className="h-full rounded-full bg-ok" style={{ width: `${Math.min(100, (xp / minXp) * 100)}%` }} />
      </div>
      <p className="mt-1.5 text-xs text-fog">
        {t(
          `${xp} de ${minXp} XP para tu ${percent}% de descuento el 4 de diciembre`,
          `${xp} of ${minXp} XP toward your ${percent}% discount on December 4`,
        )}
      </p>
    </div>
  );
}

const LATER_KEY = "ciberlearn-guest-later";
const readLater = () => {
  try {
    return localStorage.getItem(LATER_KEY) === dayKey();
  } catch {
    return false;
  }
};

/**
 * Invitación a guardar el XP, justo después de ganarlo. `gained`: el de esta actividad.
 * Con "Ahora no" no vuelve a salir ese día (salvo `always`).
 */
export function GuestSave({ gained, next, always = false, className = "" }: { gained: number; next: string; always?: boolean; className?: string }) {
  const t = useT();
  const { xp } = useGuest();
  const [later, setLater] = useState(readLater);
  if (xp === 0 || (later && !always)) return null;
  return (
    <div className={`pop-in rounded-3xl border border-brand/40 bg-field p-5 text-left ${className}`}>
      <p className="flex items-center gap-2 font-semibold text-chalk">
        <Zap className="h-5 w-5 shrink-0 text-brand" strokeWidth={2} aria-hidden />
        {gained > 0 && gained < xp
          ? t(`+${gained} XP. Ya llevas ${xp} XP sin guardar`, `+${gained} XP. You now have ${xp} unsaved XP`)
          : t(`Ganaste ${xp} XP, pero aún no están guardados`, `You earned ${xp} XP, but it isn't saved yet`)}
      </p>
      <p className="mt-1 text-sm text-graphite">
        {t("Crea tu cuenta gratis y los conservas, con tu racha y tu lugar en el ranking.", "Create your free account to keep it, along with your streak and your spot on the leaderboard.")}
      </p>
      <PromoBar xp={xp} />
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href={registerHref(next)} className="btn btn-primary h-11 px-5 text-sm">
          {t(`Guardar mis ${xp} XP`, `Save my ${xp} XP`)}
        </Link>
        {!always && (
          <button
            type="button"
            onClick={() => {
              try {
                localStorage.setItem(LATER_KEY, dayKey());
              } catch {}
              setLater(true);
            }}
            className="py-2 text-sm text-fog hover:text-chalk"
          >
            {t("Ahora no", "Not now")}
          </button>
        )}
      </div>
    </div>
  );
}

/** Panel de la ruta sin cuenta: qué lección sigue y cuánto XP hay sin guardar. */
export function GuestPathCard() {
  const t = useT();
  const { data, xp } = useGuest();
  const nextLesson = GUEST_LESSONS.find((id) => !data?.lessons[id]);
  const done = GUEST_LESSONS.filter((id) => data?.lessons[id]).length;
  return (
    <div className="rounded-3xl bg-field p-6">
      <p className="font-semibold">{nextLesson ? t("Empieza sin cuenta", "Start without an account") : t("¡Terminaste las lecciones de prueba!", "You finished the trial lessons!")}</p>
      <p className="mt-1 text-sm text-graphite">
        {nextLesson
          ? t(`Las primeras ${GUEST_LESSONS.length} lecciones están abiertas. Llevas ${done}.`, `The first ${GUEST_LESSONS.length} lessons are open. You've done ${done}.`)
          : t("Crea tu cuenta gratis para seguir bajando y no perder tu XP.", "Create your free account to keep diving and not lose your XP.")}
      </p>
      {xp > 0 && <PromoBar xp={xp} />}
      {nextLesson && (
        <Link href={`/ruta/${nextLesson}`} className="btn btn-primary mt-4 h-11 w-full">
          {done ? t("Seguir con la lección", "Continue to lesson") : t("Empezar la lección", "Start lesson")} {done + 1}
        </Link>
      )}
      <Link href={registerHref("/ruta")} className={`btn mt-3 h-11 w-full ${nextLesson ? "btn-ghost" : "btn-primary"}`}>
        {xp > 0 ? t(`Guardar mis ${xp} XP`, `Save my ${xp} XP`) : t("Crear cuenta gratis", "Sign up free")}
      </Link>
    </div>
  );
}

/** En el registro: recuerda qué se va a guardar y lo manda con el formulario. */
export function GuestFormField({ signup }: { signup: boolean }) {
  const t = useT();
  const { raw, xp } = useGuest();
  return (
    <>
      <input type="hidden" name="guest" value={raw} />
      {signup && xp > 0 && (
        <div className="rounded-2xl bg-field p-4">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Zap className="h-4 w-4 shrink-0 text-brand" strokeWidth={2} aria-hidden />
            {t(`Vas a guardar ${xp} XP`, `You're about to save ${xp} XP`)}
          </p>
          <PromoBar xp={xp} />
        </div>
      )}
    </>
  );
}

// Una sola vez por carga, aunque el encabezado se monte de nuevo
let syncing = false;

/** Con sesión: pasa a la cuenta lo que quede de este navegador y avisa cuánto XP se guardó. */
export function GuestSync() {
  const t = useT();
  const router = useRouter();
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    const raw = readGuestRaw();
    if (!raw || syncing) return;
    syncing = true;
    claimGuest(raw)
      .then((r) => {
        if (!r) return;
        clearGuest();
        if (r.xp > 0) {
          setSaved(r.xp);
          router.refresh();
        }
      })
      .catch(() => {})
      .finally(() => {
        syncing = false;
      });
  }, [router]);

  useEffect(() => {
    if (!saved) return;
    const id = setTimeout(() => setSaved(0), 7000);
    return () => clearTimeout(id);
  }, [saved]);

  if (!saved) return null;
  return (
    <p role="status" className="pop-in fixed inset-x-4 top-32 z-50 mx-auto flex w-fit items-center gap-2 rounded-full bg-ok px-5 py-3 text-sm font-semibold text-white shadow-xl lg:top-20">
      <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden />
      {t(`Guardamos tus ${saved} XP`, `We saved your ${saved} XP`)}
    </p>
  );
}
