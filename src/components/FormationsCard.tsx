import { FORMATIONS, formationShortTitle, nextFormationStep } from "@/lib/formations";
import type { Locale } from "@/lib/i18n";
import { formatDateLong, programToday } from "@/lib/program";
import { ChevronIcon } from "./icons";

/** Sur l'accueil avant le lancement : la prochaine formation à lire, ou la date de la suivante. */
export function FormationsCard({ done, locale = "fr" }: { done: ReadonlySet<number>; locale?: Locale }) {
  const en = locale === "en";
  const step = nextFormationStep(done, programToday());
  const href = step.kind === "lire" ? `/formations/${step.formation.n}` : "/formations";
  return (
    <a className="formations-carte" href={href}>
      <div>
        <strong>{en ? "Prepare for the journey" : "Se préparer au voyage"}</strong>
        {step.kind === "lire" && (
          <span>
            {en ? `Training ${step.formation.n} of ${FORMATIONS.length}: ` : `Formation ${step.formation.n} sur ${FORMATIONS.length} : `}
            {formationShortTitle(step.formation, locale)}
          </span>
        )}
        {step.kind === "attendre" && (
          <span>
            {en
              ? `Training ${step.formation.n} opens on ${formatDateLong(step.formation.ouverture, locale)}.`
              : `La formation ${step.formation.n} s'ouvre le ${formatDateLong(step.formation.ouverture)}.`}
          </span>
        )}
        {step.kind === "fini" && <span>{en ? `All ${FORMATIONS.length} trainings are done. Well done!` : `Les ${FORMATIONS.length} formations sont terminées. Bravo !`}</span>}
        <ol
          className="formations-etapes"
          aria-label={en ? `${done.size} trainings done out of ${FORMATIONS.length}` : `${done.size} formations terminées sur ${FORMATIONS.length}`}
        >
          {FORMATIONS.map((formation) => (
            <li key={formation.n} data-fait={done.has(formation.n)} />
          ))}
        </ol>
      </div>
      <ChevronIcon />
    </a>
  );
}
