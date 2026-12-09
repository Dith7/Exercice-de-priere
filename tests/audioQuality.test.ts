import { describe, expect, it } from "vitest";
import segond from "@/data/segond-nt.json";
import { echoProblem, pauseFloors, splitVerses, trimSilence } from "@/lib/audioQuality";

const RATE = 24000;

/** Une « voix » : des syllabes de 0,3 s séparées de pauses de 0,2 s, dont le fond est réglable au fil du temps. */
function speech(seconds: number, pauseLevelDb: (t: number) => number): Int16Array {
  const samples = new Int16Array(seconds * RATE);
  let seed = 7;
  const noise = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 1073741824 - 1;
  };
  for (let i = 0; i < samples.length; i += 1) {
    const t = i / RATE;
    const inSyllable = t % 0.5 < 0.3;
    const amplitude = inSyllable ? 0.3 * Math.sin(2 * Math.PI * 180 * t) : 10 ** (pauseLevelDb(t) / 20) * noise() * Math.SQRT2;
    samples[i] = Math.round(Math.max(-1, Math.min(1, amplitude)) * 32767);
  }
  return samples;
}

describe("écho de la voix de synthèse", () => {
  it("laisse passer une lecture propre", () => {
    const clean = speech(120, () => -70);
    expect(echoProblem(clean, RATE)).toBeNull();
    expect(pauseFloors(clean, RATE).every((floor) => floor < -60)).toBe(true);
  });

  it("repère des pauses qui se remplissent, et dit quand", () => {
    const tunnel = speech(180, (t) => (t < 90 ? -70 : -38));
    expect(echoProblem(tunnel, RATE)).toMatch(/^écho vers 1:30/);
  });

  it("repère une montée nette même sous le seuil absolu", () => {
    const rising = speech(150, (t) => (t < 60 ? -72 : -55));
    expect(echoProblem(rising, RATE)).toMatch(/montées de 1\d dB/);
  });

  it("retire le silence au début et à la fin, en gardant une petite marge", () => {
    const voice = speech(4, () => -90);
    const padded = new Int16Array(RATE * 6);
    padded.set(voice, RATE);
    const trimmed = trimSilence(padded, RATE);
    expect(trimmed.length / RATE).toBeGreaterThan(3.6);
    expect(trimmed.length / RATE).toBeLessThan(4.6);
  });
});

describe("découpage d'un chapitre en morceaux", () => {
  const verses = (segond as Record<string, string[][]>).Matthieu[25];

  it("coupe entre deux versets, sans rien perdre ni dépasser beaucoup la taille visée", () => {
    const chunks = splitVerses(verses, 2000);
    expect(chunks.flat()).toEqual(verses);
    expect(chunks.length).toBe(Math.ceil(verses.join(" ").length / 2000));
    for (const chunk of chunks) expect(chunk.join(" ").length).toBeLessThan(2400);
  });

  it("garde un chapitre court d'un seul tenant", () => {
    const jude = (segond as Record<string, string[][]>).Jude[0];
    expect(splitVerses(jude.slice(0, 5), 2000)).toEqual([jude.slice(0, 5)]);
  });
});
