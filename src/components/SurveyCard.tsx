"use client";

import { useT } from "./LocaleProvider";

/** Rappel sur l'accueil du sondage en cours, tant que le membre n'y a pas répondu. */
export function SurveyCard({ title, minutes }: { title: string; minutes: number }) {
  const t = useT();
  return (
    <section className="carte pile sondage-carte" aria-label={title}>
      <p className="sondage-carte-entete">{t("Votre avis compte", "Your opinion matters")}</p>
      <h2 className="titre-section">{title}</h2>
      <p className="discret">{t(`Environ ${minutes} minutes, et c'est anonyme.`, `About ${minutes} minutes, and it's anonymous.`)}</p>
      <a className="bouton" href="/sondage">
        {t("Répondre", "Answer")}
      </a>
    </section>
  );
}
