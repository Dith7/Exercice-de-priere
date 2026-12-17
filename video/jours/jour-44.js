// Jour 44 — « Noël vu du ciel » (Apocalypse 12), raconté par l'apôtre Jean à Patmos

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const OR = "#e0b84e", OR_C = "#f6d77a";
const LG = (ctx, i) => ctx.t - ctx.ligneDebut(i);
const FX = (ctx, n) => ctx.t - ctx.fxDebut(n);
const eclaire = (id, contenu) => `<g filter="url(#${id})">${contenu}</g>`;

function etiquette(x, y, texte, a, o = {}) {
  if (a <= 0) return "";
  const l = texte.length * (o.taille || 22) * 0.54 + 36;
  x = clamp(x, l / 2 + 14, 706 - l / 2);
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x.toFixed(1)} ${(y + (1 - a) * 12).toFixed(1)})">
    <rect x="${-l / 2}" y="-24" width="${l}" height="44" rx="22" fill="${o.fond || "#fffaf0"}" opacity=".96"/>
    <text x="0" y="6" text-anchor="middle" ${SANS} font-weight="700" font-size="${o.taille || 22}" fill="${o.couleur || "#024542"}">${texte}</text></g>`;
}
/** Médaillon de souvenir (cercle doré). */
function medaillon(id, cx, cy, r, a, contenu) {
  if (a <= 0) return "";
  return `<g opacity="${a.toFixed(3)}"><defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>
    <circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#f6e6c4"/>
    <g clip-path="url(#${id})">${contenu}<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="#c8964a" opacity=".2"/></g>
    <circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="none" stroke="${OR}" stroke-width="6"/></g>`;
}

// ---------------------------------------------------------------- Éléments communs
/** L'enfant emmailloté. */
function bebe(x, y, s, o = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})">${o.lumiere ? `<circle r="70" fill="#fff6c8" opacity="${0.35 * o.lumiere}"/>` : ""}
    <ellipse cx="0" cy="0" rx="40" ry="17" fill="#f2eadb"/><path d="M-26 -4q26 10 44 -2" stroke="#dcd0b8" stroke-width="3" fill="none"/>
    <circle cx="28" cy="-8" r="13" fill="#a86a3e"/><path d="M24 -18q6 -6 12 0" stroke="#2a1a10" stroke-width="3" fill="none"/></g>`;
}
/** L'étable de Bethléem (reprise du jour 41). */
function etable(p, t) {
  return `<path d="M60 500L360 400L660 500z" fill="#5a3d25"/><path d="M80 500h560v360H80z" fill="#3a2a22"/>
    ${[100, 640].map((x) => `<rect x="${x - 12}" y="490" width="24" height="380" fill="#6b4a30"/>`).join("")}
    ${planches(110, 520, 500, 320, "#4a3426", "#3a281c", 50)}
    ${dallage(860, 1080, "#5a4a3a", "#4a3a2e")}
    ${halo(p + "-b", 360, 840, 300, "#ffd99a", 0.6)}
    <g transform="translate(360 900)"><path d="M-90 -60h180l-20 50h-140z" fill="#7a5535"/><path d="M-80 -60l-20 60M80 -60l20 60" stroke="#5a3d25" stroke-width="10"/>
      ${Array.from({ length: 14 }, (_, i) => `<path d="M${-80 + i * 12} -58l${6 - (i % 3) * 4} -14" stroke="#e8c870" stroke-width="3"/>`).join("")}</g>
    ${bebe(360, 834, 1.1)}`;
}
/** Le grand dragon rouge : corps, sept têtes, dix cornes. (x, y) = bas du corps. gueule 0..1. */
function dragon(x, y, s, t, o = {}) {
  const g = o.gueule || 0, ond = Math.sin(t * 1.6) * 6;
  const rouge = "#b8282a", fonce = "#7a1418", ventre = "#e0784a";
  const tetes = [-150, -100, -50, 0, 50, 100, 150].map((a, i) => {
    const ang = (a * Math.PI) / 180 / 1.6, L = 240 + (i % 2) * 30 + Math.sin(t * 2 + i) * 8;
    const hx = Math.sin(ang) * L, hy = -Math.cos(ang) * L - 160;
    const cornes = i < 3 ? 2 : i === 3 ? 2 : 1;
    return `<path d="M0 -150Q${hx * 0.4} ${-180 + hy * 0.3} ${hx} ${hy}" stroke="${rouge}" stroke-width="34" fill="none" stroke-linecap="round"/>
      <g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${(a / 1.6).toFixed(1)})">
        <path d="M-26 6q-4 -40 26 -44q30 4 26 44z" fill="${rouge}"/>
        <path d="M-16 0l16 ${(30 + 26 * g).toFixed(1)}l16 ${(-30 - 26 * g).toFixed(1)}" fill="${fonce}"/>
        ${g > 0.2 ? `<path d="M-10 4l4 10l4 -10l4 10l4 -10" stroke="#fff" stroke-width="2" fill="none" opacity="${g}"/>` : ""}
        <circle cx="-10" cy="-16" r="5" fill="#ffd23a"/><circle cx="10" cy="-16" r="5" fill="#ffd23a"/>
        ${Array.from({ length: cornes }, (_, k) => `<path d="M${-14 + k * 28} -34l${k ? 10 : -10} -26l${k ? -2 : 2} 22z" fill="#3a1a14"/>`).join("")}
        <path d="M-10 -38l5 -10l5 6l5 -6l5 10z" fill="#e0b84e"/></g>`;
  }).join("");
  return `<g transform="translate(${x} ${y + ond}) scale(${s})">
    <path d="M60 0C260 40 300 -120 460 -60" stroke="${rouge}" stroke-width="46" fill="none" stroke-linecap="round"/>
    <path d="M440 -70l60 -10l-40 40z" fill="${fonce}"/>
    ${[-1, 1].map((d) => `<path d="M${d * 60} -120C${d * 200} -300 ${d * 340} -260 ${d * 380} -160C${d * 300} -190 ${d * 260} -120 ${d * 220} -90C${d * 200} -140 ${d * 150} -110 ${d * 120} -80z" fill="${fonce}" opacity=".9"/>`).join("")}
    ${tetes}
    <ellipse cx="0" cy="-70" rx="130" ry="100" fill="${rouge}"/><ellipse cx="0" cy="-40" rx="80" ry="60" fill="${ventre}" opacity=".6"/>
    ${[-50, 40].map((cx) => `<path d="M${cx - 30} 0l10 -40h40l10 40z" fill="${fonce}"/>`).join("")}
  </g>`;
}
/** La femme enveloppée du soleil. */
function femmeSoleil(ctx, x, y, s, o = {}) {
  const t = ctx.t, soleil = o.soleil || 0, lune = o.lune || 0, etoiles = o.etoiles || 0;
  const couronne = Array.from({ length: 12 }, (_, i) => {
    const a = entre(etoiles, i / 12, 1 / 12) , ang = Math.PI + (i / 11) * Math.PI;
    const cx = x + Math.cos(ang) * 70 * s, cy = y - 360 * s + Math.sin(ang) * 40 * s - 30 * s;
    return a > 0 ? `<path transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${(a * s).toFixed(3)})" d="M0 -12L3 -3L12 0L3 3L0 12L-3 3L-12 0L-3 -3z" fill="#fffbe0"/>` : "";
  }).join("");
  return `${soleil > 0 ? `${halo("fs-s", x, y - 220 * s, 330 * s, "#ffe08a", 0.9 * soleil)}${rayons(x, y - 220 * s, t, "#fff2b0", 16, 0.2 * soleil, 700 * s)}<circle cx="${x}" cy="${y - 220 * s}" r="${(190 * s * soleil).toFixed(1)}" fill="#ffd25a" opacity=".55"/>` : ""}
    ${lune > 0 ? `<g opacity="${lune}" transform="translate(${x} ${y + 26 * s}) scale(${s})"><path d="M-120 0q120 70 240 0q-120 40 -240 0z" fill="#f6f0d8"/></g>` : ""}
    ${place({ qui: "marie", brasAvant: o.brasAvant ?? 30, brasArriere: o.brasArriere ?? 20, bouche: o.bouche || "grave", sourcils: o.sourcils, yeux: yeuxDe(ctx, 1), regard: o.regard, tete: o.tete || 0 }, x, y, s, o.sens || 1)}
    ${o.bebe ? bebe(x + 50 * s, y - 220 * s, s * 0.9, { lumiere: 1 }) : ""}
    ${couronne}`;
}
/** Un âne (pour la fuite en Égypte). */
function ane(x, y, s, sens, pas) {
  const p = (i) => (pas !== undefined ? Math.sin(pas + (i % 2 ? Math.PI : 0)) * 10 : 0);
  return `<g transform="translate(${x} ${y}) scale(${s * sens} ${s})">
    ${[-50, -30, 40, 60].map((jx, i) => `<path d="M${jx} -70L${jx + p(i)} 0" stroke="#6a5a50" stroke-width="12" stroke-linecap="round"/>`).join("")}
    <ellipse cx="5" cy="-100" rx="80" ry="42" fill="#8a7a6e"/><path d="M-75 -110q-20 20 -10 50" stroke="#6a5a50" stroke-width="6" fill="none"/>
    <path d="M60 -120l40 -60l26 10l-30 70z" fill="#8a7a6e"/><ellipse cx="120" cy="-170" rx="30" ry="18" fill="#8a7a6e" transform="rotate(30 120 -170)"/>
    <path d="M100 -196l-6 -40l12 34zM112 -192l4 -40l6 38z" fill="#6a5a50"/><circle cx="118" cy="-176" r="4" fill="#1a1210"/></g>`;
}

// ---------------------------------------------------------------- 1. Patmos
SCENES.patmos = (ctx) => {
  const t = ctx.t;
  return `${ciel("pa", [[0, "#5a6aa0"], [0.55, "#e8a88a"], [1, "#ffe0b8"]])}
    ${astre("pa-s", 540, 520, 50, "#fff0c8", "#ffa86a", 0.6)}
    ${mer("pa-m", 560, t, "#3a6a98", "#1e4a78", "#ffd8b0")}
    ${oiseaux(t, 3, 300, "#3a3a4a", 24, 0.9)}
    <path d="M-160 1080V700Q-40 560 120 600Q260 520 360 640Q460 600 560 700Q700 680 880 760V1080z" fill="#8a7060"/>
    <path d="M-160 1080V800Q0 700 200 760Q380 720 520 820Q700 800 880 880V1080z" fill="#6e5848"/>
    <path d="M130 760q60 -90 130 0z" fill="#2a1e1a"/>
    ${place({ qui: "jeanVieux", assis: true, brasAvant: 30, bouche: "grave", yeux: yeuxDe(ctx, 1), regard: "bas", tete: 6 }, 330, 850, 0.6, -1)}
    <rect x="300" y="790" width="70" height="60" rx="14" fill="#7a6252"/>`;
};
HUD.patmos = () => vignette("pa", 0.35);

// ---------------------------------------------------------------- 2. La grotte : souvenirs de Marie
SCENES.grotte = (ctx) => {
  const t = ctx.t, l = LG(ctx, 1);
  const croix = entre(l, 3.7, 0.5) * (1 - entre(l, 6.8, 0.5)), recit = entre(l, 7.0, 0.5);
  return `${ciel("gr", [[0, "#3a3a6a"], [0.6, "#c88070"], [1, "#f0b888"]])}
    ${mer("gr-m", 560, t, "#3a5a88", "#1e3a68", "#ffc8a0")}
    <path d="M-160 -100H880V1080H-160zM40 1000Q20 300 360 220Q700 300 680 1000z" fill="#3a2e2a" fill-rule="evenodd"/>
    <path d="M40 1000Q20 300 360 220Q700 300 680 1000" stroke="#4a3c36" stroke-width="30" fill="none"/>
    ${dallage(880, 1080, "#5a4a40", "#4a3c34")}
    <rect x="160" y="890" width="150" height="110" rx="20" fill="#5a4a40"/>
    ${lampeHuile("gr-l", 470, 960, t, 0.9, 0.8)}
    ${eclairage("gr-e", [1.02, 0.88, 0.8], 1)}
    ${eclaire("gr-e", place({ qui: "jeanVieux", assis: true, brasAvant: 40, bouche: boucheDe(ctx, "jean", "grave"), yeux: yeuxDe(ctx, 1), regard: l > 3.5 ? "haut" : "bas", tete: l > 3.5 ? -4 : 8 }, 240, 1000, 0.92, 1))}
    ${medaillon("gr-c", 470, 420, 150, croix, `<rect x="320" y="270" width="300" height="300" fill="#c86a4a"/><rect x="458" y="300" width="24" height="200" fill="#2a1a16"/><rect x="400" y="340" width="140" height="20" fill="#2a1a16"/><rect x="320" y="500" width="300" height="70" fill="#5a3a2e"/>
      ${place({ qui: "marie", brasAvant: 30, bouche: "triste", sourcils: "triste", yeux: yeuxDe(ctx, 2), regard: "haut" }, 420, 600, 0.42, 1)}${place({ qui: "jeanJeune", brasAvant: 60, bouche: "grave", sourcils: "triste", yeux: yeuxDe(ctx, 3), regard: "haut" }, 520, 600, 0.44, -1)}`)}
    ${medaillon("gr-r", 470, 420, 150, recit, `<rect x="320" y="270" width="300" height="300" fill="#d8b88a"/><rect x="320" y="500" width="300" height="70" fill="#a8885e"/>
      ${place({ qui: "marie", assis: true, brasAvant: 70, bouche: boucheDe(ctx, "jean", "sourire"), yeux: yeuxDe(ctx, 2) }, 420, 600, 0.44, 1)}${place({ qui: "jeanJeune", assis: true, brasAvant: 30, bouche: "sourire", yeux: yeuxDe(ctx, 3) }, 530, 600, 0.44, -1)}`)}`;
};
HUD.grotte = (ctx) => {
  const l = LG(ctx, 1);
  return `${vignette("gr", 0.4)}${etiquette(470, 620, "« Voilà ta mère » · Jean 19", entre(l, 3.9, 0.4) * (1 - entre(l, 6.8, 0.4)), { couleur: "#5a3a00", fond: OR_C, taille: 19 })}`;
};

// ---------------------------------------------------------------- 3-4. Bethléem, puis la même nuit vue du ciel
SCENES.bethleem = (ctx) => {
  const t = ctx.t, l = LG(ctx, 2), lc = FX(ctx, "ciel");
  const monte = entre(lc, 1.0, 2.6);
  const bergers = entre(l, 3.9, 1.0);
  const scene = `${etable("be", t)}
    ${eclairage("be-e", [1.02, 0.92, 0.82], 1)}
    ${eclaire("be-e", place({ qui: "marie", assis: true, brasAvant: 50, bouche: "sourire", yeux: yeuxDe(ctx, 1), regard: "bas", tete: 10 }, 210, 1000, 0.88, 1) +
      place({ qui: "joseph", objet: "baton", brasAvant: 20, bouche: "sourire", yeux: yeuxDe(ctx, 2), tete: 8 }, 520, 990, 0.88, -1) +
      (bergers > 0 ? `<g opacity="${bergers}">${place({ qui: "berger", objet: "baton", pas: bergers < 1 ? t * 3 : undefined, brasAvant: 20, bouche: "sourire", yeux: yeuxDe(ctx, 3), tete: 6 }, mix(820, 640, bergers), 1000, 0.82, -1)}</g>` : ""))}`;
  // la caméra s'élève : la scène descend et rapetisse, le ciel apparaît
  const k = mix(1, 0.42, monte), dy = mix(0, 560, monte);
  return `${ciel("bh", [[0, "#02040f"], [0.5, "#0a1030"], [1, "#1a2050"]], 1080)}
    ${etoiles(t, 120, 900, 1)}
    ${halo("bh-et", 460, mix(170, 120, monte), 200, "#fff3c4", 0.6)}<g transform="translate(460 ${mix(170, 120, monte)})"><path d="M0 -34L8 -8L34 0L8 8L0 34L-8 8L-34 0L-8 -8z" fill="#fffbe0"/></g>
    ${monte > 0 ? `<g opacity="${monte}">${collines(mix(1000, 760, monte), 30, "#0e1430", 4)}<rect x="-160" y="${mix(1080, 900, monte)}" width="1040" height="400" fill="#0e1430"/></g>` : ""}
    <g transform="translate(360 ${dy}) scale(${k}) translate(-360 0)">${monte < 1 ? `<path d="M-160 600H880V1080H-160z" fill="#16204a" opacity="${1 - monte}"/>` : ""}${collines(600, 20, "#121a34", 5)}${scene}</g>
    ${monte > 0.3 ? `<g opacity="${entre(monte, 0.3, 0.6)}">${[[160, 420], [600, 360], [300, 300], [520, 520]].map(([x, y], i) => halo("bh-a" + i, x, y + Math.sin(t + i) * 8, 50, "#ffe8a0", 0.45)).join("")}</g>` : ""}`;
};
HUD.bethleem = (ctx) => {
  const lc = FX(ctx, "ciel");
  return `${vignette("bh", 0.4)}${etiquette(360, 300, "… vue du ciel", entre(lc, 3.2, 0.4), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 5. Titre
SCENES.titre = (ctx) => {
  const t = ctx.t;
  return `${ciel("ti", [[0, "#02040f"], [1, "#141a40"]])}${etoiles(t, 130, 1000, 1)}
    ${halo("ti-h", 360, 760, 160, "#fff3c4", 0.5)}<g transform="translate(360 760)"><path d="M0 -40L9 -9L40 0L9 9L0 40L-9 9L-40 0L-9 -9z" fill="#fffbe0"/></g>`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.2, 0.6), b = entre(ctx.lt, 0.7, 0.6), c = entre(ctx.lt, 1.2, 0.6);
  return `${vignette("ti", 0.4)}
    <text x="360" y="${330 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="110" fill="#fff1d8" opacity="${a}">Noël</text>
    <text x="360" y="${420 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="70" fill="${OR_C}" opacity="${b}">vu du ciel</text>
    <g opacity="${c}"><path d="M260 462h200" stroke="${OR_C}" stroke-width="2"/>
      <text x="360" y="498" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="4" fill="#f3e2c8">APOCALYPSE 12</text></g>`;
};

// ---------------------------------------------------------------- 6-8. La vision : la femme, le dragon, l'enfant
SCENES.vision = (ctx) => {
  const t = ctx.t, lf = FX(ctx, "femme"), ld = FX(ctx, "dragon"), le = FX(ctx, "enfant");
  const apparait = entre(lf, 0.2, 1.2);
  const dIn = entre(ld, 1.6, 1.6), dAv = entre(ld, 4.1, 2.6), gueule = ld > 7.1 && le < 4.4 ? 0.6 + 0.4 * Math.sin(t * 6) : le > 4.4 ? Math.max(0, 1 - (le - 4.4) * 0.5) : 0;
  const ne = le > 0.1, enleve = entre(le, 4.4, 2.6);
  const menace = dIn > 0 && enleve < 0.5;
  const fx = mix(500, 540, dAv);
  return `${ciel("vi", [[0, "#02040f"], [0.6, menace ? teinte("#0a1030", "#2a0a14", dIn * 0.7) : "#0a1030"], [1, "#1a2050"]])}
    ${etoiles(t, 120, 1000, 1)}
    ${dIn > 0 ? `<g opacity="${dIn}">${dragon(mix(40, 190, dAv), mix(1250, 1010, dIn), 0.72, t, { gueule })}</g>` : ""}
    ${enleve > 0 ? `${halo("vi-tr", 360, -40, 340, "#fffbe8", 0.9 * enleve)}${rayons(360, -60, t, "#ffffff", 14, 0.2 * enleve, 900)}` : ""}
    <g opacity="${apparait}">${femmeSoleil(ctx, fx, 900, 0.8, { soleil: entre(lf, 2.2, 1.0), lune: entre(lf, 4.2, 0.8), etoiles: entre(lf, 5.6, 2.2), brasAvant: ne ? 60 : 30, brasArriere: ne ? 40 : 20, bouche: menace && ld > 4 ? "triste" : "sourire", sourcils: menace && ld > 4 ? "triste" : undefined, regard: enleve > 0 ? "haut" : undefined, sens: -1 })}</g>
    ${ne && enleve < 1 ? bebe(mix(fx - 40, 360, enleve), mix(900 - 0.8 * 220, 80, enleve), mix(0.72, 0.9, enleve), { lumiere: 1 }) : ""}`;
};
HUD.vision = (ctx) => {
  const lf = FX(ctx, "femme"), ld = FX(ctx, "dragon"), le = FX(ctx, "enfant");
  const avant = (x) => x * (1 - entre(ld, -0.3, 0.3));
  return `${vignette("vi", 0.3)}
    ${etiquette(560, 440, "le soleil", avant(entre(lf, 2.4, 0.3)), { couleur: "#5a3a00", fond: OR_C, taille: 19 })}
    ${etiquette(560, 496, "la lune", avant(entre(lf, 4.3, 0.3)), { couleur: "#5a3a00", fond: OR_C, taille: 19 })}
    ${etiquette(560, 552, "douze étoiles", avant(entre(lf, 5.8, 0.3)), { couleur: "#5a3a00", fond: OR_C, taille: 19 })}
    ${etiquette(560, 520, "« afin de dévorer son enfant »", entre(ld, 7.2, 0.4) * (1 - entre(le, -0.3, 0.3)), { couleur: "#fff", fond: "#8a1a1a", taille: 19 })}
    ${etiquette(360, 560, "« vers Dieu et vers son trône »", entre(le, 4.6, 0.4), { couleur: "#5a3a00", fond: OR_C, taille: 20 })}`;
};

// ---------------------------------------------------------------- 9. Hérode, puis la fuite en Égypte
SCENES.herode = (ctx) => {
  const t = ctx.t, l = FX(ctx, "herode");
  const fuite = entre(l, 6.3, 0.8);
  const palais = `${murEnduit(-160, -100, 1040, 900, "#6a4a5a", "#5a3e4c", 33)}
    <path d="M-160 -100H880v60H-160z" fill="#3a2430"/>
    ${[60, 660].map((x) => colonne(x, 820, 520, 40, "#d8c8b0", "#b8a890")).join("")}
    <g opacity="${(0.22 + 0.06 * Math.sin(t * 2)).toFixed(3)}" style="filter:brightness(0.4)">${dragon(360, 700, 0.62, t, { gueule: 0.3 })}</g>
    ${dallage(820, 1080, "#5a4048", "#4a343c")}
    <g transform="translate(360 1000)"><rect x="-90" y="-140" width="180" height="140" fill="#8a5a3a"/><rect x="-100" y="-320" width="30" height="190" fill="#7a4a30"/><rect x="70" y="-320" width="30" height="190" fill="#7a4a30"/><rect x="-100" y="-330" width="200" height="24" fill="#c9a44a"/></g>
    ${place({ qui: "diotrephe", assis: true, brasAvant: l > 2.8 && l < 5.5 ? 110 : 30, bouche: l > 2.8 && l < 5.5 ? "parle" : "grave", sourcils: "triste", yeux: yeuxDe(ctx, 4), tete: -4 }, 360, 1000, 0.92, 1)}
    <path d="M330 ${1000 - 0.92 * 340 - 0.92 * 52 + 80}l8 -24l12 14l10 -20l10 20l12 -14l8 24z" fill="#e0b84e"/>
    ${l > 2.8 ? [0, 1].map((i) => place({ qui: "soldat", objet: "lance", pas: t * 3.4 + i, brasAvant: 40, bouche: "grave", yeux: yeuxDe(ctx, 6 + i) }, mix(560, 900, entre(l, 3.0 + i * 0.3, 2.6)) + i * 80, 1000, 0.82, 1)).join("") : ""}`;
  const desert = `${ciel("hd", [[0, "#02040f"], [0.6, "#121a40"], [1, "#2a2a50"]])}${etoiles(t, 90, 600, 1)}
    ${halo("hd-et", 620, 140, 120, "#fff3c4", 0.4)}
    ${collines(700, 30, "#2a2438", 3)}<rect x="-160" y="760" width="1040" height="320" fill="#3a3040"/>
    <path d="M-160 900q520 -40 1040 0" stroke="#4a3e4e" stroke-width="40" fill="none"/>
    ${eclairage("hd-e", [0.72, 0.76, 1.0], 1)}
    ${eclaire("hd-e", ane(mix(560, 340, clamp((l - 6.3) / 4)), 960, 0.9, -1, t * 3) +
      place({ qui: "marie", assis: true, brasAvant: 60, bouche: "grave", yeux: yeuxDe(ctx, 1), regard: "bas", tete: 8 }, mix(560, 340, clamp((l - 6.3) / 4)) + 10, 960 - 0.9 * 100 + 20, 0.66, -1) +
      bebe(mix(560, 340, clamp((l - 6.3) / 4)) - 30, 960 - 0.9 * 100 + 20 - 0.66 * 220, 0.5) +
      place({ qui: "joseph", objet: "baton", pas: t * 3, brasAvant: 30, bouche: "grave", yeux: yeuxDe(ctx, 2) }, mix(560, 340, clamp((l - 6.3) / 4)) - 170, 990, 0.82, -1))}`;
  return `${fuite < 1 ? palais : ""}${fuite > 0 ? `<g opacity="${fuite.toFixed(3)}">${desert}</g>` : ""}`;
};
HUD.herode = (ctx) => {
  const l = FX(ctx, "herode");
  return `${vignette("he", 0.5)}
    ${etiquette(360, 300, "Matthieu 2 · Hérode", entre(l, 2.9, 0.4) * (1 - entre(l, 6.0, 0.4)), { couleur: "#fff", fond: "#8a1a1a", taille: 20 })}
    ${etiquette(360, 300, "la fuite en Égypte", entre(l, 6.9, 0.4), { couleur: "#5a3a00", fond: OR_C, taille: 20 })}`;
};

// ---------------------------------------------------------------- 10. Noël est un combat
SCENES.combat = (ctx) => {
  const t = ctx.t, l = LG(ctx, 9);
  const dechire = entre(l, 2.8, 0.8), lumiere = entre(l, 4.8, 1.4);
  const carte = `<rect x="-160" y="-100" width="1040" height="1180" fill="#f6ecd8"/>
    <rect x="60" y="200" width="600" height="700" rx="16" fill="#fffaf0" stroke="#c84a3a" stroke-width="10"/>
    <path d="M80 240q140 50 280 0t280 0" stroke="#3a7a4a" stroke-width="14" fill="none"/>${[120, 240, 360, 480, 600].map((x, i) => `<circle cx="${x}" cy="${258 + (i % 2) * 6}" r="10" fill="${i % 2 ? "#c84a3a" : "#e0b84e"}"/>`).join("")}
    <g transform="translate(360 520)"><path d="M-150 80L0 0L150 80z" fill="#c9a06a"/><rect x="-130" y="80" width="260" height="180" fill="#e8d0a8"/>
      <path d="M-50 230h100l-16 30h-68z" fill="#a8784a"/>${bebe(0, 226, 0.8)}</g>
    <text x="360" y="840" text-anchor="middle" ${SERIF} font-style="italic" font-size="46" fill="#c84a3a">Joyeux Noël</text>`;
  const monde = `${ciel("co", [[0, "#05040c"], [1, "#1a0a14"]])}
    ${[[-100, 300], [600, 200], [200, 700], [700, 800], [-60, 900]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="260" ry="160" fill="#6a1018" opacity="${(0.35 * (1 - lumiere) + 0.05 * Math.sin(t + i)).toFixed(3)}"/>`).join("")}
    ${halo("co-l", 360, 640, mix(80, 900, lumiere), "#ffe8a0", mix(0.9, 0.6, lumiere))}
    <g transform="translate(360 640)"><path d="M0 -26L6 -6L26 0L6 6L0 26L-6 6L-26 0L-6 -6z" fill="#fffbe0"/></g>
    ${lumiere > 0 ? rayons(360, 640, t, "#fff2c0", 16, 0.18 * lumiere, 1000) : ""}`;
  return `${monde}${dechire < 1 ? `<g opacity="${(1 - dechire).toFixed(3)}" transform="translate(0 ${(dechire * 120).toFixed(1)}) rotate(${(dechire * 6).toFixed(2)} 360 500)">${carte}</g>` : ""}`;
};
HUD.combat = (ctx) => {
  const l = LG(ctx, 9);
  return `${vignette("co", 0.4)}
    ${etiquette(360, 820, "Bethléem", entre(l, 3.2, 0.4), { couleur: "#5a3a00", fond: OR_C })}
    ${etiquette(360, 380, "en territoire ennemi", entre(l, 3.4, 0.4) * (1 - entre(l, 4.9, 0.4)), { couleur: "#fff", fond: "#8a1a1a" })}
    ${etiquette(360, 380, "pour reprendre le monde", entre(l, 5.2, 0.4), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 11. Le dragon est précipité
SCENES.victoire = (ctx) => {
  const t = ctx.t, l = FX(ctx, "victoire");
  const chute = entre(l, 0.2, 6.0), salut = entre(l, 8.9, 1.2);
  return `${ciel("vc", [[0, teinte("#0a1030", "#fff6d8", salut)], [0.6, teinte("#1a2050", "#f6d890", salut)], [1, teinte("#2a2a5a", "#e8b870", salut)]])}
    ${etoiles(t, 100, 1000, 1 - salut)}
    ${rayons(360, -80, t, "#ffffff", 16, 0.08 + 0.2 * salut, 1300)}${halo("vc-h", 360, 0, 360, "#fffbe8", 0.5 + 0.4 * salut)}
    ${chute < 1 ? `<g opacity="${(1 - entre(chute, 0.85, 0.15)).toFixed(3)}" transform="rotate(${(chute * 20).toFixed(1)} 360 700)">${dragon(360, mix(620, 1500, chute * chute), mix(0.62, 0.45, chute), t, { gueule: 0.5 })}</g>` : ""}
    ${salut > 0 ? `<g opacity="${salut}">${brebis(360, 760, 1.1, 1)}${halo("vc-a", 360, 680, 160, "#ffffff", 0.6)}</g>` : ""}`;
};
HUD.victoire = (ctx) => {
  const l = FX(ctx, "victoire");
  const fin = 1 - entre(l, 6.6, 0.4);
  return `${vignette("vc", 0.3)}
    ${etiquette(360, 330, "le serpent ancien", entre(l, 3.0, 0.3) * fin, { couleur: "#fff", fond: "#8a1a1a", taille: 20 })}
    ${etiquette(360, 386, "le diable et Satan", entre(l, 4.4, 0.3) * fin, { couleur: "#fff", fond: "#8a1a1a", taille: 20 })}
    ${etiquette(360, 420, "« Maintenant le salut est arrivé »", entre(l, 9.1, 0.4), { couleur: "#5a3a00", fond: OR_C, taille: 21 })}`;
};

// ---------------------------------------------------------------- 12. Par le sang de l'Agneau et le témoignage
SCENES.temoins = (ctx) => {
  const t = ctx.t, l = FX(ctx, "temoins");
  const gens = [["mere", 300, 1000, 1], ["disciple", 420, 1005, -1], ["gaius", 540, 1000, -1], ["onesime", 650, 1005, -1]];
  return `${ciel("te", [[0, "#fff6d8"], [0.6, "#f6d890"], [1, "#e8b870"]])}
    ${rayons(150, 520, t, "#ffffff", 14, 0.16, 900)}${halo("te-a", 150, 560, 200, "#ffffff", 0.7)}
    ${brebis(150, 700, 0.9, 1)}
    <path d="M-160 760q520 -40 1040 0V1080H-160z" fill="#d8b884"/>
    ${gens.map(([q, x, y, d], i) => place({ qui: q, brasAvant: l > 2.6 ? 60 + Math.sin(t * 3 + i) * 10 : 20, bouche: l > 2.6 && Math.sin(t * 5 + i * 2) > 0 ? "parle" : "sourire", yeux: yeuxDe(ctx, i + 2), regard: l < 2.6 ? undefined : undefined, tete: 0 }, x, y, 0.8, i === 0 ? -1 : d)).join("")}`;
};
HUD.temoins = (ctx) => {
  const l = FX(ctx, "temoins");
  return `${vignette("te", 0.25)}
    ${etiquette(170, 420, "le sang de l'Agneau", entre(l, 0.9, 0.4), { couleur: "#5a3a00", fond: OR_C, taille: 20 })}
    ${etiquette(500, 480, "leur témoignage", entre(l, 3.2, 0.4), { couleur: "#fff", fond: "#03615d", taille: 20 })}`;
};

// ---------------------------------------------------------------- 13. À retenir
SCENES.retenir = (ctx) => {
  const t = ctx.t;
  return `${ciel("rt", [[0, "#02040f"], [0.6, "#0a1030"], [1, "#16204a"]])}${etoiles(t, 90, 600, 1)}
    ${halo("rt-et", 460, 170, 200, "#fff3c4", 0.6)}<g transform="translate(460 170)"><path d="M0 -34L8 -8L34 0L8 8L0 34L-8 8L-34 0L-8 -8z" fill="#fffbe0"/></g>
    ${collines(600, 20, "#121a34", 5)}${etable("rt", t)}
    ${eclairage("rt-e", [1.02, 0.92, 0.82], 1)}
    ${eclaire("rt-e", place({ qui: "marie", assis: true, brasAvant: 50, bouche: "sourire", yeux: yeuxDe(ctx, 1), regard: "bas", tete: 10 }, 210, 1000, 0.88, 1) +
      place({ qui: "joseph", objet: "baton", brasAvant: 20, bouche: "sourire", yeux: yeuxDe(ctx, 2), tete: 8 }, 520, 990, 0.88, -1))}`;
};
HUD.retenir = () => vignette("rt", 0.45);

// ---------------------------------------------------------------- 14. Pour nous aujourd'hui
SCENES.aujourdhui = (ctx) => {
  const t = ctx.t, l = LG(ctx, 13);
  const raconte = l > 6.6;
  return `${murEnduit(-160, -100, 1040, 900, "#e8d6b8", "#d6c4a4", 12)}
    <path d="M-160 120q90 50 180 0t180 0t180 0t180 0t180 0t180 0" stroke="#3a7a4a" stroke-width="16" fill="none"/>
    ${[-120, 60, 240, 420, 600, 780].map((x, i) => `<circle cx="${x + 30}" cy="142" r="9" fill="${i % 2 ? "#c84a3a" : "#e0b84e"}"/>`).join("")}
    <rect x="480" y="260" width="150" height="180" rx="6" fill="#141a36"/><path d="M555 260v180M480 350h150" stroke="#7a5a3a" stroke-width="7"/>
    ${dallage(800, 1080, "#b89a78", "#9a7e60")}
    <!-- la petite crèche sur le buffet -->
    <g transform="translate(600 640)"><rect x="-90" y="0" width="180" height="16" fill="#7a5535"/><rect x="-80" y="16" width="160" height="150" fill="#8a6545"/>
      <path d="M-60 0l60 -50l60 50z" fill="#a8784a"/>${bebe(0, -10, 0.45)}</g>
    ${[[110, 990], [190, 1000]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><rect x="-34" y="-60" width="68" height="60" fill="${i ? "#3a7a4a" : "#c84a3a"}"/><path d="M0 -60v60M-34 -30h68" stroke="#e0b84e" stroke-width="6"/></g>`).join("")}
    ${place({ qui: "fils", brasAvant: raconte ? 100 : 20, brasArriere: raconte ? 30 : 10, bouche: raconte ? boucheDe(ctx, "narr", "sourire") : "sourire", yeux: yeuxDe(ctx, 2), tete: raconte ? 2 : 0 }, 330, 1000, 0.88, 1)}
    ${place({ qui: "vieillard", brasAvant: 30, bouche: "sourire", yeux: yeuxDe(ctx, 3), tete: 4, regard: raconte ? undefined : "bas" }, 480, 1005, 0.86, -1)}`;
};
HUD.aujourdhui = (ctx) => {
  const l = LG(ctx, 13);
  return `${vignette("aj", 0.35)}
    ${etiquette(200, 520, "les cadeaux, les repas…", entre(l, 2.9, 0.4) * (1 - entre(l, 6.3, 0.4)), { couleur: "#fff", fond: "#5a3a3a", taille: 20 })}
    ${etiquette(400, 420, "pourquoi il est venu", entre(l, 7.4, 0.4) * (1 - entre(l, 9.1, 0.3)), { couleur: "#5a3a00", fond: OR_C })}
    ${etiquette(400, 420, "… pour vous", entre(l, 9.2, 0.3), { couleur: "#5a3a00", fond: OR_C, taille: 26 })}`;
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

// L'Agneau (brebis, reprise du jour 40).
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
