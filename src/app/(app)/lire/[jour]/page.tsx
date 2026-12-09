import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChapterBar } from "@/components/ChapterBar";
import { ReadButton } from "@/components/ReadButton";
import { SceneLigne } from "@/components/SceneCard";
import { VerseReader } from "@/components/VerseReader";
import { versesOf } from "@/lib/bible";
import { getMemberChecks, getReading, getVerseMarks } from "@/lib/data";
import { chapterLabel, parsePassage } from "@/lib/passages";
import { chapterAnchor } from "@/lib/verses";
import { chapterAudioUrl } from "@/lib/audioFiles";
import { bibleCredit, passageLabel, translator } from "@/lib/i18n";
import { getLocale, getT } from "@/lib/locale";
import { TOTAL_DAYS, canCheckDay, formatDateLong, getProgramState, lastDueDay } from "@/lib/program";
import { sceneOfDay } from "@/lib/scenes";
import { requireMember } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Lecture · Exercice de Prière", "Reading · Exercice de Prière") };
}

export default async function ReadPage({ params }: { params: Promise<{ jour: string }> }) {
  const { jour } = await params;
  const day = Number(jour);
  if (!Number.isInteger(day) || day < 1 || day > TOTAL_DAYS) notFound();

  const member = await requireMember();
  const reading = await getReading(day);
  const locale = await getLocale();
  const t = translator(locale);
  const refs = parsePassage(reading.passage);
  const [{ checked }, marks] = await Promise.all([getMemberChecks(member.id), getVerseMarks(member.id, refs)]);
  const state = getProgramState();
  const open = canCheckDay(state, day);
  const ahead = open && day > lastDueDay(state);
  const scene = sceneOfDay(day, state, locale);
  const chapters = refs.map((ref) => ({
    label: chapterLabel(ref, reading.passage, locale),
    anchor: chapterAnchor(ref),
    book: ref.book,
    chapter: ref.chapter,
    verses: versesOf(ref, locale),
    audio: chapterAudioUrl(locale, ref.book, ref.chapter),
  }));

  return (
    <main className="page">
      <section className="jour">
        <p className="jour-numero">{t(`Jour ${day} sur ${TOTAL_DAYS}`, `Day ${day} of ${TOTAL_DAYS}`)}</p>
        <div>
          <p className="jour-date">{formatDateLong(reading.date, locale)}</p>
          <h1 className="jour-passage">{passageLabel(reading.passage, locale)}</h1>
        </div>
        {scene && <SceneLigne scene={scene} locale={locale} groupUrl={process.env.WHATSAPP_GROUP_URL} />}
        {chapters.length > 1 && (
          <nav className="lecture-sommaire" aria-label={t("Chapitres du jour", "Today's chapters")}>
            {chapters.map((chapter) => (
              <a key={chapter.anchor} href={`#${chapter.anchor}`}>
                {chapter.label}
              </a>
            ))}
          </nav>
        )}
      </section>

      <ChapterBar chapters={chapters.map(({ anchor, label }) => ({ anchor, label }))} />
      <VerseReader chapters={chapters} marks={marks} pagePath={`/lire/${day}`} />

      <section className="jour">
        {open ? (
          <>
            <ReadButton day={day} checked={checked.has(day)} short />
            {ahead && (
              <p className="jour-aide">
                {t(
                  `Lecture en avance : son point de ligue comptera le ${formatDateLong(reading.date)}.`,
                  `Reading ahead: its league point will count on ${formatDateLong(reading.date, locale)}.`,
                )}
              </p>
            )}
          </>
        ) : (
          <p className="lecture-attente">
            {t(`Ce jour pourra être coché dès le lancement, le ${formatDateLong(reading.date)}.`, `This day can be ticked from launch day, ${formatDateLong(reading.date, locale)}.`)}
          </p>
        )}
      </section>

      <nav className="lecture-suite" aria-label={t("Autres jours", "Other days")}>
        {day > 1 ? <a href={`/lire/${day - 1}`}>← {t(`Jour ${day - 1}`, `Day ${day - 1}`)}</a> : <span />}
        <a href="/calendrier">{t("Calendrier", "Calendar")}</a>
        {day < TOTAL_DAYS ? <a href={`/lire/${day + 1}`}>{t(`Jour ${day + 1}`, `Day ${day + 1}`)} →</a> : <span />}
      </nav>

      <a className="lien-versets" href="/versets">
        {t("Mes versets : favoris, surlignés et notes", "My verses: favourites, highlights and notes")}
      </a>

      <p className="lecture-credit">{bibleCredit(locale)}</p>
    </main>
  );
}
