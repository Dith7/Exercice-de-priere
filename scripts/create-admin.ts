import bcrypt from "bcryptjs";
import { db, pool } from "../src/lib/db";
import { members } from "../src/lib/db/schema";
import { normalizePseudo, pinSchema, pseudoSchema } from "../src/lib/validation";

// Usage : npm run admin:create -- Madex 1234
// À lancer avant de partager le lien : le pseudo ADMIN_PSEUDO est refusé à l'inscription.
async function main() {
  const displayName = pseudoSchema.parse(process.argv[2]);
  const pin = pinSchema.parse(process.argv[3]);
  const pseudo = normalizePseudo(displayName);

  if (pseudo !== process.env.ADMIN_PSEUDO?.toLowerCase()) {
    throw new Error(`Le pseudo doit correspondre à ADMIN_PSEUDO (${process.env.ADMIN_PSEUDO ?? "non défini"}).`);
  }

  const inserted = await db
    .insert(members)
    .values({ pseudo, displayName, pinHash: await bcrypt.hash(pin, 10) })
    .onConflictDoNothing()
    .returning({ id: members.id });
  console.log(inserted.length ? `Compte organisateur « ${displayName} » créé.` : "Ce compte existe déjà : rien n'a changé.");
  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
