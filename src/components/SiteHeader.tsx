import Link from "next/link";
import { Suspense } from "react";
import { CookiePrefsLink } from "@/components/analytics/Analytics";
import { AccountFallback, AccountPill, GuestLinks } from "@/components/auth/HeaderAccount";
import { GuestSync } from "@/components/guest/Guest";
import { LangSwitch } from "@/components/i18n/LangProvider";
import { InstallApp } from "@/components/pwa/Pwa";
import { SettingsMenu } from "@/components/settings/SettingsMenu";
import type { T } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";
import { LEGAL } from "@/lib/legal";
import { SITE } from "@/lib/site";
import { getCurrentUser } from "@/lib/server/session";
import { AI_LAUNCHED } from "@/lib/ai/personas";
import { GoldAmount } from "@/components/economy/Gold";
import { MoreMenu, type MoreItem } from "@/components/MoreMenu";
import { collections } from "@/lib/server/db";

/** Lo que más se usa: siempre a la vista. Lo demás va en "Más" (con una línea que dice para qué sirve). */
const nav = (t: T) =>
  [
    ["/ruta", t("Ruta", "Path")],
    ["/diaria", t("Hoy", "Today")],
    ["/simulador", t("Simulador", "Simulator")],
    ["/reto", t("Retos", "Challenges")],
    ["/tienda", t("Tienda", "Shop")],
  ] as const;

const more = (t: T): MoreItem[] => [
  { href: "/revisar", icon: "scan", label: t("¿Es estafa?", "Is it a scam?"), hint: t("Pega un mensaje y revísalo", "Paste a message and check it") },
  { href: "/alertas", icon: "bell", label: t("Alertas", "Alerts"), hint: t("Estafas que la gente reporta ahora", "Scams people are reporting now") },
  { href: "/llamadas", icon: "phone", label: t("Llamadas simuladas", "Simulated calls"), hint: t("Practica cuando te llaman fingiendo ser el banco", "Practice fake bank calls") },
  { href: "/guias", icon: "book", label: t("Guías", "Guides"), hint: t("Qué hacer paso a paso si te pasa", "What to do, step by step") },
  { href: "/ranking", icon: "trophy", label: "Ranking", hint: t("Compara tu XP con el mundo", "Compare your XP with the world") },
  {
    href: "/ia",
    icon: "bot",
    label: t("Chats IA", "AI chats"),
    hint: t("Una IA intenta estafarte (de práctica)", "An AI tries to scam you (for practice)"),
    ...(AI_LAUNCHED ? {} : { soon: t("Pronto", "Soon") }),
  },
];

export function Logo() {
  return (
    // Anzuelo roto dentro de un escudo: un solo color, sin recuadro.
    <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6 text-brand">
      <path
        d="M12 2.75 19.25 5.5v5.75c0 4.6-3 8.3-7.25 9.99C7.75 19.55 4.75 15.85 4.75 11.25V5.5Z"
        fill="currentColor"
      />
      <path d="m8.75 12.25 2.25 2.25 4.5-4.75" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Sesión confirmada por el servidor; además actualiza lo que el navegador recuerda (ver HeaderAccount). */
async function UserNav() {
  const user = await getCurrentUser();
  if (!user) return <GuestLinks forget />;
  const { users } = await collections();
  const doc = await users.findOne({ _id: user._id }, { projection: { gold: 1 } });
  return (
    <>
      <Link
        href="/tienda"
        title="Tienda"
        className="hidden items-center rounded-full border border-desk-line px-2.5 py-1 text-sm text-chalk transition-colors hover:border-[#f59e0b] sm:inline-flex"
      >
        <GoldAmount value={doc?.gold ?? 0} />
      </Link>
      <AccountPill initial={user.name.slice(0, 1).toUpperCase()} pro={user.isPro} remember />
      <GuestSync />
    </>
  );
}

export async function SiteHeader() {
  const { t } = await getT();
  const NAV = nav(t);
  return (
    <header className="sticky top-0 z-30 border-b border-desk-line/70 bg-desk/85 backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-[1200px] grid-cols-[1fr_auto] items-center px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label={SITE.name} className="flex min-w-0 items-center gap-2 text-[17px] font-semibold tracking-tight">
          <Logo />
          {/* En celulares muy angostos (menos de 360 px) solo el escudo, para que quepan los botones */}
          <span className="max-[359px]:hidden">{SITE.name}</span>
        </Link>
        {/* Enlaces al centro (escritorio) */}
        <nav className="hidden items-center gap-0.5 text-[15px] font-medium lg:flex" aria-label={t("Principal", "Main")}>
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-chalk transition-colors hover:text-brand">
              {label}
            </Link>
          ))}
          <MoreMenu items={more(t)} label={t("Más", "More")} />
          <Link href="/planes" className="ml-1 rounded-full bg-brand/10 px-3 py-1.5 font-semibold text-brand transition-colors hover:bg-brand/20">
            {t("Planes", "Pricing")}
          </Link>
        </nav>
        <div className="flex items-center justify-end gap-1 text-[15px] sm:gap-2">
          {/* El idioma queda a la vista (quien llega de otro país lo busca primero); lo demás, en la tuerca */}
          <LangSwitch />
          <SettingsMenu />
          <Suspense fallback={<AccountFallback />}>
            <UserNav />
          </Suspense>
        </div>
      </div>
      {/* Celular y tableta: fila de accesos que se desliza de lado */}
      <nav aria-label={t("Principal", "Main")} className="relative flex items-center border-t border-desk-line/50 py-1.5 pl-3 pr-2 text-sm font-medium lg:hidden">
        <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none]">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-chalk transition-colors hover:bg-desk-3">
              {label}
            </Link>
          ))}
          <Link href="/planes" className="shrink-0 rounded-full px-3 py-1.5 font-semibold text-brand transition-colors hover:bg-desk-3">
            {t("Planes", "Pricing")}
          </Link>
        </div>
        <MoreMenu items={more(t)} label={t("Más", "More")} compact />
      </nav>
    </header>
  );
}

export async function SiteFooter() {
  const { lang, t } = await getT();
  const cols: { title: string; links: [string, string][] }[] = [
    {
      title: t("Aprende", "Learn"),
      links: [
        ["/ruta", t("Ruta guiada", "Guided path")],
        ["/diaria", t("La estafa del día", "Scam of the day")],
        ["/simulador", t("Simulador", "Simulator")],
        ["/reto", t("Retos con amigos", "Challenges with friends")],
        ["/llamadas", t("Llamadas simuladas", "Simulated calls")],
      ],
    },
    {
      title: t("Herramientas", "Tools"),
      links: [
        ["/revisar", t("¿Es estafa?", "Is it a scam?")],
        ["/alertas", t("Alertas", "Alerts")],
        ["/guias", t("Guías", "Guides")],
        ["/ia", t("Chats IA", "AI chats")],
        ["/ranking", "Ranking"],
        ["/tienda", t("Tienda de oro", "Gold shop")],
      ],
    },
    {
      title: t("Planes", "Plans"),
      links: [
        ["/planes", t("Pro", "Pro")],
        ["/familia", t("Pro Familiar", "Family plan")],
        ["/empresa", t("Para empresas", "For business")],
        ["/clase", t("Para colegios", "For schools")],
        ["/mayores", t("Para mayores", "For seniors")],
      ],
    },
  ];
  return (
    <footer className="mt-auto border-t border-desk-line/70">
      <div className="mx-auto max-w-[1200px] px-4 py-10 text-sm text-fog sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1.2fr]">
          <div>
            <Link href="/" className="flex items-center gap-2 text-[17px] font-semibold tracking-tight text-chalk">
              <Logo /> {SITE.name}
            </Link>
            <p className="mt-3 max-w-[240px] leading-relaxed">
              {t("Aprende a ver el anzuelo antes de picar.", "Learn to see the hook before you bite.")}
            </p>
            <div className="mt-4">
              <InstallApp />
            </div>
          </div>
          {cols.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-chalk">{c.title}</p>
              <ul className="mt-3 space-y-2">
                {c.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="hover:text-brand">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <nav aria-label={t("Ayuda y legal", "Help and legal")}>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-chalk">{t("Ayuda y legal", "Help and legal")}</p>
            <ul className="mt-3 space-y-2">
              <li>
                <a href={`mailto:${SITE.privacyEmail}`} className="hover:text-brand">
                  {t("Contacto", "Contact")}
                </a>
              </li>
              {Object.values(LEGAL).map((d) => (
                <li key={d.path}>
                  <Link href={d.path} className="hover:text-brand">
                    {d.title[lang]}
                  </Link>
                </li>
              ))}
              <li>
                <CookiePrefsLink />
              </li>
            </ul>
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-1 border-t border-desk-line/60 pt-6 sm:flex-row sm:justify-between">
          <p>
            © {SITE.year} {SITE.name}
          </p>
          <p>
            {t(
              "Todos los mensajes, marcas y personas del simulador son ficticios.",
              "All messages, brands and people in the simulator are fictional.",
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Envoltorio común de las páginas internas. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 px-4 py-10 sm:px-6 sm:py-14">{children}</main>
      <SiteFooter />
    </>
  );
}
