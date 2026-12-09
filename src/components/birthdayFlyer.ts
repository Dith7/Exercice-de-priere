import type { FlyerModel } from "@/lib/birthdays";
import type { Locale } from "@/lib/i18n";
import { canvasToBlob, loadFonts, roundedRect } from "./canvasTools";

/** Flyers d'anniversaire, au format des images WhatsApp. Dessinés dans le navigateur : la photo ne quitte jamais le téléphone. */
export const FLYER_WIDTH = 1080;
export const FLYER_HEIGHT = 1350;

/** Cadre de la photo dans chaque modèle, pour recadrer du doigt. */
export const PHOTO_FRAMES: Record<FlyerModel, { width: number; height: number }> = {
  editorial: { width: 583, height: 756 },
  souvenir: { width: 562, height: 626 },
};

export type FlyerFonts = { display: string; serif: string; sans: string };

/** Recadrage de la photo : agrandissement (1 à 3) et décalage (-1 à 1) dans le cadre. */
export type Crop = { zoom: number; x: number; y: number };

export type FlyerData = {
  model: FlyerModel;
  photo: HTMLImageElement | null;
  crop: Crop;
  name: string;
  /** Date de l'anniversaire, AAAA-MM-JJ. */
  date: string;
  verse: { text: string; ref: string };
  locale: Locale;
  fonts: FlyerFonts;
  emblem: HTMLImageElement | null;
};

const C = {
  vert: "#03615d",
  vertVif: "#077a72",
  vertFonce: "#024542",
  vertNuit: "#012d2b",
  vertPale: "#e2f0ed",
  or: "#f2a91e",
  orClair: "#ffd27a",
  encre: "#17302d",
};

const SIGNATURE = "La famille Exercice de Prière";

/** Guillemets de la langue du flyer. */
function quoted(text: string, locale: Locale): string {
  return locale === "en" ? `“${text}”` : `« ${text} »`;
}

function monthName(date: string, locale: Locale, month: "long" | "short"): string {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", { month, timeZone: "UTC" })
    .format(new Date(`${date}T12:00:00Z`))
    .replace(/\.$/, "");
}

function setSpacing(ctx: CanvasRenderingContext2D, value: string) {
  // Espacement des lettres : ignoré là où il n'existe pas, le texte reste lisible.
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = value;
}

/** Réduit la police jusqu'à ce que le texte tienne sur une ligne. */
function fit(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, size: number, maxWidth: number, min = 24): number {
  let current = size;
  ctx.font = font(current);
  while (ctx.measureText(text).width > maxWidth && current > min) {
    current -= 2;
    ctx.font = font(current);
  }
  return current;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Verset sur plusieurs lignes, la police réduite jusqu'à tenir dans la hauteur donnée. Renvoie le bas du texte. */
function drawVerse(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: (size: number) => string,
  box: { x: number; y: number; width: number; height: number; align: CanvasTextAlign },
  size: number,
): number {
  let current = size;
  let lines: string[] = [];
  for (; current >= 22; current -= 1) {
    ctx.font = font(current);
    lines = wrap(ctx, text, box.width);
    if (lines.length * current * 1.42 <= box.height) break;
  }
  ctx.textAlign = box.align;
  ctx.textBaseline = "top";
  const x = box.align === "center" ? box.x + box.width / 2 : box.x;
  lines.forEach((line, index) => ctx.fillText(line, x, box.y + index * current * 1.42));
  return box.y + lines.length * current * 1.42;
}

/** La photo couvre le cadre (déjà découpé), recadrée selon `crop` ; sans photo, une silhouette. */
function drawPhoto(ctx: CanvasRenderingContext2D, photo: HTMLImageElement | null, crop: Crop, frame: { x: number; y: number; width: number; height: number }) {
  if (!photo || photo.naturalWidth === 0) {
    const gradient = ctx.createLinearGradient(frame.x, frame.y, frame.x + frame.width, frame.y + frame.height);
    gradient.addColorStop(0, "#d9c3ad");
    gradient.addColorStop(0.55, "#a98a70");
    gradient.addColorStop(1, "#7a5d48");
    ctx.fillStyle = gradient;
    ctx.fillRect(frame.x, frame.y, frame.width, frame.height);
    const unit = Math.min(frame.width, frame.height);
    const cx = frame.x + frame.width / 2;
    ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
    ctx.beginPath();
    ctx.arc(cx, frame.y + frame.height - unit * 0.58, unit * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, frame.y + frame.height, unit * 0.34, unit * 0.37, 0, Math.PI, 0);
    ctx.fill();
    return;
  }
  const scale = Math.max(frame.width / photo.naturalWidth, frame.height / photo.naturalHeight) * crop.zoom;
  const width = photo.naturalWidth * scale;
  const height = photo.naturalHeight * scale;
  const x = frame.x + (frame.width - width) / 2 + (crop.x * (width - frame.width)) / 2;
  const y = frame.y + (frame.height - height) / 2 + (crop.y * (height - frame.height)) / 2;
  ctx.drawImage(photo, x, y, width, height);
}

/** Pastille blanche avec l'emblème, puis « La famille Exercice de Prière ». */
function drawSignature(ctx: CanvasRenderingContext2D, data: FlyerData, x: number, baseline: number, align: "left" | "center", color: string) {
  ctx.font = `600 27px ${data.fonts.sans}`;
  setSpacing(ctx, "0px");
  const pill = { width: 112, height: 50 };
  const textWidth = ctx.measureText(SIGNATURE).width;
  const total = pill.width + 18 + textWidth;
  const left = align === "center" ? x - total / 2 : x;
  ctx.fillStyle = "#ffffff";
  roundedRect(ctx, left, baseline - 36, pill.width, pill.height, 25);
  ctx.fill();
  if (data.emblem && data.emblem.naturalWidth > 0) {
    const width = 86;
    const height = width * (data.emblem.naturalHeight / data.emblem.naturalWidth);
    ctx.drawImage(data.emblem, left + (pill.width - width) / 2, baseline - 36 + (pill.height - height) / 2, width, height);
  }
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(SIGNATURE, left + pill.width + 18, baseline);
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, color: string) {
  const inner = radius * 0.26;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? radius : inner;
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fill();
}

/** A · Éditorial : grand chiffre du jour en contour, photo en arche, pastille dorée, prénom en capitales. */
function drawEditorial(ctx: CanvasRenderingContext2D, data: FlyerData) {
  const { display, serif, sans } = data.fonts;
  const en = data.locale === "en";
  const day = String(Number(data.date.slice(8, 10)));

  ctx.fillStyle = "#edf3ef";
  ctx.fillRect(0, 0, FLYER_WIDTH, FLYER_HEIGHT);

  // Chiffre du jour, en contour
  ctx.save();
  ctx.font = `800 660px ${display}`;
  setSpacing(ctx, "-26px");
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(3, 97, 93, 0.26)";
  ctx.strokeText(day, -30, -40);
  ctx.restore();

  // Photo en arche
  const frame = { x: 432, y: 65, width: 583, height: 756 };
  const radius = frame.width / 2;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(frame.x, frame.y + radius);
  ctx.arc(frame.x + radius, frame.y + radius, radius, Math.PI, 0);
  ctx.lineTo(frame.x + frame.width, frame.y + frame.height - 44);
  ctx.arcTo(frame.x + frame.width, frame.y + frame.height, frame.x + frame.width - 44, frame.y + frame.height, 44);
  ctx.lineTo(frame.x + 44, frame.y + frame.height);
  ctx.arcTo(frame.x, frame.y + frame.height, frame.x, frame.y + frame.height - 44, 44);
  ctx.closePath();
  ctx.clip();
  drawPhoto(ctx, data.photo, data.crop, frame);
  ctx.restore();

  // Mois
  ctx.fillStyle = C.vert;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  setSpacing(ctx, "4px");
  const month = monthName(data.date, data.locale, "long").toUpperCase();
  fit(ctx, month, (size) => `700 ${size}px ${display}`, 48, 340);
  ctx.fillText(month, 65, 562);

  // Pastille inclinée
  const label = en ? "Happy birthday!" : "Joyeux anniversaire !";
  ctx.save();
  setSpacing(ctx, "0px");
  ctx.font = `700 35px ${display}`;
  const pill = { width: ctx.measureText(label).width + 86, height: 82 };
  ctx.translate(54 + pill.width / 2, 680 + pill.height / 2);
  ctx.rotate((-6 * Math.PI) / 180);
  ctx.shadowColor = "rgba(2, 69, 66, 0.18)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = C.or;
  roundedRect(ctx, -pill.width / 2, -pill.height / 2, pill.width, pill.height, pill.height / 2);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = C.vertNuit;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 0, 2);
  ctx.restore();

  // Prénom
  const name = data.name.toUpperCase();
  ctx.fillStyle = C.vertFonce;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  setSpacing(ctx, "-2px");
  fit(ctx, name, (size) => `800 ${size}px ${display}`, 150, 950, 60);
  ctx.fillText(name, 62, 868);

  // Verset, avec un filet doré
  setSpacing(ctx, "0px");
  ctx.fillStyle = C.encre;
  const bottom = drawVerse(ctx, quoted(data.verse.text, data.locale), (size) => `italic ${size}px ${serif}`, { x: 98, y: 1052, width: 760, height: 150, align: "left" }, 36);
  ctx.fillStyle = C.vert;
  ctx.font = `700 25px ${sans}`;
  setSpacing(ctx, "3px");
  ctx.fillText(data.verse.ref.toUpperCase(), 98, bottom + 10);
  ctx.fillStyle = C.or;
  roundedRect(ctx, 65, 1052, 8, bottom + 40 - 1052, 4);
  ctx.fill();

  drawSignature(ctx, data, 65, 1290, "left", C.vertFonce);
}

/** D · Souvenir : polaroïd avec ruban adhésif, tampon de date, dessins à main levée. */
function drawSouvenir(ctx: CanvasRenderingContext2D, data: FlyerData) {
  const { display, serif, sans } = data.fonts;
  const en = data.locale === "en";

  // Fond vert pâle à pois
  ctx.fillStyle = C.vertPale;
  ctx.fillRect(0, 0, FLYER_WIDTH, FLYER_HEIGHT);
  ctx.fillStyle = "rgba(3, 97, 93, 0.16)";
  for (let y = 22; y < FLYER_HEIGHT; y += 43) {
    for (let x = 22; x < FLYER_WIDTH; x += 43) {
      ctx.beginPath();
      ctx.arc(x, y, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Titre sur deux lignes
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  setSpacing(ctx, "-1px");
  const [first, second] = en ? ["HAPPY", "BIRTHDAY"] : ["JOYEUX", "ANNIVERSAIRE"];
  ctx.font = `800 72px ${display}`;
  ctx.fillStyle = C.vertFonce;
  ctx.fillText(first, 65, 60);
  ctx.fillStyle = C.or;
  ctx.fillText(second, 65, 134);

  // Gribouillis doré en haut à droite
  ctx.save();
  ctx.strokeStyle = C.or;
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(812, 140);
  ctx.bezierCurveTo(834, 96, 860, 96, 868, 140);
  ctx.bezierCurveTo(876, 180, 906, 178, 920, 132);
  ctx.bezierCurveTo(934, 88, 964, 90, 990, 120);
  ctx.stroke();
  ctx.restore();

  // Polaroïd incliné
  const card = { x: 140, y: 281, width: 626, padding: 32, photo: 626, bottom: 125 };
  const cardHeight = card.padding + card.photo + card.bottom;
  ctx.save();
  ctx.translate(card.x + card.width / 2, card.y + cardHeight / 2);
  ctx.rotate((-4 * Math.PI) / 180);
  ctx.translate(-card.width / 2, -cardHeight / 2);
  ctx.shadowColor = "rgba(2, 69, 66, 0.25)";
  ctx.shadowBlur = 54;
  ctx.shadowOffsetY = 22;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, card.width, cardHeight);
  ctx.shadowColor = "transparent";
  const frame = { x: card.padding, y: card.padding, width: card.width - card.padding * 2, height: card.photo };
  ctx.save();
  ctx.beginPath();
  ctx.rect(frame.x, frame.y, frame.width, frame.height);
  ctx.clip();
  drawPhoto(ctx, data.photo, data.crop, frame);
  ctx.restore();
  ctx.fillStyle = C.vertFonce;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  setSpacing(ctx, "0px");
  fit(ctx, data.name, (size) => `italic ${size}px ${serif}`, 76, card.width - 80, 40);
  ctx.fillText(data.name, card.width / 2, cardHeight - 38);
  ctx.restore();

  // Ruban adhésif
  ctx.save();
  ctx.translate(367 + 86, 248 + 27);
  ctx.rotate((-8 * Math.PI) / 180);
  ctx.fillStyle = "rgba(242, 169, 30, 0.78)";
  ctx.fillRect(-86, -27, 172, 54);
  ctx.restore();

  // Tampon de date
  ctx.save();
  ctx.translate(880, 459);
  ctx.rotate((8 * Math.PI) / 180);
  ctx.shadowColor = "rgba(2, 69, 66, 0.25)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = C.vertFonce;
  ctx.beginPath();
  ctx.arc(0, 0, 124, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = C.orClair;
  ctx.font = `800 100px ${display}`;
  setSpacing(ctx, "-2px");
  ctx.fillText(String(Number(data.date.slice(8, 10))), 0, 22);
  ctx.fillStyle = "#ffffff";
  setSpacing(ctx, "4px");
  const short = `${monthName(data.date, data.locale, "short").toUpperCase()}.`;
  fit(ctx, short, (size) => `700 ${size}px ${display}`, 30, 170, 18);
  ctx.fillText(short, 0, 70);
  ctx.restore();

  star(ctx, 860, 720, 72, C.or);

  // Boucle verte en bas à gauche
  ctx.save();
  ctx.strokeStyle = C.vertVif;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(60, 1010);
  ctx.bezierCurveTo(70, 950, 96, 920, 116, 950);
  ctx.bezierCurveTo(136, 982, 84, 1020, 120, 1024);
  ctx.bezierCurveTo(150, 1028, 176, 980, 210, 960);
  ctx.stroke();
  ctx.restore();

  // Verset centré, référence en dessous
  ctx.fillStyle = C.encre;
  setSpacing(ctx, "0px");
  const bottom = drawVerse(ctx, quoted(data.verse.text, data.locale), (size) => `${size}px ${sans}`, { x: 100, y: 1110, width: 880, height: 112, align: "center" }, 33);
  ctx.fillStyle = C.vert;
  ctx.font = `700 30px ${sans}`;
  ctx.textAlign = "center";
  ctx.fillText(data.verse.ref, FLYER_WIDTH / 2, bottom + 6);

  drawSignature(ctx, data, FLYER_WIDTH / 2, 1300, "center", C.vertFonce);
}

export function drawFlyerOn(canvas: HTMLCanvasElement, data: FlyerData) {
  canvas.width = FLYER_WIDTH;
  canvas.height = FLYER_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponible");
  if (data.model === "editorial") drawEditorial(ctx, data);
  else drawSouvenir(ctx, data);
}

export async function flyerFontsReady(fonts: FlyerFonts): Promise<void> {
  await loadFonts([`800 100px ${fonts.display}`, `700 40px ${fonts.display}`, `italic 40px ${fonts.serif}`, `40px ${fonts.serif}`, `700 30px ${fonts.sans}`, `30px ${fonts.sans}`]);
}

export async function drawFlyer(data: FlyerData): Promise<Blob> {
  await flyerFontsReady(data.fonts);
  const canvas = document.createElement("canvas");
  drawFlyerOn(canvas, data);
  return canvasToBlob(canvas);
}
