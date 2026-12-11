// Jour 34 — « Être un modèle » (1 Timothée 4.12)

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const GREC = `font-family="DejaVu Serif, Noto Serif, serif"`;

/** Timothée enseigne : la bouche bouge doucement même quand le narrateur parle. */
const enseigne = (t) => (Math.sin(t * 9) + Math.sin(t * 4.1) * 0.7 > 0.1 ? "parle" : "sourire");

// ---------------------------------------------------------------- Salle de réunion (le soir)
function salleDuSoir(ctx, p) {
  const t = ctx.t;
  return `${murEnduit(-160, -100, 1040, 760, "#d9b27a", "#c49a62", 14)}
    ${[-120, 110, 340, 570].map((x) => `<rect x="${x}" y="230" width="190" height="290" fill="none" stroke="#8c3b2a" stroke-width="5"/><rect x="${x + 14}" y="244" width="162" height="262" fill="none" stroke="#f3e2b4" stroke-width="2" opacity=".6"/><circle cx="${x + 95}" cy="375" r="22" fill="none" stroke="#8c3b2a" stroke-width="3" opacity=".6"/>`).join("")}
    <rect x="-160" y="560" width="1040" height="260" fill="#6e2a20"/><path d="M-160 560h1040" stroke="#2c1a12" stroke-width="10"/>
    ${[-120, 110, 340, 570].map((x) => `<rect x="${x + 18}" y="590" width="150" height="200" fill="#5e2219"/>`).join("")}
    <!-- Étagères avec lampes -->
    <rect x="80" y="520" width="120" height="12" fill="#5a3d25"/><rect x="560" y="520" width="120" height="12" fill="#5a3d25"/>
    ${lampeHuile(p + "a", 110, 520, t, 0.7, 1)}${lampeHuile(p + "b", 590, 520, t, 0.7, 1)}
    <!-- Lampe suspendue -->
    <path d="M360 -100v300" stroke="#3a2717" stroke-width="3"/>
    ${lampeHuile(p + "c", 336, 230, t, 0.9, 1.1)}
    ${dallage(820, 1080, "#c4ab84", "#9f875f")}
    <rect x="-160" y="-100" width="1040" height="1180" fill="#2a1630" opacity=".22"/>`;
}

SCENES.reunion = (ctx) => {
  const t = ctx.t;
  const tM = ctx.fxDebut("murmure");
  const penche = entre(t, tM - 0.6, 0.6);
  const vieux = ctx.ligneVoix && ctx.ligneVoix.voix === "deb";
  return `${salleDuSoir(ctx, "re")}
    <!-- Les deux anciens, au fond -->
    ${place({ qui: "ancien", tete: -4 + penche * 6, bouche: "grave", sourcils: "triste", yeux: yeuxDe(ctx, 5), brasAvant: 10 }, 690, 835, 0.84, -1)}
    ${place({ qui: "vieillard", tete: penche * -12, bouche: boucheDe(ctx, "deb", "grave"), sourcils: "triste", yeux: yeuxDe(ctx, 6), brasAvant: 8 + penche * 30, brasArriere: 6 }, 595, 840, 0.86, -1)}
    <!-- L'assemblée assise -->
    ${place({ qui: "voisine", assis: true, bouche: "sourire", yeux: yeuxDe(ctx, 7), brasAvant: 20 }, 560, 955, 0.82, -1)}
    ${place({ qui: "frere", assis: true, bouche: "sourire", yeux: yeuxDe(ctx, 8), brasAvant: 24 }, 430, 965, 0.86, -1)}
    ${place({ qui: "soeur2", assis: true, bouche: "sourire", yeux: yeuxDe(ctx, 9), brasAvant: 18, regard: "haut" }, 700, 975, 0.88, -1)}
    <!-- Timothée enseigne -->
    ${place({ qui: "timothee", objet: "rouleau", brasAvant: 52, brasArriere: vieux ? 20 : 30 + Math.sin(t * 1.7) * 25, bouche: vieux ? "grave" : enseigne(t), yeux: yeuxDe(ctx, 2), tete: Math.sin(t * 1.3) * 2 }, 210, 925 + souffle(ctx, 1), 1.12)}
    ${poussiere(t, 20, "#ffd89a", [200, 200, 340, 500], 4, 3)}`;
};
HUD.reunion = (ctx) => {
  const tM = ctx.fxDebut("murmure");
  const a = entre(ctx.t, tM + 0.3, 0.4) * (1 - entre(ctx.t, tM + 5.2, 0.4));
  return `${vignette("re", 0.6)}
    <g opacity="${a * 0.85}" ${SERIF} font-style="italic" fill="#f6e3b8"><text x="470" y="330" font-size="26">« bien jeune… »</text></g>`;
};

// ---------------------------------------------------------------- Titre
SCENES.titre = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const lumiere = entre(lt, 0.3, 1.6);
  const juges = [["ancien", 60, 930], ["vieillard", 170, 945], ["villageois", 0, 960]].map(([qui, x, y], i) =>
    place({ qui, assis: true, bouche: "grave", sourcils: "triste", yeux: yeuxDe(ctx, i + 3), brasAvant: 20, sansOmbre: true }, x, y, 0.85, 1)).join("");
  return `${ciel("ti", [[0, "#13262e"], [0.6, "#25403f"], [1, "#4f4a38"]])}
    ${etoiles(t, 36, 380, 0.5)}
    ${halo("ti", 520, 640, 520, "#ffd27a", 0.55 * lumiere)}
    ${rayons(520, 520, t, "#ffe6a8", 10, 0.06 * lumiere)}
    ${collines(820, 20, "#172628", 9)}
    <defs><filter id="ti-gris"><feColorMatrix type="matrix" values=".18 .2 .2 0 .03  .18 .22 .22 0 .05  .2 .22 .26 0 .07  0 0 0 1 0"/></filter></defs>
    <g filter="url(#ti-gris)" opacity=".9">${juges}</g>
    ${place({ qui: "timothee", objet: "rouleau", brasAvant: 50, brasArriere: 34, bouche: "sourire", yeux: yeuxDe(ctx, 2), tete: -3 }, 520, 930 + souffle(ctx, 2), 1.0, -1)}
    ${poussiere(t, 26, "#ffe2a0", [360, 300, 400, 700], 10)}`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.35, 0.7), b = entre(ctx.lt, 0.9, 0.7), c = entre(ctx.lt, 1.6, 0.7);
  return `${vignette("ti", 0.5)}
    <text x="360" y="${300 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="80" fill="#fff6df" opacity="${a}">Être</text>
    <text x="360" y="${388 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="80" fill="#f6c75a" opacity="${b}">un modèle</text>
    <g opacity="${c}"><path d="M260 428h200" stroke="#f6c75a" stroke-width="2"/>
      <text x="360" y="466" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="3" fill="#dfe9e6">1 TIMOTHÉE 4.12</text></g>`;
};

// ---------------------------------------------------------------- La rue de marbre d'Éphèse
SCENES.rue = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const VX = 360, VY = 520;
  const marbre = "#efe9de", ombre = "#cfc5b2";
  // Colonnades en perspective, des deux côtés
  let colonnes = "";
  const prof = [0.16, 0.22, 0.3, 0.4, 0.54, 0.72, 0.96, 1.28];
  for (const cote of [-1, 1]) {
    // toit du portique
    const sF = prof[0], sN = prof[prof.length - 1];
    colonnes += `<path d="M${VX + cote * 600 * sF} ${VY - 470 * sF}L${VX + cote * 600 * sN} ${VY - 470 * sN}L${VX + cote * 1200} ${VY - 470 * sN}L${VX + cote * 1200} ${VY - 470 * sF}z" fill="#b8664a"/>`;
    colonnes += `<path d="M${VX + cote * 600 * sF} ${VY - 440 * sF}L${VX + cote * 600 * sN} ${VY - 440 * sN}" stroke="${ombre}" stroke-width="${20 * sN}" />`;
    // mur du fond des boutiques
    colonnes += `<path d="M${VX + cote * 760 * sF} ${VY - 440 * sF}L${VX + cote * 760 * sN} ${VY - 440 * sN}L${VX + cote * 760 * sN} ${VY + 470 * sN}L${VX + cote * 760 * sF} ${VY + 470 * sF}z" fill="#d9ccb4"/>`;
    for (let i = 1; i < prof.length; i++) {
      const s = prof[i - 1], s2 = prof[i];
      const xa = VX + cote * 760 * s, xb = VX + cote * 760 * s2;
      const xm = (xa + xb) / 2;
      colonnes += `<path d="M${xm - cote * 26 * s2} ${VY + 470 * ((s + s2) / 2)}v${-150 * s2}q${cote * 26 * s2} ${-30 * s2} ${cote * 52 * s2} 0v${150 * s2}z" fill="#4a3628" opacity=".9"/>`;
    }
    prof.forEach((s, i) => {
      const x = VX + cote * 600 * s, yb = VY + 470 * s, h = 910 * s, l = 54 * s;
      colonnes += colonne(x, yb, h, l, marbre, ombre);
    });
  }
  // Passants
  const passant = (qui, x0, v, y, s, sens, objet, graine) => {
    const x = x0 + lt * v;
    return place({ qui, objet, brasAvant: objet === "cruche" ? 100 : 8 + Math.sin(t * 4 + graine) * 10, bouche: "grave", yeux: yeuxDe(ctx, graine) }, x, y + Math.abs(Math.sin(t * 4 + graine)) * -3, s, sens);
  };
  const tx = 60 + entre(lt, 0.5, 11) * 240;
  return `${ciel("ru", [[0, "#8cc4e6"], [0.55, "#cfe6f0"], [1, "#f6ecd6"]])}
    ${astre("ru", 560, 120, 34, "#fff6cf", "#fff1b8", 0.4)}
    ${nuages(t, [[0, 90, 0.6, 5], [460, 150, 0.5, 4]], "#ffffff", "#e3ebf1")}
    ${collines(470, 60, "#9fae86", 4)}
    <!-- Le théâtre, sur la colline -->
    <g transform="translate(560 420)"><path d="M-110 40q110 -100 220 0z" fill="#ddd3bf"/>${[0, 1, 2, 3, 4].map((k) => `<path d="M${-100 + k * 8} ${34 - k * 3}q${100 - k * 8} ${-86 + k * 8} ${200 - k * 16} 0" stroke="#bfb29b" stroke-width="2" fill="none"/>`).join("")}<rect x="-60" y="30" width="120" height="16" fill="#cfc4ad"/></g>
    <!-- Le temple d'Artémis, au loin dans la plaine -->
    <g transform="translate(150 462) scale(.6)"><path d="M-80 0h160l-80 -26z" fill="#e8e0cf"/>${[-66, -44, -22, 0, 22, 44, 66].map((x) => `<rect x="${x - 4}" y="0" width="8" height="44" fill="#efe9de"/>`).join("")}<rect x="-84" y="44" width="168" height="8" fill="#d6ccb8"/></g>
    <!-- Le port, au bout de la rue -->
    <rect x="280" y="486" width="160" height="34" fill="#5aa0c0"/><path d="M290 500h30M340 508h40M390 496h30" stroke="#e8f6ff" stroke-width="2" opacity=".7"/>
    ${bateau(380, 500, 0.12, t, "#efe2c4", "#6b4426", 2)}
    <!-- Le pavé de marbre -->
    <path d="M${VX - 600 * 0.16} ${VY + 470 * 0.16}L${VX + 600 * 0.16} ${VY + 470 * 0.16}L${VX + 1200} 1080L${VX - 1200} 1080z" fill="#e6dccb"/>
    ${[0.2, 0.26, 0.34, 0.45, 0.6, 0.8, 1.06, 1.4].map((s) => `<path d="M${VX - 700 * s} ${VY + 470 * s}H${VX + 700 * s}" stroke="#c9bca4" stroke-width="${1 + s * 2}"/>`).join("")}
    ${[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((k) => `<path d="M${VX + k * 18} ${VY + 75}L${VX + k * 190} 1080" stroke="#c9bca4" stroke-width="2"/>`).join("")}
    ${colonnes}
    ${passant("villageois", 520, -14, 700, 0.42, -1, "cruche", 4)}
    ${passant("villageoise", 240, 8, 690, 0.4, 1, undefined, 5)}
    ${passant("creancier", 650, -22, 820, 0.7, -1, undefined, 6)}
    ${place({ qui: "timothee", objet: "rouleau", brasAvant: 40, brasArriere: 6 + Math.sin(t * 4) * 12, bouche: "sourire", yeux: yeuxDe(ctx, 2) }, tx, 930 + (lt < 11.5 ? Math.abs(Math.sin(t * 4)) * -4 : 0), 1.0, 1)}
    ${poussiere(t, 18, "#fff6dc", [0, 300, 720, 600], 3, 9)}`;
};
HUD.rue = () => vignette("ru", 0.32);

// ---------------------------------------------------------------- Le saviez-vous : presbytéros
SCENES.grec = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const tA = ctx.fxDebut("age");
  const a = entre(lt, 0.3, 0.5), b = entre(lt, 3.4, 0.6), c = entre(t, tA - 0.3, 0.6);
  const age = entre(t, tA + 4.0, 2.4);
  const haut = 1 - c;
  return `${ciel("gr", [[0, "#3a2a20"], [1, "#1f1610"]])}
    ${halo("gr", 360, 420, 600, "#ffcf7a", 0.18)}
    ${poussiere(t, 24, "#ffdca0", [0, 100, 720, 900], 4, 2)}
    <g transform="translate(0 ${-c * 80})">
      <g opacity="${a}">
        <rect x="100" y="270" width="520" height="150" rx="14" fill="#5a3a26" stroke="#c99a52" stroke-width="5"/>
        <text x="360" y="368" text-anchor="middle" ${GREC} font-size="64" fill="#f6dfb0">πρεσβύτερος</text>
        <text x="360" y="470" text-anchor="middle" ${SERIF} font-style="italic" font-size="32" fill="#e6cfa4">presbytéros</text>
      </g>
      <g opacity="${b * haut}">
        <text x="360" y="560" text-anchor="middle" ${SANS} font-size="28" fill="#c99a52">=</text>
        <text x="360" y="630" text-anchor="middle" ${SERIF} font-size="54" fill="#fff">« plus âgé »</text>
      </g>
    </g>
    <g opacity="${c}">
      <text x="360" y="520" text-anchor="middle" ${GREC} font-size="40" fill="#f6c75a">νέος</text>
      <text x="360" y="556" text-anchor="middle" ${SANS} font-size="22" fill="#e9dcc3">« jeune »</text>
      <!-- Frise des âges -->
      <path d="M90 690h540" stroke="#8a7254" stroke-width="10" stroke-linecap="round"/>
      <path d="M90 690h${360 * age}" stroke="#f2b93a" stroke-width="10" stroke-linecap="round"/>
      ${[0, 10, 20, 30, 40, 50, 60].map((n, i) => `<path d="M${90 + i * 90} 676v28" stroke="#c9b28a" stroke-width="3"/><text x="${90 + i * 90}" y="738" text-anchor="middle" ${SANS} font-size="20" fill="#e9dcc3">${n}</text>`).join("")}
      <text x="630" y="738" text-anchor="middle" ${SANS} font-size="20" fill="#e9dcc3" dx="34">ans</text>
      <g opacity="${entre(age, 0.85, 0.15)}"><path d="M450 640v34" stroke="#f2b93a" stroke-width="4"/><text x="450" y="624" text-anchor="middle" ${SANS} font-weight="700" font-size="22" fill="#f6c75a">jusque vers 40 ans</text></g>
    </g>`;
};
HUD.grec = () => vignette("gr", 0.5);

// ---------------------------------------------------------------- Lystre : l'enfance de Timothée
SCENES.lystre = (ctx) => {
  const t = ctx.t;
  const feu = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 6.3) * 0.06;
  return `${murEnduit(-160, -100, 1040, 960, "#cfa57a", "#b98d63", 21)}
    <!-- Plafond de bois -->
    <rect x="-160" y="-100" width="1040" height="200" fill="#6b4a2f"/>${[-140, -40, 60, 160, 260, 360, 460, 560, 660, 760].map((x) => `<rect x="${x}" y="80" width="36" height="34" fill="#5a3d25"/>`).join("")}
    <!-- Fenêtre : collines de Lycaonie au couchant -->
    <g><rect x="440" y="240" width="200" height="170" fill="#f2b27a"/>
      <circle cx="560" cy="350" r="26" fill="#ffe0a0"/>
      <path d="M440 410v-50q50 -30 100 -10q50 -30 100 0v60z" fill="#9a7a6a"/><path d="M440 410v-26q60 -20 120 -4q40 -14 80 0v30z" fill="#7a6458"/>
      <path d="M432 232h216v14h-216zM432 404h216v14h-216z" fill="#5a3d25"/><path d="M540 240v170" stroke="#5a3d25" stroke-width="6"/></g>
    <path d="M440 410L640 410L780 900L330 900z" fill="#ffd9a0" opacity=".12"/>
    <!-- Foyer -->
    <g transform="translate(-40 880)"><path d="M-60 0q60 -30 120 0z" fill="#5a4030"/>${halo("ly-f", 0, -30, 220 * feu, "#ff9a3a", 0.5)}
      <path d="M-30 -4q10 -60 30 -70q20 30 30 70z" fill="#ff8a2a" transform="scale(1 ${feu})"/><path d="M-14 -4q6 -36 14 -40q10 20 14 40z" fill="#ffd25a" transform="scale(1 ${feu})"/>
      <path d="M-40 -60h80l-10 40h-60z" fill="#3a2a20"/></g>
    <!-- Coffre et jarres -->
    <rect x="620" y="800" width="160" height="90" rx="6" fill="#7a5535"/><path d="M620 830h160" stroke="#5a3d25" stroke-width="4"/>
    ${[[700, 800], [735, 795]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-14 0q-6 -44 14 -56q20 12 14 56z" fill="#b5673a"/></g>`).join("")}
    ${planches(-160, 890, 1040, 190, "#7a5535", "#5a3d25", 90)}
    <!-- Natte -->
    <rect x="80" y="900" width="560" height="40" rx="8" fill="#c9a46a"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${95 + i * 39} 904v32" stroke="#a8844e" stroke-width="3"/>`).join("")}
    ${place({ qui: "aieule", assis: true, bouche: "sourire", yeux: yeuxDe(ctx, 3), brasAvant: 26, tete: 4 }, 110, 915 + souffle(ctx, 2) * 0.5, 0.98)}
    ${place({ qui: "eunice", objet: "rouleau", brasAvant: 55, brasArriere: 42, bouche: boucheDe(ctx, "femme", "sourire"), yeux: yeuxDe(ctx, 4), tete: 6 }, 330, 915 + souffle(ctx, 1), 1.02)}
    ${place({ qui: "timothee", assis: true, regard: "haut", bouche: "sourire", yeux: yeuxDe(ctx, 2), brasAvant: 30, tete: -8 }, 520, 935, 0.66, -1)}
    ${poussiere(t, 20, "#ffe0a8", [330, 420, 400, 480], 4, 13)}`;
};
HUD.lystre = () => `<rect width="720" height="1000" fill="#ffb35a" opacity=".1"/>${vignette("ly", 0.62)}`;

// ---------------------------------------------------------------- La lettre, la nuit
SCENES.lettre = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const deroule = entre(lt, 0.6, 2.2);
  const paul = ctx.ligneVoix && ctx.ligneVoix.voix === "paul";
  return `${murEnduit(-160, -100, 1040, 980, "#6e5843", "#5c4836", 17)}
    <!-- Niche à rouleaux -->
    <rect x="-40" y="260" width="240" height="300" fill="#4a3628"/>
    ${[0, 1, 2].map((r) => `<rect x="-40" y="${350 + r * 100}" width="240" height="10" fill="#5a3d25"/>` + [0, 1, 2, 3, 4].map((k) => `<circle cx="${-14 + k * 46}" cy="${334 + r * 100}" r="17" fill="#d9c69a"/><circle cx="${-14 + k * 46}" cy="${334 + r * 100}" r="6" fill="#a8874f"/>`).join("")).join("")}
    <!-- Fenêtre et lune -->
    <rect x="470" y="200" width="170" height="200" fill="#16224a"/>
    ${etoiles(t, 12, 0, 1).replace(/cx="([\d.-]+)" cy="([\d.-]+)"/g, (m, x, y) => `cx="${480 + (Number(x) + 160) % 150}" cy="${212 + (Number(y) + 60) % 160}"`)}
    <circle cx="590" cy="250" r="20" fill="#f4efd8"/>
    <path d="M462 192h186v14h-186zM462 394h186v14h-186z" fill="#4a3220"/><path d="M555 200v200" stroke="#4a3220" stroke-width="6"/>
    <path d="M470 400L640 400L760 900L400 900z" fill="#bcd0ff" opacity=".06"/>
    ${planches(-160, 890, 1040, 190, "#4e3522", "#3a2717", 90)}
    <!-- Table, rouleau déroulé, lampe -->
    <ellipse cx="470" cy="900" rx="140" ry="14" fill="#000" opacity=".3"/>
    <rect x="350" y="790" width="250" height="20" rx="5" fill="#7a5535"/><rect x="362" y="810" width="16" height="84" fill="#5a3d25"/><rect x="572" y="810" width="16" height="84" fill="#5a3d25"/>
    <g transform="translate(380 776)">
      <rect x="10" y="0" width="${170 * deroule + 10}" height="16" fill="#efe0bb"/>
      ${[0, 1, 2].map((k) => `<path d="M18 ${4 + k * 4}h${(150 - k * 30) * deroule}" stroke="#8b6f47" stroke-width="1.5"/>`).join("")}
      <rect x="0" y="-6" width="12" height="28" rx="5" fill="#a8874f"/><rect x="${174 * deroule + 14}" y="-6" width="12" height="28" rx="5" fill="#a8874f"/>
    </g>
    ${lampeHuile("le", 560, 790, t, 0.85, 1.2)}
    ${place({ qui: "timothee", assis: true, regard: paul ? "bas" : undefined, bouche: paul ? "grave" : "sourire", yeux: yeuxDe(ctx, 2), brasAvant: 64, brasArriere: 58, tete: 8 }, 300, 930 + souffle(ctx, 1) * 0.5, 1.1)}
    ${poussiere(t, 18, "#ffdca0", [380, 500, 300, 360], 4, 17)}`;
};
HUD.lettre = () => vignette("le", 0.62);

// ---------------------------------------------------------------- Les cinq domaines
const ICONES = [
  ["en parole", `<path d="M-30 -24h60q10 0 10 10v26q0 10 -10 10h-30l-18 16v-16h-12q-10 0 -10 -10v-26q0 -10 10 -10z" fill="#fff"/><path d="M-18 -8h36M-18 4h24" stroke="#c88c1a" stroke-width="4" stroke-linecap="round"/>`],
  ["en conduite", `<g fill="#fff"><ellipse cx="-12" cy="8" rx="10" ry="18" transform="rotate(-10 -12 8)"/><ellipse cx="14" cy="-8" rx="10" ry="18" transform="rotate(10 14 -8)"/></g><g fill="#c88c1a"><circle cx="-14" cy="-16" r="3"/><circle cx="12" cy="-32" r="3"/></g>`],
  ["en amour", `<path d="M0 26q-40 -26 -34 -46q6 -18 24 -12q8 4 10 12q2 -8 10 -12q18 -6 24 12q6 20 -34 46z" fill="#fff"/>`],
  ["en foi", `<path d="M-26 18q0 -10 26 -10q22 0 30 6l8 2q-4 8 -12 6q-12 6 -26 6q-26 0 -26 -10z" fill="#fff"/><path d="M34 4q-10 -10 0 -30q10 20 0 30z" fill="#ffd25a"/>`],
  ["en pureté", `<path d="M0 -32q26 30 26 44a26 26 0 0 1 -52 0q0 -14 26 -44z" fill="#fff"/><path d="M-12 10q0 10 10 14" stroke="#c88c1a" stroke-width="4" fill="none" stroke-linecap="round"/>`],
];
SCENES.cinq = (ctx) => {
  const t = ctx.t;
  const tC = ctx.fxDebut("cinq");
  const instants = [0.2, 1.74, 3.37, 4.93, 6.33].map((d) => tC + d);
  const nuit = entre(t, tC + 7.8, 1.6);
  const medaillons = ICONES.map(([mot, ic], i) => {
    const a = entre(t, instants[i] - 0.15, 0.4), ang = Math.PI * (1.15 + i * 0.175);
    const x = 360 + Math.cos(ang) * 270, y = 640 + Math.sin(ang) * 400;
    const actif = entre(t, instants[i] - 0.15, 0.3) * (1 - entre(t, (instants[i + 1] ?? tC + 7.6) - 0.1, 0.4));
    return `<g opacity="${a}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${0.6 + a * 0.4 + actif * 0.18})">
      ${halo("ci" + i, 0, 0, 90, "#ffd27a", 0.4 + actif * 0.4)}
      <circle r="50" fill="#03615d" stroke="#f6c75a" stroke-width="5"/>${ic}
      <text y="84" text-anchor="middle" ${SANS} font-weight="700" font-size="22" fill="${teinte("#3a2a10", "#fff6df", nuit)}">${mot}</text></g>`;
  }).join("");
  return `${ciel("ci", [[0, teinte("#8cc4e6", "#0e1838", nuit)], [0.6, teinte("#f6e4c2", "#2b2f5e", nuit)], [1, teinte("#fff3dc", "#3a3450", nuit)]])}
    ${etoiles(t, 60, 600, nuit)}
    ${rayons(360, 560, t, "#fff1bd", 14, 0.18 * (1 - nuit))}
    ${halo("ci-c", 360, 600, 420, "#fff3c4", 0.5 * (1 - nuit) + 0.2)}
    ${collines(820, 30, teinte("#a9b98a", "#2a2a48", nuit), 3)}
    ${collines(880, 14, teinte("#8fa86a", "#232640", nuit), 7)}
    ${medaillons}
    ${place({ qui: "timothee", objet: "rouleau", brasAvant: 44, brasArriere: 14, bouche: "sourire", yeux: yeuxDe(ctx, 2), regard: nuit > 0.5 ? "haut" : undefined }, 360, 930 + souffle(ctx, 2), 1.0)}
    ${poussiere(t, 24, "#fff2c8", [100, 300, 520, 600], 6, 23)}`;
};
HUD.cinq = () => vignette("ci", 0.4);

// ---------------------------------------------------------------- Chez la veuve
SCENES.veuve = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const marche = entre(lt, 0.3, 4.5);
  const donne = entre(t, ctx.ligneDebut(13) + 5.6, 0.8);
  const parle = ctx.ligneVoix && ctx.ligneVoix.voix === "femme";
  const joie = entre(t, ctx.ligneDebut(14) - 0.2, 1.0);
  return `${ciel("ve", [[0, "#9ccbe4"], [0.5, "#e6eef0"], [1, "#f6ecd6"]], 300)}
    ${nuages(t, [[100, 80, 0.5, 4]], "#fff", "#e3ebf1")}
    ${murEnduit(-160, 140, 1040, 760, "#d8c3a2", "#bfa682", 27)}
    <path d="M-160 140h1040v18h-1040z" fill="#a8916c"/>
    <!-- Porte basse et fenêtre de la veuve -->
    <rect x="500" y="520" width="150" height="370" fill="#4a3628"/><path d="M490 520h170" stroke="#6b4a30" stroke-width="14"/>
    <path d="M508 530h134v350h-134z" fill="#6b4a30"/>${[0, 1, 2, 3].map((k) => `<path d="M${520 + k * 34} 530v350" stroke="#55392a" stroke-width="3"/>`).join("")}
    <rect x="250" y="380" width="90" height="80" fill="#3a2a20"/><path d="M250 420h90M295 380v80" stroke="#6b4a30" stroke-width="5"/>
    <!-- Jarres vides, plante sèche -->
    ${[[720, 900, 1], [770, 906, 0.8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0q-14 -80 30 -100q44 20 30 100z" fill="#b5673a"/><path d="M-12 -100h24" stroke="#8a4a26" stroke-width="6"/><path d="M-20 -40q20 6 40 0" stroke="#d98a5a" stroke-width="4" fill="none" opacity=".5"/></g>`).join("")}
    <g transform="translate(120 900)"><path d="M-30 0l6 -50h48l6 50z" fill="#a8693c"/>${[[-12, -90], [6, -110], [18, -84]].map(([a, b]) => `<path d="M0 -50L${a} ${b}" stroke="#8a7550" stroke-width="3"/>`).join("")}</g>
    ${dallage(890, 1080, "#c9b48d", "#a8916c")}
    ${place({ qui: "veuve", assis: true, objet: donne > 0.5 ? "panier" : undefined, brasAvant: 20 + donne * 40, bouche: parle ? boucheDe(ctx, "femme", "sourire") : joie > 0.3 ? "sourire" : "triste", sourcils: joie > 0.3 ? "" : "triste", larmes: joie > 0.2, larmesT: t, yeux: yeuxDe(ctx, 4), tete: 6 - joie * 10, regard: joie > 0.2 ? "haut" : "bas" }, 560, 930 + souffle(ctx, 3) * 0.5, 1.02, -1)}
    ${place({ qui: "timothee", objet: donne > 0.5 ? undefined : "panier", brasAvant: 30 + donne * 50, brasArriere: 8 + (1 - marche) * Math.sin(t * 4) * 12, bouche: "sourire", yeux: yeuxDe(ctx, 2), tete: 4 + joie * 4 }, -60 + marche * 330, 930 + (marche < 1 ? Math.abs(Math.sin(t * 4)) * -4 : 0), 1.05)}
    ${poussiere(t, 20, "#fff2c8", [200, 300, 500, 500], 4, 29)}`;
};
HUD.veuve = () => vignette("ve", 0.4);

// ---------------------------------------------------------------- Avec le vieil homme
SCENES.ancien = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const tE = ctx.fxDebut("epaule");
  const arrive = entre(lt, 0.3, 4.0);
  const debout = entre(t, tE - 0.2, 0.7);
  const main = entre(t, tE + 3.2, 0.9);
  const ecoute = ctx.ligneVoix && ctx.ligneVoix.voix === "narr" && ctx.ligneVoix === ctx.ligne && lt < 8;
  const eau = Array.from({ length: 6 }, (_, i) => { const p = ((t * 1.4 + i / 6) % 1); return `<circle cx="${118 + p * 6}" cy="${742 + p * 70}" r="${3 - p}" fill="#cfe9f6" opacity="${1 - p}"/>`; }).join("");
  const vieillard = (o) => place({ qui: "vieillard", yeux: yeuxDe(ctx, 6), ...o }, 470, 930 + souffle(ctx, 4) * 0.5, 1.05, -1);
  return `${ciel("an", [[0, "#7fb3d8"], [0.5, "#f3d3a4"], [1, "#f6c27a"]], 420)}
    ${astre("an", 620, 300, 40, "#ffe6a0", "#ffd27a", 0.5)}
    ${nuages(t, [[0, 120, 0.55, 4], [480, 200, 0.4, 5, 0.8]], "#fff6ea", "#f2d2b4")}
    ${collines(470, 40, "#b49f7a", 11)}
    ${maison(-150, 300, 260, 160, { toitPlat: true, fenetres: 2, porte: false })}
    ${maison(560, 330, 300, 140, { fenetres: 3, porte: false })}
    ${murEnduit(-160, 450, 1040, 450, "#e2cfae", "#c9b28a", 33)}
    <path d="M-160 450h1040v14h-1040z" fill="#bfa57c"/>
    <!-- Fontaine -->
    <g><rect x="60" y="640" width="120" height="160" fill="#d9ccb4"/><path d="M50 640h140v-16h-140z" fill="#c9bca4"/>
      <circle cx="120" cy="700" r="18" fill="#b8a98e"/><rect x="114" y="712" width="12" height="30" fill="#9a8a70"/>${eau}
      <path d="M40 800h160v60h-160z" fill="#c9bca4"/><rect x="50" y="806" width="140" height="18" fill="#7ab8d4"/></g>
    ${olivier(640, 700, 1.1, t)}
    ${dallage(880, 1080, "#d5c19c", "#b29b74")}
    <!-- Banc de pierre -->
    <rect x="380" y="846" width="240" height="20" fill="#cfc4ad"/><rect x="396" y="866" width="24" height="50" fill="#b8ac94"/><rect x="580" y="866" width="24" height="50" fill="#b8ac94"/>
    <g opacity="${1 - debout}">${vieillard({ assis: true, bouche: "grave", sourcils: ecoute ? "" : "triste", tete: 8 - arrive * 6, brasAvant: 20 })}</g>
    <g opacity="${debout}">${vieillard({ bouche: boucheDe(ctx, "deb", "sourire"), tete: -4, brasAvant: 10 + main * 70, brasArriere: 8 })}</g>
    ${place({ qui: "timothee", brasAvant: 24 + (1 - arrive) * 0, brasArriere: 6 + (arrive < 1 ? Math.sin(t * 4) * 12 : 0), bouche: "sourire", yeux: yeuxDe(ctx, 2), tete: 6 }, -40 + arrive * 360, 930 + (arrive < 1 ? Math.abs(Math.sin(t * 4)) * -4 : 0), 1.02)}
    ${poussiere(t, 22, "#fff2c0", [200, 300, 520, 560], 5, 37)}`;
};
HUD.ancien = () => vignette("an", 0.38);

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
