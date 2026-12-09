import type { Metadata } from "next";
import { SurveyForm } from "@/components/SurveyForm";
import { getLocale, getT } from "@/lib/locale";
import { programToday } from "@/lib/program";
import { requireMember } from "@/lib/session";
import { openSurvey } from "@/lib/survey";
import { hasAnswered } from "@/lib/surveyData";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Votre avis · Exercice de Prière", "Your feedback · Exercice de Prière") };
}

export default async function SurveyPage() {
  const member = await requireMember();
  const locale = await getLocale();
  const t = (fr: string, en: string) => (locale === "en" ? en : fr);
  const survey = openSurvey(programToday());
  if (!survey) {
    return (
      <main className="page">
        <section className="carte pile">
          <h1 className="titre-section">{t("Aucun sondage en cours", "No survey right now")}</h1>
          <p className="discret">{t("Revenez plus tard : un sondage vous sera proposé ici.", "Come back later: a survey will be offered here.")}</p>
          <a className="bouton bouton-secondaire" href="/">{t("Retour à l'accueil", "Back to home")}</a>
        </section>
      </main>
    );
  }
  if (await hasAnswered(member.id, survey.key)) {
    return (
      <main className="page">
        <section className="carte pile">
          <h1 className="titre-section">{t("Merci, vous avez déjà répondu !", "Thank you, you have already answered!")}</h1>
          <p className="discret">{t("Chaque sondage ne se remplit qu'une fois.", "Each survey can only be filled in once.")}</p>
          <a className="bouton bouton-secondaire" href="/">{t("Retour à l'accueil", "Back to home")}</a>
        </section>
      </main>
    );
  }
  return (
    <main className="page">
      <SurveyForm surveyKey={survey.key} />
    </main>
  );
}
