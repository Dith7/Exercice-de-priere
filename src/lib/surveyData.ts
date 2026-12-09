import { randomUUID } from "node:crypto";
import { and, count, eq } from "drizzle-orm";
import { db } from "./db";
import { surveyParticipants, surveyResponses } from "./db/schema";
import type { Answers, SurveyKey } from "./survey";

export async function hasAnswered(memberId: number, survey: SurveyKey): Promise<boolean> {
  const [row] = await db
    .select({ memberId: surveyParticipants.memberId })
    .from(surveyParticipants)
    .where(and(eq(surveyParticipants.memberId, memberId), eq(surveyParticipants.survey, survey)));
  return Boolean(row);
}

/**
 * Enregistre une réponse anonyme. Le membre est noté comme ayant répondu, la réponse est rangée à part sans lui.
 * Renvoie false s'il avait déjà répondu (deux envois presque simultanés, par exemple).
 */
export async function saveSurveyResponse(memberId: number, survey: SurveyKey, answers: Answers): Promise<boolean> {
  return db.transaction(async (tx) => {
    const inserted = await tx.insert(surveyParticipants).values({ memberId, survey }).onConflictDoNothing().returning({ memberId: surveyParticipants.memberId });
    if (inserted.length === 0) return false;
    await tx.insert(surveyResponses).values({ id: randomUUID(), survey, answers });
    return true;
  });
}

export async function getSurveyResponses(survey: SurveyKey): Promise<Answers[]> {
  const rows = await db.select({ answers: surveyResponses.answers }).from(surveyResponses).where(eq(surveyResponses.survey, survey));
  return rows.map((row) => row.answers as Answers);
}

export async function countSurveyParticipants(survey: SurveyKey): Promise<number> {
  const [row] = await db.select({ n: count() }).from(surveyParticipants).where(eq(surveyParticipants.survey, survey));
  return row?.n ?? 0;
}
