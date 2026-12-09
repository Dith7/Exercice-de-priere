import { sql } from "drizzle-orm";
import { db, pool } from "../src/lib/db";
import { readings } from "../src/lib/db/schema";
import { READING_PLAN } from "../src/lib/plan";
import { dateOfDay } from "../src/lib/program";

// R7 : le plan n'est pas modifiable depuis l'app. Relancer ce script aligne la base sur le code, dates comprises.
async function main() {
  const inserted = await db
    .insert(readings)
    .values(READING_PLAN.map((item, index) => ({ day: index + 1, date: dateOfDay(index + 1), ...item })))
    .onConflictDoUpdate({ target: readings.day, set: { date: sql`excluded.date`, passage: sql`excluded.passage`, chapters: sql`excluded.chapters` } })
    .returning({ day: readings.day, date: readings.date });
  console.log(`Plan de lecture : ${inserted.length} jours, du ${inserted[0].date} au ${inserted[inserted.length - 1].date}.`);
  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
