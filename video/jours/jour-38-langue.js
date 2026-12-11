// Jour 38 (variante) — « Un petit feu » (Jacques 3), racontée par une villageoise

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const OR = "#e0b84e", OR_C = "#f6d77a";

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
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x} ${y + (1 - a) * 12})">
    ${o.vers ? `<path d="M0 0L${o.vers[0]} ${o.vers[1]}" stroke="${o.trait || "#fff6df"}" stroke-width="3" stroke-dasharray="6 6"/><circle cx="${o.vers[0]}" cy="${o.vers[1]}" r="6" fill="${o.trait || "#fff6df"}"/>` : ""}
    <rect x="${-l / 2}" y="-24" width="${l}" height="44" rx="22" fill="${o.fond || "#fffaf0"}" opacity=".95"/>
    <text x="0" y="6" text-anchor="middle" ${SANS} font-weight="700" font-size="${o.taille || 22}" fill="${o.couleur || "#024542"}">${texte}</text></g>`;
}
/** Bulle de parole (avec une queue vers le bas). */
function bulle(x, y, texte, s, a, o = {}) {
  if (a <= 0) return "";
  const l = texte.length * 11 + 34;
  x = clamp(x, (l / 2) * s + 14, 706 - (l / 2) * s);
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})">
    <rect x="${-l / 2}" y="-30" width="${l}" height="44" rx="20" fill="${o.fond || "#fffaf0"}" stroke="${o.trait || "#c9b48a"}" stroke-width="2"/>
    <path d="M-8 13l-4 16l18 -16z" fill="${o.fond || "#fffaf0"}"/>
    <text x="0" y="0" text-anchor="middle" ${SANS} font-weight="700" font-size="19" fill="${o.couleur || "#3a2a1e"}">${texte}</text></g>`;
}
/** Le puits du village. */
function puits(x, y, s, t) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="4" rx="120" ry="18" fill="#000" opacity=".2"/>
    <path d="M-100 0v-90h200v90z" fill="#b8a07a"/><ellipse cx="0" cy="-90" rx="100" ry="22" fill="#cbb48c"/><ellipse cx="0" cy="-90" rx="80" ry="15" fill="#2a2018"/>
    ${[0, 1, 2].map((r) => Array.from({ length: 5 }, (_, k) => `<path d="M${-100 + k * 40 + (r % 2) * 20} ${-60 + r * 30}v28" stroke="#9a845e" stroke-width="3"/>`).join("") + `<path d="M-100 ${-62 + r * 30}h200" stroke="#9a845e" stroke-width="2"/>`).join("")}
    <path d="M-86 -90v-140M86 -90v-140" stroke="#6b4a30" stroke-width="12"/><path d="M-100 -226h200" stroke="#7a5535" stroke-width="14"/>
    <path d="M0 -226v${96 + Math.sin(t) * 6}" stroke="#a8875a" stroke-width="3"/><path d="M-16 ${-130 + Math.sin(t) * 6}h32l-4 30h-24z" fill="#8a6a44"/>
  </g>`;
}
function ruelle(t, p, soir = 0) {
  const m = teinte("#efe0c2", "#c49a7a", soir), o = teinte("#d9c4a0", "#9a7a62", soir);
  return [[-170, 520, 170, 190], [10, 470, 150, 240], [170, 540, 130, 170], [310, 480, 170, 230], [490, 530, 150, 180], [650, 470, 200, 240]]
    .map(([x, y, w, h], i) => maison(x, y, w, h, { toitPlat: i % 2 === 0, fenetres: i % 3 === 1 ? 1 : 2, mur: m, ombreMur: o, allume: soir > 0.5 ? 0.85 : 0 })).join("");
}
/** Cheval de profil, tourné vers la droite ; pieds à (0, 0). */
function cheval(x, y, s, t, marche) {
  const ph = marche ? t * 3.6 : 0;
  const jambe = (jx, k, c) => { const a = marche ? Math.sin(ph + k * Math.PI) * 18 : 0, lv = marche ? Math.max(0, Math.sin(ph + k * Math.PI)) * 10 : 0;
    return `<path d="M${jx} -170L${jx + a * 0.3} -90L${jx + a} ${-lv}" stroke="${c}" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="${jx + a - 12}" y="${-lv - 8}" width="26" height="12" rx="3" fill="#3a2a1e"/>`; };
  const hoche = marche ? Math.sin(ph * 2) * 3 : 0;
  return `<ellipse cx="${x}" cy="${y + 2}" rx="${150 * s}" ry="${14 * s}" fill="#000" opacity=".2"/>
    <g transform="translate(${x} ${y}) scale(${s})">
      ${jambe(-90, 1, "#6a3f22")}${jambe(80, 0, "#6a3f22")}
      <path d="M-150 -200q-30 30 -20 110q8 -40 26 -70z" fill="#2a1a12"/>
      <ellipse cx="0" cy="-200" rx="150" ry="64" fill="#8a5230"/>
      <path d="M-120 -230q120 -30 240 0" stroke="#a8683e" stroke-width="10" fill="none" opacity=".6"/>
      <g transform="rotate(${hoche} 110 -230)">
        <path d="M80 -240q30 -60 70 -120l50 10q-10 60 -30 120z" fill="#8a5230"/>
        <path d="M150 -370q40 -20 70 10l44 70q4 20 -16 24l-30 2q-30 -10 -56 -40z" fill="#8a5230"/>
        <path d="M76 -244q20 -70 66 -126l14 2q-40 50 -60 126z" fill="#2a1a12"/>
        <path d="M158 -372l-6 -34l20 24z" fill="#6a3f22"/>
        <circle cx="200" cy="-336" r="5" fill="#1a1010"/><circle cx="252" cy="-294" r="3" fill="#2a1a12"/>
        <path d="M190 -360l56 64M196 -320h40" stroke="#4a2a18" stroke-width="4" fill="none"/>
        <circle cx="236" cy="-300" r="9" fill="none" stroke="#c9cdd2" stroke-width="5"/>
      </g>
      ${jambe(-60, 0, "#7a4a2a")}${jambe(110, 1, "#7a4a2a")}
      <path d="M-70 -262q60 -10 120 0l6 70q-66 12 -132 0z" fill="#a3243a"/><path d="M-76 -192q66 12 132 0" stroke="${OR}" stroke-width="5" fill="none"/>
    </g>`;
}

// ---------------------------------------------------------------- 1. Au puits du village
SCENES.puits = (ctx) => {
  const t = ctx.t, l1 = t - ctx.ligneDebut(1);
  const chuchote = l1 > 0;
  const simon = entre(l1, 0.6, 0.8);
  return `${ciel("pu", [[0, "#8ab8e0"], [0.6, "#d6e8ee"], [1, "#f4e4c0"]])}
    ${astre("pu-s", 120, 180, 36, "#fff6d8", "#ffe3a0", 0.5)}
    ${nuages(t, [[200, 140, 0.5, 3, 0.85], [620, 220, 0.4, 4, 0.7]], "#ffffff", "#e3ecf2")}
    ${oiseaux(t, 3, 220, "#5a4a3a", 24, 0.7)}
    ${collines(470, 24, "#c7b48a", 3)}
    ${ruelle(t, "pu")}
    ${dallage(700, 1080, "#d8c4a0", "#b8a27e")}
    ${olivier(760, 760, 0.9, t)}
    ${simon > 0 ? `<g opacity="${simon}">${place({ qui: "simon", brasAvant: 14, pas: t * 4, bouche: "grave", yeux: yeuxDe(ctx, 6) }, 520 + l1 * 30, 720, 0.42, 1)}</g>` : ""}
    ${puits(360, 860, 0.9, t)}
    ${place({ qui: "soeur2", objet: "cruche", brasAvant: 30, bouche: "sourire", yeux: yeuxDe(ctx, 3) }, 560, 900, 0.78, -1)}
    ${place({ qui: "voisine", brasAvant: chuchote ? 20 : 30, bouche: chuchote ? (l1 > 3 ? "o" : "grave") : "sourire", yeux: chuchote && l1 > 3 ? "surpris" : yeuxDe(ctx, 2), tete: chuchote ? -6 : 0 }, 300, 985, 0.92, -1)}
    ${place({ qui: "bavarde", brasAvant: chuchote ? 118 : 26, brasArriere: 12, bouche: boucheDe(ctx, "femme", "sourire"), yeux: yeuxDe(ctx, 1), tete: chuchote ? 8 : 0 }, 150, 990, 0.95, 1)}
    ${chuchote ? bulle(300, 590, "Simon… tard… chez le marchand…", 0.9, entre(l1, 1.0, 0.4) * (1 - entre(l1, 6.2, 0.4))) : ""}`;
};
HUD.puits = () => vignette("pu", 0.35);

// ---------------------------------------------------------------- 2. De bouche en bouche
SCENES.rumeur = (ctx) => {
  const t = ctx.t, l = t - ctx.fxDebut("rumeur");
  const soir = entre(l, 5.4, 1.4);
  const paires = [[150, 980, 0.72, "voisine", "aieule"], [300, 700, 0.42, "villageois", "voisin"], [560, 700, 0.42, "soeur", "eunice"], [600, 990, 0.72, "marchand", "frere"]];
  const textes = ["Simon sortait tard…", "Simon cache quelque chose !", "Simon a volé le marchand !", "SIMON EST UN VOLEUR !"];
  const k = Math.min(3, Math.floor(clamp((l - 0.4) / 1.6) * 4));
  const hk = clamp(((l - 0.4) / 1.6 * 4) - k);
  const tard = entre(l, 6.4, 0.5);
  return `${ciel("ru", [[0, teinte("#8ab8e0", "#3a3a6a", soir)], [0.6, teinte("#d6e8ee", "#e08a6a", soir)], [1, teinte("#f4e4c0", "#f6b46a", soir)]])}
    ${collines(470, 24, teinte("#c7b48a", "#8a6a5a", soir), 3)}
    ${ruelle(t, "ru", soir)}
    ${dallage(700, 1080, teinte("#d8c4a0", "#a8886a", soir), teinte("#b8a27e", "#8a6a50", soir))}
    ${eclairage("ru-e", [mix(1, 0.95, soir), mix(1, 0.78, soir), mix(1, 0.74, soir)], 1)}
    ${eclaire("ru-e", paires.map(([x, y, s, a, b], i) => place({ qui: a, brasAvant: i === k ? 118 : 24, bouche: i <= k ? "parle" : "grave", yeux: yeuxDe(ctx, i), tete: 6 }, x - 70 * s, y, s, 1) + place({ qui: b, brasAvant: 20, bouche: i < k ? "o" : "grave", yeux: i < k ? "surpris" : yeuxDe(ctx, i + 4) }, x + 70 * s, y, s, -1)).join("") +
      (tard > 0 ? `<g opacity="${tard}">${place({ qui: "simon", brasAvant: 8, bouche: "triste", sourcils: "triste", yeux: "ouverts", regard: "bas", tete: 10 }, 360, 860, 0.62, 1)}</g>` : ""))}
    ${paires.map(([x, y, s], i) => i < k ? bulle(x, y - 450 * s - 20, textes[i], 0.6 + i * 0.12, 0.55 * (1 - tard * 0.6)) : "").join("")}
    ${l > 0.4 ? bulle(paires[k][0], paires[k][1] - 450 * paires[k][2] - 20, textes[k], (0.7 + k * 0.18) * (0.6 + 0.4 * lisse(hk * 3)), lisse(hk * 4), k === 3 ? { fond: "#a3243a", couleur: "#fff", trait: "#7a1a2a" } : {}) : ""}
    ${tard > 0 ? Array.from({ length: 7 }, (_, i) => bulle(80 + i * 95, 520 + (i % 2) * 70 + Math.sin(t * 2 + i) * 6, "voleur !", 0.6, tard * 0.9, { fond: "#a3243a", couleur: "#fff", trait: "#7a1a2a" })).join("") : ""}`;
};
HUD.rumeur = () => vignette("ru", 0.4);

// ---------------------------------------------------------------- 3. Titre
SCENES.titre = (ctx) => {
  const t = ctx.t;
  return `<defs><radialGradient id="ti-f" cx=".5" cy=".7" r=".7"><stop offset="0" stop-color="#4a2a18"/><stop offset="1" stop-color="#120a06"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#ti-f)"/>
    ${halo("ti-h", 360, 790, 220, "#ff8a2a", 0.5)}
    ${poussiere(t, 40, "#ffb04a", [200, 300, 320, 520], 30, 4)}
    ${flamme(360, 830, 3.2, t, 1)}${flamme(336, 836, 1.8, t, 3)}${flamme(386, 836, 2, t, 5)}
    <path d="M320 840l80 -8M326 846l70 6" stroke="#3a2214" stroke-width="10" stroke-linecap="round"/>`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.35, 0.7), b = entre(ctx.lt, 0.9, 0.7), c = entre(ctx.lt, 1.6, 0.7);
  return `${vignette("ti", 0.5)}
    <text x="360" y="${380 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="86" fill="#fff6df" opacity="${a}">Un petit</text>
    <text x="360" y="${478 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="100" fill="#f6a24a" opacity="${b}">feu</text>
    <g opacity="${c}"><path d="M260 520h200" stroke="#f6c75a" stroke-width="2"/>
      <text x="360" y="556" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="4" fill="#f3e2c8">JACQUES 3</text></g>`;
};

// ---------------------------------------------------------------- 4. Le mors
SCENES.cheval = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(4);
  const avance = l * 22;
  const mors = entre(l, 1.2, 0.6);
  const hx = 260 + avance, s = 0.95;
  return `${ciel("ch", [[0, "#7fb0dc"], [0.6, "#cfe4f0"], [1, "#eef0d0"]])}
    ${nuages(t, [[100, 160, 0.5, 4, 0.85], [560, 120, 0.45, 3, 0.7]], "#ffffff", "#e3ecf2")}
    ${collines(560, 30, "#9ab87a", 3)}${collines(680, 20, "#86a865", 8)}
    <rect x="-160" y="760" width="1040" height="320" fill="#8aa860"/>
    <path d="M-160 940Q300 900 880 920" stroke="#c9b48a" stroke-width="90" fill="none"/>
    ${herbes(1060, 30, t, "#5d7a3f", "#f2e8a0", 2)}
    ${cheval(hx, 950, s, t, true)}
    ${place({ qui: "frere", assis: true, brasAvant: 60 + Math.sin(t * 3) * 4, bouche: "sourire", yeux: yeuxDe(ctx, 1) }, hx - 20 * s, 950 - 250 * s + 96 * 0.62, 0.62, 1)}
    <path d="M${hx + 34} ${950 - 250 * s - 112}Q${hx + 150} ${950 - 300 * s} ${hx + 236 * s} ${950 - 300 * s}" stroke="#4a2a18" stroke-width="3" fill="none"/>
    ${halo("ch-m", hx + 236 * s, 950 - 300 * s, 70, "#fff6c8", 0.8 * mors)}
    ${etiquette(hx + 236 * s, 950 - 300 * s - 90, "le mors", mors, { vers: [0, 70] })}`;
};
HUD.cheval = () => vignette("ch", 0.35);

// ---------------------------------------------------------------- 5. Le gouvernail
SCENES.bateau = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(5);
  const rot = Math.sin(t * 1.1) * 3, dy = Math.sin(t * 1.3) * 8;
  const gouv = entre(l, 4.5, 0.6);
  return `${ciel("ba", [[0, "#2a3448"], [0.5, "#5a6a80"], [1, "#9aa8b4"]])}
    ${nuages(t * 3, [[-40, 120, 1.2, 8, 0.9], [360, 80, 1.4, 6, 0.85], [760, 160, 1.2, 9, 0.8]], "#6a7488", "#4a5468")}
    ${Array.from({ length: 12 }, (_, i) => { const y = ((hasard(i) * 600 + t * 260) % 640) + 100, x = ((hasard(i + 3) * 1100 - t * 300) % 1100 + 1100) % 1100 - 160; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}h${60 + hasard(i) * 60}" stroke="#d8e0ea" stroke-width="2" opacity=".35"/>`; }).join("")}
    ${mer("ba", 680, t, "#3a6a8a", "#1e4060", "#c8e0f0")}
    <g transform="translate(420 ${700 + dy}) rotate(${rot})">
      <path d="M-260 -80H240Q220 10 160 30H-200Q-250 0 -260 -80z" fill="#6b4426"/>
      <path d="M-260 -80H240" stroke="#4a2c16" stroke-width="10"/>${[0, 1, 2].map((k) => `<path d="M-250 ${-56 + k * 26}H${230 - k * 20}" stroke="#5a3820" stroke-width="3"/>`).join("")}
      <path d="M-270 -80q-10 -50 30 -60h40v60z" fill="#7a5030"/><path d="M230 -80q30 -30 50 -70l10 6q-14 44 -50 68z" fill="#7a5030"/>
      <path d="M-10 -80V-500" stroke="#5a3820" stroke-width="14"/><path d="M-170 -460H150" stroke="#5a3820" stroke-width="10"/>
      <path d="M-160 -455Q${-20 + Math.sin(t * 2) * 10} -330 -160 -140H140Q${10 + Math.sin(t * 2) * 10} -330 140 -455z" fill="#efe2c4"/>
      <path d="M-150 -300H130" stroke="#a3243a" stroke-width="18" opacity=".8"/>
      <path d="M-10 -500l60 16l-60 16z" fill="#a3243a"/>
      ${place({ qui: "frere", brasAvant: 70, brasArriere: 50, bouche: "grave", yeux: yeuxDe(ctx, 1), tete: -4 }, -200, -80, 0.36, 1)}
      <path d="M-226 -110L-300 60" stroke="#8a5a30" stroke-width="12" stroke-linecap="round"/><path d="M-300 60l-14 50l30 -6z" fill="#8a5a30"/>
      ${halo("ba-g", -290, 50, 80, "#fff6c8", 0.8 * gouv)}
    </g>
    ${Array.from({ length: 8 }, (_, i) => `<path d="M${(-160 + i * 140 + Math.sin(t + i) * 30).toFixed(1)} ${760 + (i % 3) * 30}q30 -24 60 0q-30 -10 -60 0z" fill="#e8f4fa" opacity=".6"/>`).join("")}
    ${etiquette(240, 560, "le gouvernail", gouv, { vers: [-110, 170] })}`;
};
HUD.bateau = () => vignette("ba", 0.45);

// ---------------------------------------------------------------- 6. Le feu dans la forêt
SCENES.feu = (ctx) => {
  const t = ctx.t, tE = ctx.fxDebut("etincelle") + 5.8, le = t - tE;
  const sx = 300, sy = 900;
  const arbres = [];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) {
    const x = -140 + k * 120 + (r % 2) * 60 + (hasard(k + r * 9) - 0.5) * 40, y = 540 + r * 110 + hasard(k * 3 + r) * 20;
    arbres.push([x, y, r, k]);
  }
  arbres.sort((a, b) => a[1] - b[1]);
  const brule = ([x, y]) => clamp((le * 260 - Math.hypot(x - sx, (y - sy) * 1.4)) / 160);
  const embrase = clamp(le / 6);
  const etin = le < 0 && le > -2.2;
  const eu = clamp((le + 2.2) / 2.2);
  return `${ciel("fe", [[0, teinte("#5a7aa8", "#2a0e0a", embrase)], [0.6, teinte("#c8d8e0", "#a8301a", embrase)], [1, teinte("#e8e0c0", "#f08a2a", embrase)]])}
    ${collines(500, 30, teinte("#6a8a5a", "#3a1a14", embrase), 3)}
    ${halo("fe-g", 360, 760, 700, "#ff6a1a", 0.6 * embrase)}
    ${arbres.map(([x, y, r, k], i) => { const b = brule([x, y]); const s = 0.6 + r * 0.14;
      const arbre = k % 3 === 0 ? cypres(x, y, 200 * s, teinte("#2f4a32", "#1a0e0a", b), teinte("#41623f", "#2a1410", b), t, i) : olivier(x, y, s, t, teinte("#5d7a45", "#2a1410", b), teinte("#7d9461", "#3a1a14", b), "#4a3020");
      return arbre + (b > 0 ? [0, 1, 2, 3].map((j) => flamme(x + (hasard(i * 4 + j) - 0.5) * 80 * s, y - (40 + hasard(i + j) * 120) * s, (1.6 + b * 2.4) * s, t, i * 3 + j)).join("") : ""); }).join("")}
    ${embrase > 0 ? fumee("fe-f", 300, 500, t, { h: 600, larg: 120, op: 0.5 * embrase, couleur: "#3a2a2a", v: 0.12, vent: 0.4, flou: 20 }) : ""}
    ${embrase > 0 ? poussiere(t, 60, "#ffb04a", [-100, 200, 900, 800], 40, 6) : ""}
    ${etin ? `${halo("fe-e", mix(120, sx, eu), mix(600, sy, eu) + Math.sin(eu * 9) * 20, 40, "#ffcf5a", 0.9)}<circle cx="${mix(120, sx, eu)}" cy="${mix(600, sy, eu) + Math.sin(eu * 9) * 20}" r="5" fill="#fff2b0"/>` : ""}
    ${le > 0 && le < 1.5 ? flamme(sx, sy, 1 + le * 2, t, 9) : ""}`;
};
HUD.feu = () => vignette("fe", 0.5);

// ---------------------------------------------------------------- 7. Les plumes au vent
SCENES.plumes = (ctx) => {
  const t = ctx.t, l = t - ctx.fxDebut("plumes");
  const ouvre = l - 6.8, cours = entre(l, 8.1, 0.6);
  const ox = 395, oy = 800;
  const plumes = ouvre > 0 ? Array.from({ length: 160 }, (_, i) => {
    const d = ouvre - hasard(i) * 0.8;
    if (d <= 0) return "";
    const x = ox + d * (120 + hasard(i + 1) * 260) + Math.sin(d * 2 + i) * 30 - hasard(i + 2) * 200 * Math.min(1, d);
    const y = oy - d * (40 + hasard(i + 3) * 120) + Math.sin(d * 1.6 + i * 2) * 40 + d * d * 8 * hasard(i + 4);
    const r = (d * 120 + i * 37) % 360;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)}) scale(${(0.7 + hasard(i + 5) * 0.6).toFixed(2)})"><path d="M0 -12q8 8 0 24q-8 -16 0 -24z" fill="#fffdf6" stroke="#d8d0c0" stroke-width="1"/><path d="M0 -12v26" stroke="#c9bca4" stroke-width="1"/></g>`;
  }).join("") : "";
  const hx = mix(330, 520, cours) + (cours > 0 ? Math.sin(t * 4) * 20 : 0);
  return `${ciel("pl", [[0, "#7a9ac0"], [0.6, "#c8d8e4"], [1, "#e8e4d0"]])}
    ${nuages(t * 2, [[60, 140, 0.6, 6, 0.85], [500, 100, 0.5, 5, 0.75]], "#ffffff", "#dfe6ee")}
    ${Array.from({ length: 8 }, (_, i) => { const x = ((i * 160 + t * 220) % 1100) - 160; return `<path d="M${x.toFixed(1)} ${200 + i * 50}q40 -12 80 0t80 0" stroke="#ffffff" stroke-width="3" fill="none" opacity=".35"/>`; }).join("")}
    ${collines(700, 20, "#9aa878", 4)}
    <g opacity=".85">${[[460, 760, 90, 60], [560, 740, 110, 70], [690, 770, 90, 50], [800, 750, 100, 60]].map(([x, y, w, h]) => maison(x, y, w, h, { toitPlat: true, fenetres: 1 })).join("")}</g>
    <path d="M-160 1080V860Q100 760 360 800T880 900V1080z" fill="#7d9a58"/>
    ${herbes(1060, 30, t * 2, "#5d7a3f", null, 4)}
    ${place({ qui: "ancien", brasAvant: l > 5.2 && l < 7 ? 90 : 20, bouche: l > 5.2 && l < 8.2 ? "parle" : "grave", yeux: yeuxDe(ctx, 2) }, 140, 960, 0.86, 1)}
    ${place({ qui: "voisin", brasAvant: cours > 0 ? 110 + Math.sin(t * 8) * 20 : 70, brasArriere: cours > 0 ? 100 : 40, pas: cours > 0 && cours < 1 ? t * 6 : undefined, bouche: cours > 0 ? "o" : "grave", yeux: cours > 0 ? "surpris" : yeuxDe(ctx, 1), regard: cours > 0 ? "haut" : undefined }, hx, 960, 0.9, 1)}
    ${ouvre < 0.3 ? `<g transform="translate(${ox} ${oy})"><rect x="-44" y="-28" width="88" height="56" rx="18" fill="#fffaf0" stroke="#d8cdb8" stroke-width="3"/><path d="M-30 -10q30 10 60 0" stroke="#e8e0d0" stroke-width="3" fill="none"/></g>` : `<g transform="translate(${ox} ${oy + 40}) rotate(30)"><path d="M-40 -14h80l-10 28h-60z" fill="#f2ece0"/></g>`}
    ${plumes}
    ${etiquette(470, 470, "Impossible !", entre(l, 10.1, 0.4), { couleur: "#fff", fond: "#a3243a" })}`;
};
HUD.plumes = () => vignette("pl", 0.35);

// ---------------------------------------------------------------- 8. Au marché
SCENES.marche = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(9);
  const partout = entre(l, 5.6, 0.6);
  const etal = (x, c1, c2, fruits) => `<g><path d="M${x - 90} 620l-10 -40h200l-10 40z" fill="${c1}"/>${[0, 1, 2, 3, 4].map((k) => `<path d="M${x - 92 + k * 40} 620l-8 -40h20l8 40z" fill="${c2}"/>`).join("")}
    <path d="M${x - 80} 620v140M${x + 80} 620v140" stroke="#6b4a30" stroke-width="8"/><rect x="${x - 100}" y="740" width="200" height="24" fill="#7a5535"/>
    ${Array.from({ length: 9 }, (_, k) => `<circle cx="${x - 80 + k * 20}" cy="${732 - (k % 2) * 8}" r="11" fill="${fruits[k % fruits.length]}"/>`).join("")}</g>`;
  const gens = [["voisine", 80, 860, 0.62, -1], ["villageois", 600, 860, 0.62, -1], ["eunice", 690, 880, 0.66, -1], ["marchand", 420, 820, 0.55, -1], ["aieule", -40, 880, 0.66, 1]];
  return `${ciel("mc", [[0, "#8ab8e0"], [0.6, "#d6e8ee"], [1, "#f4e4c0"]])}
    ${ruelle(t, "mc")}
    ${dallage(700, 1080, "#d8c4a0", "#b8a27e")}
    ${etal(140, "#a3243a", "#f2e2c4", ["#e8a43a", "#c0392b", "#f2c84a"])}${etal(560, "#2f6f7a", "#f2e2c4", ["#6a8a3a", "#8e44ad", "#a8c84a"])}
    ${gens.map(([q, x, y, s, sens], i) => place({ qui: q, brasAvant: partout > 0 && i % 2 ? 118 : 20, bouche: partout > 0 ? "parle" : "grave", yeux: yeuxDe(ctx, i), tete: sens * 8, regard: partout > 0 ? undefined : "bas" }, x, y, s, sens)).join("")}
    ${place({ qui: "simon", brasAvant: 6, brasArriere: 6, pas: l < 3 ? t * 2.5 : undefined, bouche: "triste", sourcils: "triste", yeux: "ouverts", regard: "bas", tete: 12 }, 330 + Math.min(l, 3) * 30, 930, 0.88, 1)}
    ${place({ qui: "bavarde", brasAvant: 70, brasArriere: 10, bouche: boucheDe(ctx, "femme", "triste"), sourcils: "triste", yeux: yeuxDe(ctx, 1) }, 120, 1020, 0.98, 1)}
    ${partout > 0 ? [[90, 520], [610, 520], [700, 540], [420, 500], [-30, 540], [250, 600], [520, 620]].map(([x, y], i) => bulle(x, y + Math.sin(t * 2 + i) * 6, ["voleur…", "Simon…", "il paraît…", "chut…", "c'est vrai ?", "voleur !", "on dit que…"][i], 0.7, partout * 0.95)).join("") : ""}`;
};
HUD.marche = () => vignette("mc", 0.4);

// ---------------------------------------------------------------- 9. Bénir et maudire
SCENES.bouche = (ctx) => {
  const t = ctx.t, l = t - ctx.fxDebut("maudire");
  const m = entre(l, 2.4, 0.5), split = entre(l, 5.6, 0.7), non = entre(l, 9.2, 0.6);
  const prie = (dx, sc) => `${halo("bo-p" + dx, 360 + dx, 560, 380 * sc, "#fff2c0", 0.7)}${rayons(360 + dx, 420, t, "#fff3c4", 12, 0.14)}
    ${place({ qui: "voisin", brasAvant: 150, brasArriere: 140, bouche: "sourire", yeux: "fermes", regard: "haut", tete: -10 }, 360 + dx, 960, 0.95 * sc, 1)}`;
  const crie = (dx, sc) => `${halo("bo-c" + dx, 360 + dx, 560, 380 * sc, "#ff3a2a", 0.4)}
    ${place({ qui: "frere", brasAvant: 30, bouche: "triste", sourcils: "triste", yeux: "surpris", tete: 8 }, 520 + dx * 0.6, 960, 0.86 * sc, -1)}
    ${place({ qui: "voisin", brasAvant: 100 + Math.sin(t * 9) * 8, brasArriere: 30, bouche: Math.sin(t * 14) > 0 ? "o" : "parle", sourcils: "triste", yeux: "ouverts", tete: -4 }, 260 + dx * 0.6, 960, 0.95 * sc, 1)}
    ${[0, 1, 2].map((k) => `<path d="M${330 + dx * 0.6 + k * 8} ${680 - k * 26}l26 -8l-10 14l30 -8" stroke="#d8301a" stroke-width="5" fill="none" stroke-linecap="round" opacity="${0.6 + 0.4 * Math.sin(t * 10 + k)}"/>`).join("")}`;
  return `<rect x="-160" y="-100" width="1040" height="1180" fill="${teinte("#e8c98a", "#5a1a14", m * (1 - split))}"/>
    ${murEnduit(-160, 100, 1040, 760, teinte("#d8c4a0", "#7a3a2a", m * (1 - split)), teinte("#c4ad84", "#6a2a20", m * (1 - split)), 17)}
    ${dallage(860, 1080, "#b8a27e", "#9a845e")}
    ${split < 1 ? `<g opacity="${1 - split}">${(m < 1 ? `<g opacity="${1 - m}">${prie(0, 1)}</g>` : "") + (m > 0 ? `<g opacity="${m}">${crie(0, 1)}</g>` : "")}</g>` : ""}
    ${split > 0 ? `<g opacity="${split}">
      <defs><clipPath id="bo-g"><rect x="-200" y="-200" width="560" height="1400"/></clipPath><clipPath id="bo-d"><rect x="360" y="-200" width="600" height="1400"/></clipPath></defs>
      <g clip-path="url(#bo-g)"><rect x="-200" y="-200" width="560" height="1400" fill="#f2dca0"/>${prie(-180, 0.8)}</g>
      <g clip-path="url(#bo-d)" opacity="${1 - non * 0.6}"><rect x="360" y="-200" width="600" height="1400" fill="#6a1e16"/>${crie(240, 0.8)}</g>
      <path d="M360 -100V1100" stroke="${OR_C}" stroke-width="5"/>
      ${etiquette(180, 330, "bénédiction", split, { couleur: "#5a3a00", fond: OR_C })}${etiquette(540, 330, "malédiction", split, { couleur: "#fff", fond: "#a3243a" })}
      ${non > 0 ? `<g opacity="${non}" transform="translate(540 600)"><path d="M-110 -110L110 110M110 -110L-110 110" stroke="#fff" stroke-width="18" stroke-linecap="round" opacity=".85"/></g>` : ""}</g>` : ""}`;
};
HUD.bouche = () => vignette("bo", 0.4);

// ---------------------------------------------------------------- 10. La source
SCENES.source = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(11);
  const amer = entre(l, 2.6, 0.6);
  return `${ciel("so", [[0, "#8ac0e0"], [0.6, "#d8ecf0"], [1, "#eef0d0"]])}
    ${collines(520, 26, "#8aa868", 3)}
    <path d="M100 980q-40 -300 120 -460q140 -120 280 -40q160 100 140 500z" fill="#8a7a6a"/>
    <path d="M160 900q-10 -240 110 -360q110 -90 220 -20" stroke="#a89a88" stroke-width="16" fill="none" opacity=".6"/>
    ${[[150, 560], [520, 520], [600, 700]].map(([x, y], i) => `<path d="M${x} ${y}q20 -40 40 0q-20 -10 -40 0z" fill="#5d8a3f"/><path d="M${x + 10} ${y}q-10 -50 30 -60" stroke="#4a7a30" stroke-width="5" fill="none"/>`).join("")}
    <path d="M340 600q-30 0 -36 30" stroke="#6a5a4a" stroke-width="20" fill="none"/>
    ${Array.from({ length: 12 }, (_, i) => { const ph = ((t * 1.4 + i / 12) % 1); return `<circle cx="${(300 + ph * 10 + Math.sin(i) * 4).toFixed(1)}" cy="${(630 + ph * 260).toFixed(1)}" r="${(9 - ph * 3).toFixed(1)}" fill="#bfeaf8" opacity=".85"/>`; }).join("")}
    <path d="M296 630q6 130 14 260" stroke="#9ad8f0" stroke-width="14" fill="none" opacity=".8"/>
    <ellipse cx="320" cy="930" rx="230" ry="50" fill="#5ab0d0"/><ellipse cx="320" cy="924" rx="200" ry="38" fill="#8ad0e8"/>
    ${[0, 1, 2].map((k) => `<ellipse cx="310" cy="926" rx="${((t * 40 + k * 40) % 120) + 10}" ry="${(((t * 40 + k * 40) % 120) + 10) * 0.22}" fill="none" stroke="#e8f8ff" stroke-width="2" opacity="${(1 - ((t * 40 + k * 40) % 120) / 120).toFixed(2)}"/>`).join("")}
    ${herbes(1000, 26, t, "#5d7a3f", "#f2e8a0", 6)}
    ${oiseaux(t, 3, 240, "#3f3a36", 30, 0.8)}
    ${etiquette(230, 360, "eau douce  ✓", entre(l, 1.6, 0.5), { couleur: "#024542", fond: "#d8f4ea" })}
    ${etiquette(500, 440, "eau amère  ✕", amer, { couleur: "#fff", fond: "#7a5a3a" })}`;
};
HUD.source = () => vignette("so", 0.35);

// ---------------------------------------------------------------- 11. Prompt à écouter, lent à parler
SCENES.lent = (ctx) => {
  const t = ctx.t;
  return `${ciel("le", [[0, "#f4c890"], [0.6, "#f8e2b8"], [1, "#f4e4c0"]])}
    ${collines(560, 24, "#c7b48a", 3)}
    ${ruelle(t, "le")}
    ${dallage(700, 1080, "#d8c4a0", "#b8a27e")}
    ${puits(600, 880, 0.75, t)}
    ${place({ qui: "soeur", assis: true, brasAvant: 40 + Math.sin(t * 2) * 10, bouche: boucheDe({ ...ctx, ligneVoix: { voix: "s" } }, "s", "grave"), sourcils: "triste", yeux: yeuxDe(ctx, 2) }, 430, 1000, 0.86, -1)}
    ${place({ qui: "bavarde", assis: true, brasAvant: 30, bouche: "sourire", yeux: yeuxDe(ctx, 1), tete: 6 + Math.sin(t * 2.4) * 3 }, 170, 1000, 0.86, 1)}`;
};
HUD.lent = (ctx) => {
  const l = ctx.t - ctx.ligneDebut(12);
  const jauge = (y, ic, titre, mot, d, v, c) => {
    const a = entre(l, d, 0.4), f = clamp((l - d) * v);
    return a <= 0 ? "" : `<g opacity="${a}" transform="translate(70 ${y})"><rect x="0" y="-36" width="580" height="72" rx="20" fill="#0b1614" opacity=".78"/>
      <g transform="translate(40 0)">${ic}</g>
      <text x="84" y="-6" ${SANS} font-weight="700" font-size="20" fill="#fff">${titre}</text>
      <text x="84" y="20" ${SANS} font-weight="600" font-size="15" letter-spacing="1" fill="${c}">${mot}</text>
      <rect x="300" y="-8" width="250" height="16" rx="8" fill="#ffffff" opacity=".2"/><rect x="300" y="-8" width="${250 * f}" height="16" rx="8" fill="${c}"/></g>`;
  };
  return `${vignette("le", 0.35)}
    ${jauge(400, `<path d="M-6 -20q22 -6 22 18q0 12 -10 16q-6 4 -6 12" stroke="#fff" stroke-width="5" fill="none"/>`, "Écouter", "VITE", 3.8, 3, "#6ad89a")}
    ${jauge(490, `<path d="M-16 -2q16 16 32 0q-16 -14 -32 0z" fill="#fff"/>`, "Parler", "LENTEMENT", 5.5, 0.35, "#f6c75a")}
    ${jauge(580, `<path d="M-18 -4q0 -16 18 -14q16 -10 22 8q10 2 6 14h-42q-6 -2 -4 -8z" fill="#fff"/><path d="M0 12l-6 12h8l-6 12" stroke="#f6c75a" stroke-width="3" fill="none"/>`, "Se mettre en colère", "LENTEMENT", 6.4, 0.3, "#f6a24a")}`;
};

// ---------------------------------------------------------------- 12. Demander pardon, dire la vérité
SCENES.pardon = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(13);
  const puitsV = entre(l, 4.5, 0.7), lum = entre(t, ctx.fxDebut("verite") - 0.5, 1.5);
  const porte = `${murEnduit(-160, -100, 1040, 900, "#e2cfa8", "#cdb790", 41)}
    <path d="M220 800V420q140 -120 280 0v380z" fill="#6b4a30"/><path d="M240 800V430q120 -100 240 0v370z" fill="#2a1a10"/>
    ${dallage(800, 1080, "#c9b48a", "#a8916c")}${olivier(-40, 820, 0.9, t)}
    ${place({ qui: "simon", brasAvant: l > 2.6 ? 50 : 10, bouche: l > 2.6 ? "grave" : "triste", sourcils: "triste", yeux: yeuxDe(ctx, 3), tete: 4 }, 400, 900, 0.86, -1)}
    ${place({ qui: "bavarde", brasAvant: 40, brasArriere: 30, bouche: boucheDe(ctx, "femme", "triste"), sourcils: "triste", yeux: yeuxDe(ctx, 1), regard: "bas", tete: 10 }, 200, 960, 0.95, 1)}`;
  const place2 = `${ciel("pa", [[0, "#8ab8e0"], [0.6, "#e2ecea"], [1, "#f6e4c0"]])}
    ${collines(470, 24, "#c7b48a", 3)}${ruelle(t, "pa")}${dallage(700, 1080, "#d8c4a0", "#b8a27e")}
    ${halo("pa-l", 360, 700, 500, "#fff2c0", 0.5 * lum)}${rayons(360, 420, t, "#fff3c4", 12, 0.12 * lum)}
    ${puits(360, 800, 0.7, t)}
    ${place({ qui: "voisine", brasAvant: lum > 0.5 ? 50 : 20, bouche: lum > 0.5 ? "sourire" : "grave", yeux: yeuxDe(ctx, 4) }, 560, 900, 0.7, -1)}
    ${place({ qui: "soeur2", objet: "cruche", brasAvant: 30, bouche: lum > 0.5 ? "sourire" : "o", yeux: yeuxDe(ctx, 5) }, 660, 920, 0.72, -1)}
    ${place({ qui: "eunice", brasAvant: 20, bouche: lum > 0.5 ? "sourire" : "grave", yeux: yeuxDe(ctx, 6) }, 480, 860, 0.6, -1)}
    ${place({ qui: "simon", brasAvant: lum > 0.5 ? 60 : 14, bouche: lum > 0.5 ? "sourire" : "grave", yeux: yeuxDe(ctx, 3) }, 330 + lum * 20, 990, 0.9, 1)}
    ${place({ qui: "bavarde", brasAvant: lum > 0.5 ? 70 : 60, brasArriere: 30, bouche: boucheDe(ctx, "femme", lum > 0.5 ? "sourire" : "grave"), yeux: yeuxDe(ctx, 1) }, 170, 1000, 0.95, 1)}`;
  return `${puitsV < 1 ? porte : ""}${puitsV > 0 ? `<g opacity="${puitsV}">${place2}</g>` : ""}`;
};
HUD.pardon = () => vignette("pa", 0.35);

// ---------------------------------------------------------------- 13. Pour nous aujourd'hui
SCENES.aujourdhui = (ctx) => {
  const t = ctx.t;
  return `${murEnduit(-160, -100, 1040, 900, "#e6d2ae", "#d2bc94", 77)}
    <rect x="470" y="200" width="170" height="220" rx="6" fill="#bfe0f0"/><path d="M555 200v220M470 310h170" stroke="#6b4a30" stroke-width="9"/>
    ${dallage(800, 1080, "#c9b48a", "#a8916c")}
    ${lampeHuile("au-l", 60, 560, t, 0.8, 0.6)}<rect x="20" y="560" width="110" height="12" fill="#6b4a30"/>
    ${place({ qui: "frere", assis: true, brasAvant: 50, bouche: "sourire", yeux: yeuxDe(ctx, 1) }, 140, 980, 0.86, 1)}
    ${place({ qui: "soeur", assis: true, brasAvant: 30, bouche: "sourire", yeux: yeuxDe(ctx, 2) }, 560, 980, 0.86, -1)}
    ${place({ qui: "enfant", brasAvant: 20, bouche: "sourire", yeux: yeuxDe(ctx, 3) }, 360, 900, 0.7, 1)}
    <rect x="160" y="900" width="400" height="26" rx="6" fill="#7a5535"/><rect x="190" y="926" width="20" height="90" fill="#5a3d25"/><rect x="510" y="926" width="20" height="90" fill="#5a3d25"/>
    <ellipse cx="300" cy="894" rx="46" ry="10" fill="#e0ad62"/><ellipse cx="420" cy="892" rx="30" ry="12" fill="#c2703d"/>`;
};
HUD.aujourdhui = (ctx) => {
  const l = ctx.t - ctx.ligneDebut(15);
  const items = [["Est-ce vrai ?", 5.0], ["Est-ce utile ?", 6.5], ["Est-ce que cela fait du bien ?", 8.0]];
  const a = entre(l, 4.1, 0.5);
  return `${vignette("au", 0.35)}
    <g opacity="${a}"><rect x="70" y="250" width="580" height="${70 + 70 * 3}" rx="24" fill="#fffaf0" opacity=".95"/>
      <text x="100" y="298" ${SANS} font-weight="700" font-size="16" letter-spacing="3" fill="#c88c1a">AVANT DE PARLER</text>
      ${items.map(([txt, d], i) => { const c = entre(l, d, 0.4); return `<g transform="translate(100 ${350 + i * 66})"><rect x="0" y="-22" width="40" height="40" rx="10" fill="none" stroke="#03615d" stroke-width="3"/>
        <path d="M8 -2l10 10l18 -22" stroke="#03615d" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="44" stroke-dashoffset="${44 * (1 - c)}"/>
        <text x="58" y="8" ${SERIF} font-size="30" fill="#024542" opacity="${0.4 + 0.6 * c}">${txt}</text></g>`; }).join("")}</g>`;
};

// ---------------------------------------------------------------- 14. Écran final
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
