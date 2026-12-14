// Jour 41 — « Dieu est amour » (1 Jean 4.7-20), raconté par un jeune disciple de l'apôtre Jean, à Éphèse

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const OR = "#e0b84e", OR_C = "#f6d77a";
const L41 = (ctx, i) => ctx.t - ctx.ligneDebut(i);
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
/** Étiquette sur deux lignes (pour les citations longues). */
function etiquette2(x, y, l1, l2, a, o = {}) {
  if (a <= 0) return "";
  const t = o.taille || 20, l = Math.max(l1.length, l2.length) * t * 0.52 + 40;
  x = clamp(x, l / 2 + 14, 706 - l / 2);
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x.toFixed(1)} ${(y + (1 - a) * 12).toFixed(1)})">
    <rect x="${-l / 2}" y="-30" width="${l}" height="68" rx="22" fill="${o.fond || OR_C}" opacity=".96"/>
    <text x="0" y="-4" text-anchor="middle" ${SANS} font-weight="700" font-size="${t}" fill="${o.couleur || "#5a3a00"}">${l1}</text>
    <text x="0" y="22" text-anchor="middle" ${SANS} font-weight="700" font-size="${t}" fill="${o.couleur || "#5a3a00"}">${l2}</text></g>`;
}

// ---------------------------------------------------------------- Décors communs
/** Chaise à porteurs : Jean assis, deux disciples tiennent les brancards. (x, y) = sol sous la chaise. */
function chaisePortee(ctx, x, y, s, sens, marche, o = {}) {
  const t = ctx.t, pas = marche ? t * 3.2 : undefined, dy = marche ? Math.abs(Math.sin(t * 3.2)) * 4 : 0;
  const porteur = (q, dx, g) => place({ qui: q, pas: pas !== undefined ? pas + g : undefined, brasAvant: 18, brasArriere: 18, bouche: o.bouche || "sourire", yeux: yeuxDe(ctx, 5 + g), tete: 0 }, x + dx * s * sens, y, s, sens);
  const yb = y - 196 * s - dy;
  const chaise = `<g transform="translate(${x} ${yb}) scale(${s * sens} ${s})">
      <path d="M-240 0h480" stroke="#6b4a2e" stroke-width="12" stroke-linecap="round"/>
      <rect x="-70" y="-10" width="140" height="22" rx="4" fill="#8a5a34"/>
      <rect x="-74" y="-150" width="20" height="150" rx="4" fill="#7a5030"/><rect x="-74" y="-150" width="40" height="16" rx="4" fill="#8a5a34"/>
      <path d="M-60 12v36M60 12v36" stroke="#6b4a2e" stroke-width="10"/></g>`;
  const jean = place({ qui: "jeanVieux", assis: true, brasAvant: o.brasJean ?? 30, bouche: o.boucheJean || "sourire", yeux: yeuxDe(ctx, 1), tete: o.teteJean ?? 6 }, x, yb + 18 * s + 96 * s * 0.92, s * 0.92, sens);
  return porteur("disciple", -195, 0) + chaise + jean + porteur("timothee", 195, 1.6);
}
/** Salle de l'assemblée, à Éphèse. */
function salle(p, t, o = {}) {
  const soir = o.soir || 0;
  return `${murEnduit(-160, -100, 1040, 900, teinte("#c4aa80", "#a8885e", soir), teinte("#ab9068", "#8e7050", soir), 61)}
    <path d="M-160 -100H880v70H-160z" fill="#5a3d25"/>${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${-140 + k * 190}" y="-30" width="26" height="22" fill="#3a2614"/>`).join("")}
    <rect x="470" y="200" width="150" height="180" rx="6" fill="${teinte("#bcd8ec", "#e8a070", soir)}"/><path d="M545 200v180M470 290h150" stroke="#5a3d25" stroke-width="8"/>
    ${dallage(800, 1080, "#a88a60", "#8a6e4a")}
    ${lampeHuile(p + "-l1", 40, 520, t, 0.9, 0.8)}${lampeHuile(p + "-l2", 640, 470, t, 0.9, 0.8)}
    <rect x="10" y="520" width="80" height="12" fill="#6b4a30"/><rect x="610" y="470" width="80" height="12" fill="#6b4a30"/>`;
}
function siege(x, y, s) {
  return `<g transform="translate(${x} ${y - 96 * s}) scale(${s})"><rect x="-60" y="0" width="120" height="18" rx="4" fill="#8a5a34"/><rect x="-60" y="-140" width="20" height="150" rx="4" fill="#7a5030"/><rect x="-52" y="18" width="12" height="80" fill="#5a3d25"/><rect x="40" y="18" width="12" height="80" fill="#5a3d25"/></g>`;
}
function banc(x, y, s) {
  return `<g transform="translate(${x} ${y - 96 * s}) scale(${s})"><rect x="-80" y="0" width="160" height="16" rx="4" fill="#7a5535"/><rect x="-70" y="16" width="14" height="80" fill="#5a3d25"/><rect x="56" y="16" width="14" height="80" fill="#5a3d25"/></g>`;
}

// ---------------------------------------------------------------- 1. Éphèse, à l'aube
SCENES.ephese = (ctx) => {
  const t = ctx.t;
  return `${ciel("ep", [[0, "#6a7ab0"], [0.5, "#f0a888"], [0.85, "#ffe0b0"], [1, "#fff0d0"]])}
    ${astre("ep-s", 560, 500, 46, "#fff4d0", "#ffc87a", 0.7)}
    ${collines(430, 30, "#b08a7a", 4)}
    <!-- le théâtre dans la colline -->
    <g transform="translate(150 470)" opacity=".9"><path d="M-130 0q130 -110 260 0z" fill="#d8b89a"/>${[0, 1, 2, 3].map((k) => `<path d="M${-110 + k * 14} ${-k * 4}q${110 - k * 14} ${-90 + k * 20} ${220 - k * 28} 0" stroke="#bf9e80" stroke-width="3" fill="none"/>`).join("")}</g>
    ${mer("ep-m", 560, t, "#6a9ab8", "#4a7a9a", "#fff0d8")}
    ${[0, 1].map((i) => bateau(470 + i * 160, 590 + i * 10, 0.6, t, "#f6e8cc", "#6b4426", i)).join("")}
    <rect x="-160" y="640" width="1040" height="440" fill="#e2c8a0"/>
    ${dallage(640, 1080, "#e2cca4", "#c4ac84")}
    ${[-120, 20, 160].map((x, i) => maison(x, 560 + i * 8, 130, 120, { toitPlat: i % 2 === 0, fenetres: 2, mur: "#f0dcb8", ombreMur: "#dcc49c" })).join("")}
    ${[-60, 60, 180, 300, 420, 540, 660, 780].map((x) => colonne(x, 800, 190, 22, "#f2e6cc", "#d8c6a2")).join("")}<rect x="-160" y="590" width="1040" height="20" fill="#efe0c4"/>${[[120, 940, 0.8, "voisin", 1], [520, 960, 0.8, "marchand", -1], [600, 950, 0.55, "enfant", -1]].map(([x, y, sc, q, d], i) => place({ qui: q, pas: ctx.t * 2.6 + i, brasAvant: 14, bouche: "sourire", yeux: yeuxDe(ctx, i + 3) }, x + ctx.t * 14 * d, y, sc, d)).join("")}
    <rect x="-160" y="600" width="1040" height="20" fill="#e8d8b8"/>
    ${oiseaux(t, 4, 260, "#5a4a3a", 26, 0.9)}`;
};
HUD.ephese = () => vignette("ep", 0.3);

// ---------------------------------------------------------------- 2. Dans la rue : on porte Jean
SCENES.rue = (ctx) => {
  const t = ctx.t, l = L41(ctx, 1);
  const x = mix(-80, 400, clamp(l / 7.5));
  return `${ciel("ru", [[0, "#8ab8e0"], [0.6, "#e6eef0"], [1, "#fff0d0"]])}
    ${collines(420, 20, "#c9b08a", 2)}
    <g transform="translate(560 400)" opacity=".8"><rect x="-130" y="0" width="260" height="18" fill="#efe0c4"/>${[-100, -50, 0, 50, 100].map((xx) => colonne(xx, 0, 150, 18, "#f2e6cc", "#d8c6a2")).join("")}<path d="M-144 -150L0 -200L144 -150z" fill="#efe0c4"/></g>
    ${maison(-140, 520, 200, 300, { toitPlat: true, fenetres: 2, mur: "#f0dcb8", ombreMur: "#dcc49c" })}${maison(620, 540, 220, 280, { toitPlat: true, fenetres: 2, mur: "#ead2ac", ombreMur: "#d6bc94" })}
    ${dallage(800, 1080, "#e2cca4", "#c4ac84")}
    ${place({ qui: "voisine", brasAvant: l > 3 ? 120 : 20, bouche: "sourire", yeux: yeuxDe(ctx, 7), tete: -4 }, 640, 930, 0.7, -1)}
    ${place({ qui: "enfant", brasAvant: l > 3.4 ? 140 : 20, bouche: "sourire", yeux: yeuxDe(ctx, 8) }, 580, 940, 0.5, -1)}
    ${chaisePortee(ctx, x, 1000, 0.78, 1, l < 7.5)}`;
};
HUD.rue = () => vignette("ru", 0.3);

// ---------------------------------------------------------------- 3-5. L'assemblée : « Petits enfants… »
SCENES.assemblee = (ctx) => {
  const t = ctx.t, lq = t - ctx.fxDebut("question"), lr = t - ctx.fxDebut("reponse");
  const pose = lq > 4.8 && lr < 0;
  const fond = [["voisine", 470, 800, 1], ["vieillard", 560, 795, -1], ["soeur", 650, 800, -1], ["aieule", 720, 790, -1]];
  return `${salle("as", t)}
    ${halo("as-c", 220, 640, 360, "#ffd99a", 0.35)}
    ${fond.map(([q, x, y, s], i) => place({ qui: q, bouche: lr > 1 ? "sourire" : "grave", yeux: yeuxDe(ctx, i + 3), tete: -4 }, x, y, 0.62, -1)).join("")}
    ${siege(200, 1000, 0.95)}
    ${place({ qui: "jeanVieux", assis: true, brasAvant: lr > 0 ? 60 : 36, bouche: boucheDe(ctx, "jean", "sourire"), yeux: yeuxDe(ctx, 1), tete: lq > 0 && lr < 0 ? -4 : 6 }, 200, 1000, 0.92, 1)}
    ${banc(560, 1010, 0.9)}${place({ qui: "frere", assis: true, brasAvant: 30, bouche: lr > 1 ? "sourire" : "grave", yeux: yeuxDe(ctx, 9) }, 600, 1010, 0.88, -1)}
    ${place({ qui: "disciple", brasAvant: pose ? 70 : 20, brasArriere: 10, bouche: boucheDe(ctx, "jeune", lr > 0 ? "sourire" : "grave"), yeux: yeuxDe(ctx, 2), tete: -4 }, 410, 1000, 0.86, -1)}`;
};
HUD.assemblee = (ctx) => {
  const t = ctx.t, l2 = L41(ctx, 2), lq = t - ctx.fxDebut("question"), lr = t - ctx.fxDebut("reponse");
  return `${vignette("as", 0.45)}
    ${etiquette(330, 420, "« Petits enfants, aimez-vous… »", entre(l2, 0.4, 0.4) * (1 - entre(lq, 0, 0.4)), { couleur: "#5a3a00", fond: OR_C })}
    ${etiquette(330, 420, "« Pourquoi toujours cela ? »", entre(lq, 5.0, 0.4) * (1 - entre(lr, 0, 0.4)), { couleur: "#fff", fond: "#03615d" })}
    ${etiquette(330, 420, "« Si on le fait, cela suffit. »", entre(lr, 3.6, 0.4), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 6. Titre
SCENES.titre = (ctx) => {
  const t = ctx.t;
  return `<defs><radialGradient id="ti-f" cx=".5" cy=".72" r=".75"><stop offset="0" stop-color="#5a3018"/><stop offset="1" stop-color="#120806"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#ti-f)"/>
    ${poussiere(t, 40, "#ffd27a", [120, 300, 480, 600], 18, 6)}
    ${lampeHuile("ti-l", 330, 820, t, 1.6, 1.2)}`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.35, 0.7), b = entre(ctx.lt, 0.9, 0.7), c = entre(ctx.lt, 1.6, 0.7);
  return `${vignette("ti", 0.5)}
    <text x="360" y="${360 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="110" fill="${OR_C}" opacity="${a}">Dieu</text>
    <text x="360" y="${452 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="66" fill="#fff1d8" opacity="${b}">est amour</text>
    <g opacity="${c}"><path d="M260 492h200" stroke="${OR_C}" stroke-width="2"/>
      <text x="360" y="528" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="4" fill="#f3e2c8">1 JEAN 4</text></g>`;
};

// ---------------------------------------------------------------- 7. La lettre
SCENES.lettre = (ctx) => {
  const t = ctx.t;
  return `${murEnduit(-160, -100, 1040, 900, "#8a6a4a", "#76583a", 23)}
    <path d="M-160 -100H880v70H-160z" fill="#3a2614"/>
    <rect x="80" y="240" width="140" height="170" rx="6" fill="#1a2240"/><path d="M150 240v170M80 325h140" stroke="#3a2614" stroke-width="8"/>
    ${dallage(820, 1080, "#7a5e44", "#5e4632")}
    ${halo("le-h", 420, 700, 380, "#ffc35a", 0.5)}
    ${eclairage("le-e", LUMIERES.lampe, 1)}
    ${eclaire("le-e", siege(300, 1000, 0.95) + place({ qui: "jeanVieux", assis: true, objet: "plume", brasAvant: 64 + Math.sin(t * 6) * 4, bouche: boucheDe(ctx, "jean", "grave"), yeux: yeuxDe(ctx, 1), regard: "bas", tete: 10 }, 300, 1000, 0.95, 1) +
      `<g transform="translate(460 760)"><rect x="-120" y="0" width="240" height="22" rx="4" fill="#7a5535"/><rect x="-110" y="22" width="18" height="200" fill="#5a3d25"/><rect x="92" y="22" width="18" height="200" fill="#5a3d25"/>
        <rect x="-90" y="-10" width="120" height="12" rx="2" fill="#efe0bb"/><path d="M-80 -6h100" stroke="#8b6f47" stroke-width="2"/></g>` +
      lampeHuile("le-l", 520, 758, t, 0.9, 1) +
      place({ qui: "disciple", brasAvant: 30, bouche: "grave", yeux: yeuxDe(ctx, 2), tete: 6 }, 620, 1000, 0.86, -1))}`;
};
HUD.lettre = () => vignette("le", 0.55);

// ---------------------------------------------------------------- 8. La crèche
SCENES.creche = (ctx) => {
  const t = ctx.t, l = L41(ctx, 7);
  const etoile = entre(l, 0.2, 1.2);
  return `${ciel("cr", [[0, "#050a20"], [0.6, "#16204a"], [1, "#2e3060"]])}
    ${etoiles(t, 90, 600, 1)}
    ${halo("cr-et", 460, 170, 200, "#fff3c4", 0.6 * etoile)}${rayons(460, 170, t, "#fff3c4", 12, 0.12 * etoile, 900)}
    <g opacity="${etoile}" transform="translate(460 170)"><path d="M0 -34L8 -8L34 0L8 8L0 34L-8 8L-34 0L-8 -8z" fill="#fffbe0"/></g>
    ${collines(600, 20, "#121a34", 5)}
    <!-- l'étable -->
    <path d="M60 500L360 400L660 500z" fill="#5a3d25"/><path d="M80 500h560v360H80z" fill="#3a2a22"/>
    ${[100, 640].map((x) => `<rect x="${x - 12}" y="490" width="24" height="380" fill="#6b4a30"/>`).join("")}
    ${planches(110, 520, 500, 320, "#4a3426", "#3a281c", 50)}
    ${dallage(860, 1080, "#5a4a3a", "#4a3a2e")}
    ${halo("cr-b", 360, 840, 300, "#ffd99a", 0.6)}
    <!-- la mangeoire -->
    <g transform="translate(360 900)"><path d="M-90 -60h180l-20 50h-140z" fill="#7a5535"/><path d="M-80 -60l-20 60M80 -60l20 60" stroke="#5a3d25" stroke-width="10"/>
      ${Array.from({ length: 14 }, (_, i) => `<path d="M${-80 + i * 12} -58l${6 - (i % 3) * 4} -14" stroke="#e8c870" stroke-width="3"/>`).join("")}
      <ellipse cx="0" cy="-66" rx="44" ry="18" fill="#f2eadb"/><circle cx="30" cy="-74" r="14" fill="#a86a3e"/><path d="M26 -84q6 -6 12 0" stroke="#2a1a10" stroke-width="3" fill="none"/>
      <path d="M-30 -70q30 10 50 -2" stroke="#dcd0b8" stroke-width="3" fill="none"/></g>
    ${eclairage("cr-e", [1.02, 0.92, 0.82], 1)}
    ${eclaire("cr-e", place({ qui: "marie", assis: true, brasAvant: 50, bouche: "sourire", yeux: yeuxDe(ctx, 1), regard: "bas", tete: 10 }, 210, 1000, 0.88, 1) +
      place({ qui: "joseph", objet: "baton", brasAvant: 20, bouche: "sourire", yeux: yeuxDe(ctx, 2), tete: 8 }, 540, 990, 0.88, -1))}`;
};
HUD.creche = (ctx) => {
  const l = L41(ctx, 7);
  return `${vignette("cr", 0.5)}${etiquette(360, 330, "« afin que nous vivions par lui »", entre(l, 5.6, 0.4), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 9. Au pied de la croix
SCENES.croix = (ctx) => {
  const t = ctx.t;
  return `${ciel("cx", [[0, "#3a2a4a"], [0.45, "#a04a3a"], [0.8, "#e8905a"], [1, "#f6c080"]])}
    ${halo("cx-h", 360, 470, 340, "#ffd6a0", 0.4)}
    ${collines(560, 20, "#3a2430", 3)}
    <path d="M-160 640Q360 470 880 640V1080H-160z" fill="#2a1a22"/>
    <g transform="translate(360 560)"><rect x="-14" y="-330" width="28" height="340" fill="#1a1016"/><rect x="-120" y="-270" width="240" height="26" fill="#1a1016"/></g>
    ${rayons(360, 290, t, "#ffe8c0", 14, 0.08, 1200)}
    ${eclairage("cx-e", [0.9, 0.72, 0.72], 1)}
    ${eclaire("cx-e", place({ qui: "marie", brasAvant: 44, brasArriere: 36, bouche: "triste", sourcils: "triste", yeux: yeuxDe(ctx, 1), regard: "haut", tete: -8 }, 250, 990, 0.86, 1) +
      place({ qui: "jeanJeune", brasAvant: 30, bouche: "grave", sourcils: "triste", yeux: yeuxDe(ctx, 2), regard: "haut", tete: -8 }, 470, 995, 0.88, -1))}`;
};
HUD.croix = (ctx) => {
  const l = L41(ctx, 8);
  return `${vignette("cx", 0.5)}${etiquette2(360, 250, "« Nous l'aimons, parce qu'il", "nous a aimés le premier »", entre(l, 6.5, 0.4))}`;
};

// ---------------------------------------------------------------- 10. Les disciples enfermés
SCENES.peur = (ctx) => {
  const t = ctx.t, l = t - ctx.fxDebut("peur");
  const vient = entre(l, 2.9, 1.0), apaise = entre(l, 3.8, 0.8);
  const groupe = [["pierre", 120, 980, 1], ["frere", 230, 1000, 1], ["simon", 520, 1000, -1], ["timothee", 620, 985, -1]];
  return `${murEnduit(-160, -100, 1040, 900, teinte("#3a3448", "#b49a72", vient * 0.8), teinte("#2e2a3c", "#9a805c", vient * 0.8), 13)}
    <rect x="560" y="360" width="120" height="440" fill="#3a2614"/><path d="M548 560h144" stroke="#2a1a0e" stroke-width="16"/>
    ${dallage(800, 1080, teinte("#3a3440", "#9a8058", vient * 0.8), teinte("#2e2a34", "#7d6644", vient * 0.8))}
    ${vient > 0 ? `${halo("pe-h", 360, 640, 420, "#fff3c4", 0.7 * vient)}${rayons(360, 600, t, "#fff3c4", 14, 0.14 * vient, 1000)}` : ""}
    ${eclairage("pe-e", [mix(0.62, 1.04, vient), mix(0.64, 0.95, vient), mix(0.9, 0.85, vient)], 1)}
    ${eclaire("pe-e", groupe.map(([q, x, y, s], i) => place({ qui: q, assis: false, brasAvant: apaise > 0.5 ? 110 : 10, bouche: apaise > 0.5 ? "sourire" : "triste", sourcils: apaise > 0.5 ? undefined : "triste", yeux: yeuxDe(ctx, i + 2), regard: apaise > 0.5 ? undefined : "bas", tete: apaise > 0.5 ? 0 : 10 }, x, y, 0.8, apaise > 0.3 ? (x < 360 ? 1 : -1) : -s)).join(""))}
    ${vient > 0 ? `<g opacity="${vient}">${place({ qui: "jesus", brasAvant: 100, brasArriere: 100, bouche: "sourire", yeux: yeuxDe(ctx, 4) }, 370, 960, 0.86, 1)}</g>` : ""}`;
};
HUD.peur = (ctx) => {
  const l = ctx.t - ctx.fxDebut("peur");
  return `${vignette("pe", 0.5)}${etiquette(360, 360, "« L'amour parfait bannit la crainte »", entre(l, 6.7, 0.4), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 11-12. Les deux frères
SCENES.freres = (ctx) => {
  const t = ctx.t, lf = t - ctx.fxDebut("freres"), lr = t - ctx.fxDebut("reconcilie");
  const tourne = lr > 0.9, rapproche = entre(lr, 1.0, 1.3), embrasse = entre(lr, 2.3, 0.5);
  const xa = mix(230, 320, rapproche), xb = mix(560, 420, rapproche);
  const fond = [["voisine", 120, 800], ["aieule", 700, 790], ["vieillard", 620, 800]];
  return `${salle("fr", t)}
    ${fond.map(([q, x, y], i) => place({ qui: q, bouche: embrasse > 0.5 ? "sourire" : "grave", yeux: yeuxDe(ctx, i + 6), tete: 4 }, x, y, 0.6, x < 360 ? 1 : -1)).join("")}
    ${siege(70, 1000, 0.8)}${place({ qui: "jeanVieux", assis: true, brasAvant: lf > 3.5 && lr < 0 ? 70 : 34, bouche: lf > 3.5 && lr < 0 ? boucheDe(ctx, "jeune", "sourire") : "sourire", yeux: yeuxDe(ctx, 1), tete: 4 }, 70, 1000, 0.8, 1)}
    ${place({ qui: "voisin", brasAvant: embrasse > 0 ? mix(20, 100, embrasse) : 10, brasArriere: embrasse > 0 ? mix(10, 90, embrasse) : 10, pas: rapproche > 0 && rapproche < 1 ? t * 3.4 : undefined, bouche: embrasse > 0.3 ? "sourire" : "grave", sourcils: tourne ? undefined : "triste", yeux: yeuxDe(ctx, 3), tete: tourne ? 0 : 8 }, xa, 1000, 0.88, tourne ? 1 : -1)}
    ${place({ qui: "marchand", brasAvant: embrasse > 0 ? mix(20, 100, embrasse) : 10, brasArriere: embrasse > 0 ? mix(10, 90, embrasse) : 10, pas: rapproche > 0 && rapproche < 1 ? t * 3.4 + 1 : undefined, bouche: embrasse > 0.3 ? "sourire" : "grave", sourcils: tourne ? undefined : "triste", yeux: yeuxDe(ctx, 4), tete: tourne ? 0 : 8 }, xb, 1000, 0.88, tourne ? -1 : 1)}`;
};
HUD.freres = (ctx) => {
  const t = ctx.t, lf = t - ctx.fxDebut("freres"), lr = t - ctx.fxDebut("reconcilie");
  return `${vignette("fr", 0.45)}
    ${etiquette2(400, 400, "« Celui qui n'aime pas son frère qu'il voit,", "comment peut-il aimer Dieu qu'il ne voit pas ? »", entre(lf, 3.6, 0.4) * (1 - entre(lr, 0.6, 0.4)), { taille: 18 })}
    ${etiquette(400, 420, "réconciliés", entre(lr, 2.5, 0.4), { couleur: "#fff", fond: "#03615d" })}`;
};

// ---------------------------------------------------------------- 13. À retenir
SCENES.retenir = (ctx) => {
  const t = ctx.t;
  return `${salle("rt", t, { soir: 0.4 })}
    ${siege(200, 1000, 0.95)}${place({ qui: "jeanVieux", assis: true, brasAvant: 40, bouche: "sourire", yeux: yeuxDe(ctx, 1), tete: 6 }, 200, 1000, 0.92, 1)}
    ${place({ qui: "disciple", brasAvant: 20, bouche: "sourire", yeux: yeuxDe(ctx, 2) }, 420, 1000, 0.86, -1)}
    ${place({ qui: "voisin", brasAvant: 20, bouche: "sourire", yeux: yeuxDe(ctx, 3) }, 540, 1000, 0.84, -1)}${place({ qui: "marchand", brasAvant: 20, bouche: "sourire", yeux: yeuxDe(ctx, 4) }, 640, 1005, 0.84, -1)}`;
};
HUD.retenir = () => vignette("rt", 0.45);

// ---------------------------------------------------------------- 14. Le soir : on ramène Jean
SCENES.soir = (ctx) => {
  const t = ctx.t, l = L41(ctx, 13);
  const x = mix(620, 150, clamp(l / 9));
  return `${ciel("so", [[0, "#4a3a6a"], [0.5, "#d0705a"], [0.85, "#f6b070"], [1, "#ffd8a0"]])}
    ${astre("so-s", 150, 540, 54, "#fff0c0", "#ff9a5a", 0.7)}
    ${collines(470, 24, "#7a4a50", 3)}
    ${maison(-140, 540, 220, 280, { toitPlat: true, fenetres: 2, mur: "#d8a888", ombreMur: "#c09070", allume: 0.8 })}${maison(600, 520, 240, 300, { toitPlat: true, fenetres: 2, mur: "#d0a080", ombreMur: "#b88868" })}
    ${dallage(800, 1080, "#c89a78", "#a87e60")}
    ${eclairage("so-e", LUMIERES.soir, 1)}
    ${eclaire("so-e", chaisePortee(ctx, x, 1000, 0.78, -1, l < 9, { teteJean: 10 }))}`;
};
HUD.soir = () => vignette("so", 0.4);

// ---------------------------------------------------------------- 15. Pour nous aujourd'hui
SCENES.aujourdhui = (ctx) => {
  const t = ctx.t, l = L41(ctx, 14);
  const sort = entre(l, 5.6, 1.4), entreA = entre(l, 8.7, 1.6);
  const xf = mix(420, 560, sort), xv = mix(620, 380, entreA);
  return `${ciel("aj", [[0, "#0a1030"], [1, "#2a3060"]])}${etoiles(t, 60, 500, 0.8)}
    <!-- la maison en fête, vue de la rue -->
    <rect x="-160" y="300" width="560" height="520" fill="#5a4a5e"/><rect x="60" y="380" width="200" height="180" rx="6" fill="#ffd27a"/>
    <g transform="translate(60 380)"><rect width="200" height="180" fill="url(#aj-in)"/><defs><linearGradient id="aj-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6a0"/><stop offset="1" stop-color="#ffb04a"/></linearGradient></defs>
      <rect x="20" y="120" width="160" height="14" fill="#7a5535"/>${[40, 90, 140].map((x) => `<circle cx="${x}" cy="114" r="9" fill="#c9783a"/>`).join("")}${[60, 120].map((x) => `<path d="M${x} 112q0 -10 6 -14q2 8 -6 14z" fill="#fff6c8"/>`).join("")}</g>
    <path d="M160 380v180M60 470h200" stroke="#3a2c3a" stroke-width="8"/>
    ${halo("aj-f", 160, 470, 260, "#ffc35a", 0.5)}
    <path d="M300 820V620q50 -50 100 0v200z" fill="${teinte("#3a2c22", "#ffd890", Math.max(sort, entreA))}"/>
    ${dallage(820, 1080, "#2e3048", "#22243a")}
    <rect x="560" y="880" width="160" height="16" rx="4" fill="#4a3a30"/>
    ${eclairage("aj-e", [0.75, 0.78, 1.0], 1)}
    ${eclaire("aj-e", place({ qui: "veuve", assis: entreA <= 0, pas: entreA > 0 && entreA < 1 ? t * 3 : undefined, brasAvant: entreA > 0 ? 60 : 20, bouche: entreA > 0.3 ? "sourire" : "triste", sourcils: entreA > 0.3 ? undefined : "triste", yeux: yeuxDe(ctx, 2), regard: entreA > 0 ? undefined : "bas", tete: entreA > 0 ? 0 : 10 }, xv, entreA > 0 ? 1000 : 990, 0.82, -1))}
    ${sort > 0 ? eclaire("aj-e", place({ qui: "soeur", pas: sort < 1 || (entreA > 0 && entreA < 1) ? t * 3.2 : undefined, brasAvant: sort >= 1 && entreA <= 0 ? 110 : 60, bouche: "sourire", yeux: yeuxDe(ctx, 3) }, entreA > 0 ? xv - 110 : xf, 1000, 0.84, 1)) : ""}`;
};
HUD.aujourdhui = (ctx) => {
  const l = L41(ctx, 14);
  return `${vignette("aj", 0.45)}${etiquette(360, 300, "Pas en paroles… mais en actes", entre(l, 8.7, 0.4), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 16. Écran final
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
