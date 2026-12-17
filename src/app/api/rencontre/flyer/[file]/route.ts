import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getMeetingSettings } from "@/lib/rencontreData";
import { getCurrentMember, hasAdminAccess, isAdminPseudo } from "@/lib/session";

/** Les fichiers du flyer, hors de public/ : seul l'organisateur les voit tant qu'il ne les a pas montrés aux lecteurs. */
const FILES: Record<string, string> = {
  "flyer-viens-fr.jpg": "image/jpeg",
  "flyer-viens-en.jpg": "image/jpeg",
  "flyer-viens-fr.pdf": "application/pdf",
  "flyer-viens-en.pdf": "application/pdf",
};

/** GET /api/rencontre/flyer/flyer-viens-fr.jpg (ou -en, ou .pdf). */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const type = FILES[file];
  if (!type) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  const member = await getCurrentMember();
  if (!member) return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  const admin = isAdminPseudo(member.pseudo) && (await hasAdminAccess(member.id));
  if (!admin && !(await getMeetingSettings()).flyerShared) return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  const body = await readFile(path.join(process.cwd(), "private", "flyers", file));
  return new NextResponse(new Uint8Array(body), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "private, no-store",
      ...(type === "application/pdf" ? { "Content-Disposition": `attachment; filename="${file}"` } : {}),
    },
  });
}
