// Jour 41 (variante) — « N'imite pas le mal, mais le bien » (3 Jean), racontée par un missionnaire itinérant

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const OR = "#e0b84e", OR_C = "#f6d77a";
const LG = (ctx, i) => ctx.t - ctx.ligneDebut(i);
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
function bulle(x, y, texte, s, a, o = {}) {
  if (a <= 0) return "";
  const l = texte.length * 11 + 34;
  x = clamp(x, (l / 2) * s + 14, 706 - (l / 2) * s);
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})">
    <rect x="${-l / 2}" y="-30" width="${l}" height="44" rx="20" fill="${o.fond || "#fffaf0"}" stroke="${o.trait || "#c9b48a"}" stroke-width="2"/>
    <path d="M${o.queue || -8} 13l-4 16l18 -16z" fill="${o.fond || "#fffaf0"}"/>
    <text x="0" y="0" text-anchor="middle" ${SANS} font-weight="700" font-size="19" fill="${o.couleur || "#3a2a1e"}">${texte}</text></g>`;
}
function banc(x, y, s) {
  return `<g transform="translate(${x} ${y - 96 * s}) scale(${s})"><rect x="-80" y="0" width="160" height="16" rx="4" fill="#7a5535"/><rect x="-70" y="16" width="14" height="80" fill="#5a3d25"/><rect x="56" y="16" width="14" height="80" fill="#5a3d25"/></g>`;
}
function siege(x, y, s) {
  return `<g transform="translate(${x} ${y - 96 * s}) scale(${s})"><rect x="-60" y="0" width="120" height="18" rx="4" fill="#8a5a34"/><rect x="-60" y="-140" width="20" height="150" rx="4" fill="#7a5030"/><rect x="-52" y="18" width="12" height="80" fill="#5a3d25"/><rect x="40" y="18" width="12" height="80" fill="#5a3d25"/></g>`;
}
/** Les trois missionnaires. */
const TROIS = [["disciple", 0], ["tychique", -110], ["timothee", -220]];
function missionnaires(ctx, x, y, s, sens, o = {}) {
  return TROIS.map(([q, dx], i) => place({ qui: q, objet: o.objets?.[i] ?? "baton", pas: o.marche ? ctx.t * 3.2 + i * 1.3 : undefined, assis: o.assis, brasAvant: o.bras?.[i] ?? 20, bouche: i === 0 ? boucheDe(ctx, "jeune", o.bouche || "grave") : o.bouche || "grave", sourcils: o.sourcils, yeux: yeuxDe(ctx, i + 1), regard: o.regard, tete: o.tete ?? 0 }, x + dx * s * sens, y + i * 4, s, sens)).reverse().join("");
}
/** Une maison de ville avec sa porte. porte : 0 = fermée, 1 = ouverte ; lumiere : intérieur éclairé. */
function maisonPorte(x, y, o = {}) {
  const porte = o.porte || 0, mur = o.mur || "#e6d3ae", ombre = o.ombre || "#cdb68e", lum = o.lumiere ?? 1;
  return `<g transform="translate(${x} ${y})">
    <rect x="-200" y="-560" width="400" height="560" fill="${mur}"/><rect x="100" y="-560" width="100" height="560" fill="${ombre}" opacity=".5"/>
    <rect x="-214" y="-576" width="428" height="20" fill="${ombre}"/>
    ${o.riche ? `${colonne(-110, 0, 380, 30, "#f2e6cc", "#d8c6a2")}${colonne(110, 0, 380, 30, "#f2e6cc", "#d8c6a2")}<path d="M-150 -380h300l-150 -70z" fill="#efe0c4"/>` : ""}
    <rect x="-150" y="-480" width="60" height="70" rx="4" fill="${o.fenetre || "#4c3a2c"}"/>
    <path d="M-70 0V-300q70 -60 140 0V0z" fill="${teinte("#1a1210", "#ffd890", porte * lum)}"/>
    ${o.dedans || ""}
    <path d="M${-70 + 140 * porte} 0V-300q${70 - 70 * porte} ${-60 + 60 * porte} ${140 - 140 * porte} 0V0z" fill="${o.bois || "#6b4a30"}" stroke="#4a3020" stroke-width="4"/>
    <path d="M-80 0V-302q80 -70 160 0V0" fill="none" stroke="${ombre}" stroke-width="10"/>
  </g>`;
}
/** Pluie. */
function pluie(t, a = 1) {
  if (a <= 0) return "";
  return `<g opacity="${(0.55 * a).toFixed(3)}">${Array.from({ length: 90 }, (_, i) => { const x = ((hasard(i) * 1100 + t * 60) % 1100) - 190, y = ((hasard(i + 50) * 1100 + t * 900) % 1100) - 100; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l-8 26" stroke="#c8d4ec" stroke-width="2"/>`; }).join("")}</g>`;
}

// ---------------------------------------------------------------- 1-2. Sur la route
SCENES.route = (ctx) => {
  const t = ctx.t, l1 = LG(ctx, 1);
  const x = 250 + (t - ctx.ligneDebut(0)) * 14;
  const lettre = entre(l1, 6.2, 0.4);
  return `${ciel("ro", [[0, "#7ab0dc"], [0.6, "#d6e8ee"], [1, "#f6e6c4"]])}
    ${nuages(t, [[120, 330, 0.8], [560, 380, 0.6]], "#ffffff", "#e2e8ee")}
    ${collines(480, 30, "#b9a56e", 4)}${collines(560, 22, "#a8945e", 7)}
    <path d="M-160 760Q200 700 420 720T880 700V1080H-160z" fill="#d8bf92"/>
    <path d="M-160 900Q300 800 880 820" stroke="#c9ad7e" stroke-width="90" fill="none"/>
    ${olivier(620, 760, 0.8, t)}${olivier(-30, 780, 0.9, t)}
    ${herbes(1000, 30, t, "#8a9a5a", null, 2)}
    ${missionnaires(ctx, Math.min(x, 520), 990, 0.82, 1, { marche: true, objets: [lettre > 0 ? "papier" : "baton", "baton", "baton"], bras: [lettre > 0 ? 80 : 20, 20, 20] })}`;
};
HUD.route = (ctx) => {
  const l1 = LG(ctx, 1);
  return `${vignette("ro", 0.3)}${etiquette(380, 520, "une lettre de l'apôtre Jean", entre(l1, 6.3, 0.4), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 3. La porte de Diotrèphe
SCENES.diotrephe = (ctx) => {
  const t = ctx.t, l = t - ctx.fxDebut("porte");
  const lit = l > 6.3 && l < 7.5, jette = entre(l, 7.45, 0.6), ferme = entre(l, 7.7, 0.9);
  const dio = place({ qui: "diotrephe", objet: lit ? "papier" : undefined, brasAvant: lit ? 74 : jette > 0 && jette < 1 ? 40 : 20, brasArriere: l > 3.9 && l < 5.6 ? 60 : 10, bouche: l > 3.9 && l < 5.6 ? "sourire" : "grave", sourcils: jette > 0 ? "triste" : undefined, yeux: yeuxDe(ctx, 4), regard: lit ? "bas" : undefined, tete: -4 }, 520, 985, 0.88, -1);
  return `${ciel("di", [[0, "#8ab8e0"], [0.6, "#e6eef0"], [1, "#fff0d0"]])}
    ${collines(420, 20, "#c9b08a", 2)}
    ${maison(-160, 520, 240, 300, { toitPlat: true, fenetres: 2, mur: "#ead2ac", ombreMur: "#d6bc94" })}
    ${dallage(800, 1080, "#e2cca4", "#c4ac84")}
    ${maisonPorte(540, 850, { porte: 1 - ferme, riche: true, lumiere: 0.4, bois: "#4a2a3a", dedans: `<g opacity="${(1 - ferme).toFixed(3)}" transform="translate(-540 -850)">${dio}</g>` })}
    ${jette > 0 ? `<g opacity="${(1 - entre(l, 9.0, 0.5)).toFixed(3)}"><circle cx="${mix(480, 420, jette)}" cy="${mix(860, 990, jette * jette)}" r="12" fill="#efe0bb" stroke="#c4ab7c" stroke-width="2"/></g>` : ""}
    ${missionnaires(ctx, 330, 1000, 0.84, 1, { sourcils: ferme > 0.5 ? "triste" : undefined })}`;
};
HUD.diotrephe = (ctx) => {
  const l = ctx.t - ctx.fxDebut("porte");
  return `${vignette("di", 0.3)}${etiquette(520, 420, "« il aime à être le premier »", entre(l, 4.1, 0.4), { couleur: "#fff", fond: "#5a2a4a" })}`;
};

// ---------------------------------------------------------------- 4. La famille empêchée, la nuit dehors
SCENES.dehors = (ctx) => {
  const t = ctx.t, l = t - ctx.fxDebut("dehors");
  const menace = entre(l, 2.7, 0.5), ferme = entre(l, 4.6, 0.8), nuit = entre(l, 6.0, 1.0), assis = l > 6.6;
  const fam = place({ qui: "voisine", brasAvant: menace > 0.5 ? 20 : 110, bouche: menace > 0.5 ? "triste" : "sourire", sourcils: menace > 0.5 ? "triste" : undefined, yeux: yeuxDe(ctx, 5) }, 150, 845, 0.78, 1) +
    place({ qui: "enfant", brasAvant: 30, bouche: menace > 0.5 ? "triste" : "sourire", yeux: yeuxDe(ctx, 6) }, 60, 850, 0.5, 1);
  return `${ciel("de", [[0, teinte("#5a6a9a", "#080c22", nuit)], [1, teinte("#c8a0a0", "#1e2448", nuit)]])}
    ${nuit > 0 ? etoiles(t, 50, 400, nuit) : ""}
    ${maisonPorte(110, 850, { porte: 1 - ferme, mur: teinte("#d8c09a", "#3a3c5a", nuit * 0.8), ombre: teinte("#c0a880", "#2e3048", nuit * 0.8), lumiere: 1, dedans: `<g opacity="${(1 - ferme).toFixed(3)}" transform="translate(-110 -850)">${fam}</g>` })}
    ${dallage(850, 1080, teinte("#c4ac84", "#2a2c44", nuit), teinte("#a8916c", "#20223a", nuit))}
    ${eclairage("de-e", [mix(1, 0.62, nuit), mix(1, 0.66, nuit), mix(1, 0.95, nuit)], 1)}
    ${eclaire("de-e", (assis ? `<rect x="360" y="912" width="400" height="88" rx="6" fill="#8a7a6a"/><path d="M360 940h400M360 970h400M450 912v28M560 940v30M660 912v28" stroke="#6a5c50" stroke-width="3"/>` : "") + missionnaires(ctx, assis ? 470 : 560, assis ? 1000 : 995, 0.8, -1, { assis, sourcils: "triste", regard: assis ? "bas" : undefined, tete: assis ? 10 : 0, bras: assis ? [40, 40, 40] : [20, 20, 20], objets: assis ? ["", "", ""] : undefined }) +
      (menace > 0 && nuit < 1 ? `<g opacity="${(menace * (1 - nuit)).toFixed(3)}">${place({ qui: "diotrephe", brasAvant: 120 + Math.sin(t * 8) * 6, bouche: "parle", yeux: yeuxDe(ctx, 4), tete: -4 }, 380, 1000, 0.86, -1)}</g>` : ""))}
    ${pluie(t, nuit)}`;
};
HUD.dehors = (ctx) => {
  const l = ctx.t - ctx.fxDebut("dehors");
  return `${vignette("de", 0.45)}${bulle(380, 470, "Recevez-les, et vous serez chassés !", 0.9, entre(l, 2.9, 0.3) * (1 - entre(l, 5.6, 0.4)), { fond: "#5a2a4a", couleur: "#fff", trait: "#3a1a2a", queue: 20 })}`;
};

// ---------------------------------------------------------------- 5-6. Chez Gaïus
SCENES.gaius = (ctx) => {
  const t = ctx.t, lo = t - ctx.fxDebut("ouvre"), lt = t - ctx.fxDebut("table");
  if (lt < -0.2) {
    const ouvre = entre(lo, 1.5, 1.0);
    const g = place({ qui: "gaius", brasAvant: lo > 5.4 ? 110 : 30, brasArriere: lo > 5.4 ? 100 : 10, bouche: "sourire", yeux: yeuxDe(ctx, 4) }, 470, 990, 0.88, -1);
    return `${ciel("ga", [[0, "#3a4a7a"], [0.6, "#d08a6a"], [1, "#f6c890"]])}
      ${collines(440, 20, "#7a5a5a", 3)}
      ${maison(-160, 520, 200, 300, { toitPlat: true, fenetres: 2, mur: "#c89a80", ombreMur: "#b08468" })}
      ${dallage(800, 1080, "#c4a084", "#a88468")}
      ${maisonPorte(500, 850, { porte: ouvre, mur: "#e2c8a4", ombre: "#c8ac88", lumiere: 1 })}
      ${ouvre > 0 ? `${halo("ga-h", 500, 700, 300, "#ffd890", 0.5 * ouvre)}<path d="M430 850l-120 150h380l-120 -150z" fill="#ffd890" opacity="${(0.25 * ouvre).toFixed(3)}"/>` : ""}
      ${ouvre > 0 ? `<g opacity="${ouvre}">${g}</g>` : ""}
      ${eclairage("ga-e", LUMIERES.soir, 1)}
      ${eclaire("ga-e", missionnaires(ctx, 270, 1000, 0.82, 1, { bouche: ouvre > 0.5 ? "sourire" : "grave" }))}`;
  }
  // à table
  const matin = entre(lt, 3.4, 1.0);
  return `${murEnduit(-160, -100, 1040, 900, teinte("#b48a62", "#d8bc90", matin), teinte("#9a7450", "#c0a478", matin), 17)}
    <path d="M-160 -100H880v70H-160z" fill="#5a3d25"/>
    <rect x="480" y="220" width="150" height="180" rx="6" fill="${teinte("#1a2240", "#f6d6a0", matin)}"/><path d="M555 220v180M480 310h150" stroke="#5a3d25" stroke-width="8"/>
    ${dallage(800, 1080, "#9a7a58", "#7d6244")}
    ${halo("gt-h", 360, 720, 380, "#ffc35a", 0.5 * (1 - matin))}
    ${eclairage("gt-e", [mix(1.08, 1.02, matin), mix(0.9, 0.98, matin), mix(0.72, 0.92, matin)], 1)}
    ${eclaire("gt-e", (matin < 0.5 ? place({ qui: "gaius", objet: lt < 2.0 ? "cruche" : "panier", brasAvant: 60, bouche: "sourire", yeux: yeuxDe(ctx, 4), tete: 6 }, 380, 960, 0.84, lt < 1.2 ? -1 : 1) : "") +
      `<g transform="translate(370 800)"><rect x="-150" y="0" width="300" height="22" rx="4" fill="#7a5535"/><rect x="-140" y="22" width="18" height="178" fill="#5a3d25"/><rect x="122" y="22" width="18" height="178" fill="#5a3d25"/>
        ${[-90, -20, 50].map((x) => `<ellipse cx="${x}" cy="-8" rx="26" ry="11" fill="#c9883e"/><path d="M${x - 15} -12q15 -6 30 0" stroke="#e0a65a" stroke-width="3" fill="none"/>`).join("")}
        <path d="M96 0l6 -36h24l6 36z" fill="#b5653a"/></g>` +
      lampeHuile("gt-l", 300, 800, t, 0.7, 1 - matin) +
      `<g transform="translate(250 1010)"><ellipse cx="0" cy="-8" rx="46" ry="15" fill="#8a6a54"/><ellipse cx="0" cy="-13" rx="36" ry="9" fill="#9ac0d0"/></g>` +
      (matin < 0.5 ? banc(130, 1000, 0.8) + banc(620, 1000, 0.8) : "") +
      (matin < 0.5
        ? place({ qui: "disciple", assis: true, brasAvant: 40, bouche: boucheDe(ctx, "jeune", "sourire"), yeux: yeuxDe(ctx, 1) }, 120, 1000, 0.84, 1) +
          place({ qui: "tychique", assis: true, brasAvant: 40, bouche: "sourire", yeux: yeuxDe(ctx, 2) }, 580, 1000, 0.84, -1) +
          place({ qui: "timothee", assis: true, brasAvant: 40, bouche: "sourire", yeux: yeuxDe(ctx, 3) }, 670, 1000, 0.84, -1)
        : place({ qui: "disciple", objet: lt > 4.3 ? "sac" : "baton", brasAvant: lt > 4.3 ? 60 : 20, bouche: boucheDe(ctx, "jeune", "sourire"), yeux: yeuxDe(ctx, 1) }, 110, 1005, 0.84, 1) +
          place({ qui: "gaius", objet: lt < 4.3 ? "sac" : undefined, brasAvant: lt < 4.3 ? 70 : 100, brasArriere: lt < 4.3 ? 10 : 90, bouche: "sourire", yeux: yeuxDe(ctx, 4) }, 270, 1000, 0.86, -1) +
          place({ qui: "tychique", objet: "baton", brasAvant: 20, bouche: "sourire", yeux: yeuxDe(ctx, 2) }, 560, 1005, 0.82, -1) +
          place({ qui: "timothee", objet: "baton", brasAvant: 20, bouche: "sourire", yeux: yeuxDe(ctx, 3) }, 660, 1010, 0.82, -1)))}`;
};
HUD.gaius = (ctx) => {
  const lo = ctx.t - ctx.fxDebut("ouvre"), lt = ctx.t - ctx.fxDebut("table");
  return `${vignette("ga", 0.4)}${etiquette(500, 420, "« comme à des frères »", entre(lo, 5.6, 0.4) * (1 - entre(lt, -0.4, 0.3)), { couleur: "#5a3a00", fond: OR_C })}
    ${etiquette(360, 420, "des provisions pour la route", entre(lt, 4.0, 0.4), { couleur: "#fff", fond: "#03615d" })}`;
};

// ---------------------------------------------------------------- 7. Titre
SCENES.titre = (ctx) => {
  const t = ctx.t;
  return `<defs><radialGradient id="ti-f" cx=".5" cy=".72" r=".75"><stop offset="0" stop-color="#5a3018"/><stop offset="1" stop-color="#120806"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#ti-f)"/>
    ${poussiere(t, 30, "#ffd27a", [120, 300, 480, 600], 18, 6)}
    <g transform="translate(360 840)"><path d="M-70 0V-200q70 -60 140 0V0z" fill="#ffd890"/><path d="M70 0V-200q-30 -26 -50 -30V-30z" fill="#6b4a30"/>${halo("ti-p", 0, -100, 260, "#ffd890", 0.4)}</g>`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.35, 0.7), b = entre(ctx.lt, 0.9, 0.7), c = entre(ctx.lt, 1.6, 0.7);
  return `${vignette("ti", 0.5)}
    <text x="360" y="${360 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="62" fill="#fff1d8" opacity="${a}">N'imite pas le mal,</text>
    <text x="360" y="${448 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="72" fill="${OR_C}" opacity="${b}">mais le bien</text>
    <g opacity="${c}"><path d="M260 492h200" stroke="${OR_C}" stroke-width="2"/>
      <text x="360" y="528" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="4" fill="#f3e2c8">3 JEAN</text></g>`;
};

// ---------------------------------------------------------------- 8-9. La lettre de Jean
SCENES.lettre = (ctx) => {
  const t = ctx.t;
  return `${murEnduit(-160, -100, 1040, 900, "#8a6a4a", "#76583a", 23)}
    <path d="M-160 -100H880v70H-160z" fill="#3a2614"/>
    <rect x="60" y="400" width="130" height="150" rx="6" fill="#1a2240"/><path d="M125 400v150M60 475h130" stroke="#3a2614" stroke-width="8"/>
    ${dallage(820, 1080, "#7a5e44", "#5e4632")}
    ${halo("le-h", 360, 700, 380, "#ffc35a", 0.5)}
    ${eclairage("le-e", LUMIERES.lampe, 1)}
    ${eclaire("le-e", siege(190, 1000, 0.92) + place({ qui: "jeanVieux", assis: true, objet: "plume", brasAvant: 64 + Math.sin(t * 6) * 4, bouche: boucheDe(ctx, "jean", "grave"), yeux: yeuxDe(ctx, 1), regard: "bas", tete: 10 }, 190, 1000, 0.92, 1) +
      `<g transform="translate(300 770)"><rect x="-110" y="0" width="220" height="22" rx="4" fill="#7a5535"/><rect x="-100" y="22" width="18" height="200" fill="#5a3d25"/><rect x="82" y="22" width="18" height="200" fill="#5a3d25"/>
        <rect x="-90" y="-10" width="120" height="12" rx="2" fill="#efe0bb"/><path d="M-80 -6h100" stroke="#8b6f47" stroke-width="2"/></g>` +
      lampeHuile("le-l", 360, 768, t, 0.8, 1) +
      place({ qui: "disciple", objet: "baton", brasAvant: 20, bouche: "grave", yeux: yeuxDe(ctx, 2), tete: 6 }, 540, 1000, 0.84, -1) +
      place({ qui: "tychique", objet: "baton", brasAvant: 20, bouche: "grave", yeux: yeuxDe(ctx, 3), tete: 4 }, 650, 1005, 0.84, -1))}`;
};
HUD.lettre = () => vignette("le", 0.55);

// ---------------------------------------------------------------- 10-11. Deux portes
SCENES.portes = (ctx) => {
  const t = ctx.t, lp = t - ctx.fxDebut("premier"), lf = t - ctx.fxDebut("freres");
  const droite = entre(lf, 0, 0.6);
  const gauche = `<g><rect x="-160" y="-100" width="520" height="1180" fill="#3a2a40"/>
      <rect x="-160" y="800" width="520" height="280" fill="#2e2234"/>
      <rect x="40" y="380" width="120" height="420" fill="#4a2a3a" stroke="#2a1a22" stroke-width="6"/><path d="M40 590h120" stroke="#2a1a22" stroke-width="12"/><circle cx="140" cy="600" r="7" fill="#c9a46a"/>
      <rect x="170" y="840" width="200" height="40" fill="#6a4a5a"/><rect x="190" y="800" width="160" height="40" fill="#7a5a6a"/>
      ${siege(270, 800, 0.95)}${place({ qui: "diotrephe", assis: true, brasAvant: 24, brasArriere: 10, bouche: "grave", yeux: yeuxDe(ctx, 4), tete: -6 }, 270, 800, 0.9, -1)}</g>`;
  const doite = `<g><rect x="360" y="-100" width="520" height="1180" fill="#e2c49a"/>
      <rect x="360" y="800" width="520" height="280" fill="#b89a74"/>
      <path d="M560 800V500q60 -50 120 0v300z" fill="#ffe0a0"/><path d="M680 800V500q-20 -16 -30 -18V790z" fill="#6b4a30"/>
      ${halo("po-h", 620, 640, 220, "#ffd890", 0.4)}
      <g transform="translate(470 860)"><rect x="-100" y="0" width="200" height="18" rx="4" fill="#7a5535"/>${[-60, 0, 60].map((x) => `<ellipse cx="${x}" cy="-8" rx="22" ry="10" fill="#c9883e"/>`).join("")}</g>
      ${place({ qui: "gaius", brasAvant: 100, brasArriere: 90, bouche: "sourire", yeux: yeuxDe(ctx, 5) }, 560, 1000, 0.86, -1)}
      ${place({ qui: "disciple", brasAvant: 30, bouche: "sourire", yeux: yeuxDe(ctx, 6) }, 420, 1005, 0.78, 1)}</g>`;
  return `${gauche}${doite}
    <rect x="-160" y="-100" width="520" height="1180" fill="#000" opacity="${(0.5 * droite).toFixed(3)}"/>
    <rect x="360" y="-100" width="520" height="1180" fill="#000" opacity="${(0.5 * (1 - droite) * entre(lp, 0, 0.6)).toFixed(3)}"/>
    <path d="M360 -100V1080" stroke="#fff6df" stroke-width="6"/>`;
};
HUD.portes = (ctx) => {
  const t = ctx.t, lp = t - ctx.fxDebut("premier"), lf = t - ctx.fxDebut("freres");
  return `${vignette("po", 0.35)}
    ${etiquette(180, 300, "la première place", entre(lp, 0.4, 0.4) * (1 - 0.6 * entre(lf, 0, 0.5)), { couleur: "#fff", fond: "#5a2a4a", taille: 20 })}
    ${etiquette(180, 360, "porte fermée", entre(lp, 3.0, 0.4) * (1 - 0.6 * entre(lf, 0, 0.5)), { couleur: "#fff", fond: "#5a2a4a", taille: 20 })}
    ${etiquette(540, 300, "les frères", entre(lf, 0.4, 0.4), { couleur: "#5a3a00", fond: OR_C, taille: 20 })}
    ${etiquette(540, 360, "porte ouverte", entre(lf, 2.6, 0.4), { couleur: "#5a3a00", fond: OR_C, taille: 20 })}`;
};

// ---------------------------------------------------------------- 12. Ouvriers avec eux : la carte
SCENES.carte = (ctx) => {
  const t = ctx.t, l = t - ctx.fxDebut("carte");
  const villages = [[300, 520, 1.6], [430, 420, 2.4], [560, 540, 3.2], [600, 380, 4.0], [470, 660, 4.6]];
  const depart = [140, 620];
  let prev = depart;
  const chemins = villages.map(([x, y, d]) => { const u = entre(l, d - 0.6, 0.6), [x0, y0] = prev; prev = [x, y]; return u > 0 ? `<path d="M${x0} ${y0}L${mix(x0, x, u).toFixed(1)} ${mix(y0, y, u).toFixed(1)}" stroke="#7a4a1e" stroke-width="4" stroke-dasharray="10 8" opacity=".8"/>` : ""; }).join("");
  return `<rect x="-160" y="-100" width="1040" height="1180" fill="#e4d2a8"/>
    <rect x="40" y="240" width="640" height="560" rx="20" fill="#efe2c2" stroke="#a8885a" stroke-width="5"/>
    ${[[100, 300], [620, 720], [640, 280]].map(([x, y]) => `<path d="M${x - 30} ${y}l30 -40l30 40z" fill="#c9b08a"/>`).join("")}
    ${chemins}
    <g transform="translate(${depart[0]} ${depart[1]})"><path d="M-40 0v-50l40 -30l40 30v50z" fill="#c98a5a" stroke="#7a4a1e" stroke-width="3"/><rect x="-12" y="-30" width="24" height="30" fill="#ffd890"/></g>
    ${villages.map(([x, y, d], i) => { const a = entre(l, d, 0.4); return `<g transform="translate(${x} ${y})">${[-18, 0, 18].map((dx) => `<rect x="${dx - 10}" y="-24" width="20" height="24" fill="${teinte("#b8a284", "#e8c89a", a)}" stroke="#7a5a3a" stroke-width="2"/>`).join("")}${a > 0 ? `${halo("ca-v" + i, 0, -10, 60, "#ffd27a", 0.7 * a)}` : ""}</g>`; }).join("")}
    ${entre(l, 7.0, 0.5) > 0 ? villages.map(([x, y], i) => `<g opacity="${entre(l, 7.0 + i * 0.15, 0.4)}" transform="translate(${x + 26} ${y - 34})"><ellipse rx="14" ry="7" fill="#c9883e"/><path d="M-8 -2q8 -4 16 0" stroke="#e0a65a" stroke-width="2" fill="none"/></g>`).join("") : ""}`;
};
HUD.carte = (ctx) => {
  const l = ctx.t - ctx.fxDebut("carte");
  return `${vignette("ca", 0.25)}${etiquette(160, 720, "chez Gaïus", entre(l, 0.2, 0.4), { couleur: "#5a3a00", fond: OR_C, taille: 20 })}
    ${etiquette(360, 880, "Gaïus n'y a jamais prêché…", entre(l, 5.4, 0.4), { couleur: "#fff", fond: "#03615d" })}
    ${etiquette(360, 940, "…mais sa table y est arrivée", entre(l, 7.1, 0.4), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 13. À retenir
SCENES.retenir = (ctx) => {
  const t = ctx.t;
  return `${ciel("rt", [[0, "#7ab0dc"], [0.6, "#f6d6a8"], [1, "#fff0c8"]])}
    ${collines(440, 20, "#c9b08a", 3)}
    ${dallage(800, 1080, "#e2cca4", "#c4ac84")}
    ${maisonPorte(480, 850, { porte: 1, mur: "#eed8b0", ombre: "#d6bc94", lumiere: 0.6 })}
    ${place({ qui: "gaius", brasAvant: 130 + Math.sin(t * 5) * 10, bouche: "sourire", yeux: yeuxDe(ctx, 4) }, 470, 990, 0.86, -1)}
    ${missionnaires(ctx, 180, 1000, 0.8, -1, { objets: ["sac", "baton", "baton"], bouche: "sourire" })}`;
};
HUD.retenir = () => vignette("rt", 0.35);

// ---------------------------------------------------------------- 14. Pour nous aujourd'hui
SCENES.aujourdhui = (ctx) => {
  const t = ctx.t, l = LG(ctx, 13);
  const ouvre = entre(l, 8.5, 1.0), table = entre(l, 9.6, 0.8);
  const gens = [["onesime", 380, 3.6, 0.8], ["disciple", 520, 5.1, 0.8], ["vieillard", 640, 6.7, 0.8]];
  return `${ciel("aj", [[0, "#0a1030"], [1, "#2a3060"]])}${etoiles(t, 60, 400, 0.8)}
    ${maisonPorte(170, 850, { porte: ouvre, mur: "#4a4462", ombre: "#3a3650", lumiere: 1, fenetre: "#ffd27a", dedans: table > 0 ? `<g opacity="${table}"><rect x="-60" y="-110" width="120" height="14" fill="#7a5535"/>${[-36, 0, 36].map((x) => `<ellipse cx="${x}" cy="-116" rx="14" ry="6" fill="#c9883e"/>`).join("")}</g>` : "" })}
    ${halo("aj-p", 170, 700, 300, "#ffd890", 0.5 * ouvre)}
    ${ouvre > 0 ? `<path d="M100 850l-90 150h330l-90 -150z" fill="#ffd890" opacity="${(0.25 * ouvre).toFixed(3)}"/>` : ""}
    ${dallage(850, 1080, "#2e3048", "#22243a")}
    ${eclairage("aj-e", [mix(0.72, 1.0, ouvre), mix(0.76, 0.92, ouvre), mix(1.0, 0.85, ouvre)], 1)}
    ${eclaire("aj-e", gens.map(([q, x, d, s], i) => { const a = entre(l, d, 0.5); return a > 0 ? `<g opacity="${a}">${place({ qui: q, objet: i === 1 ? "sac" : undefined, pas: ouvre > 0 && ouvre < 1 ? t * 3 + i : undefined, brasAvant: 20, bouche: ouvre > 0.5 ? "sourire" : "grave", yeux: yeuxDe(ctx, i + 3), regard: ouvre > 0.5 ? undefined : "bas", tete: ouvre > 0.5 ? 0 : 8 }, x - ouvre * 40, 1000, s, -1)}</g>` : ""; }).join(""))}`;
};
HUD.aujourdhui = (ctx) => {
  const l = LG(ctx, 13);
  const disp = 1 - entre(l, 8.3, 0.5);
  return `${vignette("aj", 0.4)}
    ${etiquette(380, 560, "un nouveau venu", entre(l, 3.7, 0.4) * disp, { couleur: "#fff", fond: "#5a3a3a", taille: 19 })}
    ${etiquette(520, 480, "un étudiant loin de chez lui", entre(l, 5.2, 0.4) * disp, { couleur: "#fff", fond: "#5a3a3a", taille: 19 })}
    ${etiquette(600, 400, "un voisin seul", entre(l, 6.8, 0.4) * disp, { couleur: "#fff", fond: "#5a3a3a", taille: 19 })}
    ${etiquette(440, 420, "ouvrier avec Dieu", entre(l, 10.8, 0.4), { couleur: "#5a3a00", fond: OR_C, taille: 24 })}`;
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
