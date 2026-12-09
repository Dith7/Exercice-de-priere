import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormationButton } from "@/components/FormationButton";
import { FormationSectionView, FormationTitle } from "@/components/FormationContent";
import { FormationRing } from "@/components/FormationRing";
import { ChevronIcon } from "@/components/icons";
import { getFormationsDone, getReading } from "@/lib/data";
import { FORMATIONS, formationContent, formationShortTitle, getFormation, isFormationOpen } from "@/lib/formations";
import { passageLabel } from "@/lib/i18n";
import { dateOfDay, formatDateLong, programToday } from "@/lib/program";
import { requireMember } from "@/lib/session";
import { getLocale, getT } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Formation · Exercice de Prière", "Training · Exercice de Prière") };
}

export default async function FormationPage({ params }: { params: Promise<{ numero: string }> }) {
  const { numero } = await params;
  const formation = getFormation(Number(numero));
  if (!formation) notFound();

  const member = await requireMember();
  const today = programToday();
  const locale = await getLocale();
  const t = (fr: string, en: string) => (locale === "en" ? en : fr);
  const content = formationContent(formation, locale);
  const cover = (
    <section className="formation-couverture">
      <FormationRing lit={formation.anneau} />
      <p className="formation-eti">{t(`Formation ${formation.n} sur ${FORMATIONS.length}`, `Training ${formation.n} of ${FORMATIONS.length}`)}</p>
      <h1>
        <FormationTitle html={content.titre} />
      </h1>
      <p className="formation-sous">{content.sous}</p>
    </section>
  );

  // Le texte n'est envoyé au téléphone qu'à partir du jour d'ouverture.
  if (!isFormationOpen(formation, today)) {
    return (
      <main className="page">
        {cover}
        <p className="lecture-attente">
          {t(`Cette formation s'ouvre le ${formatDateLong(formation.ouverture)}.`, `This training opens on ${formatDateLong(formation.ouverture, locale)}.`)}
        </p>
        <a className="lien-bouton" href="/formations">
          {t("Toutes les formations", "All trainings")}
        </a>
      </main>
    );
  }

  const [done, firstReading] = await Promise.all([getFormationsDone(member.id), getReading(1)]);
  const next = getFormation(formation.n + 1);
  const lessons = content.sections.filter((section) => /^(Leçon|Lesson)/.test(section.rub) && !/Vérification|Review/.test(section.rub));

  return (
    <main className="page">
      {cover}
      <p className="formation-duree">{t(`Environ ${formation.minutes} minutes de lecture`, `About ${formation.minutes} minutes of reading`)}</p>
      {content.frenchFallback && (
        <p className="avis">This training is in French for now. The English version is coming soon.</p>
      )}
      <nav className="formation-sommaire" aria-label={t("Leçons de cette formation", "Lessons in this training")}>
        {lessons.map((section) => (
          <a key={section.id} href={`#${section.id}`}>
            {section.rub}
          </a>
        ))}
      </nav>

      {content.sections.map((section) => (
        <FormationSectionView key={section.id} section={section} />
      ))}

      <section className="jour">
        <p className="formation-fin">{t("Vous avez fini de lire et de répondre aux questions ?", "Have you finished reading and answering the questions?")}</p>
        <FormationButton formation={formation.n} done={done.has(formation.n)} />
      </section>

      {next ? (
        isFormationOpen(next, today) ? (
          <a className="avis-lien" href={`/formations/${next.n}`}>
            <div>
              <strong>{t("Formation suivante", "Next training")}</strong>
              <span>{formationShortTitle(next, locale)}</span>
            </div>
            <ChevronIcon />
          </a>
        ) : (
          <p className="lecture-attente">
            {t(`La formation suivante s'ouvre le ${formatDateLong(next.ouverture)}.`, `The next training opens on ${formatDateLong(next.ouverture, locale)}.`)}
          </p>
        )
      ) : (
        <a className="avis-lien" href="/lire/1">
          <div>
            <strong>{t("Ensuite, le voyage commence", "Then the journey begins")}</strong>
            <span>
              {formatDateLong(dateOfDay(1), locale)}, {t("jour 1", "day 1")} : {passageLabel(firstReading.passage, locale)}
            </span>
          </div>
          <ChevronIcon />
        </a>
      )}

      <a className="lien-bouton" href="/formations">
        {t("Toutes les formations", "All trainings")}
      </a>
      <p className="lecture-credit">{content.credit}</p>
    </main>
  );
}
