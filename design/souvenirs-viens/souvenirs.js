// Souvenirs de la rencontre « Viens ! » : marque-pages, mur des versets, calendrier 2027, cadre photo.
const fs = require('fs');
const logoSvg = require('./logo.js'); // logo vectorisé, couleurs selon le fond
const { chromium } = require('playwright');
const D = __dirname + '/';
const A = (f) => 'file://' + D + '../flyer-viens/assets/' + f; // groupe-detoure.webp n'est pas versionné
const OUT = D + 'out/';
fs.mkdirSync(OUT, { recursive: true });
const NB = '\u00A0';

const FONTS = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Luckiest+Guy&family=Anton&family=Great+Vibes&family=Montserrat:ital,wght@0,500;0,600;0,700;0,800;0,900;1,500;1,600&display=block">`;
const BASE = `*{box-sizing:border-box;margin:0;padding:0}body{font-family:Montserrat,sans-serif;color:#17302d;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.vert{background:radial-gradient(120% 90% at 50% 45%,#077a72 0%,#03615d 38%,#024542 72%,#012d2b 100%);color:#fff;position:relative;overflow:hidden}
.rayons{position:absolute;inset:0;width:100%;height:100%}
.viens{font-family:'Luckiest Guy';color:#fff;letter-spacing:.04em;transform:rotate(-3deg);line-height:.9;white-space:nowrap}
.script{font-family:'Great Vibes';color:#ffd98a}
.anton{font-family:Anton;letter-spacing:.12em}`;
const viensShadow = (u) => `text-shadow:0 ${u}px 0 #ff7a1a,0 ${2 * u}px 0 #c24a0c,0 ${3 * u}px ${4 * u}px rgba(0,0,0,.45)`;


let RID=0;
function rayonsSvg(w,h,cx,cy,R){ // rayons de soleil dorés, estompés vers l'extérieur
  const id='r'+(RID++); let p='';
  for(let a=0;a<360;a+=15){const t1=a*Math.PI/180,t2=(a+6)*Math.PI/180;
    p+=`M${cx} ${cy}L${(cx+R*Math.cos(t1)).toFixed(1)} ${(cy+R*Math.sin(t1)).toFixed(1)}L${(cx+R*Math.cos(t2)).toFixed(1)} ${(cy+R*Math.sin(t2)).toFixed(1)}Z`;}
  return `<svg class="rayons" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${R}"><stop offset="0" stop-color="#ffc850" stop-opacity=".28"/><stop offset=".55" stop-color="#ffc850" stop-opacity=".12"/><stop offset="1" stop-color="#ffc850" stop-opacity="0"/></radialGradient></defs><path d="${p}" fill="url(#${id})"/></svg>`;
}
function confettis(seed, n, w, h, unit, avoid) {
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const c = ['#ff8a2a', '#ffd27a', '#ffffff', '#ff5a3c', '#7fe0d0']; let o = '';
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h; if (avoid && avoid(x, y)) continue; const z = unit * (0.7 + r() * 0.9);
    o += i % 3 ? `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${z.toFixed(2)}" height="${(z * .45).toFixed(2)}" rx="${(z * .12).toFixed(2)}" fill="${c[i % 5]}" opacity=".9" transform="rotate(${(r() * 180) | 0} ${x.toFixed(1)} ${y.toFixed(1)})"/>`
      : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(z * .35).toFixed(2)}" fill="${c[i % 5]}" opacity=".85"/>`;
  }
  return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0;width:100%;height:100%" preserveAspectRatio="none">${o}</svg>`;
}

// ------------------------------------------------------------------ 1. Marque-pages (4 par A4, recto puis verso)
const LIVRES = ['Matthieu', 'Marc', 'Luc', 'Jean', 'Actes', 'Romains', '1 Corinthiens', '2 Corinthiens', 'Galates', 'Éphésiens', 'Philippiens', 'Colossiens', '1 Thessaloniciens', '2 Thessaloniciens', '1 Timothée', '2 Timothée', 'Tite', 'Philémon', 'Hébreux', 'Jacques', '1 Pierre', '2 Pierre', '1 Jean', '2 Jean', '3 Jean', 'Jude', 'Apocalypse'];
const COCHE = `<svg viewBox="0 0 10 10" width="2.6mm" height="2.6mm"><circle cx="5" cy="5" r="5" fill="#077a72"/><path d="M2.6 5.2l1.6 1.6 3.3-3.4" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function marquePages() {
  const W = 48, H = 200, G = 2, n = 4, X0 = (210 - (n * W + (n - 1) * G)) / 2, Y0 = (297 - H) / 2;
  const reperes = () => { // traits de coupe
    let o = ''; const xs = []; for (let i = 0; i < n; i++) xs.push(X0 + i * (W + G), X0 + i * (W + G) + W);
    for (const x of xs) o += `<div class="t" style="left:${x}mm;top:${Y0 - 8}mm;width:0;height:5mm;border-left:.2mm solid #888"></div><div class="t" style="left:${x}mm;top:${Y0 + H + 3}mm;width:0;height:5mm;border-left:.2mm solid #888"></div>`;
    for (const y of [Y0, Y0 + H]) o += `<div class="t" style="left:${X0 - 8}mm;top:${y}mm;width:5mm;height:0;border-top:.2mm solid #888"></div><div class="t" style="left:${X0 + n * W + (n - 1) * G + 3}mm;top:${y}mm;width:5mm;height:0;border-top:.2mm solid #888"></div>`;
    return o;
  };
  const recto = (i) => `<div class="mp vert" style="left:${X0 + i * (W + G)}mm;top:${Y0}mm">
    ${rayonsSvg(48, 200, 24, 118, 110)}${confettis(3 + i, 30, 48, 200, 2.2, (x, y) => (y > 18 && y < 62) || y > 118)}
    <div class="badge">${logoSvg({ variante: 'sombre', style: 'width:36mm;display:block;filter:drop-shadow(0 .5mm 1mm rgba(0,0,0,.35))' })}</div>
    <div class="sur anton">RENCONTRE DE CLÔTURE</div>
    <div class="viens" style="font-size:12.5mm;${viensShadow(0.45)};text-align:center;margin-top:2.5mm">VIENS${NB}!</div>
    <div class="cit">«${NB}Que celui qui a soif vienne.${NB}»</div><div class="ref">Apocalypse 22.17</div>
    <div class="date">22 · 12 · 2026</div>
    <div class="q45"><b>45</b><span>JOURS DANS<br>LA PAROLE</span></div>
    <img class="groupe" src="${A('groupe-detoure.webp')}"></div>`;
  const verso = (i) => `<div class="mp dos" style="left:${X0 + (n - 1 - i) * (W + G)}mm;top:${Y0}mm">
    ${logoSvg({ style: 'width:27mm;display:block;margin:0 auto 2.5mm' })}<div class="titre">J’ai lu<br><b>le Nouveau Testament</b><br>en 45 jours</div>
    <div class="livres">${LIVRES.map((l) => `<div>${COCHE}<span>${l}</span></div>`).join('')}</div>
    <div class="nomligne"><span>Prénom</span><i></i></div><div class="nomligne"><span>Équipe</span><i></i></div>
    <div class="periode">8 novembre – 22 décembre 2026</div>
    <div class="url">exercice-de-priere.online</div></div>`;
  const css = `${BASE}@page{size:A4;margin:0}body{width:210mm;height:297mm;position:relative}
  .page{position:relative;width:210mm;height:297mm;break-after:page;overflow:hidden}.t{position:absolute}
  .mp{position:absolute;width:${W}mm;height:${H}mm;border-radius:2mm;overflow:hidden}
  .mp>:not(svg):not(.groupe):not(.periode):not(.url){position:relative}
  .badge{width:max-content;margin:5mm auto 0}
  .nom{font:800 2.5mm/1 Montserrat;letter-spacing:.35mm;text-align:center;margin-top:2mm}
  .sur{font-size:2.7mm;color:#ffd27a;text-align:center;margin-top:4mm}
  .groupe{position:absolute;left:-3mm;bottom:-1mm;width:54mm;filter:drop-shadow(0 1.5mm 2mm rgba(0,0,0,.45))}
  .cit{font:italic 600 3.4mm/1.3 Montserrat;text-align:center;margin:8mm 2mm 0}
  .q45{text-align:center;margin-top:10mm}.q45 b{display:block;font:normal 25mm/1 'Luckiest Guy';color:#ffd27a;text-shadow:0 .5mm 0 #c24a0c,0 1mm 2mm rgba(0,0,0,.4)}.q45 span{display:block;font:3.6mm/1.15 Anton;letter-spacing:.5mm;margin-top:-1mm}.ref{font:800 2.6mm/1 Montserrat;color:#ffd27a;margin-top:1.5mm;text-align:center}
  .date{width:max-content;margin:5mm auto 0;background:#e8601c;border-radius:3mm;padding:1.2mm 3mm;font:800 2.8mm/1 Montserrat;letter-spacing:.3mm}
  .dos{background:#fff;border:.35mm solid #024542;padding:5mm 4mm 0}.dos .logo{display:block;width:27mm;margin:0 auto 2.5mm}
  .dos .titre{font:600 3.1mm/1.25 Montserrat;text-align:center;color:#024542}.dos .titre b{font-weight:900;color:#e8601c}
  .livres{margin:3mm 0 0 1.5mm}.livres div{display:flex;align-items:center;gap:1.6mm;font:600 2.75mm/1 Montserrat;height:4.05mm;color:#17302d}
  .nomligne{margin-top:5mm;display:flex;align-items:flex-end;gap:1.5mm;font:800 2.6mm/1 Montserrat;color:#024542}.nomligne i{flex:1;border-bottom:.3mm solid #024542;height:5mm}
  .periode{position:absolute;left:0;right:0;bottom:8.5mm;text-align:center;font:600 2.4mm/1.2 Montserrat;color:#566a68}
  .url{position:absolute;left:0;right:0;bottom:4mm;text-align:center;font:700 2.3mm/1 Montserrat;color:#077a72}`;
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">${FONTS}<style>${css}</style></head><body>
  <div class="page">${[0, 1, 2, 3].map(recto).join('')}${reperes()}</div>
  <div class="page">${[0, 1, 2, 3].map(verso).join('')}${reperes()}</div></body></html>`;
}

// ------------------------------------------------------------------ 2. Mur des versets : affiche A3 + cartes A4
function murAffiche() {
  const css = `${BASE}@page{size:420mm 297mm;margin:0}body{width:420mm;height:297mm}
  .a{width:420mm;height:297mm;padding:22mm 26mm}.a>:not(svg){position:relative}
  .haut{display:flex}
  .haut b{font:900 9mm/1 Montserrat;letter-spacing:1mm}
  .sur{margin-top:8mm;font-size:11mm;color:#ffd27a}
  h1{font:normal 44mm/1 'Luckiest Guy';letter-spacing:1mm;margin-top:4mm;${viensShadow(1.6)};transform:rotate(-2deg);transform-origin:left}
  .s{font-size:21mm;margin-top:3mm}
  .etapes{display:flex;gap:8mm;margin-top:9mm}.etapes div{background:rgba(1,45,43,.55);border:.6mm solid rgba(255,210,122,.7);border-radius:6mm;padding:6mm 7mm;flex:1;font:700 7.5mm/1.3 Montserrat}
  .etapes div i{display:block;font:normal 12mm/1 'Luckiest Guy';color:#ff8a2a;font-style:normal;margin-bottom:2mm}
  .ref{text-align:right;margin-top:6mm;font:italic 600 7mm/1 Montserrat;color:#ffd98a}`;
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">${FONTS}<style>${css}</style></head><body>
  <div class="a vert">${rayonsSvg(420,297,350,170,330)}${confettis(9, 90, 420, 297, 5, (x, y) => x < 330 && y > 60 && y < 250)}
  <div class="haut">${logoSvg({ variante: 'sombre', style: 'height:36mm;display:block;filter:drop-shadow(0 1mm 2mm rgba(0,0,0,.35))' })}</div>
  <div class="sur anton">45 JOURS DANS LA PAROLE</div>
  <h1>LE MUR DES VERSETS</h1>
  <div class="s script">Le verset qui m’a marqué…</div>
  <div class="etapes"><div><i>1</i>Prenez une carte</div><div><i>2</i>Écrivez le verset qui vous a marqué pendant les 45 jours</div><div><i>3</i>Signez et collez-la sur le mur</div></div>
  <div class="ref">«${NB}Ta parole est une lampe à mes pieds.${NB}» Psaume 119.105</div></div></body></html>`;
}
function murCartes() {
  const cols = ['#e8601c', '#077a72', '#f2a91e', '#7a3ae0'];
  const carte = (i) => `<div class="c" style="--k:${cols[i % 4]}"><div class="h"><span>Le verset qui m’a marqué</span>${logoSvg({ style: 'height:9mm;display:block;margin:-1mm 0' })}</div>
    <div class="l"></div><div class="l"></div><div class="l"></div><div class="l"></div>
    <div class="pied"><div><small>Référence</small><i></i></div><div><small>Prénom</small><i></i></div></div></div>`;
  const css = `${BASE}@page{size:A4;margin:0}body{width:210mm}
  .p{width:210mm;height:297mm;padding:8mm 7mm;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,1fr);gap:5mm;break-after:page}
  .c{border:.6mm dashed #9fbfba;border-radius:4mm;padding:4mm 5mm;display:flex;flex-direction:column;position:relative;background:#fff}
  .c::before{content:"";position:absolute;inset:1.6mm;border:1.4mm solid var(--k);border-radius:3mm;pointer-events:none}
  .h{display:flex;justify-content:space-between;align-items:center;margin:1.5mm 1.5mm 2mm}.h span{font:800 4mm/1 Montserrat;color:#024542}
  .h img{height:9mm;display:block;margin:-1mm 0}
  .l{border-bottom:.3mm solid #cfdad6;height:8.5mm;margin:0 2mm}
  .pied{display:flex;gap:5mm;margin:auto 2mm 1.5mm}.pied div{flex:1;display:flex;align-items:flex-end;gap:1.5mm}.pied small{font:700 2.8mm/1 Montserrat;color:#566a68}.pied i{flex:1;border-bottom:.3mm solid #024542;height:5mm}`;
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">${FONTS}<style>${css}</style></head><body>
  <div class="p">${[0, 1, 2, 3, 4, 5, 6, 7].map(carte).join('')}</div></body></html>`;
}

// ------------------------------------------------------------------ 3. Calendrier 2027 (A4)
const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const VERSETS = [
  ['Cherchez premièrement le royaume et la justice de Dieu', 'Matthieu 6.33'],
  ['Venez à moi, vous tous qui êtes fatigués et chargés', 'Matthieu 11.28'],
  ['Je suis la résurrection et la vie', 'Jean 11.25'],
  ['Demandez, et l’on vous donnera', 'Matthieu 7.7'],
  ['Je puis tout par celui qui me fortifie', 'Philippiens 4.13'],
  ['Là où deux ou trois sont assemblés en mon nom, je suis au milieu d’eux', 'Matthieu 18.20'],
  ['Tout est possible à Dieu', 'Marc 10.27'],
  ['A chaque jour suffit sa peine', 'Matthieu 6.34'],
  ['Ayant les regards sur Jésus', 'Hébreux 12.2'],
  ['Mettez en pratique la parole', 'Jacques 1.22'],
  ['Je suis le cep, vous êtes les sarments', 'Jean 15.5'],
  ['Oui, je viens bientôt. Amen ! Viens, Seigneur Jésus !', 'Apocalypse 22.20'],
];
// jours marqués : f = férié au Cameroun (fixe), c = fête chrétienne, v = anniversaire de « Viens ! »
const MARQUES = { '1-1': 'f', '2-11': 'f', '3-26': 'c', '3-28': 'c', '5-1': 'f', '5-6': 'c', '5-16': 'c', '5-20': 'f', '8-15': 'f', '12-25': 'c', '12-22': 'v' };
function calendrier() {
  const mois = MOIS.map((m, i) => {
    const premier = (new Date(Date.UTC(2027, i, 1)).getUTCDay() + 6) % 7; // lundi = 0
    const n = new Date(Date.UTC(2027, i + 1, 0)).getUTCDate();
    let cases = '<b>L</b><b>M</b><b>M</b><b>J</b><b>V</b><b>S</b><b>D</b>';
    for (let k = 0; k < premier; k++) cases += '<span></span>';
    for (let d = 1; d <= n; d++) {
      const mk = MARQUES[`${i + 1}-${d}`]; const dim = (premier + d - 1) % 7 === 6;
      cases += `<span class="${mk || ''}${dim ? ' dim' : ''}">${d}</span>`;
    }
    const [v, r] = VERSETS[i];
    return `<div class="m"><h3>${m}</h3><div class="g">${cases}</div><p>«${NB}${v.replace(/ ([!?:;])/g, NB + '$1')}${NB}» <em>${r}</em></p></div>`;
  }).join('');
  const css = `${BASE}@page{size:A4;margin:0}body{width:210mm;height:297mm}
  .feuille{width:210mm;height:297mm;display:flex;flex-direction:column}
  .tete{height:50mm;padding:7mm 10mm 0;flex:none}.tete>:not(svg):not(.viens):not(.an){position:relative}
  .tete .badge{width:max-content;margin-top:2mm}
  .tete .viens{position:absolute;left:75mm;top:17mm;font-size:16mm;${viensShadow(0.7)}}
  .tete .an{position:absolute;right:10mm;top:9mm;text-align:right}
  .tete .an b{display:block;font:normal 25mm/1 Anton;color:#ffd27a;letter-spacing:1mm}
  .tete .an span{display:block;font:30px/1 'Great Vibes';font-size:7.5mm;color:#fff;margin-top:-1mm}
  .corps{flex:1;padding:4mm 8mm 0;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,auto);gap:4.5mm 5mm;align-content:space-evenly}
  .m h3{font:900 4mm/1 Montserrat;color:#024542;border-bottom:.5mm solid #e8601c;padding-bottom:1mm;margin-bottom:1mm;text-transform:uppercase;letter-spacing:.3mm}
  .g{display:grid;grid-template-columns:repeat(7,1fr);font:600 3mm/1 Montserrat;text-align:center;row-gap:.6mm}
  .g b{font:800 2.4mm/1.8 Montserrat;color:#566a68}.g span{height:5mm;line-height:5mm;width:5mm;margin:0 auto;border-radius:50%}
  .g .dim{color:#e8601c;font-weight:800}
  .g .f{background:#e2f0ed;color:#024542;font-weight:800}.g .c{background:#024542;color:#fff;font-weight:800}
  .g .v{background:#e8601c;color:#fff;font-weight:900;box-shadow:0 0 0 .5mm #ffd27a}
  .m p{font:italic 500 2.6mm/1.3 Montserrat;color:#17302d;margin-top:1.5mm;min-height:10mm}.m p em{font-style:normal;font-weight:800;color:#077a72}
  .leg{display:flex;gap:5mm;justify-content:center;font:600 2.4mm/1 Montserrat;color:#566a68;padding:2.5mm 0 0}.leg span{display:flex;align-items:center;gap:1.3mm}.leg i{width:3mm;height:3mm;border-radius:50%;display:inline-block}
  .noms{margin:3mm 8mm 7mm;border:.7mm solid #024542;border-radius:4mm;padding:3.5mm 5mm 3mm;position:relative;flex:none}
  .noms .et{position:absolute;top:-3.4mm;left:6mm;background:#e8601c;color:#fff;font:800 3mm/1 Montserrat;letter-spacing:.4mm;padding:1.2mm 3mm;border-radius:3mm}
  .noms .proprio{display:flex;align-items:flex-end;gap:2mm;font:800 3.2mm/1 Montserrat;color:#024542;margin-top:1.5mm}.noms .proprio i{flex:1;border-bottom:.35mm solid #024542;height:6mm}
  .noms .sous{font:600 2.6mm/1.2 Montserrat;color:#566a68;margin:3mm 0 1mm}
  .noms .lignes{display:grid;grid-template-columns:repeat(4,1fr);gap:0 5mm}.noms .lignes i{border-bottom:.3mm dashed #9fbfba;height:6.4mm}`;
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">${FONTS}<style>${css}</style></head><body><div class="feuille">
  <div class="tete vert">${rayonsSvg(210,50,170,30,150)}${confettis(21, 30, 210, 50, 2.2, (x, y) => x < 140)}
    <div class="badge">${logoSvg({ variante: 'sombre', style: 'height:30mm;display:block;filter:drop-shadow(0 .5mm 1mm rgba(0,0,0,.35))' })}</div>
    <div class="viens">VIENS${NB}!</div>
    <div class="an"><b>2027</b><span>Une année avec la Parole</span></div></div>
  <div class="corps">${mois}</div>
  <div class="leg"><span><i style="background:#e2f0ed;border:.2mm solid #077a72"></i>Jour férié au Cameroun</span><span><i style="background:#024542"></i>Vendredi saint, Pâques, Ascension, Pentecôte, Noël</span><span><i style="background:#e8601c"></i>22 décembre : un an de «${NB}Viens${NB}!${NB}»</span></div>
  <div class="noms"><span class="et">ILS ÉTAIENT LÀ · 22 DÉCEMBRE 2026</span>
    <div class="proprio">Ce calendrier appartient à<i></i></div>
    <div class="sous">Faites signer ceux qui ont lu avec vous et ceux qui étaient à la rencontre :</div>
    <div class="lignes">${'<i></i>'.repeat(16)}</div></div>
  </div></body></html>`;
}

// ------------------------------------------------------------------ 3 bis. Calendrier 2027 en marque-page (62 × 210 mm, 3 par A4, recto-verso)
function moisMini(i) {
  const premier = (new Date(Date.UTC(2027, i, 1)).getUTCDay() + 6) % 7; // lundi = 0
  const n = new Date(Date.UTC(2027, i + 1, 0)).getUTCDate();
  let cases = '<b>L</b><b>M</b><b>M</b><b>J</b><b>V</b><b>S</b><b>D</b>';
  for (let k = 0; k < premier; k++) cases += '<span></span>';
  for (let d = 1; d <= n; d++) {
    const mk = MARQUES[`${i + 1}-${d}`]; const dim = (premier + d - 1) % 7 === 6;
    cases += `<span class="${mk || ''}${dim ? ' dim' : ''}">${d}</span>`;
  }
  return `<div class="m"><h3>${MOIS[i]}</h3><div class="g">${cases}</div></div>`;
}
const ABR = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
const versetsMini = (de) => VERSETS.slice(de, de + 6).map(([v, r], k) =>
  `<li><b>${ABR[de + k]}</b><span>«${NB}${v.replace(/ ([!?:;])/g, NB + '$1')}${NB}» <em>${r}</em></span></li>`).join('');
function calendrierMarquePage() {
  const W = 62, H = 210, G = 4, n = 3, X0 = (210 - (n * W + (n - 1) * G)) / 2, Y0 = (297 - H) / 2;
  const reperes = () => {
    let o = ''; const xs = []; for (let i = 0; i < n; i++) xs.push(X0 + i * (W + G), X0 + i * (W + G) + W);
    for (const x of xs) o += `<div class="t" style="left:${x}mm;top:${Y0 - 8}mm;height:5mm;border-left:.2mm solid #888"></div><div class="t" style="left:${x}mm;top:${Y0 + H + 3}mm;height:5mm;border-left:.2mm solid #888"></div>`;
    for (const y of [Y0, Y0 + H]) o += `<div class="t" style="left:${X0 - 8}mm;top:${y}mm;width:5mm;border-top:.2mm solid #888"></div><div class="t" style="left:${X0 + n * W + (n - 1) * G + 3}mm;top:${y}mm;width:5mm;border-top:.2mm solid #888"></div>`;
    return o;
  };
  const trou = '<div class="trou" title="trou pour le ruban"></div>';
  const recto = (i) => `<div class="cm" style="left:${X0 + i * (W + G)}mm;top:${Y0}mm">
    <div class="tete vert">${rayonsSvg(62, 46, 31, 34, 60)}${confettis(40 + i, 16, 62, 46, 2, (x, y) => y > 8)}${trou}
      ${logoSvg({ variante: 'sombre', style: 'width:27mm;display:block;margin:0 auto;position:relative;filter:drop-shadow(0 .4mm .8mm rgba(0,0,0,.35))' })}
      <div class="titre"><span class="viens">VIENS${NB}!</span><b>2027</b></div>
      <div class="sous script">Une année avec la Parole</div></div>
    <div class="corps"><div class="mois">${[0, 1, 2, 3, 4, 5].map(moisMini).join('')}</div>
      <ul class="vv">${versetsMini(0)}</ul>
      <div class="moi"><b>Mon verset pour 2027</b><i></i><i></i></div>
      <div class="leg"><span><i class="f"></i>Férié</span><span><i class="c"></i>Fête chrétienne</span><span><i class="v"></i>1 an de «${NB}Viens${NB}!${NB}»</span></div></div></div>`;
  const verso = (i) => `<div class="cm" style="left:${X0 + (n - 1 - i) * (W + G)}mm;top:${Y0}mm">
    <div class="bande vert">${trou}<span>EXERCICE DE PRIÈRE</span><b>2027</b></div>
    <div class="corps"><div class="mois">${[6, 7, 8, 9, 10, 11].map(moisMini).join('')}</div>
      <ul class="vv">${versetsMini(6)}</ul>
      <div class="noms"><span class="et">ILS ÉTAIENT LÀ · 22.12.2026</span>
        <div class="proprio">Appartient à<i></i></div>
        <div class="lignes">${'<i></i>'.repeat(12)}</div></div>
      <div class="url">exercice-de-priere.online</div></div></div>`;
  const css = `${BASE}@page{size:A4;margin:0}body{width:210mm}
  .page{position:relative;width:210mm;height:297mm;break-after:page;overflow:hidden}.t{position:absolute;width:0;height:0}
  .cm{position:absolute;width:${W}mm;height:${H}mm;border-radius:2.5mm;overflow:hidden;background:#fff;border:.3mm solid #024542;display:flex;flex-direction:column}
  .trou{position:absolute;left:50%;top:4mm;width:4mm;height:4mm;margin-left:-2mm;border-radius:50%;border:.3mm dashed currentColor;opacity:.8}
  .tete{height:46mm;flex:none;padding:10mm 3mm 0;color:#fff}.tete .trou{color:#fff}
  .titre{position:relative;display:flex;justify-content:center;align-items:baseline;gap:2.5mm;margin-top:2.5mm}
  .titre .viens{font-size:9mm;${viensShadow(0.35)};transform:rotate(-3deg)}
  .titre b{font:normal 10mm/1 Anton;color:#ffd27a;letter-spacing:.4mm}
  .sous{position:relative;text-align:center;font-size:4.6mm;margin-top:.5mm}
  .bande{height:15mm;flex:none;display:flex;align-items:flex-end;justify-content:space-between;padding:0 4mm 2.2mm;color:#fff}.bande .trou{color:#fff}
  .bande span{position:relative;font:800 2.5mm/1 Montserrat;letter-spacing:.3mm}.bande b{position:relative;font:normal 6mm/1 Anton;color:#ffd27a;letter-spacing:.3mm}
  .corps{flex:1;padding:3mm 3.5mm 0;display:flex;flex-direction:column}
  .mois{display:grid;grid-template-columns:1fr 1fr;gap:3.2mm 3mm}
  .m h3{font:900 2.9mm/1 Montserrat;color:#024542;border-bottom:.4mm solid #e8601c;padding-bottom:.7mm;margin-bottom:.6mm;text-transform:uppercase;letter-spacing:.2mm}
  .g{display:grid;grid-template-columns:repeat(7,1fr);font:600 2.3mm/1 Montserrat;text-align:center;row-gap:.3mm;letter-spacing:-.05mm}
  .g b{font:800 1.7mm/1.7 Montserrat;color:#566a68}.g span{height:3.45mm;line-height:3.45mm;width:3.45mm;margin:0 auto;border-radius:50%}
  .g .dim{color:#e8601c;font-weight:800}
  .g .f{background:#e2f0ed;color:#024542;font-weight:800}.g .c{background:#024542;color:#fff;font-weight:800}
  .g .v{background:#e8601c;color:#fff;font-weight:900;box-shadow:0 0 0 .35mm #ffd27a}
  .vv{list-style:none;margin-top:3.2mm;border-top:.3mm solid #cfdad6;padding-top:2mm}
  .vv li{display:flex;gap:1.5mm;font:italic 500 2.25mm/1.3 Montserrat;color:#17302d;margin-bottom:1.1mm}
  .vv li b{flex:none;width:7mm;font:normal 800 2mm/1.45 Montserrat;color:#e8601c;text-transform:uppercase}
  .vv em{font-style:normal;font-weight:800;color:#077a72;white-space:nowrap}
  .moi{margin-top:auto}.moi b{display:block;font:800 2.4mm/1 Montserrat;color:#024542}.moi i{display:block;border-bottom:.25mm dashed #9fbfba;height:5.4mm}
  .leg{margin-top:2.6mm;margin-bottom:3mm;display:flex;justify-content:space-between;font:600 1.75mm/1 Montserrat;color:#566a68}
  .leg span{display:flex;align-items:center;gap:.8mm;white-space:nowrap}.leg i{width:2.2mm;height:2.2mm;border-radius:50%}
  .leg .f{background:#e2f0ed;border:.2mm solid #077a72}.leg .c{background:#024542}.leg .v{background:#e8601c}
  .noms{margin-top:auto;border:.45mm solid #024542;border-radius:2.5mm;padding:3.4mm 2.5mm 2mm;position:relative}
  .noms .et{position:absolute;top:-2.3mm;left:2.5mm;background:#e8601c;color:#fff;font:800 2.1mm/1 Montserrat;letter-spacing:.2mm;padding:.8mm 2mm;border-radius:2mm}
  .proprio{display:flex;align-items:flex-end;gap:1.5mm;font:800 2.4mm/1 Montserrat;color:#024542}.proprio i{flex:1;border-bottom:.3mm solid #024542;height:5mm}
  .lignes{display:grid;grid-template-columns:1fr 1fr;gap:0 3mm;margin-top:1mm}.lignes i{border-bottom:.25mm dashed #9fbfba;height:5.6mm}
  .url{text-align:center;font:700 2mm/1 Montserrat;color:#077a72;padding:2.2mm 0 2.6mm}`;
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">${FONTS}<style>${css}</style></head><body>
  <div class="page">${[0, 1, 2].map(recto).join('')}${reperes()}</div>
  <div class="page">${[0, 1, 2].map(verso).join('')}${reperes()}</div></body></html>`;
}

// ------------------------------------------------------------------ 4. Cadre photo 70 × 100 cm, avec une ouverture au centre
// ouverture : 48 × 53 cm, à 11 cm des bords latéraux et 25 cm du haut
const CADRE = { w: 700, h: 1000, x: 140, y: 140, ow: 420, oh: 720, r: 36 }; // bande de 14 cm tout autour, ouverture 42 × 72 cm
function cadre({ mode }) { // mode : 'impression' (trait de coupe), 'apercu' (photo dans l'ouverture), 'transparent' (PNG numérique)
  const { w, h, x, y, ow, oh, r } = CADRE;
  const k0 = mode === 'impression' ? 96 / 25.4 : mode === 'transparent' ? 2 : 1;
  const trou = ((w, h, x, y, ow, oh, r) => `M0 0H${w}V${h}H0Z M${x + r} ${y}H${x + ow - r}A${r} ${r} 0 0 1 ${x + ow} ${y + r}V${y + oh - r}A${r} ${r} 0 0 1 ${x + ow - r} ${y + oh}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + oh - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`)(...[w, h, x, y, ow, oh, r].map((v) => +(v * k0).toFixed(2)));
  const unit = mode === 'impression' ? 'mm' : 'px';
  const s = mode === 'transparent' ? 2 : 1; // 1400 × 2000 px pour la version numérique
  const u = (v) => `${v * s}${unit}`;
  // Les 27 livres lus, cochés, font le tour de l'ouverture : chemin A (gauche en montant, haut, droite en descendant), chemin B (bas).
  const G = 17, R = r + G; // distance entre le bord de l'ouverture et la ligne de base du texte
  const pathA = `M${x - G} ${y + oh}V${y + r}A${R} ${R} 0 0 1 ${x + r} ${y - G}H${x + ow - r}A${R} ${R} 0 0 1 ${x + ow + G} ${y + r}V${y + oh}`;
  const lenA = 2 * (oh - r) + (ow - 2 * r) + Math.PI * R;
  const yB = y + oh + G + 8, pathB = `M${x + 4} ${yB}H${x + ow - 4}`, lenB = ow - 8;
  const items = LIVRES.map((l) => `<tspan class="ck">✓</tspan>${NB}${l.replace(/ /g, NB)}`);
  const poids = LIVRES.map((l) => l.length + 4), tot = poids.reduce((a, b) => a + b, 0);
  let cum = 0, cut = 0; for (; cut < LIVRES.length; cut++) { if ((cum + poids[cut]) / tot > lenA / (lenA + lenB)) break; cum += poids[cut]; }
  const sep = `<tspan class="sep">${NB}${NB}•${NB}${NB}</tspan>`;
  const anneau = `<svg class="anneau" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><path id="pa" d="${pathA}"/><path id="pb" d="${pathB}"/></defs>
    <text class="livres"><textPath href="#pa" data-l="${lenA.toFixed(1)}">${items.slice(0, cut).join(sep)}</textPath></text>
    <text class="livres"><textPath href="#pb" data-l="${lenB.toFixed(1)}">${items.slice(cut).join(sep)}</textPath></text></svg>`;
  const ajuste = `<script>document.fonts.ready.then(()=>{const tp=[...document.querySelectorAll('textPath')];const t=tp.map(e=>e.parentNode);
    let f=12;t.forEach(e=>e.style.fontSize=f+'px');
    const ratio=Math.min(...tp.map(e=>(+e.dataset.l)/e.parentNode.getComputedTextLength()));f=Math.min(13,f*ratio*0.985);
    t.forEach(e=>e.style.fontSize=f+'px');tp.forEach(e=>{e.setAttribute('textLength',e.dataset.l);e.setAttribute('lengthAdjust','spacing')});document.body.dataset.taille=f.toFixed(2)});</script>`;
  const css = `${BASE}@page{size:${u(w)} ${u(h)};margin:0}html,body{width:${u(w)};height:${u(h)};background:${mode === 'transparent' ? 'transparent' : '#fff'}}
  .z{position:absolute;inset:0}
  .fond{clip-path:path(evenodd,'${trou}')}
  .photo{position:absolute;left:${u(x)};top:${u(y)};width:${u(ow)};height:${u(oh)};border-radius:${u(r)};overflow:hidden;background:#d2e8e5}
  .photo img{width:100%;height:100%;object-fit:cover;object-position:50% 25%}
  .bord{position:absolute;left:${u(x - 6)};top:${u(y - 6)};width:${u(ow + 12)};height:${u(oh + 12)};border:${u(6)} solid #ffd27a;border-radius:${u(r + 6)}}
  .coupe{position:absolute;left:${u(x)};top:${u(y)};width:${u(ow)};height:${u(oh)};border:${u(1.2)} dashed #ff00a0;border-radius:${u(r)}}
  .coupe span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:800 ${u(16)}/1.3 Montserrat;color:#ff00a0;text-align:center;white-space:nowrap}
  .anneau{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
  .livres{font-family:Montserrat;font-weight:800;fill:#fff;letter-spacing:.02em}.livres .ck{fill:#ffd27a;font-family:'DejaVu Sans',sans-serif;font-weight:700}.livres .sep{fill:#7fe0d0}
  .haut{position:absolute;left:0;right:0;top:${u(10)};text-align:center}
  .haut .badge{display:inline-block}
  .haut .viens{font-size:${u(66)};${viensShadow(3 * s * (mode === 'impression' ? 3.78 : 1))};margin-top:${u(2)};display:inline-block}
  .ruban{position:absolute;right:${u(14)};top:${u(26)};transform:rotate(8deg);background:#ffd27a;color:#024542;font:${u(15)}/1 Anton;letter-spacing:${u(2)};padding:${u(7)} ${u(12)} ${u(8)};border-radius:${u(6)};border:${u(2.5)} solid #fff;box-shadow:0 ${u(4)} ${u(10)} rgba(0,0,0,.35);white-space:nowrap}
  .bas{position:absolute;left:0;right:0;top:${u(y + oh + 40)};text-align:center;color:#fff}
  .bas .l1{font:${u(33)}/1 Anton;letter-spacing:${u(3)}}
  .bas .l3{display:inline-flex;gap:${u(12)};margin-top:${u(11)};align-items:center}
  .bas .l3 span{background:#e8601c;border-radius:${u(30)};padding:${u(7)} ${u(16)};font:800 ${u(17)}/1 Montserrat;letter-spacing:${u(1)}}
  .bas .l3 em{font:italic 600 ${u(14)}/1 Montserrat;color:#d6ecea}
  .st{position:absolute;transform-origin:center;font:800 ${u(18)}/1 Montserrat;padding:${u(8)} ${u(14)};border-radius:${u(30)};border:${u(3)} solid #fff;box-shadow:0 ${u(5)} ${u(10)} rgba(0,0,0,.35);white-space:nowrap}`;
  const st = (txt, cote, top, fond, coul, bord, rot) => `<div class="st" style="${cote}:${u(52)};top:${u(top)};background:${fond};color:${coul};border-color:${bord};transform:translate(${cote === 'left' ? '-50%' : '50%'},-50%) rotate(${rot}deg)">${txt}</div>`;
  const stickers = st('Louange', 'left', 330, '#ff7a1a', '#fff', '#fff', -86) + st('Témoignages', 'left', 640, '#ffd27a', '#024542', '#fff', -94)
    + st('Prière', 'right', 380, '#fff', '#024542', '#ff7a1a', 86) + st('Casse-croûte', 'right', 680, '#7a3ae0', '#fff', '#fff', 94);
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">${FONTS}<style>${css}</style></head><body>
  ${mode === 'apercu' ? `<div class="photo"><img src="${A('groupe-detoure.webp')}"></div>` : ''}
  <div class="z fond vert">${rayonsSvg(w, h, 350, 500, 720)}${confettis(5, 150, w, h, 10, (px, py) => px > x - 40 && px < x + ow + 40 && py > y - 40 && py < y + oh + 40)}
    <div class="haut"><div class="badge">${logoSvg({ variante: 'sombre', style: `height:${u(30)};display:block;filter:drop-shadow(0 ${u(2)} ${u(4)} rgba(0,0,0,.35))` })}</div><br><div class="viens">VIENS${NB}!</div></div>
    ${anneau}
    <div class="bas"><div class="l1">45 JOURS DANS LA PAROLE</div>
      <div class="l3"><span>22 · 12 · 2026</span><em>Bois de Sainte Anastasie, Yaoundé</em></div></div>
    ${stickers}</div>
  <div class="bord"></div>
  <div class="ruban">RENCONTRE DE CLÔTURE</div>
  ${mode === 'impression' ? `<div class="coupe"><span>ZONE À DÉCOUPER<br>42 × 72 cm</span></div>` : ''}
  ${ajuste}
  </body></html>`;
}

(async () => {
  const b = await chromium.launch();
  const write = (name, html) => { fs.writeFileSync(OUT + name + '.html', html); return 'file://' + OUT + name + '.html'; };
  const job = async (name, html, opts) => {
    const p = await b.newPage(opts.viewport ? { viewport: opts.viewport, deviceScaleFactor: opts.scale || 1 } : {});
    await p.goto(write(name, html), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    if (opts.pdf) await p.pdf({ path: OUT + name + '.pdf', preferCSSPageSize: true, printBackground: true });
    if (opts.png) await p.screenshot({ path: OUT + name + '.png', omitBackground: !!opts.transparent, fullPage: true });
    await p.close(); console.log('ok', name);
  };
  const only = process.argv[2];
  const jobs = {
    'marque-pages': () => job('marque-pages', marquePages(), { pdf: true }),
    'mur-affiche': () => job('mur-des-versets-affiche-A3', murAffiche(), { pdf: true }),
    'mur-cartes': () => job('mur-des-versets-cartes-A4', murCartes(), { pdf: true }),
    'calendrier': () => job('calendrier-2027-marque-page', calendrierMarquePage(), { pdf: true }),
    'cadre': () => job('cadre-photo-70x100-impression', cadre({ mode: 'impression' }), { pdf: true }),
    'cadre-apercu': () => job('cadre-photo-apercu', cadre({ mode: 'apercu' }), { png: true, viewport: { width: 700, height: 1000 }, scale: 2 }),
    'cadre-numerique': () => job('cadre-photo-numerique', cadre({ mode: 'transparent' }), { png: true, transparent: true, viewport: { width: 1400, height: 2000 } }),
  };
  for (const [k, f] of Object.entries(jobs)) if (!only || only.split(',').includes(k)) await f();
  await b.close();
})();
