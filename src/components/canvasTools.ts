/**
 * Outils partagés par les images à partager. Ils tiennent compte des téléphones plus anciens :
 * une police ou un logo qui ne charge pas ne doit jamais empêcher l'image d'exister.
 */

const FONT_TIMEOUT_MS = 3000;

/** Charge les polices sans jamais échouer : au pire, le texte s'affiche dans la police de secours. */
export async function loadFonts(descriptors: string[]): Promise<void> {
  if (!document.fonts?.load) return;
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS));
  await Promise.race([Promise.allSettled(descriptors.map((descriptor) => document.fonts.load(descriptor))), timeout]);
}

function loadOne(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`image ${src}`));
    image.src = src;
  });
}

/** Le logo en WebP, puis en PNG pour les iPhone qui ne lisent pas le WebP ; null si aucun ne charge. */
export async function loadLogo(): Promise<HTMLImageElement | null> {
  for (const src of ["/images/logo-partage.webp", "/icons/icon-512.png"]) {
    try {
      return await loadOne(src);
    } catch {
      // On essaie le suivant.
    }
  }
  return null;
}

/** Rectangle arrondi, même là où `roundRect` n'existe pas encore (iOS avant 16, vieux Android). */
export function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

/** PNG du canvas ; certains navigateurs renvoient null à toBlob, on passe alors par une URL de données. */
export async function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) => {
    try {
      canvas.toBlob(resolve, "image/png");
    } catch {
      resolve(null);
    }
  });
  if (blob) return blob;
  const response = await fetch(canvas.toDataURL("image/png"));
  return response.blob();
}

/** Le logo, ou à défaut le nom écrit, centré en haut de l'image. */
export function drawLogo(ctx: CanvasRenderingContext2D, logo: HTMLImageElement | null, centerX: number, top: number, width: number, serif: string) {
  if (logo && logo.naturalWidth > 0) {
    const height = width * (logo.naturalHeight / logo.naturalWidth);
    // L'icône carrée de secours est plus petite que le logo complet.
    const drawWidth = logo.src.endsWith(".png") ? width * 0.4 : width;
    const drawHeight = logo.src.endsWith(".png") ? drawWidth : height;
    ctx.drawImage(logo, centerX - drawWidth / 2, top, drawWidth, drawHeight);
    return;
  }
  ctx.save();
  ctx.fillStyle = "#03615d";
  ctx.font = `64px ${serif}`;
  ctx.textAlign = "center";
  ctx.fillText("Exercice de Prière", centerX, top + 110);
  ctx.restore();
}
