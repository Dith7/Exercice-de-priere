import type { Locale } from "@/lib/i18n";
import { type LeagueStatus, leagueMessage, roundGoal, roundLabel } from "@/lib/leagues";
import { ChevronIcon } from "./icons";
import { LeagueBadge } from "./LeagueBadge";

/** La ligue en une ligne sur l'accueil : le détail est sur la page du classement. */
export function LeagueLine({ status, locale = "fr" }: { status: LeagueStatus; locale?: Locale }) {
  const en = locale === "en";
  const goal = roundGoal(status);
  const inProgress = status.started && !status.finished;
  return (
    <a className="ligue-ligne" href="/groupe" data-ligue={status.league}>
      <LeagueBadge league={status.league} size={40} />
      <div className="ligue-ligne-texte">
        <strong>{en ? `${status.leagueName} league` : `Ligue ${status.leagueName}`}</strong>
        <span>{leagueMessage(status, locale)}</span>
        {inProgress && (
          <span className="ligue-ligne-barre" aria-label={en ? `${status.points} of ${goal} points, ${roundLabel(status, locale)}` : `${status.points} points sur ${goal}, ${roundLabel(status, locale)}`}>
            <i style={{ width: `${Math.min(100, (status.points / goal) * 100)}%` }} />
          </span>
        )}
      </div>
      <ChevronIcon />
    </a>
  );
}
