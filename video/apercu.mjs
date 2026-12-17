import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
const [dossier, scenes, ...temps] = process.argv.slice(2);
const tl = JSON.parse(readFileSync(path.join(dossier, "timeline.json"), "utf8"));
const lib = path.resolve("lib");
writeFileSync(path.join(lib, "_page.html"), readFileSync(path.join(lib, "page.html"), "utf8").replace("SCENES_DU_JOUR", path.relative(lib, path.resolve(scenes))));
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 720, height: 1280 } });
p.on("pageerror", (e) => console.error("Erreur page :", e.message));
p.on("console", (m) => console.log("console:", m.text()));
await p.goto("file://" + path.join(lib, "_page.html"));
await p.evaluate(async (tl) => { TL = tl; await document.fonts.ready; }, tl);
for (const t of temps) { await p.evaluate(async (t) => { renderAt(t); await attendreImages(); }, Number(t)); await p.screenshot({ path: `apercu-${t}.jpg`, type: "jpeg", quality: 80 }); }
await b.close();
