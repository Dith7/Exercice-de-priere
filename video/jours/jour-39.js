// Jour 39 — « L'or éprouvé par le feu » (1 Pierre 1.6-8), raconté par un orfèvre chrétien d'Asie Mineure

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const OR = "#e0b84e", OR_C = "#f6d77a";
const L39 = (ctx, i) => ctx.t - ctx.ligneDebut(i);

const eclaire = (id, contenu) => `<g filter="url(#${id})">${contenu}</g>`;
function fumee(p, x, y, t, o = {}) {
  const n = o.n || 14, h = o.h || 300, c = o.couleur || "#f2efe8", l = o.larg || 30, op = o.op ?? 0.5, vent = o.vent ?? 0.2;
  return `<defs><filter id="${p}-fm" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="${o.flou || 8}"/></filter></defs>
    <g filter="url(#${p}-fm)">${Array.from({ length: n }, (_, i) => {
      const ph = (t * (o.v || 0.22) + i / n) % 1, yy = y - ph * h;
      const xx = x + Math.sin(t * 0.9 + i * 1.3 + ph * 4) * l * 0.6 * ph + vent * ph * h * 0.4, r = l * (0.35 + ph * 1.4);
      return `<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" opacity="${(op * Math.sin(Math.PI * Math.min(1, ph * 1.3))).toFixed(3)}"/>`;
    }).join("")}</g>`;
}
function flamme(x, y, s, t, g = 0) {
  const f = 1 + Math.sin(t * 13 + g) * 0.08 + Math.sin(t * 7.7 + g * 2) * 0.06;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * f).toFixed(3)} ${(s * f * (1 + Math.sin(t * 17 + g) * 0.07)).toFixed(3)})">
    <path d="M0 0q-11 -12 0 -34q11 22 0 34z" fill="#ff8a1e"/><path d="M0 -1q-8 -9 0 -26q8 17 0 26z" fill="#ffb02e"/><path d="M0 -2q-5 -7 0 -16q5 9 0 16z" fill="#fff2b0"/></g>`;
}
function etiquette(x, y, texte, a, o = {}) {
  if (a <= 0) return "";
  const l = texte.length * (o.taille || 22) * 0.54 + 36;
  x = clamp(x, l / 2 + 14, 706 - l / 2);
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x.toFixed(1)} ${(y + (1 - a) * 12).toFixed(1)})">
    ${o.vers ? `<path d="M0 0L${o.vers[0]} ${o.vers[1]}" stroke="${o.trait || "#fff6df"}" stroke-width="3" stroke-dasharray="6 6"/><circle cx="${o.vers[0]}" cy="${o.vers[1]}" r="6" fill="${o.trait || "#fff6df"}"/>` : ""}
    <rect x="${-l / 2}" y="-24" width="${l}" height="44" rx="22" fill="${o.fond || "#fffaf0"}" opacity=".96"/>
    <text x="0" y="6" text-anchor="middle" ${SANS} font-weight="700" font-size="${o.taille || 22}" fill="${o.couleur || "#024542"}">${texte}</text></g>`;
}
function bulle(x, y, texte, s, a, o = {}) {
  if (a <= 0) return "";
  const l = texte.length * 11 + 34;
  x = clamp(x, (l / 2) * s + 14, 706 - (l / 2) * s);
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})">
    <rect x="${-l / 2}" y="-30" width="${l}" height="44" rx="20" fill="${o.fond || "#fffaf0"}" stroke="${o.trait || "#c9b48a"}" stroke-width="2"/>
    <path d="M${o.queue || -8} 13l-4 16l18 -16z" fill="${o.fond || "#fffaf0"}"/>
    <text x="0" y="0" text-anchor="middle" ${SANS} font-weight="700" font-size="19" fill="${o.couleur || "#3a2a1e"}">${texte}</text></g>`;
}

// ---------------------------------------------------------------- Le décor de l'orfèvre
/** Four de l'orfèvre, en briques, avec sa bouche rougeoyante. (x, y) = pied du four, au centre. */
function four(p, x, y, s, t, chaleur = 0.5) {
  const pulse = 0.85 + 0.15 * Math.sin(t * 5) + 0.05 * Math.sin(t * 13);
  const c = clamp(chaleur * pulse);
  const briques = [];
  for (let r = 0; r < 9; r++) {
    const yy = -30 - r * 30, w = r < 5 ? 150 : 150 - (r - 4) * 24;
    for (let k = -4; k <= 4; k++) { const bx = k * 40 + (r % 2) * 20; if (Math.abs(bx) + 20 > w) continue;
      briques.push(`<rect x="${bx - 19}" y="${yy}" width="38" height="28" rx="3" fill="${["#9a4a30", "#a85638", "#8e422a", "#b0603e"][Math.floor(hasard(r * 9 + k + 40) * 4)]}"/>`); }
  }
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${halo(p + "-h", 0, -120, 330, "#ff8a2a", 0.35 + 0.45 * c)}
    <rect x="-46" y="-470" width="92" height="210" fill="#6a3424"/><rect x="-46" y="-470" width="92" height="210" fill="#000" opacity=".15"/>
    ${[0, 1, 2, 3, 4, 5].map((r) => `<path d="M-46 ${-440 + r * 34}h92" stroke="#4a2418" stroke-width="2"/>`).join("")}
    <path d="M-160 0V-150Q-160 -300 0 -300Q160 -300 160 -150V0z" fill="#7a3a26"/>
    ${briques.join("")}
    <path d="M-160 0V-150Q-160 -300 0 -300Q160 -300 160 -150V0z" fill="none" stroke="#5a2a1a" stroke-width="6"/>
    <path d="M-70 -10V-80Q-70 -150 0 -150Q70 -150 70 -80V-10z" fill="#2a0e06"/>
    <path d="M-64 -10V-80Q-64 -142 0 -142Q64 -142 64 -80V-10z" fill="url(#${p}-bouche)"/>
    <defs><radialGradient id="${p}-bouche" cx=".5" cy=".85" r=".8"><stop offset="0" stop-color="${teinte("#ff9a3a", "#fff0a0", c)}"/><stop offset=".55" stop-color="${teinte("#b0300e", "#ff7a1e", c)}"/><stop offset="1" stop-color="#3a0e06"/></radialGradient></defs>
    ${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${-52 + i * 13}" cy="${-22 - (i % 2) * 6}" rx="12" ry="8" fill="${teinte("#5a1a0a", "#ffb04a", c * (0.5 + 0.5 * Math.sin(t * 4 + i)))}"/>`).join("")}
    <path d="M-90 -6h180" stroke="#5a2a1a" stroke-width="14" stroke-linecap="round"/>
  </g>`;
}
/** Soufflet de cuir. pompe : 0 = ouvert, 1 = écrasé. (x, y) = embout, tourné vers la gauche. */
function soufflet(x, y, s, pompe, rot = -14) {
  const o = 40 - 26 * pompe;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M0 0L60 -10L60 10z" fill="#5a5a60"/>
    <path d="M60 -12L210 ${-12 - o}L210 ${12 + o}L60 12z" fill="#8a5a34"/>
    ${[0.25, 0.5, 0.75].map((u) => `<path d="M${60 + 150 * u} ${-12 - o * u}V${12 + o * u}" stroke="#6a4024" stroke-width="3"/>`).join("")}
    <path d="M60 -12L210 ${-12 - o}" stroke="#5a3418" stroke-width="8" stroke-linecap="round"/><path d="M60 12L210 ${12 + o}" stroke="#5a3418" stroke-width="8" stroke-linecap="round"/>
    <path d="M210 ${-12 - o}l40 ${-6 - pompe * 4}" stroke="#7a5535" stroke-width="9" stroke-linecap="round"/><path d="M210 ${12 + o}l40 6" stroke="#7a5535" stroke-width="9" stroke-linecap="round"/>
  </g>`;
}
/** Creuset en terre ; etat = { brut, fondu, scories, nettoye }. (x, y) = fond du creuset. */
function creuset(x, y, s, t, e = {}) {
  const fondu = e.fondu || 0, brut = e.brut ?? 1, sc = e.scories || 0;
  const surf = teinte("#c98a2a", "#ffd66a", fondu);
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${fondu > 0 ? halo("cr-h" + Math.round(x), 0, -60, 110, "#ffd27a", 0.6 * fondu) : ""}
    <path d="M-46 -78L-34 0H34L46 -78z" fill="#8a6a54"/><path d="M-46 -78L-34 0H-18L-28 -78z" fill="#a8866a"/>
    <ellipse cx="0" cy="-78" rx="46" ry="11" fill="#5a3a2a"/>
    ${brut > 0 ? `<g opacity="${brut}">${[[-24, -82, 12], [-4, -86, 14], [18, -82, 11], [-12, -78, 10], [8, -76, 12], [28, -80, 8]].map(([bx, by, r], i) => `<ellipse cx="${bx}" cy="${by}" rx="${r}" ry="${r * 0.75}" fill="${["#9a7a3a", "#7a6a4a", "#a8883e", "#6a5a44", "#b0903e", "#8a6a3a"][i]}"/>`).join("")}</g>` : ""}
    ${fondu > 0 ? `<g opacity="${fondu}"><ellipse cx="0" cy="-78" rx="42" ry="9" fill="${surf}"/><ellipse cx="-8" cy="-80" rx="18" ry="3" fill="#fff6c8" opacity="${0.6 + 0.3 * Math.sin(t * 3)}"/></g>` : ""}
    ${sc > 0 ? Array.from({ length: 9 }, (_, i) => { const a = clamp(sc * 9 - i); return a <= 0 ? "" : `<ellipse cx="${-32 + hasard(i + 3) * 64}" cy="${-80 + hasard(i + 7) * 5}" rx="${6 + hasard(i) * 5}" ry="3.6" fill="#2e2620" stroke="#5a4a3a" stroke-width="1.5" opacity="${a * (i < 9 * (e.nettoye || 0) ? 0 : 1)}"/>`; }).join("") : ""}
  </g>`;
}
/** Étagère d'objets d'or qui brillent. */
function etagere(x, y, t, n = 5) {
  return `<rect x="${x}" y="${y}" width="${n * 56 + 20}" height="12" fill="#5a3a22"/><rect x="${x}" y="${y + 12}" width="${n * 56 + 20}" height="5" fill="#000" opacity=".2"/>
    ${Array.from({ length: n }, (_, i) => { const cx = x + 30 + i * 56, k = i % 4, g = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
      const obj = k === 0 ? `<path d="M${cx - 14} ${y}l4 -30h20l4 30z" fill="#d9a83a"/><ellipse cx="${cx}" cy="${y - 30}" rx="12" ry="4" fill="#f2c85a"/>`
        : k === 1 ? `<circle cx="${cx}" cy="${y - 14}" r="12" fill="none" stroke="#e0b84e" stroke-width="5"/>`
        : k === 2 ? `<path d="M${cx - 16} ${y}q0 -36 16 -40q16 4 16 40z" fill="#c99a2e"/><path d="M${cx - 4} ${y - 30}h8" stroke="#f6d77a" stroke-width="3"/>`
        : `<path d="M${cx - 18} ${y - 2}h36l-6 -10h-24z" fill="#e0b84e"/><circle cx="${cx}" cy="${y - 20}" r="7" fill="#d9a83a"/>`;
      return obj + `<path d="M${cx + 6} ${y - 26}l3 -6l3 6l-3 6z" fill="#fff8d8" opacity="${(g * 0.9).toFixed(2)}"/>`; }).join("")}`;
}
/** Établi avec enclume, marteau, balance. */
function etabli(x, y, s, t) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-150" y="-12" width="300" height="24" rx="4" fill="#7a5535"/><rect x="-150" y="-12" width="300" height="6" fill="#8a6545"/>
    <rect x="-136" y="12" width="18" height="110" fill="#5a3d25"/><rect x="118" y="12" width="18" height="110" fill="#5a3d25"/>
    <path d="M-60 -12v-24h-30q-10 -14 6 -22h84q14 0 20 10h18v12h-30v24z" fill="#5a5a62"/><path d="M-84 -58h84" stroke="#7a7a84" stroke-width="3"/>
    <g transform="translate(40 -18) rotate(-12)"><rect x="0" y="-4" width="70" height="8" rx="3" fill="#7a5535"/><rect x="62" y="-12" width="16" height="24" rx="2" fill="#6a6a72"/></g>
    <g transform="translate(110 -12)"><path d="M0 0v-70M-30 -66h60" stroke="#c99a2e" stroke-width="3"/><path d="M-30 -66l-10 26h20zM30 -66l-10 26h20z" fill="none" stroke="#c99a2e" stroke-width="2"/><path d="M-42 -40q12 8 24 0M18 -40q12 8 24 0" fill="#d9a83a"/></g>
  </g>`;
}
/** Intérieur de l'atelier. o = { chaleur, matin, pompe } */
function atelierFond(p, t, o = {}) {
  const matin = o.matin || 0;
  return `${murEnduit(-160, -100, 1040, 900, teinte("#6a4a34", "#b4946a", matin), teinte("#5a3e2a", "#9a7a56", matin), 29)}
    <path d="M-160 -100H880v60H-160z" fill="#3a2414"/>${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${-140 + k * 190}" y="-40" width="26" height="22" fill="#2a1a0e"/>`).join("")}
    <rect x="530" y="170" width="140" height="170" rx="6" fill="${teinte("#141c3a", "#f6c890", matin)}"/>
    ${matin < 0.5 ? [[555, 200], [640, 230], [590, 300]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2" fill="#fffbe8" opacity="${(1 - matin * 2) * (0.5 + 0.5 * Math.sin(t * 2 + i))}"/>`).join("") : ""}
    <path d="M600 170v170M530 255h140" stroke="#3a2414" stroke-width="8"/><rect x="522" y="162" width="156" height="186" rx="8" fill="none" stroke="#4a2c18" stroke-width="12"/>
    ${etagere(-40, 300, t, 4)}
    ${[[30, 150], [80, 150], [130, 150]].map(([x, y], i) => `<path d="M${x} 110v${y - 110}" stroke="#3a2a1e" stroke-width="2"/>${i === 0 ? `<path d="M${x - 6} ${y}h12v40h-12z" fill="#5a5a62"/>` : i === 1 ? `<path d="M${x} ${y}l-10 50M${x} ${y}l10 50" stroke="#4a4a4e" stroke-width="5"/>` : `<circle cx="${x}" cy="${y + 16}" r="16" fill="none" stroke="#7a5535" stroke-width="5"/>`}`).join("")}
    ${dallage(800, 1080, teinte("#6a5038", "#a88a62", matin), teinte("#4a3624", "#8a6e4c", matin))}
    ${four(p + "-f", 330, 820, 1.0, t, o.chaleur ?? 0.5)}
    ${etabli(-30, 870, 1.0, t)}`;
}

// ---------------------------------------------------------------- 1. La ville avant l'aube
SCENES.rue = (ctx) => {
  const t = ctx.t;
  const maisons = [[-170, 560, 170, 200, 1], [10, 520, 150, 240, 0], [170, 590, 130, 170, 1], [310, 540, 150, 220, 0]];
  return `${ciel("ru", [[0, "#060a1e"], [0.55, "#16204a"], [0.85, "#3a3a5e"], [1, "#5a4a62"]])}
    ${etoiles(t, 90, 560, 1)}${lune("ru-l", 130, 180, 30)}
    ${collines(560, 20, "#141a34", 3)}
    <g transform="translate(140 470)"><rect x="-90" y="0" width="180" height="20" fill="#2a3052"/>${[-70, -35, 0, 35, 70].map((x) => colonne(x, 0, 120, 16, "#2e3658", "#262c4a")).join("")}<path d="M-100 -120L0 -160L100 -120z" fill="#2e3658"/></g>
    ${maisons.map(([x, y, w, h, plat]) => maison(x, y, w, h, { toitPlat: !!plat, fenetres: 2, mur: "#3a3e5e", ombreMur: "#2e3250", toit: "#4a3a4e", tuile: "#3a2c3e" })).join("")}
    <!-- L'atelier, éclairé -->
    <g>
      ${halo("ru-a", 560, 760, 260, "#ff9a3a", 0.45 + 0.08 * Math.sin(t * 5))}
      <rect x="470" y="560" width="230" height="260" fill="#4a4060"/><rect x="640" y="560" width="60" height="260" fill="#3a3250"/>
      <path d="M458 562L585 500L712 562z" fill="#4a3a4e"/>
      <rect x="610" y="440" width="44" height="100" fill="#3a2c3e"/>
      ${fumee("ru-fm", 632, 440, t, { h: 260, larg: 26, op: 0.35, couleur: "#8a8aa8", vent: 0.5, flou: 10 })}
      ${Array.from({ length: 8 }, (_, i) => { const ph = (t * 0.6 + i / 8) % 1; return `<circle cx="${(632 + Math.sin(t * 3 + i) * 10 + ph * 40).toFixed(1)}" cy="${(436 - ph * 160).toFixed(1)}" r="2.4" fill="#ffb04a" opacity="${(1 - ph).toFixed(2)}"/>`; }).join("")}
      <path d="M520 820V690q38 -40 76 0v130z" fill="#ff9a3a"/><path d="M520 820V690q38 -40 76 0v130z" fill="url(#ru-p)"/>
      <defs><radialGradient id="ru-p" cx=".5" cy=".8" r=".8"><stop offset="0" stop-color="#fff0a0"/><stop offset="1" stop-color="#c0400e"/></radialGradient></defs>
      <rect x="620" y="620" width="50" height="50" rx="4" fill="#ffb04a" opacity="${0.8 + 0.15 * Math.sin(t * 5)}"/><path d="M645 620v50M620 645h50" stroke="#3a2c3e" stroke-width="5"/>
      <path d="M520 820l-60 120h196l-60 -120z" fill="#ff9a3a" opacity=".22"/>
    </g>
    ${dallage(820, 1080, "#2e3048", "#22243a")}
    ${maison(-120, 760, 140, 120, { toitPlat: true, fenetres: 1, mur: "#2a2e4a", ombreMur: "#22263e" })}
    ${cypres(420, 830, 170, "#10162a", "#1a2236", t, 2)}`;
};
HUD.rue = () => vignette("ru", 0.55);

// ---------------------------------------------------------------- 2. L'orfèvre dans son atelier
SCENES.atelier = (ctx) => {
  const t = ctx.t, l = L39(ctx, 1);
  const cyc = Math.max(0, Math.sin(t * 2.6)), pompe = cyc;
  return `${atelierFond("at", t, { chaleur: 0.45 + 0.4 * pompe, pompe })}
    ${poussiere(t, 26, "#ffb04a", [200, 300, 260, 400], 30, 4)}
    ${eclairage("at-e", LUMIERES.lampe, 1)}
    ${eclaire("at-e", place({ qui: "orfevre", brasAvant: 34 + pompe * 22, brasArriere: 26 + pompe * 22, bouche: boucheDe(ctx, "deb", "grave"), yeux: yeuxDe(ctx, 1), tete: -4 }, 610, 985, 0.9, -1) + soufflet(420, 800, 0.62, pompe))}`;
};
HUD.atelier = () => vignette("at", 0.55);

// ---------------------------------------------------------------- 3. Mis à l'écart
function echoppe(t, o = {}) {
  const ouvert = o.ouvert ?? 1;
  return `<g>
    ${murEnduit(140, 380, 520, 440, o.mur || "#e2cfa8", o.ombre || "#cdb790", 53)}
    <path d="M120 380h560l-30 -40H150z" fill="#8a4a2a"/>
    <path d="M130 380h540v40H130z" fill="#a3243a"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${130 + i * 60} 420q30 22 60 0" fill="${i % 2 ? "#a3243a" : "#f2e2c4"}"/>`).join("")}
    <rect x="200" y="470" width="400" height="280" fill="#3a2614"/>
    ${ouvert > 0 ? `<g opacity="${ouvert}">${etagere(220, 560, t, 6)}${etagere(220, 680, t + 2, 6)}</g>` : ""}
    ${ouvert < 1 ? `<g opacity="${1 - ouvert}">${Array.from({ length: 8 }, (_, i) => `<rect x="${200 + i * 50}" y="470" width="50" height="280" fill="${i % 2 ? "#7a5535" : "#6b4a30"}" stroke="#4a3020" stroke-width="2"/>`).join("")}<path d="M200 600h400" stroke="#4a3020" stroke-width="8"/></g>` : ""}
    ${o.dedans || ""}
    <rect x="170" y="760" width="460" height="30" rx="4" fill="#7a5535"/><rect x="182" y="790" width="436" height="74" fill="#6b4a30"/>${[0, 1, 2, 3].map((k) => `<rect x="${198 + k * 106}" y="802" width="86" height="50" rx="4" fill="none" stroke="#5a3d25" stroke-width="4"/>`).join("")}
    ${[[250, 4], [330, 1], [420, 3], [500, 2], [570, 0]].map(([x, k], i) => { const g = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 2);
      const obj = k === 0 ? `<path d="M${x - 14} 760l4 -30h20l4 30z" fill="#d9a83a"/>` : k === 1 ? `<circle cx="${x}" cy="746" r="12" fill="none" stroke="#e0b84e" stroke-width="5"/>` : k === 2 ? `<path d="M${x - 16} 760q0 -36 16 -40q16 4 16 40z" fill="#c99a2e"/>` : k === 3 ? `<ellipse cx="${x}" cy="754" rx="22" ry="7" fill="#e0b84e"/>` : `<path d="M${x - 18} 758h36l-6 -10h-24z" fill="#e0b84e"/>`;
      return obj + `<path d="M${x + 8} 730l3 -6l3 6l-3 6z" fill="#fff8d8" opacity="${g.toFixed(2)}"/>`; }).join("")}
  </g>`;
}
SCENES.rejet = (ctx) => {
  const t = ctx.t, l = L39(ctx, 2);
  const chut = entre(l, 3.6, 0.4), dieux = entre(l, 6.0, 0.4);
  const passe = (q, x0, v, y, s, sens, i, tourne) => { const x = x0 + l * v; return place({ qui: q, pas: t * 3.4 + i, brasAvant: tourne && i === 2 && dieux > 0 ? 100 : 14, bouche: tourne ? "parle" : "grave", yeux: yeuxDe(ctx, i + 3), tete: tourne ? -sens * 8 : 0, sourcils: tourne ? "triste" : undefined }, x, y, s, sens); };
  return `${ciel("rj", [[0, "#8ab8e0"], [0.6, "#d6e8ee"], [1, "#f4e4c0"]])}
    ${collines(420, 20, "#c7b48a", 3)}
    <g transform="translate(600 380)" opacity=".85"><rect x="-120" y="0" width="240" height="18" fill="#e8dcc4"/>${[-100, -50, 0, 50, 100].map((x) => colonne(x, 0, 150, 18)).join("")}<path d="M-134 -150L0 -200L134 -150z" fill="#e8dcc4"/></g>
    ${dallage(820, 1080, "#d8c4a0", "#b8a27e")}
    ${echoppe(t, { dedans: place({ qui: "orfevre", brasAvant: 20, brasArriere: 10, bouche: boucheDe(ctx, "deb", "triste"), sourcils: "triste", yeux: yeuxDe(ctx, 1), regard: l > 3 ? undefined : "bas", tete: 6 }, 400, 900, 0.78, 1) })}
    ${passe("voisin", -60, 40, 1010, 0.8, 1, 0, chut > 0)}
    ${passe("voisine", 20, 36, 1020, 0.8, 1, 1, chut > 0)}
    ${passe("marchand", 820, -40, 1000, 0.8, -1, 2, dieux > 0)}
    ${bulle(230, 600, "Chut… c'est le chrétien.", 0.85, chut * (1 - entre(l, 7.2, 0.4)))}
    ${bulle(560, 580, "Il méprise nos dieux !", 0.9, dieux, { fond: "#a3243a", couleur: "#fff", trait: "#7a1a2a", queue: 10 })}`;
};
HUD.rejet = () => vignette("rj", 0.35);

// ---------------------------------------------------------------- 4. La carte des chrétiens dispersés
SCENES.carte = (ctx) => {
  const t = ctx.t, l = L39(ctx, 3);
  // Asie Mineure, du nord (mer Noire) au sud (Méditerranée), d'ouest (mer Égée) en est
  const regions = [
    ["Pont", 2.2, 575, 395, "#c9785a", "M440 360Q520 330 610 338Q680 345 730 360L730 450Q640 452 560 448Q480 446 440 430z"],
    ["Galatie", 3.0, 400, 500, "#d9a84e", "M300 430Q370 420 440 430L480 446L490 560Q420 590 330 570Q300 520 300 430z"],
    ["Cappadoce", 3.95, 600, 540, "#a87ab0", "M480 446Q560 448 640 452L730 450L730 640Q640 660 560 640Q500 610 490 560z"],
    ["Asie", 5.05, 175, 560, "#6aa08a", "M60 450Q120 440 200 446Q260 440 300 430Q300 520 330 570L320 680Q240 700 150 690Q90 660 70 600Q40 520 60 450z"],
    ["Bithynie", 6.4, 200, 395, "#6a90c0", "M80 380Q150 352 230 350Q300 352 340 362L300 430Q260 440 200 446Q120 440 60 450Q60 410 80 380z"],
  ];
  const cote = "M30 380Q60 360 90 372Q150 346 230 344Q320 346 380 352Q470 324 560 330Q650 334 750 350V660Q700 690 620 680Q560 700 500 690Q420 720 340 700Q260 720 180 706Q110 714 70 670Q40 640 50 600Q20 560 44 520Q20 480 40 440Q16 410 30 380z";
  const epreuve = entre(l, 7.9, 0.6);
  const centres = regions.map(([n, d, x, y]) => [x, y, d]);
  const trace = centres.slice(1).map(([x, y, d], i) => { const [x0, y0] = centres[i]; const u = entre(l, d - 0.3, 0.6); return u <= 0 ? "" : `<path d="M${x0} ${y0}L${mix(x0, x, u).toFixed(1)} ${mix(y0, y, u).toFixed(1)}" stroke="#7a4a1e" stroke-width="3" stroke-dasharray="8 8" opacity=".7"/>`; }).join("");
  return `<rect x="-160" y="-100" width="1040" height="1180" fill="#e4d2a8"/>
    <g transform="translate(360 560) scale(1.08) translate(-360 -500)">
    <rect x="-160" y="210" width="1040" height="560" fill="#a8c8cc"/>
    ${[[60, 250], [300, 270], [560, 250], [120, 740], [420, 750], [640, 730], [-10, 500]].map(([x, y]) => `<path d="M${x} ${y}q14 -8 28 0t28 0" stroke="#86aab0" stroke-width="3" fill="none"/>`).join("")}
    <path d="${cote}" fill="#efe2c2" stroke="#a8885a" stroke-width="4"/>
    ${regions.map(([nom, d, x, y, c, path]) => { const a = entre(l, d, 0.5);
      return `<path d="${path}" fill="${c}" opacity="${(0.6 * a).toFixed(2)}"/>`; }).join("")}
    <path d="${cote}" fill="none" stroke="#a8885a" stroke-width="4"/>
    ${trace}
    ${regions.map(([nom, d, x, y]) => etiquette(x, y, nom, entre(l, d, 0.5), { taille: 22, couleur: "#3a2a1e" })).join("")}
    <text x="430" y="285" text-anchor="middle" ${SERIF} font-style="italic" font-size="28" fill="#4a7a84">Pont-Euxin (mer Noire)</text>
    <text x="400" y="752" text-anchor="middle" ${SERIF} font-style="italic" font-size="28" fill="#4a7a84">Mer Méditerranée</text>
    <text x="0" y="560" text-anchor="middle" ${SERIF} font-style="italic" font-size="22" fill="#4a7a84" transform="rotate(-90 0 560)">Mer Égée</text>
    ${epreuve > 0 ? regions.map(([n, d, x, y], i) => `<g opacity="${epreuve}">${flamme(x - 56, y + 48, 1.0, t, i)}${flamme(x + 58, y + 44, 0.8, t, i + 3)}</g>`).join("") : ""}
    <rect x="-160" y="200" width="1040" height="10" fill="#c4a878"/><rect x="-160" y="770" width="1040" height="10" fill="#c4a878"/></g>
    ${etiquette(360, 920, "moqués · rejetés · maltraités", epreuve, { taille: 20, couleur: "#fff", fond: "#a3243a" })}`;
};
HUD.carte = () => vignette("ca", 0.25);

// ---------------------------------------------------------------- 5. Titre
SCENES.titre = (ctx) => {
  const t = ctx.t;
  return `<defs><radialGradient id="ti-f" cx=".5" cy=".72" r=".7"><stop offset="0" stop-color="#4a2410"/><stop offset="1" stop-color="#0e0604"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#ti-f)"/>
    ${halo("ti-h", 360, 790, 260, "#ff9a2a", 0.55)}
    ${poussiere(t, 46, "#ffb04a", [180, 260, 360, 560], 34, 4)}
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => flamme(270 + i * 30, 880 - Math.abs(3 - i) * 4, 1.6 + (i % 3) * 0.5, t, i)).join("")}
    ${creuset(360, 858, 1.5, t, { brut: 0, fondu: 1 })}`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.35, 0.7), b = entre(ctx.lt, 0.9, 0.7), c = entre(ctx.lt, 1.6, 0.7);
  return `${vignette("ti", 0.5)}
    <text x="360" y="${360 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="104" fill="${OR_C}" opacity="${a}">L'or</text>
    <text x="360" y="${452 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="62" fill="#fff1d8" opacity="${b}">éprouvé par le feu</text>
    <g opacity="${c}"><path d="M260 492h200" stroke="${OR_C}" stroke-width="2"/>
      <text x="360" y="528" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="4" fill="#f3e2c8">1 PIERRE 1</text></g>`;
};

// ---------------------------------------------------------------- 6. La lettre lue à l'assemblée
SCENES.assemblee = (ctx) => {
  const t = ctx.t, l = L39(ctx, 5), l6 = L39(ctx, 6);
  const deroule = entre(l, 0.4, 1.4), sourit = l6 > 0;
  const fond = [["voisine", 150, 790], ["vieillard", 260, 800], ["soeur", 600, 795], ["aieule", 700, 780]];
  return `${murEnduit(-160, -100, 1040, 900, "#b49a72", "#9a805c", 61)}
    <path d="M-160 -100H880v70H-160z" fill="#5a3d25"/>${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${-140 + k * 190}" y="-30" width="26" height="22" fill="#3a2614"/>`).join("")}
    <rect x="470" y="200" width="150" height="180" rx="6" fill="#141c3a"/><path d="M545 200v180M470 290h150" stroke="#5a3d25" stroke-width="8"/>
    ${dallage(800, 1080, "#9a8058", "#7d6644")}
    ${lampeHuile("as-l1", 40, 520, t, 0.9, 1)}${lampeHuile("as-l2", 640, 470, t, 0.9, 1)}
    <rect x="10" y="520" width="80" height="12" fill="#6b4a30"/><rect x="610" y="470" width="80" height="12" fill="#6b4a30"/>
    ${halo("as-c", 380, 640, 360, "#ffc35a", 0.3)}
    ${eclairage("as-e", [1.06, 0.88, 0.7], 1)}
    ${eclaire("as-e", fond.map(([q, x, y], i) => place({ qui: q, tete: i % 2 ? 4 : -4, bouche: sourit && i % 2 ? "sourire" : "grave", yeux: yeuxDe(ctx, i + 3), regard: sourit ? undefined : "bas" }, x, y, 0.62, x < 380 ? 1 : -1)).join("") +
      place({ qui: "silvain", objet: "rouleau", brasAvant: 72 + deroule * 8, bouche: boucheDe(ctx, "paul", "grave"), yeux: yeuxDe(ctx, 2), regard: "bas" }, 410, 900, 0.84, 1) +
      `<g transform="translate(560 ${1010 - 96 * 0.9}) scale(0.9)"><rect x="-80" y="0" width="160" height="16" rx="4" fill="#7a5535"/><rect x="-70" y="16" width="14" height="80" fill="#5a3d25"/><rect x="56" y="16" width="14" height="80" fill="#5a3d25"/></g>` +
      place({ qui: "frere", assis: true, brasAvant: 30, bouche: sourit ? "sourire" : "grave", yeux: yeuxDe(ctx, 7) }, 560, 1010, 0.9, -1) +
      `<g transform="translate(150 ${1020 - 96 * 0.95}) scale(0.95)"><rect x="-80" y="0" width="160" height="16" rx="4" fill="#7a5535"/><rect x="-70" y="16" width="14" height="80" fill="#5a3d25"/><rect x="56" y="16" width="14" height="80" fill="#5a3d25"/></g>` +
      place({ qui: "orfevre", assis: true, brasAvant: sourit ? 50 : 30, bouche: sourit ? boucheDe(ctx, "deb", "sourire") : "grave", yeux: yeuxDe(ctx, 1), tete: sourit ? -4 : 4 }, 150, 1020, 0.95, 1))}
    ${deroule > 0 ? `<g transform="translate(476 700)" opacity="${deroule}"><rect x="-4" y="-40" width="${70 * deroule}" height="80" fill="#efe0bb"/><path d="M6 -24h${54 * deroule}M6 -10h${50 * deroule}M6 4h${54 * deroule}M6 18h${40 * deroule}" stroke="#8b6f47" stroke-width="3"/></g>` : ""}`;
};
HUD.assemblee = (ctx) => {
  const l6 = L39(ctx, 6);
  return `${vignette("as", 0.55)}${etiquette(250, 520, "Silvain", entre(L39(ctx, 5), 0.6, 0.5) * (1 - entre(L39(ctx, 5), 5.2, 0.5)), { taille: 20, vers: [130, 110] })}
    ${etiquette(220, 600, "« Le feu, l'or… ça, je connais. »", entre(l6, 2.9, 0.5), { taille: 19, couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 7-11. Au creuset
SCENES.creuset = (ctx) => {
  const t = ctx.t;
  const lb = t - ctx.fxDebut("brut"), lf = t - ctx.fxDebut("feu"), ls = t - ctx.fxDebut("scories"), lv = t - ctx.fxDebut("veille");
  const tombe = entre(lf, 0.3, 0.9);                         // l'or brut tombe dans le creuset
  const pompeOn = lf > 3.2 && lf < 7.2;
  const pompe = pompeOn ? Math.max(0, Math.sin((lf - 3.2) * 6)) : 0;
  const chaleur = lf < 0 ? 0.35 : clamp(0.35 + entre(lf, 3.3, 2.4) * 0.65);
  const fond = entre(lf, 5.4, 0.8);
  const scor = ls < 0 ? 0 : clamp(ls / 2.2);
  const passes = ls < 0 ? 0 : entre(ls, 3.4, 0.7) * 0.5 + entre(ls, 4.4, 0.7) * 0.5;
  const ecume = ls > 3.2 && ls < 5.4;
  const geste = ecume ? Math.sin((ls - 3.2) * 4.6) : 0;
  const veille = lv > 0;
  const cx = 330, cy = 806;
  // l'orfèvre : brut → montre l'or ; feu → pince puis soufflet ; scories → tige ; veille → penché, les yeux sur le creuset
  let o;
  if (lf < 0) o = { brasAvant: 80, brasArriere: 10, objet: undefined, tete: 6 };
  else if (lf < 3.0) o = { brasAvant: 84, brasArriere: 10, tete: 8 };
  else if (ls < 0) o = { brasAvant: 34 + pompe * 22, brasArriere: 26 + pompe * 22, tete: 4 };
  else if (lv < 0) o = { brasAvant: 64 + geste * 14, brasArriere: 10, objet: "tige", tete: 10 };
  else o = { brasAvant: 30, brasArriere: 10, tete: 14 };
  return `${atelierFond("cr", t, { chaleur, pompe })}
    ${creuset(cx, cy, 1.0, t, { brut: lf < 0.9 ? 0 : 1 - fond, fondu: fond, scories: scor, nettoye: passes })}
    ${lf < 0.6 ? `<g transform="translate(60 858)" opacity="${1 - entre(lf, 0, 0.5)}"><path d="M-46 -6q46 34 92 0z" fill="#8a6a54"/><ellipse cx="0" cy="-6" rx="46" ry="9" fill="#6a4a3a"/>${[[-22, -12], [-4, -16], [16, -12], [-12, -8], [8, -8], [26, -8]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${["#9a7a3a", "#7a6a4a", "#a8883e", "#6a5a44", "#b0903e", "#8a6a3a"][i]}"/>`).join("")}</g>` : ""}
    ${lf > 0 && lf < 1.3 ? `<g opacity="${(1 - entre(lf, 1.0, 0.3)).toFixed(3)}">${[[0, 0], [14, 8], [-12, 6]].map(([dx, dy], i) => { const u = clamp((lf - 0.3 - i * 0.12) / 0.7); return `<ellipse cx="${(mix(410, cx, u) + dx).toFixed(1)}" cy="${(mix(730, cy - 84, u) - Math.sin(u * Math.PI) * 50 + dy * (1 - u)).toFixed(1)}" rx="11" ry="8" fill="${["#9a7a3a", "#7a6a4a", "#a8883e"][i]}"/>`; }).join("")}</g>` : ""}
    ${pompeOn ? Array.from({ length: 10 }, (_, i) => { const ph = ((t * 1.6 + i / 10) % 1); return `<circle cx="${(cx + (hasard(i) - 0.5) * 80).toFixed(1)}" cy="${(cy - 70 - ph * 260).toFixed(1)}" r="${(1.5 + hasard(i + 3) * 2).toFixed(1)}" fill="#ffd27a" opacity="${(1 - ph).toFixed(2)}"/>`; }).join("") : ""}
    ${ls > 0 ? `<g transform="translate(110 860)"><ellipse cx="0" cy="0" rx="40" ry="10" fill="#4a3a2a"/>${Array.from({ length: Math.round(passes * 8) }, (_, i) => `<ellipse cx="${-24 + i * 7}" cy="${-4 - (i % 2) * 3}" rx="5" ry="3" fill="#2a1e14"/>`).join("")}</g>` : ""}
    ${veille ? `<g transform="translate(150 856)">${sablier(t, lv)}</g>` : ""}
    ${eclairage("cr-e", LUMIERES.lampe, 1)}
    ${eclaire("cr-e", place({ qui: "orfevre", ...o, bouche: boucheDe(ctx, "deb", veille ? "grave" : "grave"), yeux: yeuxDe(ctx, 1), sourcils: veille ? "triste" : undefined }, (ls > 0 && lv < 0) || (lf > 0 && lf < 3) ? 520 : 590, 990, 0.95, -1) + (lf > 2.6 && ls < 0 ? soufflet(430, 812, 0.62, pompe) : ""))}`;
};
function sablier(t, l) {
  const u = clamp(l / 14);
  return `<g><rect x="-30" y="-6" width="60" height="10" rx="3" fill="#7a5535"/><rect x="-30" y="-118" width="60" height="10" rx="3" fill="#7a5535"/>
    <path d="M-22 -108q0 40 20 52q-20 12 -20 50h44q0 -38 -20 -50q20 -12 20 -52z" fill="#e8f0f4" opacity=".55" stroke="#c9d6dc" stroke-width="2"/>
    <path d="M${-18 + u * 12} ${-104 + u * 40}q${18 - u * 12} ${30 - u * 26} ${18 - u * 12} ${0}z" fill="#e8c26a"/>
    <path d="M-20 -8q20 ${-10 - u * 30} 40 0z" fill="#e8c26a"/><path d="M0 -58v${50}" stroke="#e8c26a" stroke-width="2" opacity="${l < 14 ? 0.9 : 0}"/></g>`;
}
HUD.creuset = (ctx) => {
  const t = ctx.t;
  const lb = t - ctx.fxDebut("brut"), lf = t - ctx.fxDebut("feu"), ls = t - ctx.fxDebut("scories"), lv = t - ctx.fxDebut("veille"), lm = t - ctx.fxDebut("mesure");
  let h = vignette("cr", 0.5);
  // 1. Loupe sur l'or brut
  if (lf < 0.6) {
    const a = entre(lb, 0.3, 0.6) * (1 - entre(lf, 0, 0.5)), g = entre(lb, 5.6, 0.8);
    h += `<g opacity="${a}" transform="translate(360 420)"><circle r="150" fill="#2a1a10"/><circle r="150" fill="none" stroke="#c9a46a" stroke-width="8"/>
      ${[[-60, -20, 46, "#8a7a4a"], [30, -40, 40, "#6a5a40"], [-10, 50, 52, "#9a8040"], [70, 40, 30, "#5a4a36"], [-80, 60, 26, "#7a6a48"]].map(([x, y, r, c], i) => `<path d="M${x - r} ${y}q${r * 0.2} ${-r} ${r} ${-r * 0.9}q${r} ${r * 0.1} ${r} ${r * 0.9}q${-r * 0.2} ${r * 0.9} ${-r} ${r * 0.8}q${-r * 0.9} ${-r * 0.1} ${-r} ${-r * 0.8}z" fill="${c}"/>
        <circle cx="${x - r * 0.3}" cy="${y + r * 0.2}" r="${r * 0.18}" fill="#4a3424" opacity=".8"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.12}" fill="#5a5a5e" opacity=".8"/>
        <path d="M${x - r * 0.2} ${y - r * 0.4}l${r * 0.3} ${r * 0.1}" stroke="#d9b04a" stroke-width="${4 + 6 * g}" opacity="${0.3 + 0.7 * g}" stroke-linecap="round"/>`).join("")}
      ${g > 0 ? `<path d="M-50 -30l6 -14l6 14l14 6l-14 6l-6 14l-6 -14l-14 -6z" fill="#fff8d0" opacity="${g * (0.6 + 0.4 * Math.sin(t * 5))}"/>` : ""}</g>
      ${etiquette(170, 640, "terre", entre(lb, 2.4, 0.4) * a, { couleur: "#fff", fond: "#6a4a30" })}
      ${etiquette(530, 640, "autres métaux", entre(lb, 3.4, 0.4) * a, { couleur: "#fff", fond: "#5a5a64" })}
      ${etiquette(360, 290, "de l'or, caché", g * a, { couleur: "#5a3a00", fond: OR_C })}`;
  }
  // 2. Le feu ne détruit pas l'or
  if (lf > 0 && ls < 0.3) h += etiquette(360, 300, "Le feu ne détruit pas l'or", entre(lf, 7.0, 0.5) * (1 - entre(ls, -0.2, 0.4)), { couleur: "#5a3a00", fond: OR_C });
  // 3. Ce qui est retiré / ce qui reste
  if (ls > 0 && lv < 0.3) {
    const a = entre(ls, 6.2, 0.5) * (1 - entre(lv, -0.2, 0.4));
    h += `${etiquette(150, 690, "retiré : ce qui n'est pas de l'or", a, { taille: 18, couleur: "#fff", fond: "#4a3424", vers: [-30, 150] })}
      ${etiquette(330, 560, "reste : l'or", entre(ls, 8.4, 0.5) * (1 - entre(lv, -0.2, 0.4)), { couleur: "#5a3a00", fond: OR_C, vers: [0, 150] })}`;
  }
  // 4. La juste mesure
  if (lv > 0) {
    const a = entre(lv, 3.6, 0.5);
    const pos = lv < 3.9 ? 0.5 : lv < 6.9 ? mix(0.5, 0.1, entre(lv, 3.9, 0.5)) : lv < 9.35 ? mix(0.1, 0.9, entre(lv, 6.9, 0.6)) : mix(0.9, 0.5, entre(lv, 9.35, 0.7));
    const juste = lv > 9.6 ? entre(lv, 9.6, 0.5) : 0;
    h += `<g opacity="${a}" transform="translate(80 250)"><rect x="-20" y="-50" width="600" height="130" rx="22" fill="#0b1614" opacity=".8"/>
      <text x="280" y="-18" text-anchor="middle" ${SANS} font-weight="700" font-size="16" letter-spacing="3" fill="#f3e2c8">LE TEMPS DANS LE FEU</text>
      <rect x="0" y="6" width="180" height="22" rx="11" fill="#6a7a8a"/><rect x="190" y="6" width="180" height="22" rx="11" fill="${teinte("#8a7a3a", "#f2c84a", juste)}"/><rect x="380" y="6" width="180" height="22" rx="11" fill="#a3243a"/>
      <text x="90" y="56" text-anchor="middle" ${SANS} font-weight="600" font-size="16" fill="#cfd8e0">trop peu : impur</text>
      <text x="280" y="56" text-anchor="middle" ${SANS} font-weight="700" font-size="16" fill="${OR_C}">juste ce qu'il faut</text>
      <text x="470" y="56" text-anchor="middle" ${SANS} font-weight="600" font-size="16" fill="#f0b0b0">trop longtemps : abîmé</text>
      <g transform="translate(${560 * pos} 17)"><path d="M0 -24l-10 -14h20z" fill="#fff"/><circle r="9" fill="#fff"/></g></g>`;
  }
  if (lm > 0) h += etiquette(360, 470, "« pour un peu de temps »", entre(lm, 0.2, 0.5), { taille: 24, couleur: "#5a3a00", fond: OR_C });
  return h;
};

// ---------------------------------------------------------------- 12-13. Le reflet dans l'or
SCENES.reflet = (ctx) => {
  const t = ctx.t, lr = t - ctx.fxDebut("reflet"), lF = t - ctx.fxDebut("fils");
  const penche = entre(lr, 2.4, 1.4), net = entre(lr, 4.6, 1.6), fils = entre(lF, 2.0, 1.6);
  const ride = (1 - net) * 10;
  const visage = (qui, extra = {}) => place({ qui, bouche: "sourire", yeux: "ouverts", ...extra }, 360, 560 + 335 * 3.0, 3.0, 1);
  return `<rect x="-160" y="-100" width="1040" height="1180" fill="#1a0c06"/>
    ${halo("re-h", 360, 560, 520, "#ff9a2a", 0.5)}
    <ellipse cx="360" cy="560" rx="360" ry="330" fill="#5a3a2a"/><ellipse cx="360" cy="560" rx="330" ry="300" fill="#3a2418"/>
    <defs><radialGradient id="re-or" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fff4c0"/><stop offset=".45" stop-color="#f2c24a"/><stop offset="1" stop-color="#b07a1a"/></radialGradient>
      <clipPath id="re-c"><ellipse cx="360" cy="560" rx="310" ry="280"/></clipPath>
      <filter id="re-f"><feGaussianBlur stdDeviation="${(6 * (1 - net)).toFixed(2)}"/></filter></defs>
    <ellipse cx="360" cy="560" rx="310" ry="280" fill="url(#re-or)"/>
    <g clip-path="url(#re-c)">
      <g opacity="${(penche * 0.55 * (1 - fils)).toFixed(3)}" filter="url(#re-f)" transform="translate(${Math.sin(t * 3) * ride} 0)">${visage("orfevre", { yeux: yeuxDe(ctx, 1) })}</g>
      ${fils > 0 ? `<g opacity="${(fils * 0.6).toFixed(3)}">${visage("jesus", { yeux: yeuxDe(ctx, 4) })}</g>` : ""}
      <ellipse cx="360" cy="560" rx="310" ry="280" fill="#f2c24a" opacity=".28"/>
      ${[0, 1, 2].map((k) => { const r = ((t * 60 + k * 100) % 300); return `<ellipse cx="360" cy="560" rx="${r}" ry="${r * 0.9}" fill="none" stroke="#fff6c8" stroke-width="3" opacity="${((1 - r / 300) * 0.5 * (1 - net)).toFixed(2)}"/>`; }).join("")}
      <path d="M150 420q80 -60 180 -40" stroke="#fffbe8" stroke-width="16" fill="none" opacity=".5" stroke-linecap="round"/>
    </g>
    ${fils > 0 ? rayons(360, 560, t, "#fff3c4", 14, 0.12 * fils, 900) : ""}
    ${poussiere(t, 30, "#ffd27a", [0, 100, 720, 900], 20, 9)}`;
};
HUD.reflet = (ctx) => {
  const lr = ctx.t - ctx.fxDebut("reflet");
  return `${vignette("re", 0.55)}${etiquette(360, 900, "Alors l'or est pur", entre(lr, 6.4, 0.5), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 14. À retenir (l'atelier au petit matin)
SCENES.retenir = (ctx) => {
  const t = ctx.t;
  return `${atelierFond("rt", t, { chaleur: 0.3, matin: 0.6 })}
    ${place({ qui: "orfevre", objet: "coupe", brasAvant: 70, bouche: "sourire", yeux: yeuxDe(ctx, 1), tete: 4 }, 600, 980, 0.92, -1)}`;
};
HUD.retenir = () => vignette("rt", 0.45);

// ---------------------------------------------------------------- 15-16. L'aube : la boutique rouvre
SCENES.aube = (ctx) => {
  const t = ctx.t, lo = t - ctx.fxDebut("ouvre");
  const ouvre = entre(lo, 6.0, 1.0), freres = entre(lo, 6.6, 1.2);
  const soleil = clamp((t - ctx.ligneDebut(15)) / 14);
  return `${ciel("au", [[0, teinte("#3a4a7a", "#7ab0dc", soleil)], [0.55, teinte("#e8a07a", "#f6d6a8", soleil)], [1, "#fff0c8"]])}
    ${astre("au-s", 600, 380 - soleil * 120, 50, "#fff4d0", "#ffd27a", 0.7)}${rayons(600, 380 - soleil * 120, t, "#fff3c4", 14, 0.1)}
    ${collines(420, 20, "#d0a880", 3)}
    <g transform="translate(110 380)" opacity=".8"><rect x="-120" y="0" width="240" height="18" fill="#efe0c4"/>${[-100, -50, 0, 50, 100].map((x) => colonne(x, 0, 150, 18, "#f2e6cc", "#d8c6a2")).join("")}<path d="M-134 -150L0 -200L134 -150z" fill="#efe0c4"/></g>
    ${echoppe(t, { ouvert: ouvre, mur: "#f0dcb4", ombre: "#dcc49c" })}
    ${halo("au-b", 400, 640, 300, "#ffe0a0", 0.3 * ouvre)}
    ${dallage(820, 1080, "#e2cca4", "#c4ac84")}
    ${eclairage("au-e", LUMIERES.aube, 1)}
    ${eclaire("au-e", place({ qui: "orfevre", brasAvant: ouvre > 0 && ouvre < 1 ? 100 : lo > 7 ? 120 + Math.sin(t * 6) * 12 : 20, brasArriere: 10, bouche: boucheDe(ctx, "deb", "sourire"), yeux: yeuxDe(ctx, 1), tete: -4 }, 150, 960, 0.86, 1) +
      (freres > 0 ? `<g opacity="${freres}">${place({ qui: "frere", pas: freres < 1 ? t * 3.4 : undefined, brasAvant: freres >= 1 ? 120 : 16, bouche: "sourire", yeux: yeuxDe(ctx, 4) }, mix(780, 600, freres), 980, 0.9, -1)}
        ${place({ qui: "soeur", pas: freres < 1 ? t * 3.4 + 1 : undefined, brasAvant: 30, bouche: "sourire", yeux: yeuxDe(ctx, 5) }, mix(860, 690, freres), 1000, 0.9, -1)}
        ${place({ qui: "enfant", pas: freres < 1 ? t * 4 : undefined, brasAvant: freres >= 1 ? 140 : 20, bouche: "sourire", yeux: yeuxDe(ctx, 6) }, mix(720, 520, freres), 1010, 0.6, -1)}</g>` : ""))}
    ${oiseaux(t, 3, 200, "#5a4a3a", 30, 0.8)}`;
};
HUD.aube = () => vignette("au", 0.35);

// ---------------------------------------------------------------- 17. Pour nous aujourd'hui
SCENES.aujourdhui = (ctx) => {
  const t = ctx.t, l = L39(ctx, 17);
  const present = entre(l, 8.1, 1.4);
  return `${murEnduit(-160, -100, 1040, 900, teinte("#5a4a5e", "#c9a880", present * 0.6), teinte("#4a3e52", "#ad8e68", present * 0.6), 77)}
    <rect x="460" y="180" width="190" height="240" rx="6" fill="${teinte("#141c3a", "#f6d6a0", present)}"/><path d="M555 180v240M460 300h190" stroke="#4a3424" stroke-width="9"/>
    ${present > 0 ? `${halo("aj-p", 555, 300, 420, "#ffe6b0", 0.6 * present)}${rayons(555, 300, t, "#fff3c4", 10, 0.12 * present, 1100)}` : ""}
    ${dallage(800, 1080, "#7a6a5a", "#5e5044")}
    ${lampeHuile("aj-l", 120, 760, t, 0.8, 0.8)}<rect x="60" y="760" width="140" height="12" fill="#5a3d25"/><rect x="120" y="772" width="16" height="200" fill="#4a3220"/>
    <g transform="translate(400 ${990 - 96 * 0.95}) scale(0.95)"><rect x="-90" y="0" width="180" height="18" rx="5" fill="#6b4a30"/><rect x="-80" y="18" width="14" height="80" fill="#4a3220"/><rect x="66" y="18" width="14" height="80" fill="#4a3220"/></g>
    ${eclairage("aj-e", [mix(0.8, 1.05, present), mix(0.78, 0.95, present), mix(0.95, 0.85, present)], 1)}
    ${eclaire("aj-e", place({ qui: "soeur", assis: true, brasAvant: present > 0.5 ? 40 : 60, bouche: present > 0.5 ? "sourire" : "triste", sourcils: present > 0.5 ? undefined : "triste", yeux: yeuxDe(ctx, 2), regard: present > 0.5 ? "haut" : "bas", tete: present > 0.5 ? -6 : 10 }, 400, 990, 0.95, 1))}`;
};
HUD.aujourdhui = (ctx) => {
  const l = L39(ctx, 17);
  const disp = 1 - entre(l, 6.0, 0.8);
  const mots = [["une maladie", 2.45, 170, 430], ["un deuil", 3.27, 560, 520], ["une injustice", 4.05, 230, 600]];
  return `${vignette("aj", 0.45)}
    ${mots.map(([m, d, x, y]) => etiquette(x, y, m, entre(l, d, 0.4) * disp, { couleur: "#fff", fond: "#5a3a3a" })).join("")}
    ${etiquette(360, 320, "Il sait combien de temps", entre(l, 10.0, 0.5), { couleur: "#5a3a00", fond: OR_C })}`;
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
