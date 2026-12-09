/**
 * Défaut de la voix de synthèse sur les lectures longues : au bout de quelques minutes, un écho s'installe
 * (« comme dans un tunnel »). Il se voit dans les pauses entre les mots : propres, elles sont presque
 * silencieuses (vers -65 dB) ; avec l'écho, elles se remplissent (au-dessus de -50 dB).
 */

/** Seuil au-delà duquel les pauses d'une tranche de 30 s sont jugées remplies d'écho. */
export const ECHO_FLOOR_DB = -50;

/** Plancher des pauses, tranche de 30 s par tranche de 30 s : le 10e centile du niveau des trames de 20 ms. */
export function pauseFloors(samples: Int16Array, sampleRate: number, windowSeconds = 30): number[] {
  const frame = Math.round(sampleRate * 0.02);
  const levels: number[] = [];
  for (let start = 0; start + frame <= samples.length; start += frame) {
    let sum = 0;
    for (let i = start; i < start + frame; i += 1) sum += (samples[i] / 32768) ** 2;
    levels.push(20 * Math.log10(Math.sqrt(sum / frame) + 1e-9));
  }
  const perWindow = Math.round(windowSeconds / 0.02);
  const floors: number[] = [];
  for (let start = 0; start < levels.length; start += perWindow) {
    const slice = levels.slice(start, start + perWindow);
    // Une tranche trop courte (la toute fin) ne dit rien de fiable.
    if (slice.length < perWindow / 3) break;
    slice.sort((a, b) => a - b);
    floors.push(slice[Math.floor(slice.length * 0.1)]);
  }
  return floors;
}

/** Le pire plancher entendu, et à quel moment (en secondes) ; null si l'enregistrement est trop court. */
export function worstPauseFloor(samples: Int16Array, sampleRate: number): { db: number; at: number } | null {
  const floors = pauseFloors(samples, sampleRate);
  if (floors.length === 0) return null;
  const index = floors.indexOf(Math.max(...floors));
  return { db: floors[index], at: index * 30 };
}

/** Montée du plancher depuis le début de l'enregistrement à partir de laquelle l'écho s'entend. */
export const ECHO_RISE_DB = 12;

/** null si l'enregistrement est propre ; sinon, de quoi l'expliquer dans le journal. */
export function echoProblem(samples: Int16Array, sampleRate: number): string | null {
  const floors = pauseFloors(samples, sampleRate);
  if (floors.length === 0) return null;
  // Le premier moment touché : c'est là que l'écho commence.
  const index = floors.findIndex((floor) => floor > ECHO_FLOOR_DB || floor - floors[0] >= ECHO_RISE_DB);
  if (index < 0) return null;
  const floor = floors[index];
  const when = `${Math.floor((index * 30) / 60)}:${String((index * 30) % 60).padStart(2, "0")}`;
  return floor > ECHO_FLOOR_DB ? `écho vers ${when} (pauses à ${Math.round(floor)} dB)` : `écho vers ${when} (pauses montées de ${Math.round(floor - floors[0])} dB)`;
}

/** Retire le silence du début et de la fin (en gardant 0,15 s), pour des raccords réguliers entre morceaux. */
export function trimSilence(samples: Int16Array, sampleRate: number, thresholdDb = -45): Int16Array {
  const frame = Math.round(sampleRate * 0.02);
  const loud = (start: number) => {
    let sum = 0;
    const end = Math.min(start + frame, samples.length);
    for (let i = start; i < end; i += 1) sum += (samples[i] / 32768) ** 2;
    return 20 * Math.log10(Math.sqrt(sum / Math.max(1, end - start)) + 1e-9) > thresholdDb;
  };
  let first = 0;
  while (first < samples.length && !loud(first)) first += frame;
  let last = samples.length - frame;
  while (last > first && !loud(last)) last -= frame;
  if (first >= samples.length) return samples.subarray(0, 0);
  const margin = Math.round(sampleRate * 0.15);
  return samples.subarray(Math.max(0, first - margin), Math.min(samples.length, last + frame + margin));
}

/** Découpe un chapitre en morceaux d'au plus maxChars caractères, aux limites des versets, de tailles proches. */
export function splitVerses(verses: readonly string[], maxChars: number): string[][] {
  const total = verses.reduce((sum, verse) => sum + verse.length + 1, 0);
  const parts = Math.max(1, Math.ceil(total / maxChars));
  const target = total / parts;
  const chunks: string[][] = [];
  let current: string[] = [];
  let size = 0;
  for (const verse of verses) {
    if (current.length > 0 && size + verse.length / 2 > target && chunks.length < parts - 1) {
      chunks.push(current);
      current = [];
      size = 0;
    }
    current.push(verse);
    size += verse.length + 1;
  }
  if (current.length > 0) chunks.push(current);
  return chunks;
}
