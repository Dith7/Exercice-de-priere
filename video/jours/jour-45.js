// Jour 45 — « Viens » (Apocalypse 17 – 22) : le dernier jour. Babylone tombe, tout est fait nouveau,
// l'appel passe de main en main (extraits des vidéos précédentes), puis les noces de l'Agneau.

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const OR = "#e0b84e", OR_C = "#f6d77a";
const LG = (ctx, i) => ctx.t - ctx.ligneDebut(i);
PLEIN.add("generique");

function etiquette(x, y, texte, a, o = {}) {
  if (a <= 0) return "";
  const l = texte.length * (o.taille || 22) * 0.54 + 36;
  x = clamp(x, l / 2 + 14, 706 - l / 2);
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x.toFixed(1)} ${(y + (1 - a) * 12).toFixed(1)})">
    <rect x="${-l / 2}" y="-24" width="${l}" height="44" rx="22" fill="${o.fond || "#fffaf0"}" opacity=".96"/>
    <text x="0" y="6" text-anchor="middle" ${SANS} font-weight="700" font-size="${o.taille || 22}" fill="${o.couleur || "#024542"}">${texte}</text></g>`;
}
/** Étiquette dorée d'une parole de Jésus. */
const parole = (x, y, texte, a, taille = 24) => etiquette(x, y, texte, a, { couleur: "#5a3a00", fond: OR_C, taille });
/** Apparition puis disparition. */
const fen = (l, a, b, d = 0.35) => entre(l, a, d) * (1 - entre(l, b, d));

/** Médaillon de souvenir (cercle doré). */
function medaillon(id, cx, cy, r, a, contenu) {
  if (a <= 0) return "";
  return `<g opacity="${a.toFixed(3)}" transform="translate(${cx} ${cy}) scale(${(0.85 + 0.15 * a).toFixed(3)}) translate(${-cx} ${-cy})"><defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>
    <circle cx="${cx}" cy="${cy + 6}" r="${r + 10}" fill="#000" opacity=".18"/>
    <circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#f6e6c4"/>
    <g clip-path="url(#${id})">${contenu}</g>
    <circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="none" stroke="${OR}" stroke-width="6"/></g>`;
}
function flamme(x, y, s, t, g = 0) {
  const f = 1 + Math.sin(t * 13 + g) * 0.08 + Math.sin(t * 7.7 + g * 2) * 0.06;
  return `<g transform="translate(${x} ${y}) scale(${(s * f).toFixed(3)} ${(s * f * (1 + Math.sin(t * 17 + g) * 0.07)).toFixed(3)})">
    <path d="M0 0q-11 -12 0 -34q11 22 0 34z" fill="#ffb02e"/><path d="M0 -2q-5 -7 0 -18q5 11 0 18z" fill="#fff2b0"/></g>`;
}
function feu(p, x, y, t, s = 1, force = 1) {
  return `${halo(p, x, y - 30 * s, 260 * s, "#ff9a3a", 0.5 * force)}
    <g transform="translate(${x} ${y}) scale(${s})"><path d="M-36 0l64 -14M-30 -14l64 12" stroke="#4a2c18" stroke-width="12" stroke-linecap="round"/>
      ${[[-34, 8], [-26, 4], [28, 4], [36, 8]].map(([px, py]) => `<ellipse cx="${px}" cy="${py}" rx="12" ry="7" fill="#6a6660"/>`).join("")}</g>
    ${[[-14, 1.2], [0, 1.7], [14, 1.1], [6, 0.9]].map(([dx, k], i) => flamme(x + dx * s, y - 8 * s, k * s * force, t, i * 2)).join("")}
    ${Array.from({ length: 6 }, (_, i) => { const ph = (t * 0.7 + i / 6) % 1; return `<circle cx="${(x + Math.sin(t * 3 + i) * 12 * s).toFixed(1)}" cy="${(y - 40 * s - ph * 140 * s).toFixed(1)}" r="2" fill="#ffb04a" opacity="${((1 - ph) * force).toFixed(2)}"/>`; }).join("")}`;
}
function banc(x, y, s) {
  return `<g transform="translate(${x} ${y - 96 * s}) scale(${s})"><rect x="-80" y="0" width="160" height="16" rx="4" fill="#7a5535"/><rect x="-70" y="16" width="14" height="80" fill="#5a3d25"/><rect x="56" y="16" width="14" height="80" fill="#5a3d25"/></g>`;
}
function table(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="0" width="300" height="22" rx="4" fill="#7a5535"/><rect x="-140" y="22" width="18" height="178" fill="#5a3d25"/><rect x="122" y="22" width="18" height="178" fill="#5a3d25"/></g>`;
}
/** Une maison avec sa porte. porte : 0 = fermée, 1 = ouverte. */
function maisonPorte(x, y, o = {}) {
  const porte = o.porte || 0, mur = o.mur || "#e6d3ae", ombre = o.ombre || "#cdb68e";
  return `<g transform="translate(${x} ${y})">
    <rect x="-200" y="-560" width="400" height="560" fill="${mur}"/><rect x="100" y="-560" width="100" height="560" fill="${ombre}" opacity=".5"/>
    <rect x="-214" y="-576" width="428" height="20" fill="${ombre}"/>
    <path d="M-70 0V-300q70 -60 140 0V0z" fill="${teinte("#1a1210", "#ffd890", porte)}"/>
    <path d="M${-70 + 140 * porte} 0V-300q${70 - 70 * porte} ${-60 + 60 * porte} ${140 - 140 * porte} 0V0z" fill="#6b4a30" stroke="#4a3020" stroke-width="4"/>
    <path d="M-80 0V-302q80 -70 160 0V0" fill="none" stroke="${ombre}" stroke-width="10"/>
  </g>`;
}
/** Vagues animées. */
function vagues(t, y, c, amp, ph, ecume) {
  const pts = Array.from({ length: 15 }, (_, i) => [-160 + i * 80, y - amp * (0.6 + 0.6 * Math.sin(t * 2.4 + i * 1.3 + ph))]);
  const d = `M-200 ${y}` + pts.map(([x, yy]) => `Q${x - 40} ${(yy - 30).toFixed(1)} ${x} ${yy.toFixed(1)} T${x + 40} ${y}`).join("");
  return `<path d="${d}V1080H-200z" fill="${c}"/>${ecume ? pts.map(([x, yy]) => `<path d="M${x - 26} ${(yy + 6).toFixed(1)}q20 -18 40 -4" stroke="#e8f2f6" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>`).join("") : ""}`;
}
/** Le sycomore de Jéricho. */
function sycomore(x, t) {
  const f = (cx, cy, r, c) => `<circle cx="${cx + Math.sin(t * 1.2 + cx) * 2}" cy="${cy}" r="${r}" fill="${c}"/>`;
  return `<path d="M${x - 40} 1000q10 -200 -10 -420l50 -10q10 220 40 430z" fill="#7a5a3e"/>
    <path d="M${x - 20} 700q-60 -40 -120 -120" stroke="#7a5a3e" stroke-width="26" fill="none" stroke-linecap="round"/>
    <path d="M${x} 640q100 -10 200 10" stroke="#7a5a3e" stroke-width="24" fill="none" stroke-linecap="round"/>
    <path d="M${x - 30} 600q-20 -80 0 -160" stroke="#7a5a3e" stroke-width="22" fill="none" stroke-linecap="round"/>
    ${[[-150, 520, 90], [-40, 430, 110], [90, 480, 100], [190, 560, 80], [-110, 600, 70], [20, 540, 90]].map(([dx, cy, r], i) => f(x + dx, cy, r, i % 2 ? "#4f7a3a" : "#5e8a44")).join("")}
    ${[[-120, 490, 50], [0, 410, 60], [120, 460, 50]].map(([dx, cy, r]) => f(x + dx, cy, r, "#7aa65a")).join("")}`;
}
/** Lazare, encore enveloppé de bandelettes. */
function lazare(x, y, s, sens) {
  return `<g transform="translate(${x} ${y}) scale(${s * sens} ${s})">
    <path d="M-44 0q-6 -200 4 -330q40 -20 80 0q10 130 4 330z" fill="#f2ede0"/>
    ${Array.from({ length: 10 }, (_, i) => `<path d="M-44 ${-20 - i * 32}q44 ${12 + (i % 3) * 4} 88 -8" stroke="#d6ceb8" stroke-width="5" fill="none"/>`).join("")}
    <circle cx="0" cy="-366" r="38" fill="#f2ede0"/><path d="M-36 -376q36 14 72 -6M-34 -350q34 12 68 -6" stroke="#d6ceb8" stroke-width="5" fill="none"/>
    <path d="M6 -372q14 2 22 -2" stroke="#5a4a3a" stroke-width="3" fill="none" opacity=".5"/></g>`;
}
/** La ville sainte. o.portes : lumière des portes (0..1). */
function ville(x, y, s, t, o = {}) {
  const lum = o.lumiere ?? 1;
  const tour = (tx, h) => `<rect x="${tx - 26}" y="${-h}" width="52" height="${h}" fill="#f2cf6a"/><rect x="${tx - 30}" y="${-h - 14}" width="60" height="16" fill="#e0b84e"/>
    ${[-18, -2, 14].map((dx) => `<rect x="${tx + dx - 3}" y="${-h - 26}" width="10" height="12" fill="#e0b84e"/>`).join("")}`;
  const porte = (px) => `<path d="M${px - 32} 0v-80a32 32 0 0 1 64 0v80z" fill="#fffbe8"/><path d="M${px - 32} 0v-80a32 32 0 0 1 64 0v80" fill="none" stroke="#f4f0f8" stroke-width="9"/>
    <circle cx="${px}" cy="-112" r="9" fill="#fff" opacity=".95"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${halo("vi-h", 0, -200, 520, "#fff6d0", 0.75 * lum)}
    ${rayons(0, -220, t, "#fffbe0", 16, 0.14 * lum, 900)}
    <!-- édifices intérieurs -->
    ${[[-160, 230, "#f6dc8a"], [-90, 300, "#f8e4a0"], [-20, 250, "#f6dc8a"], [60, 320, "#f8e4a0"], [130, 240, "#f6dc8a"], [180, 200, "#f8e4a0"]].map(([bx, h, c]) => `<rect x="${bx - 34}" y="${-h}" width="68" height="${h}" fill="${c}"/><path d="M${bx - 38} ${-h}l38 -34l38 34z" fill="#e8c86a"/>`).join("")}
    <circle cx="0" cy="-300" r="${70 + Math.sin(t * 1.5) * 4}" fill="#ffffff" opacity="${(0.85 * lum).toFixed(2)}"/>
    <!-- muraille de jaspe -->
    <rect x="-260" y="-150" width="520" height="150" fill="#cfe6d8"/><rect x="-260" y="-150" width="520" height="150" fill="url(#vi-j)"/>
    <defs><linearGradient id="vi-j" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe2d4"/><stop offset=".5" stop-color="#e8f6ee"/><stop offset="1" stop-color="#a8d4c4"/></linearGradient></defs>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${-256 + i * 43}" y="-150" width="40" height="10" fill="${["#7ab8e8", "#e86a6a", "#8ad88a", "#f2cf6a", "#c88ae8", "#6ad8d0"][i % 6]}" opacity=".8"/>`).join("")}
    ${tour(-260, 210)}${tour(260, 210)}${tour(-90, 190)}${tour(90, 190)}
    ${porte(-175)}${porte(0)}${porte(175)}
    ${halo("vi-p", 0, -60, 140, "#ffffff", 0.6 * lum)}
  </g>`;
}
/** Arbre de vie (pousse : 0..1). */
function arbreVie(x, y, s, t, pousse) {
  if (pousse <= 0) return "";
  const fr = ["#e8584a", "#f2a23a", "#e8c84a", "#b85ad8", "#5ab8e8", "#e86aa8"];
  return `<g transform="translate(${x} ${y}) scale(${(s * (0.3 + 0.7 * pousse)).toFixed(3)})" opacity="${Math.min(1, pousse * 2).toFixed(2)}">
    <path d="M-14 0q4 -120 -4 -200h36q-8 80 -2 200z" fill="#8a6a44"/>
    ${[[-70, -230, 70], [0, -290, 84], [70, -230, 70], [-40, -180, 60], [40, -180, 60]].map(([cx, cy, r], i) => `<circle cx="${cx + Math.sin(t + i) * 2}" cy="${cy}" r="${r}" fill="${i % 2 ? "#5aa04a" : "#6ab85a"}"/>`).join("")}
    ${Array.from({ length: 12 }, (_, i) => `<circle cx="${Math.cos(i * 2.4) * (40 + (i % 3) * 20)}" cy="${-240 + Math.sin(i * 2.4) * 50}" r="9" fill="${fr[i % 6]}" opacity="${entre(pousse, 0.5 + i * 0.03, 0.15).toFixed(2)}"/>`).join("")}</g>`;
}
/** Fond de ciel doré de la Jérusalem nouvelle. */
function cielOr(p, t) {
  return `${ciel(p, [[0, "#f8e6b0"], [0.5, "#fbf0d0"], [1, "#fff8e8"]])}${rayons(360, 300, t, "#ffffff", 18, 0.16, 1300)}`;
}


// ---------------------------------------------------------------- Éléments propres à cette version
const NB = `<defs><filter id="nb" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="saturate" values="0.12"/><feComponentTransfer><feFuncR type="linear" slope="1.05" intercept="-0.03"/><feFuncG type="linear" slope="1.05" intercept="-0.03"/><feFuncB type="linear" slope="1.05" intercept="-0.02"/></feComponentTransfer></filter></defs>`;
const gris = (contenu) => `${NB}<g filter="url(#nb)">${contenu}</g>`;
function ange(ctx, x, y, s, sens, o = {}) {
  const b = Math.sin(ctx.t * 2 + (o.graine || 0)) * 4;
  const ail = (d) => `<path d="M0 0C${d * 60} -60 ${d * 150} -40 ${d * 190} 40C${d * 150} 20 ${d * 130} 90 ${d * 90} 120C${d * 80} 80 ${d * 50} 70 0 60z" fill="#fffaf0" stroke="#e6d6a8" stroke-width="4" opacity=".95"/>
      <path d="M${d * 30} 30C${d * 80} 10 ${d * 130} 30 ${d * 160} 50M${d * 30} 50C${d * 80} 40 ${d * 110} 70 ${d * 120} 90" stroke="#e6d6a8" stroke-width="3" fill="none"/>`;
  return `${halo((o.id || "an") + "-h", x, y - 260 * s, 200 * s, "#fff4c8", 0.45)}
    <g transform="translate(${x} ${y - 330 * s + b}) scale(${s})">${ail(-1)}${ail(1)}</g>
    <g transform="translate(0 ${b})">${place({ qui: "pretreBlanc", objet: o.objet, brasAvant: o.brasAvant ?? 30, brasArriere: o.brasArriere ?? 10, bouche: "sourire", yeux: yeuxDe(ctx, 9), regard: o.regard, tete: o.tete || 0 }, x, y, s, sens)}</g>`;
}
/** Une grande meule de pierre. */
const meule = (x, y, r, rot = 0) => `<defs>${rg("ml-g", [[0, "#c8c2b8"], [0.7, "#9a948a"], [1, "#6a645c"]], 0.38, 0.35, 0.75)}</defs><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
  <ellipse cx="${r * 0.12}" cy="${r * 0.16}" rx="${r}" ry="${r}" fill="#000" opacity=".25"/><circle r="${r}" fill="url(#ml-g)"/>
  <g transform="rotate(${rot.toFixed(1)})">${Array.from({ length: 10 }, (_, k) => { const a = k * 36 * Math.PI / 180; return `<path d="M${(Math.cos(a) * r * 0.3).toFixed(1)} ${(Math.sin(a) * r * 0.3).toFixed(1)}L${(Math.cos(a + 0.35) * r * 0.92).toFixed(1)} ${(Math.sin(a + 0.35) * r * 0.92).toFixed(1)}" stroke="#5a544c" stroke-width="${(r * 0.05).toFixed(1)}" opacity=".55"/>`; }).join("")}
  ${[0.2, 0.55, 0.8].map((u, k) => `<circle cx="${(Math.cos(k * 2) * r * u).toFixed(1)}" cy="${(Math.sin(k * 2) * r * u).toFixed(1)}" r="${(r * 0.04).toFixed(1)}" fill="#4a443c" opacity=".5"/>`).join("")}
  <rect x="${-r * 0.17}" y="${-r * 0.17}" width="${r * 0.34}" height="${r * 0.34}" fill="#2a2622"/></g>
  <circle r="${r * 0.96}" fill="none" stroke="#dcd6cc" stroke-width="${r * 0.05}" opacity=".5" stroke-dasharray="${r * 1.6} ${r * 6}" transform="rotate(200)"/></g>`;

// ================================================================ Illustrations soignées (dégradés, volumes, détails)
const lg = (id, arrets, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${arrets.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ""}/>`).join("")}</linearGradient>`;
const rg = (id, arrets, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${arrets.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ""}/>`).join("")}</radialGradient>`;

/** Petite fleur à cinq pétales. */
function fleur(x, y, s, c, coeur = "#f6d24a") {
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-6" rx="3.6" ry="6" fill="${c}" transform="rotate(${a})"/>`).join("")}<circle r="3" fill="${coeur}"/></g>`;
}
/** Touffe d'herbe. */
const touffe = (x, y, s, c) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})" d="M-8 0q2 -14 -4 -24q8 10 8 24M0 0q0 -18 4 -30q0 16 2 30M6 0q4 -12 12 -18q-8 10 -8 18" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;

/** L'arbre de vie, peint : tronc modelé, feuillage en volumes, douze fruits brillants. */
function arbreVieBeau(x, y, s, t, p = "av", pousse = 1) {
  if (pousse <= 0) return "";
  const fr = ["#e8483a", "#f29a2a", "#f2c83a", "#b04ad8", "#3aa8e8", "#e85aa0", "#e8483a", "#f29a2a", "#f2c83a", "#b04ad8", "#3aa8e8", "#e85aa0"];
  const masses = [[-78, -250, 66], [70, -250, 66], [-40, -310, 72], [44, -316, 70], [0, -360, 62], [-96, -190, 48], [96, -194, 48], [0, -230, 80]];
  return `<defs>${lg(p + "-tr", [[0, "#9a7048"], [0.55, "#7a5434"], [1, "#4a3020"]], 1, 0)}${rg(p + "-fe", [[0, "#9ad86a"], [0.6, "#5aa844"], [1, "#2e7a34"]], 0.38, 0.32, 0.7)}</defs>
    <g transform="translate(${x} ${y}) scale(${(s * (0.35 + 0.65 * pousse)).toFixed(3)})" opacity="${Math.min(1, pousse * 2).toFixed(2)}">
    <ellipse cx="0" cy="4" rx="110" ry="16" fill="#2e5a24" opacity=".25"/>
    <path d="M-24 0C-14 -60 -22 -120 -12 -180L-40 -230M-12 -180C-4 -210 6 -220 30 -240M8 -170L60 -220M18 0C10 -60 14 -120 8 -180" stroke="url(#${p}-tr)" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M-30 4C-16 -70 -20 -130 -10 -190H14C12 -120 10 -60 26 4z" fill="url(#${p}-tr)"/>
    <path d="M-8 -20C-6 -80 -10 -130 -4 -180" stroke="#b08a5a" stroke-width="3" fill="none" opacity=".6"/>
    ${masses.map(([cx, cy, r], i) => `<circle cx="${(cx + Math.sin(t * 1.1 + i) * 2).toFixed(1)}" cy="${cy}" r="${r}" fill="url(#${p}-fe)"/>`).join("")}
    ${masses.slice(0, 5).map(([cx, cy, r]) => `<path d="M${cx - r * 0.5} ${cy - r * 0.35}a${r * 0.55} ${r * 0.45} 0 0 1 ${r * 0.7} -${r * 0.25}" stroke="#c8f09a" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/>`).join("")}
    ${fr.map((c, i) => { const a = i * 2.4, rr = 50 + (i % 3) * 26, fx = Math.cos(a) * rr * 1.1, fy = -280 + Math.sin(a) * rr * 0.75; const v = entre(pousse, 0.6 + i * 0.025, 0.12);
      return v > 0 ? `<g opacity="${v.toFixed(2)}"><circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="10" fill="${c}"/><circle cx="${(fx - 3).toFixed(1)}" cy="${(fy - 3).toFixed(1)}" r="3.2" fill="#fff" opacity=".7"/><path d="M${fx.toFixed(1)} ${(fy - 10).toFixed(1)}l3 -6" stroke="#3a5a24" stroke-width="2"/></g>` : ""; }).join("")}
  </g>`;
}

/** La Jérusalem nouvelle, peinte : muraille de jaspe, douze assises de pierres précieuses, portes de perle, tours d'or. */
function villeSainte(x, y, s, t, o = {}) {
  const p = o.id || "vs", lum = o.lumiere ?? 1;
  const gemmes = ["#5ab0e0", "#e85a5a", "#5ac88a", "#f2c84a", "#b45ad8", "#4ad0c8", "#f2884a", "#7a8ae8", "#e8e05a", "#5ae0a0", "#e86ab0", "#8ad8f0"];
  const tour = (tx, h, w) => `<rect x="${tx - w / 2}" y="${-h}" width="${w}" height="${h}" fill="url(#${p}-or)"/>
    <rect x="${tx + w * 0.15}" y="${-h}" width="${w * 0.35}" height="${h}" fill="#b8862a" opacity=".35"/>
    <rect x="${tx - w / 2 - 6}" y="${-h - 12}" width="${w + 12}" height="14" rx="3" fill="#f6dc8a"/>
    <path d="M${tx - w / 2} ${-h - 12}Q${tx - w / 2} ${-h - w * 1.05} ${tx} ${-h - w * 1.25}Q${tx + w / 2} ${-h - w * 1.05} ${tx + w / 2} ${-h - 12}z" fill="url(#${p}-dome)"/>
    <path d="M${tx - w * 0.3} ${-h - 24}Q${tx - w * 0.25} ${-h - w * 0.8} ${tx - 2} ${-h - w * 1.1}" stroke="#fff8d8" stroke-width="4" fill="none" opacity=".7"/>
    <path d="M${tx} ${-h - w * 1.25}v-34" stroke="#c8962a" stroke-width="3"/><path d="M${tx} ${-h - w * 1.25 - 34}l26 8l-26 8z" fill="#fff" opacity=".95" transform="rotate(${Math.sin(t * 3 + tx) * 4} ${tx} ${-h - w * 1.25 - 30})"/>
    ${[0.3, 0.6].map((u) => `<path d="M${tx - 9} ${-h * (1 - u) + 30}v-24a9 9 0 0 1 18 0v24z" fill="#fff6d0" opacity=".9"/>`).join("")}`;
  const porte = (px, w, h) => `<path d="M${px - w / 2} 0V${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V0z" fill="url(#${p}-perle)"/>
    <path d="M${px - w / 2 + 12} 0V${-h + w / 2}a${w / 2 - 12} ${w / 2 - 12} 0 0 1 ${w - 24} 0V0z" fill="url(#${p}-dedans)"/>
    <path d="M${px - w / 2 + 3} ${-h * 0.4}V${-h + w / 2}a${w / 2 - 3} ${w / 2 - 3} 0 0 1 ${w * 0.4} -${w * 0.38}" stroke="#ffffff" stroke-width="3" fill="none" opacity=".8"/>`;
  return `<defs>
      ${lg(p + "-or", [[0, "#fbe7a0"], [0.5, "#f2cf6a"], [1, "#d8a843"]], 1, 0)}
      ${lg(p + "-dome", [[0, "#fff4c4"], [0.5, "#f2c84a"], [1, "#c8902a"]], 1, 1)}
      ${lg(p + "-jaspe", [[0, "#d8f2e6"], [0.45, "#a8dcc8"], [1, "#78b8a4"]], 0, 1)}
      ${lg(p + "-cote", [[0, "#98c8b4"], [1, "#5a9a88"]], 1, 0)}
      ${rg(p + "-perle", [[0, "#ffffff"], [0.55, "#f4eefa"], [0.8, "#e6dcf2"], [1, "#d4e6f4"]], 0.4, 0.3, 0.8)}
      ${rg(p + "-dedans", [[0, "#ffffff"], [0.6, "#fff8dc"], [1, "#f6d98a"]], 0.5, 0.7, 0.8)}
    </defs>
    <g transform="translate(${x} ${y}) scale(${s})">
    ${halo(p + "-h", 0, -260, 560, "#fffbe6", 0.85 * lum)}
    ${rayons(0, -260, t, "#ffffff", 18, 0.13 * lum, 1000)}
    <!-- édifices de l'intérieur -->
    ${[[-150, 250, 54], [-70, 320, 60], [70, 320, 60], [150, 250, 54]].map(([tx, h, w]) => tour(tx, h, w)).join("")}
    ${halo(p + "-c", 0, -300, 220, "#ffffff", 0.75 * lum)}
    <!-- côté gauche de la muraille (perspective) -->
    <path d="M-300 0L-360 -40V-210L-300 -170z" fill="url(#${p}-cote)"/>
    ${gemmes.map((c, i) => `<path d="M-300 ${-i * 5}L-360 ${-40 - i * 5}v-5L-300 ${-5 - i * 5}z" fill="${c}" opacity=".75"/>`).join("")}
    <!-- muraille de face -->
    <rect x="-300" y="-170" width="600" height="170" fill="url(#${p}-jaspe)"/>
    ${Array.from({ length: 12 }, (_, k) => `<path d="M${-300 + k * 50} -170v170" stroke="#ffffff" stroke-width="1.5" opacity=".35"/>`).join("")}
    ${gemmes.map((c, i) => `<rect x="-300" y="${-60 + i * 5}" width="600" height="5" fill="${c}" opacity=".85"/>`).join("")}
    <path d="M-300 -60h600" stroke="#ffffff" stroke-width="2" opacity=".6"/>
    ${Array.from({ length: 24 }, (_, k) => `<rect x="${-300 + k * 25}" y="-184" width="15" height="16" fill="#c4ead8"/>`).join("")}
    ${tour(-300, 240, 64)}${tour(300, 240, 64)}${tour(-120, 220, 44)}${tour(120, 220, 44)}
    ${porte(-210, 70, 130)}${porte(0, 96, 170)}${porte(210, 70, 130)}
    ${halo(p + "-p", 0, -70, 150, "#ffffff", 0.7 * lum)}
    </g>`;
}

/** Paysage peint de la terre nouvelle (sans la ville). montre : { ciel, monts, coll1, coll2, fleuve, arbres, fleurs } de 0 à 1. */
function terreNouvelle(t, m, p = "tn") {
  const g = (k) => m[k] ?? 1;
  return `<defs>
      ${lg(p + "-ciel", [[0, "#fff8e8"], [0.45, "#fdecc4"], [0.75, "#f8dca8"], [1, "#f4d09a"]])}
      ${lg(p + "-monts", [[0, "#c8cce8"], [1, "#e8e0e8"]])}
      ${lg(p + "-c1", [[0, "#b8e08a"], [1, "#7ab85a"]])}
      ${lg(p + "-c2", [[0, "#8ccc66"], [1, "#4a9a44"]])}
      ${lg(p + "-eau", [[0, "#e8fbff"], [0.3, "#a8e4f8"], [1, "#4ab4e0"]])}
      ${lg(p + "-eauX", [[0, "#3aa0d0", 0.5], [0.5, "#ffffff", 0], [1, "#3aa0d0", 0.5]], 1, 0)}
    </defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#${p}-ciel)" opacity="${g("ciel")}"/>
    ${g("monts") > 0 ? `<g opacity="${g("monts")}"><path d="M-160 600L-40 470L60 540L180 430L300 520L420 440L540 520L660 420L780 500L880 450V640H-160z" fill="url(#${p}-monts)"/>
      <path d="M180 430l-30 40l22 -6l10 16l16 -22zM660 420l-28 38l20 -4l12 14l14 -24z" fill="#ffffff" opacity=".8"/></g>` : ""}
    ${g("coll1") > 0 ? `<g opacity="${g("coll1")}"><path d="M-160 640Q20 560 200 610T540 590T880 620V1080H-160z" fill="url(#${p}-c1)"/>
      <path d="M-160 640Q20 560 200 610T540 590T880 620" stroke="#d8f4a8" stroke-width="6" fill="none" opacity=".7"/></g>` : ""}
    ${g("coll2") > 0 ? `<g opacity="${g("coll2")}"><path d="M-160 720Q120 660 360 700T880 700V1080H-160z" fill="url(#${p}-c2)"/>
      <path d="M-160 720Q120 660 360 700T880 700" stroke="#b8e88a" stroke-width="5" fill="none" opacity=".6"/>
      ${Array.from({ length: 26 }, (_, i) => touffe(hasard(i + 70) * 760 - 20, 760 + hasard(i + 90) * 300, 1 + hasard(i) * 0.6, i % 2 ? "#3a8a3a" : "#5aa84a")).join("")}</g>` : ""}
    ${g("fleuve") > 0 ? `<g opacity="${g("fleuve")}"><path d="M346 600C314 720 244 860 160 1080H560C476 860 406 720 374 600z" fill="url(#${p}-eau)"/>
      <path d="M346 600C314 720 244 860 160 1080H560C476 860 406 720 374 600z" fill="url(#${p}-eauX)"/>
      <path d="M346 600C314 720 244 860 160 1080M374 600C406 720 476 860 560 1080" stroke="#e8f8e0" stroke-width="7" fill="none" opacity=".8"/>
      ${Array.from({ length: 9 }, (_, i) => { const ph = (t * 0.3 + i / 9) % 1; const yy = 620 + ph * 460, w = 8 + ph * 200, dx = Math.sin(i * 2.1) * 40 * ph; return `<path d="M${(360 + dx - w / 2).toFixed(1)} ${yy.toFixed(1)}q${(w / 4).toFixed(1)} -5 ${(w / 2).toFixed(1)} 0t${(w / 2).toFixed(1)} 0" stroke="#ffffff" stroke-width="${(1.5 + ph * 2.5).toFixed(1)}" fill="none" opacity="${((1 - ph) * 0.85).toFixed(2)}" stroke-linecap="round"/>`; }).join("")}
      ${Array.from({ length: 8 }, (_, i) => { const ph = (t * 0.8 + hasard(i + 5)) % 1; return `<circle cx="${(300 + hasard(i + 40) * 120).toFixed(1)}" cy="${(700 + hasard(i + 60) * 300).toFixed(1)}" r="2.5" fill="#fff" opacity="${(Math.sin(ph * Math.PI) * 0.9).toFixed(2)}"/>`; }).join("")}
      ${[[150, 1010], [200, 950], [520, 960], [570, 1020]].map(([sx, sy], i) => `<ellipse cx="${sx}" cy="${sy}" rx="${16 + i * 2}" ry="9" fill="#b8b0a0"/><ellipse cx="${sx - 4}" cy="${sy - 3}" rx="${8 + i}" ry="4" fill="#e0d8c8"/>`).join("")}</g>` : ""}
    ${g("fleurs") > 0 ? `<g opacity="${g("fleurs")}">${Array.from({ length: 34 }, (_, i) => { const fx = hasard(i + 11) * 760 - 20, fy = 740 + hasard(i + 33) * 320; if (fx > 140 && fx < 580 && fy > 860 - (fx - 360) * 0) { if (Math.abs(fx - 360) < 120 + (fy - 600) * 0.5) return ""; } return fleur(fx, fy, 0.9 + hasard(i) * 0.6, ["#ffffff", "#f2a0c8", "#f6d24a", "#b8a0f0", "#f28a6a"][i % 5]); }).join("")}</g>` : ""}`;
}

/** Nuage peint : masses arrondies, sombres en haut, éclairées par en dessous. */
function nuageBeau(id, x, y, w, haut, bas, o = 1) {
  const m = [[0.12, 0.05, 0.16], [0.3, -0.1, 0.22], [0.52, -0.14, 0.2], [0.72, -0.06, 0.17], [0.88, 0.04, 0.12], [0.45, 0.05, 0.3]];
  return `<defs>${lg(id, [[0, haut], [0.55, teinte(haut, bas, 0.5)], [1, bas]])}</defs><g opacity="${o}">${m.map(([u, v, r]) => `<ellipse cx="${(x + u * w).toFixed(1)}" cy="${(y + v * w).toFixed(1)}" rx="${(r * w).toFixed(1)}" ry="${(r * w * 0.55).toFixed(1)}" fill="url(#${id})"/>`).join("")}
    <ellipse cx="${(x + w * 0.5).toFixed(1)}" cy="${(y + w * 0.07).toFixed(1)}" rx="${(w * 0.42).toFixed(1)}" ry="${(w * 0.05).toFixed(1)}" fill="${bas}" opacity=".7"/></g>`;
}
/** Colonne en volume : fût cannelé ombré, base à tores, chapiteau à volutes. */
function colonneBelle(id, x, base, h, l = 44, c = ["#7a6a4a", "#fbf3dc", "#e6d6b0", "#9a8458"]) {
  const top = base - h;
  return `<defs>${lg(id, [[0, c[0]], [0.3, c[1]], [0.65, c[2]], [1, c[3]]], 1, 0)}</defs>
    <rect x="${x - l / 2}" y="${top + 30}" width="${l}" height="${h - 56}" fill="url(#${id})"/>
    ${[0.2, 0.4, 0.6, 0.8].map((u) => `<path d="M${(x - l / 2 + l * u).toFixed(1)} ${top + 34}V${base - 30}" stroke="${c[3]}" stroke-width="2" opacity=".45"/>`).join("")}
    <rect x="${x - l / 2 - 8}" y="${base - 26}" width="${l + 16}" height="12" rx="6" fill="url(#${id})"/><rect x="${x - l / 2 - 14}" y="${base - 14}" width="${l + 28}" height="14" fill="url(#${id})"/>
    <rect x="${x - l / 2 - 4}" y="${top + 22}" width="${l + 8}" height="10" rx="5" fill="url(#${id})"/>
    <path d="M${x - l / 2 - 16} ${top + 22}q0 -14 ${l / 2 + 16} -14q${l / 2 + 16} 0 ${l / 2 + 16} 14z" fill="url(#${id})"/>
    ${[-1, 1].map((d) => `<circle cx="${x + d * (l / 2 + 10)}" cy="${top + 20}" r="9" fill="url(#${id})" stroke="${c[3]}" stroke-width="2"/><circle cx="${x + d * (l / 2 + 10)}" cy="${top + 20}" r="3.5" fill="${c[3]}"/>`).join("")}
    <rect x="${x - l / 2 - 22}" y="${top}" width="${l + 44}" height="10" fill="url(#${id})"/>`;
}
/** Créneaux à redans, à la babylonienne. */
function redans(x0, x1, y, c, p = 20) {
  const w = p * 0.72; let d = "";
  for (let x = x0; x + w <= x1 + 0.1; x += p) d += `M${x.toFixed(1)} ${y}v${(-w * 0.36).toFixed(1)}h${(w * 0.2).toFixed(1)}v${(-w * 0.28).toFixed(1)}h${(w * 0.2).toFixed(1)}v${(-w * 0.28).toFixed(1)}h${(w * 0.2).toFixed(1)}v${(w * 0.28).toFixed(1)}h${(w * 0.2).toFixed(1)}v${(w * 0.28).toFixed(1)}h${(w * 0.2).toFixed(1)}v${(w * 0.36).toFixed(1)}z`;
  return `<path d="${d}" fill="${c}"/>`;
}
/** Un lion en relief d'or (frise babylonienne), tourné vers la droite. */
const lionRelief = (x, y, s, c = "#f2cf6a") => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}">
  <path d="M-20 -8q-10 -2 -10 -12q3 6 8 7" stroke="${c}" stroke-width="2.4" fill="none"/><circle cx="-30" cy="-20" r="3"/>
  <ellipse cx="-4" cy="-6" rx="17" ry="7.5"/>
  <path d="M-18 -4l-4 11h4l4 -9M-10 -2l2 9h4l-1 -9M6 -3l-3 10h4l4 -9M12 -5l5 12h4l-3 -12"/>
  <path d="M6 -14c0 -9 8 -13 14 -11c6 2 8 8 6 14c-2 5 -8 7 -12 6c-5 -1 -8 -4 -8 -9z" opacity=".85"/>
  <path d="M20 -15h8l2 4l-3 4h-7z"/><path d="M8 -18q6 -4 12 0M7 -12q6 -3 12 1M9 -6q5 -2 10 2" stroke="#1e3e78" stroke-width="1.2" fill="none" opacity=".6"/>
  <circle cx="24" cy="-13" r="1.2" fill="#1e3e78"/></g>`;
const rosette = (x, y, r, c = "#fbf3dc") => `<g transform="translate(${x} ${y})">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx="0" cy="${-r * 0.55}" rx="${r * 0.22}" ry="${r * 0.45}" fill="${c}" transform="rotate(${a})"/>`).join("")}<circle r="${r * 0.3}" fill="#e8b84a"/></g>`;
/** Bloc bâti en volume : face avant, flanc droit éclairé, briques, pilastres, redans. */
function bati(x, base, w, h, o = {}) {
  const d = o.prof ?? 26, x0 = x - w / 2, x1 = x + w / 2, y = base - h;
  const pil = o.pilastres ?? 22;
  return `<path d="M${x1} ${base}l${d} ${-d * 0.55}V${y - d * 0.55}l${-d} ${d * 0.55}z" fill="url(#bb-cote)"/>
    <rect x="${x0}" y="${y}" width="${w}" height="${h}" fill="url(#${o.face || "bb-face"})"/>
    <rect x="${x0}" y="${y}" width="${w}" height="${h}" fill="url(#bb-brique)"/>
    ${pil ? Array.from({ length: Math.floor(w / pil) }, (_, k) => `<rect x="${(x0 + 6 + k * pil).toFixed(1)}" y="${y + 14}" width="5" height="${h - 14}" fill="#3a2410" opacity=".14"/><rect x="${(x0 + 11 + k * pil).toFixed(1)}" y="${y + 14}" width="2" height="${h - 14}" fill="#fff4d8" opacity=".25"/>`).join("") : ""}
    <rect x="${x0}" y="${y}" width="${w}" height="7" fill="#f6dcae"/>
    <path d="M${x0} ${y}l${d} ${-d * 0.55}H${x1 + d}l${-d} ${d * 0.55}z" fill="#f4d8a6"/>
    ${o.redans !== false ? redans(x0, x1, y, o.cRedans || "#d8b07a", 16) : ""}`;
}
/** Palmier peint : stipe annelé, palmes à folioles, régimes de dattes. */
function palmier(x, y, t, s = 1, graine = 0) {
  const b = Math.sin(t * 1.2 + graine) * 3, H = 300, pen = 18 * Math.sin(graine * 3.1);
  const sx = x + pen, sy = y - H;
  const stipe = `<path d="M${x - 10} ${y}Q${x - 6 + pen * 0.4} ${y - H * 0.5} ${sx - 5} ${sy}H${sx + 5}Q${x + 6 + pen * 0.4} ${y - H * 0.5} ${x + 10} ${y}z" fill="url(#bb-stipe)"/>
    ${Array.from({ length: 16 }, (_, k) => { const u = k / 16, cx = x + pen * u * u, cy = y - H * u; return `<path d="M${(cx - 9 + u * 4).toFixed(1)} ${cy.toFixed(1)}q${(9 - u * 4).toFixed(1)} 5 ${(18 - u * 8).toFixed(1)} 0" stroke="#5a4228" stroke-width="2" fill="none" opacity=".55"/>`; }).join("")}`;
  const palmes = [-168, -140, -112, -80, -50, -20, 10, -95].map((a, i) => {
    const r = (a * Math.PI) / 180, L = 120 + (i % 3) * 14;
    const ex = sx + Math.cos(r) * L, ey = sy + Math.sin(r) * L * 0.6 + 50 + b * (1 + i * 0.1);
    const cx = sx + Math.cos(r) * L * 0.5, cy = sy + Math.sin(r) * L * 0.5 - 30;
    let f = "";
    for (let k = 1; k <= 11; k++) {
      const u = k / 12, px = (1 - u) * (1 - u) * sx + 2 * u * (1 - u) * cx + u * u * ex, py = (1 - u) * (1 - u) * sy + 2 * u * (1 - u) * cy + u * u * ey;
      const tx = 2 * (1 - u) * (cx - sx) + 2 * u * (ex - cx), ty = 2 * (1 - u) * (cy - sy) + 2 * u * (ey - cy), n = Math.hypot(tx, ty);
      const l = 30 * (1 - u * 0.55), nx = -ty / n, ny = tx / n;
      f += `M${px.toFixed(1)} ${py.toFixed(1)}l${((nx + tx / n * 0.6) * l).toFixed(1)} ${(Math.abs(ny) * l * 0.6 + l * 0.5).toFixed(1)}M${px.toFixed(1)} ${py.toFixed(1)}l${((-nx + tx / n * 0.6) * l).toFixed(1)} ${(Math.abs(ny) * l * 0.6 + l * 0.5).toFixed(1)}`;
    }
    return `<path d="${f}" stroke="${i % 2 ? "#3e6a30" : "#5a8a40"}" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M${sx} ${sy}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="#6a8a3a" stroke-width="4" fill="none"/>`;
  }).join("");
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})">${stipe}
    ${[[-12, 22], [10, 26], [-2, 30]].map(([dx, dy]) => `<g transform="translate(${sx + dx} ${sy + dy})">${[0, 1, 2, 3, 4, 5].map((k) => `<circle cx="${(k % 3) * 6 - 6}" cy="${Math.floor(k / 3) * 6}" r="4" fill="#b8642a"/>`).join("")}</g>`).join("")}
    ${palmes}<circle cx="${sx}" cy="${sy}" r="9" fill="#4a6a2a"/></g>`;
}
/** Les jardins suspendus : terrasses à arcades, verdure débordante, lianes. */
function jardins(x, t) {
  const ter = [[250, 78], [196, 70], [140, 66]];
  let base = 700, out = "";
  ter.forEach(([w, h], k) => {
    const y = base - h, x0 = x - w / 2;
    out += bati(x, base, w, h, { pilastres: 0, redans: false, prof: 22 });
    out += Array.from({ length: Math.floor(w / 34) }, (_, a) => `<path d="M${x0 + 10 + a * 34} ${base - 4}v-${h * 0.5}a12 12 0 0 1 24 0v${h * 0.5}z" fill="#3a2614"/><path d="M${x0 + 10 + a * 34} ${base - 4}v-${h * 0.5}a12 12 0 0 1 6 -10" stroke="#f6dcae" stroke-width="2" fill="none" opacity=".6"/>`).join("");
    out += Array.from({ length: Math.ceil(w / 22) + 1 }, (_, a) => { const cx = x0 - 4 + a * 22, r = 13 + hasard(a + k * 9) * 9; return `<circle cx="${cx}" cy="${y - 4}" r="${r.toFixed(1)}" fill="${a % 2 ? "#2e5226" : "#3a6230"}"/><ellipse cx="${(cx - r * 0.3).toFixed(1)}" cy="${(y - 4 - r * 0.45).toFixed(1)}" rx="${(r * 0.45).toFixed(1)}" ry="${(r * 0.28).toFixed(1)}" fill="#5a8a40" opacity=".8"/>`; }).join("");
    out += Array.from({ length: Math.floor(w / 30) }, (_, a) => { const vx = x0 + 14 + a * 30 + hasard(a + k) * 10, L = 20 + hasard(a * 3 + k) * (h * 0.6), sw = Math.sin(t * 1.3 + a) * 2;
      return `<path d="M${vx.toFixed(1)} ${y}q${(6 + sw).toFixed(1)} ${(L / 2).toFixed(1)} ${sw.toFixed(1)} ${L.toFixed(1)}" stroke="#3e6a30" stroke-width="3" fill="none"/>${[0.3, 0.6, 0.9].map((u) => `<ellipse cx="${(vx + 4 + sw * u).toFixed(1)}" cy="${(y + L * u).toFixed(1)}" rx="4" ry="2.5" fill="#5a8a40"/>`).join("")}`; }).join("");
    base = y;
  });
  out += [[-44, 0.75], [40, 0.7]].map(([dx, s]) => `<path d="M${x + dx} ${base}c-14 -40 -10 -110 0 -150c10 40 14 110 0 150z" fill="#2e5226" transform="scale(1 ${s}) translate(0 ${base / s - base})"/>`).join("");
  return out + palmier(x + 4, base + 6, t, 0.42, 4);
}

/** Babylone : la grande ville, de loin. eff : 0 (debout) → 1 (effondrée). */
function babylone(t, eff = 0) {
  const tombe = (i) => clamp(eff * 1.7 - i * 0.1);
  const bloc = (i, x, base, contenu) => { const u = tombe(i); return `<g transform="translate(0 ${(u * 120).toFixed(1)}) rotate(${((i % 2 ? 1 : -1) * u * 12).toFixed(1)} ${x} ${base})" opacity="${(1 - u * 0.35).toFixed(2)}">${contenu}</g>`; };
  const defs = `<defs>${lg("bb-face", [[0, "#e2bc86"], [1, "#a47a48"]])}${lg("bb-cote", [[0, "#f6d8a4"], [1, "#c89a62"]])}
    ${lg("bb-bleu", [[0, "#4a7ac8"], [0.6, "#2c56a0"], [1, "#1e3e78"]])}${lg("bb-bleuC", [[0, "#6a94d8"], [1, "#3a62a8"]])}
    ${lg("bb-stipe", [[0, "#7a5a38"], [0.5, "#a8845a"], [1, "#6a4a2c"]], 1, 0)}${lg("bb-loin", [[0, "#e8c8a0"], [1, "#d0a878"]])}
    ${rg("bb-porte", [[0, "#ffcf7a"], [0.5, "#8a4a1a"], [1, "#2a1608"]], 0.5, 0.85, 0.8)}
    <pattern id="bb-brique" width="14" height="9" patternUnits="userSpaceOnUse"><path d="M0 8.5H14M7 0V4.5M0 4.5H14M0 4.5V8.5" stroke="#3a2410" stroke-width=".8" opacity=".16" fill="none"/></pattern>
    <pattern id="bb-email" width="12" height="8" patternUnits="userSpaceOnUse"><path d="M0 7.5H12M6 0V3.75M0 3.75H12M0 3.75V7.5" stroke="#0e2248" stroke-width=".9" opacity=".35" fill="none"/></pattern></defs>`;
  // la ville lointaine, dans la brume
  const loin = `<g opacity=".75">${[[-140, 90], [-60, 120], [20, 80], [470, 110], [560, 70], [640, 130], [730, 90], [820, 110]].map(([x, h], i) => `<rect x="${x}" y="${700 - h}" width="${70 + (i % 3) * 14}" height="${h}" fill="url(#bb-loin)"/>${redans(x, x + 70 + (i % 3) * 14, 700 - h, "#e0bc90", 12)}<rect x="${x + 20}" y="${700 - h + 26}" width="8" height="14" fill="#a8845a" opacity=".5"/>`).join("")}</g>`;
  // la ziggourat (Etemenanki)
  const etages = [[350, 74], [292, 66], [236, 62], [184, 58], [136, 54]];
  let y = 700, zig = "";
  etages.forEach(([w, h], k) => { zig += bati(360, y, w, h, { pilastres: 18, prof: 30 - k * 2 }); y -= h; });
  zig += `<path d="M322 700L340 ${700 - 74 - 66 - 62}H380L398 700z" fill="#b8844a"/><path d="M392 700L376 498H380L398 700z" fill="#7a5430" opacity=".5"/>
    ${Array.from({ length: 26 }, (_, k) => { const yy = 700 - k * 8, u = k * 8 / 202; return `<path d="M${(322 + 18 * u).toFixed(1)} ${yy}H${(398 - 18 * u).toFixed(1)}" stroke="#5a3a1a" stroke-width="2" opacity=".7"/><path d="M${(322 + 18 * u).toFixed(1)} ${yy - 2}H${(398 - 18 * u).toFixed(1)}" stroke="#f6dcae" stroke-width="1.2" opacity=".5"/>`; }).join("")}
    <path d="M322 700L340 498" stroke="#f6dcae" stroke-width="3"/>
    <path d="M405 ${y}l24 -13V${y - 82}l-24 13z" fill="url(#bb-bleuC)"/>
    <rect x="315" y="${y - 70}" width="90" height="70" fill="url(#bb-bleu)"/><rect x="315" y="${y - 70}" width="90" height="70" fill="url(#bb-email)"/>
    <rect x="311" y="${y - 78}" width="98" height="10" fill="#e8c34a"/>${redans(311, 409, y - 78, "#e8c34a", 14)}
    <path d="M348 ${y}v-34a12 12 0 0 1 24 0v34z" fill="#1a1208"/>${rosette(330, y - 44, 9)}${rosette(390, y - 44, 9)}`;
  // grand palais (à droite)
  const palais = `${bati(610, 700, 230, 220, { pilastres: 24 })}
    <rect x="495" y="508" width="230" height="30" fill="url(#bb-bleu)"/><rect x="495" y="508" width="230" height="30" fill="url(#bb-email)"/>
    ${Array.from({ length: 9 }, (_, k) => rosette(510 + k * 25, 523, 9)).join("")}
    ${[0, 1, 2, 3, 4].map((k) => `<rect x="${528 + k * 40}" y="570" width="16" height="130" fill="#f2dcb4"/><rect x="${526 + k * 40}" y="562" width="20" height="10" fill="#fbe8c4"/><rect x="${540 + k * 40}" y="572" width="4" height="128" fill="#a47a48" opacity=".5"/>`).join("")}
    ${[0, 1, 2, 3].map((k) => `<path d="M${548 + k * 40} 700v-96a10 10 0 0 1 20 0v96z" fill="#2a1a0c" opacity=".85"/>`).join("")}`;
  const palaisG = `${bati(-70, 700, 200, 170, { pilastres: 20 })}<rect x="-170" y="560" width="200" height="22" fill="url(#bb-bleu)"/>${Array.from({ length: 8 }, (_, k) => rosette(-156 + k * 25, 571, 7)).join("")}`;
  // la muraille et la porte d'Ishtar
  const tours = [-110, 20, 470, 600, 730, 860];
  const muraille = `<rect x="-160" y="650" width="1040" height="125" fill="url(#bb-face)"/><rect x="-160" y="650" width="1040" height="125" fill="url(#bb-brique)"/>
    <rect x="-160" y="650" width="1040" height="6" fill="#f6dcae"/>${redans(-160, 880, 650, "#d8b07a", 18)}
    ${tours.map((x) => `<rect x="${x - 26}" y="618" width="52" height="157" fill="url(#bb-cote)"/><rect x="${x - 26}" y="618" width="52" height="157" fill="url(#bb-brique)"/><rect x="${x + 16}" y="618" width="10" height="157" fill="#7a5430" opacity=".3"/>${redans(x - 26, x + 26, 618, "#e8c490", 13)}<path d="M${x - 5} 680v-18a5 5 0 0 1 10 0v18z" fill="#2a1a0c"/>`).join("")}`;
  const lions = (x0, x1, yy, s) => Array.from({ length: Math.floor((x1 - x0) / (50 * s)) }, (_, k) => lionRelief(x0 + 26 * s + k * 50 * s, yy, s)).join("");
  const ishtar = `<g>
    ${[[160, 540], [320, 540]].map(([x, top]) => `<rect x="${x - 34}" y="${top}" width="68" height="${775 - top}" fill="url(#bb-bleu)"/><rect x="${x - 34}" y="${top}" width="68" height="${775 - top}" fill="url(#bb-email)"/>
      <rect x="${x + 22}" y="${top}" width="12" height="${775 - top}" fill="#0e2248" opacity=".35"/><rect x="${x - 34}" y="${top}" width="6" height="${775 - top}" fill="#8ab0e8" opacity=".5"/>
      <rect x="${x - 38}" y="${top - 6}" width="76" height="10" fill="#e8c34a"/>${redans(x - 38, x + 38, top - 6, "#3a62a8", 15)}
      ${lions(x - 34, x + 34, top + 50, 0.62)}${lions(x - 34, x + 34, top + 120, 0.62)}${lions(x - 34, x + 34, top + 190, 0.62)}
      ${[top + 80, top + 150].map((yy) => `<rect x="${x - 34}" y="${yy}" width="68" height="4" fill="#e8c34a"/>`).join("")}`).join("")}
    <rect x="194" y="585" width="92" height="190" fill="url(#bb-bleuC)"/><rect x="194" y="585" width="92" height="190" fill="url(#bb-email)"/>
    <rect x="190" y="579" width="100" height="9" fill="#e8c34a"/>${redans(190, 290, 579, "#3a62a8", 14)}
    ${Array.from({ length: 4 }, (_, k) => rosette(206 + k * 23, 603, 8)).join("")}
    <path d="M206 775V672a34 34 0 0 1 68 0V775z" fill="#e8c34a"/><path d="M212 775V674a28 28 0 0 1 56 0V775z" fill="url(#bb-porte)"/>
    ${flamme(190, 690, 0.55, t, 1)}${flamme(290, 690, 0.55, t, 2)}
    ${halo("bb-t1", 190, 680, 40, "#ffcf7a", 0.6)}${halo("bb-t2", 290, 680, 40, "#ffcf7a", 0.6)}</g>`;
  const fumees = eff > 0 ? Array.from({ length: 14 }, (_, i) => { const ph = (t * 0.22 + i / 14) % 1; const cx = -60 + (i % 7) * 140 + Math.sin(t * 0.7 + i) * 30, cy = 720 - ph * 620, r = 50 + ph * 110;
    return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#bb-fum)" opacity="${(eff * 0.85 * (1 - ph) * Math.min(1, ph * 5)).toFixed(2)}"/>`; }).join("") : "";
  return `${defs}<defs>${rg("bb-fum", [[0, "#4a4440"], [0.6, "#3a3430", 0.8], [1, "#3a3430", 0]])}</defs>
    ${loin}
    ${bloc(5, -70, 700, palaisG)}
    ${bloc(1, 120, 700, jardins(110, t))}
    ${bloc(3, 360, 700, zig)}
    ${bloc(2, 610, 700, palais)}
    ${bloc(4, 360, 775, muraille + ishtar)}
    ${eff < 0.4 ? [[-40, 800, 0.95, 1], [452, 786, 0.6, 2], [745, 805, 1.0, 3]].map(([x, yy, s, g]) => palmier(x, yy, t, s, g)).join("") : ""}
    ${fumees}
    ${eff > 0 ? [[60, 760], [300, 770], [430, 765], [640, 770]].map(([x, yy], i) => feu("bf" + i, x, yy, t, 1.3 * eff, eff)).join("") : ""}`;
}
/** Le cheval blanc, peint. pas : phase du galop. id : préfixe des dégradés. */
function cheval(x, y, s, sens, pas, id = "chv", robe = ["#ffffff", "#e8e4dc", "#b8b2a6"]) {
  const jambe = (hx, hy, ph, loin) => {
    const a1 = Math.sin(ph) * 0.65, a2 = a1 - 0.2 - Math.max(0, Math.sin(ph + 1.2)) * 1.1;
    const kx = hx + Math.sin(a1) * 66, ky = hy + Math.cos(a1) * 66, fx = kx + Math.sin(a2) * 60, fy = ky + Math.cos(a2) * 60;
    const c = loin ? robe[2] : robe[1];
    return `<path d="M${hx} ${hy}L${kx.toFixed(1)} ${ky.toFixed(1)}" stroke="${c}" stroke-width="26" stroke-linecap="round"/><path d="M${kx.toFixed(1)} ${ky.toFixed(1)}L${fx.toFixed(1)} ${fy.toFixed(1)}" stroke="${c}" stroke-width="13" stroke-linecap="round"/>
      <circle cx="${kx.toFixed(1)}" cy="${ky.toFixed(1)}" r="9" fill="${c}"/><path d="M${(fx - 9).toFixed(1)} ${(fy - 2).toFixed(1)}h18l2 9h-22z" fill="#6a645a"/><path d="M${(fx - 8).toFixed(1)} ${(fy - 10).toFixed(1)}q8 -4 16 0v8h-16z" fill="#f4f0e8" opacity=".8"/>`;
  };
  const ondule = (k) => Math.sin(pas * 0.5 + k) * 6;
  return `<defs>${rg(id + "-c", [[0, robe[0]], [0.65, robe[1]], [1, robe[2]]], 0.45, 0.3, 0.75)}${lg(id + "-cr", [[0, "#fbf8f0"], [1, "#d8d2c4"]], 1, 0)}</defs>
    <g transform="translate(${x} ${y}) scale(${s * sens} ${s})">
    ${jambe(-80, -128, pas + Math.PI, true)}${jambe(84, -128, pas + 0.6, true)}
    <path d="M-108 -160C-150 -150 ${-176 + ondule(1)} -110 ${-190 + ondule(2)} -40C${-170 + ondule(2)} -80 -150 -120 -112 -140z" fill="url(#${id}-cr)"/>
    ${[0, 1, 2].map((k) => `<path d="M-110 -152C-146 -140 ${-168 + ondule(k)} -100 ${-182 + ondule(k + 1) - k * 4} -48" stroke="#c8c2b4" stroke-width="2" fill="none" opacity=".7"/>`).join("")}
    <path d="M-112 -150C-112 -200 -40 -212 30 -206C84 -202 118 -188 124 -158C130 -126 110 -102 70 -98C20 -94 -60 -94 -96 -106C-114 -114 -114 -134 -112 -150z" fill="url(#${id}-c)"/>
    <path d="M70 -196C92 -244 122 -284 150 -304L190 -282C174 -248 150 -196 128 -146C112 -150 84 -170 70 -196z" fill="url(#${id}-c)"/>
    <path d="M148 -306C164 -324 192 -322 202 -306L252 -246C260 -232 252 -218 236 -220L214 -224C198 -238 174 -260 158 -276z" fill="url(#${id}-c)"/>
    <path d="M160 -306l-3 -30l18 23zM176 -312l2 -28l12 25z" fill="${robe[1]}"/>
    <path d="M90 -150q20 -30 10 -60M-80 -170q30 10 40 50M-20 -110q40 8 80 2" stroke="${robe[2]}" stroke-width="3" fill="none" opacity=".55"/>
    ${Array.from({ length: 9 }, (_, k) => { const u = k / 8, mx = 156 - u * 78, my = -304 + u * 112; return `<path d="M${mx.toFixed(1)} ${my.toFixed(1)}q${(-24 + ondule(k)).toFixed(1)} 6 ${(-38 + ondule(k + 2)).toFixed(1)} ${(26 + k).toFixed(1)}" stroke="${k % 2 ? "#e8e2d6" : "#d0c8b8"}" stroke-width="9" fill="none" stroke-linecap="round"/>`; }).join("")}
    <ellipse cx="204" cy="-284" rx="6" ry="5" fill="#1a1612"/><circle cx="206" cy="-286" r="1.8" fill="#fff"/><ellipse cx="246" cy="-232" rx="4" ry="3" fill="#6a645a"/>
    <path d="M168 -296L250 -236M196 -310L214 -224M236 -226q-80 30 -150 40" stroke="#d8a840" stroke-width="5" fill="none"/>${[[168, -296], [214, -226]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="5" fill="#f2cf6a"/>`).join("")}
    <path d="M-40 -208C-10 -214 40 -214 66 -204L70 -150C30 -140 -10 -140 -44 -150z" fill="#a81e24"/><path d="M-44 -150C-10 -140 30 -140 70 -150" stroke="#f2cf6a" stroke-width="6" fill="none"/>
    ${[-30, -6, 18, 42, 62].map((fx) => `<path d="M${fx} -146v12" stroke="#f2cf6a" stroke-width="3"/>`).join("")}
    ${jambe(-60, -124, pas + Math.PI + 0.5, false)}${jambe(64, -124, pas, false)}
    </g>`;
}
/** Un cavalier des armées du ciel (petit, de loin), en lin blanc. */
function cavalierLoin(x, y, s, pas, k) {
  const b = Math.sin(pas * 2) * 4;
  return `${cheval(x, y + b * 0, s, -1, pas, "ca" + k)}
    <g transform="translate(${x} ${y - 190 * s + b * s}) scale(${s})">
      <path d="M-30 30C-34 -30 -20 -80 0 -86C20 -80 30 -30 34 30z" fill="#fbfaf4"/><path d="M-30 30C-10 40 14 40 34 30" stroke="#d8d2c4" stroke-width="4" fill="none"/>
      <path d="M-4 -60L-60 -30" stroke="#fbfaf4" stroke-width="14" stroke-linecap="round"/>
      <circle cx="0" cy="-106" r="22" fill="${["#8a5a3a", "#6a4028", "#a87048"][k % 3]}"/><path d="M-22 -110q22 -30 44 0q-4 -22 -22 -24q-18 2 -22 24z" fill="#2a1a10"/></g>`;
}
/** Le relais : un extrait d'une vidéo précédente (images pré-calculées). */
const BASE_CLIPS = () => "../" + TL.lignes[0].fichier.replace(/[^/]*$/, "") + "clips/";
function extrait(id, u, x, y, w, rot, a, jour) {
  if (a <= 0) return "";
  const n = clamp(Math.floor(u * 15) + 1, 1, 83), h = w * 608 / 540;
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)})">
    <rect x="${-w / 2 - 10}" y="${-h / 2 - 10}" width="${w + 20}" height="${h + 20}" rx="10" fill="#000" opacity=".25" transform="translate(6 8)"/>
    <rect x="${-w / 2 - 10}" y="${-h / 2 - 10}" width="${w + 20}" height="${h + 20}" rx="10" fill="#fbf3dc"/>
    <image href="${BASE_CLIPS()}${id}/${String(n).padStart(3, "0")}.jpg" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" preserveAspectRatio="none"/>
    <rect x="${-w / 2 - 4}" y="${-h / 2 - 4}" width="${w + 8}" height="${h + 8}" rx="6" fill="none" stroke="${OR}" stroke-width="${Math.max(2, w / 90).toFixed(1)}"/>
    ${jour ? `<g transform="translate(${-w / 2 + 14} ${-h / 2 + 14})"><rect width="${w / 4.2}" height="${w / 13}" rx="${w / 26}" fill="#03615d"/><text x="${w / 8.4}" y="${w / 18}" text-anchor="middle" ${SANS} font-weight="700" font-size="${(w / 24).toFixed(1)}" fill="#fff">${jour}</text></g>` : ""}
  </g>`;
}

// ---------------------------------------------------------------- 1. Babylone la grande (noir et blanc)
SCENES.babylone = (ctx) => {
  const t = ctx.t, l1 = LG(ctx, 1), l2 = LG(ctx, 2);
  const marche = entre(l1, -0.4, 0.8) * (1 - entre(l2, -0.4, 0.8)), reine = entre(l2, -0.4, 0.8);
  const ville = `${ciel("bb", [[0, "#2e2a3a"], [0.25, "#6a5060"], [0.5, "#c88a6a"], [0.66, "#f4c48a"], [1, "#f8d8a0"]])}
    ${astre("bb-s", 540, 300, 54, "#fff6dc", "#ffc87a", 0.7)}${halo("bb-g", 540, 320, 380, "#ffd8a0", 0.4)}
    ${nuageBeau("bb-n1", -40 + ((t * 5) % 80), 200, 420, "#4a3a4a", "#e8a878", 0.9)}${nuageBeau("bb-n2", 420 + ((t * 4) % 60), 150, 380, "#4a3a4a", "#f0b888", 0.85)}
    ${nuageBeau("bb-n3", 200 + ((t * 6) % 70), 370, 300, "#7a5a5a", "#ffd0a0", 0.7)}${nuageBeau("bb-n4", -120 + ((t * 3) % 50), 420, 280, "#7a5a5a", "#ffd0a0", 0.6)}
    ${oiseaux(t, 3, 300, "#3a3030", 30, 0.8)}
    ${babylone(t, 0)}
    <defs>${lg("bb-eau", [[0, "#c8a888"], [0.3, "#8aa0a8"], [1, "#4a6a7a"]])}${lg("bb-rive", [[0, "#d8b888"], [1, "#a88458"]])}</defs>
    <rect x="-160" y="770" width="1040" height="80" fill="url(#bb-eau)"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M${(520 + Math.sin(t * 2 + i * 1.7) * 30 - (12 - i) * 3).toFixed(1)} ${778 + i * 6}h${(30 + (12 - i) * 6).toFixed(1)}" stroke="#ffe8c0" stroke-width="2.5" opacity="${(0.7 - i * 0.04).toFixed(2)}" stroke-linecap="round"/>`).join("")}
    ${[0, 1, 2].map((i) => bateau(100 + i * 230 + Math.sin(t * 0.4 + i) * 8, 812, 0.45, t, "#efe2c4", "#6b4426", i)).join("")}
    <path d="M-160 850q200 -14 420 -4t460 4v300H-160z" fill="url(#bb-rive)"/>
    <path d="M-160 850q200 -14 420 -4t460 4" stroke="#f0d8a8" stroke-width="4" fill="none" opacity=".7"/>
    ${[[-10, 870], [40, 880], [640, 876], [700, 866]].map(([x, y], i) => touffe(x, y, 1.6, i % 2 ? "#5a6a3a" : "#6a7a44")).join("")}`;
  const mdefs = `<defs>${lg("mc-bois", [[0, "#5a3d25"], [0.5, "#8a6440"], [1, "#4a3020"]], 1, 0)}${lg("mc-bois2", [[0, "#7a5535"], [1, "#4a3020"]])}
    ${lg("mc-pli", [[0, "#ffffff", 0.25], [0.6, "#ffffff", 0], [1, "#000000", 0.2]])}${lg("mc-or", [[0, "#fff0a8"], [0.45, "#f2c84a"], [1, "#a8741e"]], 1, 1)}
    ${lg("mc-arg", [[0, "#7e8690"], [0.35, "#f4f6f8"], [0.6, "#c0c6cc"], [1, "#6a727a"]], 1, 0)}${lg("mc-mur", [[0, "#5a4a5a"], [0.4, "#c88a6a"], [0.75, "#f0c890"], [1, "#f0c890"]])}${lg("mc-fac", [[0, "#d8b07a"], [1, "#a07850"]])}</defs>`;
  const etal = (x, c1, c2, marchandise, suspendu = "") => `<g transform="translate(${x} 770)">
    <ellipse cx="0" cy="120" rx="104" ry="12" fill="#000" opacity=".2"/>
    <rect x="-90" y="-198" width="9" height="318" fill="url(#mc-bois)"/><rect x="81" y="-198" width="9" height="318" fill="url(#mc-bois)"/>
    <path d="M-104 -150H104L96 -60H-96z" fill="#000" opacity=".12"/>
    ${suspendu}
    ${Array.from({ length: 8 }, (_, i) => { const tx0 = -84 + 21 * i, bx0 = -104 + 26 * i, c = i % 2 ? c2 : c1; return `<path d="M${tx0} -202H${tx0 + 21}L${bx0 + 26} -150H${bx0}z" fill="${c}"/><path d="M${bx0} -150.5a13 13 0 0 0 26 0z" fill="${c}"/>`; }).join("")}
    <path d="M-84 -202H84L104 -150H-104z" fill="url(#mc-pli)"/><path d="M-88 -203H88" stroke="#4a3020" stroke-width="7" stroke-linecap="round"/>
    <rect x="-94" y="-8" width="188" height="14" rx="3" fill="#a07448"/><rect x="-94" y="-8" width="188" height="4" rx="2" fill="#d0a474"/>
    <rect x="-86" y="6" width="172" height="114" fill="url(#mc-bois2)"/><rect x="-86" y="6" width="172" height="12" fill="#000" opacity=".22"/>
    ${[-43, 0, 43].map((px) => `<path d="M${px} 18v102" stroke="#2a1a0c" stroke-width="2" opacity=".5"/>`).join("")}
    ${[-64, 22].map((px) => `<path d="M${px} 50q10 4 20 0M${px + 6} 86q10 -4 18 2" stroke="#2a1a0c" stroke-width="1.4" fill="none" opacity=".4"/>`).join("")}
    ${marchandise}</g>`;
  const piece = (x, y, r = 11) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.42}" fill="url(#mc-or)" stroke="#8a5e18" stroke-width="1"/><path d="M${x - r * 0.5} ${y - 1}q${r * 0.5} -3 ${r} 0" stroke="#fff6c8" stroke-width="1.4" fill="none"/>`;
  const vase = (x, y, h, f) => `<path d="M${x - h * 0.12} ${y - h}h${h * 0.24}l-${h * 0.04} ${h * 0.12}q${h * 0.32} ${h * 0.18} ${h * 0.22} ${h * 0.6}q-${h * 0.06} ${h * 0.2} -${h * 0.2} ${h * 0.28}h-${h * 0.12}q-${h * 0.14} -${h * 0.08} -${h * 0.2} -${h * 0.28}q-${h * 0.1} -${h * 0.42} ${h * 0.22} -${h * 0.6}z" fill="url(#${f})" stroke="#2a2a2a" stroke-opacity=".25"/>`;
  const or = `${[[-70, -14], [-48, -14], [-26, -14], [-59, -22], [-37, -22], [-48, -30], [-62, -8], [-34, -8]].map(([px, py]) => piece(px, py)).join("")}
    <g transform="translate(16 -8)"><rect x="-22" y="-34" width="56" height="34" rx="3" fill="#6b4426"/><path d="M-22 -34l6 -26h48l-6 26z" fill="#8a5a30"/>
      <rect x="-22" y="-24" width="56" height="5" fill="#e8c34a"/><rect x="-22" y="-8" width="56" height="5" fill="#e8c34a"/>
      ${piece(-8, -36, 8)}${piece(8, -38, 8)}${piece(22, -36, 8)}${halo("mc-h", 6, -40, 40, "#fff2b0", 0.5)}</g>
    ${vase(70, -8, 62, "mc-or")}`;
  const argent = `${vase(-56, -8, 70, "mc-arg")}${vase(0, -8, 54, "mc-arg")}
    ${[34, 64].map((px) => `<circle cx="${px}" cy="-34" r="26" fill="url(#mc-arg)"/><circle cx="${px}" cy="-34" r="17" fill="none" stroke="#6a727a" stroke-width="2" opacity=".6"/><circle cx="${px - 8}" cy="-42" r="5" fill="#fff" opacity=".8"/>`).join("")}`;
  const rouleau_ = (x, y, w, c) => `<rect x="${x - w / 2}" y="${y - 22}" width="${w}" height="22" rx="11" fill="${c}"/><path d="M${x - w / 2 + 8} ${y - 16}h${w - 16}" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/><ellipse cx="${x + w / 2 - 6}" cy="${y - 11}" rx="7" ry="11" fill="${teinte(c, "#000", 0.15)}"/><path d="M${x + w / 2 - 6} ${y - 11}m-3 0a3 4 0 1 1 3 4" stroke="#fff" stroke-width="1.2" fill="none" opacity=".6"/>`;
  const soie = `${rouleau_(-30, -8, 96, "#e8d8f0")}${rouleau_(40, -8, 70, "#f0e0c0")}${rouleau_(-14, -30, 90, "#d0e4f0")}${rouleau_(30, -52, 76, "#f4d0d8")}`;
  const voile = (x0, w, c, L) => `<path d="M${x0} -150h${w}v${L}q-${w * 0.25} 10 -${w * 0.5} 0t-${w * 0.5} 0z" fill="${c}"/>${[0.25, 0.5, 0.75].map((u) => `<path d="M${x0 + w * u} -146v${L - 6}" stroke="#000" stroke-width="3" opacity=".14"/>`).join("")}<path d="M${x0 + 3} -146v${L - 6}" stroke="#fff" stroke-width="2" opacity=".3"/>`;
  const pourpreP = `${voile(-80, 46, "#7a2a6a", 120)}${voile(-28, 40, "#5a1a4a", 100)}${voile(22, 50, "#8a3a7a", 128)}`;
  const pourpre = `${[[-50, "#5a1a4a"], [0, "#7a2a6a"], [50, "#4a1a3a"]].map(([px, c]) => `<path d="M${px - 16} -8q-8 -30 6 -42h20q14 12 6 42z" fill="#a8744a"/><ellipse cx="${px}" cy="-50" rx="11" ry="4" fill="${c}"/><path d="M${px - 10} -40q2 14 0 20" stroke="${c}" stroke-width="4" fill="none"/>`).join("")}`;
  const facades = `${dallage(770, 1080, "#c8b08a", "#a8916c")}
    <rect x="-160" y="-100" width="1040" height="870" fill="url(#mc-mur)"/>
    ${[[-120, 160], [60, 240], [250, 190], [440, 250], [620, 180], [790, 220]].map(([x, h], i) => `<rect x="${x - 90}" y="${560 - h - 200}" width="180" height="${h + 200}" fill="url(#mc-fac)"/><rect x="${x - 90}" y="${560 - h - 200}" width="180" height="${h + 200}" fill="${["#000", "#fff", "#000"][i % 3]}" opacity=".08"/><rect x="${x - 90}" y="${560 - h - 200}" width="180" height="${h + 200}" fill="url(#bb-brique)"/>
      <rect x="${x - 90}" y="${560 - h - 200}" width="180" height="10" fill="#f2dcb4"/>${redans(x - 90, x + 90, 560 - h - 200, "#e8cc9e", 16)}
      ${[-50, 0, 50].map((dx) => `<path d="M${x + dx - 13} ${560 - h - 120}v-34a13 13 0 0 1 26 0v34z" fill="#4a3020"/><path d="M${x + dx - 17} ${560 - h - 118}h34v6h-34z" fill="#a07448"/>`).join("")}
      <rect x="${x + 76}" y="${560 - h - 200}" width="14" height="${h + 200}" fill="#000" opacity=".18"/>`).join("")}
    <rect x="-160" y="560" width="1040" height="210" fill="#6a4a30" opacity=".35"/>
    ${[["#a83a3a", 210], ["#3a5a8a", 250], ["#e8c34a", 230]].map(([c, yy], k) => `<path d="M-160 ${yy}q520 60 1040 0" stroke="#5a3d25" stroke-width="2" fill="none"/>${Array.from({ length: 22 }, (_, i) => { const x = -150 + i * 48, y = yy + 60 * 4 * ((x + 160) / 1040) * (1 - (x + 160) / 1040); return `<path d="M${x} ${y.toFixed(1)}l12 ${22 + (i % 2) * 4}l12 -${22 + (i % 2) * 4}z" fill="${["#a83a3a", "#3a5a8a", "#e8c34a", "#3a7a5a"][(i + k) % 4]}"/>`; }).join("")}`).join("")}
    ${[150, 570].map((x, i) => `<path d="M${x} 270v40" stroke="#3a2a1a" stroke-width="2"/>${lampeHuile("mc-l" + i, x, 330, t, 0.9, 0.7)}`).join("")}`;
  const scene2 = `${mdefs}${facades}
    ${etal(110, "#a83a3a", "#f2e2c0", or)}${etal(300, "#3a5a8a", "#f2e2c0", argent)}${etal(490, "#3a7a5a", "#f2e2c0", soie, voile(-70, 140, "#f4e8f8", 70))}${etal(660, "#7a2a6a", "#f2e2c0", pourpre, pourpreP)}
    ${[[-20, 990], [740, 1000]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-30 0q-10 -50 10 -70h40q20 20 10 70z" fill="#a8744a"/><ellipse cx="0" cy="-70" rx="22" ry="6" fill="#6a4426"/></g>`).join("")}
    ${place({ qui: "marchand", brasAvant: 80, bouche: boucheDe(ctx, "zz", Math.sin(t * 4) > 0.3 ? "parle" : "sourire"), yeux: yeuxDe(ctx, 1) }, 200, 1000, 0.72, 1)}
    ${place({ qui: "creancier", objet: "sac", brasAvant: 30, bouche: "sourire", yeux: yeuxDe(ctx, 2) }, 560, 1000, 0.72, -1)}
    ${entre(l1, 7.4, 0.6) > 0 ? `<g opacity="${entre(l1, 7.4, 0.6)}">${["villageois", "onesime", "frere"].map((q, i) => place({ qui: q, brasAvant: 10, brasArriere: 10, bouche: "triste", sourcils: "triste", yeux: yeuxDe(ctx, i), regard: "bas", tete: 10 }, 330 + i * 70, 1010, 0.62, 1)).join("")}
      <path d="M300 900q35 12 70 0q35 12 70 0q35 12 70 0" stroke="#4a4a4e" stroke-width="6" fill="none" stroke-dasharray="9 4"/></g>` : ""}`;
  const marche_ = (x0, w, y, h, d) => `<path d="M${x0} ${y}h${w}l-${d} ${-h * 0.4}h-${w - 2 * d}z" fill="#f2dcb0"/><rect x="${x0}" y="${y}" width="${w}" height="${h}" fill="url(#tr-pierre)"/><path d="M${x0} ${y}h${w}" stroke="#fff4d8" stroke-width="3"/>`;
  const brasero = (x, k) => `<g transform="translate(${x} 900)"><path d="M-30 0l20 -90M30 0l-20 -90M0 0v-90" stroke="#a8862e" stroke-width="6"/><path d="M-44 -96h88q-6 30 -44 34q-38 -4 -44 -34z" fill="url(#mc-or)"/>
      <ellipse cx="0" cy="-96" rx="44" ry="8" fill="#5a2a0a"/></g>${feu("tr-f" + k, x, 806, t, 0.9, 1)}
    ${Array.from({ length: 4 }, (_, i) => { const ph = (t * 0.3 + i / 4) % 1; return `<path d="M${x + Math.sin(t + i) * 10} ${760 - ph * 300}q20 -20 0 -40t0 -40" stroke="#d8c8b8" stroke-width="${6 + ph * 10}" fill="none" opacity="${(0.35 * (1 - ph)).toFixed(2)}" stroke-linecap="round"/>`; }).join("")}`;
  const scene3 = `<defs>${lg("tr-mur", [[0, "#2a1a10"], [0.5, "#5a3a24"], [1, "#3a2416"]])}${rg("tr-alc", [[0, "#e86a4a"], [0.45, "#a82a2a"], [1, "#4a0e10"]], 0.5, 0.6, 0.7)}
      ${lg("tr-pierre", [[0, "#e2c08a"], [1, "#a47a48"]])}${lg("tr-tapis", [[0, "#8a1a1a"], [1, "#c83a3a"]])}${lg("tr-rid", [[0, "#5a0e14"], [0.25, "#a82a30"], [0.5, "#6a1418"], [0.75, "#b8343a"], [1, "#5a0e14"]], 1, 0)}
      ${lg("tr-sol", [[0, "#6a4a30"], [1, "#a8845a"]])}</defs>
    <rect x="-160" y="-100" width="1040" height="1000" fill="url(#tr-mur)"/>
    <rect x="-160" y="150" width="1040" height="64" fill="url(#bb-bleu)"/><rect x="-160" y="150" width="1040" height="64" fill="url(#bb-email)"/>
    <rect x="-160" y="146" width="1040" height="6" fill="#e8c34a"/><rect x="-160" y="212" width="1040" height="6" fill="#e8c34a"/>
    ${Array.from({ length: 15 }, (_, i) => lionRelief(-130 + i * 72, 192, 1.1)).join("")}
    ${Array.from({ length: 30 }, (_, i) => rosette(-150 + i * 36, 238, 10)).join("")}
    <path d="M160 900V440a200 200 0 0 1 400 0V900z" fill="#e8c34a"/><path d="M176 900V440a184 184 0 0 1 368 0V900z" fill="url(#tr-alc)"/>
    ${rayons(360, 520, t, "#ffd8a0", 14, 0.08, 400)}
    ${[[176, 1], [544, -1]].map(([x, d]) => `<path d="M${x} ${300 + (d > 0 ? 40 : 40)}q${d * 90} 40 ${d * 50} 300q${d * 30} 120 ${d * -50} 260H${x}z" fill="url(#tr-rid)"/><circle cx="${x + d * 52}" cy="640" r="9" fill="#e8c34a"/>`).join("")}
    <rect x="-160" y="900" width="1040" height="200" fill="url(#tr-sol)"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M${360 + (i - 6) * 40} 900L${360 + (i - 6) * 120} 1100" stroke="#3a2416" stroke-width="2" opacity=".4"/>`).join("")}
    ${[930, 975, 1035].map((y) => `<path d="M-160 ${y}H880" stroke="#3a2416" stroke-width="2" opacity=".35"/>`).join("")}
    ${[60, 660].map((x, i) => colonneBelle("tr-c" + i, x, 900, 700, 64)).join("")}
    ${marche_(160, 400, 870, 30, 14)}${marche_(190, 340, 840, 30, 12)}${marche_(220, 280, 810, 30, 10)}
    <path d="M300 810h120l60 290H240z" fill="url(#tr-tapis)"/><path d="M300 810L240 1100M420 810l60 290" stroke="#e8c34a" stroke-width="6"/>
    <g transform="translate(330 810)">
      <path d="M-86 0V-300q0 -50 86 -62q86 12 86 62V0z" fill="url(#mc-or)"/><path d="M-70 -10V-290q0 -38 70 -48q70 10 70 48V-10z" fill="#8a1a2a"/>
      ${[-40, 0, 40].map((dx) => `<path d="M${dx} -300v280" stroke="#5a0e14" stroke-width="3" opacity=".4"/>`).join("")}
      <circle cx="0" cy="-366" r="14" fill="url(#mc-or)"/>${[-86, 86].map((dx) => `<circle cx="${dx}" cy="-306" r="11" fill="url(#mc-or)"/><rect x="${dx - 14}" y="-130" width="28" height="130" rx="6" fill="url(#mc-or)"/><circle cx="${dx}" cy="-136" r="16" fill="#f2cf6a"/><circle cx="${dx + 5}" cy="-140" r="3" fill="#5a3a0a"/>`).join("")}</g>
    ${brasero(110, 0)}${brasero(610, 1)}
    ${place({ qui: "rahab", assis: true, objet: "coupe", brasAvant: 70, brasArriere: 10, bouche: l2 > 5.3 ? boucheDe(ctx, "zz", "sourire") : "sourire", yeux: yeuxDe(ctx, 4), tete: -6 }, 330, 790, 0.86, 1)}
    <g transform="translate(326 500)"><path d="M-30 0l-4 -26l12 12l10 -24l12 22l12 -22l10 24l12 -12l-4 26z" fill="url(#mc-or)" stroke="#8a5e18" stroke-width="1.5"/>${[-18, 0, 18].map((dx) => `<circle cx="${dx}" cy="-6" r="3.4" fill="#c83a5a"/>`).join("")}</g>`;
  return gris(`${ville}${marche > 0 ? `<g opacity="${marche.toFixed(3)}">${scene2}</g>` : ""}${reine > 0 ? `<g opacity="${reine.toFixed(3)}">${scene3}</g>` : ""}`);
};
HUD.babylone = (ctx) => {
  const l0 = LG(ctx, 0), l1 = LG(ctx, 1), l2 = LG(ctx, 2);
  const g = (x, y, s, a) => etiquette(x, y, s, a, { couleur: "#5a3a00", fond: OR_C, taille: 20 });
  return `${vignette("bb", 0.4)}
    ${etiquette(360, 380, "Babylone la grande", fen(l0, 5.9, 9.6), { couleur: "#fff", fond: "#3a3430" })}
    ${g(110, 520, "or", fen(l1, 4.0, 8.9))}${g(300, 520, "argent", fen(l1, 4.8, 8.9))}${g(490, 520, "soie", fen(l1, 5.6, 8.9))}${g(660, 520, "pourpre", fen(l1, 6.5, 8.9))}
    ${etiquette(400, 620, "… et des âmes d'hommes", fen(l1, 7.5, 9.9), { couleur: "#fff", fond: "#8a1a1a", taille: 21 })}
    ${etiquette(360, 330, "« Je suis assise en reine »", fen(l2, 5.4, 7.0), { couleur: "#fff", fond: "#5a1a3a", taille: 21 })}
    ${etiquette(360, 330, "« je ne verrai point de deuil »", entre(l2, 7.05, 0.3), { couleur: "#fff", fond: "#5a1a3a", taille: 21 })}`;
};

// ---------------------------------------------------------------- 2. La chute, la meule
SCENES.chute = (ctx) => {
  const t = ctx.t, l3 = LG(ctx, 3), l4 = LG(ctx, 4), l5 = LG(ctx, 5);
  const eff = entre(l3, 0.2, 7.5);
  const lance = entre(l4, 3.8, 1.15), plouf = entre(l4, 4.95, 1.2);
  const sombre = entre(l4, 6.0, 2.5), lumiere = entre(l5, 3.3, 1.6);
  const my = mix(300, 790, lance * lance), mx = mix(470, 380, lance);
  return gris(`${ciel("ch", [[0, teinte("#4a3a40", "#1a1618", sombre)], [0.45, teinte("#8a5a4a", "#2a2224", sombre)], [0.7, teinte("#d8905a", "#5a3a2a", sombre)], [1, "#c8a070"]])}
    ${nuageBeau("ch-n1", -80, 230, 460, "#2a2228", teinte("#c8704a", "#4a3430", sombre), 0.9)}${nuageBeau("ch-n2", 360, 170, 440, "#2a2228", teinte("#d8804a", "#4a3430", sombre), 0.9)}
    ${nuageBeau("ch-n3", 120, 420, 380, "#3a2a2a", teinte("#f0a060", "#5a3a30", sombre), 0.75)}
    ${babylone(t, eff)}
    ${mer("ch-m", 760, t, "#5a7a90", "#3a5a70", "#c8d8e0")}
    ${plouf > 0 && plouf < 1 ? `<g opacity="${(1 - plouf).toFixed(2)}">${[0, 1, 2, 3, 4, 5, 6].map((k) => `<path d="M${380 + (k - 3) * 14} 790q${(k - 3) * 20} ${-120 * Math.sin(plouf * Math.PI)} ${(k - 3) * 44} -10" stroke="#e8f2f6" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("")}
      <ellipse cx="380" cy="800" rx="${60 + plouf * 220}" ry="${14 + plouf * 30}" fill="none" stroke="#e8f2f6" stroke-width="5"/></g>` : ""}
    ${l4 > -0.5 && lance < 1 ? `<g opacity="${entre(l4, -0.4, 0.6)}">${ange(ctx, 520 + (lance > 0 ? 0 : 0), 520, 0.55, -1, { brasAvant: lance > 0 ? 60 : 160, brasArriere: lance > 0 ? 40 : 150, regard: "bas", id: "chA" })}${lance === 0 ? meule(470, 230, 56, t * 10) : meule(mx, my, 56, t * 200)}</g>` : ""}
    ${lance >= 1 && l4 < 9 ? `<g opacity="${(1 - entre(l4, 6.0, 1.0)).toFixed(2)}">${ange(ctx, 520, 520, 0.55, -1, { brasAvant: 40, regard: "bas", id: "chA" })}</g>` : ""}
    <!-- les marchands sur leur navire, de loin -->
    <g transform="translate(150 ${905 + Math.sin(t * 1.4) * 5})">
      <rect x="-6" y="-300" width="12" height="290" fill="#4a3019"/><path d="M0 -290q100 40 90 160q-50 -14 -90 -8z" fill="#d8cbb0"/>
      ${["marchand", "creancier"].map((q, i) => place({ qui: q, brasAvant: l3 < 8.5 ? 150 : 20, brasArriere: l3 < 8.5 ? 140 : 10, bouche: boucheDe(ctx, "deb", "triste"), sourcils: "triste", yeux: yeuxDe(ctx, i + 2), larmes: true, larmesT: t + i }, -60 + i * 80, -14, 0.5, 1)).join("")}
      <path d="M-170 -20q170 40 340 0l-26 60q-144 20 -288 0z" fill="#6b4426"/></g>
    ${vagues(t, 1000, "#3a5a70", 18, 1, true)}
    ${lumiere > 0 ? `${rayons(360, -80, t, "#ffffff", 14, 0.2 * lumiere, 1300)}${halo("ch-l", 360, 0, 520, "#ffffff", 0.6 * lumiere)}` : ""}`);
};
HUD.chute = (ctx) => {
  const l3 = LG(ctx, 3), l4 = LG(ctx, 4), l5 = LG(ctx, 5);
  return `${vignette("ch", 0.45)}
    ${etiquette(360, 380, "en une seule heure", fen(l3, 4.8, 8.6), { couleur: "#fff", fond: "#8a1a1a" })}
    ${etiquette(360, 380, "une grande meule", fen(l4, 0.6, 3.8), { couleur: "#fff", fond: "#4a4440" })}
    ${etiquette(360, 380, "« Ainsi sera précipitée Babylone »", fen(l4, 6.0, 10.2), { couleur: "#fff", fond: "#4a4440", taille: 20 })}
    ${parole(360, 380, "Alléluia !", entre(l5, 5.2, 0.4), 32)}`;
};

// ---------------------------------------------------------------- 3. Le cavalier sur le cheval blanc
SCENES.cavalier = (ctx) => {
  const t = ctx.t, l = LG(ctx, 6);
  const ouvre = entre(l, 0.1, 1.8), vient = entre(l, 1.8, 3.0), armees = entre(l, 5.5, 3.0);
  const cx = mix(900, 400, vient), cy = mix(520, 760, vient) + Math.sin(t * 5) * 6;
  const anneau = [[-150, 120, 380, 0.95], [450, 90, 400, 0.95], [-200, 330, 330, 0.9], [560, 310, 320, 0.9], [120, 40, 460, 0.85]];
  return `${ciel("cv", [[0, "#141432"], [0.45, "#2e2e58"], [0.8, "#6a5a7a"], [1, "#a88a8a"]])}
    ${etoiles(t, 50, 420, 1)}
    <defs>${rg("cv-o", [[0, "#fffef6"], [0.3, "#fff2c0"], [0.6, "#f6c870", 0.7], [1, "#f6c870", 0]], 0.5, 0.5, 0.5)}</defs>
    <ellipse cx="360" cy="300" rx="${(620 * ouvre).toFixed(1)}" ry="${(480 * ouvre).toFixed(1)}" fill="url(#cv-o)"/>
    ${rayons(360, 280, t, "#ffffff", 18, 0.2 * ouvre, 1300)}
    ${anneau.map(([x, y, w, o], i) => nuageBeau("cv-a" + i, x + (i % 2 ? 1 : -1) * ouvre * 70, y - ouvre * 30, w, "#3a3a62", teinte("#8a7aa0", "#ffd890", ouvre), o)).join("")}
    ${[[-200, 860, 520], [180, 880, 520], [520, 850, 480], [-120, 930, 600], [380, 940, 600]].map(([x, y, w], i) => nuageBeau("cv-b" + i, x, y, w, "#e8e4f4", "#ffffff", 0.95)).join("")}
    ${armees > 0 ? `<g opacity="${armees.toFixed(2)}">${Array.from({ length: 7 }, (_, k) => cavalierLoin(mix(1000 + k * 90, 430 + k * 52, armees) + Math.sin(t * 2 + k) * 4, 600 + (k % 2) * 40, 0.26 + (k % 2) * 0.03, t * 9 + k * 1.3, k)).join("")}
      ${nuageBeau("cv-c", 380, 680, 460, "#eae6f4", "#ffffff", 0.9)}</g>` : ""}
    ${vient > 0 ? `<g>${cheval(cx, cy, 0.95, -1, t * 9)}
      ${place({ qui: "jesus", assis: true, brasAvant: 60, brasArriere: 30, bouche: "grave", yeux: yeuxDe(ctx, 6), sansOmbre: true }, cx + 20, cy - 110, 0.62, -1)}
      <g transform="translate(${cx + 8} ${cy - 330})">${[-26, -13, 0, 13, 26].map((dx, k) => `<path d="M${dx - 7} 0l-2 -14l5 6l4 -10l4 10l5 -6l-2 14z" fill="#f2cf6a" stroke="#a8741e" stroke-width="1" transform="translate(0 ${Math.abs(dx) * 0.25})"/>`).join("")}</g>
      <path d="M${cx - 30} ${cy - 220}q30 20 60 0v40q-30 14 -60 0z" fill="#8a1a1a" opacity=".85"/></g>` : ""}
    ${vient > 0.5 ? Array.from({ length: 10 }, (_, i) => `<ellipse cx="${(cx + 130 + i * 40 + ((t * 80) % 40)).toFixed(1)}" cy="${(cy + 6 - (i % 3) * 8).toFixed(1)}" rx="${20 + i * 4}" ry="${9 + i}" fill="#ffffff" opacity="${(0.55 - i * 0.05).toFixed(2)}"/>`).join("") : ""}`;
};
HUD.cavalier = (ctx) => {
  const l = LG(ctx, 6);
  return `${etiquette(360, 230, "un cheval blanc", fen(l, 2.0, 4.3), { taille: 22 })}
    ${parole(360, 230, "Fidèle et Véritable", fen(l, 4.4, 8.1), 26)}
    ${parole(360, 230, "Roi des rois et Seigneur des seigneurs", entre(l, 10.9, 0.4), 21)}`;
};

// ---------------------------------------------------------------- 4. « Je fais toutes choses nouvelles » : le monde redessiné
const TRAITS = (() => {
  const arbre = (x, y, r) => `M${x - r} ${y}a${r} ${r * 0.9} 0 1 1 ${2 * r} 0a${r} ${r * 0.9} 0 1 1 ${-2 * r} 0M${x} ${y + r * 0.8}V${y + r * 2.6}`;
  return [
    // [debut (s, ligne 8), duree, chemin, couche peinte]
    [-0.3, 1.2, "M-160 600L-40 470L60 540L180 430L300 520L420 440L540 520L660 420L780 500L880 450", "monts"],
    [0.1, 1.2, "M-160 640Q20 560 200 610T540 590T880 620", "coll1"],
    [0.6, 1.2, "M-160 720Q120 660 360 700T880 700", "coll2"],
    [3.5, 0.9, "M40 800q10 -24 20 0M120 860q10 -24 20 0M560 820q10 -24 20 0M640 880q10 -24 20 0M80 960q12 -28 24 0M600 980q12 -28 24 0", "fleurs"],
    [5.6, 1.2, "M346 600C314 720 244 860 160 1080M374 600C406 720 476 860 560 1080", "fleuve"],
    [6.3, 0.9, arbre(100, 668, 62), "arbre1"],
    [6.6, 0.9, arbre(620, 668, 62), "arbre2"],
  ];
})();
SCENES.nouveau = (ctx) => {
  const t = ctx.t, l7 = LG(ctx, 7), l8 = LG(ctx, 8), l9 = LG(ctx, 9);
  const efface = entre(l7, 0.9, 1.8), ciel_ = entre(l7, 1.0, 1.6), lumiere = entre(l8, 8.5, 2.0);
  const ruines = gris(`${ciel("nr", [[0, "#3a3430"], [1, "#6a5a50"]])}${babylone(t, 1)}<rect x="-160" y="760" width="1040" height="320" fill="#4a4440"/>`);
  const r = efface * 1300;
  const peint = { ciel: ciel_ };
  const traits = TRAITS.map(([d, du, ch, cle]) => {
    const u = entre(l8, d, du), f = entre(l8, d + du * 0.6, 1.0);
    peint[cle] = Math.max(peint[cle] || 0, f);
    if (u <= 0 || f >= 1) return "";
    return `<path d="${ch}" pathLength="1" stroke="#8a6a3a" stroke-width="3.5" fill="none" stroke-dasharray="1" stroke-dashoffset="${(1 - u).toFixed(4)}" stroke-linecap="round" stroke-linejoin="round" opacity="${(1 - f).toFixed(3)}"/>`;
  }).join("");
  const larme = l9 < 2.0;
  const ville = entre(l8, 7.6, 2.4); peint.portes = entre(l8, 10.2, 0.8);
  return `${ruines}
    <defs><clipPath id="nv-c"><circle cx="360" cy="260" r="${r.toFixed(1)}"/></clipPath></defs>
    <g clip-path="url(#nv-c)">
      <rect x="-160" y="-100" width="1040" height="1180" fill="#fbf3dc"/>
      ${terreNouvelle(t, { ciel: peint.ciel, monts: peint.monts || 0, coll1: peint.coll1 || 0, coll2: 0, fleuve: 0, fleurs: 0 }, "tn")}
      ${halo("nv-a", 360, 420, 380, "#ffffff", 0.55 * ciel_)}
      ${ville > 0 ? `<g opacity="${Math.min(1, ville * 1.6).toFixed(3)}" transform="translate(0 ${(-(1 - ville) * (1 - ville) * 380).toFixed(1)})">${villeSainte(360, 618, 0.74, t, { id: "nvv", lumiere: 0.55 + lumiere * 0.45 + peint.portes * 0.3 })}</g>` : ""}
      ${terreNouvelle(t, { ciel: 0, monts: 0, coll1: 0, coll2: peint.coll2 || 0, fleuve: peint.fleuve || 0, fleurs: peint.fleurs || 0 }, "tn2")}
      ${arbreVieBeau(100, 830, 0.5, t, "nva1", peint.arbre1 || 0)}${arbreVieBeau(620, 830, 0.5, t, "nva2", peint.arbre2 || 0)}
      ${lumiere > 0 ? `${halo("nv-h", 360, 480, 420, "#ffffff", 0.5 * lumiere)}` : ""}
      ${traits}
      ${(peint.portes || 0) > 0 ? halo("nv-p", 360, 570, 110, "#ffffff", peint.portes) : ""}
      ${l9 > -0.5 ? `<g opacity="${entre(l9, -0.4, 0.6)}">${place({ qui: "veuve", brasAvant: larme ? 10 : 130, brasArriere: larme ? 10 : 110, bouche: larme ? "triste" : "sourire", sourcils: larme ? "triste" : undefined, yeux: yeuxDe(ctx, 2), larmes: larme, larmesT: t, regard: "haut", tete: -6 }, 160, 1010, 0.74, 1)}</g>` : ""}
    </g>
    ${efface > 0 && efface < 1 ? `<circle cx="360" cy="260" r="${r.toFixed(1)}" fill="none" stroke="#fff8d8" stroke-width="18" opacity=".8"/>` : ""}`;
};
HUD.nouveau = (ctx) => {
  const l8 = LG(ctx, 8), l9 = LG(ctx, 9);
  const c = { couleur: "#5a3a00", fond: OR_C };
  return `${etiquette(360, 165, "une terre nouvelle", fen(l8, 3.5, 5.5), c)}
    ${etiquette(360, 165, "le fleuve de la vie", fen(l8, 5.6, 7.8), { couleur: "#fff", fond: "#2a7aa8" })}
    ${etiquette(360, 165, "la ville sainte", fen(l8, 8.0, 10.1), c)}
    ${etiquette(360, 165, "des portes ouvertes", entre(l8, 10.3, 0.3) * (1 - entre(l9, -0.3, 0.3)), c)}
    ${etiquette(360, 165, "plus de larmes", fen(l9, 0.3, 2.3), { couleur: "#fff", fond: "#3a6a8a" })}
    ${etiquette(360, 165, "plus de mort", entre(l9, 2.45, 0.3), { couleur: "#fff", fond: "#3a6a8a" })}`;
};

// ---------------------------------------------------------------- 7. Au bord du Jourdain : le premier « Venez »
SCENES.jourdain = (ctx) => {
  const t = ctx.t, l = LG(ctx, 12);
  const appel = entre(l, 4.0, 2.2);
  return `${ciel("jo", [[0, "#7ab4e0"], [0.5, "#c8e2f2"], [0.62, "#f4ead2"], [1, "#f4ead2"]])}
    ${astre("jo-s", 560, 220, 44, "#fffbe8", "#ffe8a0", 0.5)}
    ${nuageBeau("jo-n1", -40 + ((t * 4) % 60), 200, 300, "#e8f0f8", "#ffffff", 0.9)}${nuageBeau("jo-n2", 380 + ((t * 3) % 50), 330, 240, "#e8f0f8", "#ffffff", 0.8)}
    <defs>${lg("jo-c1", [[0, "#c8b488"], [1, "#a89468"]])}${lg("jo-c2", [[0, "#a8a070"], [1, "#7a7a4a"]])}${lg("jo-e", [[0, "#7ab8d8"], [1, "#3a7aa0"]])}${lg("jo-r", [[0, "#e8d4a0"], [1, "#c8a870"]])}</defs>
    <path d="M-160 600Q0 520 160 560T480 540T880 560V700H-160z" fill="url(#jo-c1)" opacity=".8"/>
    <path d="M-160 640Q80 590 300 620T720 610T880 630V700H-160z" fill="url(#jo-c2)"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${-120 + i * 110} ${630 + (i % 3) * 6}c-6 -20 -4 -44 0 -60c4 16 6 40 0 60z" fill="#4a6a3a"/>`).join("")}
    <path d="M-160 650q300 -20 520 10t520 -10v110q-260 20 -520 0t-520 0z" fill="url(#jo-e)"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${-100 + ((i * 150 + t * 30) % 1000)} ${680 + (i % 3) * 22}h${50 + (i % 2) * 30}" stroke="#e8f6fb" stroke-width="3.5" opacity=".7" stroke-linecap="round"/>`).join("")}
    <path d="M-160 740q300 -16 520 4t520 -4V1080H-160z" fill="url(#jo-r)"/>
    <path d="M-160 740q300 -16 520 4t520 -4" stroke="#f6ead0" stroke-width="5" fill="none" opacity=".8"/>
    ${[[-30, 760], [20, 770], [650, 762], [700, 770], [740, 758]].map(([x, y], i) => `${touffe(x, y, 2.2, i % 2 ? "#5a7a3a" : "#6a8a44")}<path d="M${x + 8} ${y}q2 -60 6 -80" stroke="#6a5a3a" stroke-width="2.5" fill="none"/><ellipse cx="${x + 14}" cy="${y - 84}" rx="4" ry="12" fill="#7a5a34"/>`).join("")}
    ${[[120, 880, 18], [480, 900, 14], [640, 960, 20], [60, 990, 12]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.55}" fill="#a8946a"/><ellipse cx="${x - r * 0.25}" cy="${y - r * 0.2}" rx="${r * 0.5}" ry="${r * 0.22}" fill="#d8c8a0"/>`).join("")}
    ${appel > 0 ? `<g opacity="${appel.toFixed(2)}">${[["villageois", -40], ["villageoise", 30], ["frere", 100]].map(([q, x], i) => place({ qui: q, pas: appel < 1 ? t * 3 + i : undefined, brasAvant: 20, bouche: "sourire", yeux: yeuxDe(ctx, i + 4) }, x + appel * 60, 950 + i * 8, 0.6, 1)).join("")}</g>` : ""}
    ${place({ qui: "disciple", objet: "baton", brasAvant: appel > 0.3 ? 100 : 20, bouche: appel > 0.3 ? "parle" : "sourire", yeux: yeuxDe(ctx, 1) }, 250, 960, 0.74, appel > 0.3 ? -1 : 1)}
    ${place({ qui: "jeanJeune", brasAvant: appel > 0.3 ? 110 : 30, bouche: appel > 0.3 ? "sourire" : "sourire", yeux: yeuxDe(ctx, 2) }, 360, 975, 0.78, appel > 0.3 ? -1 : 1)}
    ${place({ qui: "jesus", brasAvant: 95, brasArriere: 20, bouche: "sourire", yeux: yeuxDe(ctx, 5) }, 560, 960, 0.82, -1)}
    ${herbes(1000, 22, t, "#7a8a4a", null, 2)}`;
};
HUD.jourdain = (ctx) => {
  const l = LG(ctx, 12);
  return `${parole(540, 420, "« Venez, et voyez »", fen(l, 0.3, 3.9))}
    ${etiquette(220, 420, "« Venez ! »", entre(l, 4.2, 0.35), { taille: 24 })}`;
};

// ---------------------------------------------------------------- 8. Le relais : de main en main
const RELAIS = [["r6", 13, "Jour 13"], ["r7", 14, "Jour 16"], ["r0", 15, "Jour 35"], ["r1", 16, "Jour 36"], ["r2", 17, "Jour 40"], ["r3", 18, "Jour 41"], ["r4", 19, "Jour 42"], ["r5", 20, "Jour 43"]];
const PAS_R = 86;
SCENES.relais = (ctx) => {
  const t = ctx.t;
  const fil = `M20 900` + RELAIS.map((_, i) => ` L${58 + i * PAS_R} 900`).join("") + " L700 900";
  const actif = RELAIS.reduce((k, [, li], i) => (t >= ctx.ligneDebut(li) - 0.5 ? i : k), 0);
  const avance = entre(t, ctx.ligneDebut(RELAIS[actif][1]) - 0.5, 0.6);
  return `${ciel("re", [[0, "#0f3632"], [0.7, "#16423c"], [1, "#1e4a42"]])}
    ${poussiere(t, 30, "#f6d77a", [0, 0, 720, 1000], 6, 9)}
    <path d="${fil}" stroke="${OR}" stroke-width="4" fill="none" stroke-dasharray="${(38 + actif * PAS_R + PAS_R * avance).toFixed(1)} 2000" opacity=".9"/>
    ${RELAIS.map(([id, li, jour], i) => {
      const d = ctx.ligneDebut(li) - 0.5, fin = i < RELAIS.length - 1 ? ctx.ligneDebut(RELAIS[i + 1][1]) - 0.5 : Infinity;
      const u = t - d;
      if (u < 0) return "";
      const entree = entre(t, d, 0.6), sortie = entre(t, fin, 0.7);
      const xg = mix(mix(900, 360, entree), 58 + i * PAS_R, sortie), yg = mix(470, 900, sortie), w = mix(500, 76, sortie);
      const rot = mix((i % 2 ? 2 : -2) * (1 - 0.5 * entree), 0, sortie);
      return extrait(id, Math.min(u, 5.4), xg, yg, w, rot, 1, sortie < 0.5 ? jour : "");
    }).reverse().join("")}`;
};
HUD.relais = (ctx) => {
  const t = ctx.t;
  return RELAIS.map(([, li], i) => {
    const d = ctx.ligneDebut(li), l = TL.lignes[li], f = l.fin;
    const a = entre(t, d + 0.1, 0.3) * (1 - entre(t, f + 0.3, 0.3));
    const court = { 13: "« Venez voir un homme… »", 14: "« La promesse est pour vous »" }[li] || `« ${l.texte.split(/[.!]/)[0]} »`;
    return a > 0 ? parole(360, 795, court, a, 22) : "";
  }).join("");
};

/** Nappe de fête : lin blanc, broderie d'or, plis tombants. */
function nappe(p, y, h) {
  return `<defs>${lg(p + "-na", [[0, "#ffffff"], [1, "#efe4c8"]])}</defs>
    <rect x="-160" y="${y}" width="1040" height="22" rx="4" fill="#fffdf6"/><rect x="-160" y="${y + 22}" width="1040" height="${h}" fill="url(#${p}-na)"/>
    ${Array.from({ length: 20 }, (_, i) => `<path d="M${-150 + i * 56} ${y + 26}q-6 ${h * 0.5} 2 ${h - 8}" stroke="#d8ccb0" stroke-width="3" fill="none" opacity=".6"/>`).join("")}
    <path d="M-160 ${y + 22}h1040" stroke="#e0b84e" stroke-width="6"/><path d="M-160 ${y + 34}h1040" stroke="#e0b84e" stroke-width="2"/>
    ${Array.from({ length: 52 }, (_, i) => `<path d="M${-156 + i * 20} ${y + 40}l5 7l5 -7" stroke="#e0b84e" stroke-width="2" fill="none"/>`).join("")}`;
}
/** Un couvert de fête : assiette d'or, coupe, pain. vide : la place réservée. */
function couvert(x, y, i, vide = false) {
  return `<ellipse cx="${x}" cy="${y + 3}" rx="24" ry="7" fill="#000" opacity=".08"/><ellipse cx="${x}" cy="${y}" rx="24" ry="8" fill="url(#mc-or)"/><ellipse cx="${x}" cy="${y - 1}" rx="16" ry="5" fill="#fff6d0"/>
    ${vide ? "" : i % 2 ? `<path d="M${x - 9} ${y - 4}q9 -12 18 0z" fill="#c9883e"/><path d="M${x - 5} ${y - 7}l3 -3M${x + 1} ${y - 8}l3 -3" stroke="#e8b878" stroke-width="1.5"/>` : `<circle cx="${x - 4}" cy="${y - 5}" r="4" fill="#e8483a"/><circle cx="${x + 4}" cy="${y - 5}" r="4" fill="#f29a2a"/>`}
    <g transform="translate(${x + 26} ${y})"><path d="M-8 -30h16q0 14 -8 16q-8 -2 -8 -16z" fill="url(#mc-or)"/><path d="M0 -14v12M-6 0h12" stroke="#c8962a" stroke-width="3"/><ellipse cx="0" cy="-30" rx="8" ry="2.5" fill="#8a1a2a"/></g>`;
}
/** Le siège réservé : bois sculpté, dorures, coussin. */
function siege() {
  return `<defs>${lg("sg-b", [[0, "#5a3a1a"], [0.45, "#a8784a"], [1, "#5a3a1a"]], 1, 0)}</defs>
    <rect x="-56" y="-224" width="14" height="140" rx="5" fill="url(#sg-b)"/><rect x="42" y="-224" width="14" height="140" rx="5" fill="url(#sg-b)"/>
    <path d="M-62 -226q62 -40 124 0v14q-62 -34 -124 0z" fill="url(#mc-or)"/><circle cx="-49" cy="-232" r="9" fill="url(#mc-or)"/><circle cx="49" cy="-232" r="9" fill="url(#mc-or)"/>
    <rect x="-42" y="-200" width="84" height="96" rx="8" fill="#8a1a2a"/><path d="M-30 -190h60v76h-60z" fill="none" stroke="#e0b84e" stroke-width="3"/><circle cx="0" cy="-152" r="10" fill="none" stroke="#e0b84e" stroke-width="3"/>
    <rect x="-64" y="-104" width="128" height="20" rx="6" fill="url(#sg-b)"/><rect x="-58" y="-112" width="116" height="12" rx="6" fill="#a82a3a"/>
    <path d="M-52 -84l-6 84h14l4 -84zM52 -84l6 84h-14l-4 -84z" fill="url(#sg-b)"/><path d="M-58 -90h116" stroke="#e0b84e" stroke-width="4"/>`;
}
/** La grande salle des noces : arcades ouvertes sur la lumière, colonnes, draperies, sol poli. */
function salle(p, t, sol = 660) {
  const arcs = [-60, 120, 300, 480, 660].map((x) => `<path d="M${x - 70} ${sol}V260a70 70 0 0 1 140 0V${sol}z" fill="url(#${p}-arc)"/><path d="M${x - 70} ${sol}V260a70 70 0 0 1 140 0V${sol}" stroke="#e0b84e" stroke-width="8" fill="none"/>
    <path d="M${x - 70} ${sol}V260a70 70 0 0 1 140 0" stroke="#fff6d0" stroke-width="2" fill="none" transform="translate(4 4)" opacity=".7"/>`).join("");
  const drape = (x0, x1, y) => { const m = (x0 + x1) / 2; return `<path d="M${x0} ${y}Q${m} ${y + 110} ${x1} ${y}V${y + 16}Q${m} ${y + 130} ${x0} ${y + 16}z" fill="url(#${p}-dr)"/>${[0.3, 0.5, 0.7].map((u) => `<path d="M${(x0 + (x1 - x0) * u).toFixed(1)} ${(y + 4 + 100 * 4 * u * (1 - u)).toFixed(1)}q-4 20 0 36" stroke="#c8a860" stroke-width="2" fill="none" opacity=".6"/>`).join("")}
    <path d="M${x0} ${y + 10}q-12 60 -4 170" stroke="url(#${p}-dr)" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M${x1} ${y + 10}q12 60 4 170" stroke="url(#${p}-dr)" stroke-width="22" fill="none" stroke-linecap="round"/>`; };
  return `<defs>${lg("mc-or", [[0, "#fff0a8"], [0.45, "#f2c84a"], [1, "#a8741e"]], 1, 1)}${lg(p + "-mur", [[0, "#f6e6c0"], [1, "#ead2a0"]])}${lg(p + "-arc", [[0, "#ffffff"], [0.6, "#fff6dc"], [1, "#fde8b0"]])}
      ${lg(p + "-dr", [[0, "#fffaf0"], [0.5, "#f6e8c8"], [1, "#e6cfa0"]])}${lg(p + "-sol", [[0, "#e8cf98"], [0.4, "#f6e6c0"], [1, "#d8b878"]])}</defs>
    <rect x="-160" y="-100" width="1040" height="${sol + 100}" fill="url(#${p}-mur)"/>
    ${arcs}${rayons(360, 260, t, "#ffffff", 16, 0.12, 900)}
    <rect x="-160" y="150" width="1040" height="26" fill="#e0b84e"/><rect x="-160" y="150" width="1040" height="6" fill="#fff0b8"/>
    ${Array.from({ length: 26 }, (_, i) => `<circle cx="${-150 + i * 42}" cy="163" r="6" fill="${["#5ab0e0", "#e85a5a", "#5ac88a", "#b45ad8"][i % 4]}"/>`).join("")}
    <rect x="-160" y="${sol}" width="1040" height="${1180 - sol}" fill="url(#${p}-sol)"/>
    ${Array.from({ length: 14 }, (_, i) => `<path d="M${360 + (i - 7) * 70} ${sol}L${360 + (i - 7) * 210} 1100" stroke="#c8a860" stroke-width="2" opacity=".35"/>`).join("")}
    ${[-40, 160, 560, 760].map((x, i) => colonneBelle(p + "-c" + i, x, sol + 40, 500, 46, ["#b89a5a", "#fffaf0", "#f2e2b8", "#c8a860"])).join("")}
    ${drape(-40, 160, 176)}${drape(560, 760, 176)}`;
}
// ---------------------------------------------------------------- 9. Vu par vos yeux : vers la porte, puis la table
SCENES.pov = (ctx) => {
  const t = ctx.t, l19 = LG(ctx, 21), l20 = LG(ctx, 22), l21 = LG(ctx, 23);
  const u = clamp((l19 + 0.4) / (3.5 + 1.6)), z = 1 + 3.2 * u * u * u;
  const passe = entre(l20, 1.0, 0.7);
  const bob = Math.sin(t * 5.2) * 5 * (1 - passe);
  const cotes = [["paul", 150, 870, 1], ["philemon", 70, 930, 1], ["onesime", 230, 850, 1], ["gaius", 570, 870, -1], ["veuve", 650, 930, -1], ["mere", 490, 850, -1]];
  const dehors = `${cielOr("pv", t)}
    ${villeSainte(360, 870, 1.3, t, { id: "pvv" })}
    <defs>${lg("pv-rue", [[0, "#fff6c8"], [0.4, "#f6d46a"], [1, "#d8a43a"]])}${lg("pv-sol", [[0, "#d8ecc8"], [1, "#b8d8a0"]])}</defs>
    <path d="M-160 870H880V1100H-160z" fill="url(#pv-sol)"/>
    <path d="M298 870H422L860 1100H-140z" fill="url(#pv-rue)"/>
    ${Array.from({ length: 7 }, (_, i) => { const u = (i + 1) / 8; return `<path d="M${(298 - 438 * u).toFixed(1)} ${(870 + 230 * u).toFixed(1)}H${(422 + 438 * u).toFixed(1)}" stroke="#fff8dc" stroke-width="${(1 + u * 2).toFixed(1)}" opacity=".55"/>`; }).join("")}
    ${[-0.6, -0.25, 0.25, 0.6].map((k) => `<path d="M${360 + k * 100} 870L${360 + k * 900} 1100" stroke="#fff8dc" stroke-width="2" opacity=".45"/>`).join("")}
    ${halo("pv-r", 360, 900, 200, "#ffffff", 0.6)}
    ${cotes.map(([q, x, y, d], i) => `<g opacity="${(1 - entre(u, 0.55, 0.25)).toFixed(3)}">` + place({ qui: q, brasAvant: u > 0.25 ? 100 + Math.sin(t * 3 + i) * 8 : 30, brasArriere: u > 0.25 ? 20 : 10, bouche: "sourire", yeux: yeuxDe(ctx, i + 2) }, x, y + 40, 0.5, d) + "</g>").join("")}`;
  const assis = l21 > 0.9;
  const dedans = `${salle("pt", t, 660)}
    ${halo("pt-a", 360, 420, 260, "#ffffff", 0.6)}${arbreVieBeau(360, 720, 1.0, t, "pta", 1)}
    ${[["samaritaine", 70], ["pierre", 150], ["paul", 230], ["onesime", 300], ["mere", 430], ["fils", 495], ["veuve", 570], ["gaius", 650]].map(([q, x], i) => place({ qui: q, brasAvant: assis ? 60 : 40, bouche: Math.sin(t * 3 + i * 2) > 0.3 && !assis ? "parle" : "sourire", yeux: yeuxDe(ctx, i + 1), regard: assis ? "haut" : undefined, tete: assis ? -6 : i % 2 ? 3 : -3 }, x, 880, 0.58, x < 360 ? 1 : -1)).join("")}
    ${nappe("pt", 740, 140)}
    ${[40, 120, 200, 270, 460, 530, 600, 680].map((x, i) => couvert(x, 742, i)).join("")}
    ${[[160, 0], [565, 1]].map(([x, k]) => `<g transform="translate(${x} 736)"><ellipse cx="0" cy="4" rx="34" ry="8" fill="url(#mc-or)"/>${[[-14, -6], [0, -10], [14, -6], [-7, -16], [7, -16], [0, -22]].map(([dx, dy]) => `<circle cx="${dx}" cy="${dy}" r="7" fill="${k ? "#7a3a8a" : "#8ab84a"}"/><circle cx="${dx - 2}" cy="${dy - 2}" r="2" fill="#fff" opacity=".6"/>`).join("")}</g>`).join("")}
    ${halo("pt-v", 365, 760, 120, "#fff6c8", 0.4 + entre(l20, 3.4, 0.8) * 0.5)}
    ${couvert(365, 743, 9, true)}
    <g transform="translate(365 ${1000 + entre(l20, 5.4, 0.8) * 40}) scale(${1 + entre(l20, 5.4, 0.8) * 0.12})">${siege()}</g>
    ${l21 > 0 ? `${halo("pt-f", 360, 200, 600, "#ffffff", 0.7 * entre(l21, 1.0, 2.0))}${rayons(360, 120, t, "#ffffff", 18, 0.2 * entre(l21, 2.5, 1.5), 1300)}` : ""}`;
  return `${passe < 1 ? `<g transform="translate(360 ${760 + bob}) scale(${z.toFixed(3)}) translate(-360 -760)">${dehors}</g>` : ""}
    ${passe > 0 ? `<g opacity="${passe.toFixed(3)}">${dedans}</g>` : ""}
    ${passe > 0 && passe < 1 ? `<rect x="-160" y="-100" width="1040" height="1180" fill="#ffffff" opacity="${(Math.sin(passe * Math.PI) * 0.9).toFixed(2)}"/>` : ""}`;
};
HUD.pov = (ctx) => {
  const l20 = LG(ctx, 22), l21 = LG(ctx, 23);
  return `${etiquette(360, 380, "les portes sont ouvertes", fen(l20, 0.2, 1.3), { couleur: "#5a3a00", fond: OR_C })}
    ${etiquette(560, 870, "une place vide", fen(l20, 3.4, 5.3), { taille: 22 })}
    ${parole(560, 870, "pour vous", entre(l20, 5.45, 0.35) * (1 - entre(l21, 0.6, 0.4)), 28)}
    ${parole(360, 380, "« Ils verront sa face »", fen(l21, 0.3, 2.5))}
    ${parole(360, 380, "plus de nuit", entre(l21, 2.6, 0.35), 26)}`;
};

// ---------------------------------------------------------------- 10. Face à face : « Viens »
SCENES.face = (ctx) => {
  const t = ctx.t, l22 = LG(ctx, 24), l24 = LG(ctx, 26);
  const coupe = l22 > 4.5 && l22 < 8.3;
  const finAmen = ctx.ligneDebut(26) + 4.44; // fin de la voix de Jean
  const s = t - finAmen; // le « Viens » silencieux
  const silence = s > 1.0 && s < 1.9;
  const lum = entre(s, 0.2, 2.5);
  return `${ciel("fa", [[0, "#fbeed0"], [0.6, "#f8e6b0"], [1, "#f4dcb0"]])}
    ${rayons(360, 420, t, "#ffffff", 20, 0.16 + lum * 0.14, 1400)}${halo("fa-h", 360, 420, 420 + lum * 120, "#ffffff", 0.7 + lum * 0.3)}
    ${place({ qui: "jesus", objet: coupe ? "coupe" : undefined, brasAvant: coupe ? 70 : 120, brasArriere: 110, bouche: silence ? (Math.sin(s * 9) > -0.4 ? "parle" : "sourire") : boucheDe(ctx, "jesus", "sourire"), yeux: yeuxDe(ctx, 6), sansOmbre: true }, 320, 1130, 1.9, 1)}
    ${lum > 0 ? `<rect x="-160" y="-100" width="1040" height="1180" fill="#fffdf2" opacity="${(lum * 0.35).toFixed(3)}"/>` : ""}`;
};
HUD.face = (ctx) => {
  const l22 = LG(ctx, 24), l23 = LG(ctx, 25), l24 = LG(ctx, 26);
  return `${vignette("fa", 0.2)}
    ${parole(360, 900, "gratuitement", fen(l22, 6.5, 8.6), 26)}
    ${parole(360, 230, "« Je viens bientôt »", fen(l23, 0.6, 2.5), 26)}
    ${etiquette(360, 230, "« Viens, Seigneur Jésus ! »", fen(l24, 1.9, 4.6), { couleur: "#fff", fond: "#8a3a3a", taille: 22 })}`;
};

// ---------------------------------------------------------------- 12. Les noces de l'Agneau : la fête
SCENES.noces = (ctx) => {
  const t = ctx.t;
  const danse = ["samaritaine", "pierre", "paul", "onesime", "gaius", "veuve", "mere", "fils", "philemon", "eunice", "timothee", "jeanJeune"];
  const lanternes = Array.from({ length: 16 }, (_, i) => { const ph = (t * 0.07 + hasard(i) ) % 1; const x = 20 + hasard(i + 9) * 680 + Math.sin(t + i) * 12, y = 760 - ph * 900;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" opacity="${(Math.min(1, (1 - ph) * 3) * Math.min(1, ph * 6)).toFixed(2)}"><circle r="26" fill="#ffd88a" opacity=".35"/><rect x="-10" y="-14" width="20" height="26" rx="6" fill="#f6b84a"/><rect x="-6" y="-8" width="12" height="16" rx="4" fill="#fff2c0"/></g>`; }).join("");
  const petales = Array.from({ length: 40 }, (_, i) => { const ph = (t * 0.12 + hasard(i + 30)) % 1; const x = hasard(i + 3) * 760 - 20 + Math.sin(t * 1.5 + i) * 20, y = -40 + ph * 1080;
    return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6" ry="3.5" fill="${["#f6d77a", "#e8584a", "#f2a23a", "#ffffff", "#b85ad8"][i % 5]}" transform="rotate(${((t * 90 + i * 40) % 360).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" opacity=".85"/>`; }).join("");
  return `${salle("no", t, 660)}
    ${[60, 360, 660].map((x, i) => `<path d="M${x - 110} 190q110 70 220 0" stroke="#4a8a3a" stroke-width="14" fill="none"/><path d="M${x - 110} 190q110 70 220 0" stroke="#7ab85a" stroke-width="6" fill="none" stroke-dasharray="10 8"/>${[0, 1, 2, 3, 4].map((k) => { const u = (k + 0.5) / 5; return fleur(x - 110 + 220 * u, 190 + 70 * 2 * u * (1 - u) * 1.0 + 4, 1.3, ["#e8483a", "#f29a2a", "#ffffff", "#b04ad8", "#f2c83a"][(k + i) % 5]); }).join("")}`).join("")}
    <defs>${rg("no-gl", [[0, "#ffffff"], [0.5, "#fff2c0", 0.8], [1, "#fff2c0", 0]])}</defs>
    <circle cx="360" cy="560" r="210" fill="url(#no-gl)"/>
    ${["#e85a5a", "#f29a2a", "#f2d24a", "#5ac88a", "#5ab0e0", "#8a6ae0"].map((c, k) => `<path d="M${200 + k * 9} 640a${160 - k * 9} ${150 - k * 9} 0 0 1 ${320 - k * 18} 0" stroke="${c}" stroke-width="9" fill="none" opacity=".55"/>`).join("")}
    ${rayons(360, 560, t, "#ffffff", 16, 0.18, 500)}
    <path d="M250 660h220l-14 -26h-192z" fill="url(#mc-or)"/><path d="M272 634h176l-12 -22h-152z" fill="#f6dc8a"/><path d="M250 660h220" stroke="#a8741e" stroke-width="3"/>
    ${brebis(360, 612, 0.55, 1)}
    ${nappe("no", 698, 70)}
    ${[60, 140, 220, 500, 580, 660].map((x, i) => couvert(x, 700, i)).join("")}
    ${lanternes}
    ${danse.map((q, i) => {
      const a = t * 2.2 + i * 0.9, saut = Math.max(0, Math.sin(a * 2)) * 14;
      const x = 40 + (i % 6) * 128 + (i >= 6 ? 64 : 0), y = i >= 6 ? 1010 : 900;
      return `<g transform="translate(0 ${(-saut).toFixed(1)})">${place({ qui: q, brasAvant: 120 + Math.sin(a) * 30, brasArriere: 110 + Math.cos(a) * 30, pas: a, bouche: Math.sin(a * 1.3) > 0 ? "parle" : "sourire", yeux: yeuxDe(ctx, i), tete: Math.sin(a) * 4 }, x, y, i >= 6 ? 0.62 : 0.5, i % 2 ? -1 : 1)}</g>`;
    }).join("")}
    ${petales}`;
};
HUD.noces = (ctx) => {
  const l26 = LG(ctx, 28), l27 = LG(ctx, 29), l28 = LG(ctx, 30);
  const panneau = entre(l27, -0.2, 0.5) * (1 - entre(l28, -0.3, 0.5));
  const cases = Array.from({ length: 45 }, (_, i) => { const a = entre(l27, 0.2 + i * 0.03, 0.15); const x = 150 + (i % 9) * 48, y = 250 + Math.floor(i / 9) * 48;
    return `<rect x="${x}" y="${y}" width="40" height="40" rx="6" fill="${a > 0.5 ? OR_C : "#2a5a52"}" stroke="${OR}" stroke-width="2"/>${a > 0.5 ? `<path d="M${x + 10} ${y + 20}l7 8l14 -16" stroke="#5a3a00" stroke-width="4" fill="none" stroke-linecap="round" opacity="${a}"/>` : ""}`; }).join("");
  const livres = Array.from({ length: 27 }, (_, i) => { const a = entre(l27, 2.0 + i * 0.035, 0.25); const x = 128 + i * 17.5;
    return a > 0 ? `<rect x="${x}" y="${560 - 70 + (1 - a) * -80}" width="15" height="70" rx="2" fill="${["#a83a3a", "#3a5a8a", "#3a7a5a", "#7a2a6a", "#b8862a"][i % 5]}" opacity="${a}"/><rect x="${x + 3}" y="${560 - 60 + (1 - a) * -80}" width="9" height="4" fill="#f6d77a" opacity="${a}"/>` : ""; }).join("");
  const bravo = entre(l27, 6.35, 0.4);
  return `${etiquette(360, 380, "les noces de l'Agneau", fen(l26, 3.2, 8.9), { couleur: "#5a3a00", fond: OR_C })}
    ${panneau > 0 ? `<g opacity="${panneau.toFixed(3)}"><rect x="90" y="170" width="540" height="560" rx="26" fill="#0f3632" opacity=".93"/>
      <text x="360" y="225" text-anchor="middle" ${SANS} font-weight="700" font-size="18" letter-spacing="4" fill="${OR}">45 JOURS</text>${cases}
      <path d="M118 560h484" stroke="#8a6a44" stroke-width="8"/>${livres}
      <text x="360" y="600" text-anchor="middle" ${SANS} font-weight="700" font-size="18" letter-spacing="4" fill="${OR}" opacity="${entre(l27, 2.0, 0.4)}">27 LIVRES</text>
      <text x="360" y="660" text-anchor="middle" ${SERIF} font-size="30" fill="#fbf6ea" opacity="${entre(l27, 3.8, 0.4)}">Tout le Nouveau Testament</text>
      ${bravo > 0 ? `<g transform="translate(360 470) scale(${(0.6 + 0.4 * bravo + Math.sin(ctx.t * 6) * 0.02).toFixed(3)})" opacity="${bravo}">${rayons(0, 0, ctx.t, "#f6d77a", 16, 0.3, 300)}
        <rect x="-170" y="-62" width="340" height="110" rx="55" fill="${OR_C}"/><text x="0" y="22" text-anchor="middle" ${SERIF} font-size="76" fill="#5a3a00">Bravo !</text></g>` : ""}</g>` : ""}
    ${parole(360, 380, "Relisez", fen(l28, 3.5, 4.95), 28)}
    ${parole(360, 380, "Priez", fen(l28, 5.0, 6.3), 28)}
    ${parole(360, 380, "Dites à quelqu'un : « Viens »", entre(l28, 6.4, 0.35), 24)}`;
};
function brebis(x, y, s, sens) {
  const laine = "#fbf8f0", ombre = "#dcd2c0", peau = "#3a302c";
  const by = -70, ry = 34;
  const jambes = [-36, -22, 24, 38].map((jx) => `<path d="M${jx} -44L${jx} 0" stroke="${peau}" stroke-width="9" stroke-linecap="round"/>`).join("");
  const bosses = [-48, -30, -12, 6, 24, 42].map((bx, i) => `<circle cx="${bx}" cy="${by - ry + 10 + (i % 2) * 4}" r="${16 + (i % 3) * 2}" fill="${laine}"/>`).join("") +
    [-44, -16, 14, 40].map((bx) => `<circle cx="${bx}" cy="${by + ry - 12}" r="15" fill="${ombre}"/>`).join("");
  return `<g transform="translate(${x} ${y}) scale(${s * sens} ${s})">
    ${jambes}<circle cx="-64" cy="${by - 6}" r="10" fill="${laine}"/>
    <ellipse cx="0" cy="${by}" rx="64" ry="${ry}" fill="${laine}"/>${bosses}
    <g transform="translate(62 -94) scale(1.35)">
      <ellipse cx="-6" cy="-14" rx="12" ry="5" fill="${peau}" transform="rotate(-30 -6 -14)"/>
      <ellipse cx="8" cy="2" rx="14" ry="20" fill="${peau}" transform="rotate(-24 8 2)"/>
      <circle cx="0" cy="-16" r="11" fill="${laine}"/><circle cx="8" cy="-6" r="4.2" fill="#fbf6ea"/><circle cx="9" cy="-5.6" r="2.2" fill="#14100e"/>
    </g></g>`;
}

// ---------------------------------------------------------------- 2. Jean, sa lampe, à Éphèse
SCENES.lampe = (ctx) => {
  const t = ctx.t, l = LG(ctx, 10);
  const leve = entre(l, 2.0, 0.8);
  return `${murEnduit(-160, -100, 1040, 900, "#8e7254", "#7a5e42", 61)}
    <path d="M-160 -100H880v70H-160z" fill="#4a3220"/>
    <rect x="70" y="220" width="150" height="180" rx="6" fill="#1a2048"/><path d="M145 220v180M70 310h150" stroke="#4a3220" stroke-width="8"/>
    <circle cx="110" cy="262" r="3" fill="#fff"/><circle cx="190" cy="350" r="2" fill="#fff"/>
    ${dallage(800, 1080, "#7a6044", "#5e4832")}
    ${banc(300, 1000, 0.95)}
    ${place({ qui: "jeanVieux", assis: true, objet: "rouleau", brasAvant: 40 + leve * 20, brasArriere: 10, bouche: boucheDe(ctx, "jean", "sourire"), yeux: yeuxDe(ctx, 3), regard: l < 2.0 ? "bas" : undefined, tete: 4 - leve * 6 }, 250, 1000, 1.02, 1)}
    ${table(560, 822, 0.9)}
    <g transform="translate(480 818)"><rect x="-6" y="-8" width="90" height="10" fill="#efe0bb"/><rect x="-10" y="-12" width="8" height="18" rx="4" fill="#a8874f"/><rect x="82" y="-12" width="8" height="18" rx="4" fill="#a8874f"/></g>
    ${lampeHuile("la-l", 620, 818, t, 1.3, 0.8 + leve * 0.5)}
    ${vignette("la", 0.5)}`;
};
HUD.lampe = (ctx) => {
  const l = LG(ctx, 10);
  return `${etiquette(360, 380, "Éphèse, vers l'an 96", fen(l, 0.2, 2.0), { couleur: "#fff", fond: "#3a3020", taille: 20 })}
    ${parole(470, 450, "un seul mot", entre(l, 3.3, 0.4), 26)}`;
};

// ---------------------------------------------------------------- 3. Titre : « Viens. »
SCENES.titre = (ctx) => {
  const t = ctx.t, l = LG(ctx, 11);
  const r = entre(l, 0.1, 1.6);
  return `${ciel("ti", [[0, "#0b2a27"], [0.6, "#16423c"], [1, "#2a5a4c"]])}
    ${halo("ti-h", 360, 520, 420, "#f6d77a", 0.35 + r * 0.3)}${rayons(360, 520, t, "#fff2b0", 14, 0.08 + r * 0.06, 900)}
    <defs><clipPath id="ti-c"><rect x="100" y="380" width="${(520 * r).toFixed(1)}" height="200"/></clipPath></defs>
    <text x="360" y="540" text-anchor="middle" ${SERIF} font-size="170" fill="${OR_C}" clip-path="url(#ti-c)">Viens.</text>
    <text x="360" y="640" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="5" fill="#fbf6ea" opacity="${entre(l, 1.2, 0.6)}">APOCALYPSE 17 – 22</text>`;
};

// ---------------------------------------------------------------- 13. Générique : la grâce, merci, les titres
const TITRES = ["La Samaritaine", "L'aveugle-né", "La nuit du reniement", "Le feu de braises", "Un seul mot", "Impur", "Citoyen romain", "La mer fermée", "Meurtrier ou dieu ?", "Fils adoptif", "La branche sauvage", "Folie", "La couronne qui se fane", "Les membres du corps", "Le parfum du triomphe", "Quarante moins un", "Le pédagogue", "Le mur", "Je peux tout", "La dette clouée", "Pas comme les autres", "Être un modèle", "Raviver le don", "Comme un frère", "Le voile déchiré", "Un petit feu", "L'or éprouvé par le feu", "Il use de patience", "N'imite pas le mal, mais le bien", "Ton premier amour", "Les prières des saints", "Noël vu du ciel"];
function disposition() {
  const T = 25, larg = 640, lignes = [[]];
  let w = 0;
  TITRES.forEach((s, i) => {
    const lw = s.length * T * 0.48 + 34;
    if (w + lw > larg && lignes[lignes.length - 1].length) { lignes.push([]); w = 0; }
    lignes[lignes.length - 1].push([s, i, lw]); w += lw;
  });
  return lignes.map((ln, k) => { const tot = ln.reduce((a, b) => a + b[2], 0); let x = 360 - tot / 2; return ln.map(([s, i, lw]) => { const r = [s, i, x + lw / 2, 380 + k * 44]; x += lw; return r; }); }).flat();
}
const DISPO = disposition();
SCENES.generique = (ctx) => {
  const t = ctx.t, g = LG(ctx, 31), m = LG(ctx, 32);
  const grace = entre(g, 0.2, 0.8) * (1 - entre(m, -0.5, 0.6));
  const monte = entre(m, 3.0, 1.2);
  const fin = entre(m, 16.2, 1.0);
  return `${ciel("ge", [[0, "#0b2a27"], [0.6, "#0f3632"], [1, "#16423c"]], 1280)}
    ${halo("ge-h", 360, 1080, 420, "#f6d77a", 0.18 + fin * 0.3)}
    ${poussiere(t, 40, "#f6d77a", [0, 0, 720, 1280], 6, 7)}
    ${grace > 0 ? `<g opacity="${grace.toFixed(3)}">
      <text x="360" y="520" text-anchor="middle" ${SERIF} font-size="44" fill="#fbf6ea">Que la grâce</text>
      <text x="360" y="580" text-anchor="middle" ${SERIF} font-size="44" fill="#fbf6ea">du Seigneur Jésus</text>
      <text x="360" y="640" text-anchor="middle" ${SERIF} font-size="44" fill="#fbf6ea">soit avec vous tous.</text>
      <text x="360" y="730" text-anchor="middle" ${SERIF} font-size="56" fill="${OR_C}" opacity="${entre(g, 4.1, 0.5)}">Amen.</text>
      <text x="360" y="800" text-anchor="middle" ${SANS} font-weight="700" font-size="18" letter-spacing="4" fill="${OR}">APOCALYPSE 22.21</text></g>` : ""}
    <g transform="translate(0 ${mix(0, -380, monte).toFixed(1)})" opacity="${entre(m, 0.0, 0.7)}">
      <text x="360" y="520" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="6" fill="${OR}">EXERCICE DE PRIÈRE</text>
      <text x="360" y="600" text-anchor="middle" ${SERIF} font-size="50" fill="#fbf6ea">Merci d'avoir marché</text>
      <text x="360" y="664" text-anchor="middle" ${SERIF} font-size="50" fill="#fbf6ea" opacity="${entre(m, 1.2, 0.7)}">avec nous ces 45 jours</text>
    </g>
    ${DISPO.map(([s, i, x, y]) => { const a = entre(m, 4.0 + i * 0.33, 0.5); return a > 0 ? `<text x="${x.toFixed(1)}" y="${(y + (1 - a) * 14).toFixed(1)}" text-anchor="middle" ${SERIF} font-size="25" fill="${i === TITRES.length - 1 ? OR_C : "#e8efe8"}" opacity="${(a * (0.9 - fin * 0.35)).toFixed(3)}">${s.replace(/'/g, "’")}</text>${i < TITRES.length - 1 && DISPO[i + 1] && DISPO[i + 1][3] === y ? `<circle cx="${(x + (DISPO[i + 1][2] - x) / 2).toFixed(1)}" cy="${y - 8}" r="2.5" fill="${OR}" opacity="${(a * 0.7).toFixed(2)}"/>` : ""}` : ""; }).join("")}
    <text x="360" y="${1110 + (1 - fin) * 20}" text-anchor="middle" ${SERIF} font-size="110" fill="${OR_C}" opacity="${fin}">Viens.</text>`;
};

// ---------------------------------------------------------------- 18. Écran final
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
