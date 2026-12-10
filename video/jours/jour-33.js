// Jour 33 — « Pas comme les autres » (1 Thessaloniciens 4.13-18)

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const GREC = `font-family="DejaVu Serif, Noto Serif, serif"`;

// ---------------------------------------------------------------- 1. La stèle romaine, de nuit
SCENES.stele = (ctx) => {
  const t = ctx.t;
  const lettres = ["N", "F", "F", "N", "S", "N", "C"];
  const tTrad = ctx.fxDebut("traduction");
  // Groupes de la traduction : NF / F / NS / NC, avec l'instant où la voix les dit.
  const groupes = [[0, 1], [2], [3, 4], [5, 6]];
  const instants = [tTrad + 2.0, tTrad + 3.4, tTrad + 4.3, tTrad + 5.7];
  const actif = (i) => { const g = groupes.findIndex((gr) => gr.includes(i)); return g < 0 ? 0 : entre(t, instants[g] - 0.2, 0.3) * (1 - entre(t, (instants[g + 1] ?? 99) - 0.2, 0.3)); };
  const ligne = (idx, y) => idx.map((i, k) => {
    const a = entre(t, 1.45 + i * 0.42, 0.25), x = 360 + (k - (idx.length - 1) / 2) * 74, h = actif(i);
    return `<g opacity="${a}" transform="translate(${x} ${y}) scale(${0.85 + a * 0.15 + h * 0.12})">
      <text y="2" text-anchor="middle" ${SERIF} font-size="72" fill="#7c776c">${lettres[i]}</text>
      <text text-anchor="middle" ${SERIF} font-size="72" fill="${teinte("#3a372f", "#b8862a", h)}">${lettres[i]}</text>
    </g>` + (k < idx.length - 1 ? `<circle cx="${x + 37}" cy="${y - 22}" r="5" fill="#4a463d" opacity="${a}"/>` : "");
  }).join("");
  const stelesFond = [[-90, 780, 0.7], [70, 820, 0.85], [620, 800, 0.8], [790, 770, 0.65]].map(([x, y, s]) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 0v-260l70 -50l70 50v260z" fill="#36405c"/><path d="M-50 -230h100" stroke="#2a3149" stroke-width="5"/><rect x="-50" y="-200" width="100" height="120" fill="#2e3651"/></g>`).join("");
  return `${ciel("st", [[0, "#0a1230"], [0.55, "#1d2c57"], [1, "#3a4a72"]])}
    ${etoiles(t, 90, 600)}
    ${lune("st", 590, 170, 36)}
    ${collines(700, 40, "#1c2846", 2)}
    ${cypres(-40, 760, 380, "#111a2e", "#1f2c48", t, 1)}${cypres(60, 780, 300, "#131d33", "#22304e", t, 2)}${cypres(690, 770, 420, "#111a2e", "#1f2c48", t, 3)}${cypres(790, 790, 300, "#131d33", "#22304e", t, 4)}
    ${collines(800, 18, "#16213a", 7)}
    ${stelesFond}
    ${brume("st", 770, t, "#aebbe0", 0.22)}
    <!-- La stèle -->
    <g>
      <path d="M190 905h340v-28h-340z" fill="#8d8a80"/><path d="M178 930h364v-26h-364z" fill="#7a776e"/>
      <rect x="206" y="300" width="308" height="580" fill="#d9d4c5"/>
      <rect x="430" y="300" width="84" height="580" fill="#bfb9a8"/>
      <path d="M186 300h348l-174 -110z" fill="#cfc9b8"/><path d="M360 190l174 110h-44z" fill="#b5af9e"/>
      <path d="M186 300h348" stroke="#a9a392" stroke-width="10"/>
      <circle cx="360" cy="258" r="20" fill="none" stroke="#a9a392" stroke-width="5"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M360 258l${(Math.cos(i) * 16).toFixed(1)} ${(Math.sin(i) * 16).toFixed(1)}" stroke="#a9a392" stroke-width="3"/>`).join("")}
      <path d="M176 300l-12 -24l34 10zM544 300l12 -24l-34 10z" fill="#cfc9b8"/>
      <rect x="226" y="330" width="268" height="440" fill="none" stroke="#b3ad9c" stroke-width="4"/>
      <text x="360" y="392" text-anchor="middle" ${SERIF} font-size="44" fill="#5c584d" letter-spacing="10">D · M</text>
      <path d="M262 415h196" stroke="#b3ad9c" stroke-width="3"/>
      ${ligne([0, 1, 2], 520)}
      ${ligne([3, 4, 5, 6], 625)}
      <path d="M262 672h196" stroke="#b3ad9c" stroke-width="3"/>
      <path d="M300 720q60 -28 120 0q-60 18 -120 0z" fill="#b3ad9c" opacity=".7"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<ellipse cx="${215 + hasard(i + 40) * 290}" cy="${310 + hasard(i + 41) * 560}" rx="${8 + hasard(i) * 16}" ry="${4 + hasard(i + 2) * 7}" fill="#9fa58c" opacity=".35"/>`).join("")}
      <path d="M470 340l-10 40l8 30l-12 46" stroke="#a9a392" stroke-width="2.5" fill="none"/>
      <rect x="206" y="300" width="308" height="580" fill="#3b4f86" opacity=".18"/>
    </g>
    ${herbes(905, 60, t, "#2f4a3a", null, 3)}
    ${lampeHuile("st", 470, 902, t, 0.9, 0.8)}
    ${brume("st2", 900, t * 1.3, "#c5cfee", 0.18)}`;
};

HUD.stele = (ctx) => {
  const tTrad = ctx.fxDebut("traduction");
  const lignes = [["NON FUI", "Je n'étais pas."], ["FUI", "J'ai été."], ["NON SUM", "Je ne suis plus."], ["NON CURO", "Peu m'importe."]];
  const instants = [tTrad + 2.0, tTrad + 3.4, tTrad + 4.3, tTrad + 5.7];
  const panneau = entre(ctx.t, tTrad + 1.2, 0.5);
  return `${vignette("st", 0.55)}
    <g opacity="${panneau}" transform="translate(0 ${(1 - panneau) * 20})">
      <rect x="60" y="728" width="600" height="250" rx="22" fill="#0b1430" opacity=".86"/>
      <rect x="60" y="728" width="600" height="250" rx="22" fill="none" stroke="#c99a52" stroke-width="2" opacity=".6"/>
      ${lignes.map(([la, fr], i) => { const a = entre(ctx.t, instants[i] - 0.25, 0.35);
        return `<g opacity="${a}" transform="translate(${(1 - a) * -16} 0)"><text x="100" y="${788 + i * 54}" ${SERIF} font-size="30" fill="#f2c46a">${la}</text>
          <text x="300" y="${788 + i * 54}" ${SANS} font-size="25" font-weight="500" fill="#eef0f7">${fr}</text></g>`; }).join("")}
    </g>`;
};

// ---------------------------------------------------------------- 2. Titre : « Pas comme les autres »
SCENES.titre = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const pas = lt * 9;
  const gris = [["villageois", 40], ["voisine", 120], ["voisin", 200], ["villageoise", 275]].map(([qui, x], i) =>
    place({ qui, tete: 14, yeux: "fermes", sourcils: "triste", bouche: "triste", brasAvant: 4 + Math.sin(t * 2 + i) * 4, sansOmbre: true }, x - pas, 930 + Math.abs(Math.sin(t * 3 + i)) * -4, 0.78, -1)).join("");
  const lumiere = entre(lt, 0.3, 1.6);
  return `${ciel("ti", [[0, "#13262e"], [0.6, "#2d4a4c"], [1, "#6b6146"]])}
    ${etoiles(t, 40, 380, 0.6)}
    ${halo("ti", 600, 640, 520, "#ffd27a", 0.55 * lumiere)}
    ${collines(760, 34, "#1f3236", 5)}
    ${collines(830, 14, "#172628", 9)}
    <defs><filter id="ti-gris"><feColorMatrix type="matrix" values=".18 .2 .2 0 .03  .18 .22 .22 0 .05  .2 .22 .26 0 .07  0 0 0 1 0"/></filter></defs>
    <g filter="url(#ti-gris)" opacity=".92">${gris}</g>
    ${place({ qui: "soeur", regard: "haut", tete: -8, bouche: "sourire", yeux: yeuxDe(ctx, 2), objet: "lampe", brasAvant: 62 + Math.sin(t * 1.4) * 2 }, 520, 930 + souffle(ctx, 2), 0.95)}
    ${poussiere(t, 26, "#ffe2a0", [380, 300, 400, 700], 10)}`;
};

HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.35, 0.7), b = entre(ctx.lt, 0.9, 0.7), c = entre(ctx.lt, 1.6, 0.7);
  return `${vignette("ti", 0.5)}
    <text x="360" y="${300 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="76" fill="#fff6df" opacity="${a}">Pas comme</text>
    <text x="360" y="${384 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="76" fill="#f6c75a" opacity="${b}">les autres</text>
    <g opacity="${c}"><path d="M250 424h220" stroke="#f6c75a" stroke-width="2"/>
      <text x="360" y="462" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="3" fill="#dfe9e6">1 THESSALONICIENS 4.13-18</text></g>`;
};

// ---------------------------------------------------------------- 3. Le port de Thessalonique
SCENES.port = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const soir = entre(lt, 5.0, 3.0);
  const cielH = teinte("#7cc0e0", "#3b3f6e", soir), cielM = teinte("#b8e0ef", "#d9846a", soir), cielB = teinte("#f4e7c9", "#f6c27a", soir);
  const ville = [];
  // Maisons de la ville sur la colline, à droite, en rangs étagés
  const rangs = [[560, 0.62, 9], [610, 0.75, 8], [665, 0.9, 7]];
  rangs.forEach(([y, s, n], r) => {
    for (let i = 0; i < n; i++) {
      const x = 330 + i * 72 * s * 1.3 + (r % 2) * 30 + hasard(i + r * 20) * 14, w = (58 + hasard(i + r * 9) * 30) * s, h = (50 + hasard(i + r * 7) * 34) * s;
      ville.push(maison(x, y - h + hasard(i + 3 + r) * 10, w, h, { fenetres: hasard(i + r) > 0.4 ? 2 : 1, porte: false, allume: soir * (hasard(i + r * 5) > 0.35 ? 0.95 : 0), mur: teinte("#f1e6d0", "#d8b89a", soir), ombreMur: teinte("#d8c6a6", "#b8957a", soir), toit: teinte("#c0663d", "#8e4a33", soir) }));
    }
  });
  const fuite = entre(lt, 5.6, 2.6);
  const marcheurs = [0, 1, 2].map((i) => place({ qui: ["paul", "silvain", "timothee"][i], brasAvant: i === 0 ? 40 : 6 + Math.sin(t * 4 + i) * 6, objet: i === 0 ? "lampe" : undefined, bouche: "grave", sansOmbre: true }, 80 - i * 34 - fuite * 120, 742 + Math.abs(Math.sin(t * 4 + i)) * -2, 0.24, -1)).join("");
  return `${ciel("po", [[0, cielH], [0.5, cielM], [1, cielB]])}
    ${astre("po", 140 + soir * 40, 190 + soir * 250, 38, teinte("#fff4c2", "#ffb56b", soir), "#fff1b8", 0.5)}
    ${nuages(t, [[0, 120, 0.7, 6], [420, 70, 0.9, 4], [760, 200, 0.6, 7], [200, 290, 0.45, 5, 0.8]], teinte("#ffffff", "#f6c2a0", soir), teinte("#dfe8ef", "#c98a7e", soir))}
    ${montagne(60, 520, 560, 250, teinte("#8fa6bf", "#6b6486", soir))}
    ${montagne(-120, 520, 380, 150, teinte("#a3b5c9", "#7d7392", soir))}
    ${mer("po", 518, t, teinte("#4c9fbf", "#c4877a", soir), teinte("#2a6f8f", "#4a4d75", soir), teinte("#effaff", "#ffe2b6", soir))}
    ${bateau(150, 600, 0.55, t, "#efe2c4", "#6b4426", 1)}
    ${bateau(-60, 560, 0.35, t, "#e9d5b0", "#5d3a20", 2)}
    <!-- La ville, ses remparts et ses collines -->
    <path d="M300 760Q420 470 880 430V780H300z" fill="${teinte("#b9a77c", "#8a6f5e", soir)}"/>
    ${ville.join("")}
    <path d="M290 700h600v30H290z" fill="${teinte("#c8b38a", "#97795f", soir)}"/>
    ${[310, 470, 630, 790].map((x) => `<rect x="${x}" y="664" width="44" height="66" fill="${teinte("#bfa77c", "#8c6f57", soir)}"/>${[0, 1, 2].map((k) => `<rect x="${x + k * 16}" y="656" width="10" height="10" fill="${teinte("#bfa77c", "#8c6f57", soir)}"/>`).join("")}`).join("")}
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => `<rect x="${296 + k * 60}" y="692" width="12" height="10" fill="${teinte("#c8b38a", "#97795f", soir)}"/>`).join("")}
    <!-- Temple sur l'acropole -->
    <g transform="translate(640 455)"><path d="M-70 0h140l-70 -28z" fill="${teinte("#efe6d2", "#c9a48a", soir)}"/>${[-56, -28, 0, 28, 56].map((x) => `<rect x="${x - 5}" y="0" width="10" height="50" fill="${teinte("#f3ebda", "#d2ae93", soir)}"/>`).join("")}<rect x="-74" y="50" width="148" height="8" fill="${teinte("#d8cbb0", "#a8856c", soir)}"/></g>
    ${cypres(560, 480, 90, "#3a5a3a", "#4f7a4b", t, 1)}${cypres(735, 452, 80, "#3a5a3a", "#4f7a4b", t, 2)}
    <!-- Route qui quitte la ville, à gauche -->
    <path d="M-160 760Q60 730 300 745L300 770Q60 760 -160 790z" fill="${teinte("#c9b48a", "#8c7460", soir)}"/>
    <g opacity="${fuite > 0 ? 1 : 0}">${marcheurs}${halo("po-l", 78 - fuite * 120, 700, 46, "#ffd27a", 0.8 * soir)}</g>
    <!-- Le quai -->
    <rect x="-160" y="770" width="1040" height="310" fill="${teinte("#b59a72", "#7a6152", soir)}"/>
    ${Array.from({ length: 13 }, (_, i) => `<rect x="${-160 + i * 82}" y="770" width="78" height="26" fill="${teinte("#c9ae84", "#8d725f", soir)}"/>`).join("")}
    ${Array.from({ length: 6 }, (_, r) => Array.from({ length: 12 }, (_, i) => `<rect x="${-160 + i * 92 + (r % 2) * 46}" y="${800 + r * 46}" width="88" height="42" rx="3" fill="${teinte("#bfa47a", "#826957", soir)}" opacity="${0.7 + hasard(i + r * 12) * 0.3}"/>`).join("")).join("")}
    ${[[420, 860], [452, 866], [436, 838]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-14 0q-4 -40 14 -54q18 14 14 54q-14 10 -28 0z" fill="#b5673a"/><path d="M-8 -54h16" stroke="#8a4a26" stroke-width="5"/></g>`).join("")}
    <rect x="640" y="800" width="30" height="40" rx="8" fill="#5a4030"/><path d="M600 830q40 -30 80 -10" stroke="#8a7a5a" stroke-width="4" fill="none"/>
    ${place({ qui: "villageois", objet: "cruche", brasAvant: 100, bouche: "grave", yeux: yeuxDe(ctx, 4) }, 230 + Math.sin(lt * 0.5) * 10, 900, 0.62, 1)}
    ${place({ qui: "villageoise", brasAvant: 10, bouche: "sourire", yeux: yeuxDe(ctx, 5) }, 560, 935, 0.66, -1)}
    <rect x="-160" y="0" width="1040" height="1080" fill="#1a1238" opacity="${soir * 0.22}"/>`;
};
HUD.port = () => vignette("po", 0.35);

// ---------------------------------------------------------------- 4. La cour de la maison en deuil
function decorCour(ctx, p) {
  const t = ctx.t;
  return `${ciel(p, [[0, "#1f2d55"], [0.12, "#4a4f7a"], [0.2, "#b27a72"]], 220)}
    ${etoiles(t, 20, 160, 0.7)}
    ${murEnduit(-160, 150, 1040, 720, "#e4d3b4", "#ccb48e", 4)}
    <rect x="-160" y="650" width="1040" height="220" fill="#9c3d2e"/><path d="M-160 650h1040" stroke="#e6c25d" stroke-width="6"/>
    <rect x="-160" y="660" width="1040" height="210" fill="#000" opacity=".08"/>
    <!-- Toit qui avance au-dessus de la cour -->
    <path d="M-160 150h1040v30h-1040z" fill="#8e4a2b"/>
    ${Array.from({ length: 30 }, (_, i) => `<path d="M${-160 + i * 36} 182q18 18 36 0" fill="#a85a35" stroke="#7c3d22" stroke-width="2"/>`).join("")}
    <!-- Porte avec rideau -->
    <rect x="520" y="390" width="170" height="480" fill="#3c2a20"/><path d="M510 390h190" stroke="#7a5535" stroke-width="14"/>
    <path d="M528 400q20 230 0 470h70q-24 -230 -10 -470z" fill="#5d7a8c"/><path d="M682 400q-20 230 0 470h-60q18 -230 0 -470z" fill="#4f6a7a"/>
    <!-- Niche avec lampe -->
    <path d="M220 500v-60q40 -40 80 0v60z" fill="#b89d78"/>
    ${lampeHuile(p, 244, 498, t, 0.7, 0.9)}
    ${colonne(-40, 870, 720, 46, "#efe6d4", "#cfc1a5")}${colonne(820, 870, 720, 46, "#efe6d4", "#cfc1a5")}
    ${dallage(870, 1080, "#c9b18b", "#a08861")}
    <!-- Plante en pot -->
    <g transform="translate(60 880)"><path d="M-40 0l8 -70h64l8 70z" fill="#b8693c"/><path d="M-36 -62h72" stroke="#8a4a26" stroke-width="6"/>
      ${[[-30, -120, 30], [0, -150, 36], [32, -118, 28], [-10, -96, 24], [18, -94, 22]].map(([a, b, r]) => `<ellipse cx="${a + Math.sin(t * 1.2 + a) * 2}" cy="${b}" rx="${r}" ry="${r * 0.7}" fill="#5f7d4c"/>`).join("")}</g>`;
}

SCENES.cour = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const tVois = ctx.fxDebut("voisins");
  const arrive = entre(t, tVois - 0.3, 1.6);
  const leve = ctx.ligne.voix === "narr" ? entre(t, ctx.ligne.debut + 0.6, 1.2) : 0;
  const nonDeLaTete = Math.sin(t * 5) * 5 * entre(t, tVois + 0.8, 0.5) * (1 - entre(t, tVois + 4.2, 0.6));
  return `${decorCour(ctx, "co")}
    <!-- Banc, manteau plié du frère, sandales -->
    <rect x="150" y="840" width="300" height="22" rx="6" fill="#7a5535"/><rect x="170" y="862" width="18" height="60" fill="#5a3d25"/><rect x="412" y="862" width="18" height="60" fill="#5a3d25"/>
    <path d="M360 840q10 -30 70 -30q20 0 20 30z" fill="#6d7f62"/><path d="M372 826q30 -10 64 -4" stroke="#58684f" stroke-width="4" fill="none"/>
    <ellipse cx="480" cy="935" rx="22" ry="7" fill="#6b4f2e"/><ellipse cx="512" cy="940" rx="22" ry="7" fill="#6b4f2e"/>
    ${place({ qui: "soeur", assis: true, tete: 12 - leve * 22, larmes: leve < 0.5, larmesT: t, regard: leve > 0.5 ? "haut" : "bas", yeux: leve > 0.5 ? yeuxDe(ctx, 2) : "ouverts", sourcils: "triste", bouche: boucheDe(ctx, "femme", "triste"), brasAvant: 30, brasArriere: 10 }, 250, 930 + souffle(ctx, 1) * 0.6, 1.1)}
    <g opacity="${arrive}">
      ${place({ qui: "voisine", tete: nonDeLaTete, bouche: "grave", sourcils: "triste", yeux: yeuxDe(ctx, 6), brasAvant: 20 }, 780 - arrive * 170, 925, 1.0, -1)}
      ${place({ qui: "voisin", tete: -nonDeLaTete, bouche: "grave", yeux: yeuxDe(ctx, 7), brasAvant: 40 + Math.sin(t * 2) * 10 * entre(t, tVois + 1, 0.5), brasArriere: 6 }, 880 - arrive * 140, 945, 1.05, -1)}
    </g>
    ${poussiere(t, 18, "#ffd89a", [120, 380, 300, 300], 6)}`;
};
HUD.cour = (ctx) => `${vignette("co", 0.55)}<rect width="720" height="1000" fill="#20183a" opacity=".12"/>`;

// ---------------------------------------------------------------- 5. Le papyrus d'Égypte
const PAPYRUS = [
  "ΕΙΡΗΝΗ ΤΑΟΝΝΩΦΡΕΙ", "ΚΑΙ ΦΙΛΩΝΙ ΕΥΨΥΧΕΙΝ ·", "ΟΥΤΩΣ ΕΛΥΠΗΘΗΝ ΚΑΙ", "ΕΚΛΑΥΣΑ ΕΠΙ ΤΩ ΕΥΜΟΙΡΩ", "ΩΣ ΕΠΙ ΔΙΔΥΜΑΤΟΣ ΕΚΛΑΥΣΑ ·",
  "ΑΛΛ ΟΜΩΣ ΟΥΔΕΝ ΔΥΝΑΤΑΙ", "ΤΙΣ ΠΡΟΣ ΤΑ ΤΟΙΑΥΤΑ ·", "ΠΑΡΗΓΟΡΕΙΤΕ ΟΥΝ", "ΕΑΥΤΟΥΣ.", "ΕΥ ΠΡΑΤΤΕΤΕ.",
];
SCENES.papyrus = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const tFin = ctx.fxDebut("fin-lettre");
  const fibres = Array.from({ length: 60 }, (_, i) => `<path d="M112 ${250 + i * 11 + hasard(i) * 4}h${496}" stroke="#c9a96a" stroke-width="${1 + hasard(i + 1) * 1.5}" opacity="${0.18 + hasard(i + 2) * 0.2}"/>`).join("") +
    Array.from({ length: 40 }, (_, i) => `<path d="M${114 + i * 12.4 + hasard(i + 5) * 4} 240v660" stroke="#b8955a" stroke-width="1" opacity="${0.1 + hasard(i + 6) * 0.12}"/>`).join("");
  const bordG = () => { let d = ""; for (let y = 236; y <= 904; y += 14) d += `${d ? "L" : "M"}${(110 - hasard(y) * 9).toFixed(1)} ${y}`; return d; };
  const bordD = () => { let d = ""; for (let y = 904; y >= 236; y -= 14) d += `L${(610 + hasard(y + 3) * 9).toFixed(1)} ${y}`; return d; };
  const bordH = () => { let d = ""; for (let x = 610; x >= 110; x -= 25) d += `L${x} ${(236 - hasard(x) * 6).toFixed(1)}`; return d; };
  const forme = `${bordG()}L610 906${bordD()}${bordH()}z`;
  const lignes = PAPYRUS.map((txt, i) => {
    const a = entre(lt, 0.6 + i * 0.32, 0.4), fin = i >= 5 && i <= 8;
    const h = fin ? entre(t, tFin + 2.0 + (i - 5) * 0.5, 0.5) : 0;
    return `<g opacity="${a}">
      ${h ? `<rect x="136" y="${312 + i * 52 - 32}" width="${450 * h}" height="44" rx="6" fill="#f2b93a" opacity=".35"/>` : ""}
      <text x="142" y="${312 + i * 52}" ${GREC} font-size="24" letter-spacing="1.5" fill="${teinte("#3f2c1a", "#5a2a10", h)}" opacity="${0.88 - (1 - h) * 0.12 * (i % 3)}">${txt}</text></g>`;
  }).join("");
  return `${planches(-160, -100, 1040, 1180, "#6b4a2f", "#4f3520", 92)}
    ${halo("pa", 120, 230, 520, "#ffc56b", 0.4)}
    <g transform="rotate(-2.5 360 570)">
      <path d="${forme}" fill="#000" opacity=".35" transform="translate(12 16)"/>
      <path d="${forme}" fill="#e7cf98"/>
      <path d="${forme}" fill="none" stroke="#b8955a" stroke-width="3" opacity=".6"/>
      ${fibres}
      <path d="M112 560h496M112 300h496" stroke="#b08a4e" stroke-width="2" opacity=".35"/>
      ${lignes}
      <ellipse cx="500" cy="840" rx="40" ry="24" fill="#9c7a44" opacity=".25"/>
    </g>
    <!-- Calame et encrier -->
    <g transform="translate(630 760)"><ellipse cx="0" cy="40" rx="34" ry="10" fill="#000" opacity=".3"/><path d="M-26 40v-40q26 -14 52 0v40q-26 10 -52 0z" fill="#4a5a6a"/><ellipse cx="0" cy="0" rx="26" ry="8" fill="#1a1f26"/>
      <path d="M-4 -6l-70 -150" stroke="#c8a768" stroke-width="7" stroke-linecap="round"/><path d="M-74 -156l-6 -14" stroke="#2a2a2a" stroke-width="4"/></g>
    ${lampeHuile("pa", 30, 250, t, 1.1, 1)}
    ${poussiere(t, 24, "#ffe3a8", [0, 150, 500, 500], 5, 7)}`;
};
HUD.papyrus = (ctx) => {
  const a = entre(ctx.lt, 1.0, 0.6) * (1 - entre(ctx.t, ctx.fxDebut("fin-lettre") + 1.2, 0.4));
  return `${vignette("pa", 0.6)}
    <g opacity="${a}"><rect x="200" y="905" width="320" height="44" rx="22" fill="#1e140c" opacity=".75"/>
    <text x="360" y="934" text-anchor="middle" ${SANS} font-size="18" font-weight="600" fill="#f3dfb2" letter-spacing="1">Oxyrhynque, Égypte · IIᵉ siècle</text></g>`;
};

// ---------------------------------------------------------------- 6. L'atelier de Corinthe, la nuit
SCENES.atelier = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const espoir = ctx.ligne.ambiance === "espoir" ? entre(t, ctx.ligneDebut(11) - 0.3, 2.5) : 0;
  const parle = boucheDe(ctx, "paul", "grave") === "parle";
  const geste = ctx.ligneVoix && ctx.ligneVoix.voix === "paul" ? 50 + Math.sin(t * 2.2) * 22 : 18;
  const ecrit = ctx.ligneVoix && ctx.ligneVoix.voix === "paul" ? Math.sin(t * 8) * 5 : 0;
  return `${murEnduit(-160, -100, 1040, 1000, "#7d5f43", "#6a4f37", 9)}
    <!-- Poutres -->
    ${[0, 1, 2].map((i) => `<rect x="-160" y="${100 + i * 6}" width="1040" height="4" fill="#3d2a1b" opacity=".3"/>`).join("")}
    <rect x="-160" y="120" width="1040" height="48" fill="#4a3220"/><path d="M-160 168h1040" stroke="#2e1f13" stroke-width="6"/>
    ${[-100, 160, 420, 680].map((x) => `<rect x="${x}" y="168" width="30" height="40" fill="#4a3220"/>`).join("")}
    <!-- Fenêtre : la nuit de Corinthe et l'Acrocorinthe -->
    <g><rect x="520" y="250" width="150" height="190" fill="${teinte("#0f1a3a", "#2a3a6a", espoir)}"/>
      ${etoiles(t, 14, 0, 1).replace(/cx="([\d.-]+)" cy="([\d.-]+)"/g, (m, x, y) => `cx="${530 + (Number(x) + 160) % 130}" cy="${262 + (Number(y) + 60) % 110}"`)}
      <circle cx="630" cy="292" r="16" fill="#f4efd8"/>
      <path d="M520 440v-60l40 -30l30 20l30 -46l50 56v60z" fill="#1a1f33"/>
      <path d="M512 244h166v12h-166zM512 438h166v12h-166z" fill="#5a3d25"/><path d="M595 250v190M520 345h150" stroke="#5a3d25" stroke-width="6"/></g>
    <path d="M520 440L670 440L760 900L420 900z" fill="#bcd0ff" opacity=".07"/>
    <!-- Peaux et toiles de tente suspendues -->
    <path d="M-160 220h420" stroke="#3d2a1b" stroke-width="5"/>
    <path d="M-120 222q20 160 0 300h120q-16 -150 0 -300z" fill="#a0723e"/><path d="M-100 240q8 130 0 270" stroke="#7d5530" stroke-width="3" fill="none"/>
    <path d="M30 222q-10 150 14 260q40 20 80 -6q-14 -120 -4 -254z" fill="#c49a5a"/><path d="M60 240q-4 120 10 220" stroke="#9c7640" stroke-width="3" fill="none"/>
    <path d="M150 222q10 100 -4 190h90q-12 -90 0 -190z" fill="#8a6a4a"/>
    <!-- Outils au mur -->
    <g stroke="#2e1f13" stroke-width="5" stroke-linecap="round"><path d="M300 300v70M330 300v58M360 300v64"/></g>
    <path d="M300 370l-4 24M330 358l0 22M360 364l4 20" stroke="#b9b9b9" stroke-width="4" stroke-linecap="round"/>
    <path d="M290 296h90" stroke="#4a3220" stroke-width="8"/>
    <!-- Sol -->
    ${planches(-160, 880, 1040, 200, "#5e4129", "#45301d", 80)}
    <rect x="-160" y="880" width="1040" height="10" fill="#3a2717"/>
    <!-- Rouleau de toile au sol -->
    <g transform="translate(690 900)"><ellipse cx="0" cy="0" rx="120" ry="16" fill="#000" opacity=".25"/><rect x="-110" y="-56" width="220" height="56" rx="28" fill="#c9a46a"/><ellipse cx="110" cy="-28" rx="16" ry="28" fill="#b08a52"/><ellipse cx="110" cy="-28" rx="6" ry="12" fill="#7d5d35"/></g>
    <!-- Table basse avec rouleau et lampe -->
    <ellipse cx="335" cy="905" rx="110" ry="14" fill="#000" opacity=".3"/>
    <rect x="240" y="800" width="190" height="20" rx="5" fill="#7a5535"/><rect x="252" y="820" width="16" height="82" fill="#5a3d25"/><rect x="402" y="820" width="16" height="82" fill="#5a3d25"/>
    <g transform="translate(300 796) rotate(-3)"><rect x="0" y="-8" width="80" height="12" fill="#efe0bb"/><rect x="-6" y="-12" width="10" height="20" rx="4" fill="#a8874f"/><rect x="76" y="-12" width="10" height="20" rx="4" fill="#a8874f"/></g>
    ${lampeHuile("at", 262, 800, t, 0.8, 1 + espoir * 0.4)}
    ${halo("at-g", 360, 560, 700, "#ffcf7a", 0.18 + espoir * 0.25)}
    ${place({ qui: "paul", brasAvant: geste, brasArriere: 12, bouche: boucheDe(ctx, "paul", "grave"), yeux: yeuxDe(ctx, 3), tete: parle ? Math.sin(t * 1.8) * 3 : 0 }, 150, 920 + souffle(ctx, 1), 1.12)}
    ${place({ qui: "silvain", assis: true, objet: "plume", brasAvant: 78 + ecrit, tete: 10, regard: "bas", bouche: "grave", yeux: yeuxDe(ctx, 8) }, 500, 930 + souffle(ctx, 3) * 0.5, 0.98, -1)}
    ${place({ qui: "timothee", objet: "rouleau", brasAvant: 40, bouche: espoir > 0.5 ? "sourire" : "grave", yeux: yeuxDe(ctx, 9), tete: -3 }, 640, 915 + souffle(ctx, 5), 1.0, -1)}
    ${poussiere(t, 22, "#ffdca0", [150, 500, 300, 380], 5, 11)}`;
};
HUD.atelier = () => `${vignette("at", 0.62)}`;

// ---------------------------------------------------------------- 7. « Ceux qui dorment » : le réveil à l'aube
SCENES.aube = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const jour = entre(lt, 0.4, 4.2);
  const reveil = entre(lt, 4.4, 1.2);
  const soleilY = 640 - jour * 230;
  return `${ciel("au", [[0, teinte("#0e1838", "#5fa6d6", jour)], [0.45, teinte("#2b2f5e", "#f6c08a", jour)], [0.75, teinte("#5a3f68", "#ffe2a6", jour)], [1, teinte("#6d4a5e", "#fff0c8", jour)]])}
    ${etoiles(t, 60, 500, 1 - jour)}
    ${rayons(450, soleilY, t, "#fff1bd", 14, 0.2 * jour)}
    ${astre("au", 450, soleilY, 56, teinte("#ff9a5a", "#ffe08a", jour), "#ffd27a", 0.75 * jour + 0.1)}
    ${nuages(t, [[60, 260, 0.6, 5], [520, 170, 0.8, 4], [300, 360, 0.45, 6, 0.8]], teinte("#4a4670", "#fff4e4", jour), teinte("#363458", "#f4c9a2", jour))}
    ${oiseaux(t, 4, 300, teinte("#1c1a2e", "#4a3a30", jour), 40, 1.1 * jour)}
    ${collines(660, 46, teinte("#2a2a48", "#8aa07a", jour), 3)}
    ${olivier(80, 640, 0.6, t, teinte("#2a3040", "#7d9461", jour), teinte("#363c50", "#a8bb8a", jour), teinte("#24202a", "#6b5640", jour))}${olivier(640, 650, 0.55, t, teinte("#2a3040", "#7d9461", jour), teinte("#363c50", "#a8bb8a", jour), teinte("#24202a", "#6b5640", jour))}
    ${collines(720, 22, teinte("#232640", "#6f8a5c", jour), 8)}
    ${maison(-120, 690, 160, 90, { toitPlat: true, fenetres: 1, porte: false, mur: teinte("#4a4660", "#efe3cc", jour), ombreMur: teinte("#3a3650", "#d9c6a6", jour) })}
    ${maison(560, 700, 200, 80, { toitPlat: true, fenetres: 2, porte: false, mur: teinte("#4a4660", "#efe3cc", jour), ombreMur: teinte("#3a3650", "#d9c6a6", jour) })}
    <!-- Le toit en terrasse où l'on dort -->
    <rect x="-160" y="790" width="1040" height="290" fill="${teinte("#3a3450", "#d8c09a", jour)}"/>
    <rect x="-160" y="770" width="1040" height="26" fill="${teinte("#46405e", "#e8d6b6", jour)}"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M${-160 + i * 92} 830h70" stroke="${teinte("#2e2a40", "#c4aa82", jour)}" stroke-width="3" opacity=".6"/>`).join("")}
    <!-- Natte, dormeur, couverture -->
    <rect x="150" y="880" width="420" height="46" rx="10" fill="${teinte("#5a4a3a", "#c9a46a", jour)}"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M${165 + i * 34} 884v38" stroke="${teinte("#45382c", "#a8844e", jour)}" stroke-width="3"/>`).join("")}
    <defs><clipPath id="au-tete"><rect x="40" y="40" width="170" height="140"/></clipPath></defs>
    <g opacity="${1 - reveil}">
      <ellipse cx="200" cy="878" rx="46" ry="16" fill="${teinte("#6a6070", "#efe6d4", jour)}"/>
      <g transform="translate(212 880) rotate(-80) scale(.62) translate(-120 -160)"><g clip-path="url(#au-tete)">${personnage({ qui: "frere", yeux: "fermes", bouche: "grave" })}</g></g>
      <path d="M232 908q-6 -58 40 -62q120 -14 250 0q44 8 44 62z" fill="${teinte("#3d4a6e", "#9b3b2f", jour)}"/>
      <path d="M262 866q120 -10 260 0M300 880q80 10 200 2" stroke="${teinte("#30395a", "#7a2c22", jour)}" stroke-width="4" fill="none"/>
      <path d="M232 908h334" stroke="${teinte("#e0c060", "#e6c25d", jour)}" stroke-width="6"/>
    </g>
    <g opacity="${reveil}">
      ${place({ qui: "frere", assis: true, yeux: yeuxDe(ctx, 2), bouche: "sourire", regard: "haut", tete: -8 + (1 - reveil) * 20, brasAvant: 60 + reveil * 90, brasArriere: 40 + reveil * 110, sansOmbre: true }, 290, 912 + (1 - reveil) * 30, 0.9)}
      <path d="M286 912q0 -112 74 -118h150q44 8 44 118z" fill="${teinte("#3d4a6e", "#9b3b2f", jour)}"/>
      <path d="M296 820q110 -12 240 0" stroke="${teinte("#30395a", "#7a2c22", jour)}" stroke-width="4" fill="none"/><path d="M286 910h268" stroke="#e6c25d" stroke-width="6"/>
    </g>
    <rect x="-160" y="0" width="1040" height="1080" fill="#0b1030" opacity="${(1 - jour) * 0.25}"/>`;
};
HUD.aube = () => vignette("au", 0.4);

// ---------------------------------------------------------------- 8. La lettre lue à l'église de Thessalonique
SCENES.eglise = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const consolation = ctx.ligne.voix === "narr" ? entre(t, ctx.ligne.debut + 0.3, 1.5) : 0;
  return `${murEnduit(-160, -100, 1040, 760, "#e9c98a", "#d8b072", 12)}
    <!-- Panneaux peints (style des maisons grecques et romaines) -->
    <rect x="-160" y="560" width="1040" height="250" fill="#8c2f24"/><path d="M-160 560h1040" stroke="#2c1a12" stroke-width="10"/>
    ${[-120, 110, 340, 570].map((x) => `<rect x="${x}" y="250" width="190" height="270" fill="none" stroke="#a5452f" stroke-width="5"/><rect x="${x + 14}" y="264" width="162" height="242" fill="none" stroke="#f3e2b4" stroke-width="2" opacity=".7"/>`).join("")}
    ${[-120, 110, 340, 570].map((x) => `<rect x="${x + 18}" y="590" width="150" height="190" fill="#7a2820"/>`).join("")}
    <!-- Fenêtre haute et rai de lumière -->
    <rect x="300" y="120" width="120" height="110" fill="#fff4d0"/><path d="M360 120v110M300 175h120" stroke="#7a5535" stroke-width="6"/>
    <path d="M300 230L420 230L560 900L150 900z" fill="#fff3c8" opacity="${0.14 + consolation * 0.08}"/>
    <!-- Sol en mosaïque -->
    ${dallage(810, 1080, "#d9c6a0", "#b49c74")}
    <path d="M-160 830h1040M-160 846h1040" stroke="#3a6a6a" stroke-width="5" opacity=".7"/>
    ${Array.from({ length: 30 }, (_, i) => `<rect x="${-150 + i * 36}" y="834" width="10" height="10" fill="#8c2f24" transform="rotate(45 ${-145 + i * 36} 839)"/>`).join("")}
    ${lampeHuile("eg", 640, 556, t, 0.7, 0.7)}
    <!-- L'assemblée -->
    ${place({ qui: "voisine", bouche: consolation > 0.5 ? "sourire" : "grave", yeux: yeuxDe(ctx, 11), brasAvant: 12 }, 720, 880, 0.92, -1)}
    ${place({ qui: "soeur2", bouche: consolation > 0.4 ? "sourire" : "grave", yeux: yeuxDe(ctx, 12), brasAvant: 14 + consolation * 92, tete: consolation * 6 }, 560, 885, 0.95, -1)}
    ${place({ qui: "ancien", objet: "rouleau", brasAvant: 58, brasArriere: 40, bouche: boucheDe(ctx, "paul", "sourire"), yeux: yeuxDe(ctx, 13), tete: 5 }, 170, 930 + souffle(ctx, 2), 1.1)}
    ${place({ qui: "soeur", assis: true, bouche: consolation > 0.3 ? "sourire" : "grave", yeux: yeuxDe(ctx, 2), sourcils: consolation > 0.3 ? "" : "triste", regard: consolation > 0.6 ? "haut" : undefined, tete: -consolation * 6, brasAvant: 20 }, 520, 960, 1.05, -1)}
    ${place({ qui: "enfant", bouche: "sourire", yeux: yeuxDe(ctx, 14), brasAvant: 8 + consolation * 30 }, 690, 975, 0.62, -1)}
    ${poussiere(t, 30, "#fff4cf", [180, 260, 360, 600], 4, 21)}`;
};
HUD.eglise = () => vignette("eg", 0.4);

// ---------------------------------------------------------------- 9. Au lever du jour, devant la tombe
SCENES.tombe = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const lumiere = entre(lt, 0, 5);
  const fleurs = [[200, 932], [250, 945], [610, 940], [660, 930], [100, 950], [470, 955], [520, 940]].map(([x, y], i) => {
    const p = entre(lt, 1.5 + i * 0.6, 1);
    return `<g transform="translate(${x} ${y}) scale(${p})"><path d="M0 0v-30" stroke="#5d7a3f" stroke-width="3"/><g transform="translate(0 -32)">${[0, 1, 2, 3, 4].map((k) => `<ellipse cx="${Math.cos(k * 1.257) * 7}" cy="${Math.sin(k * 1.257) * 7}" rx="6" ry="4" transform="rotate(${k * 72} ${Math.cos(k * 1.257) * 7} ${Math.sin(k * 1.257) * 7})" fill="${["#f6f0f8", "#f2c94c", "#e98aa0"][i % 3]}"/>`).join("")}<circle r="4" fill="#f2a91e"/></g></g>`;
  }).join("");
  return `${ciel("to", [[0, teinte("#5a6fa8", "#8cc4e6", lumiere)], [0.5, teinte("#f0a77a", "#fbd9a4", lumiere)], [1, "#fff0c8"]])}
    ${rayons(420, 520, t, "#fff6cf", 16, 0.14 + 0.1 * lumiere)}
    ${astre("to", 420, 540 - lumiere * 40, 60, "#ffe9a3", "#ffd27a", 0.8)}
    ${nuages(t, [[40, 200, 0.6, 4], [520, 140, 0.75, 3], [760, 300, 0.5, 5, 0.85]], "#fff8ee", "#f6cfae")}
    ${oiseaux(t, 5, 240, "#6a5040", 36, 1)}
    ${collines(640, 40, "#b6b88a", 6)}
    ${cypres(560, 650, 230, "#3a5a3a", "#557d4f", t, 2)}${cypres(610, 655, 180, "#3a5a3a", "#557d4f", t, 3)}
    ${collines(700, 18, "#98a874", 10)}
    <!-- Le rocher et la tombe -->
    <path d="M-160 1080V420q80 -60 200 -40q120 20 150 140q20 120 10 560z" fill="#b8a385"/>
    <path d="M-160 1080V470q70 -40 160 -30q70 16 110 90q-80 -40 -170 -10q-60 30 -100 120z" fill="#cbb899" opacity=".7"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${-120 + i * 50} ${520 + i * 40}q30 10 60 -6" stroke="#9a8568" stroke-width="3" fill="none"/>`).join("")}
    <path d="M-40 920v-190q60 -40 120 0v190z" fill="#3a2e24"/>
    <circle cx="${70 + 0}" cy="850" r="88" fill="#a8916f"/><circle cx="70" cy="850" r="70" fill="none" stroke="#8a7456" stroke-width="5"/>
    <path d="M30 820q40 -30 80 0" stroke="#c9b48e" stroke-width="4" fill="none"/>
    ${olivier(250, 700, 0.75, t)}
    <!-- Le sol, l'herbe, les fleurs -->
    ${collines(930, 10, "#8fa86a", 12)}
    ${herbes(950, 70, t, "#5d7a3f", "#f2c94c", 5)}
    ${fleurs}
    ${place({ qui: "soeur", larmes: true, larmesT: t, regard: "haut", tete: -6, bouche: ctx.ligneVoix && ctx.ligneVoix.voix === "femme" ? boucheDe(ctx, "femme", "sourire") : "sourire", yeux: yeuxDe(ctx, 2), brasAvant: 16 }, 330, 935 + souffle(ctx, 1), 1.08)}
    ${place({ qui: "frere", bouche: "sourire", yeux: yeuxDe(ctx, 3), brasAvant: 70 + Math.sin(t) * 3, tete: 4 }, 500, 940, 1.0, -1)}
    ${place({ qui: "soeur2", bouche: "sourire", yeux: yeuxDe(ctx, 4), brasAvant: 10 }, 620, 925, 0.95, -1)}
    ${place({ qui: "enfant", bouche: "sourire", yeux: yeuxDe(ctx, 5), brasAvant: 120 + Math.sin(t * 2) * 10, regard: "haut" }, 430, 965, 0.6, -1)}
    ${poussiere(t, 30, "#fff2c0", [140, 300, 600, 600], 7, 31)}`;
};
HUD.tombe = () => vignette("to", 0.35);

// ---------------------------------------------------------------- 10. Écran final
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
