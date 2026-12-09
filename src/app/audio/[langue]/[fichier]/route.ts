import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { AUDIO_FILE_PATTERN } from "@/lib/audio";
import { audioPath } from "@/lib/audioFiles";
import { isLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/**
 * Sert un chapitre audio, par morceaux : le téléphone ne charge que ce qu'il joue,
 * et peut sauter à n'importe quel moment du chapitre.
 */
export async function GET(request: Request, { params }: { params: Promise<{ langue: string; fichier: string }> }) {
  const { langue, fichier } = await params;
  if (!isLocale(langue) || !AUDIO_FILE_PATTERN.test(fichier)) return new Response("Introuvable", { status: 404 });

  const file = audioPath(langue, fichier);
  let size: number;
  try {
    const info = await stat(file);
    if (!info.isFile()) throw new Error("pas un fichier");
    size = info.size;
  } catch {
    return new Response("Introuvable", { status: 404 });
  }

  const versioned = new URL(request.url).searchParams.has("v");
  const headers = new Headers({
    "Content-Type": "audio/mpeg",
    "Accept-Ranges": "bytes",
    "Cache-Control": versioned ? "public, max-age=31536000, immutable" : "public, max-age=3600",
  });

  const range = request.headers.get("range");
  if (!range) {
    headers.set("Content-Length", String(size));
    return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, { status: 200, headers });
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  let start = match?.[1] ? Number(match[1]) : NaN;
  let end = match?.[2] ? Number(match[2]) : size - 1;
  if (match && !match[1] && match[2]) {
    // « bytes=-500 » : les 500 derniers octets.
    start = Math.max(0, size - Number(match[2]));
    end = size - 1;
  }
  end = Math.min(end, size - 1);
  if (!match || !Number.isFinite(start) || start > end || start >= size) {
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }

  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream, { status: 206, headers });
}
