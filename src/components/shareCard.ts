import type { Locale } from "@/lib/i18n";
import type { LeagueId } from "@/lib/leagues";
import { LEAGUE_COLORS, SHIELD_PATH, SHINE_PATH } from "./LeagueBadge";
import { canvasToBlob, drawLogo, loadFonts, loadLogo, roundedRect } from "./canvasTools";

export type ShareCardData = {
  name: string;
  daysRead: number;
  totalDays: number;
  percent: number;
  streak: number;
  day: number | null;
  league: LeagueId;
  leagueName: string;
  locale?: Locale;
};

const WIDTH = 1080;
const HEIGHT = 1350;


function circle(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** Réduit la police jusqu'à ce que le texte tienne : un pseudo peut compter 30 caractères. */
function fitText(ctx: CanvasRenderingContext2D, text: string, family: string, size: number, maxWidth: number): number {
  let current = size;
  ctx.font = `${current}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && current > 28) {
    current -= 2;
    ctx.font = `${current}px ${family}`;
  }
  return current;
}

/** Dessine l'image dans le navigateur : rien à générer côté serveur, et les polices sont celles de l'app. */
export async function drawShareCard(data: ShareCardData): Promise<Blob> {
  const styles = getComputedStyle(document.documentElement);
  const serif = styles.getPropertyValue("--font-lecture").trim() || "Georgia, serif";
  const sans = styles.getPropertyValue("--font-texte").trim() || "system-ui, sans-serif";
  await loadFonts([`96px ${serif}`, `600 40px ${sans}`, `40px ${sans}`]);
  const logo = await loadLogo();

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponible");

  // Fond doux, avec les formes du calendrier papier
  ctx.fillStyle = "#f4f6f2";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  circle(ctx, 960, 90, 300, "#fdf4df");
  circle(ctx, 70, 1080, 320, "#e2f0ed");

  drawLogo(ctx, logo, WIDTH / 2, 62, 470, serif);

  // Carte blanche
  const card = { x: 70, y: 335, width: 940, height: 745 };
  ctx.save();
  ctx.shadowColor = "rgba(2, 69, 66, 0.12)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = "#ffffff";
  roundedRect(ctx, card.x, card.y, card.width, card.height, 56);
  ctx.fill();
  ctx.restore();

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Pseudo
  ctx.fillStyle = "#024542";
  fitText(ctx, data.name, serif, 86, 820);
  ctx.fillText(data.name, WIDTH / 2, card.y + 112);

  // Ligue
  const colors = LEAGUE_COLORS[data.league];
  const en = data.locale === "en";
  const label = en ? `${data.leagueName} league` : `Ligue ${data.leagueName}`;
  ctx.font = `600 36px ${sans}`;
  const labelWidth = ctx.measureText(label).width;
  const shieldSize = 52;
  const groupWidth = shieldSize + 14 + labelWidth;
  const groupLeft = (WIDTH - groupWidth) / 2;
  const groupTop = card.y + 142;
  ctx.save();
  ctx.translate(groupLeft, groupTop);
  ctx.scale(shieldSize / 48, shieldSize / 48);
  ctx.fillStyle = colors.main;
  ctx.fill(new Path2D(SHIELD_PATH));
  ctx.fillStyle = colors.shine;
  ctx.fill(new Path2D(SHINE_PATH));
  ctx.restore();
  ctx.textAlign = "left";
  ctx.fillStyle = "#566a68";
  ctx.fillText(label, groupLeft + shieldSize + 14, groupTop + 39);
  ctx.textAlign = "center";

  // Anneau de progression, doré quand tout le Nouveau Testament est lu
  const complete = data.daysRead >= data.totalDays;
  const ring = { x: WIDTH / 2, y: card.y + 385, radius: 148 };
  ctx.lineWidth = 30;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#e2f0ed";
  ctx.beginPath();
  ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
  ctx.stroke();
  if (data.percent > 0) {
    ctx.strokeStyle = complete ? "#f2a91e" : "#03615d";
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.radius, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * data.percent) / 100);
    ctx.stroke();
  }
  ctx.fillStyle = "#024542";
  ctx.font = `92px ${serif}`;
  ctx.fillText(`${data.percent} %`, ring.x, ring.y + 32);

  // Chiffres
  const statsY = card.y + 640;
  const columns = [
    { x: WIDTH / 2 - 215, value: `${data.daysRead}/${data.totalDays}`, label: en ? "days read" : "jours lus" },
    { x: WIDTH / 2 + 215, value: String(data.streak), label: en ? "day streak" : data.streak > 1 ? "jours de série" : "jour de série" },
  ];
  if (complete) {
    ctx.fillStyle = "#024542";
    const done = en ? "The whole New Testament read!" : "Tout le Nouveau Testament lu !";
    fitText(ctx, done, serif, 64, 820);
    ctx.fillText(done, WIDTH / 2, statsY);
    ctx.fillStyle = "#566a68";
    ctx.font = `34px ${sans}`;
    ctx.fillText(en ? `${data.totalDays} days of reading, from Matthew to Revelation` : `${data.totalDays} jours de lecture, de Matthieu à l’Apocalypse`, WIDTH / 2, statsY + 56, 820);
  } else for (const column of columns) {
    ctx.fillStyle = "#024542";
    ctx.font = `64px ${serif}`;
    ctx.fillText(column.value, column.x, statsY);
    ctx.fillStyle = "#566a68";
    ctx.font = `34px ${sans}`;
    ctx.fillText(column.label, column.x, statsY + 48);
  }

  // Bandeau final
  const band = ctx.createLinearGradient(0, 1120, WIDTH, HEIGHT);
  band.addColorStop(0, "#077a72");
  band.addColorStop(1, "#024542");
  ctx.fillStyle = band;
  ctx.fillRect(0, 1130, WIDTH, HEIGHT - 1130);
  ctx.fillStyle = "#ffffff";
  const band45 = en ? "The New Testament in 45 days" : "Le Nouveau Testament en 45 jours";
  fitText(ctx, band45, serif, 58, 940);
  ctx.fillText(band45, WIDTH / 2, 1228);
  ctx.fillStyle = "#ffd27a";
  ctx.font = `600 34px ${sans}`;
  const footer = data.day ? `${en ? "Day" : "Jour"} ${data.day} · ${window.location.host}` : window.location.host;
  ctx.fillText(footer, WIDTH / 2, 1290);

  return canvasToBlob(canvas);
}
