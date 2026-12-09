import { type Locale, intlLocale } from "./i18n";

export const PROGRAM_TIME_ZONE = "Africa/Douala";
export const PROGRAM_START = "2026-11-08";
export const TOTAL_DAYS = 45;
/** Début du jour 1, heure de Douala (UTC+1, sans changement d'heure). */
export const PROGRAM_START_INSTANT = "2026-11-08T00:00:00+01:00";

export type ProgramState =
  | { phase: "before"; daysUntilStart: number }
  | { phase: "active"; day: number }
  | { phase: "after" };

const MS_PER_DAY = 86_400_000;

function toUtcMs(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

/** R1 : la date du jour se calcule toujours en heure de Douala. */
export function todayInDouala(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: PROGRAM_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** R2 : jour N = 8 novembre 2026 + (N - 1) jours. */
export function dateOfDay(day: number): string {
  return new Date(toUtcMs(PROGRAM_START) + (day - 1) * MS_PER_DAY).toISOString().slice(0, 10);
}

export function programStateFor(date: string): ProgramState {
  const day = Math.round((toUtcMs(date) - toUtcMs(PROGRAM_START)) / MS_PER_DAY) + 1;
  if (day < 1) return { phase: "before", daysUntilStart: 1 - day };
  if (day > TOTAL_DAYS) return { phase: "after" };
  return { phase: "active", day };
}

/** La date du jour pour le programme : celle de Douala, ou la date forcée pour les tests. */
export function programToday(now: Date = new Date()): string {
  const override = process.env.PROGRAM_TODAY_OVERRIDE;
  if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) return override;
  return todayInDouala(now);
}

export function getProgramState(now: Date = new Date()): ProgramState {
  return programStateFor(programToday(now));
}

/** L'instant présent, ou midi à la date forcée pour les tests : les pointages suivent ainsi la date simulée. */
export function programNow(): Date {
  const override = process.env.PROGRAM_TODAY_OVERRIDE;
  if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) return new Date(`${override}T12:00:00+01:00`);
  return new Date();
}

/** Dernier jour échu : le jour en cours, ou le dernier une fois le programme terminé. Sert aux séries et aux retards. */
export function lastDueDay(state: ProgramState): number {
  if (state.phase === "before") return 0;
  return state.phase === "active" ? state.day : TOTAL_DAYS;
}

/** R3 : dès le lancement, chaque jour se coche, en retard comme en avance (décision du 9 novembre 2026). */
export function canCheckDay(state: ProgramState, day: number): boolean {
  return state.phase !== "before" && Number.isInteger(day) && day >= 1 && day <= TOTAL_DAYS;
}

function formatDate(date: string, options: Intl.DateTimeFormatOptions, locale: Locale = "fr"): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { timeZone: "UTC", ...options }).format(new Date(`${date}T12:00:00Z`));
}

/** « dimanche 8 novembre », « Sunday 8 November » */
export function formatDateLong(date: string, locale: Locale = "fr"): string {
  return formatDate(date, { weekday: "long", day: "numeric", month: "long" }, locale);
}

/** « 8 novembre », « 8 November » */
export function formatDayMonth(date: string, locale: Locale = "fr"): string {
  return formatDate(date, { day: "numeric", month: "long" }, locale);
}

/** « dim. 8 nov. », « Sun 8 Nov » */
export function formatDateShort(date: string, locale: Locale = "fr"): string {
  return formatDate(date, { weekday: "short", day: "numeric", month: "short" }, locale);
}

/** En-tête d'un bloc, comme sur le PDF : « 5 – 13 nov. » ou « 23/11 – 1/12 ». */
export function formatRange(start: string, end: string, locale: Locale = "fr"): string {
  const day = (date: string) => Number(date.slice(8, 10));
  const month = (date: string) => Number(date.slice(5, 7));
  if (month(start) !== month(end)) return `${day(start)}/${month(start)} – ${day(end)}/${month(end)}`;
  return `${day(start)} – ${day(end)} ${formatDate(end, { month: "short" }, locale)}`;
}

export function isSunday(date: string): boolean {
  return new Date(`${date}T12:00:00Z`).getUTCDay() === 0;
}
