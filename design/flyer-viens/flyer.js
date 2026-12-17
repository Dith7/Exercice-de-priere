// Flyer « Viens ! » — Seuil lumineux. A5 (148 × 210 mm), unités SVG = 0,1 mm.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const FONTS = __dirname + '/fonts/';
const OUT = __dirname + '/out/'; // puis copier les .jpg et .pdf dans public/flyers/
fs.mkdirSync(OUT, { recursive: true });

const W = 1480, H = 2100;
const CX = 740;
const GROUND = 1000;          // ligne du sol
const DOOR_W = 118;           // demi-largeur de la porte
const SPRING = 700;           // naissance de l'arc
const RINGS = 45;
const STEP = 9.6;

const TEXT = {
  fr: {
    lang: 'fr',
    left: 'EXERCICE DE PRIÈRE',
    right: 'Nº 45 / 45',
    kicker: 'RENCONTRE DE CLÔTURE',
    title: 'Viens',
    sub: '45 jours dans la Parole. Venez rendre grâce ensemble.',
    when: 'QUAND', where: 'OÙ',
    w1: 'Mardi 22 décembre 2026', w2: 'à partir de 15h30',
    p1: 'Bois de Sainte Anastasie', p2: 'Yaoundé',
    call: 'Inscrivez-vous dans l’application',
    url: 'exercice-de-priere.online/rencontre',
    verse: '« L’Esprit et l’épouse disent : Viens. »', ref: 'Apocalypse 22.17',
    marks: ['', '45 JOURS'],
    legend: '27 LIVRES',
  },
  en: {
    lang: 'en',
    left: 'EXERCICE DE PRIÈRE',
    right: 'Nº 45 / 45',
    kicker: 'CLOSING GATHERING',
    title: 'Viens',
    sub: '“Come!” · 45 days in the Word. Come and give thanks together.',
    when: 'WHEN', where: 'WHERE',
    w1: 'Tuesday 22 December 2026', w2: 'from 3:30 pm',
    p1: 'Bois de Sainte Anastasie', p2: 'Yaoundé',
    call: 'Register in the app',
    url: 'exercice-de-priere.online/rencontre',
    verse: '“The Spirit and the bride say, Come.”', ref: 'Revelation 22:17',
    marks: ['', '45 DAYS'],
    legend: '27 BOOKS',
  },
};

const f = (n) => n.toFixed(2);

function arch(hw, top) {
  // rectangle couronné d'un demi-cercle exact : rayon = demi-largeur
  const spring = top + hw;
  return `M ${f(CX - hw)} ${GROUND} L ${f(CX - hw)} ${f(spring)} A ${f(hw)} ${f(hw)} 0 0 1 ${f(CX + hw)} ${f(spring)} L ${f(CX + hw)} ${GROUND}`;
}

function svg(t) {
  const doorTop = SPRING - DOOR_W;
  let rings = '';
  for (let k = 1; k <= RINGS; k++) {
    const d = k * STEP;
    const a = Math.pow(1 - (k - 1) / RINGS, 1.6);
    const op = 0.06 + 0.78 * a;
    const sw = 0.7 + 1.5 * a;
    rings += `<path d="${arch(DOOR_W + d, doorTop - d)}" fill="none" stroke="#e6c46c" stroke-width="${f(sw)}" stroke-opacity="${f(op)}"/>`;
  }
  // graduations au pied des anneaux
  let ticks = '';
  for (let k = 1; k <= RINGS; k++) {
    const d = k * STEP;
    const major = k === 1 || k % 5 === 0;
    const len = major ? 16 : 8;
    for (const side of [-1, 1]) {
      const x = CX + side * (DOOR_W + d);
      ticks += `<line x1="${f(x)}" y1="${GROUND + 6}" x2="${f(x)}" y2="${GROUND + 6 + len}" stroke="#e6c46c" stroke-width="0.9" stroke-opacity="${major ? 0.75 : 0.4}"/>`;
    }
  }
  const x01 = CX + DOOR_W + STEP, x45 = CX + DOOR_W + RINGS * STEP;
  // le fleuve qui sort de la porte, en perspective
  let river = '';
  const n = 17;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const y = GROUND + 34 + Math.pow(u, 1.55) * 150;
    const hw = DOOR_W * 0.82 + u * 150;
    const op = 0.55 * (1 - u) + 0.05;
    river += `<line x1="${f(CX - hw)}" y1="${f(y)}" x2="${f(CX + hw)}" y2="${f(y)}" stroke="#cfeee3" stroke-width="${f(1.4 - u * 0.6)}" stroke-opacity="${f(op)}" stroke-linecap="round"/>`;
  }
  // poussière de lumière : semis régulier, pseudo-aléatoire stable
  let dust = '';
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 30; i++) {
    const ang = Math.PI * (0.1 + 0.38 * rnd());
    const r = 190 + 380 * Math.sqrt(rnd());
    const rr = 1 + rnd() * 1.4, op = 0.2 + rnd() * 0.45;
    for (const side of [-1, 1]) {
      const j = side === 1 ? 1 : 0.92 + rnd() * 0.16;
      const x = CX + side * Math.cos(ang) * r * j, y = SPRING - Math.sin(ang) * r * j;
      if (y < 180 || y > GROUND - 40) continue;
      dust += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="#f7e3a3" fill-opacity="${f(op)}"/>`;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <linearGradient id="nuit" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a231e"/>
      <stop offset="0.45" stop-color="#0f3029"/>
      <stop offset="1" stop-color="#091d19"/>
    </linearGradient>
    <radialGradient id="halo" cx="${CX}" cy="${SPRING + 60}" r="700" gradientUnits="userSpaceOnUse" gradientTransform="translate(${CX} ${SPRING + 60}) scale(1 0.95) translate(${-CX} ${-(SPRING + 60)})">
      <stop offset="0" stop-color="#f3d27c" stop-opacity="0.42"/>
      <stop offset="0.35" stop-color="#d9b25a" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#d9b25a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="porte" cx="${CX}" cy="${GROUND}" r="420" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fffdf6"/>
      <stop offset="0.45" stop-color="#fcefc8"/>
      <stop offset="1" stop-color="#e9c46a"/>
    </radialGradient>
    <linearGradient id="sol" x1="0" x2="1">
      <stop offset="0" stop-color="#e6c46c" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#e6c46c" stop-opacity="0.9"/>
      <stop offset="1" stop-color="#e6c46c" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="cadre"><rect x="70" y="170" width="${W - 140}" height="${GROUND - 170}"/></clipPath>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" stitchTiles="stitch"/>
      <feColorMatrix values="0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.85  0 0 0 0.09 0"/>
    </filter>
    <filter id="flou" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#nuit)"/>
  <rect width="${W}" height="${H}" fill="url(#halo)"/>

  <!-- en-tête -->
  <text x="90" y="112" class="petit" fill="#e6c46c">${t.left}</text>
  <text x="${W - 90}" y="112" class="mono" text-anchor="end" fill="#e6c46c" fill-opacity="0.8">${t.right}</text>
  <line x1="90" y1="134" x2="${W - 90}" y2="134" stroke="#e6c46c" stroke-opacity="0.35" stroke-width="1"/>

  <g clip-path="url(#cadre)">
    ${rings}
    ${dust}
  </g>
  <path d="${arch(DOOR_W + 6, doorTop - 6)} Z" fill="#fbe7a8" opacity="0.55" filter="url(#flou)"/>
  <path d="${arch(DOOR_W, doorTop)} Z" fill="url(#porte)"/>

  <line x1="90" y1="${GROUND}" x2="${W - 90}" y2="${GROUND}" stroke="url(#sol)" stroke-width="1.4"/>
  ${ticks}
  <text x="${f(x45)}" y="${GROUND + 54}" class="repere" text-anchor="middle">${t.marks[1]}</text>
  <text x="${f(2 * CX - x45)}" y="${GROUND + 54}" class="repere" text-anchor="middle">${t.legend}</text>
  ${river}

  <!-- titre -->
  <text x="${CX}" y="1312" class="petit" text-anchor="middle" fill="#e6c46c">${t.kicker}</text>
  <g text-anchor="middle">
    <text x="${CX}" y="1545" class="titre"><tspan class="guil" dx="0" dy="-22">«</tspan><tspan dx="28" dy="22">${t.title}</tspan><tspan dx="34" class="excl">!</tspan><tspan dx="30" dy="-22" class="guil">»</tspan></text>
  </g>
  <text x="${CX}" y="1628" class="sous" text-anchor="middle">${t.sub}</text>

  <!-- cartouche -->
  <line x1="90" y1="1682" x2="${W - 90}" y2="1682" stroke="#e6c46c" stroke-opacity="0.5" stroke-width="1"/>
  <line x1="${CX}" y1="1710" x2="${CX}" y2="1850" stroke="#e6c46c" stroke-opacity="0.35" stroke-width="1"/>
  <line x1="90" y1="1876" x2="${W - 90}" y2="1876" stroke="#e6c46c" stroke-opacity="0.5" stroke-width="1"/>
  <text x="415" y="1736" class="etiq" text-anchor="middle">${t.when}</text>
  <text x="415" y="1792" class="info" text-anchor="middle">${t.w1}</text>
  <text x="415" y="1838" class="info2" text-anchor="middle">${t.w2}</text>
  <text x="1065" y="1736" class="etiq" text-anchor="middle">${t.where}</text>
  <text x="1065" y="1792" class="info" text-anchor="middle">${t.p1}</text>
  <text x="1065" y="1838" class="info2" text-anchor="middle">${t.p2}</text>

  <text x="${CX}" y="1932" class="appel" text-anchor="middle">${t.call}</text>
  <text x="${CX}" y="1974" class="url" text-anchor="middle">${t.url}</text>
  <text x="${CX}" y="2026" class="verset" text-anchor="middle">${t.verse}  <tspan class="ref">${t.ref}</tspan></text>

  <rect width="${W}" height="${H}" filter="url(#grain)"/>
</svg>`;
}

function html(t) {
  const face = (name, file, extra = '') => `@font-face{font-family:'${name}';src:url('file://${FONTS}${file}');${extra}}`;
  return `<!DOCTYPE html><html lang="${t.lang}"><head><meta charset="utf-8"><style>
${face('Gloock', 'Gloock-Regular.ttf')}
${face('Italiana', 'Italiana-Regular.ttf')}
${face('ISans', 'InstrumentSans-Regular.ttf', 'font-weight:400;')}
${face('ISans', 'InstrumentSans-Bold.ttf', 'font-weight:700;')}
${face('ISerif', 'InstrumentSerif-Italic.ttf', 'font-style:italic;')}
${face('DMMono', 'DMMono-Regular.ttf')}
${face('Jura', 'Jura-Light.ttf')}
@page { size: 148mm 210mm; margin: 0; }
html,body{margin:0;padding:0;background:#091d19;}
svg{display:block;width:148mm;height:210mm;}
.petit{font-family:'Jura';font-size:25px;letter-spacing:7px;}
.mono{font-family:'DMMono';font-size:21px;letter-spacing:2px;}
.repere{font-family:'DMMono';font-size:15px;letter-spacing:2px;fill:#e6c46c;fill-opacity:.7;}
.titre{font-family:'Gloock';font-size:270px;fill:#f4dc93;}
.guil{font-family:'Italiana';font-size:150px;fill:#e6c46c;}
.excl{font-family:'Gloock';}
.sous{font-family:'ISerif';font-style:italic;font-size:40px;fill:#f6ecd2;fill-opacity:.88;}
.etiq{font-family:'DMMono';font-size:18px;letter-spacing:5px;fill:#e6c46c;}
.info{font-family:'ISans';font-weight:700;font-size:38px;fill:#fbf3dc;}
.info2{font-family:'ISans';font-size:32px;fill:#fbf3dc;fill-opacity:.85;}
.appel{font-family:'ISans';font-size:30px;letter-spacing:1px;fill:#fbf3dc;}
.url{font-family:'DMMono';font-size:26px;letter-spacing:1px;fill:#f0cf7a;}
.verset{font-family:'ISerif';font-style:italic;font-size:27px;fill:#f6ecd2;fill-opacity:.7;}
.ref{font-family:'ISerif';font-style:italic;fill:#e6c46c;fill-opacity:.9;}
</style></head><body>${svg(t)}</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  for (const key of process.argv.slice(2).length ? process.argv.slice(2) : ['fr', 'en']) {
    const t = TEXT[key];
    const file = OUT + `flyer-viens-${key}.html`;
    fs.writeFileSync(file, html(t));
    const page = await browser.newPage({ viewport: { width: 559, height: 794 }, deviceScaleFactor: 3.13 });
    await page.goto('file://' + file);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({ path: OUT + `flyer-viens-${key}.png` });
    await page.pdf({ path: OUT + `flyer-viens-${key}.pdf`, width: '148mm', height: '210mm', printBackground: true });
    await page.close();
    console.log('ok', key);
  }
  await browser.close();
})();
