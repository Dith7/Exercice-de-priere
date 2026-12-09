import type { Metadata } from "next";
import { type SavedVerse, VerseList } from "@/components/VerseList";
import { verseText } from "@/lib/bible";
import { getAllVerseMarks, getReadings } from "@/lib/data";
import { dayOfChapter } from "@/lib/passages";
import { chapterAnchor, formatReference } from "@/lib/verses";
import { requireMember } from "@/lib/session";
import { getLocale, getT } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Mes versets · Exercice de Prière", "My verses · Exercice de Prière") };
}

export default async function VersesPage() {
  const member = await requireMember();
  const [marks, readings] = await Promise.all([getAllVerseMarks(member.id), getReadings()]);
  const locale = await getLocale();
  const t = (fr: string, en: string) => (locale === "en" ? en : fr);

  const verses: SavedVerse[] = marks.map((mark) => {
    const day = dayOfChapter(readings, mark);
    return {
      ...mark,
      reference: formatReference([mark], locale),
      text: verseText(mark, locale),
      href: day ? `/lire/${day}#${chapterAnchor(mark)}-${mark.verse}` : null,
    };
  });

  return (
    <main className="page">
      <h1 className="titre-page">{t("Mes versets", "My verses")}</h1>
      <p className="discret">
        {t(
          "Pendant la lecture, touchez un verset pour le surligner, l'ajouter à vos favoris, y écrire une note ou le partager en image.",
          "While reading, tap a verse to highlight it, add it to your favourites, write a note or share it as an image.",
        )}
      </p>
      <VerseList verses={verses} />
    </main>
  );
}
