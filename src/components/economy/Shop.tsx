"use client";

import { Crown, Gem, Heart, HeartPulse, Infinity as InfinityIcon, Sparkles, Timer } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState, type CSSProperties } from "react";
import { useFormStatus } from "react-dom";
import { buyGold, buyItem } from "@/app/actions/shop";
import { useClosedLabel, useSalesOpen } from "@/components/billing/SalesSoon";
import { ConsentChecks } from "@/components/legal/ConsentChecks";
import { Hearts } from "@/components/path/Hearts";
import { ChestArt } from "@/components/path/Chest";
import { MentorAvatar } from "@/components/path/Mentors";
import { GOLD, GOLD_PACKS, SHOP, type ShopItem } from "@/lib/economy";
import { LOCALE, type Lang } from "@/lib/i18n";
import type { LivesView } from "@/lib/lives";
import { sfx } from "@/lib/sfx";
import { Coin, GoldAmount } from "./Gold";

type Account = { gold: number; lives: LivesView; proUntil: string | null; infiniteUntil: string | null } | null;

const ICON: Record<string, typeof Heart> = {
  vida: Heart,
  "vidas-llenas": HeartPulse,
  "vidas-infinitas-1d": InfinityIcon,
  "pro-1d": Sparkles,
  "pro-3d": Gem,
  "pro-90d": Crown,
};

function PayButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  const open = useSalesOpen();
  const closed = useClosedLabel();
  return (
    <button type="submit" disabled={pending || !open} className="btn btn-primary h-12 w-full px-6 disabled:opacity-60">
      {!open ? closed : pending ? pendingLabel : label}
    </button>
  );
}

export function Shop({ lang, account }: { lang: Lang; account: Account }) {
  const t = (es: string, en: string) => (lang === "en" ? en : es);
  const [gold, setGold] = useState(account?.gold ?? 0);
  const [lives, setLives] = useState(account?.lives ?? null);
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; text: string; key: number } | null>(null);
  const [pack, setPack] = useState<string>("oro-2800");
  // Cada aviso con su propia clave, para que vuelva a animarse aunque repita el texto
  const toastN = useRef(0);
  const error = useSearchParams().get("error");
  const date = (iso: string) => new Date(iso).toLocaleString(LOCALE[lang], { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });

  const buy = async (item: ShopItem) => {
    if (!account || busy) return;
    setBusy(item.id);
    const r = await buyItem(item.id).catch(() => null);
    setBusy(null);
    if (!r) return setToast({ ok: false, text: t("Algo salió mal. Intenta de nuevo.", "Something went wrong. Try again."), key: ++toastN.current });
    if (r.ok) {
      sfx.complete();
      setGold(r.gold);
      if (r.lives) setLives(r.lives);
      setToast({ ok: true, text: r.message, key: ++toastN.current });
      // Pro y vidas infinitas cambian lo que se ve en toda la app: se recarga la página
      if (item.effect.kind === "pro" || item.effect.kind === "infinite-lives") setTimeout(() => window.location.reload(), 1600);
    } else {
      if (typeof r.gold === "number") setGold(r.gold);
      setToast({ ok: false, text: r.error, key: ++toastN.current });
    }
  };

  const top = SHOP.find((x) => x.top)!;
  const rest = SHOP.filter((x) => !x.top);

  return (
    <div className="mx-auto max-w-[1100px]">
      {/* Encabezado con Nuri y el saldo */}
      <div className="grid items-center gap-6 rounded-3xl bg-[linear-gradient(160deg,#0c6e9e,#06243b)] p-6 text-white sm:grid-cols-[auto_1fr_auto] sm:p-8">
        <MentorAvatar id="nuri" className="h-24 w-24" bob />
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#7dd3fc]">{t("La tienda de Nuri", "Nuri's shop")}</span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl">{t("Cambia tu oro por tesoros", "Trade your gold for treasure")}</h1>
          <p className="mt-2 max-w-lg text-white/75">
            {t(
              "Nuri guarda todo lo que encuentra en los naufragios. Juega, gana oro y canjéalo por vidas o días de Pro.",
              "Nuri keeps everything she finds in shipwrecks. Play, earn gold and trade it for lives or Pro days.",
            )}
          </p>
        </div>
        {account ? (
          <div className="rounded-2xl bg-white/10 px-5 py-4 text-center ring-1 ring-white/15">
            <p className="text-xs text-white/70">{t("Tu oro", "Your gold")}</p>
            <p key={gold} className="gold-gain mt-1 flex items-center justify-center gap-2 font-display text-4xl tabular-nums text-[#fde047]">
              <Coin className="h-8 w-8" spin /> {gold.toLocaleString("en-US")}
            </p>
            {lives && (
              <div className="mt-2 flex justify-center text-white">
                <Hearts lives={lives} compact />
              </div>
            )}
          </div>
        ) : (
          <Link href="/registro?next=/tienda" className="btn btn-primary h-12 px-6">
            {t("Crea tu cuenta y gana oro", "Sign up and earn gold")}
          </Link>
        )}
      </div>

      {account?.proUntil && (
        <p className="mt-4 rounded-2xl bg-ok/15 px-4 py-3 text-sm text-ok">
          {t("Tienes Pro hasta el", "You have Pro until")} {date(account.proUntil)}.{" "}
          {t("Lo que canjees de Pro se suma a ese tiempo.", "Any Pro you redeem is added on top.")}
        </p>
      )}
      {account?.infiniteUntil && !account.proUntil && (
        <p className="mt-4 rounded-2xl bg-ok/15 px-4 py-3 text-sm text-ok">
          {t("Vidas infinitas activas hasta el", "Unlimited lives active until")} {date(account.infiniteUntil)}.
        </p>
      )}

      {toast && (
        <p
          key={toast.key}
          role="status"
          className={`pop-in mt-4 rounded-2xl px-4 py-3 text-sm font-semibold ${toast.ok ? "bg-ok/15 text-ok" : "bg-bad/15 text-bad-text"}`}
        >
          {toast.text}
        </p>
      )}

      {/* Cómo se gana */}
      <section className="mt-10">
        <h2 className="font-display text-2xl">{t("Cómo ganar oro", "How to earn gold")}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            {
              icon: <MentorAvatar id="tora" className="h-12 w-12" />,
              title: t("Lecciones de la ruta", "Path lessons"),
              text: t(
                `+${GOLD.lessonFirst} de oro si aciertas 5 o más (+${GOLD.lessonRepeat} al repasar).`,
                `+${GOLD.lessonFirst} gold if you get 5 or more right (+${GOLD.lessonRepeat} on review).`,
              ),
              href: "/ruta",
            },
            {
              icon: <MentorAvatar id="medu" className="h-12 w-12" />,
              title: t("Simulador", "Simulator"),
              text: t(`+${GOLD.simulator} de oro con 70 puntos o más (3 rondas al día).`, `+${GOLD.simulator} gold with 70 points or more (3 rounds a day).`),
              href: "/simulador",
            },
            {
              icon: <ChestArt className="h-11 w-12" />,
              title: t("Cofres submarinos", "Undersea chests"),
              text: t("Al terminar cada zona de la ruta se abre un cofre con oro y XP extra.", "Finishing each zone of the path opens a chest with gold and bonus XP."),
              href: "/ruta",
            },
          ].map((c) => (
            <Link key={c.title} href={c.href} className="flex items-center gap-4 rounded-3xl border border-desk-line bg-desk-2 p-4 transition-colors hover:border-brand">
              {c.icon}
              <span>
                <span className="block font-semibold">{c.title}</span>
                <span className="text-sm text-fog">{c.text}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Artículos */}
      <section className="mt-10">
        <h2 className="font-display text-2xl">{t("Canjea tu oro", "Redeem your gold")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((item, n) => {
            const I = ICON[item.id] ?? Sparkles;
            const short = item.gold - gold;
            return (
              <div key={item.id} className="reveal-item flex flex-col rounded-3xl border border-desk-line bg-desk-2 p-5" style={{ animationDelay: `${n * 60}ms` }}>
                <div className="flex items-start justify-between gap-3">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${item.effect.kind === "pro" ? "bg-brand/15 text-brand" : "bg-bad-soft text-bad"}`}>
                    <I className="h-6 w-6" strokeWidth={2} aria-hidden />
                  </span>
                  <GoldAmount value={item.gold} className="text-lg text-[#d97706]" coin="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{item.name[lang]}</h3>
                <p className="mt-1 flex-1 text-sm text-fog">{item.detail[lang]}</p>
                {account ? (
                  <button
                    type="button"
                    onClick={() => buy(item)}
                    disabled={!!busy || short > 0}
                    className="btn btn-primary mt-5 h-11 w-full disabled:opacity-50"
                  >
                    {busy === item.id ? t("Canjeando…", "Redeeming…") : short > 0 ? t(`Te faltan ${short.toLocaleString("en-US")}`, `${short.toLocaleString("en-US")} more needed`) : t("Canjear", "Redeem")}
                  </button>
                ) : (
                  <Link href="/registro?next=/tienda" className="btn btn-ghost mt-5 h-11 w-full">
                    {t("Crear cuenta", "Sign up")}
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        {/* El tesoro mayor */}
        <div className="relative mt-6 overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#78350f,#b45309_45%,#f59e0b)] p-6 text-white sm:p-8">
          <span
            className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full opacity-40"
            style={{ background: "repeating-conic-gradient(from 0deg, rgb(254 240 138 / 0.5) 0deg 10deg, transparent 10deg 30deg)" } as CSSProperties}
            aria-hidden
          />
          <div className="relative grid items-center gap-6 sm:grid-cols-[auto_1fr_auto]">
            <ChestArt open className="h-24 w-28" />
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#fef3c7]">{t("El tesoro mayor", "The greatest treasure")}</span>
              <h3 className="mt-1 font-display text-3xl">{top.name[lang]}</h3>
              <p className="mt-1 text-white/85">{top.detail[lang]}</p>
              {account && (
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-black/25" role="progressbar" aria-valuenow={Math.min(100, Math.round((gold / top.gold) * 100))} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-full rounded-full bg-[#fde047] transition-[width] duration-700" style={{ width: `${Math.min(100, (gold / top.gold) * 100)}%` }} />
                </div>
              )}
            </div>
            <div className="text-center">
              <GoldAmount value={top.gold} className="font-display text-3xl text-[#fef3c7]" coin="h-7 w-7" />
              {account ? (
                <button
                  type="button"
                  onClick={() => buy(top)}
                  disabled={!!busy || gold < top.gold}
                  className="btn mt-3 h-12 w-full bg-white px-6 text-[#78350f] hover:bg-[#fef3c7] disabled:opacity-60"
                >
                  {busy === top.id ? t("Canjeando…", "Redeeming…") : gold < top.gold ? t(`Te faltan ${(top.gold - gold).toLocaleString("en-US")}`, `${(top.gold - gold).toLocaleString("en-US")} more needed`) : t("¡Canjear!", "Redeem!")}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Paquetes de oro */}
      <section id="oro" className="mt-12 scroll-mt-24">
        <h2 className="font-display text-2xl">{t("Consigue más oro", "Get more gold")}</h2>
        <p className="mt-1 text-sm text-fog">{t("¿Te falta poco? Llena tu cofre con un paquete. Pago único, sin suscripción.", "Almost there? Fill your chest with a pack. One-time payment, no subscription.")}</p>
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-bad/15 px-4 py-3 text-sm text-bad-text">
            {error}
          </p>
        )}
        <form action={buyGold} className="mt-5">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5" role="radiogroup" aria-label={t("Paquetes de oro", "Gold packs")}>
            {GOLD_PACKS.map((p, i) => (
              <label
                key={p.id}
                className={`relative flex cursor-pointer flex-col items-center rounded-3xl border-2 p-4 text-center transition-colors ${
                  pack === p.id ? "border-brand bg-field" : "border-desk-line bg-desk-2 hover:border-brand/50"
                }`}
              >
                <input type="radio" name="pack" value={p.id} checked={pack === p.id} onChange={() => setPack(p.id)} className="sr-only" />
                {p.tag && <span className="absolute -top-2.5 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold uppercase text-white">{p.tag[lang]}</span>}
                {/* Más monedas mientras más grande */}
                <span className="mt-1 flex h-10 items-end -space-x-2">
                  {Array.from({ length: i + 1 }, (_, n) => (
                    <Coin key={n} className="h-7 w-7 drop-shadow" />
                  ))}
                </span>
                <span className="mt-2 font-display text-2xl tabular-nums">{p.gold.toLocaleString("en-US")}</span>
                <span className="text-xs text-fog">{t("de oro", "gold")}</span>
                <span className="mt-2 font-semibold">${p.price.toFixed(2)}</span>
              </label>
            ))}
          </div>
          {account ? (
            <div className="mx-auto mt-6 max-w-md space-y-4">
              <ConsentChecks />
              <PayButton
                pendingLabel={t("Preparando el pago…", "Preparing payment…")}
                label={t(
                  `Comprar ${GOLD_PACKS.find((p) => p.id === pack)!.gold.toLocaleString("en-US")} de oro por $${GOLD_PACKS.find((p) => p.id === pack)!.price.toFixed(2)}`,
                  `Pay $${GOLD_PACKS.find((p) => p.id === pack)!.price.toFixed(2)} for ${GOLD_PACKS.find((p) => p.id === pack)!.gold.toLocaleString("en-US")} gold`,
                )}
              />
              <p className="flex items-center justify-center gap-1.5 text-xs text-fog">
                <Timer className="h-3.5 w-3.5" aria-hidden />
                {t("El oro llega a tu cuenta apenas se confirma el pago.", "Gold reaches your account as soon as the payment is confirmed.")}
              </p>
            </div>
          ) : (
            <Link href="/registro?next=/tienda" className="btn btn-primary mx-auto mt-6 flex h-12 max-w-md">
              {t("Crea tu cuenta para comprar oro", "Sign up to buy gold")}
            </Link>
          )}
        </form>
      </section>
    </div>
  );
}
