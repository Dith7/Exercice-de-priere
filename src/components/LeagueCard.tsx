import type { Locale } from "@/lib/i18n";
import { type LeagueStatus, leagueMessage, roundGoal, roundLabel } from "@/lib/leagues";
import { LeagueBadge } from "./LeagueBadge";

export function LeagueCard({ status, hasMissed, locale = "fr" }: { status: LeagueStatus; hasMissed: boolean; locale?: Locale }) {
  const en = locale === "en";
  const goal = roundGoal(status);
  const inProgress = status.started && !status.finished;
  return (
    <section className="carte pile" data-ligue={status.league} aria-label={en ? "My league" : "Ma ligue"}>
      <div className="carte-titre">
        <LeagueBadge league={status.league} size={52} />
        <div>
          <h2 className="titre-section">{en ? `${status.leagueName} league` : `Ligue ${status.leagueName}`}</h2>
          <p className="discret">{roundLabel(status, locale)}</p>
        </div>
      </div>

      {status.lastResult === "up" && inProgress && (
        <p className="ligue-annonce">{en ? `Promotion: you move up to ${status.leagueName}!` : `Promotion : vous passez en ${status.leagueName} !`}</p>
      )}
      {status.lastResult === "down" && inProgress && (
        <p className="ligue-annonce">
          {en ? `Back to ${status.leagueName}. This round is your chance to climb again.` : `Retour en ${status.leagueName}. Cette manche est là pour remonter.`}
        </p>
      )}

      {inProgress && (
        <div className="ligue-points">
          <div className="barre ligue-barre" aria-hidden="true">
            <span style={{ width: `${Math.min(100, (status.points / goal) * 100)}%` }} />
          </div>
          <span>
            {en ? `${status.points} point${status.points > 1 ? "s" : ""} of ${goal}` : `${status.points} point${status.points > 1 ? "s" : ""} sur ${goal}`}
          </span>
        </div>
      )}

      <p>{leagueMessage(status, locale)}</p>
      {inProgress && hasMissed && <p className="discret">{en ? "Every day you catch up also earns a point." : "Chaque jour rattrapé rapporte aussi un point."}</p>}

      <a className="lien-bouton" href="/groupe">
        {en ? "See the ranking" : "Voir le classement"}
      </a>
    </section>
  );
}
