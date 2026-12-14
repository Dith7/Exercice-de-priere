// Jour 40 (variante) — « Déchargez-vous sur lui » (1 Pierre 5.6-10), racontée par un berger d'Asie Mineure

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const OR = "#e0b84e", OR_C = "#f6d77a";
const LB = (ctx, i) => ctx.t - ctx.ligneDebut(i);
const eclaire = (id, contenu) => `<g filter="url(#${id})">${contenu}</g>`;

function etiquette(x, y, texte, a, o = {}) {
  if (a <= 0) return "";
  const l = texte.length * (o.taille || 22) * 0.54 + 36;
  x = clamp(x, l / 2 + 14, 706 - l / 2);
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x.toFixed(1)} ${(y + (1 - a) * 12).toFixed(1)})">
    ${o.vers ? `<path d="M0 0L${o.vers[0]} ${o.vers[1]}" stroke="${o.trait || "#fff6df"}" stroke-width="3" stroke-dasharray="6 6"/><circle cx="${o.vers[0]}" cy="${o.vers[1]}" r="6" fill="${o.trait || "#fff6df"}"/>` : ""}
    <rect x="${-l / 2}" y="-24" width="${l}" height="44" rx="22" fill="${o.fond || "#fffaf0"}" opacity=".96"/>
    <text x="0" y="6" text-anchor="middle" ${SANS} font-weight="700" font-size="${o.taille || 22}" fill="${o.couleur || "#024542"}">${texte}</text></g>`;
}
function flamme(x, y, s, t, g = 0) {
  const f = 1 + Math.sin(t * 13 + g) * 0.08 + Math.sin(t * 7.7 + g * 2) * 0.06;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * f).toFixed(3)} ${(s * f * (1 + Math.sin(t * 17 + g) * 0.07)).toFixed(3)})">
    <path d="M0 0q-11 -12 0 -34q11 22 0 34z" fill="#ff8a1e"/><path d="M0 -1q-8 -9 0 -26q8 17 0 26z" fill="#ffb02e"/><path d="M0 -2q-5 -7 0 -16q5 9 0 16z" fill="#fff2b0"/></g>`;
}

// ---------------------------------------------------------------- La brebis
/** Brebis. (x, y) = sabots ; sens 1 = tête à droite.
 *  o = { couche, dort, tete (degrés, négatif = lève la tête), pas (phase de marche), tremble, laine } */
function brebis(x, y, s, sens, o = {}) {
  const laine = o.laine || "#f1ebdf", ombre = "#d4c9b4", peau = "#2e2826";
  const tr = o.tremble ? Math.sin(o.tremble * 40) * 2 : 0;
  const c = o.couche;
  const by = c ? -34 : -70, ry = c ? 30 : 34;
  const jambes = c ? `<ellipse cx="-30" cy="-4" rx="12" ry="5" fill="${peau}"/><ellipse cx="34" cy="-4" rx="12" ry="5" fill="${peau}"/>`
    : [-36, -22, 24, 38].map((jx, i) => { const p = o.pas !== undefined ? Math.sin(o.pas + (i % 2 ? Math.PI : 0)) * 10 : 0;
      return `<path d="M${jx} -44L${jx + p} 0" stroke="${peau}" stroke-width="9" stroke-linecap="round"/>`; }).join("");
  const bosses = [-48, -30, -12, 6, 24, 42].map((bx, i) => `<circle cx="${bx}" cy="${by - ry + 10 + (i % 2) * 4}" r="${16 + (i % 3) * 2}" fill="${laine}"/>`).join("") +
    [-44, -16, 14, 40].map((bx) => `<circle cx="${bx}" cy="${by + ry - 12}" r="15" fill="${ombre}"/>`).join("");
  const hx = c ? 62 : 62, hy = c ? -58 : -94;
  const rot = (o.tete || 0) + (o.dort ? 16 : 0);
  const oeil = o.dort ? `<path d="M3 -6q5 4 10 0" stroke="#f1ebdf" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    : `<circle cx="8" cy="-6" r="4.2" fill="#fbf6ea"/><circle cx="${o.tete && o.tete < 0 ? 9.5 : 9}" cy="${o.tete && o.tete < 0 ? -7.2 : -5.6}" r="2.2" fill="#14100e"/>`;
  return `<g transform="translate(${(x + tr * s).toFixed(1)} ${y.toFixed(1)}) scale(${(s * sens).toFixed(3)} ${s.toFixed(3)})">
    <ellipse cx="0" cy="0" rx="${c ? 70 : 56}" ry="8" fill="#000" opacity=".2"/>
    ${jambes}
    <circle cx="-64" cy="${by - 6}" r="10" fill="${laine}"/>
    <ellipse cx="0" cy="${by}" rx="64" ry="${ry}" fill="${laine}"/>${bosses}
    <ellipse cx="-6" cy="${by - 4}" rx="44" ry="${ry - 12}" fill="#fffaf0" opacity=".45"/>
    <g transform="translate(${hx} ${hy}) rotate(${rot}) scale(1.35)">
      <ellipse cx="-6" cy="-14" rx="12" ry="5" fill="${peau}" transform="rotate(-30 -6 -14)"/>
      <ellipse cx="8" cy="2" rx="14" ry="20" fill="${peau}" transform="rotate(-24 8 2)"/>
      <circle cx="0" cy="-16" r="11" fill="${laine}"/>
      ${oeil}
      <circle cx="18" cy="16" r="2" fill="#5a4a48"/>
    </g>
  </g>`;
}

// ---------------------------------------------------------------- Le lion
/** Lion. (x, y) = pattes ; sens 1 = tête à droite. o = { pas, tapi, rugit } */
function lion(x, y, s, sens, o = {}) {
  const ta = o.tapi ? 22 : 0, fauve = "#b88a42", clair = "#d6aa5e", criniere = "#6e3e16";
  const pattes = [-62, -38, 46, 70].map((px, i) => { const p = o.pas !== undefined ? Math.sin(o.pas + (i % 2 ? Math.PI : 0)) * 12 : 0;
    return `<path d="M${px} ${-60 + ta}L${px + p} 0" stroke="${i < 2 ? "#a07432" : fauve}" stroke-width="20" stroke-linecap="round"/>`; }).join("");
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * sens).toFixed(3)} ${s.toFixed(3)})">
    <ellipse cx="0" cy="0" rx="110" ry="10" fill="#000" opacity=".25"/>
    <path d="M-96 ${-96 + ta}q-50 10 -54 60q-2 14 -12 18" stroke="${fauve}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <ellipse cx="-160" cy="${-16 + ta}" rx="10" ry="14" fill="${criniere}"/>
    ${pattes}
    <ellipse cx="-6" cy="${-96 + ta}" rx="100" ry="44" fill="${fauve}"/>
    <ellipse cx="-10" cy="${-76 + ta}" rx="80" ry="22" fill="${clair}" opacity=".6"/>
    <g transform="translate(92 ${-122 + ta * 1.3})">
      ${Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return `<circle cx="${(Math.cos(a) * 44).toFixed(1)}" cy="${(Math.sin(a) * 46).toFixed(1)}" r="20" fill="${criniere}"/>`; }).join("")}
      <circle r="48" fill="${criniere}"/>
      <circle cx="-14" cy="-40" r="9" fill="${fauve}"/>
      <ellipse cx="14" cy="6" rx="32" ry="34" fill="${clair}"/>
      <path d="M28 4q14 4 18 16q-6 8 -20 6z" fill="${clair}"/>
      <path d="M40 12l8 2l-4 8z" fill="#3a2010"/>
      ${o.rugit ? `<path d="M22 26q14 -2 22 6q-6 18 -24 12z" fill="#4a1a10"/><path d="M26 28l4 6M36 28l-2 6" stroke="#fff" stroke-width="2"/>` : `<path d="M26 30q8 4 16 0" stroke="#3a2010" stroke-width="3" fill="none"/>`}
      <ellipse cx="22" cy="-8" rx="6" ry="4" fill="#ffd84a"/><circle cx="24" cy="-8" r="2.4" fill="#1a1008"/>
    </g>
  </g>`;
}
/** Les yeux qui brillent dans la nuit, à superposer après l'éclairage. */
function yeuxLion(x, y, s, sens, a, t) {
  if (a <= 0) return "";
  const ex = x + sens * (92 + 22) * s, ey = y - (122 + 8) * s;
  const c = 0.6 + 0.4 * Math.sin(t * 3);
  return `<g opacity="${(a * c).toFixed(3)}"><circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${(14 * s).toFixed(1)}" fill="#ffd84a" opacity=".35"/><ellipse cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" rx="${(6 * s).toFixed(1)}" ry="${(4 * s).toFixed(1)}" fill="#ffe46a"/></g>`;
}

// ---------------------------------------------------------------- L'enclos, le feu, les buissons
const ENC = { cx: 400, cy: 820, rx: 262, ry: 96 };
const NUIT = [0.74, 0.8, 1.0];
/** Une moitié de muret de pierres sèches (arriere : la moitié du fond). Deux ouvertures : la porte (gauche) et une brèche (droite). */
function muret(arriere, nuit = 1) {
  const pierres = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 50; i++) {
    const a = (i + r * 0.5) / 50 * Math.PI * 2;
    const sy = Math.sin(a);
    if ((sy < 0) !== arriere) continue;
    const am = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if ((am > 0.2 && am < 0.52) || (am > 2.62 && am < 2.98)) continue;   // brèche à droite, porte à gauche
    const x = ENC.cx + Math.cos(a) * ENC.rx, y = ENC.cy + sy * ENC.ry - r * 20;
    const c = ["#8a8478", "#9a9488", "#7a7468", "#a8a294"][Math.floor(hasard(i * 3 + r) * 4)];
    pierres.push([y, `<rect x="${(x - 20).toFixed(1)}" y="${(y - 22).toFixed(1)}" width="40" height="24" rx="8" fill="${teinte(c, teinte(c, "#2a3050", 0.55), nuit)}" stroke="${teinte("#5a564e", "#1a1e30", nuit)}" stroke-width="2"/>`]);
  }
  return pierres.sort((a, b) => a[0] - b[0]).map((p) => p[1]).join("");
}
function feu(p, x, y, t, s = 1, force = 1) {
  return `${halo(p, x, y - 30 * s, 260 * s, "#ff9a3a", 0.5 * force)}
    <g transform="translate(${x} ${y}) scale(${s})"><path d="M-36 0l64 -14M-30 -14l64 12" stroke="#4a2c18" stroke-width="12" stroke-linecap="round"/>
      ${[[-34, 8], [-26, 4], [28, 4], [36, 8]].map(([px, py]) => `<ellipse cx="${px}" cy="${py}" rx="12" ry="7" fill="#6a6660"/>`).join("")}</g>
    ${force > 0 ? [[-14, 1.2], [0, 1.7], [14, 1.1], [6, 0.9]].map(([dx, k], i) => flamme(x + dx * s, y - 8 * s, k * s * force, t, i * 2)).join("") : ""}
    ${force > 0 ? Array.from({ length: 6 }, (_, i) => { const ph = (t * 0.7 + i / 6) % 1; return `<circle cx="${(x + Math.sin(t * 3 + i) * 12 * s).toFixed(1)}" cy="${(y - 40 * s - ph * 140 * s).toFixed(1)}" r="2" fill="#ffb04a" opacity="${((1 - ph) * force).toFixed(2)}"/>`; }).join("") : ""}`;
}
function buissons(nuit, t) {
  const c = teinte("#4a6a3a", "#15222e", nuit), c2 = teinte("#5e7e48", "#1e2e3a", nuit);
  return [[640, 640, 66], [720, 620, 80], [780, 670, 64], [580, 662, 44]].map(([x, y, r], i) => `<g transform="translate(${x} ${y + Math.sin(t * 1.3 + i) * 1.5})"><circle cx="0" cy="0" r="${r}" fill="${c}"/><circle cx="${-r * 0.6}" cy="${r * 0.3}" r="${r * 0.7}" fill="${c}"/><circle cx="${r * 0.5}" cy="${-r * 0.3}" r="${r * 0.6}" fill="${c2}"/></g>`).join("");
}
/** Fond nocturne des collines. aube : 0..1 */
function nuitCollines(p, t, aube = 0, o = {}) {
  const ciel0 = aube > 0 ? [[0, teinte("#2a3a6a", "#7ab0dc", aube)], [0.55, teinte("#c87a6a", "#f6d6a8", aube)], [1, "#ffe8c0"]] : [[0, "#050a1c"], [0.6, "#121c44"], [1, "#2e3460"]];
  const n = 1 - aube;
  return `${ciel(p, ciel0)}
    ${n > 0.3 ? etoiles(t, 90, 560, n) : ""}${n > 0.3 ? lune(p + "-l", o.luneX ?? 150, o.luneY ?? 190, 30) : ""}
    ${aube > 0 ? astre(p + "-s", 560, 600 - aube * 90, 50, "#fff4d0", "#ffc87a", 0.75) : ""}
    ${collines(430, 30, teinte("#7a9a5a", "#1c2648", n), 3)}
    ${o.feux || ""}
    ${collines(490, 20, teinte("#6a8a4a", "#18213c", n), 8)}
    <rect x="-160" y="560" width="1040" height="520" fill="${teinte("#8a9a5a", "#253048", n)}"/>
    ${halo(p + "-sol", 400, 820, 480, teinte("#c8d890", "#5a6a9a", n), 0.25)}
    ${herbes(600, 40, t, teinte("#6a8a4a", "#2c3a50", n), null, 3)}`;
}
/** Disposition des brebis dans l'enclos : [x, y, sens]. */
const TROUPEAU = [[253,  784,  1],  [327,  762,  -1],  [410,  770,  1],  [492,  762,  -1],  [568,  786,  -1],  [287,  834,  1],  [371,  822,  -1],  [454,  830,  1],  [532,  834,  -1],  [404,  870,  1],  [337,  874,  -1]];
const FUGUEUSE = 4, INQUIETE = 8;

/** L'enclos complet. etat(i) -> { x, y, s, sens, o } pour chaque brebis (sinon couchée et endormie). */
function enclos(t, nuit, etat = () => null) {
  const b = TROUPEAU.map(([x, y, sens], i) => { const e = etat(i) || {}; return { x: e.x ?? x, y: e.y ?? y, s: e.s ?? 0.62, sens: e.sens ?? sens, o: e.o ?? { couche: true, dort: true } }; });
  const dedans = b.filter((k) => k.y < ENC.cy + ENC.ry * 0.9 + 6), dehors = b.filter((k) => !dedans.includes(k));
  const dessin = (l) => l.sort((a, c) => a.y - c.y).map((k) => brebis(k.x, k.y, k.s, k.sens, k.o)).join("");
  return { fond: `<ellipse cx="${ENC.cx}" cy="${ENC.cy}" rx="${ENC.rx}" ry="${ENC.ry}" fill="${teinte("#a89a62", "#1e2636", nuit)}"/>${muret(true, nuit)}${dessin(dedans)}${muret(false, nuit)}`, dehors: dessin(dehors) };
}

// ---------------------------------------------------------------- 1. Les collines, la nuit
SCENES.collines = (ctx) => {
  const t = ctx.t;
  const e = enclos(t, 1);
  return `${nuitCollines("co", t, 0, { luneX: 560, luneY: 170 })}
    ${eclairage("co-e", NUIT, 1)}
    <g filter="url(#co-e)">${buissons(1, t)}${e.fond}${e.dehors}</g>
    ${feu("co-f", 250, 1000, t, 1)}
    ${eclairage("co-e2", LUMIERES.lampe, 0.7)}
    ${eclaire("co-e2", place({ qui: "berger", assis: true, objet: "baton", brasAvant: 24, bouche: "grave", yeux: yeuxDe(ctx, 1), tete: 4 }, 110, 1000, 0.9, 1))}`;
};
HUD.collines = () => vignette("co", 0.55);

// ---------------------------------------------------------------- 2-3. L'enclos : le rugissement
SCENES.enclos = (ctx) => {
  const t = ctx.t, lr = t - ctx.fxDebut("rugit");
  const reveil = entre(lr, 0.4, 0.4);
  const debout = entre(lr, 3.3, 0.6);
  const e = enclos(t, 1, (i) => reveil > 0 ? { o: { couche: true, dort: false, tete: -18 * reveil } } : null);
  const yeux = entre(lr, 5.1, 0.5);
  return `${nuitCollines("en", t, 0)}
    ${eclairage("en-e", NUIT, 1)}
    <g filter="url(#en-e)">${buissons(1, t)}${e.fond}${e.dehors}</g>
    ${yeux > 0 ? [[660, 640], [712, 632]].map(([x, y], i) => `<g opacity="${(yeux * (0.6 + 0.4 * Math.sin(t * 3 + i))).toFixed(3)}"><circle cx="${x + Math.sin(t * 0.8) * 6}" cy="${y}" r="10" fill="#ffd84a" opacity=".35"/><ellipse cx="${x + Math.sin(t * 0.8) * 6}" cy="${y}" rx="5" ry="3.4" fill="#ffe46a"/></g>`).join("") : ""}
    ${feu("en-f", 250, 1000, t, 1.05)}
    ${eclairage("en-e2", LUMIERES.lampe, 0.7)}
    ${eclaire("en-e2", debout > 0.5
      ? place({ qui: "berger", objet: "baton", brasAvant: 22, bouche: boucheDe(ctx, "deb", "grave"), yeux: yeuxDe(ctx, 1), tete: -4 }, 110, 995, 0.92, 1)
      : place({ qui: "berger", assis: true, objet: "baton", brasAvant: 24, bouche: boucheDe(ctx, "deb", "grave"), yeux: yeuxDe(ctx, 1), tete: lr > 1.6 ? -6 : 4 }, 110, 1000, 0.92, 1))}
    ${lr > 0.2 && lr < 3.6 ? [0, 1, 2].map((k) => { const ph = ((lr - 0.2) * 0.9 + k / 3) % 1; return `<ellipse cx="690" cy="650" rx="${40 + ph * 220}" ry="${20 + ph * 110}" fill="none" stroke="#e8e0ff" stroke-width="3" opacity="${((1 - ph) * 0.45).toFixed(2)}"/>`; }).join("") : ""}`;
};
HUD.enclos = (ctx) => {
  const lr = ctx.t - ctx.fxDebut("rugit");
  return `${vignette("en", 0.6)}${etiquette(560, 530, "« Le lion rôde »", entre(lr, 5.2, 0.4), { couleur: "#fff", fond: "#a3243a" })}`;
};

// ---------------------------------------------------------------- 4. Titre
SCENES.titre = (ctx) => {
  const t = ctx.t;
  return `<defs><radialGradient id="ti-f" cx=".5" cy=".75" r=".8"><stop offset="0" stop-color="#2a1e22"/><stop offset="1" stop-color="#060818"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#ti-f)"/>
    ${etoiles(t, 80, 700, 0.9)}
    ${collines(760, 24, "#0e1426", 5)}
    ${feu("ti-feu", 360, 900, t, 1.6)}
    <g transform="translate(470 900)"><path d="M0 0v-300" stroke="#5a3d25" stroke-width="10" stroke-linecap="round"/><path d="M0 -300q0 -40 30 -36q22 6 8 28" stroke="#5a3d25" stroke-width="10" fill="none" stroke-linecap="round"/></g>`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.35, 0.7), b = entre(ctx.lt, 0.9, 0.7), c = entre(ctx.lt, 1.6, 0.7);
  return `${vignette("ti", 0.5)}
    <text x="360" y="${360 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="86" fill="${OR_C}" opacity="${a}">Déchargez-vous</text>
    <text x="360" y="${448 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="64" fill="#fff1d8" opacity="${b}">sur lui</text>
    <g opacity="${c}"><path d="M260 492h200" stroke="${OR_C}" stroke-width="2"/>
      <text x="360" y="528" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="4" fill="#f3e2c8">1 PIERRE 5</text></g>`;
};

// ---------------------------------------------------------------- 5-7. La lettre lue à l'assemblée
function banc(x, y, s) {
  return `<g transform="translate(${x} ${y - 96 * s}) scale(${s})"><rect x="-80" y="0" width="160" height="16" rx="4" fill="#7a5535"/><rect x="-70" y="16" width="14" height="80" fill="#5a3d25"/><rect x="56" y="16" width="14" height="80" fill="#5a3d25"/></g>`;
}
SCENES.assemblee = (ctx) => {
  const t = ctx.t, l6 = t - ctx.fxDebut("berger");
  const sourit = l6 > 0;
  const fond = [["voisine", 150, 790], ["vieillard", 260, 800], ["soeur", 600, 795], ["aieule", 700, 780]];
  return `${murEnduit(-160, -100, 1040, 900, "#b49a72", "#9a805c", 61)}
    <path d="M-160 -100H880v70H-160z" fill="#5a3d25"/>${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${-140 + k * 190}" y="-30" width="26" height="22" fill="#3a2614"/>`).join("")}
    <rect x="470" y="200" width="150" height="180" rx="6" fill="#141c3a"/><path d="M545 200v180M470 290h150" stroke="#5a3d25" stroke-width="8"/>
    ${dallage(800, 1080, "#9a8058", "#7d6644")}
    ${lampeHuile("as-l1", 40, 520, t, 0.9, 1)}${lampeHuile("as-l2", 640, 470, t, 0.9, 1)}
    <rect x="10" y="520" width="80" height="12" fill="#6b4a30"/><rect x="610" y="470" width="80" height="12" fill="#6b4a30"/>
    ${halo("as-c", 380, 640, 360, "#ffc35a", 0.3)}
    ${eclairage("as-e", [1.06, 0.88, 0.7], 1)}
    ${eclaire("as-e", fond.map(([q, x, y], i) => place({ qui: q, tete: i % 2 ? 4 : -4, bouche: sourit && i % 2 ? "sourire" : "grave", yeux: yeuxDe(ctx, i + 3) }, x, y, 0.62, x < 380 ? 1 : -1)).join("") +
      place({ qui: "ancien", objet: "rouleau", brasAvant: 80, bouche: boucheDe(ctx, "paul", "grave"), yeux: yeuxDe(ctx, 2) }, 410, 900, 0.84, 1) +
      banc(560, 1010, 0.9) + place({ qui: "frere", assis: true, brasAvant: 30, bouche: sourit ? "sourire" : "grave", yeux: yeuxDe(ctx, 7) }, 560, 1010, 0.9, -1) +
      `<path d="M228 1010V700q0 -34 24 -30q16 6 6 22" stroke="#5a3d25" stroke-width="8" fill="none" stroke-linecap="round"/>` +
      banc(150, 1020, 0.95) + place({ qui: "berger", assis: true, brasAvant: sourit ? 46 : 30, bouche: sourit ? boucheDe(ctx, "deb", "sourire") : "grave", yeux: yeuxDe(ctx, 1), tete: sourit ? -4 : 4 }, 150, 1020, 0.95, 1))}`;
};
HUD.assemblee = (ctx) => {
  const t = ctx.t, lp = t - ctx.fxDebut("pais"), l6 = t - ctx.fxDebut("berger");
  const a = entre(lp, 0.3, 0.6) * (1 - entre(l6, 0.2, 0.6));
  let h = vignette("as", 0.55);
  if (a > 0) {
    // médaillon : Jésus et Pierre au bord du lac (Jean 21)
    h += `<g opacity="${a.toFixed(3)}">
      <defs><clipPath id="as-md"><circle cx="360" cy="600" r="200"/></clipPath><linearGradient id="as-mc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c88a"/><stop offset="1" stop-color="#fbe6c0"/></linearGradient></defs>
      <circle cx="360" cy="600" r="212" fill="#0b1614" opacity=".55"/>
      <g clip-path="url(#as-md)"><rect x="150" y="390" width="420" height="420" fill="url(#as-mc)"/>${astre("as-ms", 470, 520, 26, "#fff4d0", "#ffc87a", 0.5)}
        <rect x="150" y="560" width="420" height="80" fill="#5a9ab0"/><path d="M150 560h420" stroke="#e8f6ff" stroke-width="3" opacity=".6"/>
        <path d="M150 640Q300 610 570 640V820H150z" fill="#d9c08a"/>
        ${feu("as-mf", 360, 700, t, 0.55)}
        ${place({ qui: "jesus", brasAvant: 70, bouche: entre(lp, 5.3, 0.2) > 0 && lp < 7 ? (Math.sin(t * 15) > 0 ? "parle" : "sourire") : "sourire", yeux: yeuxDe(ctx, 4) }, 280, 840, 0.6, 1)}
        ${place({ qui: "pierre", brasAvant: 20, bouche: "grave", yeux: yeuxDe(ctx, 5), tete: 6 }, 450, 850, 0.6, -1)}</g>
      <circle cx="360" cy="600" r="200" fill="none" stroke="${OR_C}" stroke-width="6"/></g>
      ${etiquette(360, 838, "« Pais mes brebis » · Jean 21", entre(lp, 5.3, 0.4) * (1 - entre(l6, 0.2, 0.6)), { couleur: "#5a3a00", fond: OR_C })}`;
  }
  return h;
};

// ---------------------------------------------------------------- 8-12. La leçon du berger
SCENES.lecon = (ctx) => {
  const t = ctx.t;
  const ld = t - ctx.fxDebut("dorment"), lp = t - ctx.fxDebut("peur"), li = t - ctx.fxDebut("isolee"), le = t - ctx.fxDebut("ensemble"), lf = t - ctx.fxDebut("ferme");
  // la brebis inquiète : debout, puis vient se coucher près du berger
  const vient = lp < 0 ? clamp((ld - 7.0) / 1.8) : 1;
  const inq = TROUPEAU[INQUIETE];
  // la fugueuse : se lève (2.8), s'enfuit par la brèche (4.0 → 6.0), revient (ensemble 1.3 → 3.0)
  const g0 = TROUPEAU[FUGUEUSE];
  const breche = [650, 858], dehorsF = [500, 992];
  let fx = g0[0], fy = g0[1], fs = 0.62, fo = { couche: true, dort: true }, fsens = -1;
  const peur = lp > 0.4 && le < 3.0;
  if (lp > 0) {
    fo = { couche: lp < 2.8, dort: false, tete: -18 };
    const u1 = clamp((lp - 4.0) / 1.0), u2 = clamp((lp - 5.0) / 1.2);
    if (lp > 4.0) { fsens = 1; fo = { pas: t * 14, tete: -10 }; }
    fx = lp < 5.0 ? mix(g0[0], breche[0], u1) : mix(breche[0], dehorsF[0], u2);
    fy = lp < 5.0 ? mix(g0[1], breche[1], u1) : mix(breche[1], dehorsF[1], u2);
    fs = mix(0.62, 0.72, u2);
    if (lp > 6.2) fo = { tete: -14, tremble: li > 0 ? t : 0 };
  }
  if (le > 0) {
    const r1 = clamp((le - 1.3) / 1.0), r2 = clamp((le - 2.3) / 1.0);
    fx = le < 2.3 ? mix(dehorsF[0], breche[0], r1) : mix(breche[0], g0[0] - 40, r2);
    fy = le < 2.3 ? mix(dehorsF[1], breche[1], r1) : mix(breche[1], g0[1] + 20, r2);
    fs = mix(0.72, 0.62, r1);
    fsens = -1;
    fo = le > 1.3 && le < 3.3 ? { pas: t * 12, tete: -6 } : le < 1.3 ? { tete: -14, tremble: t } : { couche: true, dort: false };
  }
  const serre = entre(le, 2.9, 1.2);
  const reveil = lp > 0.4 && le < 4.0;
  const e = enclos(t, 1, (i) => {
    if (i === FUGUEUSE) return { x: fx, y: fy, s: fs, sens: fsens, o: fo };
    if (i === INQUIETE && ld > 0 && vient < 1) return { x: mix(inq[0], 222, vient), y: mix(inq[1], 858, vient), sens: vient > 0 ? -1 : inq[2], o: vient > 0 && vient < 1 ? { pas: t * 10, tete: -6 } : { tete: -12, tremble: ld > 0 && ld < 7 ? t * 0.3 : 0 } };
    if (i === INQUIETE) return { x: 222, y: 858, sens: -1, o: { couche: true, dort: !reveil } };
    const [x, y] = TROUPEAU[i];
    const o = reveil ? { couche: true, dort: false, tete: -16 } : { couche: true, dort: true };
    return { x: mix(x, mix(x, ENC.cx, 0.25), serre), y: mix(y, mix(y, ENC.cy, 0.25), serre), o };
  });
  // le berger
  const court = le > 0 && le < 1.2, ramene = le > 0;
  const bx = le < 0 ? 110 : mix(110, 500, clamp(le / 1.2));
  const ber = place({ qui: "berger", objet: "baton", pas: court ? t * 6 : undefined, brasAvant: le > 0 && le < 5.5 ? 140 : ld > 0 && lp < 0 ? 22 : 30, bouche: boucheDe(ctx, "deb", "grave"), yeux: yeuxDe(ctx, 1), tete: lp > 0 ? -2 : 4 }, bx, 995, 0.92, ramene || lp > 0 ? 1 : -1);
  // le lion
  const sort = entre(li, 0.2, 2.2), recule = entre(le, 4.6, 1.8);
  const lx = mix(860, 700, sort) + recule * 200, ly = mix(700, 900, sort) - recule * 200;
  const lionA = clamp(sort * 1.2) * (1 - recule);
  const brerTrem = fx;
  // feux lointains
  const feux = lf > 0 ? [[90, 436, 3.1], [250, 424, 3.7], [470, 430, 4.3], [620, 438, 4.9], [-40, 444, 5.5], [770, 432, 6.0]].map(([x, y, d], i) => { const a = entre(lf, d, 0.5); return a > 0 ? `<g opacity="${a}">${halo("lf" + i, x, y, 40, "#ff9a3a", 0.7)}${flamme(x, y, 0.35, t, i)}</g>` : ""; }).join("") : "";
  return `${nuitCollines("le", t, 0, { feux })}
    ${eclairage("le-e", NUIT, 1)}
    <g filter="url(#le-e)">${buissons(1, t)}${e.fond}${lionA > 0 ? `<g opacity="${lionA.toFixed(3)}">${lion(lx, ly, mix(0.55, 0.75, sort), -1, { pas: sort < 1 || (recule > 0 && recule < 1) ? t * 6 : undefined, tapi: true, rugit: lp > 0.3 && lp < 1.6 })}</g>` : ""}${e.dehors}</g>
    ${yeuxLion(lx, ly, mix(0.55, 0.75, sort), -1, lionA, t)}
    ${feu("le-f", 250, 1000, t, 1.05)}
    ${eclairage("le-e2", LUMIERES.lampe, 0.7)}
    ${eclaire("le-e2", ber)}
    ${lp > 0.3 && lp < 3.2 ? [0, 1, 2].map((k) => { const ph = ((lp - 0.3) * 0.9 + k / 3) % 1; return `<ellipse cx="700" cy="650" rx="${40 + ph * 240}" ry="${20 + ph * 120}" fill="none" stroke="#e8e0ff" stroke-width="3" opacity="${((1 - ph) * 0.45).toFixed(2)}"/>`; }).join("") : ""}`;
};
/** Petits gribouillis de souci au-dessus de la brebis inquiète. */
function soucis(x, y, a, t) {
  if (a <= 0) return "";
  return `<g opacity="${a.toFixed(3)}">${[[-26, 0], [0, -20], [26, -4]].map(([dx, dy], i) => `<path d="M${x + dx - 10} ${y + dy + Math.sin(t * 3 + i) * 4}c6 -12 14 8 20 -4c-6 12 -14 -8 -20 4" stroke="#fff6df" stroke-width="3" fill="none" stroke-linecap="round"/>`).join("")}</g>`;
}
HUD.lecon = (ctx) => {
  const t = ctx.t;
  const ld = t - ctx.fxDebut("dorment"), lp = t - ctx.fxDebut("peur"), li = t - ctx.fxDebut("isolee"), le = t - ctx.fxDebut("ensemble"), lf = t - ctx.fxDebut("ferme");
  const inq = TROUPEAU[INQUIETE];
  const vient = lp < 0 ? clamp((ld - 7.0) / 1.8) : 1;
  let h = vignette("le", 0.55);
  h += soucis(mix(inq[0], 222, vient) + 20, mix(inq[1], 858, vient) - 96, entre(ld, 0.4, 0.4) * (1 - entre(ld, 8.6, 0.8)), t);
  h += etiquette(430, 560, "elles dorment", entre(ld, 3.0, 0.4) * (1 - entre(ld, 6.6, 0.4)), { couleur: "#fff", fond: "#03615d" });
  h += etiquette(200, 470, "il veille", entre(ld, 4.6, 0.4) * (1 - entre(ld, 6.6, 0.4)), { couleur: "#5a3a00", fond: OR_C, vers: [-90, 120] });
  h += etiquette(360, 560, "« Déchargez-vous sur lui de tous vos soucis »", entre(ld, 8.4, 0.4) * (1 - entre(lp, 0, 0.4)), { taille: 19, couleur: "#5a3a00", fond: OR_C });
  h += etiquette(470, 560, "isolée", entre(lp, 5.6, 0.4) * (1 - entre(li, 3.6, 0.4)), { couleur: "#fff", fond: "#a3243a", vers: [130, 330] });
  h += etiquette(420, 560, "« cherchant qui il dévorera »", entre(li, 3.9, 0.4) * (1 - entre(le, 0, 0.4)), { couleur: "#fff", fond: "#a3243a" });
  h += etiquette(360, 560, "ensemble, près du berger", entre(le, 3.0, 0.4) * (1 - entre(lf, 0, 0.4)), { couleur: "#5a3a00", fond: OR_C });
  h += etiquette(360, 270, "« Résistez-lui avec une foi ferme »", entre(lf, 0.3, 0.4), { taille: 20, couleur: "#5a3a00", fond: OR_C });
  h += etiquette(360, 340, "vos frères, dans le monde", entre(lf, 3.1, 0.4), { couleur: "#fff", fond: "#03615d" });
  h += etiquette(360, 520, "Vous n'êtes pas seuls", entre(lf, 7.0, 0.4), { couleur: "#fff", fond: "#03615d", taille: 24 });
  return h;
};

// ---------------------------------------------------------------- 13. À retenir
SCENES.retenir = (ctx) => {
  const t = ctx.t;
  const e = enclos(t, 0.8);
  return `${nuitCollines("rn", t, 0.15)}
    ${eclairage("rn-e", NUIT, 0.8)}
    <g filter="url(#rn-e)">${buissons(0.9, t)}${e.fond}${e.dehors}</g>
    ${feu("rn-f", 250, 1000, t, 0.8)}
    ${place({ qui: "berger", assis: true, objet: "baton", brasAvant: 24, bouche: "sourire", yeux: yeuxDe(ctx, 1), tete: 4 }, 110, 1000, 0.92, 1)}`;
};
HUD.retenir = () => vignette("rn", 0.45);

// ---------------------------------------------------------------- 14-15. L'aube : pas une ne manque
SCENES.aube = (ctx) => {
  const t = ctx.t, l = LB(ctx, 13), lc = t - ctx.fxDebut("compte");
  const jour = clamp(l / 18);
  const porte = [150, 858];
  const N = TROUPEAU.length;
  const e = enclos(t, 1 - jour, (i) => {
    const d = 0.6 + i * 0.36, u = clamp((lc - d) / 1.6);
    if (lc < 0) return { o: { couche: true, dort: l < 6, tete: l < 6 ? 0 : -6 } };
    if (u <= 0) return { o: { tete: -8 } };
    const [x0, y0] = TROUPEAU[i];
    const a = clamp(u / 0.35), b = clamp((u - 0.35) / 0.65);
    return { x: u < 0.35 ? mix(x0, porte[0] + 40, a) : mix(porte[0] + 30, 720 + i * 30, b), y: u < 0.35 ? mix(y0, porte[1], a) : mix(porte[1] + 10, 980, Math.min(1, b * 2)), s: mix(0.62, 0.72, b), sens: u < 0.35 ? -1 : 1, o: { pas: t * 10 + i, tete: -4 } };
  });
  return `${nuitCollines("ab", t, 0.3 + jour * 0.7)}
    ${rayons(560, 520, t, "#fff3c4", 14, 0.1 * jour)}
    ${buissons(1 - jour, t)}${e.fond}${e.dehors}
    ${feu("ab-f", 250, 1000, t, 0.8, 1 - jour)}
    ${eclairage("ab-e", LUMIERES.aube, 1)}
    ${eclaire("ab-e", place({ qui: "berger", objet: "baton", brasAvant: lc > 0.5 ? 26 : 22, brasArriere: lc > 0.5 ? 70 + Math.sin(t * 5) * 6 : 10, bouche: boucheDe(ctx, "deb", "sourire"), yeux: yeuxDe(ctx, 1), tete: 4 }, 80, 995, 0.92, 1))}
    ${oiseaux(t, 3, 300, "#5a4a3a", 30, 0.8)}`;
};
HUD.aube = (ctx) => {
  const lc = ctx.t - ctx.fxDebut("compte");
  const N = TROUPEAU.length;
  const n = lc < 0 ? 0 : Math.min(N, Math.floor((lc - 0.6) / 0.36) + 1);
  const a = entre(lc, 0.4, 0.4);
  return `${vignette("ab", 0.3)}
    ${a > 0 ? `<g opacity="${a}" transform="translate(360 420)"><rect x="-130" y="-52" width="260" height="96" rx="20" fill="#0b1614" opacity=".75"/><text x="0" y="16" text-anchor="middle" ${SERIF} font-size="58" fill="${OR_C}">${Math.max(0, n)} / ${N}</text></g>` : ""}
    ${etiquette(360, 520, "Pas une ne manquait", entre(lc, 4.7, 0.4), { couleur: "#fff", fond: "#03615d", taille: 24 })}`;
};

// ---------------------------------------------------------------- 16. Pour nous aujourd'hui
SCENES.aujourdhui = (ctx) => {
  const t = ctx.t, l = LB(ctx, 15);
  const depose = entre(l, 5.8, 1.6), freres = entre(l, 8.9, 1.2);
  return `${murEnduit(-160, -100, 1040, 900, teinte("#4a4458", "#9a8468", freres * 0.6), teinte("#3e3a4c", "#86704f", freres * 0.6), 77)}
    <rect x="80" y="200" width="190" height="230" rx="6" fill="#141c3a"/><path d="M175 200v230M80 315h190" stroke="#3a2c24" stroke-width="9"/>
    ${halo("aj-w", 175, 300, 300, "#cfe0ff", 0.25 + 0.4 * depose)}
    <!-- porte -->
    <rect x="500" y="420" width="170" height="400" fill="${teinte("#1a1410", "#ffd890", freres)}"/>
    <path d="M500 420h${170 - 150 * freres}v400h${-170 + 150 * freres}z" fill="#6b4a30" stroke="#4a3020" stroke-width="4"/>
    ${dallage(800, 1080, "#6a5a54", "#4e4440")}
    ${freres > 0 ? `<path d="M500 820l-80 180h330l-80 -180z" fill="#ffd890" opacity="${(0.25 * freres).toFixed(3)}"/>` : ""}
    ${lampeHuile("aj-l", 260, 640, t, 0.8, 0.6)}<rect x="210" y="640" width="120" height="12" fill="#5a3d25"/>
    ${banc(300, 1000, 0.92)}
    ${eclairage("aj-e", [mix(0.8, 1.05, freres), mix(0.78, 0.95, freres), mix(0.95, 0.85, freres)], 1)}
    ${eclaire("aj-e", place({ qui: "frere", assis: true, brasAvant: depose > 0.3 && depose < 0.99 ? 150 : freres > 0.5 ? 60 : 24, bouche: freres > 0.5 ? "sourire" : depose > 0.5 ? "grave" : "triste", sourcils: depose > 0.5 ? undefined : "triste", yeux: yeuxDe(ctx, 2), regard: depose > 0 && depose < 1 ? "haut" : undefined, tete: depose < 0.5 ? 10 : -4 }, 300, 1000, 0.92, 1) +
      (freres > 0 ? `<g opacity="${freres}">${place({ qui: "silvain", objet: "lampe", brasAvant: 80, bouche: "sourire", yeux: yeuxDe(ctx, 5) }, 580, 990, 0.82, -1)}${place({ qui: "soeur", brasAvant: 40, bouche: "sourire", yeux: yeuxDe(ctx, 6) }, 670, 1000, 0.8, -1)}</g>` : ""))}`;
};
HUD.aujourdhui = (ctx) => {
  const l = LB(ctx, 15);
  const monte = entre(l, 5.8, 1.8);
  const mots = [["l'argent", 2.6, 120, 560], ["la santé", 3.35, 460, 520], ["l'avenir", 4.2, 300, 470]];
  return `${vignette("aj", 0.45)}
    ${mots.map(([m, d, x, y]) => etiquette(mix(x, 175, monte), mix(y, 300, monte), m, entre(l, d, 0.4) * (1 - monte), { couleur: "#fff", fond: "#5a3a3a" })).join("")}
    ${etiquette(360, 380, "il prend soin de vous", entre(l, 7.1, 0.4) * (1 - entre(l, 8.8, 0.4)), { couleur: "#5a3a00", fond: OR_C })}
    ${etiquette(470, 380, "rejoignez vos frères", entre(l, 10.2, 0.4), { couleur: "#fff", fond: "#03615d" })}`;
};

// ---------------------------------------------------------------- 17. Écran final
SCENES.fin = (ctx) => {
  const a = entre(ctx.lt, 0.4, 0.6), b = entre(ctx.lt, 1.1, 0.8);
  const c = entre(ctx.t, ctx.ligne.fin + 0.2, 0.6);
  const q = TL.question;
  const mots = q.split(" "), lignes = []; let cur = "";
  for (const m of mots) { if ((cur + " " + m).trim().length > 24 && cur) { lignes.push(cur); cur = m; } else cur = (cur + " " + m).trim(); }
  if (cur) lignes.push(cur);
  const y0 = 560 - lignes.length * 30;
  return `<rect x="-200" y="-200" width="1120" height="1680" fill="#fbf6ea"/>
    <text x="360" y="${y0 - 70}" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="4" fill="#c88c1a" opacity="${a}">ET VOUS ?</text>
    ${lignes.map((l, i) => `<text x="360" y="${y0 + i * 62}" text-anchor="middle" ${SERIF} font-size="52" fill="#024542" opacity="${b}">${l}</text>`).join("")}
    <g opacity="${c}" transform="translate(360 ${y0 + lignes.length * 62 + 90})">
      <rect x="-210" y="-28" width="420" height="56" rx="28" fill="#03615d"/>
      <path d="M-178 8q-10 -12 0 -26q2 10 8 12q2 -8 -2 -14q14 8 8 24q-6 10 -14 4z" fill="#f6c75a"/>
      <text x="14" y="7" text-anchor="middle" ${SANS} font-weight="600" font-size="20" fill="#fff">Prenez un moment pour y répondre</text>
    </g>`;
};
