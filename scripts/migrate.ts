import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, pool } from "../src/lib/db";

async function main() {
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Migrations appliquées.");
  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
