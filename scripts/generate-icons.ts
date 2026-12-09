import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SOURCE = "assets/logo-source.png";
const CREAM = "#FFFDF5";
const EMBLEM = { left: 55, top: 25, width: 1144, height: 412 };
const FULL_LOGO = { left: 30, top: 25, width: 1204, height: 600 };

const FLAME_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96">
  <path fill="#fff" d="M12.6 2c.5 3.6 5.9 6.5 5.9 12.2A6.4 6.4 0 0 1 12 21a6.4 6.4 0 0 1-6.5-6.8c0-2.7 1.4-4.7 2.8-6 .1 2 .8 3.3 2 3.8C10.100 8.300 10.700 4.700 12.600 2z"/>
</svg>`;

async function emblemIcon(size: number, emblemRatio: number, file: string) {
  const emblem = await sharp(SOURCE)
    .extract(EMBLEM)
    .resize({ width: Math.round(size * emblemRatio) })
    .png()
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 3, background: CREAM } })
    .composite([{ input: emblem, gravity: "center" }])
    .png({ compressionLevel: 9, palette: true })
    .toFile(file);
}

async function main() {
  await mkdir("public/icons", { recursive: true });
  await mkdir("public/images", { recursive: true });

  await emblemIcon(192, 0.84, "public/icons/icon-192.png");
  await emblemIcon(512, 0.84, "public/icons/icon-512.png");
  // Icône adaptable : Android peut rogner jusqu'à la zone centrale (80 %).
  await emblemIcon(512, 0.68, "public/icons/maskable-512.png");
  await emblemIcon(180, 0.84, "public/icons/apple-touch-icon.png");
  await emblemIcon(48, 0.92, "public/icons/favicon-48.png");

  await sharp(Buffer.from(FLAME_SVG)).png().toFile("public/icons/badge-96.png");

  await sharp(SOURCE).extract(FULL_LOGO).resize({ width: 560 }).webp({ quality: 82 }).toFile("public/images/logo.webp");
  await sharp(SOURCE).extract(FULL_LOGO).resize({ width: 1000 }).webp({ quality: 88 }).toFile("public/images/logo-partage.webp");
  await sharp(SOURCE).extract(EMBLEM).resize({ height: 72 }).webp({ quality: 85 }).toFile("public/images/embleme.webp");
  console.log("Icônes générées.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
