import { BIBLE_NAME, type Locale } from "@/lib/i18n";
import { canvasToBlob, drawLogo, loadFonts, loadLogo, roundedRect } from "./canvasTools";
/** Image d'un verset à partager, dans le même style que l'image de progression. */

const WIDTH = 1080;
const HEIGHT = 1350;


function circle(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export async function drawVerseCard({ text, reference, locale = "fr" }: { text: string; reference: string; locale?: Locale }): Promise<Blob> {
  const styles = getComputedStyle(document.documentElement);
  const serif = styles.getPropertyValue("--font-lecture").trim() || "Georgia, serif";
  const sans = styles.getPropertyValue("--font-texte").trim() || "system-ui, sans-serif";
  await loadFonts([`60px ${serif}`, `600 40px ${sans}`]);
  const logo = await loadLogo();

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponible");

  ctx.fillStyle = "#f4f6f2";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  circle(ctx, 960, 90, 300, "#fdf4df");
  circle(ctx, 70, 1080, 320, "#e2f0ed");

  drawLogo(ctx, logo, WIDTH / 2, 56, 400, serif);

  const card = { x: 70, y: 300, width: 940, height: 790 };
  ctx.save();
  ctx.shadowColor = "rgba(2, 69, 66, 0.12)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = "#ffffff";
  roundedRect(ctx, card.x, card.y, card.width, card.height, 56);
  ctx.fill();
  ctx.restore();

  // Guillemet doré
  ctx.fillStyle = "#f2a91e";
  ctx.font = `220px ${serif}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("“", card.x + 60, card.y + 200);

  // Texte : la plus grande taille qui tient dans la carte.
  const textWidth = card.width - 160;
  const top = card.y + 190;
  const bottom = card.y + card.height - 150;
  let size = 62;
  let lines: string[] = [];
  for (; size >= 30; size -= 2) {
    ctx.font = `${size}px ${serif}`;
    lines = wrap(ctx, text, textWidth);
    if (lines.length * size * 1.42 <= bottom - top) break;
  }
  const lineHeight = size * 1.42;
  const blockTop = top + (bottom - top - lines.length * lineHeight) / 2;
  ctx.fillStyle = "#17302d";
  ctx.textAlign = "center";
  lines.forEach((line, index) => ctx.fillText(line, WIDTH / 2, blockTop + (index + 0.78) * lineHeight));

  // Référence
  ctx.fillStyle = "#03615d";
  ctx.font = `600 44px ${sans}`;
  ctx.fillText(reference, WIDTH / 2, card.y + card.height - 78);
  ctx.fillStyle = "#566a68";
  ctx.font = `30px ${sans}`;
  ctx.fillText(BIBLE_NAME[locale], WIDTH / 2, card.y + card.height - 36);

  const band = ctx.createLinearGradient(0, 1120, WIDTH, HEIGHT);
  band.addColorStop(0, "#077a72");
  band.addColorStop(1, "#024542");
  ctx.fillStyle = band;
  ctx.fillRect(0, 1130, WIDTH, HEIGHT - 1130);
  ctx.fillStyle = "#ffffff";
  ctx.font = `58px ${serif}`;
  ctx.fillText(locale === "en" ? "The New Testament in 45 days" : "Le Nouveau Testament en 45 jours", WIDTH / 2, 1228, 940);
  ctx.fillStyle = "#ffd27a";
  ctx.font = `600 34px ${sans}`;
  ctx.fillText(window.location.host, WIDTH / 2, 1290);

  return canvasToBlob(canvas);
}
