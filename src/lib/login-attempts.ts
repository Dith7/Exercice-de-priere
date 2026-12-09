import { eq, sql } from "drizzle-orm";
import { db } from "./db";
import { loginAttempts } from "./db/schema";

export const MAX_ATTEMPTS = 5;

export type AttemptReservation =
  | { allowed: true; remaining: number }
  | { allowed: false; minutesLeft: number };

/**
 * F1.6 : réserve un essai AVANT de vérifier le PIN. L'incrément est atomique : des requêtes simultanées
 * ne peuvent donc pas dépasser la limite, ce qui arriverait si le compteur n'était mis à jour qu'après
 * la vérification. Un PIN correct efface ensuite le compteur (clearAttempts).
 */
export async function reserveAttempt(key: string): Promise<AttemptReservation> {
  const result = await db.execute<{ failed_count: number; locked_until: Date | null }>(sql`
    INSERT INTO login_attempts (pseudo, failed_count, locked_until)
    VALUES (${key}, 1, NULL)
    ON CONFLICT (pseudo) DO UPDATE SET
      failed_count = CASE
        WHEN login_attempts.locked_until <= now() THEN 1
        ELSE login_attempts.failed_count + 1
      END,
      locked_until = CASE
        WHEN login_attempts.locked_until <= now() THEN NULL
        WHEN login_attempts.locked_until IS NOT NULL THEN login_attempts.locked_until
        WHEN login_attempts.failed_count + 1 >= ${MAX_ATTEMPTS} THEN now() + interval '15 minutes'
        ELSE NULL
      END
    RETURNING failed_count, locked_until
  `);
  const { failed_count: count, locked_until: lockedUntil } = result.rows[0];

  if (count > MAX_ATTEMPTS) {
    const msLeft = lockedUntil ? new Date(lockedUntil).getTime() - Date.now() : 0;
    return { allowed: false, minutesLeft: Math.max(1, Math.ceil(msLeft / 60_000)) };
  }
  return { allowed: true, remaining: MAX_ATTEMPTS - count };
}

export async function clearAttempts(key: string): Promise<void> {
  await db.delete(loginAttempts).where(eq(loginAttempts.pseudo, key));
}
