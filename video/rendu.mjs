// Rend une vidéo « Parole en Scène » image par image avec Chromium, puis l'assemble avec ffmpeg.
// Usage : node rendu.mjs <dossier du jour (timeline.json, audio.wav)> <scenes.js> <sortie.mp4> [debut fin]  (debut/fin pour un aperçu)
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const [dossier, scenes, sortie, deb, fin] = process.argv.slice(2);
const FPS = 30;
const tl = JSON.parse(readFileSync(path.join(dossier, "timeline.json"), "utf8"));
const lib = path.resolve("lib");
const page0 = readFileSync(path.join(lib, "page.html"), "utf8").replace("SCENES_DU_JOUR", path.relative(lib, path.resolve(scenes)));
const pageFile = path.join(lib, "_page.html");
writeFileSync(pageFile, page0);

const t0 = deb ? Number(deb) : 0, t1 = fin ? Number(fin) : tl.duree;
const n = Math.round((t1 - t0) * FPS);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => { console.error("Erreur page :", e.message); process.exit(1); });
await page.goto("file://" + pageFile);
await page.evaluate(async (tl) => { TL = tl; await document.fonts.ready; }, tl);

const audio = path.join(dossier, "audio.wav");
const args = ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-"];
if (!deb) args.push("-i", audio);
args.push("-c:v", "libx264", "-preset", "medium", "-crf", "24", "-pix_fmt", "yuv420p", "-r", String(FPS));
if (!deb) args.push("-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-shortest");
args.push("-movflags", "+faststart", sortie);
const ff = spawn("ffmpeg", args, { stdio: ["pipe", "inherit", "inherit"] });

const debut = Date.now();
for (let i = 0; i < n; i++) {
  const t = t0 + i / FPS;
  await page.evaluate(async (t) => { renderAt(t); await attendreImages(); }, t);
  const img = await page.screenshot({ type: "jpeg", quality: 92 });
  if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once("drain", r));
  if (i % 300 === 0) console.log(`${i}/${n} images (${((Date.now() - debut) / 1000).toFixed(0)} s)`);
}
ff.stdin.end();
await new Promise((r) => ff.on("close", r));
await browser.close();
console.log("Terminé :", sortie);
