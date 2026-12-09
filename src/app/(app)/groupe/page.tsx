import type { Metadata } from "next";
import { ChevronIcon } from "@/components/icons";
import { GroupBoard } from "@/components/GroupBoard";
import { getBoard, getMemberChecks } from "@/lib/data";
import { PROMOTE_AT, RELEGATE_BELOW, ROUND_LENGTH, leagueStatus, roundLabel } from "@/lib/leagues";
import { getProgramState } from "@/lib/program";
import { translator } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { requireMember } from "@/lib/session";
import { getT } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Classement · Exercice de Prière", "Ranking · Exercice de Prière") };
}

export default async function GroupPage() {
  const member = await requireMember();
  const state = getProgramState();
  const [board, { pointDays }] = await Promise.all([getBoard(state), getMemberChecks(member.id)]);
  const locale = await getLocale();
  const t = translator(locale);
  const status = leagueStatus(pointDays, state, locale);

  // Seules les colonnes affichées partent vers le navigateur.
  const rows = board.rows.map(({ id, displayName, pseudo, daysDue, percent, streak, upToDate, league, roundPoints, zone, arrival }) => ({
    id,
    displayName,
    pseudo,
    // Les jours lus en avance ne comptent qu'à leur date, comme pour les points.
    daysRead: daysDue,
    percent,
    streak,
    upToDate,
    league,
    roundPoints,
    zone,
    arrival,
  }));

  return (
    <main className="page">
      <div>
        <h1 className="titre-page">{t("Le classement", "The ranking")}</h1>
        <p className="discret">{roundLabel(status, locale)}</p>
      </div>
      <section className="tuiles" aria-label={t("Statistiques du groupe", "Group statistics")}>
        <div className="chiffre">
          <strong>{board.memberCount}</strong>
          <span>{board.memberCount > 1 ? t("inscrits", "members") : t("inscrit", "member")}</span>
        </div>
        <div className="chiffre">
          <strong>{board.upToDateCount}</strong>
          <span>{t("à jour", "up to date")}</span>
        </div>
        <div className="chiffre">
          <strong>{locale === "en" ? `${board.averagePercent}%` : `${board.averagePercent} %`}</strong>
          <span>{t("en moyenne", "on average")}</span>
        </div>
      </section>

      <GroupBoard rows={rows} myId={member.id} myLeague={status.league} started={status.started} />

      <details className="carte repli">
        <summary className="titre-section">
          {t("Comment fonctionnent les ligues ?", "How do the leagues work?")}
          <ChevronIcon />
        </summary>
        <div className="repli-corps pile">
          <ul className="regles">
            <li>{t("Tout le monde commence en Bronze. Viennent ensuite Argent, Or, puis Diamant.", "Everyone starts in Bronze. Then come Silver, Gold and Diamond.")}</li>
            <li>
              {t(
                `Le programme compte 5 manches de ${ROUND_LENGTH} jours, comme les blocs du calendrier.`,
                `The programme has 5 rounds of ${ROUND_LENGTH} days, like the blocks of the calendar.`,
              )}
            </li>
            <li>
              {t(
                "Chaque jour coché rapporte 1 point dans la manche en cours, même un jour rattrapé. Un jour lu en avance compte à sa date.",
                "Each ticked day earns 1 point in the current round, even a day caught up. A day read ahead counts on its date.",
              )}
            </li>
            <li>
              {t(
                `En fin de manche, ${PROMOTE_AT} points font monter d'une ligue, et moins de ${RELEGATE_BELOW} points font descendre.`,
                `At the end of a round, ${PROMOTE_AT} points move you up a league, and fewer than ${RELEGATE_BELOW} points move you down.`,
              )}
            </li>
            <li>{t("Les points repartent de zéro à chaque manche : tout le monde peut remonter.", "Points reset every round: everyone can climb back up.")}</li>
            <li>
              {t(
                "À égalité, celui qui coche le premier la lecture du jour, le jour même, passe devant ; tant qu'il ne l'a pas cochée, c'est l'ordre d'arrivée de la veille qui compte. Cochez une fois votre lecture faite.",
                "When tied, whoever ticks the day's reading first, on the day itself, comes first; until then, the previous day's order counts. Tick once you have read.",
              )}
            </li>
          </ul>
        </div>
      </details>
    </main>
  );
}
