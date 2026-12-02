import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { BossFight } from "@/components/path/BossFight";
import { LessonPlayer } from "@/components/path/LessonPlayer";
import { SiteHeader } from "@/components/SiteHeader";
import { isGuestLesson } from "@/lib/guest";
import { INFINITE_LIVES, livesUnlimited, view } from "@/lib/lives";
import { getT } from "@/lib/i18n-server";
import { isUnlocked, LESSON_BY_ID, LESSON_ORDER, localizeLesson, publicLesson, UNITS } from "@/lib/path/content";
import { collections } from "@/lib/server/db";
import { extraUnlocked, getCurrentUser } from "@/lib/server/session";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Lección", "Lesson"), robots: { index: false } };
}

export function generateStaticParams() {
  return LESSON_ORDER.map((leccion) => ({ leccion }));
}

async function Lesson({ params }: { params: Promise<{ leccion: string }> }) {
  const { leccion } = await params;
  const lesson = LESSON_BY_ID.get(leccion);
  if (!lesson) notFound();

  const user = await getCurrentUser();
  // Si es la última lección de su zona, al terminarla se ve la cinemática de la inmersión
  const unit = UNITS.findIndex((u) => u.lessons.some((l) => l.id === leccion));
  const zoneEnd = UNITS[unit].lessons[UNITS[unit].lessons.length - 1].id === leccion && unit < UNITS.length - 1;
  const zone = zoneEnd ? unit : undefined;
  if (!user) {
    // Las primeras lecciones se pueden hacer sin cuenta (no usan vidas)
    if (!isGuestLesson(leccion)) redirect(`/registro?next=/ruta/${leccion}`);
    const { lang } = await getT();
    return <LessonPlayer guest lesson={publicLesson(localizeLesson(lesson, lang))} initialLives={INFINITE_LIVES} zone={zone} />;
  }
  const { users } = await collections();
  const doc = await users.findOne({ _id: user._id }, { projection: { path: 1, lives: 1, perks: 1 } });
  if (!isUnlocked(leccion, new Set(doc?.path?.completed ?? [])) && !extraUnlocked(user).has(leccion)) redirect("/ruta");

  // Solo se manda la lección sin respuestas
  const { lang } = await getT();
  const pub = publicLesson(localizeLesson(lesson, lang));
  const lives = view(doc?.lives, livesUnlimited(user.isPro, doc?.perks));
  if (lesson.boss) return <BossFight lesson={pub} initialLives={lives} />;
  return <LessonPlayer lesson={pub} initialLives={lives} zone={zone} />;
}

export default function LeccionPage(props: PageProps<"/[lang]/ruta/[leccion]">) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<div className="mx-auto mt-16 h-64 max-w-2xl animate-pulse rounded-3xl bg-desk-3" />}>
          <Lesson params={props.params} />
        </Suspense>
      </main>
    </>
  );
}
