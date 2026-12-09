import { READING_PLAN } from "@/lib/plan";

const CENTER = 200;
const INNER = 92;
const OUTER = 168;
const ARCH = 18;
const START = 270;
const SWEEP = 348;
const GAP = 2.6;
const FLAME_HEIGHT = 92;
const FLAME_WIDTH = (FLAME_HEIGHT * 748) / 1132;

function polar(degrees: number, radius: number): [string, string] {
  const angle = (degrees * Math.PI) / 180;
  return [(CENTER + Math.sin(angle) * radius).toFixed(1), (CENTER - Math.cos(angle) * radius).toFixed(1)];
}

/** L'anneau des 45 jours : un trait par chapitre. L'or avance d'une formation à l'autre. */
export function FormationRing({ lit }: { lit: number }) {
  const chapters = READING_PLAN.map((reading) => reading.chapters);
  const total = chapters.reduce((sum, count) => sum + count, 0);
  const step = (SWEEP - GAP * (chapters.length - 1)) / (total - chapters.length);
  const lines = [];
  let angle = START;
  for (const [day, count] of chapters.entries()) {
    for (let chapter = 0; chapter < count; chapter += 1) {
      const arch = Math.sin((Math.PI * chapter) / (count - 1)) * ARCH;
      const [x1, y1] = polar(angle, INNER + 6);
      const [x2, y2] = polar(angle, OUTER + arch);
      lines.push(<line key={`${day}-${chapter}`} x1={x1} y1={y1} x2={x2} y2={y2} data-or={day < lit} />);
      if (chapter < count - 1) angle += step;
    }
    angle += GAP;
  }
  return (
    <svg className="formation-anneau" viewBox="0 0 400 400" aria-hidden="true">
      <circle cx={CENTER} cy={CENTER} r={INNER - 4} />
      {lines}
      <image href="/images/flamme.webp" x={CENTER - FLAME_WIDTH / 2} y={CENTER - FLAME_HEIGHT / 2} width={FLAME_WIDTH} height={FLAME_HEIGHT} />
    </svg>
  );
}
