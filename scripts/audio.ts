/**
 * Production de la Bible audio, chapitre par chapitre, avec la voix Charon de Gemini (offre gratuite).
 *
 *   npm run audio                          les chapitres manquants, à partir du jour en cours
 *   npm run audio -- --langue en           en anglais (--langue auto : le français d'abord, l'anglais avec le reste)
 *   npm run audio -- --max 5               au plus 5 chapitres
 *   npm run audio -- --bilan               ce qui serait produit ou refait, sans rien produire
 *   npm run audio -- --chapitre "Matthieu 26"   un chapitre précis (le refait s'il existe)
 *
 * S'arrête de lui-même quand le quota du jour est épuisé ; il suffit de le relancer le lendemain.
 * Chaque chapitre est vérifié avant d'être gardé : durée plausible, début et fin transcrits et comparés au texte.
 * Il faut GEMINI_API_KEY dans .env, et ffmpeg (ou FFMPEG=chemin vers ffmpeg).
 */
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import segond from "../src/data/segond-nt.json";
import web from "../src/data/web-nt.json";
import { SPEECH_STYLE, audioFileName, endingMatch, normalizeWords, segmentText, speechText, spokenBookName, startMatches } from "../src/lib/audio";
import { echoProblem, splitVerses, trimSilence } from "../src/lib/audioQuality";
import { audioDir } from "../src/lib/audioFiles";
import { type Locale, isLocale } from "../src/lib/i18n";
import { type ChapterRef, parsePassage } from "../src/lib/passages";
import { READING_PLAN } from "../src/lib/plan";
import { getProgramState, lastDueDay } from "../src/lib/program";

const BIBLES: Record<Locale, Record<string, string[][]>> = { fr: segond as Record<string, string[][]>, en: web as Record<string, string[][]> };
const API = "https://generativelanguage.googleapis.com/v1beta/models";
const VOICE = "Charon";
/** Le modèle de l'essai retenu ; d'autres peuvent s'ajouter (AUDIO_MODELES=a,b) si son quota ne suffit pas. */
const MODELS = (process.env.AUDIO_MODELES || "gemini-2.5-flash-preview-tts").split(",").map((m) => m.trim()).filter(Boolean);
/** Pour vérifier les enregistrements : des modèles de texte qui écoutent un extrait et le transcrivent. */
const CHECK_MODELS = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash"];
const FFMPEG = process.env.FFMPEG || "ffmpeg";
const ATTEMPTS = 3;
/**
 * Au-delà de 2 à 4 minutes d'une traite, la voix prend de l'écho (« comme dans un tunnel ») : chaque chapitre
 * est lu en morceaux d'environ 1 min 40 (2 000 caractères), coupés entre deux versets, puis assemblés.
 */
const SEGMENT_CHARS = 2000;
const PAUSE_BETWEEN_SEGMENTS = 0.6;
/** Débit de lecture constaté (Matthieu 26 : environ 20 caractères par seconde) et marge acceptée. */
const CHARS_PER_SECOND = 20;

const clean = (value: string | undefined) => (value || "").trim().replace(/^["']|["']$/g, "");
/**
 * Clés utilisables, dans l'ordre : GEMINI_API_KEY (celle du projet), puis GEMINI_API_KEY_V2, _V3… prêtées avec leur accord
 * par l'employeur et des amis de Madex. Chaque clé a son propre quota ; quand l'une est épuisée, la suivante prend le relais,
 * avec le même modèle et la même voix. Seule la clé du projet va sur le serveur.
 */
const KEYS = Object.keys(process.env)
  .filter((name) => /^GEMINI_API_KEY(_V\d+)?$/.test(name))
  .sort((x, y) => Number(/\d+$/.exec(x)?.[0] ?? 1) - Number(/\d+$/.exec(y)?.[0] ?? 1))
  .map((name) => ({ label: name === "GEMINI_API_KEY" ? "principale" : name.replace("GEMINI_API_KEY_", ""), key: clean(process.env[name]) }))
  .filter((entry) => entry.key);
const KEY = KEYS[0]?.key ?? "";
const hide = (text: string) => KEYS.reduce((result, { key }) => result.split(key).join("***"), text);
type Source = { label: string; key: string; model: string };

function argument(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

class QuotaExhausted extends Error {}
/** Limite par minute (pas par jour) : il suffit d'attendre un peu avec la même clé. */
class RateLimited extends Error {
  constructor(readonly seconds: number, readonly quota: string) {
    super(quota);
  }
}
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function wav(pcm: Buffer): Buffer {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(24000, 24);
  header.writeUInt32LE(48000, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

async function post(url: string, body: unknown, timeoutMs: number, key = KEY) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await response.text();
  return { status: response.status, ok: response.ok, text };
}

/** Échantillons 16 bits d'un tampon, recopiés (un tampon de Node peut commencer à une adresse impaire). */
function samplesOf(buffer: Buffer): Int16Array {
  return new Int16Array(new Uint8Array(buffer).buffer);
}

/**
 * Essai sans quota (AUDIO_ESSAI=fichier.mp3) : au lieu d'appeler Gemini, découpe un enregistrement existant
 * du même chapitre au prorata du texte demandé. Sert à vérifier découpage, assemblage et contrôles.
 */
const TRIAL = process.env.AUDIO_ESSAI;
let trialCursor = 0;
let trialTotalChars = 0;

/** Une lecture du chapitre ; null si la réponse est refusée (sécurité, récitation) ou vide. */
async function synthesize(source: Source, text: string): Promise<{ pcm: Buffer } | { refused: string }> {
  if (TRIAL) {
    const raw = ffmpeg(["-i", TRIAL, "-ac", "1", "-ar", "24000", "-f", "s16le", "pipe:1"]);
    const share = (text.length - SPEECH_STYLE.fr.length) / trialTotalChars;
    const length = Math.floor((raw.length * share) / 2) * 2;
    const piece = raw.subarray(trialCursor, Math.min(raw.length, trialCursor + length));
    trialCursor += length;
    return { pcm: Buffer.from(piece) };
  }
  const { status, ok, text: body } = await post(
    `${API}/${source.model}:generateContent`,
    {
      contents: [{ parts: [{ text }] }],
      generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } },
    },
    8 * 60_000,
    source.key,
  );
  if (status === 429) {
    const quota = /"quotaId":\s*"([^"]+)"/.exec(body)?.[1] ?? "";
    if (/PerDay/i.test(quota) || !quota) throw new QuotaExhausted(`${source.label}${quota ? ` (${quota})` : ""}`);
    const delay = Number(/"retryDelay":\s*"(\d+)/.exec(body)?.[1] ?? 60);
    throw new RateLimited(Math.min(Math.max(delay, 10), 120), quota);
  }
  if (!ok) return { refused: `${status} ${hide(body).replace(/\s+/g, " ").slice(0, 160)}` };
  const json = JSON.parse(body);
  const candidate = json.candidates?.[0];
  const part = candidate?.content?.parts?.find((p: { inlineData?: { data: string } }) => p.inlineData);
  if (!part || candidate.finishReason !== "STOP") return { refused: candidate?.finishReason ?? "pas d'audio" };
  return { pcm: Buffer.from(part.inlineData.data, "base64") };
}

function ffmpeg(args: string[]): Buffer {
  const result = spawnSync(FFMPEG, ["-hide_banner", "-loglevel", "error", ...args], { maxBuffer: 64 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(`ffmpeg : ${result.stderr?.toString().slice(0, 300) || result.error?.message}`);
  return result.stdout;
}

/** Transcrit un extrait (MP3) ; null si aucun modèle n'a répondu (la vérification est alors sautée, pas l'enregistrement rejeté). */
async function transcribe(mp3: Buffer, locale: Locale): Promise<string | null> {
  const instruction = locale === "en" ? "Transcribe this audio word for word. Reply with the transcription only." : "Transcris mot pour mot cet audio en français. Réponds uniquement par la transcription.";
  for (const model of CHECK_MODELS) {
    try {
      const { ok, text } = await post(`${API}/${model}:generateContent`, { contents: [{ parts: [{ inlineData: { mimeType: "audio/mp3", data: mp3.toString("base64") } }, { text: instruction }] }] }, 90_000);
      if (!ok) continue;
      const answer = JSON.parse(text).candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("");
      if (answer) return answer;
    } catch {
      // Modèle surchargé ou lent : on essaie le suivant.
    }
  }
  return null;
}

type Check = { ok: boolean; detail: string; verified: boolean };

async function check(wavFile: string, seconds: number, ref: ChapterRef, verses: string[], locale: Locale): Promise<Check> {
  const chars = verses.join(" ").length;
  const expected = chars / CHARS_PER_SECOND;
  if (seconds < expected * 0.6 || seconds > expected * 1.7) return { ok: false, verified: false, detail: `durée ${Math.round(seconds)} s pour environ ${Math.round(expected)} s attendues` };

  const start = await transcribe(ffmpeg(["-t", "12", "-i", wavFile, "-ac", "1", "-b:a", "32k", "-f", "mp3", "pipe:1"]), locale);
  const end = await transcribe(ffmpeg(["-sseof", "-15", "-i", wavFile, "-ac", "1", "-b:a", "32k", "-f", "mp3", "pipe:1"]), locale);
  if (start === null || end === null) return { ok: true, verified: false, detail: "transcription indisponible, durée plausible" };

  const heardStart = normalizeWords(start);
  const instructionRead = ["chaleureuse", "rythme", "gentle", "warm"].some((word) => heardStart.includes(word));
  if (instructionRead) return { ok: false, verified: true, detail: `la consigne a été lue : « ${start.slice(0, 80)} »` };
  if (!startMatches(spokenBookName(ref.book, locale), verses[0], start)) return { ok: false, verified: true, detail: `début inattendu : « ${start.slice(0, 80)} »` };
  const score = endingMatch(verses[verses.length - 1], end);
  if (score < 0.6) return { ok: false, verified: true, detail: `fin incomplète (${Math.round(score * 100)} % des derniers mots) : « ${end.slice(-80)} »` };
  return { ok: true, verified: true, detail: `début et fin conformes (${Math.round(score * 100)} %)` };
}

/** Les chapitres des jours du programme à venir, à partir d'aujourd'hui (horizon en jours). */
function upcomingChapters(days: number): ChapterRef[] {
  const today = Math.max(1, lastDueDay(getProgramState()));
  return READING_PLAN.slice(today - 1, today - 1 + days).flatMap(({ passage }) => parsePassage(passage));
}

function chapterOrder(): ChapterRef[] {
  const today = Math.max(1, lastDueDay(getProgramState()));
  const days = READING_PLAN.map((_, index) => index + 1);
  const ordered = [...days.filter((d) => d >= today), ...days.filter((d) => d < today)];
  return ordered.flatMap((day) => parsePassage(READING_PLAN[day - 1].passage));
}

function parseChapter(text: string): ChapterRef {
  const match = /^(.+?)(?: (\d+))?$/.exec(text.trim());
  if (!match) throw new Error(`Chapitre illisible : ${text}`);
  return { book: match[1], chapter: Number(match[2] ?? 1) };
}

/** Dernière entrée du journal pour chaque fichier de la langue. */
type JournalEntry = { fichier: string; langue: string; methode?: string };
function readJournal(locale: Locale): Map<string, JournalEntry> {
  const map = new Map<string, JournalEntry>();
  const file = path.join(audioDir(), "journal.jsonl");
  if (!existsSync(file)) return map;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    try {
      const entry = JSON.parse(line) as JournalEntry;
      if (entry.langue === locale) map.set(entry.fichier, entry);
    } catch {
      // Ligne vide ou abîmée : ignorée.
    }
  }
  return map;
}

/**
 * Pourquoi produire ce chapitre : absent, ou lu d'une traite avant le découpage en morceaux et touché par l'écho.
 * null s'il n'y a rien à faire.
 */
function whyProduce(file: string, entry: JournalEntry | undefined): string | null {
  if (!existsSync(file)) return "nouveau";
  if (entry?.methode === "morceaux") return null;
  const raw = ffmpeg(["-i", file, "-ac", "1", "-ar", "24000", "-f", "s16le", "pipe:1"]);
  const problem = echoProblem(samplesOf(raw), 24000);
  return problem ? `à refaire, ${problem}` : null;
}


async function main() {
  if (!KEY) throw new Error("GEMINI_API_KEY absente de .env");
  const requested = argument("langue") ?? "fr";
  // --langue auto : le français d'abord (choix de Madex, la plupart des membres l'écoutent) ;
  // l'anglais ne prend que le quota restant une fois le français entièrement fait.
  const locales = (requested === "auto" ? ["fr", "en"] : [requested]) as Locale[];
  if (!locales.every(isLocale)) throw new Error("--langue fr, en ou auto");
  const max = Number(argument("max") ?? Infinity);
  const only = argument("chapitre");
  /** --bilan : liste ce qui serait produit ou refait, sans rien demander à Gemini. */
  const report = process.argv.includes("--bilan");

  const lock = path.join(audioDir(), `.production.lock`);
  if (existsSync(lock) && Date.now() - statSync(lock).mtimeMs < 3 * 3600_000) {
    console.log("Une production est déjà en cours (verrou présent) : rien à faire.");
    return;
  }
  writeFileSync(lock, String(process.pid));
  const work = path.join(os.tmpdir(), `ep-audio-${process.pid}`);
  mkdirSync(work, { recursive: true });

  const models: Source[] = KEYS.flatMap(({ label, key }) => MODELS.map((model) => ({ label: `clé ${label}, ${model}`, key, model })));
  let made = 0;
  let waits = 0;
  let requests = 0;
  console.log(`Production en ${locales.join(" puis ")}, ${KEYS.length} clé(s) : ${KEYS.map((k) => k.label).join(", ")}.`);

  /** Une lecture d'un morceau, avec ses reprises ; null si le morceau échoue ou si toutes les clés sont épuisées. */
  async function readSegment(text: (strict: boolean) => string, label: string): Promise<{ pcm: Int16Array; source: Source } | null> {
    let strict = false;
    for (let attempt = 1; attempt <= ATTEMPTS && models.length > 0; attempt += 1) {
      const source = models[0];
      let result;
      try {
        requests += 1;
        result = await synthesize(source, text(strict));
      } catch (error) {
        if (error instanceof RateLimited && waits < 4) {
          waits += 1;
          console.log(`Limite par minute (${error.quota}) : pause de ${error.seconds} s.`);
          await pause((error.seconds + 2) * 1000);
          attempt -= 1;
          continue;
        }
        if (error instanceof QuotaExhausted || error instanceof RateLimited) {
          console.log(`Quota du jour épuisé (${error instanceof QuotaExhausted ? error.message : source.label}).`);
          waits = 0;
          models.shift();
          attempt -= 1;
          continue;
        }
        console.log(`${label} : essai ${attempt} en erreur (${hide(String((error as Error).message)).slice(0, 120)})`);
        continue;
      }
      waits = 0;
      if ("refused" in result) {
        // Le modèle a voulu répondre au lieu de lire : consigne plus explicite pour la suite.
        if (/generate text/i.test(result.refused)) strict = true;
        console.log(`${label} : essai ${attempt} refusé (${result.refused.slice(0, 90)})`);
        continue;
      }
      const pcm = samplesOf(result.pcm);
      const echo = echoProblem(pcm, 24000);
      if (echo) {
        console.log(`${label} : essai ${attempt} rejeté (${echo})`);
        continue;
      }
      return { pcm: trimSilence(pcm, 24000), source };
    }
    return null;
  }

  try {
    for (const locale of locales) {
      if (made >= max || models.length === 0) break;
      const dir = path.join(audioDir(), locale);
      mkdirSync(dir, { recursive: true });
      const journal = readJournal(locale);
      if (locales.length > 1) console.log(`— ${locale === "fr" ? "Français" : "Anglais"} —`);
      // D'abord les chapitres manquants des 4 prochains jours (un chapitre avec écho s'écoute encore, un absent non),
      // puis tout le reste dans l'ordre du programme : nouveaux et chapitres à refaire.
      const queue = only ? [{ ref: parseChapter(only), newOnly: false }] : [...upcomingChapters(4).map((ref) => ({ ref, newOnly: true })), ...chapterOrder().map((ref) => ({ ref, newOnly: false }))];
      for (const { ref, newOnly } of queue) {
        if (made >= max || models.length === 0) break;
        const verses = BIBLES[locale][ref.book]?.[ref.chapter - 1];
        if (!verses) throw new Error(`Texte introuvable : ${ref.book} ${ref.chapter}`);
        const file = audioFileName(ref.book, ref.chapter) as string;
        const name = `${ref.book} ${ref.chapter}`;
        const reason = only ? "demandé" : whyProduce(path.join(dir, file), journal.get(file));
        if (!reason || (newOnly && reason !== "nouveau")) continue;
        if (report) {
          console.log(`${name} : ${reason}`);
          continue;
        }
  
        const started = Date.now();
        const before = requests;
        const chunks = splitVerses(verses, SEGMENT_CHARS);
        trialCursor = 0;
        trialTotalChars = chunks.reduce((sum, chunk, index) => sum + (index === 0 ? speechText(ref.book, ref.chapter, BIBLES[locale][ref.book].length, chunk, locale) : segmentText(chunk, locale)).length - SPEECH_STYLE.fr.length, 0);
        const count = BIBLES[locale][ref.book].length;
        let pieces: { pcm: Int16Array; source: Source }[] | null = null;
        // Deux tentatives pour le chapitre entier : la seconde si l'assemblage échoue à la vérification.
        for (let round = 1; round <= 2 && models.length > 0; round += 1) {
          const read: { pcm: Int16Array; source: Source }[] = [];
          for (const [index, chunk] of chunks.entries()) {
            const piece = await readSegment((strict) => (index === 0 ? speechText(ref.book, ref.chapter, count, chunk, locale, strict) : segmentText(chunk, locale, strict)), chunks.length > 1 ? `${name} (morceau ${index + 1}/${chunks.length})` : name);
            if (!piece) break;
            read.push(piece);
          }
          if (read.length < chunks.length) break;
          const gap = new Int16Array(Math.round(24000 * PAUSE_BETWEEN_SEGMENTS));
          const joined = Buffer.concat(read.flatMap(({ pcm }, index) => [...(index > 0 ? [gap] : []), pcm]).map((part) => Buffer.from(part.buffer, part.byteOffset, part.byteLength)));
          const seconds = joined.length / 48000;
          const wavFile = path.join(work, "chapitre.wav");
          writeFileSync(wavFile, wav(joined));
          const verdict = await check(wavFile, seconds, ref, verses, locale);
          if (!verdict.ok) {
            console.log(`${name} : assemblage rejeté (${verdict.detail})`);
            // Gardé à part : un rejet à tort se récupère à l'écoute, sans dépenser de quota.
            const rejects = path.join(audioDir(), "rejets", locale);
            mkdirSync(rejects, { recursive: true });
            ffmpeg(["-y", "-i", wavFile, "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "40k", "-f", "mp3", path.join(rejects, file.replace(".mp3", `-${Date.now()}.mp3`))]);
            continue;
          }
          // Écrit à côté puis renommé : un téléphone ne reçoit jamais un fichier à moitié écrit.
          const partial = path.join(dir, `.${file}.partiel`);
          ffmpeg(["-y", "-i", wavFile, "-ac", "1", "-ar", "24000", "-codec:a", "libmp3lame", "-b:a", "40k", "-f", "mp3", partial]);
          renameSync(partial, path.join(dir, file));
          const entry = { le: new Date().toISOString(), langue: locale, fichier: file, methode: "morceaux", morceaux: chunks.length, modele: read[0].source.model, cles: [...new Set(read.map((p) => p.source.label.split(",")[0]))], voix: VOICE, requetes: requests - before, secondes: Math.round(seconds), verifie: verdict.verified, detail: verdict.detail };
          appendFileSync(path.join(audioDir(), "journal.jsonl"), JSON.stringify(entry) + "\n");
          journal.set(file, entry);
          console.log(`${name} : OK (${reason}), ${chunks.length} morceau(x), ${Math.round(seconds)} s, ${requests - before} demande(s), ${Math.round((Date.now() - started) / 1000)} s de travail, ${verdict.detail}`);
          made += 1;
          pieces = read;
          break;
        }
        if (!pieces && models.length > 0) console.log(`${name} : abandonné pour aujourd'hui, il sera retenté au prochain passage.`);
      }
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
    rmSync(lock, { force: true });
  }
  console.log(`Terminé : ${made} chapitre(s) produit(s), ${requests} demande(s) à Gemini.`);
}

main().catch((error) => {
  console.error(hide(String(error?.stack ?? error)));
  process.exit(1);
});
