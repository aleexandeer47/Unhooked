"use server";

import { requestT } from "@/lib/i18n-server";
import { saveRunFor, type RunInput, type SaveRunResult } from "@/lib/server/runs";
import { getCurrentUser } from "@/lib/server/session";

export type { RunInput, SaveRunResult };

/** Guarda una ronda del simulador en la cuenta (ver src/lib/server/runs.ts). `guest`: no hay sesión. */
export async function saveRun(input: RunInput): Promise<SaveRunResult | { ok: false; error: string; guest: true }> {
  const [user, { lang, t }] = await Promise.all([getCurrentUser(), requestT()]);
  if (!user) return { ok: false, guest: true, error: t("Inicia sesión para guardar tu progreso.", "Log in to save your progress.") };
  return saveRunFor(user, input, lang, t);
}
