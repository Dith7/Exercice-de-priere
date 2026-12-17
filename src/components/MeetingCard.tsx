import type { Translate } from "@/lib/i18n";
import type { MeetingStatus, RegistrationStatus } from "@/lib/rencontre";

/** Sur l'accueil : l'invitation à la rencontre « Viens ! » tant qu'elle est ouverte, puis la carte de l'inscrit. */
export function MeetingCard({ status, registration, when, t }: { status: MeetingStatus; registration: RegistrationStatus | null; when: string; t: Translate }) {
  const inscrit = registration === "inscrit";
  if (status === "attente" || (status === "ferme" && !inscrit) || (status === "ouvert" && (registration === "absent" || registration === "annule"))) return null;
  return (
    <a className="rencontre-lien" href="/rencontre">
      <img src="/images/rencontre-banniere.webp" alt="" width={720} height={400} />
      <div>
        <span className="rencontre-surtitre">{inscrit ? t("Vous êtes inscrit", "You are registered") : t("Rencontre de clôture", "Closing gathering")}</span>
        <strong>« Viens ! »</strong>
        <span>{when}</span>
        <span className="rencontre-lien-action">{inscrit ? t("Voir ma carte d'invitation", "See my invitation card") : t("Je m'inscris", "Count me in")}</span>
      </div>
    </a>
  );
}
