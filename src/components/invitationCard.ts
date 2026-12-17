import type { Locale } from "@/lib/i18n";
import { canvasToBlob, loadFonts, roundedRect } from "./canvasTools";

/** La carte d'invitation personnelle à la rencontre « Viens ! », à enregistrer ou à partager. */

const WIDTH = 1080;
const HEIGHT = 1350;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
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

export type InvitationCardData = { name: string; when: string; place: string; locale: Locale };

export async function drawInvitationCard({ name, when, place, locale }: InvitationCardData): Promise<Blob> {
  const t = (fr: string, en: string) => (locale === "en" ? en : fr);
  const styles = getComputedStyle(document.documentElement);
  const serif = styles.getPropertyValue("--font-lecture").trim() || "Georgia, serif";
  const sans = styles.getPropertyValue("--font-texte").trim() || "system-ui, sans-serif";
  await loadFonts([`120px ${serif}`, `700 34px ${sans}`, `500 40px ${sans}`]);
  const banner = await loadImage("/images/rencontre-banniere.webp");

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponible");

  // Fond vert profond et carte crème bordée d'or
  ctx.fillStyle = "#0f3632";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const glow = ctx.createRadialGradient(WIDTH / 2, 260, 40, WIDTH / 2, 260, 700);
  glow.addColorStop(0, "rgba(246, 215, 122, 0.35)");
  glow.addColorStop(1, "rgba(246, 215, 122, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const card = { x: 60, y: 60, width: WIDTH - 120, height: HEIGHT - 120 };
  ctx.fillStyle = "#fbf6ea";
  roundedRect(ctx, card.x, card.y, card.width, card.height, 48);
  ctx.fill();

  // Bannière : la fête des noces, arrondie en haut
  const bannerHeight = 480;
  if (banner) {
    ctx.save();
    roundedRect(ctx, card.x, card.y, card.width, bannerHeight + 48, 48);
    ctx.clip();
    const scale = Math.max(card.width / banner.naturalWidth, bannerHeight / banner.naturalHeight);
    const w = banner.naturalWidth * scale;
    const h = banner.naturalHeight * scale;
    ctx.drawImage(banner, card.x + (card.width - w) / 2, card.y + (bannerHeight - h) / 2, w, h);
    ctx.restore();
    // Rien ne dépasse sous le fondu : le bas de la bannière se fond dans la carte
    ctx.fillStyle = "rgb(251, 246, 234)";
    ctx.fillRect(card.x, card.y + bannerHeight, card.width, 50);
    const fade = ctx.createLinearGradient(0, card.y + bannerHeight - 140, 0, card.y + bannerHeight);
    fade.addColorStop(0, "rgba(251, 246, 234, 0)");
    fade.addColorStop(1, "rgba(251, 246, 234, 1)");
    ctx.fillStyle = fade;
    ctx.fillRect(card.x, card.y + bannerHeight - 140, card.width, 141);
  }
  ctx.strokeStyle = "#e0b84e";
  ctx.lineWidth = 6;
  roundedRect(ctx, card.x + 16, card.y + 16, card.width - 32, card.height - 32, 36);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const cx = WIDTH / 2;

  ctx.fillStyle = "#c88c1a";
  ctx.font = `700 30px ${sans}`;
  ctx.fillText(t("CARTE D'INVITATION", "INVITATION CARD").split("").join(String.fromCharCode(8202)), cx, 600);

  ctx.fillStyle = "#024542";
  ctx.font = `120px ${serif}`;
  ctx.fillText("« Viens ! »", cx, 730);
  ctx.font = `500 38px ${sans}`;
  ctx.fillStyle = "#3d5a56";
  ctx.fillText(t("Rencontre de clôture · Exercice de Prière", "Closing gathering · Exercice de Prière"), cx, 790);

  // Le nom
  ctx.fillStyle = "#17302d";
  ctx.font = `500 36px ${sans}`;
  ctx.fillText(t("Vous êtes attendu·e,", "You are expected,"), cx, 880);
  let nameSize = 64;
  do {
    ctx.font = `${nameSize}px ${serif}`;
    nameSize -= 2;
  } while (ctx.measureText(name).width > card.width - 160 && nameSize > 34);
  ctx.fillStyle = "#024542";
  ctx.fillText(name, cx, 955);

  // Quand, où
  const box = { x: card.x + 70, y: 1000, width: card.width - 140, height: 170 };
  ctx.fillStyle = "#f2e6c8";
  roundedRect(ctx, box.x, box.y, box.width, box.height, 28);
  ctx.fill();
  ctx.fillStyle = "#17302d";
  ctx.font = `700 38px ${sans}`;
  const quand = when.charAt(0).toUpperCase() + when.slice(1);
  ctx.fillText(quand, cx, box.y + 66);
  ctx.font = `500 34px ${sans}`;
  const lieu = wrap(ctx, place, box.width - 60);
  lieu.slice(0, 2).forEach((line, index) => ctx.fillText(line, cx, box.y + 118 + index * 40));

  ctx.fillStyle = "#3d5a56";
  ctx.font = `italic 32px ${serif}`;
  ctx.fillText(t("« L'Esprit et l'épouse disent : Viens. » Apocalypse 22.17", "“The Spirit and the bride say, Come.” Revelation 22:17"), cx, 1230);

  return canvasToBlob(canvas);
}
