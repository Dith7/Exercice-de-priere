import { type LeagueId, type LeagueStatus, type Zone, leagueStatus, pointDayFor } from "./leagues";
import type { Locale } from "./i18n";
import type { ShareCardData } from "@/components/shareCard";
import { TOTAL_DAYS, type ProgramState, lastDueDay } from "./program";

/** R5 : jours consécutifs cochés en remontant depuis le jour courant, ou la veille s'il n'est pas coché. */
export function computeStreak(checked: ReadonlySet<number>, currentDay: number): number {
  let day = checked.has(currentDay) ? currentDay : currentDay - 1;
  let streak = 0;
  while (day >= 1 && checked.has(day)) {
    streak += 1;
    day -= 1;
  }
  return streak;
}

/** R6 : tous les jours de J1 au jour courant sont cochés. */
export function isUpToDate(checked: ReadonlySet<number>, currentDay: number): boolean {
  if (currentDay < 1) return false;
  for (let day = 1; day <= currentDay; day += 1) {
    if (!checked.has(day)) return false;
  }
  return true;
}

/** F2.7 : jours déjà passés et non cochés. Le jour courant n'est pas encore un retard. */
export function missedDays(checked: ReadonlySet<number>, state: ProgramState): number[] {
  const lastPast = state.phase === "active" ? state.day - 1 : lastDueDay(state);
  const missed: number[] = [];
  for (let day = 1; day <= lastPast; day += 1) {
    if (!checked.has(day)) missed.push(day);
  }
  return missed;
}

export function percentRead(daysRead: number): number {
  return Math.round((daysRead / TOTAL_DAYS) * 100);
}

/** Jours écoulés depuis le dernier pointage (dates AAAA-MM-JJ), ou null sans aucun pointage. */
export function daysSince(lastCheckDate: string | null, today: string): number | null {
  if (!lastCheckDate) return null;
  return Math.max(0, Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${lastCheckDate}T12:00:00Z`)) / 86_400_000));
}

/** Un membre qui n'a rien coché depuis 3 jours, ou jamais, mérite un message personnel. */
export const SILENT_AFTER_DAYS = 3;

/** F7.1 : texte pré-rempli du partage WhatsApp. */
export function shareText(state: ProgramState, checked: ReadonlySet<number>, locale: Locale = "fr"): string {
  const count = `${checked.size}/${TOTAL_DAYS}`;
  const en = locale === "en";
  if (checked.size >= TOTAL_DAYS) {
    return en
      ? `I read the whole New Testament in ${TOTAL_DAYS} days with Exercice de Prière!`
      : `J’ai lu tout le Nouveau Testament en ${TOTAL_DAYS} jours avec Exercice de Prière !`;
  }
  if (state.phase === "active" && checked.has(state.day)) {
    return en ? `Day ${state.day} done, ${count} — Exercice de Prière` : `Jour ${state.day} terminé, ${count} — Exercice de Prière`;
  }
  return en ? `${count} days read — Exercice de Prière` : `${count} jours lus — Exercice de Prière`;
}

/** Ce que montre l'image de partage d'un membre. */
export function shareCardData(name: string, state: ProgramState, checked: ReadonlySet<number>, league: { league: LeagueId; leagueName: string }): ShareCardData {
  return {
    name,
    daysRead: checked.size,
    totalDays: TOTAL_DAYS,
    percent: percentRead(checked.size),
    streak: computeStreak(checked, lastDueDay(state)),
    day: state.phase === "active" ? state.day : null,
    league: league.league,
    leagueName: league.leagueName,
  };
}

export type BoardRow = {
  id: number;
  displayName: string;
  pseudo: string;
  /** Tous les jours cochés, y compris ceux lus en avance (pour l'organisateur). */
  daysRead: number;
  /** Jours cochés dont la date est arrivée : ce qui compte dans le classement. */
  daysDue: number;
  /** Part du programme lue, jours en avance non comptés. */
  percent: number;
  streak: number;
  upToDate: boolean;
  league: LeagueId;
  roundPoints: number;
  zone: Zone | null;
  /** Résultat de la manche précédente : pour féliciter les promus. */
  lastResult: LeagueStatus["lastResult"];
  missed: number;
  readToday: boolean;
  /**
   * Ordre d'arrivée, unique pour chacun (1, 2, 3…), qui départage les ex æquo : d'abord ceux qui ont coché
   * la lecture du jour le jour même, du plus tôt au plus tard (heure du dernier pointage) ; puis les autres
   * dans l'ordre d'arrivée de la veille ; enfin par ordre alphabétique.
   */
  arrival: number;
  lastCheckDate: string | null;
};


export type Board = {
  rows: BoardRow[];
  memberCount: number;
  upToDateCount: number;
  averagePercent: number;
  readTodayCount: number;
  behindCount: number;
  leagueCounts: Record<LeagueId, number>;
};

/**
 * F4.1 à F4.4 : lignes triées et statistiques globales du tableau du groupe. `checkDates[i]` est la date de pointage de `days[i]`.
 * `todayCheckedAt` / `yesterdayCheckedAt` : heure du dernier pointage de la lecture du jour (de la veille), s'il a été fait à sa date.
 */
export function buildBoard(
  members: ReadonlyArray<{
    id: number;
    displayName: string;
    pseudo: string;
    days: readonly number[];
    checkDates: readonly string[];
    todayCheckedAt?: number | null;
    yesterdayCheckedAt?: number | null;
  }>,
  state: ProgramState,
): Board {
  const currentDay = lastDueDay(state);
  const arrivals = [...members]
    .sort(
      (a, b) =>
        (a.todayCheckedAt ?? Infinity) - (b.todayCheckedAt ?? Infinity) ||
        (a.yesterdayCheckedAt ?? Infinity) - (b.yesterdayCheckedAt ?? Infinity) ||
        a.pseudo.localeCompare(b.pseudo, "fr"),
    )
    .map((member) => member.id);
  const rows = members.map((member): BoardRow => {
    const checked = new Set(member.days);
    const status = leagueStatus(member.days.map((day, index) => pointDayFor(day, member.checkDates[index])), state);
    // Cocher d'avance ne fait pas passer devant ceux qui lisent au rythme du programme.
    const daysDue = [...checked].filter((day) => day <= currentDay).length;
    return {
      id: member.id,
      displayName: member.displayName,
      pseudo: member.pseudo,
      daysRead: checked.size,
      daysDue,
      percent: percentRead(daysDue),
      streak: computeStreak(checked, currentDay),
      upToDate: isUpToDate(checked, currentDay),
      league: status.league,
      roundPoints: status.points,
      zone: status.zone,
      lastResult: status.lastResult,
      missed: missedDays(checked, state).length,
      readToday: state.phase === "active" && checked.has(state.day),
      arrival: arrivals.indexOf(member.id) + 1,
      lastCheckDate: member.checkDates.reduce<string | null>((latest, date) => (latest && latest > date ? latest : date), null),
    };
  });
  rows.sort((a, b) => b.daysDue - a.daysDue || a.arrival - b.arrival);

  const totalDaysRead = rows.reduce((sum, row) => sum + row.daysDue, 0);
  return {
    rows,
    memberCount: rows.length,
    upToDateCount: rows.filter((row) => row.upToDate).length,
    averagePercent: rows.length ? Math.round((totalDaysRead / (rows.length * TOTAL_DAYS)) * 100) : 0,
    readTodayCount: rows.filter((row) => row.readToday).length,
    behindCount: rows.filter((row) => row.missed > 0).length,
    leagueCounts: {
      bronze: rows.filter((row) => row.league === "bronze").length,
      argent: rows.filter((row) => row.league === "argent").length,
      or: rows.filter((row) => row.league === "or").length,
      diamant: rows.filter((row) => row.league === "diamant").length,
    },
  };
}
