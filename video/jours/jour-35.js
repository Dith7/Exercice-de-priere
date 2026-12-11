// Jour 35 — « Raviver le don » (2 Timothée 1.6-7)

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const GREC = `font-family="DejaVu Serif, Noto Serif, serif"`;

/**
 * Un feu de foyer. braise : 0 = cendre grise, 1 = braises rouges ; flamme : 0 → 1 hauteur des flammes.
 * x, y = centre du foyer au sol ; s = échelle.
 */
function feu(p, x, y, s, t, braise, flamme) {
  const f = (k) => 1 + Math.sin(t * (9 + k) + k * 2) * 0.12 + Math.sin(t * (5.3 + k * 0.7)) * 0.08;
  const lueur = braise * 0.35 + flamme * 0.65;
  const morceaux = [[-46, -8, 30, 10], [-10, -12, 34, 11], [28, -6, 28, 9], [-28, -20, 26, 9], [12, -22, 24, 8]];
  const braises = morceaux.map(([a, b, rx, ry], i) => {
    const g = 0.55 + 0.45 * Math.sin(t * (2 + i * 0.4) + i);
    return `<ellipse cx="${a}" cy="${b}" rx="${rx * 0.55}" ry="${ry * 0.7}" fill="${teinte("#5a5450", "#ff5a1a", braise * g)}"/>
      <ellipse cx="${a}" cy="${b - 1}" rx="${rx * 0.3}" ry="${ry * 0.35}" fill="${teinte("#6a6460", "#ffc04a", braise * g)}"/>`;
  }).join("");
  const flammes = flamme > 0.01 ? [[-30, 0.75, 0], [0, 1, 1], [28, 0.8, 2], [-12, 0.6, 3], [16, 0.55, 4]].map(([dx, h, k]) => {
    const H = 120 * h * flamme * f(k), W = 26 * (0.6 + h * 0.4);
    const sway = Math.sin(t * 3 + k) * 8 * flamme;
    return `<path d="M${dx - W} -14q${-4} ${-H * 0.5} ${W + sway} ${-H}q${W * 0.4} ${H * 0.55} ${W - sway} ${H}z" fill="#ff7a1a" opacity=".92"/>
      <path d="M${dx - W * 0.55} -14q0 ${-H * 0.4} ${W * 0.55 + sway * 0.7} ${-H * 0.7}q${W * 0.3} ${H * 0.4} ${W * 0.55 - sway * 0.7} ${H * 0.7}z" fill="#ffc94a"/>
      <path d="M${dx - W * 0.25} -14q0 ${-H * 0.2} ${W * 0.25} ${-H * 0.38}q${W * 0.15} ${H * 0.2} ${W * 0.25} ${H * 0.38}z" fill="#fff2c0"/>`;
  }).join("") : "";
  const etincelles = Array.from({ length: 14 }, (_, i) => {
    const per = 1.4 + hasard(i) * 1.2, ph = ((t + hasard(i + 5) * per) % per) / per;
    const sx = (hasard(i + 9) - 0.5) * 80 + Math.sin(t * 3 + i) * 10 * ph, sy = -20 - ph * (140 + hasard(i + 2) * 120);
    return `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${(2.6 - ph * 1.8).toFixed(2)}" fill="#ffd25a" opacity="${((1 - ph) * Math.max(flamme, braise * 0.3)).toFixed(2)}"/>`;
  }).join("");
  const cendre = 1 - Math.min(1, braise * 0.8 + flamme);
  return `${halo(p + "-feu", x, y - 40 * s, 420 * s * (0.6 + lueur * 0.5), "#ff9a3a", 0.55 * lueur)}
    <g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="6" rx="110" ry="20" fill="#000" opacity=".3"/>
      ${[-90, -54, -18, 18, 54, 90].map((a, i) => `<ellipse cx="${a}" cy="${-2 + (i % 2) * 4}" rx="20" ry="13" fill="#8a7d70"/><ellipse cx="${a - 4}" cy="${-6 + (i % 2) * 4}" rx="10" ry="5" fill="#a89a8a"/>`).join("")}
      <path d="M-60 -6q-10 -18 10 -30q60 -16 100 0q22 12 10 30z" fill="#3e2c20"/>
      <path d="M-62 2l120 -28" stroke="#5a3d25" stroke-width="12" stroke-linecap="round"/><path d="M-54 -26l116 22" stroke="#4a3220" stroke-width="11" stroke-linecap="round"/>
      ${braises}
      <path d="M-70 -4q-4 -30 30 -40q40 -12 76 0q34 10 34 40z" fill="#9a948c" opacity="${cendre * 0.95}"/>
      <path d="M-50 -30q30 -12 70 -4" stroke="#b8b2aa" stroke-width="4" fill="none" opacity="${cendre}"/>
      ${flammes}${etincelles}
    </g>`;
}

/** La maison au petit matin (scène d'ouverture) ; chaleur : 0 → 1 */
function piece(p, ctx, chaleur, nuit = 0) {
  const t = ctx.t;
  const mur = teinte(teinte("#5a6274", "#c79a6a", chaleur), "#2a2c3e", nuit), tache = teinte("#4a5264", "#b08558", chaleur);
  return `${murEnduit(-160, -100, 1040, 960, mur, tache, 41)}
    <!-- Fenêtre -->
    <rect x="70" y="250" width="150" height="170" fill="${teinte(teinte("#9ab0d0", "#ffd9a0", chaleur * 0.6), "#0f1838", nuit)}"/>
    ${nuit > 0.5 ? `<circle cx="180" cy="290" r="16" fill="#f4efd8"/>` : ""}
    <path d="M62 242h166v14h-166zM62 414h166v14h-166z" fill="#4a3220"/><path d="M145 250v170" stroke="#4a3220" stroke-width="6"/>
    <path d="M70 420L220 420L360 900L-40 900z" fill="${nuit > 0.5 ? "#bcd0ff" : "#dfe8ff"}" opacity="${0.08 * (1 - chaleur * 0.5)}"/>
    <!-- Étagère, cruches, pain -->
    <rect x="470" y="330" width="220" height="12" fill="#4a3220"/>
    ${[[500, 330, 0.5], [560, 330, 0.6], [640, 330, 0.45]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0q-14 -80 30 -100q44 20 30 100z" fill="#a8693c"/><path d="M-12 -100h24" stroke="#7a4524" stroke-width="6"/></g>`).join("")}
    ${planches(-160, 890, 1040, 190, teinte("#4a4038", "#6b4a2f", chaleur), teinte("#38302a", "#4f3520", chaleur), 90)}
    <rect x="-160" y="-100" width="1040" height="1180" fill="#101830" opacity="${0.25 * (1 - chaleur) + nuit * 0.25}"/>`;
}

// ---------------------------------------------------------------- 1. Le foyer au petit matin
SCENES.foyer = (ctx) => {
  const t = ctx.t;
  const tS = ctx.fxDebut("souffle"), tF = ctx.fxDebut("flamme");
  const ecarte = entre(t, tS + 2.1, 1.2);
  const souffle = entre(t, tS + 6.5, 0.6);
  const braise = Math.min(1, ecarte * 0.7 + souffle * 0.3);
  const flamme = entre(t, tS + 7.6, 1.4) * 0.45 + entre(t, tF - 0.1, 1.6) * 0.55;
  const chaleur = flamme;
  const agenouille = entre(t, tS - 0.2, 0.9);
  const brosse = ecarte > 0 && ecarte < 1 ? Math.sin(t * 7) * 18 : 0;
  const respire = souffle > 0 && flamme < 0.6 ? 0.5 + 0.5 * Math.sin((t - tS - 6.5) * 3) : 0;
  const souffleSvg = respire > 0.05 ? [0, 1, 2].map((k) => `<path d="M${352 + k * 2} ${748 + k * 8}q30 ${-6 + k * 4} 60 ${8 + k * 6}" stroke="#fff" stroke-width="${3 - k * 0.6}" fill="none" stroke-linecap="round" opacity="${(0.55 - k * 0.12) * respire}" stroke-dasharray="10 8" stroke-dashoffset="${-t * 40}"/>`).join("") : "";
  return `${piece("fo", ctx, chaleur)}
    ${feu("fo", 480, 880, 1.0, t, braise, flamme)}
    <g opacity="${1 - agenouille}">${place({ qui: "villageoise", brasAvant: 10, bouche: "grave", yeux: yeuxDe(ctx, 3) }, 120, 925, 1.0)}</g>
    <g opacity="${agenouille}">${place({ qui: "villageoise", assis: true, tete: 14 - souffle * 4, brasAvant: 60 + brasse(brosse), bouche: respire > 0.3 ? "o" : flamme > 0.5 ? "sourire" : "grave", yeux: flamme > 0.5 ? yeuxDe(ctx, 3) : "ouverts", regard: flamme > 0.5 ? undefined : "bas" }, 300, 935, 1.0)}</g>
    ${souffleSvg}
    ${poussiere(t, 14, "#c8d4f0", [60, 420, 300, 460], 3, 5)}`;
};
const brasse = (b) => b;
HUD.foyer = () => vignette("fo", 0.6);

// ---------------------------------------------------------------- 2. Titre
SCENES.titre = (ctx) => {
  const t = ctx.t;
  return `<rect x="-160" y="-100" width="1040" height="1180" fill="#140d0a"/>
    ${etoiles(t, 30, 300, 0.35)}
    ${feu("ti", 360, 860, 1.5, t, 1, 1)}`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.35, 0.7), b = entre(ctx.lt, 0.9, 0.7), c = entre(ctx.lt, 1.6, 0.7);
  return `${vignette("ti", 0.55)}
    <text x="360" y="${300 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="80" fill="#fff6df" opacity="${a}">Raviver</text>
    <text x="360" y="${388 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="80" fill="#f6c75a" opacity="${b}">le don</text>
    <g opacity="${c}"><path d="M260 428h200" stroke="#f6c75a" stroke-width="2"/>
      <text x="360" y="466" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="3" fill="#f3e2c8">2 TIMOTHÉE 1.6-7</text></g>`;
};

// ---------------------------------------------------------------- 3. Le saviez-vous : anazôpyréô
SCENES.grec = (ctx) => {
  const t = ctx.t;
  const tM = ctx.fxDebut("mots");
  const a = entre(t, tM + 1.6, 0.5);
  const parts = [["ἀνα", "à nouveau", 4.9], ["ζω", "vivant", 5.6], ["πυρ", "le feu", 6.25]];
  const fin = entre(t, tM + 8.5, 0.6);
  return `${ciel("gr", [[0, "#3a2418"], [1, "#1a100b"]])}
    ${halo("gr", 360, 500, 600, "#ff9a3a", 0.2 + fin * 0.15)}
    ${poussiere(t, 26, "#ffb25a", [0, 200, 720, 800], 14, 3)}
    <g opacity="${a}">
      <rect x="70" y="250" width="580" height="150" rx="14" fill="#5a3422" stroke="#d9963a" stroke-width="5"/>
      <text x="360" y="348" text-anchor="middle" ${GREC} font-size="58" fill="#ffe0b0">ἀναζωπυρεῖν</text>
      <text x="360" y="450" text-anchor="middle" ${SERIF} font-style="italic" font-size="32" fill="#e6cfa4">anazôpyréô</text>
    </g>
    ${parts.map(([g, fr, d], i) => { const p = entre(t, tM + d - 0.15, 0.4), x = 150 + i * 210;
      return `<g opacity="${p}" transform="translate(${x} ${530 + (1 - p) * 20})">
        <circle r="70" fill="#3a2418" stroke="${i === 2 ? "#ff9a3a" : "#c99a52"}" stroke-width="4"/>
        <text y="14" text-anchor="middle" ${GREC} font-size="44" fill="${i === 2 ? "#ffb25a" : "#f6dfb0"}">${g}</text>
        <text y="110" text-anchor="middle" ${SANS} font-weight="600" font-size="24" fill="#f3e2c8">${fr}</text></g>`; }).join("")}
    ${[0, 1].map((i) => `<text x="${255 + i * 210}" y="545" text-anchor="middle" ${SANS} font-size="34" fill="#c99a52" opacity="${entre(t, tM + 5.6 + i * 0.65, 0.3)}">+</text>`).join("")}
    <g opacity="${fin}"><text x="360" y="780" text-anchor="middle" ${SERIF} font-size="52" fill="#fff">« rallumer le feu »</text></g>`;
};
HUD.grec = () => vignette("gr", 0.5);

// ---------------------------------------------------------------- 4. Le soir : on couvre les braises
SCENES.soir = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const couvre = entre(lt, 3.6, 2.6);
  const mouv = couvre > 0 && couvre < 1 ? Math.sin(t * 6) * 16 : 0;
  return `${piece("so", ctx, 0.35 * (1 - couvre), 1)}
    ${feu("so", 480, 880, 1.0, t, 1 - couvre * 0.75, 0.25 * (1 - entre(lt, 0.5, 3)))}
    ${place({ qui: "eunice", assis: true, tete: 14, regard: "bas", brasAvant: 64 + mouv, bouche: "sourire", yeux: yeuxDe(ctx, 4) }, 300, 935, 1.0)}
    <g transform="translate(${426 + mouv * 0.6} ${838})" opacity="${couvre > 0 && couvre < 1 ? 1 : 0}"><path d="M0 0q8 -10 20 -4q-4 10 -20 4z" fill="#9a948c"/></g>
    ${lune("so", 600, 120, 24)}`;
};
HUD.soir = (ctx) => `${vignette("so", 0.65)}`;

// ---------------------------------------------------------------- 5. La prison de Rome
SCENES.prison = (ctx) => {
  const t = ctx.t;
  const paul = ctx.ligneVoix && ctx.ligneVoix.voix === "paul";
  const ecrit = paul ? Math.sin(t * 8) * 6 : 0;
  const espoir = ctx.ligne.voix === "paul" ? entre(t, ctx.ligneDebut(10) - 0.3, 2.0) : 0;
  const pierres = Array.from({ length: 14 }, (_, r) => Array.from({ length: 9 }, (_, c) => {
    const x = -160 + c * 130 + (r % 2) * 65, y = -100 + r * 80;
    return `<rect x="${x + 3}" y="${y + 3}" width="124" height="74" rx="8" fill="${teinte("#4a4440", "#5a5048", hasard(r * 9 + c))}"/>`;
  }).join("")).join("");
  return `<rect x="-160" y="-100" width="1040" height="1180" fill="#2a2522"/>
    ${pierres}
    <!-- Soupirail et rai de lumière -->
    <rect x="460" y="190" width="140" height="100" fill="#0e0c0b"/><rect x="460" y="190" width="140" height="100" fill="#cfe0ff" opacity=".25"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${474 + i * 32}" y="190" width="10" height="100" fill="#8a8a8a"/>`).join("")}
    <path d="M460 290h140l170 620h-520z" fill="#dfe8ff" opacity="${0.08 + espoir * 0.06}"/>
    ${poussiere(t, 24, "#e8eeff", [300, 300, 400, 600], 3, 7)}
    <rect x="-160" y="880" width="1040" height="200" fill="#1e1a17"/>
    <!-- Paille -->
    ${Array.from({ length: 40 }, (_, i) => `<path d="M${40 + hasard(i) * 640} ${900 + hasard(i + 1) * 30}l${(hasard(i + 2) - 0.5) * 40} ${-6 + hasard(i + 3) * 4}" stroke="#a8925a" stroke-width="2" opacity=".6"/>`).join("")}
    <!-- Table basse, lampe, lettre -->
    <rect x="420" y="780" width="220" height="18" rx="5" fill="#5a3d25"/><rect x="436" y="798" width="14" height="94" fill="#4a3220"/><rect x="610" y="798" width="14" height="94" fill="#4a3220"/>
    <g transform="translate(450 764) rotate(-3)"><rect x="0" y="0" width="110" height="18" fill="#efe0bb"/>${[0, 1, 2].map((k) => `<path d="M8 ${5 + k * 4}h${90 - k * 20}" stroke="#7b6446" stroke-width="1.5"/>`).join("")}</g>
    ${lampeHuile("pr", 580, 780, t, 0.8, 0.9 + espoir * 0.4)}
    ${place({ qui: "paul", assis: true, brasAvant: 74 + ecrit, objet: "plume", bouche: boucheDe(ctx, "paul", "grave"), yeux: yeuxDe(ctx, 3), tete: paul ? 4 : 8, sourcils: paul ? "" : "triste" }, 290, 930 + souffle(ctx, 1) * 0.6, 1.15)}
    <!-- Chaîne au mur -->
    <rect x="96" y="620" width="18" height="30" rx="4" fill="#5a5a5a"/>
    ${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${110 + i * 20 + Math.sin(i) * 2}" cy="${660 + Math.sin(i * 0.7) * 30 + i * 22}" rx="10" ry="6" fill="none" stroke="#8e8e8e" stroke-width="4"/>`).join("")}`;
};
HUD.prison = () => `<rect width="720" height="1000" fill="#1a2238" opacity=".12"/>${vignette("pr", 0.68)}`;

// ---------------------------------------------------------------- 6. Éphèse : Timothée découragé, la nuit
SCENES.ephese = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const larmes = entre(lt, 6.5, 0.8);
  return `${ciel("ep", [[0, "#0a1230"], [0.6, "#1d2c57"], [1, "#30406a"]])}
    ${etoiles(t, 80, 520)}
    ${lune("ep", 560, 170, 30)}
    ${collines(560, 40, "#1a2340", 6)}
    <!-- La ville endormie, quelques fenêtres allumées -->
    ${Array.from({ length: 12 }, (_, i) => maison(-150 + i * 90, 560 + (i % 3) * 18, 80, 70, { toitPlat: i % 2 === 0, fenetres: 1, porte: false, allume: hasard(i + 4) > 0.5 ? 0.9 : 0, mur: "#3a4466", ombreMur: "#2e3654", toit: "#4a3a4a", tuile: "#3a2e3a" })).join("")}
    ${brume("ep", 660, t, "#9fb0e0", 0.15)}
    <!-- Le toit en terrasse -->
    <rect x="-160" y="760" width="1040" height="320" fill="#4a4660"/><rect x="-160" y="740" width="1040" height="26" fill="#5a5674"/>
    ${lampeHuile("ep", 520, 760, t, 0.7, 0.55)}
    ${place({ qui: "timothee", assis: true, tete: 16, regard: "bas", sourcils: "triste", bouche: "triste", larmes: larmes > 0.3, larmesT: t, brasAvant: 40, brasArriere: 30, yeux: yeuxDe(ctx, 2) }, 300, 900 + souffle(ctx, 1) * 0.5, 1.1)}`;
};
HUD.ephese = () => vignette("ep", 0.6);

// ---------------------------------------------------------------- 7. L'imposition des mains
SCENES.mains = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const pose = entre(lt, 3.5, 1.2);
  const lumiere = entre(lt, 5.5, 2.0);
  return `${murEnduit(-160, -100, 1040, 960, "#e6c48a", "#d2aa6c", 51)}
    <rect x="-160" y="600" width="1040" height="300" fill="#8c3b2a"/><path d="M-160 600h1040" stroke="#2c1a12" stroke-width="8"/>
    ${rayons(360, -60, t, "#fff3c4", 10, 0.1 + lumiere * 0.12, 1300)}
    ${halo("ma", 360, 600, 380, "#fff0b0", 0.25 + lumiere * 0.35)}
    ${dallage(880, 1080, "#d9c6a0", "#b49c74")}
    ${place({ qui: "vieillard", brasAvant: 20 + pose * 50, bouche: "sourire", yeux: yeuxDe(ctx, 6), tete: 4 }, 640, 880, 0.9, -1)}
    ${place({ qui: "ancien", brasAvant: 25 + pose * 62, brasArriere: 10, bouche: "sourire", yeux: lumiere > 0.3 ? "fermes" : yeuxDe(ctx, 5), tete: 6 }, 215, 932, 1.0, 1)}
    ${place({ qui: "timothee", assis: true, tete: 10, yeux: "fermes", bouche: lumiere > 0.4 ? "sourire" : "grave", brasAvant: 40, brasArriere: 34 }, 330, 948, 1.0, 1)}
    ${place({ qui: "paul", brasAvant: 25 + pose * 66, brasArriere: 8, bouche: "sourire", yeux: lumiere > 0.3 ? "fermes" : yeuxDe(ctx, 3), tete: 6 }, 515, 932, 1.04, -1)}
    ${poussiere(t, 30, "#fff4cf", [200, 300, 340, 500], 5, 9)}`;
};
HUD.mains = () => `<rect width="720" height="1000" fill="#ffb35a" opacity=".08"/>${vignette("ma", 0.55)}`;

// ---------------------------------------------------------------- 8. Trois flammes : force, amour, sagesse
SCENES.trois = (ctx) => {
  const t = ctx.t;
  const tT = ctx.fxDebut("trois");
  const instants = [5.6, 6.5, 7.3].map((d) => tT + d);
  const souffle = entre(t, tT + 3.0, 1.5);
  const noms = ["la force", "l'amour", "la sagesse"];
  const flammes = noms.map((n, i) => {
    const a = entre(t, instants[i] - 0.2, 0.7), x = 160 + i * 200;
    return `${feu("tr" + i, x, 830, 0.7, t + i * 1.7, 0.4 + a * 0.6, a * 0.9 + 0.05 * souffle)}
      <text x="${x}" y="${(i === 1 ? 560 : 610) - a * 20}" text-anchor="middle" ${SERIF} font-size="36" fill="#ffe2a8" opacity="${a}">${n}</text>`;
  }).join("");
  return `<rect x="-160" y="-100" width="1040" height="1180" fill="#160e0a"/>
    ${etoiles(t, 30, 400, 0.3)}
    ${halo("tr", 360, 800, 600, "#ff7a2a", 0.15 + souffle * 0.15)}
    <rect x="-160" y="850" width="1040" height="230" fill="#2a1d16"/>
    ${flammes}`;
};
HUD.trois = () => vignette("tr", 0.6);

// ---------------------------------------------------------------- 9. Timothée prie et rouvre les Écritures
SCENES.ravive = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const aube = entre(lt, 1.5, 5);
  const lit = entre(lt, 2.8, 0.8);
  return `${murEnduit(-160, -100, 1040, 980, teinte("#3e3a4e", "#c9a47a", aube), teinte("#34304a", "#b08a60", aube), 61)}
    <rect x="440" y="220" width="190" height="210" fill="${teinte("#1a2448", "#ffcf8a", aube)}"/>
    <circle cx="535" cy="${420 - aube * 110}" r="30" fill="#ffe08a" opacity="${aube}"/>
    <path d="M432 212h206v14h-206zM432 424h206v14h-206z" fill="#4a3220"/><path d="M535 220v210" stroke="#4a3220" stroke-width="6"/>
    <path d="M440 430L630 430L760 900L330 900z" fill="#ffe0a0" opacity="${0.12 * aube}"/>
    ${planches(-160, 890, 1040, 190, "#5e4129", "#45301d", 80)}
    <!-- Lutrin bas avec le rouleau -->
    <rect x="430" y="820" width="170" height="16" rx="4" fill="#7a5535"/><rect x="450" y="836" width="14" height="60" fill="#5a3d25"/><rect x="568" y="836" width="14" height="60" fill="#5a3d25"/>
    <g transform="translate(450 806)" opacity="${lit}"><rect x="10" y="0" width="120" height="16" fill="#efe0bb"/>${[0, 1, 2].map((k) => `<path d="M16 ${4 + k * 4}h${100 - k * 20}" stroke="#8b6f47" stroke-width="1.5"/>`).join("")}<rect x="0" y="-6" width="12" height="28" rx="5" fill="#a8874f"/><rect x="128" y="-6" width="12" height="28" rx="5" fill="#a8874f"/></g>
    ${lampeHuile("ra", 300, 896, t, 0.8, 1)}
    ${place({ qui: "timothee", assis: true, tete: lit > 0.5 ? 10 : -10, regard: lit > 0.5 ? "bas" : "haut", yeux: lit > 0.5 ? yeuxDe(ctx, 2) : "fermes", bouche: "sourire", brasAvant: lit > 0.5 ? 70 : 150, brasArriere: lit > 0.5 ? 60 : 140 }, 330, 940 + souffle(ctx, 1) * 0.5, 1.05)}
    ${poussiere(t, 20, "#fff0c0", [300, 400, 400, 500], 4, 13)}`;
};
HUD.ravive = () => vignette("ra", 0.55);

// ---------------------------------------------------------------- 10. Timothée devant l'église d'Éphèse
SCENES.eglise = (ctx) => {
  const t = ctx.t;
  const geste = 50 + Math.sin(t * 1.6) * 24;
  return `${murEnduit(-160, -100, 1040, 760, "#e9c98a", "#d8b072", 12)}
    <rect x="-160" y="560" width="1040" height="250" fill="#8c2f24"/><path d="M-160 560h1040" stroke="#2c1a12" stroke-width="10"/>
    ${[-120, 110, 340, 570].map((x) => `<rect x="${x}" y="250" width="190" height="270" fill="none" stroke="#a5452f" stroke-width="5"/><rect x="${x + 14}" y="264" width="162" height="242" fill="none" stroke="#f3e2b4" stroke-width="2" opacity=".7"/>`).join("")}
    <rect x="300" y="120" width="120" height="110" fill="#fff4d0"/><path d="M360 120v110M300 175h120" stroke="#7a5535" stroke-width="6"/>
    <path d="M300 230L420 230L560 900L150 900z" fill="#fff3c8" opacity=".18"/>
    ${dallage(810, 1080, "#d9c6a0", "#b49c74")}
    ${place({ qui: "vieillard", bouche: "sourire", yeux: yeuxDe(ctx, 6), brasAvant: 12 }, 700, 870, 0.9, -1)}
    ${place({ qui: "voisine", bouche: "sourire", yeux: yeuxDe(ctx, 7), brasAvant: 10 }, 590, 875, 0.9, -1)}
    ${place({ qui: "timothee", objet: "rouleau", brasAvant: 52, brasArriere: geste, bouche: enseigne35(t), yeux: yeuxDe(ctx, 2), tete: -4 + Math.sin(t * 1.3) * 2 }, 200, 930 + souffle(ctx, 1), 1.12)}
    ${place({ qui: "soeur", assis: true, bouche: "sourire", yeux: yeuxDe(ctx, 8), brasAvant: 20, regard: "haut" }, 500, 965, 0.95, -1)}
    ${place({ qui: "frere", assis: true, bouche: "sourire", yeux: yeuxDe(ctx, 9), brasAvant: 24 }, 650, 985, 0.98, -1)}
    ${poussiere(t, 30, "#fff4cf", [180, 260, 360, 600], 4, 21)}`;
};
const enseigne35 = (t) => (Math.sin(t * 9) + Math.sin(t * 4.1) * 0.7 > 0.1 ? "parle" : "sourire");
HUD.eglise = () => vignette("eg", 0.4);

// ---------------------------------------------------------------- 11. Le feu qui brûle franchement
SCENES.foyer2 = (ctx) => {
  const t = ctx.t;
  return `${piece("f2", ctx, 1)}
    ${feu("f2", 480, 880, 1.15, t, 1, 1)}
    ${place({ qui: "villageoise", assis: true, tete: 4, brasAvant: 70, bouche: "sourire", yeux: yeuxDe(ctx, 3) }, 260, 935, 1.0)}
    ${place({ qui: "enfant", brasAvant: 80, bouche: "sourire", yeux: yeuxDe(ctx, 4) }, 690, 935, 0.62, -1)}
    ${poussiere(t, 20, "#ffd27a", [300, 500, 360, 360], 12, 15)}`;
};
HUD.foyer2 = () => vignette("f2", 0.5);

// ---------------------------------------------------------------- Écran final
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
