"use client";

import { useMemo, useSyncExternalStore } from "react";
import { dayKey } from "@/lib/dayKey";
import { emptyGuest, GUEST_KEY, guestXp, parseGuest, type GuestData } from "@/lib/guest";

// Progreso sin cuenta, en este navegador (ver src/lib/guest.ts).

const EVENT = "ciberlearn-guest-change";

export function readGuestRaw(): string {
  try {
    return localStorage.getItem(GUEST_KEY) ?? "";
  } catch {
    return "";
  }
}

/** Cambia el progreso guardado. Si el navegador no deja guardar, no pasa nada. */
export function updateGuest(change: (g: GuestData) => void) {
  const g = parseGuest(readGuestRaw()) ?? emptyGuest();
  change(g);
  g.at = Date.now();
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify(g));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function clearGuest() {
  try {
    localStorage.removeItem(GUEST_KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

/** Datos del invitado y su XP sin guardar (en el servidor, vacío). */
export function useGuest() {
  const raw = useSyncExternalStore(subscribe, readGuestRaw, () => "");
  return useMemo(() => {
    if (!raw) return { raw, data: null, xp: 0 };
    const data = parseGuest(raw);
    return { raw, data, xp: guestXp(data, dayKey()) };
  }, [raw]);
}
