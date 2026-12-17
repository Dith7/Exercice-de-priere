// Jour 45 — « Viens » (Apocalypse 17 – 22) : le dernier jour, raconté par l'apôtre Jean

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

// ---------------------------------------------------------------- 1. Ouverture : la dernière page
SCENES.ouverture = (ctx) => {
  const t = ctx.t, l = LG(ctx, 0);
  const lignes = ["Je suis la racine et la postérité", "de David, l'étoile brillante du matin.", "L'Esprit et l'épouse disent : Viens.", "…", "Oui, je viens bientôt.", "Amen ! Viens, Seigneur Jésus !", "Que la grâce du Seigneur Jésus", "soit avec tous !"];
  const amen = entre(l, 6.1, 0.8);
  return `<rect x="-160" y="-100" width="1040" height="1180" fill="#0b1f1d"/>
    ${halo("ou-h", 360, 620, 420, "#f6d77a", 0.25 + 0.2 * amen)}
    ${poussiere(t, 30, "#f6d77a", [0, 300, 720, 700], 6, 2)}
    <text x="360" y="250" text-anchor="middle" ${SANS} font-weight="700" font-size="22" letter-spacing="8" fill="${OR}" opacity="${entre(l, 0.1, 0.6)}">JOUR 45</text>
    <text x="360" y="320" text-anchor="middle" ${SERIF} font-size="54" fill="#fbf6ea" opacity="${entre(l, 2.0, 0.6)}">Le dernier jour</text>
    <g transform="translate(360 ${640 - amen * 10})">
      <rect x="-230" y="-250" width="460" height="470" fill="#efe0bb"/><rect x="-230" y="-250" width="460" height="470" fill="none" stroke="#c4ab7c" stroke-width="3"/>
      <rect x="-250" y="-268" width="500" height="26" rx="13" fill="#a8874f"/><rect x="-250" y="212" width="500" height="26" rx="13" fill="#a8874f"/>
      <text x="0" y="-200" text-anchor="middle" ${SANS} font-weight="700" font-size="15" letter-spacing="3" fill="#8b6f47">APOCALYPSE 22</text>
      ${lignes.map((s, i) => `<text x="0" y="${-150 + i * 40}" text-anchor="middle" ${SERIF} font-size="24" fill="#5a4630" opacity="${(0.85 - amen * 0.45).toFixed(2)}">${s}</text>`).join("")}
      <text x="0" y="${-150 + 8 * 40 + 14}" text-anchor="middle" ${SERIF} font-size="${40 + amen * 6}" fill="#b8862a" opacity="${Math.max(0.25, amen)}">Amen.</text>
    </g>
    ${etiquette(220, 950, "45 jours", entre(l, 3.9, 0.35), { couleur: "#5a3a00", fond: OR_C })}
    ${etiquette(500, 950, "27 livres", entre(l, 4.9, 0.35), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 2. Jean, sa lampe, à Éphèse
SCENES.lampe = (ctx) => {
  const t = ctx.t, l = LG(ctx, 1);
  const leve = entre(l, 9.6, 0.8);
  return `${murEnduit(-160, -100, 1040, 900, "#8e7254", "#7a5e42", 61)}
    <path d="M-160 -100H880v70H-160z" fill="#4a3220"/>
    <rect x="70" y="220" width="150" height="180" rx="6" fill="#1a2048"/><path d="M145 220v180M70 310h150" stroke="#4a3220" stroke-width="8"/>
    <circle cx="110" cy="262" r="3" fill="#fff"/><circle cx="190" cy="350" r="2" fill="#fff"/>
    ${dallage(800, 1080, "#7a6044", "#5e4832")}
    ${banc(300, 1000, 0.95)}
    ${place({ qui: "jeanVieux", assis: true, objet: "rouleau", brasAvant: 40 + leve * 20, brasArriere: 10, bouche: boucheDe(ctx, "jean", "sourire"), yeux: yeuxDe(ctx, 3), regard: l < 9.6 ? "bas" : undefined, tete: 4 - leve * 6 }, 250, 1000, 1.02, 1)}
    ${table(560, 822, 0.9)}
    <g transform="translate(480 818)"><rect x="-6" y="-8" width="90" height="10" fill="#efe0bb"/><rect x="-10" y="-12" width="8" height="18" rx="4" fill="#a8874f"/><rect x="82" y="-12" width="8" height="18" rx="4" fill="#a8874f"/></g>
    ${lampeHuile("la-l", 620, 818, t, 1.3, 0.8 + leve * 0.5)}
    ${vignette("la", 0.5)}`;
};
HUD.lampe = (ctx) => {
  const l = LG(ctx, 1);
  return `${etiquette(360, 380, "Éphèse, vers l'an 96", fen(l, 0.3, 4.4), { couleur: "#fff", fond: "#3a3020", taille: 20 })}
    ${parole(470, 450, "un seul mot", entre(l, 10.9, 0.4), 26)}`;
};

// ---------------------------------------------------------------- 3. Titre : « Viens. »
SCENES.titre = (ctx) => {
  const t = ctx.t, l = LG(ctx, 2);
  const r = entre(l, 0.1, 1.6);
  return `${ciel("ti", [[0, "#0b2a27"], [0.6, "#16423c"], [1, "#2a5a4c"]])}
    ${halo("ti-h", 360, 520, 420, "#f6d77a", 0.35 + r * 0.3)}${rayons(360, 520, t, "#fff2b0", 14, 0.08 + r * 0.06, 900)}
    <defs><clipPath id="ti-c"><rect x="100" y="380" width="${(520 * r).toFixed(1)}" height="200"/></clipPath></defs>
    <text x="360" y="540" text-anchor="middle" ${SERIF} font-size="170" fill="${OR_C}" clip-path="url(#ti-c)">Viens.</text>
    <text x="360" y="640" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="5" fill="#fbf6ea" opacity="${entre(l, 1.2, 0.6)}">APOCALYPSE 17 – 22</text>`;
};

// ---------------------------------------------------------------- 4. Au bord du Jourdain
SCENES.jourdain = (ctx) => {
  const t = ctx.t, l = LG(ctx, 3), l2 = LG(ctx, 4);
  const tourne = l > 5.6;
  const marche = clamp(l / 5.6);
  const jx = mix(300, 520, marche), dx = mix(40, 220, clamp((l - 0.3) / 5.6));
  return `${ciel("jo", [[0, "#9cc8e6"], [0.6, "#d8ecf4"], [1, "#f4ead2"]])}
    ${astre("jo-s", 560, 220, 44, "#fffbe8", "#ffe8a0", 0.5)}
    ${collines(560, 30, "#b8a578", 3)}${collines(620, 20, "#a89668", 6)}
    <path d="M-160 650q300 -20 520 10t520 -10v110q-260 20 -520 0t-520 0z" fill="#5a9ab8"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${-100 + ((i * 190 + t * 30) % 1000)} ${690 + (i % 2) * 30}h60" stroke="#d8eef8" stroke-width="4" opacity=".6" stroke-linecap="round"/>`).join("")}
    <rect x="-160" y="740" width="1040" height="340" fill="#d8c08a"/>
    ${[40, 90, 640, 690].map((x, i) => `<path d="M${x} 760q${4 + i} -80 ${-6 + i * 3} -140M${x + 12} 760q-2 -70 10 -110" stroke="#6a8a3a" stroke-width="5" fill="none"/>`).join("")}
    ${place({ qui: "disciple", baton: 1, objet: "baton", brasAvant: 20, pas: l < 5.9 ? t * 3 : undefined, bouche: "sourire", yeux: yeuxDe(ctx, 1), regard: tourne ? undefined : undefined }, dx - 10, 960, 0.74, 1)}
    ${place({ qui: "jeanJeune", brasAvant: tourne ? 40 : 15, pas: l < 5.9 ? t * 3 + 1 : undefined, bouche: "sourire", yeux: yeuxDe(ctx, 2) }, dx + 110, 975, 0.78, 1)}
    ${place({ qui: "jesus", brasAvant: l2 > 0 ? 95 : 15, brasArriere: l2 > 0 ? 20 : 10, pas: tourne ? undefined : t * 3, bouche: boucheDe(ctx, "jesus", "sourire"), yeux: yeuxDe(ctx, 5) }, jx, 960, 0.82, tourne ? -1 : 1)}
    ${herbes(1000, 22, t, "#7a8a4a", null, 2)}`;
};
HUD.jourdain = (ctx) => {
  const l = LG(ctx, 3), l2 = LG(ctx, 4);
  return `${etiquette(170, 420, "André et Jean", fen(l, 2.6, 5.4), { taille: 20 })}
    ${parole(500, 420, "« Venez, et voyez »", entre(l2, 0.25, 0.35))}`;
};

// ---------------------------------------------------------------- 5. La tempête : Pierre
SCENES.lac = (ctx) => {
  const t = ctx.t, l = LG(ctx, 5), l2 = LG(ctx, 6);
  const sort = entre(l2, 0.4, 1.4);
  const roul = Math.sin(t * 2.2) * 5, hb = Math.sin(t * 1.8) * 10;
  const px = mix(180, 380, sort), py = mix(790 + hb, 860, sort);
  return `${ciel("la", [[0, "#141b26"], [0.5, "#2c3846"], [1, "#4a5662"]])}
    ${nuages(t * 4, [[80, 170, 1.1, 2, 0.95], [520, 120, 1.2, 5, 0.95], [320, 300, 0.9, 7, 0.85]], "#3e4856", "#262e38")}
    <path d="M600 160l-40 110l34 -6l-48 120" stroke="#fff6c8" stroke-width="5" fill="none" opacity="${(0.3 + 0.35 * Math.max(0, Math.sin(t * 5))).toFixed(2)}"/>
    ${halo("la-j", 560, 640, 260, "#fff3c4", 0.45)}
    ${vagues(t, 700, "#2c4c60", 40, 0, true)}
    <g transform="translate(150 ${790 + hb}) rotate(${roul})">
      <rect x="-6" y="-330" width="12" height="320" fill="#4a3019"/>
      <path d="M0 -320q-110 40 -100 170q50 -16 100 -10z" fill="#d8cbb0" opacity=".95"/>
      ${place({ qui: "frere", brasAvant: 70, brasArriere: 110, bouche: "o", yeux: "ouverts", sourcils: "triste", tete: 8 }, -110, -14, 0.55, 1)}
      ${place({ qui: "disciple", brasAvant: 40, bouche: "o", yeux: "ouverts", sourcils: "triste" }, -40, -14, 0.55, 1)}
      <path d="M-210 -20q210 40 420 0l-30 66q-180 22 -360 0z" fill="#6b4426"/><path d="M-204 -10q204 34 408 0" stroke="#3f2715" stroke-width="6" fill="none"/>
    </g>
    ${place({ qui: "pierre", brasAvant: sort > 0 ? 70 : 100, brasArriere: sort > 0 ? 60 : 20, pas: sort > 0 && sort < 1 ? t * 3 : undefined, bouche: l2 > 0 ? "o" : boucheDe(ctx, "jean", "o"), yeux: "ouverts", regard: undefined }, px, py, 0.6, 1)}
    ${place({ qui: "jesus", brasAvant: l2 > 0 ? 90 : 40, brasArriere: 20, bouche: boucheDe(ctx, "jesus", "sourire"), yeux: yeuxDe(ctx, 7), sansOmbre: true }, 560, 870, 0.74, -1)}
    ${vagues(t, 880, "#1f3c50", 34, 2, true)}${vagues(t, 980, "#16303f", 40, 4, false)}
    ${Array.from({ length: 50 }, (_, i) => { const x = ((hasard(i) * 1100 + t * 420) % 1100) - 200, y = ((hasard(i + 50) * 1100 + t * 900) % 1100) - 50; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l-9 26" stroke="#c8d6e0" stroke-width="2" opacity=".4"/>`; }).join("")}`;
};
HUD.lac = (ctx) => {
  const l = LG(ctx, 5), l2 = LG(ctx, 6);
  return `${etiquette(200, 400, "Pierre", fen(l, 1.5, 5.6), { taille: 20 })}
    ${parole(520, 400, "« Viens ! »", entre(l2, 0.25, 0.3), 28)}`;
};

// ---------------------------------------------------------------- 6. Jéricho : Zachée
SCENES.jericho = (ctx) => {
  const t = ctx.t, l = LG(ctx, 7), l2 = LG(ctx, 8);
  const arrive = clamp(l / 5), debout = l2 > 2.3;
  const jx = mix(760, 470, arrive);
  return `${ciel("je", [[0, "#8cc0e0"], [0.6, "#e6eef0"], [1, "#f6e6c4"]])}
    ${astre("je-s", 600, 180, 40, "#fffbe8", "#ffe8a0", 0.5)}
    ${maison(560, 760, 240, 200, { mur: "#e2cba0", ombreMur: "#c4ac80", toitPlat: true, fenetres: 2 })}
    ${maison(-20, 760, 200, 180, { mur: "#d8c094", ombreMur: "#bca478", toitPlat: true, fenetres: 1 })}
    ${palmier(660, 760, t)}
    ${dallage(760, 1080, "#d8bf92", "#bfa478")}
    ${sycomore(220, t)}
    ${place({ qui: "simon", assis: !debout, brasAvant: debout ? 140 : 30, brasArriere: debout ? 120 : 10, bouche: debout ? "sourire" : "o", yeux: yeuxDe(ctx, 4), regard: debout ? undefined : "bas" }, debout ? 290 : 255, debout ? 640 : 682, 0.42, 1)}
    ${[["villageois", 90, 1000], ["voisine", 160, 1010], ["voisin", 650, 1000]].map(([q, x, y], i) => place({ qui: q, brasAvant: 20, bouche: l2 > 0.3 && l2 < 2.3 ? "o" : "grave", sourcils: l2 > 0 ? undefined : "triste", yeux: yeuxDe(ctx, i + 2), regard: l2 > 0 ? "haut" : undefined, tete: i === 2 ? -4 : 4 }, x, y, 0.74, i === 2 ? -1 : 1)).join("")}
    ${place({ qui: "jesus", brasAvant: l2 > 0 ? 145 : 15, brasArriere: 10, pas: arrive < 1 ? t * 3 : undefined, bouche: boucheDe(ctx, "jesus", "sourire"), yeux: yeuxDe(ctx, 6), regard: l2 > 0 ? "haut" : undefined, tete: l2 > 0 ? -8 : 0 }, jx, 990, 0.8, -1)}`;
};
HUD.jericho = (ctx) => {
  const l = LG(ctx, 7), l2 = LG(ctx, 8);
  return `${etiquette(500, 330, "Zachée, le collecteur d'impôts", fen(l, 1.4, 5.8), { taille: 20 })}
    ${etiquette(520, 400, "méprisé de tous", fen(l, 2.6, 5.8), { couleur: "#fff", fond: "#7a3a2a", taille: 20 })}
    ${parole(470, 330, "« Zachée, hâte-toi de descendre »", fen(l2, 0.3, 2.2), 21)}
    ${parole(470, 330, "« … dans ta maison »", entre(l2, 2.4, 0.3), 23)}`;
};
function palmier(x, y, t) {
  const b = Math.sin(t * 1.4) * 4;
  return `<path d="M${x} ${y}q-10 -140 10 -280" stroke="#8a6a44" stroke-width="16" fill="none"/>
    ${[-150, -110, -60, -20, 30, 80].map((a, i) => `<path d="M${x + 10} ${y - 280}q${Math.cos((a * Math.PI) / 180) * 70} ${Math.sin((a * Math.PI) / 180) * 70 - 20 + b} ${Math.cos((a * Math.PI) / 180) * 120} ${Math.sin((a * Math.PI) / 180) * 120 + 40 + b}" stroke="${i % 2 ? "#4f7a3a" : "#5e8a44"}" stroke-width="14" fill="none" stroke-linecap="round"/>`).join("")}`;
}

// ---------------------------------------------------------------- 7. Les foules fatiguées
SCENES.foule = (ctx) => {
  const t = ctx.t, l2 = LG(ctx, 10);
  const vient = entre(l2, 0, 0.6), repos = l2 > 3.1;
  const gens = [["veuve", 70, 1000, 1], ["villageois", 170, 975, 1], ["aieule", 260, 1010, 1], ["villageoise", 470, 1010, -1], ["frere", 560, 975, -1], ["vieillard", 655, 1000, -1]];
  return `${ciel("fo", [[0, "#e8b884"], [0.6, "#f4d8a8"], [1, "#f8ead0"]])}
    ${astre("fo-s", 360, 480, 56, "#fff1c8", "#ffc87a", 0.5 + vient * 0.3)}
    ${collines(560, 26, "#c8a070", 4)}${collines(640, 22, "#b08a5e", 8)}
    <rect x="-160" y="700" width="1040" height="380" fill="#d6b480"/>
    <path d="M300 700q-40 150 -180 380h480q-140 -230 -180 -380z" fill="#e2c492" opacity=".7"/>
    ${poussiere(t, 24, "#fff2c8", [0, 600, 720, 400], 6, 4)}
    ${vient > 0 ? `<g opacity="${vient}">${halo("fo-j", 360, 700, 180, "#fff3c4", 0.4)}${place({ qui: "jesus", brasAvant: 120, brasArriere: 110, bouche: boucheDe(ctx, "jesus", "sourire"), yeux: yeuxDe(ctx, 6) }, 360, 900, 0.74, 1)}</g>` : ""}
    ${repos ? gens.map(([, x, y]) => `<g transform="translate(${x + 38} ${y - 6})"><path d="M-22 0q-6 -36 22 -40q28 4 22 40z" fill="#7a6a4a"/></g>`).join("") : ""}
    ${gens.map(([q, x, y, d], i) => place({ qui: q, objet: repos ? undefined : i % 2 ? "sac" : "baluchon", brasAvant: repos ? 30 : 4, brasArriere: 4, bouche: repos ? "sourire" : "grave", sourcils: repos ? undefined : "triste", yeux: yeuxDe(ctx, i + 1), regard: repos ? undefined : "bas", tete: repos ? (d > 0 ? -2 : 2) : 14 }, x, y, 0.72, d)).join("")}`;
};
HUD.foule = (ctx) => {
  const l = LG(ctx, 9), l2 = LG(ctx, 10);
  return `${etiquette(360, 290, "épuisées", fen(l, 1.6, 5.9), { couleur: "#fff", fond: "#6a5a4a" })}
    ${etiquette(360, 350, "sans berger", fen(l, 2.8, 5.9), { couleur: "#fff", fond: "#6a5a4a", taille: 20 })}
    ${parole(360, 300, "« Venez à moi »", fen(l2, 0.3, 3.0))}
    ${parole(360, 300, "« … du repos »", entre(l2, 3.2, 0.3), 26)}`;
};

// ---------------------------------------------------------------- 8. Le tombeau de Lazare
SCENES.tombeau = (ctx) => {
  const t = ctx.t, l2 = LG(ctx, 12);
  const sort = entre(l2, 0.9, 1.8), lum = entre(l2, 0.6, 0.6);
  return `${ciel("to", [[0, "#a8a8b0"], [0.6, "#d8d0c4"], [1, "#e8dcc4"]])}
    ${collines(600, 26, "#a89a80", 2)}
    <path d="M330 1000q-10 -340 140 -460q170 -60 330 80v380z" fill="#9a8a72"/><path d="M380 1000q10 -260 120 -360q110 -40 220 40v320z" fill="#8a7a62"/>
    <path d="M430 900v-170a70 80 0 0 1 140 0v170z" fill="#1a1612"/>
    ${halo("to-l", 500, 820, 140, "#fff6d8", lum * 0.6)}
    <ellipse cx="${640}" cy="850" rx="70" ry="80" fill="#7a6a54"/><ellipse cx="628" cy="840" rx="44" ry="52" fill="#8a7a62"/>
    ${dallage(900, 1080, "#b8a888", "#a09070")}
    ${sort > 0 ? `<g opacity="${sort.toFixed(2)}">${lazare(mix(500, 520, sort), mix(900, 960, sort), mix(0.5, 0.62, sort), -1)}</g>` : ""}
    ${place({ qui: "soeur", brasAvant: sort > 0.4 ? 100 : 20, brasArriere: sort > 0.4 ? 80 : 30, bouche: sort > 0.4 ? "o" : "triste", sourcils: "triste", yeux: yeuxDe(ctx, 2), larmes: sort < 0.4, larmesT: t, tete: sort > 0.4 ? 0 : 10, regard: sort > 0.4 ? undefined : "bas" }, 80, 1000, 0.74, 1)}
    ${place({ qui: "marie", brasAvant: sort > 0.4 ? 60 : 10, bouche: sort > 0.4 ? "o" : "triste", sourcils: "triste", yeux: yeuxDe(ctx, 3), larmes: sort < 0.4, larmesT: t + 1, tete: sort > 0.4 ? 0 : 12, regard: sort > 0.4 ? undefined : "bas" }, 160, 1015, 0.7, 1)}
    ${place({ qui: "jesus", brasAvant: l2 > 0 ? 100 : 20, brasArriere: 10, bouche: boucheDe(ctx, "jesus", "grave"), sourcils: l2 > 0 ? undefined : "triste", larmes: l2 < 0, larmesT: t, yeux: yeuxDe(ctx, 6) }, 300, 1000, 0.8, 1)}`;
};
HUD.tombeau = (ctx) => {
  const l = LG(ctx, 11), l2 = LG(ctx, 12);
  return `${etiquette(360, 360, "Béthanie : quatre jours dans le tombeau", fen(l, 0.4, 3.4), { couleur: "#fff", fond: "#4a4440", taille: 19 })}
    ${parole(360, 360, "« Lazare, sors ! »", entre(l2, 0.2, 0.3), 28)}`;
};

// ---------------------------------------------------------------- 9. Le feu de braises
SCENES.braises = (ctx) => {
  const t = ctx.t, l = LG(ctx, 13), l2 = LG(ctx, 14);
  const ose = entre(l2, 1.0, 1.0);
  return `${ciel("br", [[0, "#7a9ac0"], [0.5, "#e8b49a"], [1, "#f6d8b0"]])}
    ${astre("br-s", 560, 430, 46, "#fff1c8", "#ffc87a", 0.6)}
    ${collines(470, 20, "#6a7a8a", 5)}
    ${mer("br-m", 480, t, "#8aa8c0", "#6a8aa8", "#fff0d8")}
    ${bateau(560, 520, 0.5, t, "#d8cbb0", "#5a3a20", 2)}
    <path d="M-160 700q400 -40 1040 0v380H-160z" fill="#d8c09a"/>
    ${feu("br-f", 300, 880, t, 1, 1)}
    <g transform="translate(300 868)">${[-18, 16].map((dx) => `<path d="M${dx - 18} 0q18 -10 36 0q-18 10 -36 0z" fill="#9aa0a8"/><path d="M${dx + 18} 0l8 -6v12z" fill="#9aa0a8"/>`).join("")}</g>
    <g transform="translate(400 880)"><ellipse cx="0" cy="0" rx="30" ry="12" fill="#c9883e"/><path d="M-16 -4q16 -6 32 0" stroke="#e0a65a" stroke-width="3" fill="none"/></g>
    ${place({ qui: "jesus", brasAvant: l2 > 0 ? 75 : 25, brasArriere: 10, bouche: boucheDe(ctx, "jesus", "sourire"), yeux: yeuxDe(ctx, 6), tete: 2 }, 170, 960, 0.8, 1)}
    ${place({ qui: "pierre", brasAvant: 6 + ose * 20, brasArriere: 6, pas: ose > 0 && ose < 1 ? t * 3 : undefined, bouche: ose > 0.5 ? "sourire" : "grave", sourcils: ose > 0.5 ? undefined : "triste", yeux: yeuxDe(ctx, 4), regard: ose > 0.5 ? undefined : "bas", tete: 12 - ose * 12 }, mix(620, 540, ose), 975, 0.8, -1)}
    ${Array.from({ length: 4 }, (_, i) => `<circle cx="${614 + i * 7 - ose * 80}" cy="${880 + ((t * 60 + i * 30) % 90)}" r="3" fill="#9ac8e8" opacity=".7"/>`).join("")}`;
};
HUD.braises = (ctx) => {
  const l = LG(ctx, 13), l2 = LG(ctx, 14);
  return `${etiquette(360, 360, "souvenez-vous : jour 16", fen(l, 0.4, 3.0), { taille: 20 })}
    ${etiquette(520, 420, "trois reniements", fen(l, 3.0, 5.6), { couleur: "#fff", fond: "#5a3a3a", taille: 20 })}
    ${parole(300, 400, "« Venez, mangez »", entre(l2, 0.25, 0.3))}`;
};

// ---------------------------------------------------------------- 10. Ceux qui sont venus, et ceux qu'ils ont appelés
SCENES.rappel = (ctx) => {
  const t = ctx.t, l = LG(ctx, 15);
  const carte = entre(l, 4.9, 0.8);
  const m = [
    [210, 300, 5.6, (cx, cy) => `${ciel("rp1", [[0, "#ffe9a8"], [1, "#d8b07a"]])}${rayons(cx + 60, cy - 120, t, "#ffffff", 10, 0.3, 300)}
      <rect x="${cx - 130}" y="${cy + 50}" width="260" height="90" fill="#c8a06a"/>
      ${place({ qui: "paul", brasAvant: 150, brasArriere: 120, bouche: "o", yeux: "fermes", regard: "haut" }, cx - 10, cy + 110, 0.46, 1)}`],
    [510, 420, 8.9, (cx, cy) => `<rect x="${cx - 130}" y="${cy - 130}" width="260" height="260" fill="#3a3030"/>
      ${[-80, -40, 0, 40, 80].map((dx) => `<rect x="${cx + dx - 4}" y="${cy - 130}" width="8" height="200" fill="#1a1414"/>`).join("")}
      ${halo("rp2", cx, cy, 120, "#ffc35a", 0.5)}
      ${place({ qui: "soldat", objet: "lampe", brasAvant: 70, bouche: "o", yeux: yeuxDe(ctx, 2) }, cx, cy + 120, 0.46, 1)}`],
    [210, 610, 11.3, (cx, cy) => `${ciel("rp3", [[0, "#9cc8e6"], [1, "#e8d8b8"]])}<rect x="${cx - 130}" y="${cy + 40}" width="260" height="100" fill="#c8b07a"/>
      ${place({ qui: "onesime", objet: "baluchon", brasAvant: 20, pas: t * 3, bouche: "sourire", yeux: yeuxDe(ctx, 3) }, cx, cy + 116, 0.44, 1)}`],
    [510, 730, 14.5, (cx, cy) => `<rect x="${cx - 130}" y="${cy - 130}" width="260" height="260" fill="#c4aa80"/>
      <g transform="translate(${cx + 40} ${cy + 120}) scale(.42)">${maisonPorte(0, 0, { porte: 1, mur: "#e6d3ae" })}</g>
      ${place({ qui: "gaius", brasAvant: 100, brasArriere: 90, bouche: "sourire", yeux: yeuxDe(ctx, 5) }, cx - 50, cy + 120, 0.44, 1)}`],
  ];
  const noms = [["Paul, sur le chemin de Damas", 0, 165], ["le geôlier de Philippes", 1, 165], ["Onésime, l'esclave en fuite", 2, 165], ["Gaïus, qui ouvrait sa porte", 3, 165]];
  const route = `M120 180C420 200 640 300 520 420S120 480 210 610S640 640 510 730S300 900 360 1000`;
  return `${ciel("rp", [[0, "#9cc8e6"], [0.6, "#d8ecf4"], [1, "#f4ead2"]])}
    ${collines(640, 30, "#b8a578", 3)}<rect x="-160" y="780" width="1040" height="300" fill="#d8c08a"/>
    <path d="M-160 900q500 -60 1040 0" stroke="#c8ae76" stroke-width="60" fill="none"/>
    ${["pierre", "jeanJeune", "disciple"].map((q, i) => place({ qui: q, objet: "baton", brasAvant: 20, pas: t * 3 + i, bouche: "sourire", yeux: yeuxDe(ctx, i + 1) }, 120 + l * 40 + i * 130, 960 - i * 6, 0.68, 1)).join("")}
    ${carte > 0 ? `<g opacity="${carte.toFixed(3)}"><rect x="-160" y="-100" width="1040" height="1180" fill="#f2e6cc"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${-100 + i * 120} -100l${60 - i * 4} 1200" stroke="#e4d4b2" stroke-width="2"/>`).join("")}
      <path d="${route}" stroke="#c8a46a" stroke-width="10" fill="none" stroke-dasharray="4 18" stroke-linecap="round"/>
      ${m.map(([cx, cy, d, f], i) => medaillon(`rp-m${i}`, cx, cy, 118, entre(l, d - 0.3, 0.5), f(cx, cy))).join("")}
      ${noms.map(([n, i]) => { const [cx, cy, d] = m[i]; return etiquette(cx, cy + 160, n, entre(l, d, 0.4), { taille: 18 }); }).join("")}</g>` : ""}`;
};
HUD.rappel = (ctx) => {
  const l = LG(ctx, 15);
  return `${etiquette(360, 380, "Nous sommes venus", fen(l, 0.3, 2.1), { taille: 22 })}
    ${parole(360, 380, "« Venez »", fen(l, 4.1, 5.4), 26)}`;
};

// ---------------------------------------------------------------- 11. La ville sainte descend du ciel
SCENES.ville = (ctx) => {
  const t = ctx.t, l = LG(ctx, 16), l2 = LG(ctx, 17);
  const desc = entre(l, 0.2, 5.0);
  const fleuve = entre(l2, 2.9, 2.2), arbres = entre(l2, 7.2, 1.6);
  const larme = l < 11.2;
  const veuve = 1 - entre(l2, -0.6, 0.6);
  return `${ciel("vi", [[0, teinte("#141a3a", "#f4dc9a", desc)], [0.55, teinte("#3a3a6a", "#fbeed0", desc)], [1, teinte("#6a5a7a", "#fff6e0", desc)]])}
    ${etoiles(t, 60, 500, 1 - desc)}
    <g transform="translate(0 ${mix(-620, 0, desc).toFixed(1)})">
      ${ville(360, 800, 1.0, t, { lumiere: 0.6 + 0.4 * desc })}
      ${[[90, 780], [330, 800], [600, 785]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="190" ry="40" fill="#ffffff" opacity=".75"/>`).join("")}
    </g>
    ${fleuve > 0 ? `<path d="M${360 - 26 * fleuve} 770C${330 - 40 * fleuve} 860 ${250 - 60 * fleuve} 940 ${200 - 80 * fleuve} 1080H${520 + 80 * fleuve}C${470 + 60 * fleuve} 940 ${390 + 40 * fleuve} 860 ${360 + 26 * fleuve} 770z" fill="#8ad4f0" opacity="${(0.9 * fleuve).toFixed(2)}"/>
      ${Array.from({ length: 8 }, (_, i) => { const ph = (t * 0.35 + i / 8) % 1; const y = 780 + ph * 300; const w = 20 + ph * 140; return `<path d="M${360 - w / 2} ${y.toFixed(1)}h${w.toFixed(1)}" stroke="#ffffff" stroke-width="3" opacity="${(fleuve * (1 - ph) * 0.8).toFixed(2)}" stroke-linecap="round"/>`; }).join("")}` : ""}
    ${arbreVie(150, 1000, 0.85, t, arbres)}${arbreVie(580, 1000, 0.85, t, entre(l2, 7.5, 1.6))}
    ${veuve > 0 ? `<g opacity="${veuve.toFixed(2)}">${place({ qui: "veuve", brasAvant: larme ? 10 : 120, brasArriere: larme ? 10 : 100, bouche: larme ? "triste" : "sourire", sourcils: larme ? "triste" : undefined, yeux: yeuxDe(ctx, 2), larmes: larme, larmesT: t, regard: "haut", tete: -6 }, 120, 1010, 0.7, 1)}</g>` : ""}`;
};
HUD.ville = (ctx) => {
  const l = LG(ctx, 16), l2 = LG(ctx, 17);
  return `${etiquette(360, 380, "la nouvelle Jérusalem", fen(l, 2.8, 6.8), { couleur: "#5a3a00", fond: OR_C })}
    ${etiquette(360, 380, "Dieu avec les hommes", fen(l, 7.1, 10.5), { couleur: "#5a3a00", fond: OR_C })}
    ${etiquette(360, 380, "plus de larmes", fen(l, 10.8, 12.8), { couleur: "#fff", fond: "#3a6a8a" })}
    ${etiquette(360, 380, "plus de mort", entre(l, 12.9, 0.35) * (1 - entre(l2, -0.6, 0.4)), { couleur: "#fff", fond: "#3a6a8a" })}
    ${etiquette(360, 380, "des portes toujours ouvertes", fen(l2, 0.3, 2.9), { couleur: "#5a3a00", fond: OR_C, taille: 20 })}
    ${etiquette(360, 380, "le fleuve de la vie", fen(l2, 3.2, 7.1), { couleur: "#fff", fond: "#2a7aa8" })}
    ${etiquette(360, 380, "l'arbre de vie", entre(l2, 7.4, 0.35) * (1 - entre(l2, 9.0, 0.3)), { couleur: "#fff", fond: "#3a7a3a" })}
    ${etiquette(360, 380, "la guérison des nations", entre(l2, 9.1, 0.35), { couleur: "#fff", fond: "#3a7a3a" })}`;
};

// ---------------------------------------------------------------- 12. Par les portes, ils entrent
const MARCHEURS = [["samaritaine", 0.3, "La Samaritaine", "qui avait soif", { objet: "cruche" }], ["pierre", 3.3, "Pierre", "qui avait renié", {}], ["paul", 5.7, "Paul", "qui persécutait", {}], ["onesime", 8.1, "Onésime", "l'esclave en fuite", {}], ["veuve", 10.9, "La veuve", "qu'on avait renvoyée", {}], ["mere", 13.2, "La mère de Smyrne", "et son fils", {}]];
function marcheur(ctx, q, l, debut, o = {}, d = 6) {
  const u = (l - debut) / d;
  if (u <= 0 || u >= 1) return "";
  const x = mix(-90, 360, u), y = mix(1010, 836, Math.pow(u, 0.8)), s = mix(0.68, 0.34, u);
  const a = 1 - entre(u, 0.8, 0.2);
  return `<g opacity="${a.toFixed(3)}">${place({ qui: q, brasAvant: 25, brasArriere: 10, pas: ctx.t * 3 + debut, bouche: "sourire", yeux: yeuxDe(ctx, debut), regard: "haut", tete: -3, ...o }, x, y, s, 1)}</g>`;
}
SCENES.procession = (ctx) => {
  const t = ctx.t, l = LG(ctx, 18), l2 = LG(ctx, 19);
  const voit = entre(l2, 3.8, 0.8);
  const ju = clamp(l2 / 4.2);
  const jx = mix(-70, 300, ju), jy = mix(1010, 850, ju), js = mix(0.7, 0.42, ju);
  return `${cielOr("pr", t)}
    <!-- muraille et grande porte -->
    <path d="M-160 330H880v510H-160z" fill="#d8ecde"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${-150 + i * 90}" y="330" width="86" height="14" fill="${["#7ab8e8", "#e86a6a", "#8ad88a", "#f2cf6a", "#c88ae8", "#6ad8d0"][i % 6]}" opacity=".75"/>`).join("")}
    ${[-120, 840].map((x) => `<rect x="${x - 60}" y="260" width="120" height="580" fill="#e6f4ea"/><rect x="${x - 66}" y="246" width="132" height="20" fill="#e0b84e"/>`).join("")}
    <path d="M230 840V500a130 130 0 0 1 260 0v340z" fill="#ffffff"/>
    ${halo("pr-p", 360, 640, 260, "#fff8d8", 0.9 + voit * 0.1)}
    <path d="M230 840V500a130 130 0 0 1 260 0v340" fill="none" stroke="#f4eef8" stroke-width="26"/>
    <path d="M230 840V500a130 130 0 0 1 260 0v340" fill="none" stroke="#ffffff" stroke-width="8" opacity=".9"/>
    <circle cx="360" cy="352" r="16" fill="#ffffff"/>
    <!-- le chemin -->
    <path d="M300 840L420 840L760 1080H-160z" fill="#f2d68a"/><path d="M300 840L420 840L760 1080H-160z" fill="#fff" opacity="${(0.15 + 0.1 * Math.sin(t * 2)).toFixed(2)}"/>
    ${herbes(1000, 16, t, "#6ab85a", "#f2a23a", 3)}
    ${MARCHEURS.map(([q, d, , , o]) => marcheur(ctx, q, l, d, o)).join("")}
    ${marcheur(ctx, "fils", l, 13.6, { brasAvant: 60 })}
    ${l2 > 0 ? `<g opacity="${(1 - voit).toFixed(3)}">${place({ qui: "jeanVieux", objet: "baton", brasAvant: 20, pas: ju < 1 ? t * 2.6 : undefined, bouche: boucheDe(ctx, "jean", "sourire"), yeux: yeuxDe(ctx, 5), regard: "haut" }, jx, jy, js, 1)}</g>
      <g opacity="${voit.toFixed(3)}">${place({ qui: "jeanJeune", brasAvant: 150, brasArriere: 140, bouche: "sourire", yeux: yeuxDe(ctx, 5), regard: "haut", tete: -6 }, jx, jy, js, 1)}
        <circle cx="${jx + 6 * js}" cy="${jy - 368 * js}" r="${12 * js}" fill="#fff6c8" opacity="${entre(l2, 5.3, 0.6).toFixed(2)}"/></g>
      ${halo("pr-v", 360, 600, 420, "#ffffff", 0.5 * voit)}` : ""}`;
};
HUD.procession = (ctx) => {
  const l = LG(ctx, 18), l2 = LG(ctx, 19);
  const noms = [[2.5, 5.2, 0], [5.5, 7.6, 1], [7.9, 10.0, 2], [10.3, 12.8, 3], [13.1, 15.1, 4], [15.4, 18.4, 5]];
  return `${etiquette(360, 200, "Par ces portes, ils entrent", fen(l, 0.2, 2.3), { couleur: "#5a3a00", fond: OR_C })}
    ${noms.map(([a, b, i]) => { const [, , n, s] = MARCHEURS[i]; const op = fen(l, a, b, 0.25); return op > 0 ? `${etiquette(360, 170, n, op, { couleur: "#024542", taille: 24 })}${etiquette(360, 226, s, op, { couleur: "#fff", fond: "#03615d", taille: 19 })}` : ""; }).join("")}
    ${etiquette(360, 200, "le vieux Jean", fen(l2, 0.9, 3.6), { taille: 22 })}
    ${parole(360, 200, "« Ils verront sa face »", fen(l2, 3.9, 5.2))}
    ${parole(360, 200, "« son nom sur leurs fronts »", entre(l2, 5.3, 0.3), 22)}`;
};

// ---------------------------------------------------------------- 13. La grande table : une place vide
SCENES.table = (ctx) => {
  const t = ctx.t, l = LG(ctx, 20);
  const place_ = entre(l, 1.3, 0.8);
  const convives = [["samaritaine", 70], ["pierre", 150], ["paul", 230], ["onesime", 300], ["mere", 430], ["fils", 495], ["veuve", 570], ["gaius", 650]];
  return `${cielOr("ta", t)}
    <rect x="-160" y="660" width="1040" height="420" fill="#f2e2b8"/>
    ${[-40, 160, 560, 760].map((x) => colonne(x, 700, 420, 40, "#fbf3dc", "#e6d4a8")).join("")}
    <path d="M-40 290Q60 340 160 290M560 290Q660 340 760 290" stroke="#e0b84e" stroke-width="10" fill="none"/>
    <path d="M160 290Q360 240 560 290" stroke="#e0b84e" stroke-width="10" fill="none"/>
    ${arbreVie(360, 700, 1.05, t, 1)}
    ${[60, 660].map((x, i) => `<path d="M${x - 70} 330q70 40 140 0" stroke="#6ab85a" stroke-width="12" fill="none"/>${[0, 1, 2].map((k) => `<circle cx="${x - 40 + k * 40}" cy="${352 - (k === 1 ? 6 : 0)}" r="8" fill="${["#e8584a", "#f2a23a", "#b85ad8"][(k + i) % 3]}"/>`).join("")}`).join("")}
    ${convives.map(([q, x], i) => place({ qui: q, brasAvant: 40 + Math.sin(t * 2 + i) * 8, bouche: Math.sin(t * 3 + i * 2) > 0.3 ? "parle" : "sourire", yeux: yeuxDe(ctx, i + 1), tete: i % 2 ? 3 : -3 }, x, 880, 0.58, x < 360 ? 1 : -1)).join("")}
    <rect x="-160" y="740" width="1040" height="22" rx="4" fill="#fffaf0"/><rect x="-160" y="762" width="1040" height="120" fill="#f8f0dc"/>
    <path d="M-160 762h1040" stroke="#e0b84e" stroke-width="5"/>
    ${[40, 120, 200, 270, 460, 530, 600, 680].map((x, i) => `<ellipse cx="${x}" cy="742" rx="22" ry="7" fill="#e8d8b0"/>${i % 2 ? `<path d="M${x + 14} 740l4 -22h12l4 22z" fill="#d9b24a"/>` : `<ellipse cx="${x}" cy="736" rx="14" ry="6" fill="#c9883e"/>`}`).join("")}
    <!-- la place vide -->
    ${halo("ta-v", 365, 760, 120, "#fff6c8", 0.4 + place_ * 0.5)}
    <ellipse cx="365" cy="743" rx="30" ry="9" fill="#fffaf0" stroke="${OR}" stroke-width="3"/><path d="M394 742l4 -26h14l4 26z" fill="#e0b84e"/>
    <g transform="translate(365 1000)"><rect x="-60" y="-100" width="120" height="16" rx="4" fill="#a8784a"/><rect x="-52" y="-84" width="14" height="84" fill="#7a5535"/><rect x="38" y="-84" width="14" height="84" fill="#7a5535"/>
      <rect x="-54" y="-200" width="14" height="100" fill="#7a5535"/><rect x="40" y="-200" width="14" height="100" fill="#7a5535"/><rect x="-54" y="-200" width="108" height="16" rx="4" fill="#a8784a"/></g>`;
};
HUD.table = (ctx) => {
  const l = LG(ctx, 20);
  return `${etiquette(360, 680, "une place vide", fen(l, 1.4, 3.3), { taille: 22 })}
    ${parole(360, 680, "pour vous", entre(l, 3.4, 0.35), 28)}`;
};

// ---------------------------------------------------------------- 14. L'appel : « Viens »
SCENES.appel = (ctx) => {
  const t = ctx.t, l = LG(ctx, 21), l3 = LG(ctx, 23);
  const jean = entre(l3, -0.2, 0.6);
  return `${cielOr("ap", t)}
    ${halo("ap-j", 420, 640, 300, "#ffffff", 0.7)}
    <rect x="-160" y="780" width="1040" height="300" fill="#cfe6b8"/>
    <path d="M-160 870q520 -40 1040 0v70q-520 -40 -1040 0z" fill="#8ad4f0"/>
    ${Array.from({ length: 6 }, (_, i) => `<path d="M${-120 + ((i * 180 + t * 40) % 1000)} ${885 + (i % 2) * 18}h70" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/>`).join("")}
    ${arbreVie(40, 860, 0.7, t, 1)}${arbreVie(660, 860, 0.7, t, 1)}
    ${place({ qui: "jesus", objet: l > 4.5 && l < 8 ? "coupe" : undefined, brasAvant: l > 4.5 && l < 8 ? 70 : 110, brasArriere: 100, bouche: boucheDe(ctx, "jesus", "sourire"), yeux: yeuxDe(ctx, 6) }, 430, 860, 0.8, -1)}
    <rect x="-160" y="940" width="1040" height="140" fill="#b8d8a0"/>
    ${jean > 0 ? `<g opacity="${jean.toFixed(2)}">${place({ qui: "jeanVieux", brasAvant: 150, brasArriere: 140, bouche: boucheDe(ctx, "jean", "sourire"), yeux: yeuxDe(ctx, 4), regard: "haut", tete: -6 }, 140, 1020, 0.86, 1)}</g>` : ""}`;
};
HUD.appel = (ctx) => {
  const l = LG(ctx, 21), l2 = LG(ctx, 22), l3 = LG(ctx, 23);
  return `${parole(430, 380, "« Viens »", fen(l, 1.9, 2.9), 28)}
    ${parole(430, 380, "celui qui a soif", fen(l, 3.0, 6.4))}
    ${parole(430, 380, "gratuitement", fen(l, 6.5, 7.9 + 0.6), 26)}
    ${parole(430, 380, "« Je viens bientôt »", fen(l2, 0.6, 2.4), 26)}
    ${etiquette(330, 380, "« Viens, Seigneur Jésus ! »", entre(l3, 1.9, 0.35), { couleur: "#fff", fond: "#8a3a3a", taille: 22 })}`;
};

// ---------------------------------------------------------------- 15. Pour nous aujourd'hui
SCENES.aujourdhui = (ctx) => {
  const t = ctx.t, l = LG(ctx, 24);
  const ferme = entre(l, 2.8, 0.6), porte = entre(l, 4.1, 1.0), prie = l > 7.5 && l < 8.9, vers = entre(l, 8.9, 1.0);
  const ox = 0;
  return `${murEnduit(-160, -100, 1040, 900, "#e8d6b8", "#d6c4a4", 12)}
    ${dallage(800, 1080, "#b89a78", "#9a7e60")}
    <!-- calendrier 45 / 45 -->
    <g transform="translate(120 300)"><rect x="-70" y="-60" width="140" height="150" rx="6" fill="#fffaf0" stroke="#c4ab7c" stroke-width="3"/><rect x="-70" y="-60" width="140" height="36" rx="6" fill="#03615d"/>
      <text x="0" y="-36" text-anchor="middle" ${SANS} font-weight="700" font-size="16" fill="#fff">22 DÉC.</text>
      <text x="0" y="40" text-anchor="middle" ${SERIF} font-size="50" fill="#024542">45</text>
      <path d="M-34 60l14 14l34 -40" stroke="${OR}" stroke-width="8" fill="none" stroke-linecap="round" opacity="${entre(l, 0.6, 0.5)}"/></g>
    <!-- la porte qui s'ouvre sur le chemin -->
    <g transform="translate(560 800)"><rect x="-80" y="-380" width="160" height="380" fill="${teinte("#3a2a20", "#fff0c0", porte)}"/>
      ${porte > 0 ? `<path d="M-80 0L-20 -120h40L80 0z" fill="#e8c890" opacity="${porte}"/><circle cx="0" cy="-250" r="40" fill="#fff8d8" opacity="${porte * 0.8}"/>` : ""}
      <path d="M${-80 + 150 * porte} -380h${160 - 150 * porte}v380h${-160 + 150 * porte}z" fill="#6b4a30" stroke="#4a3020" stroke-width="4"/>
      <rect x="-90" y="-392" width="180" height="16" fill="#8a6a44"/></g>
    ${table(300, 842, 0.7)}
    <g transform="translate(300 838)">${ferme < 1 ? `<path d="M0 0l${-70 * (1 - ferme)} -6v-6l${70 * (1 - ferme)} 6z" fill="#fffaf0" stroke="#8a6a44" stroke-width="2"/><path d="M0 0l${70 * (1 - ferme)} -6v-6l${-70 * (1 - ferme)} 6z" fill="#fffaf0" stroke="#8a6a44" stroke-width="2"/>` : ""}
      ${ferme > 0 ? `<rect x="-44" y="-16" width="88" height="16" rx="3" fill="#3a2a5a" opacity="${ferme}"/><path d="M-4 -14v12M-10 -9h12" stroke="${OR}" stroke-width="2" opacity="${ferme}"/>` : ""}</g>
    ${place({ qui: "fils", brasAvant: prie ? 150 : vers > 0.95 ? 115 : ferme < 1 ? 50 : 20, brasArriere: prie ? 140 : 10, pas: vers > 0 && vers < 1 ? t * 3 : undefined, bouche: l > 9.8 ? boucheDe(ctx, "narr", "sourire") : "sourire", yeux: prie ? "fermes" : yeuxDe(ctx, 2), regard: ferme < 1 && !prie ? "bas" : undefined, tete: prie ? -4 : 0 }, mix(180, 380, vers) + ox, 1000, 0.82, 1)}
    ${vers > 0.5 ? `<g opacity="${entre(l, 9.6, 0.5)}">${place({ qui: "voisin", brasAvant: 30, bouche: "sourire", yeux: yeuxDe(ctx, 4) }, 600, 960, 0.7, -1)}</g>` : ""}`;
};
HUD.aujourdhui = (ctx) => {
  const l = LG(ctx, 24);
  return `${vignette("aj", 0.3)}
    ${etiquette(330, 460, "le chemin continue", fen(l, 4.2, 6.0), { taille: 22 })}
    ${parole(330, 460, "Relisez", fen(l, 6.1, 7.5), 26)}
    ${parole(330, 460, "Priez", fen(l, 7.6, 8.9), 26)}
    ${parole(430, 460, "« Viens »", entre(l, 9.9, 0.3), 28)}`;
};

// ---------------------------------------------------------------- 16. La bénédiction
SCENES.benediction = (ctx) => {
  const t = ctx.t, l = LG(ctx, 25);
  return `${ciel("be", [[0, "#6a8ac0"], [0.5, "#f0b890"], [1, "#fbe0b0"]])}
    ${astre("be-s", 360, 600, 70, "#fff6d8", "#ffd27a", 0.8)}${rayons(360, 600, t, "#fff2c0", 14, 0.12, 900)}
    ${mer("be-m", 640, t, "#7a9ac0", "#5a7aa8", "#fff0d8")}
    <path d="M-160 860q300 -90 560 -60t480 40v240H-160z" fill="#7a6a5a"/><path d="M-160 900q340 -70 620 -40t420 40v180H-160z" fill="#6a5a4a"/>
    ${place({ qui: "jeanVieux", brasAvant: 150, brasArriere: 140, bouche: boucheDe(ctx, "jean", "sourire"), yeux: yeuxDe(ctx, 4), tete: -2 }, 360, 900, 0.92, 1)}`;
};
HUD.benediction = (ctx) => {
  const l = LG(ctx, 25);
  return `${vignette("be", 0.3)}${parole(360, 360, "Amen", entre(l, 4.1, 0.35), 30)}`;
};

// ---------------------------------------------------------------- 17. Générique : les 45 jours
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
  const t = ctx.t, l = LG(ctx, 26);
  const monte = entre(l, 4.2, 1.2);
  const fin = entre(l, 17.2, 1.0);
  return `${ciel("ge", [[0, "#0b2a27"], [0.6, "#0f3632"], [1, "#16423c"]], 1280)}
    ${halo("ge-h", 360, 1080, 420, "#f6d77a", 0.18 + fin * 0.3)}
    ${poussiere(t, 40, "#f6d77a", [0, 0, 720, 1280], 6, 7)}
    <g transform="translate(0 ${mix(0, -380, monte).toFixed(1)})">
      <text x="360" y="${520}" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="6" fill="${OR}" opacity="${entre(l, 0.1, 0.6)}">EXERCICE DE PRIÈRE</text>
      <text x="360" y="600" text-anchor="middle" ${SERIF} font-size="50" fill="#fbf6ea" opacity="${entre(l, 0.2, 0.7)}">Merci d'avoir marché</text>
      <text x="360" y="664" text-anchor="middle" ${SERIF} font-size="50" fill="#fbf6ea" opacity="${entre(l, 1.6, 0.7)}">avec nous ces 45 jours</text>
    </g>
    ${DISPO.map(([s, i, x, y]) => { const a = entre(l, 5.0 + i * 0.33, 0.5); return a > 0 ? `<text x="${x.toFixed(1)}" y="${(y + (1 - a) * 14).toFixed(1)}" text-anchor="middle" ${SERIF} font-size="25" fill="${i === TITRES.length - 1 ? OR_C : "#e8efe8"}" opacity="${(a * (0.9 - fin * 0.35)).toFixed(3)}">${s.replace(/'/g, "’")}</text>${i < TITRES.length - 1 && DISPO[i + 1] && DISPO[i + 1][3] === y ? `<circle cx="${(x + (DISPO[i + 1][2] - x) / 2).toFixed(1)}" cy="${y - 8}" r="2.5" fill="${OR}" opacity="${(a * 0.7).toFixed(2)}"/>` : ""}` : ""; }).join("")}
    <text x="360" y="${1130 + (1 - fin) * 20}" text-anchor="middle" ${SERIF} font-size="110" fill="${OR_C}" opacity="${fin}">Viens.</text>`;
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
