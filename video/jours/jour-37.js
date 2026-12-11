// Jour 37 — « Le voile déchiré » (Hébreux 5 – 10)

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const OR = "#e0b84e", OR_C = "#f6d77a", OR_F = "#a8822a";

/** Personnages éclairés : enveloppe un groupe dans un filtre de lumière déjà défini. */
const eclaire = (id, contenu) => `<g filter="url(#${id})">${contenu}</g>`;
/** Tremblement (séisme) : petit décalage pseudo-aléatoire. */
const secousse = (t, a) => a <= 0 ? [0, 0] : [Math.sin(t * 71) * a + Math.sin(t * 43) * a * 0.5, Math.cos(t * 67) * a * 0.7];

/** Fumée : volutes floues qui montent et s'élargissent. */
function fumee(p, x, y, t, o = {}) {
  const n = o.n || 14, h = o.h || 300, c = o.couleur || "#f2efe8", l = o.larg || 30, op = o.op ?? 0.5, vent = o.vent ?? 0.2;
  return `<defs><filter id="${p}-fm" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="${o.flou || 8}"/></filter></defs>
    <g filter="url(#${p}-fm)">${Array.from({ length: n }, (_, i) => {
      const ph = (t * (o.v || 0.22) + i / n) % 1, yy = y - ph * h;
      const xx = x + Math.sin(t * 0.9 + i * 1.3 + ph * 4) * l * 0.6 * ph + vent * ph * h * 0.4, r = l * (0.35 + ph * 1.4);
      return `<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" opacity="${(op * Math.sin(Math.PI * Math.min(1, ph * 1.3))).toFixed(3)}"/>`;
    }).join("")}</g>`;
}

/** Flamme vacillante. */
function flamme(x, y, s, t, g = 0) {
  const f = 1 + Math.sin(t * 13 + g) * 0.08 + Math.sin(t * 7.7 + g * 2) * 0.06;
  return `<g transform="translate(${x} ${y}) scale(${(s * f).toFixed(3)} ${(s * f * (1 + Math.sin(t * 17 + g) * 0.07)).toFixed(3)})">
    <path d="M0 0q-11 -12 0 -34q11 22 0 34z" fill="#ffb02e"/><path d="M0 -2q-5 -7 0 -18q5 11 0 18z" fill="#fff2b0"/></g>`;
}

/** Chérubin brodé (motif du voile). */
function cherubin(x, y, s, c = OR, c2 = OR_C) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-3 -2q-30 -6 -44 -46q16 8 24 2q-4 12 6 18q-10 0 -8 10q10 -2 22 8z" fill="${c}"/>
    <path d="M3 -2q30 -6 44 -46q-16 8 -24 2q4 12 -6 18q10 0 8 10q-10 -2 -22 8z" fill="${c}"/>
    <path d="M-12 -14q-14 -6 -24 -24M-8 -6q-14 -2 -22 -12M12 -14q14 -6 24 -24M8 -6q14 -2 22 -12" stroke="${c2}" stroke-width="2" fill="none"/>
    <path d="M-7 2q7 34 0 38h14q-7 -4 0 -38z" fill="${c}"/>
    <circle cx="0" cy="-10" r="8" fill="${c2}"/><circle cx="0" cy="-10" r="8" fill="none" stroke="${c}" stroke-width="2"/>
  </g>`;
}
const etoileBrodee = (x, y, r, c) => `<path d="M${x} ${y - r}L${x + r * 0.25} ${y - r * 0.25}L${x + r} ${y}L${x + r * 0.25} ${y + r * 0.25}L${x} ${y + r}L${x - r * 0.25} ${y + r * 0.25}L${x - r} ${y}L${x - r * 0.25} ${y - r * 0.25}z" fill="${c}"/>`;

/** Le tissu du voile : bleu, pourpre, écarlate et lin, chérubins brodés, plis qui ondulent. */
function tissuVoile(p, x, y, w, h, t) {
  const plis = Math.max(6, Math.round(w / 52)), lp = w / plis;
  const bande = (yy, hh) => `<rect x="${x}" y="${yy}" width="${w}" height="${hh * 0.4}" fill="#a3243a"/><rect x="${x}" y="${yy + hh * 0.4}" width="${w}" height="${hh * 0.25}" fill="#ece2cc"/><rect x="${x}" y="${yy + hh * 0.65}" width="${w}" height="${hh * 0.35}" fill="#5e2a72"/>
    ${Array.from({ length: Math.floor(w / 24) }, (_, i) => `<path d="M${x + 6 + i * 24} ${yy + hh * 0.2}l6 -${hh * 0.12}l6 ${hh * 0.12}l-6 ${hh * 0.12}z" fill="${OR}" opacity=".85"/>`).join("")}`;
  const hb = Math.min(60, h * 0.07), y1 = y + hb * 1.4, y2 = y + h - hb * 1.6;
  const cols = Math.max(2, Math.round(w / 150)), rows = Math.max(2, Math.round((y2 - y1) / 190));
  let motifs = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const mx = x + (c + 0.5 + (r % 2 ? 0.25 : -0.25)) * (w / cols), my = y1 + (r + 0.55) * ((y2 - y1) / rows);
    motifs += cherubin(mx, my, Math.min(1.1, w / cols / 130), (r + c) % 3 === 2 ? "#c4374a" : OR, (r + c) % 3 === 2 ? "#e8798a" : OR_C);
    motifs += etoileBrodee(mx + w / cols / 2, my - (y2 - y1) / rows / 2, 7, "#f2e3b0");
  }
  return `<defs><linearGradient id="${p}-vf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3c8c"/><stop offset=".55" stop-color="#22307a"/><stop offset="1" stop-color="#18215a"/></linearGradient>
      <linearGradient id="${p}-pl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".4" stop-color="#fff" stop-opacity=".06"/><stop offset=".58" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient></defs>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${p}-vf)"/>
    ${Array.from({ length: Math.floor(w / 7) }, (_, i) => `<path d="M${x + i * 7} ${y}v${h}" stroke="${i % 3 ? "#3a4aa0" : "#4a2a78"}" stroke-width="1.4" opacity=".35"/>`).join("")}
    ${motifs}
    ${bande(y + hb * 0.3, hb)}${bande(y2 + hb * 0.2, hb)}
    ${Array.from({ length: plis }, (_, i) => `<rect x="${(x + i * lp + Math.sin(t * 0.8 + i) * 3).toFixed(1)}" y="${y}" width="${(lp + 1).toFixed(1)}" height="${h}" fill="url(#${p}-pl)"/>`).join("")}
    ${Array.from({ length: Math.floor(w / 16) }, (_, i) => `<path d="M${x + 8 + i * 16} ${y + h}v${8 + (i % 2) * 4}" stroke="${OR}" stroke-width="4" stroke-linecap="round"/>`).join("")}`;
}

/** Le voile, éventuellement déchiré de haut en bas (dech 0→1) et ouvert (ouv 0→1). */
function voile(p, x, y, w, h, t, dech = 0, ouv = 0) {
  const base = `<defs><g id="${p}-tissu">${tissuVoile(p, x, y, w, h, t)}</g></defs>`;
  if (dech <= 0) return `${base}<use href="#${p}-tissu"/>`;
  const cx = x + w / 2, yT = y + h * dech;
  const j = (yy) => (hasard(Math.round(yy / 9) + 3) - 0.5) * 16 + Math.sin(yy * 0.045) * 7;
  const g = (yy) => (5 + ouv * (24 + 150 * (yy - y) / h)) * clamp((yT - yy) / 110);
  const ys = []; for (let yy = y; yy < yT; yy += 14) ys.push(yy); ys.push(yT);
  const bordG = ys.map((yy) => [cx - g(yy) + j(yy), yy]), bordD = ys.map((yy) => [cx + g(yy) + j(yy), yy]);
  const pts = (l) => l.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(" L");
  const fils = (l, s) => l.filter((_, i) => i % 2 === 0).map(([a, b], i) => `<path d="M${a.toFixed(1)} ${b.toFixed(1)}l${(s * (4 + hasard(i + b) * 9)).toFixed(1)} ${(hasard(i) * 6 - 2).toFixed(1)}" stroke="#efe0b8" stroke-width="1.6" opacity=".8"/>`).join("");
  return `${base}<defs>
      <clipPath id="${p}-cg"><path d="M${x} ${y} L${pts(bordG)} L${x + w} ${yT} L${x + w} ${y + h} L${x} ${y + h}z"/></clipPath>
      <clipPath id="${p}-cd"><path d="M${x + w} ${y} L${pts(bordD)} L${x + w} ${yT}z"/></clipPath></defs>
    <use href="#${p}-tissu" clip-path="url(#${p}-cg)"/><use href="#${p}-tissu" clip-path="url(#${p}-cd)"/>
    <path d="M${pts(bordG)}" stroke="#fff3c4" stroke-width="${2 + ouv * 3}" fill="none" opacity="${0.5 + ouv * 0.5}"/><path d="M${pts(bordD)}" stroke="#fff3c4" stroke-width="${2 + ouv * 3}" fill="none" opacity="${0.5 + ouv * 0.5}"/>
    ${fils(bordG, 1)}${fils(bordD, -1)}`;
}

/** Chandelier d'or à sept branches. */
function menorah(p, x, y, s, t, force = 1) {
  const Y = -300, bras = [60, 105, 150];
  return `${halo(p + "-mn", x, y + (Y - 10) * s, 300 * s, "#ffc35a", 0.42 * force)}
    <g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-46 0q20 -26 46 -34q26 8 46 34z" fill="${OR_F}"/><path d="M-40 -2q18 -22 40 -28" stroke="${OR_C}" stroke-width="3" fill="none"/>
      <rect x="-7" y="${Y}" width="14" height="${-Y - 30}" fill="${OR}"/><rect x="-7" y="${Y}" width="5" height="${-Y - 30}" fill="${OR_C}"/>
      ${bras.map((r) => `<path d="M${-r} ${Y} A${r} ${r} 0 0 0 ${r} ${Y}" stroke="${OR}" stroke-width="10" fill="none"/><path d="M${-r} ${Y} A${r} ${r} 0 0 0 ${r} ${Y}" stroke="${OR_C}" stroke-width="3" fill="none" transform="translate(-2 -2)"/>`).join("")}
      ${[-150, -105, -60, 0, 60, 105, 150].map((bx) => `<ellipse cx="${bx}" cy="${Y + 3}" rx="13" ry="6" fill="${OR_F}"/><path d="M${bx - 13} ${Y}q13 -12 26 0z" fill="${OR}"/>`).join("")}
      ${[-110, -70, -40, -150].map((k, i) => `<ellipse cx="0" cy="${Y + 40 + i * 50}" rx="12" ry="8" fill="${OR}"/><ellipse cx="-3" cy="${Y + 38 + i * 50}" rx="5" ry="3" fill="${OR_C}"/>`).join("")}
      ${[-150, -105, -60, 0, 60, 105, 150].map((bx, i) => flamme(bx, Y - 4, 0.9, t, i * 1.7)).join("")}
    </g>`;
}

/** Table des pains de présentation : douze pains en deux piles. */
function tablePains(x, y, s) {
  const pain = (px, py) => `<ellipse cx="${px}" cy="${py}" rx="40" ry="10" fill="#c98f45"/><ellipse cx="${px}" cy="${py - 3}" rx="36" ry="7" fill="#e0ad62"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="2" rx="110" ry="12" fill="#000" opacity=".25"/>
    <path d="M-80 -110v110M80 -110v110M-56 -110v100M56 -110v100" stroke="${OR_F}" stroke-width="10"/>
    <path d="M-80 -60h160" stroke="${OR}" stroke-width="6"/>
    <rect x="-100" y="-126" width="200" height="20" fill="${OR}"/><rect x="-100" y="-126" width="200" height="6" fill="${OR_C}"/>
    <path d="M-100 -132h200" stroke="${OR_F}" stroke-width="6"/>
    ${[0, 1, 2, 3, 4, 5].map((k) => pain(-48, -136 - k * 11)).join("")}${[0, 1, 2, 3, 4, 5].map((k) => pain(48, -136 - k * 11)).join("")}
    <path d="M-60 -206q12 -10 24 0z M36 -206q12 -10 24 0z" fill="${OR}"/>
  </g>`;
}

/** Autel des parfums, avec la fumée de l'encens. */
function autelParfums(p, x, y, s, t) {
  return `${fumee(p + "-ap", x, y - 115 * s, t, { h: 420 * s, larg: 16 * s, op: 0.4, couleur: "#efe8dc", v: 0.18, vent: -0.05 })}
    <g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="2" rx="60" ry="9" fill="#000" opacity=".25"/>
      <rect x="-38" y="-104" width="76" height="104" fill="${OR}"/><rect x="-38" y="-104" width="20" height="104" fill="${OR_C}" opacity=".6"/><rect x="18" y="-104" width="20" height="104" fill="${OR_F}" opacity=".6"/>
      <rect x="-44" y="-112" width="88" height="10" fill="${OR_F}"/>
      <path d="M-44 -112l-4 -14l12 6zM44 -112l4 -14l-12 6z" fill="${OR}"/>
      <ellipse cx="0" cy="-114" rx="30" ry="6" fill="#7a2a12"/><ellipse cx="-8" cy="-115" rx="6" ry="2.5" fill="#ff8a2a"/><ellipse cx="9" cy="-114" rx="5" ry="2" fill="#ffb04a"/>
    </g>`;
}

/** Le lieu saint : murs plaqués d'or, le voile au fond, le chandelier, la table, l'autel des parfums. */
function sanctuaire(p, t, o = {}) {
  const dech = o.dech || 0, ouv = o.ouv || 0, lum = o.lum || 0;
  const vx = 70, vy = 110, vw = 580, vh = 740;
  const palmier = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${OR_C}" stroke-width="3" opacity=".55"><path d="M0 0v-80"/><path d="M0 -80q-26 -4 -36 16M0 -80q26 -4 36 16M0 -80q-16 -20 -34 -18M0 -80q16 -20 34 -18M0 -80q0 -20 -6 -30"/></g>`;
  return `<defs>
      <linearGradient id="${p}-mg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a1d0c"/><stop offset="1" stop-color="#7a5a24"/></linearGradient>
      <linearGradient id="${p}-md" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#2a1d0c"/><stop offset="1" stop-color="#7a5a24"/></linearGradient>
      <linearGradient id="${p}-pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1508"/><stop offset="1" stop-color="#5a4218"/></linearGradient>
      <radialGradient id="${p}-ss" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#fff2c0"/><stop offset=".75" stop-color="#ffc85a"/><stop offset="1" stop-color="#c07a1a"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="#2a1e0e"/>
    <rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="url(#${p}-ss)" opacity="${clamp(lum)}"/>
    ${voile(p + "-vo", vx, vy, vw, vh, t, dech, ouv)}
    <!-- Tringle et anneaux -->
    <rect x="${vx - 20}" y="${vy - 12}" width="${vw + 40}" height="12" rx="6" fill="${OR}"/><rect x="${vx - 20}" y="${vy - 12}" width="${vw + 40}" height="4" rx="2" fill="${OR_C}"/>
    ${Array.from({ length: 15 }, (_, i) => `<circle cx="${vx + 10 + i * (vw - 20) / 14}" cy="${vy - 2}" r="7" fill="none" stroke="${OR_F}" stroke-width="3"/>`).join("")}
    <!-- Plafond, murs latéraux, sol -->
    <path d="M-160 -100H880L${vx + vw} ${vy - 14}H${vx}z" fill="url(#${p}-pf)"/>
    ${[0.2, 0.4, 0.6, 0.8].map((u) => `<path d="M${mix(-160, 880, u)} -100L${mix(vx, vx + vw, u)} ${vy - 14}" stroke="${OR_F}" stroke-width="3" opacity=".6"/>`).join("")}
    <path d="M-160 -100L${vx} ${vy - 14}V${vy + vh}L-160 1080z" fill="url(#${p}-mg)"/>
    <path d="M880 -100L${vx + vw} ${vy - 14}V${vy + vh}L880 1080z" fill="url(#${p}-md)"/>
    ${[0.25, 0.55, 0.8].map((u) => `<path d="M${mix(-160, vx, u)} ${mix(-100, vy - 14, u)}V${mix(1080, vy + vh, u)}" stroke="${OR}" stroke-width="3" opacity=".45"/><path d="M${mix(880, vx + vw, u)} ${mix(-100, vy - 14, u)}V${mix(1080, vy + vh, u)}" stroke="${OR}" stroke-width="3" opacity=".45"/>`).join("")}
    ${palmier(-60, 560, 1.2)}${palmier(30, 520, 0.8)}${palmier(780, 560, 1.2)}${palmier(690, 520, 0.8)}
    ${cherubin(-40, 300, 0.9, "#c79a38", "#e8c868")}${cherubin(760, 300, 0.9, "#c79a38", "#e8c868")}
    ${dallage(vy + vh, 1080, "#6a5130", "#4f3a22")}
    ${halo(p + "-sol", 360, vy + vh + 60, 420, "#ffd37a", 0.25 + lum * 0.4)}
    ${menorah(p, 140, 935, 0.95, t)}
    ${tablePains(585, 930, 0.95)}
    ${o.autel === false ? "" : autelParfums(p, 360, 990, 0.9, t)}`;
}

/** Une main ouverte, doigts vers le haut, poignet en (0,0). */
function mainSvg(x, y, s, rot = 0, peau = "#c68a5e", ombre = "#9e6440") {
  const doigts = [[-44, 88, 25], [-15, 108, 27], [14, 102, 26], [42, 80, 23]];
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <rect x="-52" y="-6" width="104" height="80" rx="10" fill="#ece3cf"/><path d="M-52 10h104" stroke="#d2c4a4" stroke-width="4"/>
    <path d="M-58 -112q-8 50 4 106h100q14 -56 6 -106z" fill="${peau}"/>
    ${doigts.map(([cx, L, w]) => `<rect x="${cx - w / 2}" y="${-112 - L + w / 2}" width="${w}" height="${L}" rx="${w / 2}" fill="${peau}"/>
      <rect x="${cx - w / 2 + 5}" y="${-112 - L + w / 2 + 4}" width="${w - 10}" height="16" rx="7" fill="#e8b892" opacity=".85"/>
      <path d="M${cx - w / 2 + 5} ${-112 - L * 0.45}q${w / 2 - 5} 4 ${w - 10} 0M${cx - w / 2 + 6} ${-112 - L * 0.08}q${w / 2 - 6} 4 ${w - 12} 0" stroke="${ombre}" stroke-width="2" fill="none" opacity=".6"/>`).join("")}
    <path d="M-54 -44q-44 -26 -46 -70q0 -14 14 -12q10 24 40 40z" fill="${peau}"/><path d="M-92 -116q6 -6 12 2" stroke="#e8b892" stroke-width="6" stroke-linecap="round"/>
    <path d="M-30 -60q20 16 52 6M-40 -30q30 14 70 0" stroke="${ombre}" stroke-width="2.4" fill="none" opacity=".5"/>
    <path d="M30 -110q14 40 6 100" stroke="${ombre}" stroke-width="10" opacity=".18" fill="none"/>
  </g>`;
}

/** Étiquette sur fond clair, avec une flèche optionnelle. */
function etiquette(x, y, texte, a, o = {}) {
  if (a <= 0) return "";
  const l = texte.length * (o.taille || 22) * 0.54 + 36;
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x} ${y + (1 - a) * 12})">
    ${o.vers ? `<path d="M0 0L${o.vers[0]} ${o.vers[1]}" stroke="${o.trait || "#fff6df"}" stroke-width="3" stroke-dasharray="6 6"/><circle cx="${o.vers[0]}" cy="${o.vers[1]}" r="6" fill="${o.trait || "#fff6df"}"/>` : ""}
    <rect x="${-l / 2}" y="-24" width="${l}" height="44" rx="22" fill="${o.fond || "#fffaf0"}" opacity=".95"/>
    <text x="0" y="6" text-anchor="middle" ${SANS} font-weight="700" font-size="${o.taille || 22}" fill="${o.couleur || "#024542"}">${texte}</text></g>`;
}

// ---------------------------------------------------------------- 1. Jérusalem, le Temple
SCENES.jerusalem = (ctx) => {
  const t = ctx.t;
  const pierres = [];
  for (let r = 0; r < 15; r++) for (let c = 0; c < 16; c++) {
    const x = -160 + c * 68 + (r % 2) * 34 - 34, y = 702 + r * 26;
    pierres.push(`<rect x="${x + 2}" y="${y + 2}" width="64" height="22" fill="${teinte("#d4bb8f", "#c9ad80", hasard(r * 16 + c))}"/><rect x="${x + 7}" y="${y + 6}" width="54" height="14" fill="#e2cca2" opacity=".55"/>`);
  }
  const ville = [];
  for (let i = 0; i < 30; i++) {
    const x = -170 + i * 36 + hasard(i) * 14, y = 520 + hasard(i + 40) * 50;
    ville.push(maison(x, y, 30 + hasard(i + 3) * 26, 34 + hasard(i + 5) * 26, { toitPlat: true, fenetres: 1, porte: false, mur: teinte("#e9d7b4", "#d8c19a", hasard(i + 9)), ombreMur: "#c3a87c" }));
  }
  const eclat = 0.5 + 0.5 * Math.sin(t * 2.2);
  return `${ciel("je", [[0, "#7fa9d4"], [0.42, "#c3d6e2"], [0.7, "#f2dcae"], [1, "#efc68a"]])}
    ${astre("je-s", 650, 170, 36, "#fff6d8", "#ffe3a0", 0.55)}
    ${nuages(t, [[60, 150, 0.6, 4, 0.85], [430, 90, 0.45, 3, 0.7], [740, 250, 0.5, 5, 0.6]], "#fff8ec", "#e9dcc8")}
    ${oiseaux(t, 4, 210, "#5a4a3a", 26, 0.8)}
    ${collines(520, 30, "#c7ad84", 4)}
    ${ville.join("")}
    ${collines(600, 10, "#d6bf96", 6)}
    ${fumee("je-f", 300, 600, t, { h: 380, larg: 26, op: 0.55, couleur: "#f6f1ea", v: 0.12, vent: -0.5, flou: 10 })}
    <!-- Le sanctuaire : façade de marbre blanc et d'or -->
    <defs><linearGradient id="je-m" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#f3ead8"/><stop offset="1" stop-color="#d9ccb0"/></linearGradient></defs>
    <rect x="250" y="330" width="260" height="290" fill="url(#je-m)"/>
    <rect x="470" y="330" width="40" height="290" fill="#cdbd9c" opacity=".5"/>
    ${Array.from({ length: 33 }, (_, i) => `<path d="M${252 + i * 8} 330v-12" stroke="${OR}" stroke-width="2.2"/>`).join("")}
    <rect x="244" y="326" width="272" height="14" fill="${OR}"/><rect x="244" y="326" width="272" height="4" fill="${OR_C}"/>
    <rect x="250" y="356" width="260" height="6" fill="${OR}" opacity=".85"/>
    ${[268, 300, 460, 492].map((x) => `<rect x="${x - 7}" y="372" width="14" height="248" fill="#e8dcc4"/><rect x="${x - 9}" y="366" width="18" height="8" fill="${OR}"/>`).join("")}
    <!-- La porte : on aperçoit l'or et le rideau extérieur -->
    <rect x="340" y="392" width="80" height="228" fill="#3a2a14"/>
    <rect x="348" y="400" width="64" height="220" fill="${OR_F}"/>
    <rect x="356" y="410" width="48" height="210" fill="#2a3a86"/><rect x="356" y="410" width="48" height="14" fill="#a3243a"/><rect x="356" y="424" width="48" height="6" fill="#5e2a72"/>
    <path d="M330 384q50 -26 100 0" stroke="${OR}" stroke-width="7" fill="none"/>
    ${Array.from({ length: 7 }, (_, i) => `<circle cx="${336 + i * 15}" cy="${388 - Math.sin(i / 6 * Math.PI) * 14}" r="5" fill="${OR_C}"/><circle cx="${340 + i * 15}" cy="${396 - Math.sin(i / 6 * Math.PI) * 12}" r="4" fill="${OR}"/>`).join("")}
    <g opacity="${eclat.toFixed(2)}">${etoileBrodee(258, 330, 12, "#fffbe8")}${etoileBrodee(470, 344, 8, "#fffbe8")}</g>
    <!-- Cours intérieures et porte de Nicanor -->
    <rect x="160" y="590" width="440" height="60" fill="#ead9b8"/><rect x="160" y="590" width="440" height="8" fill="#d6c19c"/>
    <rect x="335" y="552" width="90" height="98" fill="#e2cfab"/><rect x="335" y="548" width="90" height="8" fill="${OR}"/>
    <path d="M356 650v-56q24 -22 48 0v56z" fill="#b0782e"/><path d="M380 650v-74" stroke="#8a5a20" stroke-width="2"/>
    <!-- Le portique de Salomon, sur le rempart -->
    <path d="M-160 640H880v12H-160z" fill="#b96b3e"/>
    ${Array.from({ length: 52 }, (_, i) => `<path d="M${-160 + i * 20} 640l10 -6l10 6" fill="#a45a30"/>`).join("")}
    <rect x="-160" y="652" width="1040" height="48" fill="#8a7458"/>
    ${Array.from({ length: 36 }, (_, i) => `<rect x="${-150 + i * 30}" y="652" width="10" height="48" fill="#efe3cc"/>`).join("")}
    <rect x="330" y="612" width="100" height="88" fill="#e4d1ad"/><rect x="326" y="606" width="108" height="10" fill="#c9b28a"/>
    ${[350, 380, 410].map((x) => `<path d="M${x - 10} 700v-34q10 -12 20 0v34z" fill="#5a4428"/>`).join("")}
    <!-- Le rempart d'Hérode -->
    <rect x="-160" y="700" width="1040" height="380" fill="#bfa47a"/>
    ${pierres.join("")}
    <!-- Le mont des Oliviers, au premier plan -->
    <path d="M-160 960q220 -60 420 -10t620 -30V1080H-160z" fill="#8c8a5a"/>
    ${olivier(-40, 1000, 1.1, t)}${olivier(760, 990, 1.2, t)}${olivier(600, 1040, 0.8, t)}
    ${herbes(1060, 36, t, "#6f7a44", "#e8d8a0", 4)}`;
};
HUD.jerusalem = () => vignette("je", 0.35);

// ---------------------------------------------------------------- 2. Le lieu saint et son voile
SCENES.voile = (ctx) => sanctuaire("vo", ctx.t, {});
HUD.voile = () => vignette("vo", 0.55);

// ---------------------------------------------------------------- 3. Titre
SCENES.titre = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const fente = entre(lt, 3.6, 2.6);
  return `${tissuVoile("ti", -160, -100, 1040, 1180, t)}
    <rect x="-160" y="-100" width="1040" height="1180" fill="#0a0612" opacity=".45"/>
    ${fente > 0 ? `<path d="M360 -100L${360 + Math.sin(lt * 3) * 2} ${-100 + fente * 520}" stroke="#fff6d8" stroke-width="${2 + fente * 2}" opacity="${0.7 * fente}"/>${halo("ti-f", 360, -100 + fente * 520, 90, "#fff2c0", 0.5 * fente)}` : ""}`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.35, 0.7), b = entre(ctx.lt, 0.9, 0.7), c = entre(ctx.lt, 1.6, 0.7);
  return `${vignette("ti", 0.7)}
    <rect x="80" y="${380}" width="560" height="290" rx="26" fill="#0b0a1a" opacity="${0.55 * a}"/>
    <text x="360" y="${490 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="86" fill="#fff6df" opacity="${a}">Le voile</text>
    <text x="360" y="${580 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="86" fill="#f6c75a" opacity="${b}">déchiré</text>
    <g opacity="${c}"><path d="M260 616h200" stroke="#f6c75a" stroke-width="2"/>
      <text x="360" y="650" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="4" fill="#f3e2c8">HÉBREUX 10</text></g>`;
};

// ---------------------------------------------------------------- 4. Le grand prêtre s'avance
SCENES.pretre = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(3);
  const u = entre(l, -0.2, 5.2);
  const x = mix(60, 300, u), marche = u > 0 && u < 1;
  const tinte = marche ? Math.abs(Math.sin(t * 7)) : 0;
  return `${sanctuaire("pr", t, {})}
    ${eclairage("pr-l", LUMIERES.lampe, 0.7)}
    ${eclaire("pr-l", place({ qui: "grandPretre", objet: "encensoir", brasAvant: 28, brasArriere: marche ? 8 + Math.sin(t * 6) * 8 : 6, pas: marche ? t * 6 : 0, bouche: "grave", yeux: yeuxDe(ctx, 2), regard: "haut" }, x, 990, 0.95, 1))}
    ${fumee("pr-e", x + 36, 990 - 300, t, { h: 200, larg: 10, op: 0.35, v: 0.3, vent: -0.2 })}
    ${[0, 1, 2].map((k) => `<path d="M${x - 30 + k * 30} ${975 + Math.sin(t * 9 + k) * 2}l-8 -6M${x - 30 + k * 30} ${975}l8 -6" stroke="#ffe08a" stroke-width="2" opacity="${(tinte * (k === 1 ? 1 : 0.6)).toFixed(2)}"/>`).join("")}`;
};
HUD.pretre = (ctx) => {
  const a = entre(ctx.t, ctx.ligneDebut(3) + 0.6, 0.6);
  return `${vignette("pr", 0.55)}
    <g opacity="${a}" transform="translate(588 ${246 + (1 - a) * 14})">
      <rect x="-82" y="-56" width="164" height="128" rx="18" fill="#fffaf0"/><rect x="-82" y="-56" width="164" height="36" rx="18" fill="#a3243a"/><rect x="-82" y="-32" width="164" height="12" fill="#a3243a"/>
      <text x="0" y="-31" text-anchor="middle" ${SANS} font-weight="700" font-size="15" letter-spacing="2" fill="#fff">UNE FOIS</text>
      <text x="0" y="34" text-anchor="middle" ${SERIF} font-size="56" fill="#024542">1</text>
      <text x="0" y="60" text-anchor="middle" ${SANS} font-weight="700" font-size="14" letter-spacing="2" fill="#a3243a">PAR AN</text></g>`;
};

// ---------------------------------------------------------------- 5. Le changement de vêtements
SCENES.lin = (ctx) => {
  const t = ctx.t, l0 = ctx.fxDebut("lin");
  const sw = entre(t, l0 + 2.5, 1.4), ys = mix(400, 1000, sw);
  const perso = (qui) => place({ qui, brasAvant: 14, brasArriere: 10, bouche: "grave", yeux: yeuxDe(ctx, 4), tete: -2 }, 360, 965 + souffle(ctx) * 0.2, 1.22, 1);
  const plie = (x, y, c, c2, k) => `<rect x="${x}" y="${y}" width="140" height="18" rx="6" fill="${c}"/><path d="M${x + 6} ${y + 9}h128" stroke="${c2}" stroke-width="2"/>${k ? `<rect x="${x + 10}" y="${y - 16}" width="120" height="18" rx="6" fill="${c}"/>` : ""}`;
  return `${murEnduit(-160, -100, 1040, 920, "#cbb894", "#b9a37c", 37)}
    ${[0, 1, 2, 3, 4, 5].map((r) => `<path d="M-160 ${-60 + r * 140}H880" stroke="#a8916a" stroke-width="3" opacity=".5"/>`).join("")}
    <!-- Fenêtre haute et rayon de lumière -->
    <rect x="560" y="120" width="60" height="120" rx="30" fill="#fff1c8"/>
    <path d="M560 160L250 820H520L620 220z" fill="#fff4d0" opacity=".18"/>
    ${poussiere(t, 24, "#fff6d8", [280, 200, 300, 620], 6, 5)}
    ${dallage(820, 1080, "#b59d74", "#94805a")}
    <!-- Bain rituel à droite -->
    <path d="M600 820h280v260H560z" fill="#8a7656"/><path d="M640 860h240v30H630zM620 900h260v30H610z" fill="#a08a66"/>
    <rect x="600" y="940" width="280" height="140" fill="#4e7d8c"/>${[0, 1, 2].map((k) => `<path d="M${620 + k * 70 + Math.sin(t + k) * 10} ${970 + k * 22}q20 -6 40 0" stroke="#bfe0e8" stroke-width="3" fill="none" opacity=".6"/>`).join("")}
    <!-- Banc et vêtements pliés -->
    <rect x="-120" y="830" width="330" height="22" fill="#7a5535"/><rect x="-100" y="852" width="20" height="90" fill="#5a3d25"/><rect x="170" y="852" width="20" height="90" fill="#5a3d25"/>
    <g opacity="${1 - sw}">${plie(10, 812, "#f6f3ec", "#ddd6c6", 1)}</g>
    <g opacity="${sw}">${plie(10, 812, "#2c4c8e", OR, 1)}<rect x="58" y="780" width="44" height="34" rx="4" fill="#d8b64e"/>${[0, 1, 2].map((k) => `<rect x="${63 + k * 13}" y="786" width="9" height="9" rx="2" fill="${["#c0392b", "#2e8b57", "#2a5caa"][k]}"/><rect x="${63 + k * 13}" y="800" width="9" height="9" rx="2" fill="${["#8e44ad", "#e67e22", "#16a085"][k]}"/>`).join("")}</g>
    <!-- Lampe dans sa niche -->
    <path d="M80 380v-60q40 -40 80 0v60z" fill="#8a7656"/>${lampeHuile("li-l", 104, 376, t, 0.7, 0.8)}
    <defs><clipPath id="li-ch"><rect x="-200" y="${ys}" width="1200" height="1200"/></clipPath><clipPath id="li-cb"><rect x="-200" y="-200" width="1200" height="${ys + 200}"/></clipPath>
      <linearGradient id="li-bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fffbe8" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <g clip-path="url(#li-ch)">${perso("grandPretre")}</g>
    <g clip-path="url(#li-cb)">${perso("pretreBlanc")}</g>
    ${sw > 0 && sw < 1 ? `<rect x="200" y="${ys - 30}" width="320" height="60" fill="url(#li-bd)"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${230 + hasard(i) * 260}" cy="${ys + (hasard(i + 4) - 0.5) * 50}" r="${2 + hasard(i + 2) * 3}" fill="#fff6c8"/>`).join("")}` : ""}
    ${etiquette(560, 560, "Or, bleu, pourpre", entre(t, l0 + 0.4, 0.5) * (1 - entre(t, l0 + 2.4, 0.4)), { vers: [-150, 120] })}
    ${etiquette(560, 560, "Simple lin blanc", entre(t, l0 + 3.9, 0.5), { vers: [-150, 120] })}`;
};
HUD.lin = () => vignette("li", 0.45);

// ---------------------------------------------------------------- 6. Dans le lieu très saint
SCENES.saint = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(5);
  const entree = entre(l, -0.3, 2.8), sortie = entre(l, 4.8, 1.8);
  const asperge = l > 3.3 && l < 4.9;
  const x = sortie > 0 ? mix(250, -140, sortie) : mix(-110, 250, entree);
  const marche = (entree > 0 && entree < 1) || (sortie > 0 && sortie < 1);
  const nuage = entre(l, 1.6, 3) * (1 - entre(l, 7, 2.3) * 0.6);
  const lueur = 0.6 + 0.4 * (1 - sortie);
  const gouttes = asperge ? Array.from({ length: 7 }, (_, k) => {
    const ph = ((l - 3.4) * 1.6 - k * 0.14);
    if (ph < 0 || ph > 1) return "";
    return `<ellipse cx="${(x + 70 + ph * 60 + k * 6).toFixed(1)}" cy="${(700 + ph * ph * 200).toFixed(1)}" rx="4" ry="6" fill="#a8121e"/>`;
  }).join("") : "";
  const taches = Array.from({ length: 7 }, (_, k) => `<ellipse cx="${340 + k * 14}" cy="${902 + (k % 2) * 6}" rx="6" ry="2.6" fill="#8e1e22" opacity="${entre(l, 3.6 + k * 0.15, 0.2)}"/>`).join("");
  return `<rect x="-160" y="-100" width="1040" height="1180" fill="#120c06"/>
    <defs><linearGradient id="sa-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1e0c"/><stop offset="1" stop-color="#4a3615"/></linearGradient></defs>
    <rect x="-160" y="80" width="1040" height="780" fill="url(#sa-m)"/>
    ${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${-120 + k * 180}" y="140" width="140" height="640" rx="6" fill="none" stroke="${OR_F}" stroke-width="3" opacity=".35"/>`).join("")}
    ${cherubin(180, 420, 1.3, "#7a5a22", "#9a7a3a")}${cherubin(560, 420, 1.3, "#7a5a22", "#9a7a3a")}
    <rect x="-160" y="860" width="1040" height="220" fill="#2e2210"/>
    ${halo("sa-c", x + 40, 760, 420, "#ffb24a", 0.42 * lueur)}
    <!-- La pierre de fondation -->
    <path d="M250 940q-10 -40 30 -60q60 -24 120 -10q70 6 120 30q20 30 -10 40z" fill="#5a4a3a"/><path d="M280 892q60 -22 130 -10q50 8 92 30" stroke="#7a6a56" stroke-width="5" fill="none"/>
    ${taches}
    <!-- Le revers du voile, à gauche -->
    ${tissuVoile("sa-v", -160, -100, 200, 1180, t)}<rect x="-160" y="-100" width="200" height="1180" fill="#000" opacity=".45"/>
    ${l > 3.2 ? `<g transform="translate(300 915)">${`<path d="M-20 0h40q-2 22 -20 24q-18 -2 -20 -24z" fill="#d9b24a" stroke="#a07a22" stroke-width="2"/><ellipse cx="0" cy="0" rx="20" ry="5" fill="#8a3a1a"/><circle cx="-5" cy="-1" r="3" fill="#ff8a2a"/>`}</g>${fumee("sa-ef", 300, 900, t, { h: 520, larg: 40, op: 0.45, couleur: "#ddd6ca", v: 0.15, flou: 14 })}` : ""}
    ${eclairage("sa-l", [1.0, 0.78, 0.55], 1)}
    ${x > -130 ? eclaire("sa-l", place({ qui: "pretreBlanc", objet: l < 3.2 ? "encensoir" : "coupe", brasAvant: asperge ? 50 + Math.sin((l - 3.3) * 9) * 22 : l < 3.2 ? 30 : 20, brasArriere: marche ? 10 + Math.sin(t * 6) * 8 : 8, pas: marche ? t * 6 : 0, bouche: "grave", yeux: asperge ? "fermes" : yeuxDe(ctx, 3), regard: asperge ? "bas" : undefined, tete: 4 }, x, 975, 0.95, sortie > 0 ? -1 : 1)) : ""}
    ${l < 3.2 ? fumee("sa-ec", x + 40, 700, t, { h: 260, larg: 14, op: 0.4, v: 0.3 }) : ""}
    ${gouttes}
    <defs><filter id="sa-nf" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter></defs>
    <g filter="url(#sa-nf)" opacity="${(0.7 * nuage).toFixed(3)}">${[0, 1, 2, 3, 4].map((k) => `<ellipse cx="${100 + k * 140 + Math.sin(t * 0.4 + k) * 30}" cy="${330 + (k % 2) * 90 + Math.cos(t * 0.3 + k) * 20}" rx="190" ry="110" fill="#cfc6b6"/>`).join("")}</g>`;
};
HUD.saint = (ctx) => {
  const l = ctx.t - ctx.ligneDebut(5);
  const a = entre(l, 6.4, 0.5);
  const an = 1 + Math.floor(Math.max(0, l - 6.6) * 2.6);
  const rot = Math.max(0, l - 6.4) * 260;
  return `${vignette("sa", 0.65)}
    ${a > 0 ? `<g opacity="${a}" transform="translate(360 470)">
      <circle r="110" fill="#0b0a12" opacity=".55"/>
      <g transform="rotate(${rot})"><path d="M0 -92A92 92 0 1 1 -80 -46" stroke="${OR_C}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-80 -46l-6 -30l30 14z" fill="${OR_C}"/></g>
      <text x="0" y="8" text-anchor="middle" ${SERIF} font-size="44" fill="#fff6df">An ${an}</text>
      <text x="0" y="40" text-anchor="middle" ${SANS} font-weight="700" font-size="14" letter-spacing="2" fill="${OR_C}">ET ENCORE…</text></g>` : ""}`;
};

// ---------------------------------------------------------------- 7. Le saviez-vous : épais comme une main
SCENES.epaisseur = (ctx) => {
  const t = ctx.t, l = t - ctx.fxDebut("main");
  const ap = entre(l, -0.4, 1.0);
  const mainIn = entre(l, 1.7, 0.9), pousse = entre(l, 4.1, 0.6), tire = entre(l, 5.95, 0.5);
  const S = 26, dx = 130, dy = -50;
  const fx0 = 60, fy0 = 340, fw = 270, fh = 540;
  const rayures = (n, f) => Array.from({ length: n }, (_, k) => f(k, ["#2a3a86", "#5e2a72", "#a3243a", "#ece2cc"][k % 4])).join("");
  // Main : arrive à droite, pousse contre le voile, puis tire dessus.
  let mx = mix(860, 600, mainIn), my = 800, mr = 0;
  if (pousse > 0) { const rebond = Math.abs(Math.sin((l - 4.1) * 7)) * Math.exp(-(l - 4.1) * 1.2) * 30; mx = mix(600, 512, pousse) + rebond; }
  if (tire > 0) { mx = mix(mx, 520, tire) + Math.sin(t * 40) * 3 * tire; my = mix(800, 560, tire) + Math.cos(t * 37) * 3 * tire; mr = mix(0, -12, tire); }
  const lab = (k) => entre(l, k, 0.5);
  return `<defs><radialGradient id="ep-f" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#3e2c1e"/><stop offset="1" stop-color="#120c08"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#ep-f)"/>
    ${poussiere(t, 24, "#ffd89a", [0, 200, 720, 760], 4, 8)}
    <g opacity="${ap}" transform="translate(0 ${(1 - ap) * 40})">
      <ellipse cx="260" cy="${fy0 + fh + 14}" rx="260" ry="20" fill="#000" opacity=".35"/>
      ${tissuVoile("ep-v", fx0, fy0, fw, fh, t)}
      <path d="M${fx0 + fw} ${fy0}l${dx} ${dy}v${fh}l${-dx} ${-dy}z" fill="#24306e"/>
      ${rayures(S, (k, c) => `<path d="M${fx0 + fw + (k + 0.5) * dx / S} ${fy0 + (k + 0.5) * dy / S}v${fh}" stroke="${c}" stroke-width="${dx / S * 0.8}"/>`)}
      <path d="M${fx0} ${fy0}l${dx} ${dy}h${fw}l${-dx} ${-dy}z" fill="#24306e"/>
      ${rayures(S, (k, c) => `<path d="M${fx0 + (k + 0.5) * dx / S} ${fy0 + (k + 0.5) * dy / S}h${fw}" stroke="${c}" stroke-width="${Math.abs(dy) / S * 0.9}"/>`)}
      <path d="M${fx0 + fw} ${fy0}l${dx} ${dy}v${fh}l${-dx} ${-dy}z" fill="#000" opacity=".25"/>
      <path d="M${fx0 + fw} ${fy0}l${dx} ${dy}" stroke="#fff6df" stroke-width="2" opacity=".5"/>
    </g>
    ${mainIn > 0 ? mainSvg(mx, my, 1, mr) : ""}
    ${tire > 0 ? [0, 1, 2].map((k) => `<path d="M${mx + 90 + k * 8} ${my - 120 + k * 26}h${26 - k * 4}" stroke="#fff6df" stroke-width="3" stroke-linecap="round" opacity="${(0.4 + 0.6 * Math.abs(Math.sin(t * 12 + k))) * tire}"/>`).join("") : ""}
    <!-- Cote : l'épaisseur = la largeur d'une main -->
    <g opacity="${lab(2.0) * (1 - pousse)}">
      <path d="M${fx0 + fw} ${fy0 - 40}l${dx} ${dy}" stroke="${OR_C}" stroke-width="3"/><path d="M${fx0 + fw} ${fy0 - 52}v24M${fx0 + fw + dx} ${fy0 - 52 + dy}v24" stroke="${OR_C}" stroke-width="3"/>
      <path d="M542 ${660}h116" stroke="${OR_C}" stroke-width="3"/><path d="M542 648v24M658 648v24" stroke="${OR_C}" stroke-width="3"/>
      <path d="M${fx0 + fw + dx / 2 + 8} ${fy0 - 66 + dy / 2}Q600 210 600 444" stroke="${OR_C}" stroke-width="2" stroke-dasharray="5 7" fill="none"/>
    </g>
    ${etiquette(540, 478, "Épais comme une main", lab(2.3) * (1 - pousse), { couleur: "#5a3a00", fond: OR_C })}
    ${etiquette(360, 960, "✕  Impossible de passer", lab(4.3) * (1 - tire), { couleur: "#fff", fond: "#a3243a" })}
    ${etiquette(360, 960, "✕  Impossible de le déchirer", lab(6.2), { couleur: "#fff", fond: "#a3243a" })}`;
};
HUD.epaisseur = () => vignette("ep", 0.5);

// ---------------------------------------------------------------- 8. Chaque jour, les prêtres debout
SCENES.pretres = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(7);
  const cyc = Math.max(0, l + 0.6) / 1.9;
  const ang = cyc * Math.PI * 2;
  const jour = clamp(0.5 + 0.5 * Math.cos(ang) * 1.5);
  const nuit = 1 - jour;
  const ciels = [teinte("#0b1230", "#7fb0dc", jour), teinte("#1c2448", "#cfe0ea", jour), teinte("#2a2c4a", "#f2d8a8", jour)];
  const sx = 360 + Math.sin(ang) * 520, sy = 520 - Math.cos(ang) * 420;
  const offre = (k) => 22 + Math.max(0, Math.sin(ang * 1 + k)) * 60;
  const marbre = teinte("#4a5070", "#f6efe0", jour), marbreO = teinte("#3a405e", "#d8cbb0", jour);
  const pierre = teinte("#3e3a48", "#c9b28a", jour), pierreO = teinte("#2e2a38", "#a8916a", jour);
  const filtre = [mix(0.5, 1, jour), mix(0.52, 1, jour), mix(0.85, 1, jour)];
  return `${ciel("ps", [[0, ciels[0]], [0.5, ciels[1]], [1, ciels[2]]])}
    ${etoiles(t, 70, 500, nuit)}
    ${sy < 700 ? (Math.cos(ang) > 0 ? astre("ps-s", sx, sy, 34, "#fff3c4", "#ffd98a", 0.5) : lune("ps-l", sx, sy, 28)) : ""}
    <!-- Façade du sanctuaire -->
    <rect x="200" y="170" width="340" height="460" fill="${marbre}"/><rect x="470" y="170" width="70" height="460" fill="${marbreO}" opacity=".6"/>
    <rect x="194" y="164" width="352" height="16" fill="${teinte("#6a5a30", OR, jour)}"/>
    <rect x="320" y="250" width="100" height="380" fill="${teinte("#1a1408", "#3a2a14", jour)}"/><rect x="332" y="262" width="76" height="368" fill="${teinte("#3a3050", "#2a3a86", jour)}"/>
    ${dallage(620, 1080, teinte("#3a3848", "#d8c4a0", jour), teinte("#2a2838", "#b8a27e", jour))}
    <!-- Cuve de bronze -->
    <ellipse cx="660" cy="760" rx="80" ry="18" fill="${teinte("#3a3030", "#b07a3e", jour)}"/><path d="M580 760q80 70 160 0" fill="${teinte("#3a3030", "#9a6a34", jour)}"/><path d="M630 800v60h60v-60" fill="${teinte("#2a2222", "#7a5428", jour)}"/>
    <!-- L'autel des holocaustes, sa rampe, son feu -->
    <path d="M-160 860L170 640V860z" fill="${pierreO}"/><path d="M-160 860L170 640" stroke="${pierre}" stroke-width="8"/>
    <rect x="170" y="630" width="380" height="230" fill="${pierre}"/><rect x="470" y="630" width="80" height="230" fill="${pierreO}" opacity=".6"/>
    <path d="M170 745h380" stroke="#a3243a" stroke-width="6"/>
    ${[170, 520].map((hx) => `<rect x="${hx}" y="612" width="30" height="22" fill="${pierre}"/>`).join("")}
    ${Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, c) => `<rect x="${172 + c * 64 + (r % 2) * 32}" y="${634 + r * 45}" width="60" height="41" fill="none" stroke="${pierreO}" stroke-width="2" opacity=".6"/>`).join("")).join("")}
    ${halo("ps-fe", 360, 600, 260, "#ff8a2a", 0.35 + 0.35 * nuit)}
    <path d="M250 632l60 -14l60 14l60 -14l60 14" stroke="#4a2a14" stroke-width="10" fill="none"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((k) => flamme(250 + k * 33, 628, 1.8 + hasard(k) * 0.8, t, k * 2.1)).join("")}
    ${fumee("ps-f", 360, 560, t, { h: 520, larg: 34, op: 0.4 + 0.2 * jour, couleur: teinte("#6a6a78", "#efe8de", jour), v: 0.18, vent: -0.4, flou: 12 })}
    ${eclairage("ps-l", filtre, 1)}
    ${eclaire("ps-l", [
      place({ qui: "pretre", objet: "coupe", brasAvant: offre(0), bouche: "grave", yeux: yeuxDe(ctx, 1) }, 60, 760, 0.62, 1),
      place({ qui: "pretre2", brasAvant: offre(1.4), brasArriere: 10, bouche: "grave", yeux: yeuxDe(ctx, 2) }, 130, 975, 0.82, 1),
      place({ qui: "pretre", objet: "coupe", brasAvant: offre(2.6), bouche: "grave", yeux: yeuxDe(ctx, 3) }, 600, 985, 0.84, -1),
      place({ qui: "pretre2", brasAvant: 18, bouche: "grave", yeux: yeuxDe(ctx, 5) }, 740, 900, 0.7, -1),
    ].join(""))}`;
};
HUD.pretres = (ctx) => {
  const l = ctx.t - ctx.ligneDebut(7);
  const a = entre(l, 1.0, 0.5), b = entre(l, 5.1, 0.5);
  const n = Math.round(Math.pow(Math.max(0, l - 1.0), 3.2) * 70) + (l > 1 ? 2 : 0);
  const fmt = n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${vignette("ps", 0.5)}
    <g opacity="${a}" transform="translate(360 250)">
      <rect x="-200" y="-46" width="400" height="${92 + b * 50}" rx="20" fill="#0b1614" opacity=".78"/>
      <text x="-176" y="-10" ${SANS} font-weight="700" font-size="15" letter-spacing="2" fill="${OR_C}">SACRIFICES OFFERTS</text>
      <text x="-176" y="30" ${SERIF} font-size="40" fill="#fff6df">${fmt}</text>
      <g opacity="${b}"><path d="M-176 48h352" stroke="#fff" stroke-width="1" opacity=".25"/>
        <text x="-176" y="84" ${SANS} font-weight="700" font-size="15" letter-spacing="2" fill="#ff8a8a">PÉCHÉS ÔTÉS</text>
        <text x="176" y="86" text-anchor="end" ${SERIF} font-size="34" fill="#ff8a8a">0</text></g></g>`;
};

// ---------------------------------------------------------------- 9. Golgotha
function croix(x, y, h, s, corps = true) {
  const c = "#140c0a";
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-9" y="${-h}" width="18" height="${h}" fill="${c}"/><rect x="-80" y="${-h + 50}" width="160" height="16" fill="${c}"/>
    <rect x="-16" y="${-h - 4}" width="32" height="16" fill="#2a1a14"/>
    ${corps ? `<circle cx="0" cy="${-h + 30}" r="15" fill="${c}"/>
      <path d="M-74 ${-h + 54}q36 8 62 4h24q26 4 62 -4v10q-34 10 -56 10l-6 70l4 60l-6 60h-12l-6 -60l4 -60l-6 -70q-22 0 -56 -10z" fill="${c}"/>` : ""}
  </g>`;
}
SCENES.croix = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(8);
  const [sx, sy] = secousse(t, 7 * entre(l, 5.1, 0.3));
  const eclair = l > 5.3 && l < 5.55 ? 0.6 : 0;
  return `<g transform="translate(${sx} ${sy})">
    ${ciel("cr", [[0, "#140c10"], [0.4, "#3a2024"], [0.75, "#6a3a2a"], [1, "#3a2420"]])}
    ${halo("cr-s", 520, 260, 220, "#ff9a5a", 0.22)}<circle cx="520" cy="260" r="40" fill="#3a1c14"/><circle cx="520" cy="260" r="42" fill="none" stroke="#ffb07a" stroke-width="2" opacity=".6"/>
    ${nuages(t, [[60, 160, 0.9, 6, 0.75], [520, 120, 0.8, 4, 0.7], [300, 330, 0.7, 5, 0.6], [820, 360, 0.6, 7, 0.6]], "#2a1c22", "#1a1016")}
    ${halo("cr-h", 380, 440, 460, "#d0704a", 0.42)}
    <!-- Jérusalem au loin, avec le Temple -->
    <path d="M520 640h400v80H520z" fill="#2a1e22"/>
    ${[540, 600, 660, 720, 780, 840].map((x, i) => `<rect x="${x}" y="${606 - (i % 2) * 14}" width="34" height="${40 + (i % 2) * 14}" fill="#2a1e22"/>`).join("")}
    <rect x="640" y="540" width="80" height="80" fill="#4a3a38"/><rect x="636" y="536" width="88" height="6" fill="#7a6040"/>
    <!-- La colline -->
    <path d="M-160 780Q140 560 380 600T880 760V1080H-160z" fill="#22161a"/>
    <path d="M-160 860Q160 700 420 740T880 860V1080H-160z" fill="#170e10"/>
    ${croix(380, 630, 330, 1.05)}${croix(220, 700, 300, 0.85)}${croix(540, 700, 300, 0.85)}
    ${eclairage("cr-l", [0.25, 0.2, 0.24], 1)}
    ${eclaire("cr-l", [
      place({ qui: "voisine", tete: -6, regard: "haut", brasAvant: 30 }, 90, 960, 0.6, 1),
      place({ qui: "aieule", tete: -4, regard: "haut" }, 30, 975, 0.62, 1),
      place({ qui: "frere", tete: -6, regard: "haut" }, 150, 990, 0.66, 1),
      place({ qui: "soldat", objet: "lance", brasAvant: 10 }, 640, 990, 0.66, -1),
    ].join(""))}
    <rect x="-160" y="-100" width="1040" height="1180" fill="#fff" opacity="${eclair}"/></g>`;
};
HUD.croix = () => vignette("cr", 0.6);

// ---------------------------------------------------------------- 10. Le voile se déchire
SCENES.dechire = (ctx) => {
  const t = ctx.t, l = t - ctx.fxDebut("dechire");
  const dech = clamp((l - 1.95) / 2.3), ouv = entre(l, 3.4, 2.8), lum = entre(l, 2.0, 3.2);
  const [sx, sy] = secousse(t, dech > 0 ? 6 * (1 - entre(l, 4.6, 1.5)) : 0);
  const peur = entre(l, 2.2, 0.4);
  return `<g transform="translate(${sx} ${sy})">
    ${sanctuaire("de", t, { dech, ouv, lum })}
    ${rayons(360, 470, t, "#fff3c4", 16, 0.2 * ouv)}
    ${halo("de-b", 360, 480, 520, "#fff6d8", 0.55 * lum)}
    ${eclairage("de-l", LUMIERES.lampe, 1 - lum * 0.8)}
    ${eclaire("de-l", place({ qui: "pretre", objet: "encensoir", brasAvant: mix(30, 95, peur), brasArriere: mix(6, 30, peur), bouche: peur > 0.5 ? "o" : "grave", yeux: peur > 0.5 ? "surpris" : yeuxDe(ctx, 2), sourcils: peur > 0.5 ? "triste" : undefined, tete: mix(0, -10, peur) }, 560 + peur * 40, 985, 0.86, -1))}
  </g>`;
};
HUD.dechire = () => vignette("de", 0.5);

// ---------------------------------------------------------------- 11. Christ entre dans le lieu très saint
SCENES.ouvert = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(10);
  const u = entre(l, -0.2, 6.4);
  const x = mix(150, 362, u), y = mix(1000, 862, Math.pow(u, 0.9)), s = mix(1.0, 0.5, u);
  return `${sanctuaire("ou", t, { dech: 1, ouv: 1, lum: 1, autel: false })}
    ${rayons(360, 470, t, "#fff3c4", 16, 0.18)}
    <path d="M300 850L340 850L560 1080H160z" fill="#fff6d8" opacity=".2"/>
    ${halo("ou-b", 360, 470, 480, "#fff6d8", 0.5)}
    ${poussiere(t, 40, "#fff6d8", [180, 150, 360, 700], 5, 11)}
    <g opacity="${(1 - entre(l, 5.6, 1.0) * 0.7).toFixed(3)}">${place({ qui: "jesus", brasAvant: 18, brasArriere: 10 + Math.sin(t * 5) * 8, pas: u < 1 ? t * 5 : 0, bouche: "sourire", yeux: yeuxDe(ctx, 1), regard: "haut" }, x, y, s, 1)}</g>
    ${halo("ou-c", x, y - 220 * s, 200 * s, "#fffbe8", 0.4 * u)}`;
};
HUD.ouvert = () => vignette("ou", 0.4);

// ---------------------------------------------------------------- 12. Assis à la droite de Dieu
function gloire(p, t, cx, jx, js, l, sp) {
  const assis = entre(l, 3.4, 0.4);
  const marche = entre(l, 0.0, 3.2);
  const wx = mix(jx + 300, jx, marche), wy = mix(1010, 905, marche);
  return `<defs><radialGradient id="${p}-g" cx="${cx / 720}" cy=".42" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#fff3c8"/><stop offset=".6" stop-color="#f2c76a"/><stop offset="1" stop-color="#b07a2a"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#${p}-g)"/>
    ${rayons(cx, 420, t, "#ffffff", 18, 0.22)}
    ${halo(p + "-d", cx, 420, 330, "#ffffff", 0.9)}
    ${nuages(t, [[cx - 260, 860, 1.1, 2, 0.9], [cx + 220, 900, 1.2, 3, 0.9], [cx - 40, 980, 1.4, 1, 0.95]], "#fffaf0", "#f0d9a6")}
    <!-- Le trône -->
    <g transform="translate(${jx + 18 * js} 905) scale(${js})">
      <path d="M-70 -260q0 -30 30 -30h80q30 0 30 30v180h-140z" fill="${OR}"/><path d="M-56 -250q0 -20 20 -20h72q20 0 20 20v160h-112z" fill="#9b3b2f"/>
      <rect x="-96" y="-96" width="192" height="30" rx="8" fill="${OR}"/><rect x="-96" y="-96" width="192" height="8" rx="4" fill="${OR_C}"/>
      <path d="M-86 -66v66M86 -66v66" stroke="${OR_F}" stroke-width="14"/>
      <rect x="-120" y="-6" width="240" height="18" rx="4" fill="${OR_F}"/>
    </g>
    <g opacity="${(1 - assis).toFixed(3)}">${place({ qui: "jesus", brasAvant: 16, brasArriere: 10 + Math.sin(t * 5) * 8, pas: marche < 1 ? t * 5 : 0, bouche: "sourire", yeux: yeuxDe({ t }, 1), sansOmbre: true }, wx, wy, js, -1)}</g>
    <g opacity="${assis.toFixed(3)}">${place({ qui: "jesus", assis: true, brasAvant: 34, bouche: "sourire", yeux: yeuxDe({ t }, 1), sansOmbre: true }, jx, 905 - 96 * js, js, 1)}</g>`;
}
SCENES.assis = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(11), l2 = t - ctx.ligneDebut(12);
  const sp = entre(l2, -0.5, 1.0);
  const cx = mix(470, 650, sp), jx = mix(250, 520, sp), js = mix(0.95, 0.68, sp);
  const gauche = `<g transform="translate(${mix(-560, 0, sp)} 0)">
      ${ciel("as-c", [[0, "#2a2238"], [0.6, "#5a3a3a"], [1, "#7a4a30"]])}
      <rect x="-160" y="240" width="560" height="640" fill="#6a5c62"/><rect x="-160" y="232" width="560" height="16" fill="#8a7448"/>
      <rect x="120" y="330" width="120" height="550" fill="#2e2630"/><rect x="132" y="342" width="96" height="538" fill="#2c3466"/>
      ${colonne(60, 880, 600, 34, "#857880", "#6a5e66")}${colonne(300, 880, 600, 34, "#857880", "#6a5e66")}
      ${dallage(860, 1080, "#5a4a40", "#3e322a")}
      <rect x="-100" y="760" width="260" height="110" fill="#6a5a4a"/>${[0, 1, 2, 3, 4].map((k) => flamme(-60 + k * 40, 756, 1.4, t, k)).join("")}
      ${halo("as-f", 20, 740, 200, "#ff8a2a", 0.5)}
      ${eclairage("as-l", [0.75, 0.68, 0.7], 1)}
      ${eclaire("as-l", place({ qui: "pretre", objet: "coupe", brasAvant: 22 + Math.max(0, Math.sin(t * 2.4)) * 50, bouche: "grave", yeux: yeuxDe(ctx, 3) }, 210, 975, 0.7, -1))}
    </g>`;
  return `${gloire("as", t, cx, jx, js, l, sp)}
    ${sp > 0 ? `<defs><clipPath id="as-cl"><rect x="-200" y="-200" width="560" height="1400"/></clipPath></defs><g clip-path="url(#as-cl)">${gauche}</g>
      <path d="M360 -100V1100" stroke="${OR_C}" stroke-width="5" opacity="${sp}"/>` : ""}`;
};
HUD.assis = (ctx) => {
  const l2 = ctx.t - ctx.ligneDebut(12);
  const a = entre(l2, 1.1, 0.5), b = entre(l2, 5.6, 0.5);
  return `${vignette("as", 0.35)}
    <g opacity="${a}" transform="translate(180 ${640 + (1 - a) * 12})"><rect x="-120" y="-30" width="240" height="54" rx="27" fill="#2a2238" opacity=".9"/>
      <text x="0" y="5" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="3" fill="#fff">DEBOUT</text></g>
    <g opacity="${b}" transform="translate(540 ${640 + (1 - b) * 12})"><rect x="-120" y="-30" width="240" height="54" rx="27" fill="${OR}" opacity=".95"/>
      <text x="0" y="5" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="3" fill="#3a2600">ASSIS</text></g>`;
};

// ---------------------------------------------------------------- 13. Approchons-nous
SCENES.approche = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(13);
  const gens = [["soeur", 0.0, -120], ["frere", 0.8, 840], ["enfant", 1.6, -80], ["vieillard", 2.5, 820], ["voisine", 3.4, -110], ["aieule", 4.3, 840], ["voisin", 5.2, -90], ["veuve", 6.1, 830], ["soeur2", 7.0, -100]];
  const liste = gens.map(([qui, d, x0], i) => {
    const u = clamp((l - d) / 5.2);
    if (u <= 0) return null;
    const ue = lisse(u);
    const x = mix(x0, 360 + (x0 < 360 ? -14 : 14), ue), y = mix(1080, 858, Math.pow(ue, 0.85)), s = mix(1.1, 0.4, ue);
    const op = 1 - clamp((u - 0.82) / 0.18);
    return { u, svg: `<g opacity="${op.toFixed(3)}">${place({ qui, brasAvant: 16 + Math.sin(t * 5 + i) * 10, brasArriere: 12 - Math.sin(t * 5 + i) * 10, pas: t * 5 + i, bouche: "sourire", yeux: yeuxDe(ctx, i), regard: "haut" }, x, y, s, x0 < 360 ? 1 : -1)}</g>` };
  }).filter(Boolean).sort((a, b) => b.u - a.u);
  return `${sanctuaire("ap", t, { dech: 1, ouv: 1, lum: 1, autel: false })}
    ${rayons(360, 470, t, "#fff3c4", 16, 0.18)}
    <path d="M300 850L420 850L720 1080H0z" fill="#fff6d8" opacity=".22"/>
    ${halo("ap-b", 360, 470, 500, "#fff6d8", 0.5)}
    ${poussiere(t, 40, "#fff6d8", [120, 150, 480, 800], 5, 13)}
    ${liste.map((o) => o.svg).join("")}`;
};
HUD.approche = () => vignette("ap", 0.4);

// ---------------------------------------------------------------- 14. Aujourd'hui : chacun, à tout moment
function piecePriere(p, t, quand, qui, o = {}) {
  const ciels = { matin: [["#f4b48a", "#ffe2b0"], "#e9d2b0", "#d4b994"], midi: [["#7fb6e6", "#d6ecf6"], "#efe2c8", "#dccaa8"], nuit: [["#0b1230", "#2a3460"], "#3e3a50", "#2e2c40"] }[quand];
  const [c1, c2] = ciels[0];
  return `<defs><linearGradient id="${p}-fe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
    ${murEnduit(-160, -100, 1040, 960, ciels[1], ciels[2], 51)}
    <rect x="440" y="${o.fy || 250}" width="200" height="280" rx="8" fill="url(#${p}-fe)"/>
    <defs><clipPath id="${p}-fc"><rect x="440" y="${o.fy || 250}" width="200" height="280"/></clipPath></defs>
    <g clip-path="url(#${p}-fc)">
    ${quand === "matin" ? `${astre(p + "-s", 540, (o.fy || 250) + 220, 30, "#fff1c4", "#ffc88a", 0.6)}${collines((o.fy || 250) + 250, 12, "#c88a6a", 3, (o.fy || 250) + 280)}` : ""}
    ${quand === "midi" ? `${astre(p + "-s", 590, (o.fy || 250) + 50, 26, "#fffbe8", "#fff3c4", 0.5)}${collines((o.fy || 250) + 230, 14, "#8aa86a", 5, (o.fy || 250) + 280)}` : ""}
    ${quand === "nuit" ? `${etoiles(t, 12, 520)}${lune(p + "-l", 580, (o.fy || 250) + 70, 22)}` : ""}</g>
    <path d="M540 ${o.fy || 250}v280M440 ${(o.fy || 250) + 140}h200" stroke="#6b4a30" stroke-width="10"/><rect x="430" y="${(o.fy || 250) - 10}" width="220" height="300" rx="10" fill="none" stroke="#7a5535" stroke-width="16"/>
    ${quand !== "nuit" ? `<path d="M440 250L-40 900H330L640 530z" fill="#fff4d0" opacity="${quand === "matin" ? 0.22 : 0.14}"/>` : ""}
    ${dallage(o.sol || 860, 1080, quand === "nuit" ? "#3a3446" : "#c9ae82", quand === "nuit" ? "#2a2636" : "#a88f66")}
    <ellipse cx="300" cy="${(o.y || 900) + 4}" rx="${230 * (o.s || 1)}" ry="${34 * (o.s || 1)}" fill="#9b3b2f" opacity=".85"/><ellipse cx="300" cy="${(o.y || 900) + 4}" rx="${200 * (o.s || 1)}" ry="${26 * (o.s || 1)}" fill="none" stroke="${OR}" stroke-width="3" opacity=".7"/>
    <g transform="translate(300 ${(o.y || 900) - 96 * (o.s || 1)}) scale(${o.s || 1})"><rect x="-46" y="0" width="150" height="16" rx="4" fill="#7a5535"/><rect x="-46" y="0" width="150" height="5" rx="2" fill="#9a7048"/><rect x="-38" y="16" width="14" height="80" fill="#5a3d25"/><rect x="82" y="16" width="14" height="80" fill="#5a3d25"/></g>
    ${quand === "nuit" ? lampeHuile(p + "-la", 120, (o.sol || 860) - 6, t, 1, 1.2) : ""}
    <rect x="60" y="${o.sol || 860}" width="80" height="16" fill="#6b4a30"/>
    ${eclairage(p + "-e", quand === "nuit" ? [0.95, 0.78, 0.66] : quand === "matin" ? LUMIERES.aube : LUMIERES.jour, 1)}
    ${eclaire(p + "-e", place({ qui, assis: o.assis !== false, brasAvant: 34, brasArriere: 26, bouche: "grave", yeux: "fermes", regard: "haut", tete: -8 }, 300, o.y || 900, o.s || 1, 1))}`;
}
SCENES.priere = (ctx) => piecePriere("pp", ctx.t, "matin", "soeur", { y: 880, s: 1.05 });
HUD.priere = (ctx) => {
  const l = ctx.t - ctx.ligneDebut(14);
  const f = entre(l, 5.2, 0.6);
  if (f <= 0) return vignette("pp", 0.4);
  const rangs = [["matin", "frere", "LE MATIN"], ["midi", "vieillard", "EN PLEIN JOUR"], ["nuit", "aieule", "LA NUIT"]];
  return `${vignette("pp", 0.4)}<rect width="720" height="1000" fill="#0b1614" opacity="${0.8 * f}"/>
    ${rangs.map(([q, qui, nom], i) => {
      const a = entre(l, 5.4 + i * 0.55, 0.6), y = 205 + i * 262;
      return a <= 0 ? "" : `<g transform="translate(${(1 - a) * 760} 0)">
        <svg x="34" y="${y}" width="652" height="246" viewBox="-30 380 780 294" preserveAspectRatio="xMidYMid slice"><g transform="translate(0 0) scale(1)">${piecePriere("pp" + i, ctx.t, q, qui, { y: 640, s: 0.6, sol: 610, fy: 400 })}</g></svg>
        <rect x="34" y="${y}" width="652" height="246" rx="20" fill="none" stroke="${OR_C}" stroke-width="3"/>
        <rect x="52" y="${y + 16}" width="${nom.length * 11 + 30}" height="32" rx="16" fill="#0b1614" opacity=".75"/>
        <text x="${67}" y="${y + 38}" ${SANS} font-weight="700" font-size="15" letter-spacing="2" fill="${OR_C}">${nom}</text></g>`;
    }).join("")}`;
};

// ---------------------------------------------------------------- 15. Écran final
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
