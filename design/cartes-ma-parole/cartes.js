// Cartes à tirer « Ma Parole pour 2027 » : carte pliée 85 × 55 mm (à plat 170 × 55), 4 par A4, recto (extérieur) puis verso (intérieur).
const fs = require('fs');
const { chromium } = require('playwright');
const logoSvg = require('../souvenirs-viens/logo.js');
const D = __dirname + '/';
const OUT = D + 'out/';
fs.mkdirSync(OUT, { recursive: true });
const VERSETS = require('./versets.json');
const NB = '\u00A0';

const FONTS = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Luckiest+Guy&family=Anton&family=DM+Serif+Display:ital@0;1&family=Montserrat:ital,wght@0,500;0,600;0,700;0,800;0,900;1,500;1,600&display=block">`;
const W = 170, H = 55, P = 85, GAP = 10, N = 4, BLEED = 1.5;
const X0 = (210 - W) / 2, Y0 = (297 - (N * H + (N - 1) * GAP)) / 2;

let RID = 0;
function rayons(w, h, cx, cy, R) {
  const id = 'r' + RID++; let p = '';
  for (let a = 0; a < 360; a += 15) {
    const t1 = (a * Math.PI) / 180, t2 = ((a + 6) * Math.PI) / 180;
    p += `M${cx} ${cy}L${(cx + R * Math.cos(t1)).toFixed(1)} ${(cy + R * Math.sin(t1)).toFixed(1)}L${(cx + R * Math.cos(t2)).toFixed(1)} ${(cy + R * Math.sin(t2)).toFixed(1)}Z`;
  }
  return `<svg class="fond" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${R}"><stop offset="0" stop-color="#ffc850" stop-opacity=".3"/><stop offset=".6" stop-color="#ffc850" stop-opacity=".1"/><stop offset="1" stop-color="#ffc850" stop-opacity="0"/></radialGradient></defs><path d="${p}" fill="url(#${id})"/></svg>`;
}
function confettis(seed, n, w, h) {
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const c = ['#ff8a2a', '#ffd27a', '#ffffff', '#ff5a3c', '#7fe0d0']; let o = '';
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h; if (x > 6 && x < 62 && y > 12 && y < 44) continue;
    const z = 1.2 + r() * 1.2;
    o += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${z.toFixed(2)}" height="${(z * 0.45).toFixed(2)}" rx=".2" fill="${c[i % 5]}" opacity=".9" transform="rotate(${(r() * 180) | 0} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return `<svg class="fond" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${o}</svg>`;
}

const TXT = {
  fr: {
    titre1: 'Ma Parole', titre2: 'pour 2027', bas: `Rencontre «${NB}Viens${NB}!${NB}» · 22.12.2026`,
    dosTitre: 'Une parole pour toute l’année',
    etapes: ['Tire une carte, sans regarder.', 'Ouvre-la : ce verset est pour toi.', 'Garde-la dans ta Bible et relis-la au début de chaque mois.'],
    priere: 'Ma prière pour cette année',
    gTitre: `Ce verset m’accompagne en${NB}2027`, recu: 'Reçu par', date: `le 22 décembre 2026, à la rencontre «${NB}Viens${NB}!${NB}»`,
    lecteurs: 'Un verset marqué par les lecteurs de l’appli',
  },
  en: {
    titre1: 'My Word', titre2: 'for 2027', bas: `“Viens${NB}!” gathering · 22.12.2026`,
    dosTitre: 'A word for the whole year',
    etapes: ['Draw a card without looking.', 'Open it: this verse is for you.', 'Keep it in your Bible and read it again at the start of each month.'],
    priere: 'My prayer for this year',
    gTitre: 'This verse goes with me in 2027', recu: 'Received by', date: `on 22 December 2026, at the “Viens${NB}!” gathering`,
    lecteurs: 'A verse marked by the app’s readers',
  },
};

const viens = (u) => `text-shadow:0 ${u}mm 0 #ff7a1a,0 ${2 * u}mm 0 #c24a0c,0 ${3 * u}mm ${4 * u}mm rgba(0,0,0,.4)`;

function exterieur(v, i, total, k) {
  const t = TXT[v.langue];
  return `<div class="carte" style="left:${X0 - BLEED}mm;top:${Y0 + k * (H + GAP) - BLEED}mm">
    <div class="dos"><div class="in">
      <b class="dt">${t.dosTitre}</b><ol>${t.etapes.map((e, n) => `<li><i>${n + 1}</i><span>${e}</span></li>`).join('')}</ol>
      <div class="pied"><span>exercice-de-priere.online</span><span>N°${NB}${String(i + 1).padStart(2, '0')}${NB}/${NB}${total}</span></div>
    </div></div>
    <div class="face">${rayons(86.5, 58, 62, 40, 70)}${confettis(7 + i * 13, 18, 86.5, 58)}<div class="in">
      ${logoSvg({ variante: 'sombre', style: 'height:8.5mm;display:block;filter:drop-shadow(0 .3mm .6mm rgba(0,0,0,.35))' })}
      <div class="t1" style="${viens(0.3)}">${t.titre1}</div>
      <div class="t2">${t.titre2}</div>
      <div class="bas">${t.bas}</div>
    </div></div>
  </div>`;
}
function interieur(v, i, k) {
  const t = TXT[v.langue];
  return `<div class="carte inte" style="left:${X0}mm;top:${Y0 + k * (H + GAP)}mm">
    <div class="gauche">
      <b class="gt">${t.gTitre}</b>
      <div class="ligne"><span>${t.recu}</span><i></i></div>
      <p class="date">${t.date}</p>
      ${v.source === 'lecteurs' ? `<p class="lect"><svg viewBox="0 0 10 9" width="2.4mm"><path d="M5 9 .8 4.8A2.5 2.5 0 0 1 5 1.3a2.5 2.5 0 0 1 4.2 3.5Z" fill="#e8601c"/></svg>${t.lecteurs}</p>` : ''}
      <div class="priere"><span>${t.priere}</span><i></i><i></i></div>
    </div>
    <div class="droite"><span class="guill">“</span>
      <div class="verset"><p>${v.texte.replace(/ ([!?:;»])/g, NB + '$1').replace(/« /g, '«' + NB)}</p><b>${v.ref}</b></div>
    </div>
  </div>`;
}
function reperes(k) {
  const y = Y0 + k * (H + GAP); let o = '';
  for (const x of [X0, X0 + W]) o += `<i class="m" style="left:${x}mm;top:${y - 4.5}mm;height:3.5mm;border-left:.2mm solid #888"></i><i class="m" style="left:${x}mm;top:${y + H + 1}mm;height:3.5mm;border-left:.2mm solid #888"></i>`;
  for (const yy of [y, y + H]) o += `<i class="m" style="left:${X0 - 8}mm;top:${yy}mm;width:5mm;border-top:.2mm solid #888"></i><i class="m" style="left:${X0 + W + 3}mm;top:${yy}mm;width:5mm;border-top:.2mm solid #888"></i>`;
  const xf = X0 + P; // pli
  o += `<i class="m" style="left:${xf}mm;top:${y - 4.5}mm;height:3.5mm;border-left:.2mm dashed #888"></i><i class="m" style="left:${xf}mm;top:${y + H + 1}mm;height:3.5mm;border-left:.2mm dashed #888"></i>`;
  return o;
}

const CSS = `*{box-sizing:border-box;margin:0;padding:0}@page{size:A4;margin:0}
body{font-family:Montserrat,sans-serif;color:#17302d;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{position:relative;width:210mm;height:297mm;overflow:hidden;break-after:page}
.m{position:absolute;width:0;height:0}
.carte{position:absolute;width:${W + 2 * BLEED}mm;height:${H + 2 * BLEED}mm;display:flex}
.fond{position:absolute;inset:0;width:100%;height:100%}
.dos{width:${P + BLEED}mm;height:100%;background:#f0f7f5;position:relative}
.dos .in{position:absolute;left:${BLEED + 6}mm;right:6mm;top:${BLEED + 6}mm;bottom:${BLEED + 5}mm;display:flex;flex-direction:column}
.dt{font:800 3.3mm/1.2 Montserrat;color:#024542}
.dos ol{list-style:none;margin-top:2.6mm;display:flex;flex-direction:column;gap:1.6mm}.dos li{display:flex;align-items:flex-start;gap:1.8mm;font:500 2.5mm/1.35 Montserrat;color:#17302d}.dos li i{flex:none;width:3.6mm;height:3.6mm;border-radius:50%;background:#e8601c;color:#fff;font:normal 800 2.1mm/3.6mm Montserrat;text-align:center;margin-top:-.2mm}
.pied{margin-top:auto;display:flex;justify-content:space-between;font:700 2.1mm/1 Montserrat;color:#077a72}
.face{width:${P + BLEED}mm;height:100%;position:relative;overflow:hidden;background:radial-gradient(120% 100% at 70% 70%,#077a72 0%,#03615d 45%,#024542 80%,#012d2b 100%);color:#fff}
.face .in{position:absolute;left:6mm;top:${BLEED + 5}mm;right:${BLEED + 5}mm;bottom:${BLEED + 4}mm}
.t1{font:normal 10.5mm/1 'Luckiest Guy';letter-spacing:.2mm;margin-top:3.2mm;transform:rotate(-3deg);transform-origin:left;white-space:nowrap}
.t2{font:normal 7.6mm/1 Anton;color:#ffd27a;letter-spacing:.4mm;margin-top:1.4mm}
.bas{position:absolute;left:0;bottom:0;font:700 2.2mm/1 Montserrat;color:#d6ecea;letter-spacing:.1mm}
.inte{width:${W}mm;height:${H}mm;background:#fff}
.gauche{width:${P}mm;height:100%;position:relative;padding:5.5mm 6mm 0;border-right:.2mm dashed #cfdad6}
.gt{display:block;font:800 3.2mm/1.25 Montserrat;color:#024542}
.ligne{display:flex;align-items:flex-end;gap:1.5mm;margin-top:3mm;font:700 2.5mm/1 Montserrat;color:#566a68}.ligne i{flex:1;border-bottom:.3mm solid #024542;height:5mm}
.date{font:italic 500 2.3mm/1.35 Montserrat;color:#566a68;margin-top:2mm}
.lect{display:flex;align-items:center;gap:1.2mm;font:700 2.1mm/1.2 Montserrat;color:#e8601c;margin-top:2.2mm}
.priere{position:absolute;left:6mm;right:6mm;bottom:4.5mm;font:700 2.3mm/1 Montserrat;color:#566a68}.priere i{display:block;border-bottom:.25mm dashed #9fbfba;height:5.2mm}
.droite{width:${P}mm;height:100%;position:relative;padding:6.5mm 6mm 5.5mm 7mm}
.droite::before{content:"";position:absolute;inset:2.6mm;border:.35mm solid #f2a91e;border-radius:2.2mm}
.guill{position:absolute;left:3.6mm;top:.6mm;font:normal 13mm/1 'DM Serif Display';color:#e8601c;background:#fff;padding:0 .6mm;height:7mm;overflow:hidden}
.verset{position:relative;height:100%;display:flex;flex-direction:column;justify-content:center;gap:2mm}
.verset p{font:italic 400 5mm/1.25 'DM Serif Display';color:#024542}
.verset b{font:800 2.6mm/1 Montserrat;color:#e8601c;letter-spacing:.15mm;text-align:right}`;

function html(liste) {
  let pages = '';
  for (let s = 0; s < liste.length; s += N) {
    const lot = liste.slice(s, s + N);
    pages += `<div class="page">${lot.map((v, k) => exterieur(v, s + k, liste.length, k)).join('')}${lot.map((_, k) => reperes(k)).join('')}</div>`;
    pages += `<div class="page">${lot.map((v, k) => interieur(v, s + k, k)).join('')}${lot.map((_, k) => reperes(k)).join('')}</div>`;
  }
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}<style>${CSS}</style></head><body>${pages}</body></html>`;
}

(async () => {
  const b = await chromium.launch();
  for (const [nom, langue] of [['cartes-ma-parole-2027-fr', 'fr'], ['cartes-my-word-2027-en', 'en']]) {
    // ordre mélangé (graine fixe) : les versets des lecteurs et les autres alternent dans le panier
    let s = 2027; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const liste = VERSETS.filter((v) => v.langue === langue).map((v) => [r(), v]).sort((a, c) => a[0] - c[0]).map(([, v]) => v);
    const p = await b.newPage();
    fs.writeFileSync(OUT + nom + '.html', html(liste));
    await p.goto('file://' + OUT + nom + '.html', { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const trop = await p.evaluate(() => {
      const pb = [];
      for (const v of document.querySelectorAll('.verset')) {
        const t = v.querySelector('p'); let f = 5;
        while (v.scrollHeight > v.clientHeight + 0.5 && f > 2.6) { f -= 0.1; t.style.fontSize = f.toFixed(2) + 'mm'; }
        if (v.scrollHeight > v.clientHeight + 0.5) pb.push(v.querySelector('b').textContent);
        v.dataset.taille = f.toFixed(1);
      }
      return { pb, min: Math.min(...[...document.querySelectorAll('.verset')].map((v) => +v.dataset.taille)) };
    });
    console.log(nom, liste.length, 'cartes ; plus petite taille', trop.min, 'mm ; débordements :', trop.pb.join(', ') || 'aucun');
    await p.pdf({ path: OUT + nom + '.pdf', preferCSSPageSize: true, printBackground: true });
    await p.close();
  }
  await b.close();
})();
