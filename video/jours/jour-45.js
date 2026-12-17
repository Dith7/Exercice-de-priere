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
const NB = `<defs><filter id="nb" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="saturate" values="0.05"/><feComponentTransfer><feFuncR type="linear" slope="1.05" intercept="-0.03"/><feFuncG type="linear" slope="1.05" intercept="-0.03"/><feFuncB type="linear" slope="1.05" intercept="-0.02"/></feComponentTransfer></filter></defs>`;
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
const meule = (x, y, r, rot = 0) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})"><circle r="${r}" fill="#8a8680"/><circle r="${r * 0.82}" fill="none" stroke="#6e6a64" stroke-width="${r * 0.06}"/><circle r="${r * 0.2}" fill="#3a3632"/><path d="M${-r * 0.7} ${-r * 0.3}l${r * 0.3} ${r * 0.1}M${r * 0.3} ${r * 0.5}l${r * 0.25} -${r * 0.05}" stroke="#6e6a64" stroke-width="${r * 0.05}"/></g>`;

/** Babylone : la grande ville, de loin. eff : 0 (debout) → 1 (effondrée). */
function babylone(t, eff = 0) {
  const tombe = (i) => clamp(eff * 1.7 - i * 0.1);
  const bloc = (i, x, base, contenu) => { const u = tombe(i); return `<g transform="translate(0 ${(u * 120).toFixed(1)}) rotate(${((i % 2 ? 1 : -1) * u * 12).toFixed(1)} ${x} ${base})" opacity="${(1 - u * 0.35).toFixed(2)}">${contenu}</g>`; };
  const creneaux = (x0, x1, y, c) => Array.from({ length: Math.floor((x1 - x0) / 22) }, (_, k) => `<rect x="${x0 + k * 22}" y="${y - 12}" width="13" height="13" fill="${c}"/>`).join("");
  const palais = (x, w, h, c, c2) => `<rect x="${x - w / 2}" y="${700 - h}" width="${w}" height="${h}" fill="${c}"/>${creneaux(x - w / 2, x + w / 2, 700 - h, c)}
    <rect x="${x - w / 2}" y="${700 - h}" width="${w}" height="10" fill="${c2}"/>${[0.25, 0.5, 0.75].map((p) => `<path d="M${x - w / 2 + w * p - 9} ${700 - h * 0.25}v-26a9 9 0 0 1 18 0v26z" fill="#4a3a2a"/>`).join("")}`;
  const etages = [[300, 80], [250, 70], [200, 66], [150, 60], [100, 56]];
  let y = 700;
  const ziggourat = etages.map(([w, h], k) => { y -= h; return `<rect x="${360 - w / 2}" y="${y}" width="${w}" height="${h}" fill="${["#c49a58", "#cca462", "#d4ae6a", "#dcb874", "#e4c07e"][k]}"/><path d="M${360 - w / 2} ${y}h${w}" stroke="#8a6a3a" stroke-width="4"/>`; }).join("") +
    `<rect x="${360 - 40}" y="${y - 60}" width="80" height="60" fill="#e8c86a"/><path d="M${360 - 48} ${y - 60}h96l-48 -30z" fill="#d8a84a"/><path d="M350 700v-${700 - y}h20v${700 - y}z" fill="#a8844a" opacity=".6"/>`;
  return `${bloc(5, -40, 700, palais(-40, 200, 170, "#b88a50", "#8a6a3a"))}
    ${bloc(1, 140, 700, palais(140, 170, 220, "#c4965a", "#8a6a3a"))}
    ${bloc(3, 360, 700, ziggourat)}
    ${bloc(2, 580, 700, palais(580, 180, 240, "#c4965a", "#8a6a3a"))}
    ${bloc(6, 770, 700, palais(770, 160, 160, "#b88a50", "#8a6a3a"))}
    ${bloc(4, 360, 770, `<rect x="-160" y="650" width="1040" height="120" fill="#a87a48"/>${creneaux(-160, 880, 650, "#a87a48")}
      <path d="M190 770v-90a50 50 0 0 1 100 0v90z" fill="#2a4a7a"/><path d="M200 770v-86a40 40 0 0 1 80 0v86z" fill="#3a2a1a"/>
      ${[0, 1, 2, 3, 4].map((k) => `<rect x="${196 + k * 18}" y="660" width="10" height="10" fill="#e8c86a"/>`).join("")}`)}
    ${eff < 0.4 ? [70, 470, 660].map((x) => palmier(x, 770, t)).join("") : ""}
    ${eff > 0 ? Array.from({ length: 10 }, (_, i) => { const ph = (t * 0.25 + i / 10) % 1; return `<circle cx="${(-60 + i * 90 + Math.sin(t + i) * 30).toFixed(1)}" cy="${(700 - ph * 520).toFixed(1)}" r="${(40 + ph * 90).toFixed(1)}" fill="#3a3430" opacity="${(eff * 0.5 * (1 - ph)).toFixed(2)}"/>`; }).join("") : ""}
    ${eff > 0 ? [[60, 760], [300, 770], [430, 765], [640, 770]].map(([x, yy], i) => feu("bf" + i, x, yy, t, 1.3 * eff, eff)).join("") : ""}`;
}
/** Le cheval blanc. pas : phase du galop. */
function cheval(x, y, s, sens, pas) {
  const j = (i) => Math.sin(pas + (i < 2 ? 0 : Math.PI) + i * 0.4) * 22;
  return `<g transform="translate(${x} ${y}) scale(${s * sens} ${s})">
    <path d="M-116 -168Q-176 -140 -164 -50" stroke="#dcd8d0" stroke-width="22" fill="none" stroke-linecap="round"/>
    ${[-80, -50, 60, 92].map((jx, i) => `<path d="M${jx} -112L${jx + j(i)} -46L${jx + j(i) * 1.2} -4" stroke="${i % 2 ? "#e6e2da" : "#f4f2ec"}" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="${jx + j(i) * 1.2 - 11}" y="-8" width="22" height="10" rx="3" fill="#8a8478"/>`).join("")}
    <ellipse cx="0" cy="-150" rx="124" ry="54" fill="#fbfaf6"/><ellipse cx="0" cy="-124" rx="100" ry="26" fill="#e6e2da"/>
    <path d="M70 -186L140 -292L196 -272L132 -132z" fill="#fbfaf6"/>
    <path d="M150 -300Q178 -320 204 -298L262 -232Q266 -216 248 -212L224 -214Q198 -228 166 -262z" fill="#fbfaf6"/>
    <path d="M166 -300l2 -30l14 24z" fill="#e6e2da"/><circle cx="204" cy="-274" r="5" fill="#2a2420"/><circle cx="250" cy="-224" r="3" fill="#8a8478"/>
    <path d="M78 -190Q96 -262 150 -304" stroke="#d0ccc2" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M200 -268L238 -222M150 -200q-30 30 -70 30" stroke="#b8862a" stroke-width="5" fill="none"/></g>`;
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
  const ville = `${ciel("bb", [[0, "#7a6048"], [0.6, "#c8946a"], [1, "#e8bc8a"]])}
    ${astre("bb-s", 560, 300, 50, "#fff0c8", "#ffc87a", 0.5)}
    ${babylone(t, 0)}
    <rect x="-160" y="760" width="1040" height="80" fill="#7a9ab0"/>${[0, 1, 2].map((i) => bateau(100 + i * 230 + Math.sin(t * 0.4 + i) * 8, 800, 0.45, t, "#efe2c4", "#6b4426", i)).join("")}
    <rect x="-160" y="840" width="1040" height="240" fill="#c8a878"/>`;
  const etal = (x, couleur, objet) => `<g transform="translate(${x} 760)"><rect x="-80" y="0" width="160" height="16" fill="#7a5535"/><rect x="-74" y="16" width="148" height="110" fill="#6b4a30"/>
    <path d="M-90 -170h180l-16 40h-148z" fill="${couleur}"/><rect x="-84" y="-130" width="8" height="130" fill="#5a3d25"/><rect x="76" y="-130" width="8" height="130" fill="#5a3d25"/>${objet}</g>`;
  const pieces = [0, 1, 2, 3, 4, 5].map((k) => `<ellipse cx="${-40 + (k % 3) * 30}" cy="${-8 - Math.floor(k / 3) * 10}" rx="14" ry="6" fill="#e8c34a" stroke="#a8862e"/>`).join("");
  const argent = [0, 1, 2].map((k) => `<path d="M${-40 + k * 34} -4l8 -30h12l8 30z" fill="#c9cdd2" stroke="#8e949a"/>`).join("");
  const soie = [0, 1, 2].map((k) => `<rect x="${-50 + k * 34}" y="-36" width="28" height="36" rx="4" fill="${["#e8d8f0", "#f0e0c8", "#d8e8f0"][k]}"/>`).join("");
  const pourpre = [0, 1].map((k) => `<path d="M${-40 + k * 44} 0q-6 -40 16 -44q22 4 16 44z" fill="#7a2a6a"/>`).join("");
  const scene2 = `${murEnduit(-160, -100, 1040, 900, "#d8c09a", "#c4aa80", 9)}${dallage(760, 1080, "#c8b08a", "#a8916c")}
    ${etal(110, "#a83a3a", pieces)}${etal(300, "#3a5a8a", argent)}${etal(490, "#3a7a5a", soie)}${etal(660, "#7a2a6a", pourpre)}
    ${place({ qui: "marchand", brasAvant: 80, bouche: boucheDe(ctx, "zz", Math.sin(t * 4) > 0.3 ? "parle" : "sourire"), yeux: yeuxDe(ctx, 1) }, 200, 1000, 0.72, 1)}
    ${place({ qui: "creancier", objet: "sac", brasAvant: 30, bouche: "sourire", yeux: yeuxDe(ctx, 2) }, 560, 1000, 0.72, -1)}
    ${entre(l1, 7.4, 0.6) > 0 ? `<g opacity="${entre(l1, 7.4, 0.6)}">${["villageois", "onesime", "frere"].map((q, i) => place({ qui: q, brasAvant: 10, brasArriere: 10, bouche: "triste", sourcils: "triste", yeux: yeuxDe(ctx, i), regard: "bas", tete: 10 }, 330 + i * 70, 1010, 0.62, 1)).join("")}
      <path d="M300 900q35 12 70 0q35 12 70 0q35 12 70 0" stroke="#5a5a5e" stroke-width="5" fill="none" stroke-dasharray="8 4"/></g>` : ""}`;
  const scene3 = `${murEnduit(-160, -100, 1040, 1100, "#b89870", "#a8885e", 4)}
    ${[60, 660].map((x) => colonne(x, 900, 700, 60, "#e8d8b0", "#c8b088")).join("")}
    <path d="M60 200Q360 120 660 200" stroke="#d8b05a" stroke-width="14" fill="none"/>
    <path d="M-160 900h1040v200H-160z" fill="#8a6a4a"/>
    <g transform="translate(360 900)"><rect x="-150" y="-60" width="300" height="60" fill="#c49a58"/><rect x="-120" y="-120" width="240" height="60" fill="#d8b05a"/>
      <rect x="-90" y="-420" width="180" height="300" rx="16" fill="#a83a3a"/><rect x="-104" y="-440" width="208" height="30" rx="10" fill="#e8c34a"/></g>
    ${place({ qui: "rahab", assis: true, objet: "coupe", brasAvant: 70, brasArriere: 10, bouche: l2 > 5.3 ? boucheDe(ctx, "zz", "sourire") : "sourire", yeux: yeuxDe(ctx, 4), tete: -6 }, 330, 790, 0.86, 1)}
    <path d="M360 410l14 -28l14 20l14 -28l14 28l14 -20l14 28z" fill="#e8c34a" transform="translate(-60 0)"/>`;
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
  return gris(`${ciel("ch", [[0, teinte("#6a5a50", "#2a2624", sombre)], [0.6, teinte("#a8805a", "#3a3430", sombre)], [1, "#c8a070"]])}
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
  const ouvre = entre(l, 0.1, 1.8), vient = entre(l, 1.8, 3.0);
  const cx = mix(900, 400, vient), cy = mix(520, 760, vient) + Math.sin(t * 5) * 6;
  return `${ciel("cv", [[0, "#2a2a3a"], [0.6, "#4a4a5a"], [1, "#6a6070"]])}
    <defs><radialGradient id="cv-o" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fffdf0"/><stop offset=".5" stop-color="#ffe8a8"/><stop offset="1" stop-color="#ffe8a8" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="360" cy="300" rx="${(560 * ouvre).toFixed(1)}" ry="${(420 * ouvre).toFixed(1)}" fill="url(#cv-o)"/>
    ${rayons(360, 280, t, "#ffffff", 16, 0.18 * ouvre, 1300)}
    ${nuages(t * 3, [[-60, 220 - ouvre * 60, 1.3, 2, 0.95], [700, 200 - ouvre * 60, 1.3, 5, 0.95], [-120, 520, 1.1, 7, 0.9], [760, 540, 1.1, 3, 0.9]], "#e8e4ec", "#b8b4c4")}
    <path d="M-160 860q260 -40 520 -10t520 10v280H-160z" fill="#f4f0f8" opacity=".9"/>
    ${[[-40, 880], [240, 860], [520, 870], [760, 880]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="200" ry="50" fill="#ffffff" opacity=".85"/>`).join("")}
    ${vient > 0 ? `<g>${cheval(cx, cy, 0.95, -1, t * 9)}
      ${place({ qui: "jesus", assis: true, brasAvant: 60, brasArriere: 30, bouche: "grave", yeux: yeuxDe(ctx, 6), sansOmbre: true }, cx + 20, cy - 110, 0.62, -1)}
      <path d="M${cx - 14} ${cy - 390}l8 -18l8 12l8 -12l8 12l8 -12l8 18z" fill="#f2cf6a" transform="translate(-28 0)"/>
      <path d="M${cx - 30} ${cy - 220}q30 20 60 0v40q-30 14 -60 0z" fill="#8a1a1a" opacity=".85"/></g>` : ""}
    ${vient > 0.5 ? Array.from({ length: 8 }, (_, i) => `<ellipse cx="${(cx + 120 + i * 40 + ((t * 80) % 40)).toFixed(1)}" cy="${(cy + 6 - (i % 3) * 6).toFixed(1)}" rx="${18 + i * 3}" ry="8" fill="#ffffff" opacity="${(0.5 - i * 0.05).toFixed(2)}"/>`).join("") : ""}`;
};
HUD.cavalier = (ctx) => {
  const l = LG(ctx, 6);
  return `${etiquette(360, 380, "un cheval blanc", fen(l, 2.0, 4.3), { taille: 22 })}
    ${parole(360, 380, "Fidèle et Véritable", fen(l, 4.4, 8.1), 26)}
    ${parole(360, 380, "Roi des rois et Seigneur des seigneurs", entre(l, 10.9, 0.4), 21)}`;
};

// ---------------------------------------------------------------- 4. « Je fais toutes choses nouvelles » : le monde redessiné
const TRAITS = (() => {
  const arbre = (x, y, r) => `M${x - r} ${y}a${r} ${r * 0.9} 0 1 1 ${2 * r} 0a${r} ${r * 0.9} 0 1 1 ${-2 * r} 0M${x} ${y + r * 0.8}V${y + r * 2.6}`;
  return [
    // [debut (s, ligne 8), duree, chemin, remplissage]
    [-0.3, 1.2, "M-160 640Q20 560 200 610T540 590T880 620V1080H-160z", "#a8d88a"],
    [0.4, 1.2, "M-160 720Q120 660 360 700T880 700V1080H-160z", "#8ac86a"],
    [3.5, 0.9, "M40 800q10 -24 20 0M120 860q10 -24 20 0M560 820q10 -24 20 0M640 880q10 -24 20 0M80 960q12 -28 24 0M600 980q12 -28 24 0", "none"],
    [5.6, 1.2, "M352 600C320 720 250 860 170 1080H550C470 860 400 720 368 600z", "#8ad4f0"],
    [6.3, 0.9, arbre(110, 690, 58), "#5aa04a"],
    [6.6, 0.9, arbre(610, 690, 58), "#5aa04a"],
    [7.9, 1.3, "M120 600V450H600V600z", "#f2d47a"],
    [8.3, 1.0, "M110 450V340H170V450M550 450V340H610V450M250 450V300H310V450M410 450V300H470V450", "#f6dc8a"],
    [8.8, 1.0, "M110 340a30 30 0 0 1 60 0M550 340a30 30 0 0 1 60 0M250 300a30 30 0 0 1 60 0M410 300a30 30 0 0 1 60 0M320 450V240a40 40 0 0 1 80 0V450", "#fbe8a8"],
    [10.2, 0.8, "M170 600V530a30 30 0 0 1 60 0V600M330 600V510a30 30 0 0 1 60 0V600M490 600V530a30 30 0 0 1 60 0V600", "#ffffff"],
  ];
})();
SCENES.nouveau = (ctx) => {
  const t = ctx.t, l7 = LG(ctx, 7), l8 = LG(ctx, 8), l9 = LG(ctx, 9);
  const efface = entre(l7, 0.9, 1.8), ciel_ = entre(l8, 1.0, 3.0), lumiere = entre(l8, 8.5, 2.0);
  const ruines = gris(`${ciel("nr", [[0, "#3a3430"], [1, "#6a5a50"]])}${babylone(t, 1)}<rect x="-160" y="760" width="1040" height="320" fill="#4a4440"/>`);
  const r = efface * 1300;
  const traits = TRAITS.map(([d, du, ch, c], i) => {
    const u = entre(l8, d, du), f = entre(l8, d + du * 0.7, 0.8);
    if (u <= 0) return "";
    return `<path d="${ch}" fill="${c}" opacity="${f.toFixed(3)}"/><path d="${ch}" pathLength="1" stroke="#7a5a2a" stroke-width="4" fill="none" stroke-dasharray="1" stroke-dashoffset="${(1 - u).toFixed(4)}" stroke-linecap="round" stroke-linejoin="round" opacity="${(1 - f * 0.6).toFixed(3)}"/>`;
  }).join("");
  const larme = l9 < 2.0;
  return `${ruines}
    <defs><clipPath id="nv-c"><circle cx="360" cy="260" r="${r.toFixed(1)}"/></clipPath></defs>
    <g clip-path="url(#nv-c)">
      <rect x="-160" y="-100" width="1040" height="1180" fill="#fbf3dc"/>
      <rect x="-160" y="-100" width="1040" height="1180" fill="#f6e4b0" opacity="${ciel_.toFixed(3)}"/>
      ${lumiere > 0 ? `${halo("nv-h", 360, 420, 420, "#ffffff", 0.8 * lumiere)}${rayons(360, 420, t, "#ffffff", 16, 0.14 * lumiere, 1200)}` : ""}
      ${traits}
      ${entre(l8, 6.5, 0.8) > 0 ? Array.from({ length: 7 }, (_, i) => { const ph = (t * 0.35 + i / 7) % 1; const y = 620 + ph * 440, w = 10 + ph * 300; return `<path d="M${360 - w / 2} ${y.toFixed(1)}h${w.toFixed(1)}" stroke="#ffffff" stroke-width="3" opacity="${(entre(l8, 6.5, 0.8) * (1 - ph) * 0.8).toFixed(2)}" stroke-linecap="round"/>`; }).join("") : ""}
      ${entre(l8, 10.3, 0.8) > 0 ? halo("nv-p", 360, 570, 120, "#ffffff", entre(l8, 10.3, 0.8)) : ""}
      ${l9 > -0.5 ? `<g opacity="${entre(l9, -0.4, 0.6)}">${place({ qui: "veuve", brasAvant: larme ? 10 : 130, brasArriere: larme ? 10 : 110, bouche: larme ? "triste" : "sourire", sourcils: larme ? "triste" : undefined, yeux: yeuxDe(ctx, 2), larmes: larme, larmesT: t, regard: "haut", tete: -6 }, 160, 1010, 0.74, 1)}</g>` : ""}
    </g>
    ${efface > 0 && efface < 1 ? `<circle cx="360" cy="260" r="${r.toFixed(1)}" fill="none" stroke="#fff8d8" stroke-width="18" opacity=".8"/>` : ""}`;
};
HUD.nouveau = (ctx) => {
  const l8 = LG(ctx, 8), l9 = LG(ctx, 9);
  const c = { couleur: "#5a3a00", fond: OR_C };
  return `${etiquette(360, 380, "une terre nouvelle", fen(l8, 3.5, 5.5), c)}
    ${etiquette(360, 380, "le fleuve de la vie", fen(l8, 5.6, 7.8), { couleur: "#fff", fond: "#2a7aa8" })}
    ${etiquette(360, 380, "la ville sainte", fen(l8, 8.0, 10.1), c)}
    ${etiquette(360, 380, "des portes ouvertes", entre(l8, 10.3, 0.3) * (1 - entre(l9, -0.3, 0.3)), c)}
    ${etiquette(360, 380, "plus de larmes", fen(l9, 0.3, 2.3), { couleur: "#fff", fond: "#3a6a8a" })}
    ${etiquette(360, 380, "plus de mort", entre(l9, 2.45, 0.3), { couleur: "#fff", fond: "#3a6a8a" })}`;
};

// ---------------------------------------------------------------- 7. Au bord du Jourdain : le premier « Venez »
SCENES.jourdain = (ctx) => {
  const t = ctx.t, l = LG(ctx, 12);
  const appel = entre(l, 4.0, 2.2);
  return `${ciel("jo", [[0, "#9cc8e6"], [0.6, "#d8ecf4"], [1, "#f4ead2"]])}
    ${astre("jo-s", 560, 220, 44, "#fffbe8", "#ffe8a0", 0.5)}
    ${collines(560, 30, "#b8a578", 3)}${collines(620, 20, "#a89668", 6)}
    <path d="M-160 650q300 -20 520 10t520 -10v110q-260 20 -520 0t-520 0z" fill="#5a9ab8"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${-100 + ((i * 190 + t * 30) % 1000)} ${690 + (i % 2) * 30}h60" stroke="#d8eef8" stroke-width="4" opacity=".6" stroke-linecap="round"/>`).join("")}
    <rect x="-160" y="740" width="1040" height="340" fill="#d8c08a"/>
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

// ---------------------------------------------------------------- 9. Vu par vos yeux : vers la porte, puis la table
SCENES.pov = (ctx) => {
  const t = ctx.t, l19 = LG(ctx, 21), l20 = LG(ctx, 22), l21 = LG(ctx, 23);
  const u = clamp((l19 + 0.4) / (3.5 + 1.6)), z = 1 + 3.2 * u * u * u;
  const passe = entre(l20, 1.0, 0.7);
  const bob = Math.sin(t * 5.2) * 5 * (1 - passe);
  const cotes = [["paul", 150, 870, 1], ["philemon", 70, 930, 1], ["onesime", 230, 850, 1], ["gaius", 570, 870, -1], ["veuve", 650, 930, -1], ["mere", 490, 850, -1]];
  const dehors = `${cielOr("pv", t)}
    <path d="M-160 330H880v510H-160z" fill="#d8ecde"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${-150 + i * 90}" y="330" width="86" height="14" fill="${["#7ab8e8", "#e86a6a", "#8ad88a", "#f2cf6a", "#c88ae8", "#6ad8d0"][i % 6]}" opacity=".75"/>`).join("")}
    <path d="M250 840V520a110 110 0 0 1 220 0v320z" fill="#ffffff"/>${halo("pv-p", 360, 660, 240, "#fff8d8", 0.95)}
    <path d="M250 840V520a110 110 0 0 1 220 0v320" fill="none" stroke="#f4eef8" stroke-width="24"/>
    <path d="M280 840L440 840L820 1080H-100z" fill="#f2d68a"/>
    ${cotes.map(([q, x, y, d], i) => `<g opacity="${(1 - entre(u, 0.55, 0.25)).toFixed(3)}">` + place({ qui: q, brasAvant: u > 0.25 ? 100 + Math.sin(t * 3 + i) * 8 : 30, brasArriere: u > 0.25 ? 20 : 10, bouche: "sourire", yeux: yeuxDe(ctx, i + 2) }, x, y, 0.5, d) + "</g>").join("")}`;
  const assis = l21 > 0.9;
  const dedans = `${cielOr("pt", t)}
    <rect x="-160" y="640" width="1040" height="440" fill="#f2e2b8"/>
    ${[-40, 160, 560, 760].map((x) => colonne(x, 700, 420, 40, "#fbf3dc", "#e6d4a8")).join("")}
    <path d="M-40 290Q60 340 160 290M160 290Q360 240 560 290M560 290Q660 340 760 290" stroke="#e0b84e" stroke-width="10" fill="none"/>
    ${arbreVie(360, 700, 1.05, t, 1)}
    ${[["samaritaine", 70], ["pierre", 150], ["paul", 230], ["onesime", 300], ["mere", 430], ["fils", 495], ["veuve", 570], ["gaius", 650]].map(([q, x], i) => place({ qui: q, brasAvant: assis ? 60 : 40, bouche: Math.sin(t * 3 + i * 2) > 0.3 && !assis ? "parle" : "sourire", yeux: yeuxDe(ctx, i + 1), regard: assis ? "haut" : undefined, tete: assis ? -6 : i % 2 ? 3 : -3 }, x, 880, 0.58, x < 360 ? 1 : -1)).join("")}
    <rect x="-160" y="740" width="1040" height="22" rx="4" fill="#fffaf0"/><rect x="-160" y="762" width="1040" height="120" fill="#f8f0dc"/><path d="M-160 762h1040" stroke="#e0b84e" stroke-width="5"/>
    ${[40, 120, 200, 270, 460, 530, 600, 680].map((x, i) => `<ellipse cx="${x}" cy="742" rx="22" ry="7" fill="#e8d8b0"/>${i % 2 ? `<path d="M${x + 14} 740l4 -22h12l4 22z" fill="#d9b24a"/>` : `<ellipse cx="${x}" cy="736" rx="14" ry="6" fill="#c9883e"/>`}`).join("")}
    ${halo("pt-v", 365, 760, 120, "#fff6c8", 0.4 + entre(l20, 3.4, 0.8) * 0.5)}
    <ellipse cx="365" cy="743" rx="30" ry="9" fill="#fffaf0" stroke="${OR}" stroke-width="3"/><path d="M394 742l4 -26h14l4 26z" fill="#e0b84e"/>
    <g transform="translate(365 ${1000 + entre(l20, 5.4, 0.8) * 40}) scale(${1 + entre(l20, 5.4, 0.8) * 0.12})"><rect x="-60" y="-100" width="120" height="16" rx="4" fill="#a8784a"/><rect x="-52" y="-84" width="14" height="84" fill="#7a5535"/><rect x="38" y="-84" width="14" height="84" fill="#7a5535"/>
      <rect x="-54" y="-200" width="14" height="100" fill="#7a5535"/><rect x="40" y="-200" width="14" height="100" fill="#7a5535"/><rect x="-54" y="-200" width="108" height="16" rx="4" fill="#a8784a"/></g>
    ${l21 > 0 ? `${halo("pt-f", 360, 200, 600, "#ffffff", 0.7 * entre(l21, 1.0, 2.0))}${rayons(360, 120, t, "#ffffff", 18, 0.2 * entre(l21, 2.5, 1.5), 1300)}` : ""}`;
  return `${passe < 1 ? `<g transform="translate(360 ${660 + bob}) scale(${z.toFixed(3)}) translate(-360 -660)">${dehors}</g>` : ""}
    ${passe > 0 ? `<g opacity="${passe.toFixed(3)}">${dedans}</g>` : ""}
    ${passe > 0 && passe < 1 ? `<rect x="-160" y="-100" width="1040" height="1180" fill="#ffffff" opacity="${(Math.sin(passe * Math.PI) * 0.9).toFixed(2)}"/>` : ""}`;
};
HUD.pov = (ctx) => {
  const l20 = LG(ctx, 22), l21 = LG(ctx, 23);
  return `${etiquette(360, 380, "les portes sont ouvertes", fen(l20, 0.2, 1.3), { couleur: "#5a3a00", fond: OR_C })}
    ${etiquette(360, 820, "une place vide", fen(l20, 3.4, 5.3), { taille: 22 })}
    ${parole(360, 820, "pour vous", entre(l20, 5.45, 0.35) * (1 - entre(l21, 0.6, 0.4)), 28)}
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
  return `${cielOr("no", t)}
    <rect x="-160" y="660" width="1040" height="420" fill="#f2e2b8"/>
    ${[-40, 160, 560, 760].map((x) => colonne(x, 700, 420, 40, "#fbf3dc", "#e6d4a8")).join("")}
    <path d="M-40 290Q60 340 160 290M160 290Q360 240 560 290M560 290Q660 340 760 290" stroke="#e0b84e" stroke-width="10" fill="none"/>
    ${[60, 360, 660].map((x, i) => `<path d="M${x - 90} 320q90 50 180 0" stroke="#6ab85a" stroke-width="12" fill="none"/>${[0, 1, 2, 3].map((k) => `<circle cx="${x - 66 + k * 44}" cy="${344 - (k === 1 || k === 2 ? 8 : 0)}" r="9" fill="${["#e8584a", "#f2a23a", "#b85ad8", "#5ab8e8"][(k + i) % 4]}"/>`).join("")}`).join("")}
    ${halo("no-a", 360, 600, 150, "#ffffff", 0.7)}
    <rect x="300" y="610" width="120" height="30" rx="6" fill="#e0b84e"/>${brebis(360, 612, 0.55, 1)}
    <rect x="-160" y="700" width="1040" height="18" rx="4" fill="#fffaf0"/><rect x="-160" y="718" width="1040" height="70" fill="#f8f0dc"/><path d="M-160 718h1040" stroke="#e0b84e" stroke-width="5"/>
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

function palmier(x, y, t) {
  const b = Math.sin(t * 1.4) * 4;
  return `<path d="M${x} ${y}q-10 -140 10 -280" stroke="#8a6a44" stroke-width="16" fill="none"/>
    ${[-150, -110, -60, -20, 30, 80].map((a, i) => `<path d="M${x + 10} ${y - 280}q${Math.cos((a * Math.PI) / 180) * 70} ${Math.sin((a * Math.PI) / 180) * 70 - 20 + b} ${Math.cos((a * Math.PI) / 180) * 120} ${Math.sin((a * Math.PI) / 180) * 120 + 40 + b}" stroke="${i % 2 ? "#4f7a3a" : "#5e8a44"}" stroke-width="14" fill="none" stroke-linecap="round"/>`).join("")}`;
}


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
