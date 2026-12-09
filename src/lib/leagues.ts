import type { Locale } from "./i18n";
import { TOTAL_DAYS, type ProgramState, dateOfDay, formatDateLong, programStateFor } from "./program";

/**
 * Ligues inspirées de Duolingo : on gagne des points pendant une manche, puis on monte, on reste ou on descend.
 * Une manche dure 9 jours, comme les blocs du calendrier papier.
 * Le passage dépend d'un seuil et non d'un rang : lire chaque jour garantit de monter, quels que soient les autres.
 * Tout se déduit des dates de pointage : aucune donnée à stocker, et aucun calcul à planifier en fin de manche.
 */
export const ROUND_LENGTH = 9;
export const ROUND_COUNT = 5;
export const PROMOTE_AT = 7;
export const RELEGATE_BELOW = 4;

export const LEAGUES = [
  { id: "bronze", name: "Bronze" },
  { id: "argent", name: "Argent" },
  { id: "or", name: "Or" },
  { id: "diamant", name: "Diamant" },
] as const;

export type LeagueId = (typeof LEAGUES)[number]["id"];

const LEAGUE_NAMES_EN: Record<LeagueId, string> = { bronze: "Bronze", argent: "Silver", or: "Gold", diamant: "Diamond" };

export function leagueNameOf(id: LeagueId, locale: Locale = "fr"): string {
  return locale === "en" ? LEAGUE_NAMES_EN[id] : (LEAGUES.find((league) => league.id === id)?.name ?? id);
}
export type Zone = "haut" | "milieu" | "bas";

export type LeagueStatus = {
  league: LeagueId;
  leagueName: string;
  nextLeagueName: string | null;
  round: number;
  firstDay: number;
  lastDay: number;
  points: number;
  daysLeft: number;
  zone: Zone | null;
  lastResult: "up" | "down" | "same" | null;
  /** Points de la manche précédente, et ligue où elle s'est jouée : de quoi annoncer le résultat. */
  previousPoints: number | null;
  previousLeague: LeagueId | null;
  started: boolean;
  finished: boolean;
};

/** Jour du programme où un pointage a été fait : un pointage hors programme compte dans la manche la plus proche. */
export function checkDayFor(date: string): number {
  const state = programStateFor(date);
  if (state.phase === "before") return 1;
  return state.phase === "after" ? TOTAL_DAYS : state.day;
}

/**
 * Jour où un jour coché rapporte son point : celui du pointage, mais jamais avant la date prévue du jour.
 * Lire en avance ne pénalise donc pas, et ne permet pas non plus de monter d'un coup.
 */
export function pointDayFor(day: number, checkDate: string): number {
  return Math.max(checkDayFor(checkDate), day);
}

export function roundOfDay(day: number): number {
  return Math.min(ROUND_COUNT, Math.max(1, Math.ceil(day / ROUND_LENGTH)));
}

function roundDays(round: number) {
  return { firstDay: (round - 1) * ROUND_LENGTH + 1, lastDay: round * ROUND_LENGTH };
}

/**
 * `checkDays` : pour chaque jour coché, le jour où il rapporte son point (voir pointDayFor). Un jour rattrapé
 * rapporte donc un point dans la manche en cours, ce qui récompense ceux qui accélèrent pour revenir.
 */
export function leagueStatus(checkDays: readonly number[], state: ProgramState, locale: Locale = "fr"): LeagueStatus {
  const currentDay = state.phase === "active" ? state.day : state.phase === "after" ? TOTAL_DAYS : 0;
  const round = state.phase === "before" ? 1 : roundOfDay(currentDay);
  const completed = state.phase === "before" ? 0 : state.phase === "after" ? ROUND_COUNT : round - 1;

  // Un jour lu en avance ne rapporte rien tant que sa date n'est pas arrivée.
  const due = checkDays.filter((day) => day <= currentDay);
  const pointsIn = (target: number) => due.filter((day) => roundOfDay(day) === target).length;

  let level = 0;
  let lastResult: LeagueStatus["lastResult"] = null;
  let previousPoints: number | null = null;
  let previousLevel: number | null = null;
  for (let index = 1; index <= completed; index += 1) {
    const points = pointsIn(index);
    previousPoints = points;
    previousLevel = level;
    if (points >= PROMOTE_AT && level < LEAGUES.length - 1) {
      level += 1;
      lastResult = "up";
    } else if (points < RELEGATE_BELOW && level > 0) {
      level -= 1;
      lastResult = "down";
    } else {
      lastResult = "same";
    }
  }

  const { firstDay, lastDay } = roundDays(round);
  const points = state.phase === "before" ? 0 : pointsIn(round);

  let zone: Zone | null = null;
  if (state.phase === "active") {
    // Comparaison au rythme attendu : au début d'une manche, personne n'est encore « en danger ».
    const elapsed = state.day - firstDay + 1;
    if (points >= Math.ceil((elapsed * PROMOTE_AT) / ROUND_LENGTH)) zone = "haut";
    else if (level > 0 && points < Math.floor((elapsed * RELEGATE_BELOW) / ROUND_LENGTH)) zone = "bas";
    else zone = "milieu";
  }

  return {
    league: LEAGUES[level].id,
    leagueName: leagueNameOf(LEAGUES[level].id, locale),
    nextLeagueName: LEAGUES[level + 1] ? leagueNameOf(LEAGUES[level + 1].id, locale) : null,
    round,
    firstDay,
    lastDay,
    points,
    daysLeft: state.phase === "active" ? lastDay - state.day : 0,
    zone,
    lastResult,
    previousPoints,
    previousLeague: previousLevel === null ? null : LEAGUES[previousLevel].id,
    started: state.phase !== "before",
    finished: state.phase === "after",
  };
}

/** Objectif de la manche : monter, ou rester en Diamant. */
export function roundGoal(status: LeagueStatus): number {
  return status.nextLeagueName ? PROMOTE_AT : RELEGATE_BELOW;
}

function readings(count: number, locale: Locale): string {
  if (locale === "en") return count > 1 ? `${count} more readings` : "1 more reading";
  return count > 1 ? `Encore ${count} lectures` : "Encore 1 lecture";
}

export function leagueMessage(status: LeagueStatus, locale: Locale = "fr"): string {
  const en = locale === "en";
  if (!status.started) return en ? "Everyone starts in Bronze. Read every day to move up." : "Tout le monde commence en Bronze. Lisez chaque jour pour monter.";
  if (status.finished) return en ? `You finish the programme in the ${status.leagueName} league.` : `Vous terminez le programme en ligue ${status.leagueName}.`;
  const missing = roundGoal(status) - status.points;
  if (status.nextLeagueName) {
    if (missing > 0) return en ? `${readings(missing, locale)} to move up to ${status.nextLeagueName}.` : `${readings(missing, locale)} pour monter en ${status.nextLeagueName}.`;
    return en ? `Well done, you move up to ${status.nextLeagueName} at the end of the round!` : `Bravo, vous montez en ${status.nextLeagueName} à la fin de la manche !`;
  }
  if (missing > 0) return en ? `${readings(missing, locale)} to stay in ${status.leagueName}.` : `${readings(missing, locale)} pour rester en ${status.leagueName}.`;
  return en ? `Well done, you keep your place in ${status.leagueName}!` : `Bravo, vous gardez votre place en ${status.leagueName} !`;
}

export function roundLabel(status: LeagueStatus, locale: Locale = "fr"): string {
  const en = locale === "en";
  const base = en ? `Round ${status.round} of ${ROUND_COUNT}` : `Manche ${status.round} sur ${ROUND_COUNT}`;
  if (!status.started) return en ? `Starts on ${formatDateLong(dateOfDay(1), locale)}` : `Début le ${formatDateLong(dateOfDay(1))}`;
  if (status.finished) return en ? "Programme complete" : "Programme terminé";
  if (status.daysLeft === 0) return en ? `${base}, last day` : `${base}, dernier jour`;
  if (en) return `${base}, ${status.daysLeft} day${status.daysLeft > 1 ? "s" : ""} left`;
  return `${base}, encore ${status.daysLeft} jour${status.daysLeft > 1 ? "s" : ""}`;
}

function pointsLabel(points: number, locale: Locale): string {
  if (locale === "en") return `${points} point${points === 1 ? "" : "s"}`;
  return `${points} point${points > 1 ? "s" : ""}`;
}

export type RoundNews = { result: "up" | "down" | "same"; title: string; body: string };

/**
 * Au début d'une manche, le résultat de la précédente : montée, maintien ou descente.
 * Même texte dans la notification et dans la fenêtre à l'ouverture de l'app.
 */
export function roundNews(status: LeagueStatus, locale: Locale = "fr"): RoundNews | null {
  if (!status.started || status.finished || !status.lastResult || status.previousPoints === null || !status.previousLeague) return null;
  const en = locale === "en";
  const league = status.leagueName;
  const next = status.nextLeagueName;
  const done = status.round - 1;
  const points = pointsLabel(status.previousPoints, locale);
  const reset = en ? `Round ${status.round} starts: everyone is back to 0.` : `La manche ${status.round} commence : tout le monde repart à 0.`;

  if (status.lastResult === "up") {
    return {
      result: "up",
      title: en ? `Promotion: ${league} league!` : `Promotion : ligue ${league} !`,
      body: en ? `Well done! With ${points} in round ${done}, you move up to ${league}. ${reset}` : `Bravo ! Avec ${points} sur la manche ${done}, vous montez en ${league}. ${reset}`,
    };
  }
  if (status.lastResult === "down") {
    const above = leagueNameOf(status.previousLeague, locale);
    return {
      result: "down",
      title: en ? `Round ${status.round}: a new chance` : `Manche ${status.round} : une nouvelle chance`,
      body: en
        ? `You start this round in ${league}. Everyone is back to 0: ${PROMOTE_AT} readings in this round to climb back to ${above}.`
        : `Vous repartez en ${league}. Tout le monde repart à 0 : ${PROMOTE_AT} lectures dans cette manche pour remonter en ${above}.`,
    };
  }
  if (!next) {
    return {
      result: "same",
      title: en ? `You stay in ${league}` : `Vous restez en ${league}`,
      body: en
        ? `${points} in round ${done}: you keep your place in ${league}. ${reset}`
        : `${points} sur la manche ${done} : vous gardez votre place en ${league}. ${reset}`,
    };
  }
  const kept = status.previousPoints > 0 ? (en ? `${points} in round ${done}: you stay in ${league}. ` : `${points} sur la manche ${done} : vous restez en ${league}. `) : "";
  return {
    result: "same",
    title: en ? `Round ${status.round}: here we go` : `Manche ${status.round} : c'est parti`,
    body: en
      ? `${kept}Everyone is back to 0: ${PROMOTE_AT} readings in this round to move up to ${next}.`
      : `${kept}Tout le monde repart à 0 : ${PROMOTE_AT} lectures dans cette manche pour monter en ${next}.`,
  };
}
