// Cartes à tirer « Ma Parole pour 2027 », version paysage : carte pliée en haut (comme une carte de vœux),
// 62 × 45,5 mm fermée (à plat 62 × 91), 9 par A4 (3 colonnes × 3 rangées).
// Recto (extérieur) : en haut le dos (à l'envers, pour être à l'endroit une fois plié), en bas la couverture.
// Verso (intérieur) : recto-verso bord long, donc la carte passe à la colonne opposée et est tournée d'un demi-tour.
const fs = require('fs');
const { chromium } = require('playwright');
const logoSvg = require('../souvenirs-viens/logo.js');
const D = __dirname + '/';
const OUT = D + 'out/';
fs.mkdirSync(OUT, { recursive: true });
const VERSETS = require('./versets.json');
const NB = '\u00A0';

const FONTS = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Luckiest+Guy&family=Anton&family=DM+Serif+Display:ital@0;1&family=Montserrat:ital,wght@0,500;0,600;0,700;0,800;0,900;1,500;1,600&display=block">`;
const CW = 62, CH = 45.5, W = CW, H = 2 * CH, GX = 5, GY = 5, COLS = 3, ROWS = 3, N = COLS * ROWS, B = 1.5;
const X0 = (210 - (COLS * W + (COLS - 1) * GX)) / 2, Y0 = (297 - (ROWS * H + (ROWS - 1) * GY)) / 2;
const px = (col) => X0 + col * (W + GX), py = (row) => Y0 + row * (H + GY);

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
    const x = r() * w, y = r() * h; if (x > 3 && x < 50 && y > 3 && y < 38) continue;
    const z = 1 + r() * 0.9;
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
  const t = TXT[v.langue], col = k % COLS, row = Math.floor(k / COLS);
  return `<div class="carte" style="left:${px(col) - B}mm;top:${py(row) - B}mm">
    <div class="dos"><div class="in chk">
      <b class="dt">${t.dosTitre}</b><ol>${t.etapes.map((e, n) => `<li><i>${n + 1}</i><span>${e}</span></li>`).join('')}</ol>
      <div class="pied"><span>exercice-de-priere.online</span><span class="num">N°${NB}${String(i + 1).padStart(2, '0')}${NB}/${NB}${total}</span></div>
    </div></div>
    <div class="face">${rayons(W + 2 * B, CH + B, 52, 36, 60)}${confettis(7 + i * 13, 12, W + 2 * B, CH + B)}<div class="in">
      ${logoSvg({ variante: 'sombre', style: 'height:5.6mm;display:block;filter:drop-shadow(0 .3mm .6mm rgba(0,0,0,.35))' })}
      <div class="t1" style="${viens(0.22)}">${t.titre1}</div>
      <div class="t2">${t.titre2}</div>
      <div class="bas">${t.bas}</div>
    </div></div>
  </div>`;
}
function interieur(v, i, k) {
  const t = TXT[v.langue], col = COLS - 1 - (k % COLS), row = Math.floor(k / COLS);
  return `<div class="carte inte" style="left:${px(col)}mm;top:${py(row)}mm">
    <div class="haut chk">
      <b class="gt">${t.gTitre}</b>
      <div class="ligne"><span>${t.recu}</span><i></i></div>
      <p class="date">${t.date}</p>
      ${v.source === 'lecteurs' ? `<p class="lect"><svg viewBox="0 0 10 9" width="1.9mm"><path d="M5 9 .8 4.8A2.5 2.5 0 0 1 5 1.3a2.5 2.5 0 0 1 4.2 3.5Z" fill="#e8601c"/></svg>${t.lecteurs}</p>` : ''}
      <div class="priere"><span>${t.priere}</span><i></i><i></i></div>
    </div>
    <div class="vbas"><span class="guill">“</span>
      <div class="verset"><p>${v.texte.replace(/ ([!?:;»])/g, NB + '$1').replace(/« /g, '«' + NB)}</p><b>${v.ref}</b></div>
    </div>
  </div>`;
}
function reperes() {
  // traits de coupe dans les marges (coupes droites d'un bord à l'autre), pli en pointillé
  let o = ''; const L = 4;
  const xs = [], ys = [], plis = [];
  for (let c = 0; c < COLS; c++) xs.push(px(c), px(c) + W);
  for (let r = 0; r < ROWS; r++) { ys.push(py(r), py(r) + H); plis.push(py(r) + CH); }
  for (const x of xs) o += `<i class="m" style="left:${x}mm;top:${Y0 - 2 - L}mm;height:${L}mm;border-left:.2mm solid #888"></i><i class="m" style="left:${x}mm;top:${297 - Y0 + 2}mm;height:${L}mm;border-left:.2mm solid #888"></i>`;
  for (const y of ys) o += `<i class="m" style="left:${X0 - 2 - L}mm;top:${y}mm;width:${L}mm;border-top:.2mm solid #888"></i><i class="m" style="left:${210 - X0 + 2}mm;top:${y}mm;width:${L}mm;border-top:.2mm solid #888"></i>`;
  for (const y of plis) o += `<i class="m" style="left:${X0 - 2 - L}mm;top:${y}mm;width:${L}mm;border-top:.2mm dashed #888"></i><i class="m" style="left:${210 - X0 + 2}mm;top:${y}mm;width:${L}mm;border-top:.2mm dashed #888"></i>`;
  return o;
}

const CSS = `*{box-sizing:border-box;margin:0;padding:0}@page{size:A4;margin:0}
body{font-family:Montserrat,sans-serif;color:#17302d;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{position:relative;width:210mm;height:297mm;overflow:hidden;break-after:page}
.m{position:absolute;width:0;height:0}
.carte{position:absolute;width:${W + 2 * B}mm;height:${H + 2 * B}mm;display:flex;flex-direction:column}
.fond{position:absolute;inset:0;width:100%;height:100%}
.dos{width:100%;height:${CH + B}mm;background:#f0f7f5;position:relative;transform:rotate(180deg)}
.dos .in{position:absolute;left:${B + 4}mm;right:${B + 4}mm;top:3.8mm;bottom:${B + 3.2}mm;display:flex;flex-direction:column}
.dt{font:800 2.55mm/1.2 Montserrat;color:#024542;white-space:nowrap}
.dos ol{list-style:none;margin-top:2.2mm;display:flex;flex-direction:column;gap:1.3mm}.dos li{display:flex;align-items:flex-start;gap:1.3mm;font:500 2mm/1.3 Montserrat;color:#17302d}.dos li i{flex:none;width:2.8mm;height:2.8mm;border-radius:50%;background:#e8601c;color:#fff;font:normal 800 1.7mm/2.8mm Montserrat;text-align:center;margin-top:-.1mm}
.pied{margin-top:auto;display:flex;justify-content:space-between;align-items:baseline;font:700 1.7mm/1 Montserrat;color:#077a72}.pied .num{font-size:1.9mm;color:#024542}
.face{width:100%;height:${CH + B}mm;position:relative;overflow:hidden;background:radial-gradient(120% 110% at 75% 75%,#077a72 0%,#03615d 45%,#024542 80%,#012d2b 100%);color:#fff}
.face .in{position:absolute;left:${B + 4}mm;top:3.6mm;right:${B + 3.5}mm;bottom:${B + 3.2}mm}
.t1{font:normal 8.4mm/1 'Luckiest Guy';letter-spacing:.2mm;margin-top:3.4mm;transform:rotate(-3deg);transform-origin:left;white-space:nowrap}
.t2{font:normal 5.8mm/1 Anton;color:#ffd27a;letter-spacing:.3mm;margin-top:1.8mm}
.bas{position:absolute;left:0;bottom:0;font:700 1.75mm/1 Montserrat;color:#d6ecea;letter-spacing:.04mm;white-space:nowrap}
.inte{width:${W}mm;height:${H}mm;background:#fff;transform:rotate(180deg)}
.haut{height:${CH}mm;position:relative;padding:4.2mm 4.5mm 0;border-bottom:.2mm dashed #cfdad6;overflow:hidden}
.gt{display:block;font:800 2.45mm/1.2 Montserrat;color:#024542;white-space:nowrap}
.ligne{display:flex;align-items:flex-end;gap:1.2mm;margin-top:1.6mm;font:700 2mm/1 Montserrat;color:#566a68}.ligne i{flex:1;border-bottom:.3mm solid #024542;height:4.6mm}
.date{font:italic 500 1.7mm/1.3 Montserrat;color:#566a68;margin-top:1.4mm;white-space:nowrap}
.lect{display:flex;align-items:center;gap:.9mm;font:700 1.65mm/1.2 Montserrat;color:#e8601c;margin-top:1.4mm;white-space:nowrap}
.priere{position:absolute;left:4.5mm;right:4.5mm;bottom:3.4mm;font:700 1.85mm/1 Montserrat;color:#566a68}.priere i{display:block;border-bottom:.25mm dashed #9fbfba;height:4.6mm}
.vbas{height:${CH}mm;position:relative;padding:5.6mm 5mm 4mm 5mm}
.vbas::before{content:"";position:absolute;inset:2mm;border:.3mm solid #f2a91e;border-radius:2mm}
.guill{position:absolute;left:3mm;top:.2mm;font:normal 10mm/1 'DM Serif Display';color:#e8601c;background:#fff;padding:0 .5mm;height:5.4mm;overflow:hidden}
.verset{position:relative;height:100%;display:flex;flex-direction:column;justify-content:center;gap:1.4mm}
.verset p{font:italic 400 4.4mm/1.2 'DM Serif Display';color:#024542}
.verset b{font:800 2.1mm/1 Montserrat;color:#e8601c;letter-spacing:.1mm;text-align:right}`;

function html(liste) {
  let pages = '';
  for (let s = 0; s < liste.length; s += N) {
    const lot = liste.slice(s, s + N);
    pages += `<div class="page">${lot.map((v, k) => exterieur(v, s + k, liste.length, k)).join('')}${reperes()}</div>`;
    pages += `<div class="page">${lot.map((v, k) => interieur(v, s + k, k)).join('')}${reperes()}</div>`;
  }
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}<style>${CSS}</style></head><body>${pages}</body></html>`;
}

(async () => {
  const b = await chromium.launch();
  for (const [nom, langue] of [['cartes-ma-parole-2027-fr-paysage', 'fr'], ['cartes-my-word-2027-en-paysage', 'en']]) {
    // même ordre mélangé (graine fixe) que la version portrait
    let s = 2027; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const liste = VERSETS.filter((v) => v.langue === langue).map((v) => [r(), v]).sort((a, c) => a[0] - c[0]).map(([, v]) => v);
    const p = await b.newPage();
    fs.writeFileSync(OUT + nom + '.html', html(liste));
    await p.goto('file://' + OUT + nom + '.html', { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const res = await p.evaluate(() => {
      const pb = [];
      for (const v of document.querySelectorAll('.verset')) {
        const t = v.querySelector('p'); let f = 4.4;
        while (v.scrollHeight > v.clientHeight + 0.5 && f > 2.2) { f -= 0.05; t.style.fontSize = f.toFixed(2) + 'mm'; }
        if (v.scrollHeight > v.clientHeight + 0.5) pb.push(v.querySelector('b').textContent);
        v.dataset.taille = f.toFixed(1);
      }
      // autres blocs : rien ne doit dépasser en hauteur ni en largeur
      const autres = [];
      for (const el of document.querySelectorAll('.chk, .face .in, .gt, .date, .lect, .dt, .bas')) {
        if (el.scrollHeight > el.clientHeight + 0.5 || el.scrollWidth > el.clientWidth + 0.5) autres.push(el.className);
        const pr = el.closest('.carte').getBoundingClientRect(), r = el.getBoundingClientRect();
        if (r.right > pr.right + 0.5) autres.push(el.className + ' (largeur)');
      }
      return { pb, autres: [...new Set(autres)], min: Math.min(...[...document.querySelectorAll('.verset')].map((v) => +v.dataset.taille)) };
    });
    console.log(nom, liste.length, 'cartes ; plus petite taille', res.min, 'mm ; débordements :', res.pb.join(', ') || 'aucun', '; autres blocs :', res.autres.join(', ') || 'ok');
    await p.pdf({ path: OUT + nom + '.pdf', preferCSSPageSize: true, printBackground: true });
    await p.close();
  }
  await b.close();
})();
