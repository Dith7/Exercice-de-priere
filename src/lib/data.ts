import { and, asc, desc, eq, isNull, or, sql } from "drizzle-orm";
import { db } from "./db";
import { encouragements, formationProgress, members, progress, pushSubscriptions, readings, uncheckedProgress, verseMarks } from "./db/schema";
import { pointDayFor } from "./leagues";
import type { ChapterRef } from "./passages";
import { type ProgramState, dateOfDay } from "./program";
import { type HighlightColor, type VerseMark, type VerseRef, compareVerses } from "./verses";
import { buildBoard, type Board } from "./progress";

export type Reading = typeof readings.$inferSelect;

// R7 : le plan est fixe, inutile de le relire en base à chaque requête.
let readingsPromise: Promise<Reading[]> | null = null;

export function getReadings(): Promise<Reading[]> {
  readingsPromise ??= db
    .select()
    .from(readings)
    .orderBy(asc(readings.day))
    .catch((error) => {
      readingsPromise = null;
      throw error;
    });
  return readingsPromise;
}

export async function getReading(day: number): Promise<Reading> {
  const reading = (await getReadings()).find((item) => item.day === day);
  if (!reading) throw new Error(`Plan de lecture incomplet : jour ${day} introuvable.`);
  return reading;
}

/** Date du pointage en heure de Douala, sous la forme AAAA-MM-JJ. */
export const checkDate = sql<string>`to_char(${progress.checkedAt} at time zone 'Africa/Douala', 'YYYY-MM-DD')`;

export async function getCheckedDays(memberId: number): Promise<Set<number>> {
  const rows = await db.select({ day: progress.day }).from(progress).where(eq(progress.memberId, memberId));
  return new Set(rows.map((row) => row.day));
}

export async function getMemberChecks(
  memberId: number,
): Promise<{ checked: Set<number>; checkDates: string[]; pointDays: number[] }> {
  const rows = await db.select({ day: progress.day, date: checkDate }).from(progress).where(eq(progress.memberId, memberId));
  return {
    checked: new Set(rows.map((row) => row.day)),
    checkDates: rows.map((row) => row.date),
    pointDays: rows.map((row) => pointDayFor(row.day, row.date)),
  };
}

/**
 * R3 et R4 : coche ou décoche un jour ; répéter la même action n'a aucun effet.
 * Un jour recoché reprend sa première date de pointage : son point reste dans la manche où il a été gagné.
 */
export async function setDayCheck(memberId: number, day: number, checked: boolean, at: Date): Promise<void> {
  await db.transaction(async (tx) => {
    const same = (table: typeof progress | typeof uncheckedProgress) => and(eq(table.memberId, memberId), eq(table.day, day));
    if (checked) {
      const [saved] = await tx.delete(uncheckedProgress).where(same(uncheckedProgress)).returning({ checkedAt: uncheckedProgress.checkedAt });
      // Déjà coché : rien ne change, pas même l'heure d'arrivée.
      await tx.insert(progress).values({ memberId, day, checkedAt: saved?.checkedAt ?? at, lastCheckedAt: at }).onConflictDoNothing();
    } else {
      const [removed] = await tx.delete(progress).where(same(progress)).returning({ checkedAt: progress.checkedAt });
      if (removed) {
        await tx
          .insert(uncheckedProgress)
          .values({ memberId, day, checkedAt: removed.checkedAt })
          .onConflictDoUpdate({ target: [uncheckedProgress.memberId, uncheckedProgress.day], set: { checkedAt: removed.checkedAt } });
      }
    }
  });
}

export async function getFormationsDone(memberId: number): Promise<Set<number>> {
  const rows = await db.select({ formation: formationProgress.formation }).from(formationProgress).where(eq(formationProgress.memberId, memberId));
  return new Set(rows.map((row) => row.formation));
}

/** L'état voulu est explicite : répéter la même action n'a aucun effet. */
export async function setFormationDone(memberId: number, formation: number, done: boolean, at: Date): Promise<void> {
  if (done) {
    await db.insert(formationProgress).values({ memberId, formation, completedAt: at }).onConflictDoNothing();
  } else {
    await db.delete(formationProgress).where(and(eq(formationProgress.memberId, memberId), eq(formationProgress.formation, formation)));
  }
}

/** Pour l'organisateur : nombre de membres qui ont coché au moins un jour, à chaque date (heure de Douala). */
export async function getDailyActivity(): Promise<Map<string, number>> {
  const rows = await db
    .select({ date: checkDate, count: sql<number>`count(distinct ${progress.memberId})::int` })
    .from(progress)
    .groupBy(checkDate);
  return new Map(rows.map((row) => [row.date, row.count]));
}

/** Pour l'organisateur : les noms WhatsApp notés, par membre. */
export async function getWhatsappNames(): Promise<Map<number, string>> {
  const rows = await db.select({ id: members.id, name: members.whatsappName }).from(members).where(sql`${members.whatsappName} is not null`);
  return new Map(rows.map((row) => [row.id, row.name as string]));
}

/** Pour l'organisateur : tout ce que la fiche d'un membre affiche. Ses notes et favoris restent privés. */
export async function getMemberDetail(memberId: number) {
  const [member] = await db
    .select({
      id: members.id,
      pseudo: members.pseudo,
      displayName: members.displayName,
      whatsappName: members.whatsappName,
      birthday: members.birthday,
      createdAt: members.createdAt,
      installedAt: members.installedAt,
    })
    .from(members)
    .where(eq(members.id, memberId));
  if (!member) return null;
  const [checks, formations, devices] = await Promise.all([
    db.select({ day: progress.day, date: checkDate }).from(progress).where(eq(progress.memberId, memberId)).orderBy(asc(progress.day)),
    getFormationsDone(memberId),
    countSubscriptions(memberId),
  ]);
  return { member, checks, formations: [...formations].sort(), devices };
}

/** Pour l'organisateur : les formations terminées de chaque membre. */
export async function getFormationsByMember(): Promise<Map<number, number[]>> {
  const rows = await db.select({ memberId: formationProgress.memberId, formation: formationProgress.formation }).from(formationProgress);
  const map = new Map<number, number[]>();
  for (const row of rows) map.set(row.memberId, [...(map.get(row.memberId) ?? []), row.formation].sort());
  return map;
}

/**
 * Heure d'arrivée sur le jour du programme d'il y a `daysAgo` jours : son dernier pointage, s'il a été fait à sa date.
 * Un jour coché en avance ne compte pas comme « premier ».
 */
function arrivalAt(state: ProgramState, daysAgo: number) {
  if (state.phase !== "active" || state.day - daysAgo < 1) return sql<null>`null`;
  const day = state.day - daysAgo;
  const lastCheckDate = sql`to_char(${progress.lastCheckedAt} at time zone 'Africa/Douala', 'YYYY-MM-DD')`;
  return sql<number | null>`(extract(epoch from min(${progress.lastCheckedAt}) filter (where ${progress.day} = ${day} and ${lastCheckDate} = ${dateOfDay(day)})) * 1000)::float8`;
}

export async function getBoard(state: ProgramState): Promise<Board> {
  const rows = await db
    .select({
      id: members.id,
      displayName: members.displayName,
      pseudo: members.pseudo,
      // Même ordre dans les deux listes : la date de pointage d'un jour se lit au même rang.
      days: sql<number[]>`coalesce(array_agg(${progress.day} order by ${progress.day}) filter (where ${progress.day} is not null), '{}')`,
      checkDates: sql<string[]>`coalesce(array_agg(${checkDate} order by ${progress.day}) filter (where ${progress.day} is not null), '{}')`,
      todayCheckedAt: arrivalAt(state, 0),
      yesterdayCheckedAt: arrivalAt(state, 1),
    })
    .from(members)
    .leftJoin(progress, eq(progress.memberId, members.id))
    .groupBy(members.id);
  return buildBoard(rows, state);
}

export async function countSubscriptions(memberId: number): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.memberId, memberId));
  return row.count;
}

/** Jour et mois de naissance du membre (« MM-JJ »), ou null pour l'effacer. */
export async function setBirthday(memberId: number, birthday: string | null): Promise<void> {
  await db.update(members).set({ birthday }).where(eq(members.id, memberId));
}

/** Pour l'organisateur : les membres qui ont indiqué leur anniversaire. */
export async function getBirthdays() {
  return db
    .select({ id: members.id, displayName: members.displayName, whatsappName: members.whatsappName, birthday: members.birthday, locale: members.locale })
    .from(members)
    .where(sql`${members.birthday} is not null`);
}

/** Pour l'outil de flyer : ce qu'il faut savoir d'un membre. */
export async function getFlyerMember(memberId: number) {
  const [member] = await db
    .select({ id: members.id, displayName: members.displayName, whatsappName: members.whatsappName, birthday: members.birthday, locale: members.locale })
    .from(members)
    .where(eq(members.id, memberId));
  return member ?? null;
}

/** La première date est gardée : répéter l'appel n'a aucun effet. */
export async function markInstalled(memberId: number, at: Date): Promise<void> {
  await db.update(members).set({ installedAt: at }).where(and(eq(members.id, memberId), isNull(members.installedAt)));
}

export async function countInstalled(): Promise<number> {
  const [row] = await db.select({ count: sql<number>`count(${members.installedAt})::int` }).from(members);
  return row.count;
}

export async function countMembersWithReminders(): Promise<number> {
  const [row] = await db.select({ count: sql<number>`count(distinct ${pushSubscriptions.memberId})::int` }).from(pushSubscriptions);
  return row.count;
}

export async function getLatestEncouragement(): Promise<{ id: number; body: string } | null> {
  const [row] = await db
    .select({ id: encouragements.id, body: encouragements.body })
    .from(encouragements)
    .orderBy(desc(encouragements.id))
    .limit(1);
  return row ?? null;
}

export function listEncouragements() {
  return db.select().from(encouragements).orderBy(desc(encouragements.id)).limit(20);
}

const markColumns = {
  book: verseMarks.book,
  chapter: verseMarks.chapter,
  verse: verseMarks.verse,
  color: verseMarks.color,
  favorite: verseMarks.favorite,
  note: verseMarks.note,
};
const toMark = (row: { book: string; chapter: number; verse: number; color: string | null; favorite: boolean; note: string | null }): VerseMark => ({
  ...row,
  color: row.color as HighlightColor | null,
});

/** Les versets marqués des chapitres d'une page de lecture. */
export async function getVerseMarks(memberId: number, chapters: readonly ChapterRef[]): Promise<VerseMark[]> {
  if (chapters.length === 0) return [];
  const rows = await db
    .select(markColumns)
    .from(verseMarks)
    .where(and(eq(verseMarks.memberId, memberId), or(...chapters.map((ref) => and(eq(verseMarks.book, ref.book), eq(verseMarks.chapter, ref.chapter))))));
  return rows.map(toMark);
}

/** Tous les versets marqués d'un membre, dans l'ordre de la Bible. */
export async function getAllVerseMarks(memberId: number): Promise<VerseMark[]> {
  const rows = await db.select(markColumns).from(verseMarks).where(eq(verseMarks.memberId, memberId));
  return rows.map(toMark).sort(compareVerses);
}

/** Change seulement ce qui est précisé (couleur, favori, note). Répéter la même action n'a aucun effet. */
export async function setVerseMarks(
  memberId: number,
  refs: readonly VerseRef[],
  change: { color?: HighlightColor | null; favorite?: boolean; note?: string | null },
  at: Date,
): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .insert(verseMarks)
      .values(
        refs.map((ref) => ({ memberId, ...ref, color: change.color ?? null, favorite: change.favorite ?? false, note: change.note ?? null, updatedAt: at })),
      )
      .onConflictDoUpdate({
        target: [verseMarks.memberId, verseMarks.book, verseMarks.chapter, verseMarks.verse],
        set: {
          ...(change.color !== undefined ? { color: change.color } : {}),
          ...(change.favorite !== undefined ? { favorite: change.favorite } : {}),
          ...(change.note !== undefined ? { note: change.note } : {}),
          updatedAt: at,
        },
      });
    await tx
      .delete(verseMarks)
      .where(and(eq(verseMarks.memberId, memberId), isNull(verseMarks.color), eq(verseMarks.favorite, false), isNull(verseMarks.note)));
  });
}
