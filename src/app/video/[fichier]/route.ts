import path from "node:path";
import { SCENE_FILE_PATTERN, videoDir } from "@/lib/scenes";
import { serveFile } from "@/lib/serveFile";

export const dynamic = "force-dynamic";

/** Les vidéos « Parole en Scène » et leurs images d'attente. */
export async function GET(request: Request, { params }: { params: Promise<{ fichier: string }> }) {
  const { fichier } = await params;
  const match = SCENE_FILE_PATTERN.exec(fichier);
  if (!match) return new Response("Introuvable", { status: 404 });
  return serveFile(request, path.join(videoDir(), fichier), match[2] === "mp4" ? "video/mp4" : "image/jpeg");
}
