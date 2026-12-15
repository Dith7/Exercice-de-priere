// Jour 42 — « Ton premier amour » (Apocalypse 2.1-7), raconté par le jeune disciple de Jean, devenu responsable à Éphèse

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
    <text x="0" y="6" text-anchor="middle" ${SANS} font-weight="700" font-size="${o.taille || 22}" fill="${o.couleur || "#024542"}"${o.barre ? ` text-decoration="line-through"` : ""}>${texte}</text></g>`;
}
function bulle(x, y, texte, a, o = {}) {
  if (a <= 0) return "";
  const l = texte.length * 12 + 40;
  x = clamp(x, l / 2 + 14, 706 - l / 2);
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
    <rect x="${-l / 2}" y="-30" width="${l}" height="48" rx="22" fill="#fffaf0" stroke="#c9b48a" stroke-width="2"/>
    <path d="M${o.queue || 0} 17l-6 18l20 -18z" fill="#fffaf0"/>
    <text x="0" y="3" text-anchor="middle" ${SANS} font-weight="700" font-style="italic" font-size="21" fill="#3a2a1e">${texte}</text></g>`;
}

// ---------------------------------------------------------------- Décors communs
/** Le chandelier de l'Église : sa flamme f (0..1) suit l'amour de l'assemblée. (x, y) = pied au sol. */
function chandelier(p, x, y, s, t, f) {
  const v = 1 + Math.sin(t * 9) * 0.06 * (1 - f * 0.5) + Math.sin(t * 23) * 0.04;
  const h = (16 + 46 * f) * v, w = 7 + 11 * f;
  return `${halo(p + "-h", x, y - 330 * s, (60 + 220 * f) * s, "#ffc35a", 0.15 + 0.5 * f)}
    <g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-46 0q46 -30 92 0z" fill="#b8862a"/><rect x="-7" y="-300" width="14" height="290" rx="5" fill="#d9a83a"/>
      ${[-230, -150, -70].map((yy) => `<ellipse cx="0" cy="${yy}" rx="16" ry="7" fill="#e6bb52"/>`).join("")}
      <path d="M-34 -306h68l-12 18h-44z" fill="#e6bb52"/><ellipse cx="0" cy="-306" rx="34" ry="8" fill="#f2cf6a"/>
      <path d="M0 ${-312 - h}q${w} ${h * 0.6} 0 ${h}q${-w} ${-h * 0.4} 0 ${-h}z" fill="#ffb03a"/>
      <path d="M0 ${-312 - h * 0.6}q${w * 0.5} ${h * 0.4} 0 ${h * 0.6}q${-w * 0.5} ${-h * 0.3} 0 ${-h * 0.6}z" fill="#fff2b0"/>
    </g>`;
}
/** Salle de l'assemblée, à Éphèse. soir : 0 (jour) → 1 (soir). */
function salle(p, t, o = {}) {
  const soir = o.soir || 0;
  return `${murEnduit(-160, -100, 1040, 900, teinte("#c4aa80", "#8e7254", soir), teinte("#ab9068", "#7a5e42", soir), 61)}
    <path d="M-160 -100H880v70H-160z" fill="#5a3d25"/>${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${-140 + k * 190}" y="-30" width="26" height="22" fill="#3a2614"/>`).join("")}
    <rect x="70" y="200" width="150" height="180" rx="6" fill="${teinte("#bcd8ec", "#2a3058", soir)}"/><path d="M145 200v180M70 290h150" stroke="#5a3d25" stroke-width="8"/>
    ${dallage(800, 1080, teinte("#a88a60", "#7a6044", soir), teinte("#8a6e4a", "#5e4832", soir))}`;
}
function banc(x, y, s) {
  return `<g transform="translate(${x} ${y - 96 * s}) scale(${s})"><rect x="-80" y="0" width="160" height="16" rx="4" fill="#7a5535"/><rect x="-70" y="16" width="14" height="80" fill="#5a3d25"/><rect x="56" y="16" width="14" height="80" fill="#5a3d25"/></g>`;
}
function table(x, y, s, pain = true) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="0" width="300" height="22" rx="4" fill="#7a5535"/><rect x="-140" y="22" width="18" height="178" fill="#5a3d25"/><rect x="122" y="22" width="18" height="178" fill="#5a3d25"/>
    ${pain ? [-90, -20, 50].map((xx) => `<ellipse cx="${xx}" cy="-8" rx="26" ry="11" fill="#c9883e"/><path d="M${xx - 15} -12q15 -6 30 0" stroke="#e0a65a" stroke-width="3" fill="none"/>`).join("") + `<path d="M96 0l6 -36h24l6 36z" fill="#b5653a"/>` : ""}</g>`;
}
/** Une maison avec sa porte. porte : 0 = fermée, 1 = ouverte. */
function maisonPorte(x, y, o = {}) {
  const porte = o.porte || 0, mur = o.mur || "#e6d3ae", ombre = o.ombre || "#cdb68e";
  return `<g transform="translate(${x} ${y})">
    <rect x="-200" y="-560" width="400" height="560" fill="${mur}"/><rect x="100" y="-560" width="100" height="560" fill="${ombre}" opacity=".5"/>
    <rect x="-214" y="-576" width="428" height="20" fill="${ombre}"/>
    <rect x="-150" y="-480" width="60" height="70" rx="4" fill="${o.fenetre || "#4c3a2c"}"/>
    <path d="M-70 0V-300q70 -60 140 0V0z" fill="${teinte("#1a1210", "#ffd890", porte)}"/>
    ${o.dedans || ""}
    <path d="M${-70 + 140 * porte} 0V-300q${70 - 70 * porte} ${-60 + 60 * porte} ${140 - 140 * porte} 0V0z" fill="${o.bois || "#6b4a30"}" stroke="#4a3020" stroke-width="4"/>
    <path d="M-80 0V-302q80 -70 160 0V0" fill="none" stroke="${ombre}" stroke-width="10"/>
  </g>`;
}
/** Teinte « souvenir » : sépia et cadre doux. */
function sepia(a) {
  return `<rect x="-160" y="-100" width="1040" height="1180" fill="#c8964a" opacity="${(0.2 * a).toFixed(3)}" style="mix-blend-mode:multiply"/>
    <rect x="-160" y="-100" width="1040" height="1180" fill="none" stroke="#3a2410" stroke-width="${(160 * a).toFixed(1)}" opacity=".25"/>`;
}

// ---------------------------------------------------------------- 1. Éphèse
SCENES.ephese = (ctx) => {
  const t = ctx.t;
  return `${ciel("ep", [[0, "#6a9ad0"], [0.55, "#cfe2ee"], [1, "#fff0d0"]])}
    ${nuages(t, [[140, 300, 0.8], [560, 360, 0.6]], "#ffffff", "#e2e8ee")}
    ${collines(430, 30, "#b8a07a", 4)}
    <g transform="translate(150 470)" opacity=".9"><path d="M-130 0q130 -110 260 0z" fill="#d8b89a"/>${[0, 1, 2, 3].map((k) => `<path d="M${-110 + k * 14} ${-k * 4}q${110 - k * 14} ${-90 + k * 20} ${220 - k * 28} 0" stroke="#bf9e80" stroke-width="3" fill="none"/>`).join("")}</g>
    ${mer("ep-m", 560, t, "#5a9ac0", "#3a7aa0", "#f0f8ff")}
    ${[0, 1].map((i) => bateau(470 + i * 160, 590 + i * 10, 0.6, t, "#f6e8cc", "#6b4426", i)).join("")}
    <rect x="-160" y="640" width="1040" height="440" fill="#e2c8a0"/>
    ${dallage(640, 1080, "#e2cca4", "#c4ac84")}
    ${[-120, 20, 160].map((x, i) => maison(x, 560 + i * 8, 130, 120, { toitPlat: i % 2 === 0, fenetres: 2, mur: "#f0dcb8", ombreMur: "#dcc49c" })).join("")}
    <rect x="-160" y="590" width="1040" height="20" fill="#efe0c4"/>
    ${[-60, 60, 180, 300, 420, 540, 660, 780].map((x) => colonne(x, 800, 190, 22, "#f2e6cc", "#d8c6a2")).join("")}
    ${[[100, 950, 0.8, "frere", 1, "panier"], [560, 960, 0.8, "ancien", -1, "rouleau"], [300, 990, 0.8, "voisine", 1, undefined]].map(([x, y, sc, q, d, ob], i) => place({ qui: q, objet: ob, pas: t * 3 + i, brasAvant: ob ? 60 : 14, bouche: "grave", yeux: yeuxDe(ctx, i + 3) }, x + t * 20 * d, y, sc, d)).join("")}`;
};
HUD.ephese = () => vignette("ep", 0.3);

// ---------------------------------------------------------------- 2. Une Église affairée
SCENES.affaires = (ctx) => {
  const t = ctx.t, l = FX(ctx, "affaires");
  const souv = entre(l, 0.2, 0.5) * (1 - entre(l, 3.0, 0.5));
  const agite = l > 3.8;
  return `${salle("af", t)}
    ${chandelier("af-c", 600, 800, 0.95, t, 1)}
    ${table(330, 800, 0.9, false)}<g transform="translate(250 788)"><rect x="-40" y="-8" width="80" height="10" rx="2" fill="#efe0bb"/><rect x="50" y="-12" width="60" height="14" rx="6" fill="#e2d2a8"/></g>
    ${place({ qui: "frere", objet: "panier", pas: agite ? t * 4 : undefined, brasAvant: 60, bouche: "grave", yeux: yeuxDe(ctx, 3) }, agite ? 100 + ((t * 40) % 140) : 120, 985, 0.8, 1)}
    ${place({ qui: "ancien", objet: "rouleau", brasAvant: 70, bouche: l > 7.8 ? "parle" : "grave", yeux: yeuxDe(ctx, 4), tete: 4 }, 560, 995, 0.82, -1)}
    ${place({ qui: "voisine", objet: "cruche", pas: agite ? t * 4 + 1 : undefined, brasAvant: 50, bouche: "grave", yeux: yeuxDe(ctx, 5) }, agite ? 660 - ((t * 36) % 120) : 660, 1000, 0.78, -1)}
    ${place({ qui: "disciple", objet: "rouleau", brasAvant: agite ? 70 + Math.sin(t * 5) * 8 : 30, brasArriere: agite ? 60 : 10, bouche: boucheDe(ctx, "jeune", "grave"), yeux: yeuxDe(ctx, 1), tete: -2 }, 360, 1005, 0.9, 1)}
    ${souv > 0 ? `<g opacity="${souv.toFixed(3)}"><defs><clipPath id="af-s"><circle cx="360" cy="380" r="170"/></clipPath></defs>
      <circle cx="360" cy="380" r="178" fill="#f6e6c4"/>
      <g clip-path="url(#af-s)"><rect x="180" y="200" width="360" height="360" fill="#f0dcb0"/><rect x="180" y="480" width="360" height="80" fill="#d8bc8c"/>
        <g transform="translate(360 480) scale(0.5) translate(-360 -1000)">${chaisePortee(ctx, 360, 1000, 0.9)}</g>
        <rect x="180" y="200" width="360" height="360" fill="#c8964a" opacity=".22"/></g>
      <circle cx="360" cy="380" r="174" fill="none" stroke="${OR}" stroke-width="6"/></g>` : ""}`;
};
/** Petite chaise à porteurs (souvenir du jour 41). */
function chaisePortee(ctx, x, y, s) {
  const porteur = (q, dx, g) => place({ qui: q, brasAvant: 18, brasArriere: 18, bouche: "sourire", yeux: yeuxDe(ctx, 5 + g) }, x + dx * s, y, s, 1);
  const yb = y - 196 * s;
  return porteur("disciple", -195, 0) + `<g transform="translate(${x} ${yb}) scale(${s})"><path d="M-240 0h480" stroke="#6b4a2e" stroke-width="12" stroke-linecap="round"/><rect x="-70" y="-10" width="140" height="22" rx="4" fill="#8a5a34"/><rect x="-74" y="-150" width="20" height="150" rx="4" fill="#7a5030"/></g>` +
    place({ qui: "jeanVieux", assis: true, brasAvant: 30, bouche: "sourire", yeux: yeuxDe(ctx, 1), tete: 6 }, x, yb + 18 * s + 96 * s * 0.92, s * 0.92, 1) + porteur("timothee", 195, 1.6);
}
HUD.affaires = (ctx) => {
  const l = FX(ctx, "affaires");
  return `${vignette("af", 0.4)}
    ${etiquette(360, 590, "autrefois", entre(l, 0.4, 0.4) * (1 - entre(l, 3.0, 0.4)), { couleur: "#5a3a00", fond: OR_C, taille: 20 })}
    ${etiquette(150, 300, "les réunions", entre(l, 6.2, 0.3), { taille: 20 })}
    ${etiquette(360, 370, "les pauvres", entre(l, 7.05, 0.3), { taille: 20 })}
    ${etiquette(560, 440, "la saine doctrine", entre(l, 7.8, 0.3), { taille: 20 })}`;
};

// ---------------------------------------------------------------- 3. La veuve renvoyée
SCENES.veuve = (ctx) => {
  const t = ctx.t, l = FX(ctx, "veuve");
  const f = mix(1, 0.3, entre(l, 1.6, 8));
  const arrive = entre(l, 1.4, 1.8), repart = entre(l, 5.0, 2.0);
  const xv = repart > 0 ? mix(560, 820, repart) : mix(820, 560, arrive);
  return `${salle("ve", t, { soir: 0.9 })}
    <rect x="600" y="430" width="150" height="370" fill="#1a1428"/><path d="M590 430h170" stroke="#3a2614" stroke-width="14"/>
    ${chandelier("ve-c", 420, 800, 0.95, t, f)}
    ${eclairage("ve-e", [mix(0.8, 1.05, f), mix(0.76, 0.92, f), mix(0.9, 0.78, f)], 1)}
    ${eclaire("ve-e", banc(160, 1000, 0.85) +
      place({ qui: "ancien", assis: true, brasAvant: 30, bouche: "grave", yeux: yeuxDe(ctx, 3), regard: "bas", tete: 6 }, 110, 1000, 0.82, 1) +
      place({ qui: "frere", assis: true, brasAvant: 30, bouche: "grave", yeux: yeuxDe(ctx, 4), tete: 4 }, 210, 1000, 0.82, 1) +
      (arrive > 0 ? place({ qui: "veuve", pas: (arrive > 0 && arrive < 1) || (repart > 0 && repart < 1) ? t * 2.6 : undefined, brasAvant: 30, bouche: l > 4.0 ? "triste" : "sourire", sourcils: l > 4.0 ? "triste" : undefined, yeux: yeuxDe(ctx, 2), regard: l > 4.2 ? "bas" : undefined, tete: l > 4.2 ? 10 : 0 }, xv, 1000, 0.82, repart > 0 ? 1 : -1) : "") +
      place({ qui: "disciple", objet: "rouleau", brasAvant: l > 3.7 && l < 6.2 ? 120 : 60, bouche: boucheDe(ctx, "jeune", "grave"), yeux: yeuxDe(ctx, 1), tete: l > 3.7 && l < 6.2 ? -4 : 2 }, 400, 1005, 0.9, 1))}`;
};
HUD.veuve = (ctx) => {
  const l = FX(ctx, "veuve");
  return `${vignette("ve", 0.55)}
    ${bulle(270, 590, "Trop tard. On a fini.", entre(l, 3.8, 0.3) * (1 - entre(l, 5.9, 0.4)), { queue: 60 })}
    ${etiquette(360, 330, "« Aimez-vous les uns les autres »", entre(l, 6.3, 0.5) * 0.75, { couleur: "#6a5a4a", fond: "#e8dcc4" })}`;
};

// ---------------------------------------------------------------- 4. La lettre arrive de Patmos
const EGLISES = ["Éphèse", "Smyrne", "Pergame", "Thyatire", "Sardes", "Philadelphie", "Laodicée"];
SCENES.port = (ctx) => {
  const t = ctx.t, l = FX(ctx, "port");
  const bx = mix(900, 520, entre(l, 0, 2.6)), xm = mix(-60, 300, clamp(l / 4.5));
  return `${ciel("po", [[0, "#7aaad8"], [0.6, "#d8e8f0"], [1, "#fff2d8"]])}
    <path d="M-160 520q120 -40 220 -10q60 -60 120 -10v20H-160z" fill="#8a9aa8" opacity=".6"/>
    ${mer("po-m", 520, t, "#4a8ab8", "#2a6a98", "#f0f8ff")}
    ${bateau(bx, 640, 1.0, t, "#f6e8cc", "#6b4426", 3)}
    <path d="M-160 720h1040v360H-160z" fill="#cdb58c"/>${planches(-160, 720, 1040, 60, "#8a6a48", "#6a4e34", 80)}
    ${dallage(780, 1080, "#d8c49c", "#bca680")}
    ${[[620, 860], [680, 900]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-40 0v-70h80v70z" fill="#a8784a"/><path d="M-40 -35h80M0 -70v70" stroke="#7a5030" stroke-width="5"/></g>`).join("")}
    ${place({ qui: "tychique", objet: "rouleau", pas: l < 4.5 ? t * 3.2 : undefined, brasAvant: 70, bouche: "grave", yeux: yeuxDe(ctx, 2) }, xm, 1000, 0.86, 1)}`;
};
HUD.port = (ctx) => {
  const l = FX(ctx, "port");
  const a = entre(l, 1.8, 0.5);
  if (a <= 0) return `${vignette("po", 0.3)}${etiquette(250, 560, "de Patmos", entre(l, 0.5, 0.4), { couleur: "#5a3a00", fond: OR_C })}`;
  const hl = entre(l, 4.3, 0.4);
  return `${vignette("po", 0.3)}
    <g opacity="${a.toFixed(3)}" transform="translate(360 ${(470 + (1 - a) * 16).toFixed(1)})">
      <rect x="-190" y="-170" width="380" height="350" rx="12" fill="#f6ead0" stroke="#c9a46a" stroke-width="4"/>
      <rect x="-206" y="-186" width="412" height="26" rx="13" fill="#d8bc8c"/><rect x="-206" y="168" width="412" height="26" rx="13" fill="#d8bc8c"/>
      <text x="0" y="-118" text-anchor="middle" ${SANS} font-weight="700" font-size="17" letter-spacing="3" fill="#8a6a3a">AUX SEPT ÉGLISES</text>
      ${EGLISES.map((e, i) => `<text x="0" y="${-76 + i * 38}" text-anchor="middle" ${SERIF} font-size="${i === 0 ? 30 + 4 * hl : 27}" fill="${i === 0 ? teinte("#5a4a3a", "#a0281e", hl) : "#5a4a3a"}" opacity="${i === 0 ? 1 : 1 - 0.55 * hl}">${e}</text>`).join("")}
      ${hl > 0 ? `<rect x="-90" y="-104" width="180" height="40" rx="20" fill="none" stroke="#a0281e" stroke-width="3" opacity="${hl}"/>` : ""}
    </g>`;
};

// ---------------------------------------------------------------- 5. Titre
SCENES.titre = (ctx) => {
  const t = ctx.t;
  return `<defs><radialGradient id="ti-f" cx=".5" cy=".75" r=".75"><stop offset="0" stop-color="#4a2a14"/><stop offset="1" stop-color="#100604"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#ti-f)"/>
    ${poussiere(t, 30, "#ffd27a", [120, 560, 480, 400], 14, 6)}
    ${chandelier("ti-c", 360, 1000, 0.95, t, 0.45)}`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.3, 0.6), b = entre(ctx.lt, 0.8, 0.6), c = entre(ctx.lt, 1.4, 0.6);
  return `${vignette("ti", 0.5)}
    <text x="360" y="${300 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="70" fill="#fff1d8" opacity="${a}">Ton premier</text>
    <text x="360" y="${400 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="96" fill="${OR_C}" opacity="${b}">amour</text>
    <g opacity="${c}"><path d="M260 444h200" stroke="${OR_C}" stroke-width="2"/>
      <text x="360" y="480" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="4" fill="#f3e2c8">APOCALYPSE 2</text></g>`;
};

// ---------------------------------------------------------------- 6-8. La lecture devant l'assemblée
SCENES.lecture = (ctx) => {
  const t = ctx.t, lo = FX(ctx, "oeuvres"), lm = FX(ctx, "mais"), ls = FX(ctx, "silence");
  const fier = lo > 1.0 && lm < 2.6, abattu = lm > 2.6;
  const f = 0.3 + (lm > 2.6 && lm < 6 ? Math.sin(t * 17) * 0.08 : 0);
  const humeur = (i) => ({ bouche: fier ? "sourire" : abattu ? "triste" : "grave", sourcils: abattu ? "triste" : undefined, regard: abattu ? "bas" : undefined, tete: abattu ? 9 : fier ? -5 : 0, yeux: yeuxDe(ctx, i) });
  return `${salle("le", t, { soir: 0.6 })}
    ${chandelier("le-c", 360, 800, 0.95, t, f)}
    ${eclairage("le-e", [0.96, 0.88, 0.84], 1)}
    ${eclaire("le-e",
      place({ qui: "ancien", objet: "rouleau", brasAvant: 80, bouche: ls < 0 ? boucheDe(ctx, "jesus", "grave") : "grave", yeux: yeuxDe(ctx, 2), regard: "bas", tete: 8 }, 150, 1000, 0.9, 1) +
      banc(560, 1000, 0.85) +
      place({ qui: "voisine", ...humeur(5) }, 660, 840, 0.62, -1) + place({ qui: "vieillard", ...humeur(6) }, 560, 836, 0.62, -1) +
      place({ qui: "frere", assis: true, brasAvant: 30, ...humeur(4) }, 620, 1000, 0.86, -1) +
      place({ qui: "disciple", assis: true, brasAvant: 30, ...humeur(1), bouche: ls > 0 ? boucheDe(ctx, "jeune", "triste") : humeur(1).bouche }, 490, 1000, 0.88, -1))}`;
};
HUD.lecture = (ctx) => {
  const lo = FX(ctx, "oeuvres"), lm = FX(ctx, "mais");
  return `${vignette("le", 0.5)}
    ${["tes œuvres", "ton travail", "ta persévérance"].map((m, i) => etiquette(560, 440 + i * 58, m, entre(lo, [0.5, 1.55, 2.45][i], 0.3) * (1 - entre(lm, 0, 0.4)), { couleur: "#5a3a00", fond: OR_C, taille: 20 })).join("")}
    ${["Souviens-toi", "repens-toi", "pratique tes premières œuvres"].map((m, i) => etiquette(470, 440 + i * 58, m, entre(lm, [4.8, 6.55, 7.45][i], 0.3) * (1 - entre(FX(ctx, "silence"), 0, 0.4)), { taille: 20 })).join("")}`;
};

// ---------------------------------------------------------------- 9. Souviens-toi
SCENES.souvenir = (ctx) => {
  const t = ctx.t, l = FX(ctx, "souvenir");
  const adieu = entre(l, 6.0, 0.6);
  const feu = `${ciel("so1", [[0, "#2a1e3a"], [0.6, "#7a3e3a"], [1, "#d07a4a"]])}
    ${maison(-160, 560, 240, 260, { toitPlat: true, fenetres: 1, mur: "#a87860", ombreMur: "#906450" })}${maison(640, 560, 240, 260, { toitPlat: true, fenetres: 1, mur: "#a87860", ombreMur: "#906450" })}
    ${dallage(760, 1080, "#9a7058", "#7a5640")}
    ${halo("so1-h", 360, 820, 360, "#ffb050", 0.7)}
    <g transform="translate(360 900)">${[[-60, -10, 20], [40, -4, -15], [-10, -20, 5], [70, 0, 30], [-80, 4, -25]].map(([x, y, r]) => `<rect x="${x - 34}" y="${y - 8}" width="68" height="18" rx="8" fill="#e8d4a8" transform="rotate(${r} ${x} ${y})"/>`).join("")}
      ${[0, 1, 2, 3, 4].map((k) => { const h = 90 + Math.sin(t * 8 + k * 2) * 24 + k * 6, x = -60 + k * 30; return `<path d="M${x - 26} 0q26 ${-h} ${52} 0z" fill="${k % 2 ? "#ff9a2a" : "#ffcc4a"}" opacity=".9"/>`; }).join("")}</g>
    ${poussiere(t, 40, "#ffc860", [220, 500, 280, 380], 50, 9)}
    ${[["frere", 140, 1000, 1, 140], ["voisine", 230, 1010, 1, 110], ["ancien", 560, 1000, -1, 120], ["onesime", 650, 1010, -1, 140]].map(([q, x, y, d, b], i) => place({ qui: q, brasAvant: b + Math.sin(t * 4 + i) * 10, brasArriere: b - 20, bouche: "sourire", yeux: yeuxDe(ctx, i + 2), regard: "haut" }, x, y, 0.82, d)).join("")}`;
  const plage = `${ciel("so2", [[0, "#8ab0d0"], [0.6, "#e8d8c0"], [1, "#f6e0b8"]])}
    ${mer("so2-m", 520, t, "#5a9ab8", "#3a7a9a", "#f0f8ff")}${bateau(560, 600, 0.9, t, "#f6e8cc", "#6b4426", 2)}
    <path d="M-160 700q520 -40 1040 0V1080H-160z" fill="#e2cca0"/>
    ${place({ qui: "ancien", brasAvant: 100, brasArriere: 90, bouche: "triste", sourcils: "triste", larmes: true, larmesT: t, yeux: yeuxDe(ctx, 3), tete: 6 }, 300, 1000, 0.88, 1)}
    ${place({ qui: "paul", brasAvant: 100, brasArriere: 90, bouche: "sourire", sourcils: "triste", yeux: yeuxDe(ctx, 4), tete: 4 }, 410, 1000, 0.88, -1)}
    ${place({ qui: "frere", brasAvant: 40, bouche: "triste", sourcils: "triste", larmes: true, larmesT: t + 1, yeux: yeuxDe(ctx, 5) }, 140, 1000, 0.8, 1)}
    ${place({ qui: "vieillard", brasAvant: 30, bouche: "triste", sourcils: "triste", yeux: yeuxDe(ctx, 6), tete: 8 }, 600, 1005, 0.8, -1)}`;
  return `${adieu < 1 ? feu : ""}${adieu > 0 ? `<g opacity="${adieu.toFixed(3)}">${plage}</g>` : ""}${sepia(1 - entre(l, 9.8, 0.8) * 0.6)}`;
};
HUD.souvenir = (ctx) => {
  const l = FX(ctx, "souvenir");
  return `${vignette("sv", 0.45)}
    ${etiquette(360, 380, "Actes 19 · les livres brûlés dans la joie", entre(l, 3.4, 0.4) * (1 - entre(l, 5.9, 0.4)), { couleur: "#5a3a00", fond: OR_C, taille: 19 })}
    ${etiquette(360, 380, "Actes 20 · « tous fondirent en larmes »", entre(l, 6.4, 0.4), { couleur: "#5a3a00", fond: OR_C, taille: 19 })}`;
};

// ---------------------------------------------------------------- 10. Repens-toi : chez la veuve
SCENES.porteVeuve = (ctx) => {
  const t = ctx.t, l = FX(ctx, "repens");
  const xd = mix(-40, 290, clamp(l / 3.0)), frappe = l > 3.3 && l < 4.2, ouvre = entre(l, 4.4, 0.9), sourit = l > 7.8;
  return `${ciel("pv", [[0, "#060a22"], [1, "#22284e"]])}${etoiles(t, 60, 400, 0.9)}${lune("pv-l", 600, 200, 40)}
    ${maison(-160, 560, 200, 300, { toitPlat: true, fenetres: 1, mur: "#3a3c5a", ombreMur: "#30324c" })}
    ${maisonPorte(520, 850, { porte: ouvre, mur: "#4a4664", ombre: "#3a3652", fenetre: "#ffd27a",
      dedans: ouvre > 0 ? `<g opacity="${ouvre.toFixed(3)}" transform="translate(-520 -850)">${place({ qui: "veuve", objet: "lampe", brasAvant: sourit ? 110 : 70, brasArriere: sourit ? 90 : 10, bouche: sourit ? "sourire" : "grave", yeux: yeuxDe(ctx, 2), tete: sourit ? 0 : 6 }, 520, 850, 0.72, -1)}</g>` : "" })}
    ${ouvre > 0 ? `${halo("pv-p", 520, 700, 260, "#ffd890", 0.45 * ouvre)}<path d="M450 850l-140 150h420l-140 -150z" fill="#ffd890" opacity="${(0.22 * ouvre).toFixed(3)}"/>` : ""}
    ${dallage(850, 1080, "#2a2c44", "#20223a")}
    ${eclairage("pv-e", [mix(0.66, 1.0, ouvre), mix(0.7, 0.9, ouvre), mix(1.0, 0.8, ouvre)], 1)}
    ${eclaire("pv-e", place({ qui: "disciple", pas: l < 3.0 ? t * 3 : undefined, brasAvant: frappe ? 110 + Math.sin(t * 22) * 12 : l > 6 && !sourit ? 40 : 20, bouche: boucheDe(ctx, "jeune", sourit ? "sourire" : "grave"), sourcils: sourit ? undefined : "triste", yeux: yeuxDe(ctx, 1), regard: l > 5.3 && !sourit ? "bas" : undefined, tete: l > 5.3 && !sourit ? 10 : 0 }, xd, 1000, 0.9, 1))}`;
};
HUD.porteVeuve = (ctx) => {
  const l = FX(ctx, "repens");
  return `${vignette("pv", 0.5)}${bulle(300, 520, "« Pardonne-moi. »", entre(l, 6.6, 0.3), { queue: -30 })}`;
};

// ---------------------------------------------------------------- 11. Pratique tes premières œuvres
SCENES.rallume = (ctx) => {
  const t = ctx.t, l = FX(ctx, "rallume");
  const f = mix(0.3, 1, entre(l, 0.5, 6.5));
  return `${salle("ra", t, { soir: 0.8 })}
    ${chandelier("ra-c", 610, 800, 0.95, t, f)}
    ${eclairage("ra-e", [mix(0.84, 1.08, f), mix(0.8, 0.94, f), mix(0.9, 0.78, f)], 1)}
    ${eclaire("ra-e",
      place({ qui: "ancien", bouche: "sourire", yeux: yeuxDe(ctx, 3) }, 470, 960, 0.76, -1) +
      table(330, 800, 0.95) +
      banc(170, 1000, 0.85) + banc(500, 1000, 0.85) +
      place({ qui: "veuve", assis: true, brasAvant: 40, bouche: "sourire", yeux: yeuxDe(ctx, 2) }, 130, 1000, 0.84, 1) +
      place({ qui: "frere", assis: true, brasAvant: 40, bouche: "sourire", yeux: yeuxDe(ctx, 4) }, 540, 1000, 0.84, -1) +
      place({ qui: "voisine", assis: true, brasAvant: 40, bouche: "sourire", yeux: yeuxDe(ctx, 5) }, 640, 1000, 0.8, -1) +
      place({ qui: "disciple", objet: l < 7.0 ? "cruche" : undefined, brasAvant: l < 7.0 ? 60 : 100, brasArriere: l < 7.0 ? 10 : 90, bouche: boucheDe(ctx, "jeune", "sourire"), yeux: yeuxDe(ctx, 1), tete: l > 7.0 ? 8 : 4, regard: l > 7.0 ? "bas" : undefined }, 270, 1005, 0.88, -1))}`;
};
HUD.rallume = (ctx) => {
  const l = FX(ctx, "rallume");
  return `${vignette("ra", 0.45)}
    ${etiquette(150, 300, "visiter", entre(l, 5.0, 0.3), { couleur: "#5a3a00", fond: OR_C, taille: 20 })}
    ${etiquette(360, 360, "partager un repas", entre(l, 5.85, 0.3), { couleur: "#5a3a00", fond: OR_C, taille: 20 })}
    ${etiquette(560, 420, "prier ensemble", entre(l, 7.0, 0.3), { couleur: "#5a3a00", fond: OR_C, taille: 20 })}`;
};

// ---------------------------------------------------------------- 12. À retenir
SCENES.retenir = (ctx) => {
  const t = ctx.t;
  return `${salle("rt", t, { soir: 0.5 })}
    ${chandelier("rt-c", 610, 800, 0.95, t, 1)}
    ${["veuve", "disciple", "frere", "voisine"].map((q, i) => place({ qui: q, brasAvant: 20, bouche: "sourire", yeux: yeuxDe(ctx, i + 1) }, 120 + i * 130, 1000 + (i % 2) * 6, 0.84, i < 2 ? 1 : -1)).join("")}`;
};
HUD.retenir = () => vignette("rt", 0.45);

// ---------------------------------------------------------------- 13. Pour nous aujourd'hui
SCENES.aujourdhui = (ctx) => {
  const t = ctx.t, l = LG(ctx, 12);
  const focus = entre(l, 5.9, 0.6), vient = entre(l, 9.0, 1.4);
  const xs = mix(470, 245, vient);
  const sapin = `<g transform="translate(600 800)"><rect x="-12" y="-40" width="24" height="40" fill="#6b4a30"/>
      ${[0, 1, 2].map((k) => `<path d="M${-110 + k * 26} ${-40 - k * 90}L0 ${-170 - k * 90}L${110 - k * 26} ${-40 - k * 90}z" fill="${k % 2 ? "#3a7a4a" : "#2e6a3e"}"/>`).join("")}
      ${[[-60, -60], [40, -80], [-30, -150], [50, -170], [-10, -240], [20, -300]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="9" fill="${["#e0b84e", "#c84a3a", "#f6f0e0"][i % 3]}" opacity="${0.7 + 0.3 * Math.sin(t * 3 + i)}"/>`).join("")}
      <path d="M0 -440l8 22h22l-18 14l7 22l-19 -13l-19 13l7 -22l-18 -14h22z" fill="#f6d77a"/></g>`;
  return `${murEnduit(-160, -100, 1040, 900, "#e8dcc6", "#d6c8ae", 9)}
    <path d="M-160 120q90 50 180 0t180 0t180 0t180 0t180 0t180 0" stroke="#3a7a4a" stroke-width="16" fill="none"/>
    ${[-120, 60, 240, 420, 600, 780].map((x, i) => `<circle cx="${x + 30}" cy="${142}" r="9" fill="${i % 2 ? "#c84a3a" : "#e0b84e"}"/>`).join("")}
    ${dallage(800, 1080, "#b89a78", "#9a7e60")}
    ${sapin}
    ${["soeur", "onesime", "voisine"].map((q, i) => place({ qui: q, objet: "rouleau", brasAvant: 70, bouche: Math.sin(t * 6 + i) > 0 ? "parle" : "sourire", yeux: yeuxDe(ctx, i + 6), regard: "haut" }, 250 + i * 85, 800, 0.58, 1)).join("")}
    ${table(500, 860, 0.7)}
    ${[["soeur", 300, 1, 70], ["voisin", 400, -1, 60]].map(([q, x, d, b], i) => place({ qui: q, objet: i === 0 ? "panier" : "rouleau", pas: vient > 0 && i === 0 ? undefined : t * 3.4 + i, brasAvant: b, bouche: "grave", yeux: yeuxDe(ctx, i + 3) }, i === 0 ? xs : 380 + Math.sin(t * 1.6) * 90, 990, 0.82, i === 0 && vient > 0 ? -1 : d)).join("")}
    ${banc(150, 1000, 0.8)}
    ${place({ qui: "vieillard", assis: true, brasAvant: vient > 0.9 ? 60 : 30, bouche: vient > 0.9 ? "sourire" : "triste", sourcils: vient > 0.9 ? undefined : "triste", yeux: yeuxDe(ctx, 2), regard: vient > 0.9 ? undefined : "bas", tete: vient > 0.9 ? 0 : 10 }, 110, 1000, 0.84, 1)}
    ${focus > 0 && vient < 1 ? `<path d="M-160 -100H880V1080H-160zM110 640a170 260 0 1 0 1 0z" fill="#000" fill-rule="evenodd" opacity="${(0.32 * focus * (1 - vient)).toFixed(3)}"/>` : ""}`;
};
HUD.aujourdhui = (ctx) => {
  const l = LG(ctx, 12);
  const disp = 1 - entre(l, 5.7, 0.4);
  return `${vignette("aj", 0.35)}
    ${etiquette(150, 330, "chorales", entre(l, 2.9, 0.3) * disp, { taille: 20 })}
    ${etiquette(330, 390, "décorations", entre(l, 3.5, 0.3) * disp, { taille: 20 })}
    ${etiquette(500, 450, "repas", entre(l, 4.5, 0.3) * disp, { taille: 20 })}
    ${etiquette(420, 360, "et lui, qui le voit ?", entre(l, 6.2, 0.4) * (1 - entre(l, 9.0, 0.4)), { couleur: "#fff", fond: "#5a3a3a" })}
    ${etiquette(420, 360, "le premier geste", entre(l, 10.6, 0.4), { couleur: "#5a3a00", fond: OR_C })}`;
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
