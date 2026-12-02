import { Fragment } from "react";
import type { Lang } from "@/lib/i18n";
import { dissectUrl } from "@/lib/url";

/*
 * Lupa de Dom: muestra un enlace (o una dirección de correo) por partes y marca al DUEÑO real,
 * lo que va justo antes de la primera barra. Ayuda a leer enlaces largos con guiones y puntos
 * sin tener que saber de antemano cómo se leen.
 */

const looksLikeUrl = (s: string) => !/\s/.test(s.trim()) && /[a-z0-9-]\.[a-z]{2,}/i.test(s);

/** Deja que el navegador corte la línea después de puntos, guiones y barras (y no a la mitad de una palabra). */
function Breakable({ text }: { text: string }) {
  const parts = text.split(/(?<=[./\-?=&_])/);
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>
          {p}
          {i < parts.length - 1 && <wbr />}
        </Fragment>
      ))}
    </>
  );
}

function OwnerChip({ domain, lang }: { domain: string; lang: Lang }) {
  return (
    <span className="relative mx-0.5 inline-block rounded-md bg-[#fde68a] px-1 font-bold text-[#0a0f1c] ring-1 ring-[#f59e0b]">
      <span className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#f59e0b] px-1 text-[9px] font-bold uppercase leading-[14px] tracking-wide text-white">
        {lang === "en" ? "owner" : "dueño"}
      </span>
      <Breakable text={domain} />
    </span>
  );
}

/** Un enlace por partes. Sin lupa, solo se ve ordenado y se corta bien en el celular. */
export function UrlParts({ text, lupa, lang }: { text: string; lupa: boolean; lang: Lang }) {
  const a = looksLikeUrl(text) ? dissectUrl(text) : null;
  if (!a || !lupa) return <Breakable text={text} />;
  return (
    <span className="leading-8">
      {a.protocol && <span className="text-fog">{a.protocol}</span>}
      {a.subdomain && (
        <span className="text-ink-3 dark:text-fog">
          <Breakable text={`${a.subdomain}.`} />
        </span>
      )}
      <OwnerChip domain={a.domain} lang={lang} />
      {a.rest && (
        <span className="text-ink-3 dark:text-fog">
          <Breakable text={a.rest} />
        </span>
      )}
    </span>
  );
}

/**
 * Remitente separado en "nombre que muestra" y "dirección real", que es lo que hay que revisar.
 * "Banco Izalco <soporte@bancoizalco-seguridad.net>" → nombre + dirección con el dominio marcado.
 */
export function SenderParts({ from, lupa, lang }: { from: string; lupa: boolean; lang: Lang }) {
  const m = from.match(/^\s*(.*?)\s*<([^<>@\s]+)@([^<>\s]+)>\s*$/) ?? from.match(/^\s*()([^<>@\s]+)@([^<>\s]+)\s*$/);
  if (!m || !lupa) return <span className="break-words">{from}</span>;
  const [, name, user, host] = m;
  // En "avisos.bancoizalco.com" el dueño es bancoizalco.com (lo de antes es un subdominio)
  const a = dissectUrl(host);
  const sub = a?.subdomain ? `${a.subdomain}.` : "";
  const domain = a?.domain ?? host;
  return (
    <span className="flex flex-col gap-1">
      {name && (
        <span>
          <span className="mr-1.5 font-sans text-[11px] font-semibold uppercase tracking-wide text-ink-3">{lang === "en" ? "Shown name" : "Nombre que muestra"}</span>
          {name}
        </span>
      )}
      <span className="pt-2.5 leading-8">
        <span className="mr-1.5 font-sans text-[11px] font-semibold uppercase tracking-wide text-ink-3">{lang === "en" ? "Real address" : "Dirección real"}</span>
        {user}@{sub}
        <OwnerChip domain={domain} lang={lang} />
      </span>
    </span>
  );
}
