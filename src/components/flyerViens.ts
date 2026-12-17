import { type MeetingSettings, meetingWhen } from "@/lib/rencontre";
import { canvasToBlob, loadFonts, roundedRect } from "./canvasTools";

/** Le flyer de la rencontre « Viens ! » (1080 × 1350), avec la date, l'heure et le lieu enregistrés par l'organisateur. */

const WIDTH = 1080;
const HEIGHT = 1350;
const OR = "#e0b84e";
const OR_C = "#f6d77a";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function spaced(text: string): string {
  return text.split("").join(String.fromCharCode(8202));
}

function fit(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, size: number, max: number, min = 20): number {
  let s = size;
  ctx.font = font(s);
  while (ctx.measureText(text).width > max && s > min) {
    s -= 2;
    ctx.font = font(s);
  }
  return s;
}

export async function drawFlyer(settings: MeetingSettings, locale: "fr" | "en"): Promise<Blob> {
  const t = (fr: string, en: string) => (locale === "en" ? en : fr);
  const styles = getComputedStyle(document.documentElement);
  const serif = styles.getPropertyValue("--font-lecture").trim() || "Georgia, serif";
  const sans = styles.getPropertyValue("--font-texte").trim() || "system-ui, sans-serif";
  await loadFonts([`170px ${serif}`, `700 34px ${sans}`, `500 40px ${sans}`, `italic 30px ${serif}`]);
  const image = await loadImage("/images/rencontre-flyer-fond.webp");

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponible");
  const cx = WIDTH / 2;

  // Fond : vert profond, lumière dorée en haut, poussière d'or
  const fond = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  fond.addColorStop(0, "#0b2a27");
  fond.addColorStop(1, "#16423c");
  ctx.fillStyle = fond;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const glow = ctx.createRadialGradient(cx, 230, 20, cx, 230, 620);
  glow.addColorStop(0, "rgba(246, 215, 122, 0.32)");
  glow.addColorStop(1, "rgba(246, 215, 122, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (let i = 0; i < 70; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 12345.678) % 1;
    ctx.fillStyle = `rgba(246, 215, 122, ${0.15 + (i % 5) * 0.08})`;
    ctx.beginPath();
    ctx.arc(Math.abs(x) * WIDTH, Math.abs(y) * HEIGHT, 1.5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = OR;
  ctx.font = `700 30px ${sans}`;
  ctx.fillText(spaced("EXERCICE DE PRIÈRE"), cx, 90);
  ctx.fillStyle = "#fbf6ea";
  ctx.font = `600 28px ${sans}`;
  ctx.fillText(spaced(t("RENCONTRE DE CLÔTURE", "CLOSING GATHERING")), cx, 138);

  ctx.fillStyle = OR_C;
  ctx.font = `170px ${serif}`;
  ctx.fillText("« Viens ! »", cx, 300);
  ctx.fillStyle = "#fbf6ea";
  ctx.font = `500 40px ${sans}`;
  ctx.fillText(t("45 jours dans la Parole : ça se fête !", "45 days in the Word: let's celebrate!"), cx, 365);

  // L'illustration : la ville sainte, le fleuve de vie
  const frame = { x: 90, y: 410, width: 900, height: 470 };
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = "#fbf6ea";
  roundedRect(ctx, frame.x, frame.y, frame.width, frame.height, 36);
  ctx.fill();
  ctx.restore();
  if (image) {
    ctx.save();
    roundedRect(ctx, frame.x, frame.y, frame.width, frame.height, 36);
    ctx.clip();
    const scale = frame.width / image.naturalWidth;
    ctx.drawImage(image, frame.x, frame.y - 40, frame.width, image.naturalHeight * scale);
    ctx.restore();
  }
  ctx.strokeStyle = OR;
  ctx.lineWidth = 6;
  roundedRect(ctx, frame.x, frame.y, frame.width, frame.height, 36);
  ctx.stroke();

  // Quand, où
  const box = { x: 90, y: 915, width: 900, height: 215 };
  ctx.fillStyle = "#fbf6ea";
  roundedRect(ctx, box.x, box.y, box.width, box.height, 32);
  ctx.fill();
  const when = meetingWhen(settings, locale);
  const rows: [string, string][] = [
    [t("QUAND", "WHEN"), when.charAt(0).toUpperCase() + when.slice(1)],
    [t("OÙ", "WHERE"), settings.place],
  ];
  rows.forEach(([label, value], index) => {
    const y = box.y + 82 + index * 88;
    ctx.textAlign = "left";
    ctx.fillStyle = "#c88c1a";
    ctx.font = `700 26px ${sans}`;
    ctx.fillText(spaced(label), box.x + 48, y);
    ctx.fillStyle = "#024542";
    fit(ctx, value, (s) => `700 ${s}px ${sans}`, 38, box.width - 230, 24);
    ctx.fillText(value, box.x + 190, y);
    if (index === 0) {
      ctx.strokeStyle = "#e6d6b0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(box.x + 48, y + 38);
      ctx.lineTo(box.x + box.width - 48, y + 38);
      ctx.stroke();
    }
  });
  if (settings.placeDetails) {
    ctx.fillStyle = "#3d5a56";
    fit(ctx, settings.placeDetails, (s) => `500 ${s}px ${sans}`, 24, box.width - 230, 16);
    ctx.fillText(settings.placeDetails, box.x + 190, box.y + 200);
  }

  // L'appel à s'inscrire
  ctx.textAlign = "center";
  const pill = { width: 760, height: 84, y: 1162 };
  ctx.fillStyle = OR_C;
  roundedRect(ctx, cx - pill.width / 2, pill.y, pill.width, pill.height, 42);
  ctx.fill();
  ctx.fillStyle = "#5a3a00";
  fit(ctx, t("Inscrivez-vous dans l'application", "Register in the app"), (s) => `700 ${s}px ${sans}`, 38, pill.width - 60);
  ctx.fillText(t("Inscrivez-vous dans l'application", "Register in the app"), cx, pill.y + 55);
  ctx.fillStyle = "#fbf6ea";
  ctx.font = `600 30px ${sans}`;
  ctx.fillText("exercice-de-priere.online/rencontre", cx, 1290);
  ctx.fillStyle = "rgba(251, 246, 234, 0.75)";
  ctx.font = `italic 26px ${serif}`;
  ctx.fillText(t("« L'Esprit et l'épouse disent : Viens. » Apocalypse 22.17", "“The Spirit and the bride say, Come.” Revelation 22:17"), cx, 1330);

  return canvasToBlob(canvas);
}
