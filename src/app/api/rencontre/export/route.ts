import { NextResponse } from "next/server";
import { csvCell, helpLabel, teamLabel } from "@/lib/rencontre";
import { listRegistrations } from "@/lib/rencontreData";
import { getCurrentMember, hasAdminAccess, isAdminPseudo } from "@/lib/session";

function instant(date: Date | null): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Douala", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(date);
}

/** GET /api/rencontre/export : la liste des inscrits en CSV (point-virgule, UTF-8 avec BOM : Excel l'ouvre tel quel). */
export async function GET() {
  const member = await getCurrentMember();
  if (!member || !isAdminPseudo(member.pseudo) || !(await hasAdminAccess(member.id))) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }
  const rows = (await listRegistrations()).filter((row) => row.status === "inscrit");
  const header = ["Nom et prénom", "Pseudo", "Téléphone", "Team", "Moment marquant", "Témoignage", "Témoignage (détail)", "Sujet de prière", "Participation à l'organisation", "Inscrit le", "Présent"];
  const lines = rows.map((row) =>
    [
      row.fullName,
      row.pseudo,
      row.phone,
      teamLabel(row.team),
      row.highlight,
      row.testimony ? "Oui" : "Non",
      row.testimonyText,
      row.prayer,
      row.help.map((id) => helpLabel(id)).join(", "),
      instant(row.createdAt),
      row.presentAt ? `Oui (${instant(row.presentAt)})` : "",
    ]
      .map(csvCell)
      .join(";"),
  );
  const body = "\uFEFF" + [header.map(csvCell).join(";"), ...lines].join("\r\n");
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="inscrits-rencontre-viens.csv"',
      "Cache-Control": "no-store",
    },
  });
}
