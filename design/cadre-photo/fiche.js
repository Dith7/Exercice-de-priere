// Fiche de fabrication du cadre photo « Viens ! » (70 × 100 cm) : 2 pages A4.
// NODE_PATH=$(npm root -g) node fiche.js  →  out/cadre-photo-fiche-fabrication.pdf
const fs = require('fs');
const { chromium } = require('playwright');
const D = __dirname + '/';
const OUT = D + 'out/';
fs.mkdirSync(OUT, { recursive: true });
const NB = '\u00A0';
const img = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(D + f).toString('base64');

// Schéma coté, face avant (unités : cm, échelle 1 cm = 2,6 px du viewBox)
const k = 2.6, ox = 60, oy = 30;
const X = (cm) => ox + cm * k, Y = (cm) => oy + cm * k;
const cote = (x1, y1, x2, y2, txt, dx = 0, dy = 0) => {
  const h = y1 === y2;
  return `<g class="cote"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-start="url(#f)" marker-end="url(#f)"/>
  <text x="${(x1 + x2) / 2 + dx}" y="${(y1 + y2) / 2 + dy}" ${h ? '' : `transform="rotate(-90 ${(x1 + x2) / 2 + dx} ${(y1 + y2) / 2 + dy})"`}>${txt}</text></g>`;
};
const face = `<svg viewBox="0 0 300 320" class="schema">
  <defs><marker id="f" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 4 4 0 7" fill="none" stroke="#e8601c" stroke-width="1.2"/></marker></defs>
  <rect x="${X(0)}" y="${Y(0)}" width="${70 * k}" height="${100 * k}" rx="2" fill="#03615d"/>
  <rect x="${X(14)}" y="${Y(14)}" width="${42 * k}" height="${72 * k}" rx="${3.6 * k}" fill="#fff" stroke="#ff00a0" stroke-width="1.2" stroke-dasharray="4 3"/>
  <text x="${X(35)}" y="${Y(7.5)}" class="t-blanc">VIENS !</text>
  <text x="${X(35)}" y="${Y(48)}" class="t-rose">ouverture</text><text x="${X(35)}" y="${Y(48) + 11}" class="t-rose">à découper</text>
  <text x="${X(35)}" y="${Y(93)}" class="t-blanc petit">45 JOURS DANS LA PAROLE</text>
  ${cote(X(0), Y(100) + 14, X(70), Y(100) + 14, '70 cm', 0, 12)}
  ${cote(X(0) - 16, Y(0), X(0) - 16, Y(100), '100 cm', -6, 0)}
  ${cote(X(14), Y(14) + 8, X(56), Y(14) + 8, '42 cm', 0, 8)}
  ${cote(X(56) - 8, Y(14), X(56) - 8, Y(86), '72 cm', -8, 0)}
  ${cote(X(0), Y(60), X(14), Y(60), '14', 0, -4)}
  ${cote(X(56), Y(60), X(70), Y(60), '14', 0, -4)}
  ${cote(X(7), Y(0), X(7), Y(14), '14', 7, 0)}
  ${cote(X(7), Y(86), X(7), Y(100), '14', 7, 0)}
</svg>`;

// Schéma du dos : deux lattes qui dépassent en bas pour la prise
const dos = `<svg viewBox="0 0 300 358" class="schema dos">
  <defs><marker id="g" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 4 4 0 7" fill="none" stroke="#e8601c" stroke-width="1.2"/></marker></defs>
  <rect x="${X(0)}" y="${Y(0)}" width="${70 * k}" height="${100 * k}" rx="2" fill="#eef4f2" stroke="#9fbfba"/>
  <rect x="${X(14)}" y="${Y(14)}" width="${42 * k}" height="${72 * k}" rx="${3.6 * k}" fill="#fff" stroke="#9fbfba" stroke-dasharray="3 3"/>
  <rect x="${X(3)}" y="${Y(8)}" width="${2.5 * k}" height="${107 * k}" rx="1" fill="#c8945a" stroke="#8a5d2e"/>
  <rect x="${X(64.5)}" y="${Y(8)}" width="${2.5 * k}" height="${107 * k}" rx="1" fill="#c8945a" stroke="#8a5d2e"/>
  ${[12, 40, 68, 96].map((c) => `<circle cx="${X(4.25)}" cy="${Y(c)}" r="2" fill="#566a68"/><circle cx="${X(65.75)}" cy="${Y(c)}" r="2" fill="#566a68"/>`).join('')}
  <line x1="${X(-4)}" y1="${Y(100)}" x2="${X(74)}" y2="${Y(100)}" stroke="#17302d" stroke-dasharray="2 3"/>
  <text x="${X(35)}" y="${Y(50)}" class="t-gris">vu de dos</text>
  <text x="${X(35)}" y="${Y(119.5)}" class="t-gris petit">les lattes dépassent de 15 cm sous le cadre :</text><text x="${X(35)}" y="${Y(119.5) + 9}" class="t-gris petit">on les tient comme des poignées</text>
</svg>`;

const CSS = `*{box-sizing:border-box;margin:0;padding:0}@page{size:A4;margin:0}
body{font-family:Montserrat,sans-serif;color:#17302d;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;padding:13mm 14mm 12mm;position:relative;break-after:page;display:flex;flex-direction:column}
.bandeau{background:linear-gradient(120deg,#024542,#03615d 60%,#077a72);color:#fff;border-radius:4mm;padding:6mm 7mm;display:flex;justify-content:space-between;align-items:flex-end}
.bandeau h1{font:normal 9mm/1 Anton;letter-spacing:.3mm}.bandeau h1 em{font-style:normal;color:#ffd27a}
.bandeau p{font:600 3.1mm/1.4 Montserrat;color:#d6ecea;margin-top:1.6mm}
.bandeau .pour{font:800 2.8mm/1 Montserrat;background:#e8601c;padding:2mm 3.2mm;border-radius:10mm;white-space:nowrap}
h2{font:800 4.2mm/1.2 Montserrat;color:#024542;margin:5mm 0 2.4mm;display:flex;align-items:center;gap:2.4mm}
h2 i{font:normal 800 3mm/6mm Montserrat;width:6mm;height:6mm;border-radius:50%;background:#e8601c;color:#fff;text-align:center;flex:none}
.cols{display:flex;gap:7mm}
.schema{width:78mm;flex:none}.schema.dos{width:60mm}
.schema text{font:700 8px Montserrat;fill:#e8601c;text-anchor:middle;dominant-baseline:middle}
.schema .cote line{stroke:#e8601c;stroke-width:.9}
.schema .t-blanc{fill:#fff;font:400 15px Anton;letter-spacing:.5px}.schema .t-blanc.petit{font-size:8px}
.schema .t-rose{fill:#ff00a0;font-size:8.5px}.schema .t-gris{fill:#566a68;font-size:9px}.schema .t-gris.petit{font-size:7px}
table{border-collapse:collapse;width:100%;font:500 3.2mm/1.4 Montserrat}
td{padding:2mm 2.4mm;border-bottom:.3mm solid #dfe9e6;vertical-align:top}
td:first-child{font-weight:800;color:#024542;width:30mm}
td b{color:#e8601c}
.encart{background:#fff6e0;border:.4mm solid #f2a91e;border-radius:3mm;padding:3.4mm 4mm;font:500 3.1mm/1.45 Montserrat;margin-top:4mm}
.encart b{color:#024542}
ol.etapes{list-style:none;display:flex;flex-direction:column;gap:2.6mm;font:500 3.2mm/1.45 Montserrat}
ol.etapes li{display:flex;gap:2.6mm}ol.etapes li>i{font:normal 800 2.6mm/5mm Montserrat;width:5mm;height:5mm;border-radius:50%;background:#03615d;color:#fff;text-align:center;flex:none;margin-top:.2mm}
ol.etapes b{color:#024542}
.photo{width:100%;height:84mm;object-fit:cover;object-position:50% 30%;border-radius:3mm;display:block}
.legende{font:italic 500 2.7mm/1.3 Montserrat;color:#566a68;margin-top:1.4mm}
.conseils{display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin-top:1mm}
.conseils div{background:#f0f7f5;border-radius:3mm;padding:3mm 3.4mm;font:500 3mm/1.45 Montserrat}
.conseils b{display:block;color:#024542;font-weight:800;margin-bottom:.8mm}
.pied{margin-top:auto;display:flex;justify-content:space-between;font:600 2.6mm/1 Montserrat;color:#566a68;border-top:.3mm solid #dfe9e6;padding-top:2.6mm}`;

const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Montserrat:ital,wght@0,500;0,600;0,700;0,800;1,500&display=block">
<style>${CSS}</style></head><body>
<div class="page">
  <div class="bandeau"><div><h1>CADRE PHOTO <em>«${NB}VIENS${NB}!${NB}»</em></h1><p>Fiche de fabrication · rencontre de clôture du 22${NB}décembre${NB}2026</p></div><span class="pour">À remettre à l’imprimeur</span></div>

  <h2><i>1</i>Dimensions</h2>
  <div class="cols">
    ${face}
    <div>
      <table>
        <tr><td>Format</td><td><b>70 × 100 cm</b>, vertical, impression recto seul.</td></tr>
        <tr><td>Ouverture</td><td><b>42 × 72 cm</b>, coins arrondis (rayon 3,6 cm), avec une bande de <b>14 cm</b> tout autour (en haut, en bas et sur les côtés).</td></tr>
        <tr><td>Fichier</td><td><b>cadre-photo-70x100-impression.pdf</b> (vectoriel, à l’échelle 1:1). Le contour rose en pointillé marque la découpe : il part avec la chute.</td></tr>
        <tr><td>Matériau</td><td><b>Akilux 5 mm</b> (carton alvéolaire plastique) : léger, facile à tenir longtemps. Le <b>forex 5 mm</b> est plus rigide et plus net, mais plus lourd et plus cher.</td></tr>
        <tr><td>Finition</td><td><b>Pelliculage mat</b> si possible : pas de reflets du soleil ni du flash sur les photos.</td></tr>
        <tr><td>Décor</td><td>Les <b>27 livres du Nouveau Testament</b>, cochés, font le tour de l’ouverture : de Matthieu (en bas à gauche) à Apocalypse (en bas à droite).</td></tr>
        <tr><td>Quantité</td><td>1 exemplaire.</td></tr>
      </table>
    </div>
  </div>

  <h2><i>2</i>Découpe de l’ouverture</h2>
  <ol class="etapes">
    <li><i>a</i><span><b>Idéal : demander la découpe à l’imprimeur</b> (table de découpe ou fraiseuse), au tracé du fichier. Bords nets, coins bien ronds.</span></li>
    <li><i>b</i><span><b>Sinon, à la main</b> : cutter à lame neuve, règle métallique, plusieurs passages légers plutôt qu’un seul fort. Pour les coins, suivre le trait à main levée en tournant la plaque, pas le cutter.</span></li>
  </ol>

  <div class="encart"><b>À demander au devis :</b> prix, délai (le cadre doit être prêt au plus tard le <b>lundi 21 décembre</b>), découpe de l’ouverture comprise ou non, pelliculage mat. Commande conseillée : <b>samedi 19 décembre</b>.</div>

  <div class="pied"><span>Exercice de Prière · Rencontre «${NB}Viens${NB}!${NB}» · Bois de Sainte Anastasie, Yaoundé</span><span>1 / 2</span></div>
</div>

<div class="page">
  <div class="bandeau"><div><h1>MONTAGE <em>ET JOUR J</em></h1><p>Pour l’équipe : rendre le cadre facile à tenir, puis réussir les photos</p></div><span class="pour">Pour l’équipe</span></div>

  <h2><i>3</i>Ajouter deux poignées au dos</h2>
  <div class="cols">
    ${dos}
    <ol class="etapes">
      <li><i>1</i><span><b>Matériel</b> : 2 lattes de bois de 2,5 × 2,5 cm et <b>107 cm</b> de long, colle forte (néoprène ou pistolet à colle), 8 petites vis à tête large ou attaches.</span></li>
      <li><i>2</i><span>Poser le cadre <b>face contre une surface propre</b> (un drap), pour ne pas rayer l’impression.</span></li>
      <li><i>3</i><span>Coller une latte le long de chaque côté, à 3 cm du bord, <b>à partir de 8 cm du haut</b> : elle dépasse de <b>15 cm en bas</b>.</span></li>
      <li><i>4</i><span>Renforcer avec 4 vis par latte (ou des attaches passées dans l’akilux). Laisser sécher le temps indiqué sur la colle.</span></li>
      <li><i>5</i><span>On tient le cadre par les deux bouts qui dépassent, ou on le pose au sol, calé contre un tabouret.</span></li>
    </ol>
  </div>

  <h2><i>4</i>Ce que ça donne</h2>
  <img class="photo" src="${img('montage-petit.jpg')}">
  <p class="legende">Photomontage d’aperçu : le cadre tenu devant deux participants. Le décor est indicatif.</p>

  <h2><i>5</i>Le jour J</h2>
  <div class="conseils">
    <div><b>Où le placer</b>Près de l’accueil, devant les arbres plutôt que devant le parking. Un bénévole en est responsable.</div>
    <div><b>La lumière</b>Le soleil dans le dos du photographe, jamais derrière les personnes : sinon les visages sont sombres.</div>
    <div><b>Combien de personnes</b>Une à trois têtes dans l’ouverture. Les autres se mettent autour du cadre, comme sur l’aperçu.</div>
    <div><b>Après la rencontre</b>La version numérique (cadre-photo-numerique.png) permet d’encadrer d’autres photos pour WhatsApp et les réseaux.</div>
  </div>

  <div class="pied"><span>Exercice de Prière · Rencontre «${NB}Viens${NB}!${NB}» · 22 décembre 2026 dès 15${NB}h</span><span>2 / 2</span></div>
</div>
</body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  fs.writeFileSync(OUT + 'fiche.html', html);
  await p.goto('file://' + OUT + 'fiche.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const deb = await p.evaluate(() => [...document.querySelectorAll('.page')].map((pg, i) => pg.scrollHeight > pg.clientHeight + 1 ? `page ${i + 1} déborde de ${pg.scrollHeight - pg.clientHeight}px` : `page ${i + 1} ok`));
  console.log(deb.join(' ; '));
  await p.pdf({ path: OUT + 'cadre-photo-fiche-fabrication.pdf', preferCSSPageSize: true, printBackground: true });
  await b.close();
})();
