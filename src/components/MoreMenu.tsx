"use client";

import { Bell, BookOpen, Bot, ChevronDown, PhoneCall, ScanSearch, Trophy } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/*
 * "Más": las secciones que no caben en el menú principal, cada una con una línea que dice para qué sirve.
 * Así el menú de arriba queda corto y nada se pierde en el pie de página.
 */

export type MoreItem = { href: string; label: string; hint: string; icon: keyof typeof ICONS; soon?: string };

const ICONS = { bell: Bell, bot: Bot, trophy: Trophy, scan: ScanSearch, book: BookOpen, phone: PhoneCall };

export function MoreMenu({ items, label, compact = false }: { items: MoreItem[]; label: string; compact?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  // Sin leer la página actual: así el menú se puede prerenderizar (se cierra al elegir un enlace)
  const [open, setOpen] = useState(false);

  // Se cierra al tocar fuera o con Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={compact ? "shrink-0" : "relative"}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className={
          compact
            ? `flex items-center gap-1 rounded-full px-3 py-1.5 transition-colors hover:bg-desk-3 ${open ? "bg-desk-3 text-brand" : "text-chalk"}`
            : `flex items-center gap-1 rounded-lg px-2.5 py-2 transition-colors hover:text-brand ${open ? "text-brand" : "text-chalk"}`
        }
      >
        {label}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} strokeWidth={2} aria-hidden />
      </button>
      {open && (
        <div
          className={`pop-in z-40 grid gap-1 rounded-2xl border border-desk-line bg-desk p-2 shadow-[0_24px_48px_-20px_rgba(2,6,23,0.45)] ${
            compact ? "absolute inset-x-3 top-full mt-1 sm:grid-cols-2" : "absolute left-1/2 top-full mt-2 w-[min(92vw,560px)] -translate-x-1/2 grid-cols-2"
          }`}
        >
          {items.map((it) => {
            const I = ICONS[it.icon];
            return (
              <Link key={it.href} href={it.href} onClick={() => setOpen(false)} className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-desk-3">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                  <I className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 font-semibold text-chalk">
                    {it.label}
                    {it.soon && <span className="rounded-full bg-brand/15 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide text-brand">{it.soon}</span>}
                  </span>
                  <span className="block text-[13px] font-normal leading-snug text-fog">{it.hint}</span>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
