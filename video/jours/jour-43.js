// Jour 43 — « Les prières des saints » (Apocalypse 5.8 ; 8.1-5), racontée par une mère de Smyrne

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

// ---------------------------------------------------------------- Éléments communs
/** Fumée d'encens qui monte de (x, y) sur une hauteur h.
 *  o.plafond : altitude où elle bute ; o.retombe (0..1) : elle redescend ; o.lumieres : petites lueurs (les prières). */
function fumee(x, y, t, h, o = {}) {
  const n = o.n || 40, op = o.op ?? 1, coul = o.couleur || "#e8e0d4";
  let s = "";
  for (let i = 0; i < n; i++) {
    const u = (t * (o.vitesse || 0.16) + i / n) % 1;
    let py = y - u * h, px = x + Math.sin(u * 5 + t * 0.9 + i * 0.4) * 34 * u + Math.sin(i * 2.3) * 10 * u;
    let r = 6 + 30 * u + (i % 3) * 4, a = (1 - u) * 0.3 * Math.min(1, u * 8);
    if (o.plafond !== undefined && py < o.plafond) {
      const trop = o.plafond - py;
      px += (i % 2 ? 1 : -1) * trop * 1.4;
      py = o.plafond + 10 + trop * (o.retombe || 0) * 1.2;
      r *= 1.3; a *= 0.8;
    }
    s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" fill="${coul}" opacity="${(a * op).toFixed(3)}"/>`;
    if (o.lumieres && i % 3 === 0 && (o.plafond === undefined || py > o.plafond)) s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(3 + 2 * Math.sin(t * 5 + i)).toFixed(1)}" fill="#fff2b0" opacity="${(Math.min(1, (1 - u) * 2) * o.lumieres * op).toFixed(3)}"/>`;
  }
  return s;
}
/** Un ange : ailes, robe blanche, lumière. (x, y) = pieds. */
function ange(ctx, x, y, s, sens, o = {}) {
  const b = Math.sin(ctx.t * 2 + (o.graine || 0)) * 4;
  const ail = (d) => `<path d="M0 0C${d * 60} -60 ${d * 150} -40 ${d * 190} 40C${d * 150} 20 ${d * 130} 90 ${d * 90} 120C${d * 80} 80 ${d * 50} 70 0 60z" fill="#fffaf0" stroke="#e6d6a8" stroke-width="4" opacity=".95"/>
      <path d="M${d * 30} 30C${d * 80} 10 ${d * 130} 30 ${d * 160} 50M${d * 30} 50C${d * 80} 40 ${d * 110} 70 ${d * 120} 90" stroke="#e6d6a8" stroke-width="3" fill="none"/>`;
  return `${halo((o.id || "an") + "-h", x, y - 260 * s, 200 * s, "#fff4c8", 0.45)}
    <g transform="translate(${x} ${y - 330 * s + b}) scale(${s})">${ail(-1)}${ail(1)}</g>
    <g transform="translate(0 ${b})">${place({ qui: "pretreBlanc", objet: o.objet, brasAvant: o.brasAvant ?? 30, brasArriere: o.brasArriere ?? 10, bouche: "sourire", yeux: yeuxDe(ctx, 9), regard: o.regard, tete: o.tete || 0 }, x, y, s, sens)}</g>`;
}
/** Le ciel de la vision : lumière, arc-en-ciel autour du trône. */
function cielVision(p, t, o = {}) {
  const sombre = o.sombre || 0;
  return `<defs><radialGradient id="${p}-g" cx=".5" cy=".22" r=".9"><stop offset="0" stop-color="#fffdf0"/><stop offset=".35" stop-color="#f8e6b0"/><stop offset=".8" stop-color="#c89a5a"/><stop offset="1" stop-color="#7a5a3a"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#${p}-g)"/>
    ${rayons(360, 230, t, "#ffffff", 18, 0.18, 1300)}
    <path d="M150 330a210 190 0 0 1 420 0" stroke="#5ab88a" stroke-width="16" fill="none" opacity=".55"/>
    <path d="M168 330a192 172 0 0 1 384 0" stroke="#8ad8a8" stroke-width="8" fill="none" opacity=".4"/>
    ${halo(p + "-t", 360, 260, 220, "#ffffff", 0.9)}
    <path d="M-160 780q520 -50 1040 0v300H-160z" fill="#e8f0f4" opacity=".75"/>
    ${[[-60, 790], [180, 770], [460, 780], [700, 790]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="170" ry="40" fill="#ffffff" opacity=".7"/>`).join("")}
    <rect x="-160" y="-100" width="1040" height="1180" fill="#2a1e14" opacity="${(0.35 * sombre).toFixed(3)}"/>`;
}
/** L'autel d'or. */
function autel(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-90" y="-130" width="180" height="130" fill="#d9a83a"/><rect x="-104" y="-146" width="208" height="22" rx="4" fill="#f2cf6a"/>
    <rect x="-70" y="-110" width="140" height="90" fill="none" stroke="#b8862a" stroke-width="4"/>${[-104, 104].map((cx) => `<path d="M${cx - 10} -146l10 -18l10 18z" fill="#f2cf6a"/>`).join("")}
    <rect x="-100" y="-6" width="200" height="12" fill="#b8862a"/></g>`;
}
/** La chambre de la mère, la nuit. */
function chambre(p, t, o = {}) {
  const hiver = o.hiver || 0;
  return `${murEnduit(-160, 250, 1040, 600, "#5e4c48", "#4e3e3a", 29)}
    <rect x="-160" y="-100" width="1040" height="350" fill="#2e221c"/>${[-120, 60, 240, 420, 600, 780].map((x) => `<rect x="${x}" y="-100" width="40" height="350" fill="#3a2a20"/>`).join("")}
    <rect x="-160" y="236" width="1040" height="24" fill="#4a3424"/>
    <rect x="40" y="400" width="130" height="160" rx="6" fill="${teinte("#141a36", "#1c2238", hiver)}"/><path d="M105 400v160M40 480h130" stroke="#3a2a20" stroke-width="8"/>
    ${hiver ? [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${50 + ((i * 37 + t * 14) % 110)}" cy="${410 + ((i * 53 + t * 30) % 140)}" r="2.5" fill="#fff" opacity=".8"/>`).join("") : ""}
    <!-- la porte -->
    <rect x="560" y="440" width="150" height="380" fill="#1a1210"/>
    ${dallage(820, 1080, "#4a3c38", "#3a2e2a")}
    <!-- la place vide du fils -->
    <g transform="translate(470 900)"><rect x="-40" y="-60" width="80" height="12" rx="3" fill="#6b4a30"/><rect x="-34" y="-48" width="10" height="48" fill="#5a3d25"/><rect x="24" y="-48" width="10" height="48" fill="#5a3d25"/></g>
    <!-- le tabouret de la lampe -->
    <g transform="translate(330 900)"><rect x="-50" y="-40" width="100" height="12" rx="3" fill="#6b4a30"/><rect x="-42" y="-28" width="10" height="28" fill="#5a3d25"/><rect x="32" y="-28" width="10" height="28" fill="#5a3d25"/></g>
    ${lampeHuile(p + "-l", 330, 860, t, 1.1, 1)}`;
}
function porteBattant(ouvre, bouge = 0) {
  return `<path d="M${560 + 150 * ouvre} 440h${150 - 150 * ouvre - 10 * ouvre}v380h${-150 + 160 * ouvre}z" fill="#6b4a30" stroke="#4a3020" stroke-width="4" transform="translate(${bouge.toFixed(1)} 0)"/>
    ${ouvre < 0.5 ? `<circle cx="${680 - 140 * ouvre + bouge}" cy="640" r="7" fill="#c9a46a"/>` : ""}`;
}
/** Salle de l'assemblée à Smyrne (pauvre). */
function salle(p, t) {
  return `${murEnduit(-160, -100, 1040, 900, "#b89a76", "#a0825e", 47)}
    <path d="M-160 -100H880v60H-160z" fill="#4a3424"/>
    <rect x="500" y="220" width="130" height="160" rx="6" fill="#d8e6ee"/><path d="M565 220v160M500 300h130" stroke="#4a3424" stroke-width="8"/>
    ${dallage(800, 1080, "#9a7e5c", "#7e6446")}
    ${lampeHuile(p + "-l1", 80, 520, t, 0.9, 0.7)}<rect x="40" y="520" width="80" height="12" fill="#5a3d25"/>`;
}
function banc(x, y, s) {
  return `<g transform="translate(${x} ${y - 96 * s}) scale(${s})"><rect x="-80" y="0" width="160" height="16" rx="4" fill="#7a5535"/><rect x="-70" y="16" width="14" height="80" fill="#5a3d25"/><rect x="56" y="16" width="14" height="80" fill="#5a3d25"/></g>`;
}

// ---------------------------------------------------------------- 1. Smyrne
SCENES.smyrne = (ctx) => {
  const t = ctx.t;
  return `${ciel("sm", [[0, "#3a3a6a"], [0.5, "#c8786a"], [0.85, "#f0b080"], [1, "#ffd8a8"]])}
    ${astre("sm-s", 180, 470, 44, "#fff0c8", "#ff9a5a", 0.6)}
    ${collines(420, 40, "#7a5a5a", 5)}
    <g transform="translate(520 400)" opacity=".85"><rect x="-90" y="-20" width="180" height="20" fill="#a07a6a"/>${[-70, -35, 0, 35, 70].map((x) => `<rect x="${x - 6}" y="-60" width="12" height="40" fill="#a07a6a"/>`).join("")}<path d="M-100 -60h200l-100 -30z" fill="#a07a6a"/></g>
    ${mer("sm-m", 540, t, "#4a6a90", "#2e4a6a", "#ffd8b0")}
    ${[0, 1].map((i) => bateau(380 + i * 220, 590 + i * 12, 0.55, t, "#e8d4b8", "#4a3424", i + 4)).join("")}
    <rect x="-160" y="650" width="1040" height="430" fill="#c4a07e"/>${dallage(650, 1080, "#c8a684", "#a88a6a")}
    ${[-140, 0, 140].map((x, i) => maison(x, 640 + i * 6, 130, 140, { toitPlat: true, fenetres: 1, mur: "#d0a88a", ombreMur: "#b89072", allume: 0.6 })).join("")}
    ${eclairage("sm-e", LUMIERES.soir, 1)}
    ${eclaire("sm-e", [["mere", 150, 980, 1], ["vieillard", 260, 990, 1], ["villageoise", 520, 985, -1]].map(([q, x, y, d], i) => place({ qui: q, pas: t * 2.4 + i, brasAvant: 14, bouche: "grave", yeux: yeuxDe(ctx, i + 2), tete: 4 }, x + t * 12 * d, y, 0.8, d)).join(""))}`;
};
HUD.smyrne = () => vignette("sm", 0.35);

// ---------------------------------------------------------------- 2-3. La chambre : la prière qui « retombe »
SCENES.chambre = (ctx) => {
  const t = ctx.t, lp = FX(ctx, "priere"), lf = FX(ctx, "plafond");
  const agenouille = lp > 1.2;
  const souvenir = entre(lp, 4.3, 0.5) * (1 - entre(lp, 7.0, 0.6));
  const retombe = entre(lf, 6.3, 1.2);
  const marques = Math.floor(clamp((lf + 0.2) / 0.5) * 10);
  return `${chambre("ch", t)}
    ${lf > -0.5 ? `<g opacity=".8">${Array.from({ length: marques }, (_, i) => `<path d="M${380 + i * 14} 330v34" stroke="#d8c8b0" stroke-width="3"/>${i % 5 === 4 ? `<path d="M${380 + (i - 4) * 14 - 4} 356l${62} -20" stroke="#d8c8b0" stroke-width="3"/>` : ""}`).join("")}</g>` : ""}
    ${fumee(330, 820, t, 700, { plafond: 262, retombe, op: entre(lp, 1.0, 1.0) })}
    ${souvenir > 0 ? `<rect x="560" y="440" width="150" height="380" fill="#3a4a7a" opacity="${souvenir.toFixed(3)}"/><g opacity="${(souvenir * 0.9).toFixed(3)}">${place({ qui: "fils", objet: "baluchon", brasAvant: 20, bouche: "grave", yeux: yeuxDe(ctx, 3) }, 640, 820, 0.66, 1)}</g>` : ""}
    ${porteBattant(0.7 * souvenir)}
    ${eclairage("ch-e", LUMIERES.lampe, 1)}
    ${eclaire("ch-e", (agenouille ? banc(200, 1000, 0.5) : "") + place({ qui: "mere", assis: agenouille, brasAvant: agenouille ? 150 : 50, brasArriere: agenouille ? 140 : 10, bouche: boucheDe(ctx, "femme", "grave"), sourcils: lf > 0 ? "triste" : undefined, yeux: yeuxDe(ctx, 1), regard: agenouille ? (lf > 4 && lf < 6.3 ? "haut" : "bas") : "bas", tete: agenouille ? 10 : 6 }, agenouille ? 200 : 230, 1000, 0.95, 1))}`;
};
HUD.chambre = (ctx) => {
  const lf = FX(ctx, "plafond");
  return `${vignette("ch", 0.55)}
    ${etiquette(450, 420, "10 ans", entre(lf, 0.2, 0.3) * (1 - entre(lf, 3.2, 0.4)), { couleur: "#fff", fond: "#5a3a3a" })}
    ${etiquette(360, 160, "… jusqu'au plafond", entre(lf, 4.5, 0.4), { couleur: "#fff", fond: "#5a3a3a", taille: 20 })}`;
};

// ---------------------------------------------------------------- 4, 8. L'assemblée
SCENES.assemblee = (ctx) => {
  const t = ctx.t, ll = FX(ctx, "larmes");
  const emue = ll > 0;
  return `${salle("as", t)}
    ${eclairage("as-e", [1.02, 0.95, 0.88], 1)}
    ${eclaire("as-e",
      place({ qui: "ancien", objet: "rouleau", brasAvant: 80, bouche: emue ? "sourire" : boucheDe(ctx, "narr", "grave"), yeux: yeuxDe(ctx, 2), regard: "bas", tete: 8 }, 150, 1000, 0.9, 1) +
      place({ qui: "villageoise", bouche: "grave", yeux: yeuxDe(ctx, 5), tete: -2 }, 660, 830, 0.62, -1) + place({ qui: "vieillard", bouche: "grave", yeux: yeuxDe(ctx, 6) }, 560, 826, 0.62, -1) +
      banc(520, 1000, 0.85) +
      place({ qui: "frere", assis: true, brasAvant: 30, bouche: emue ? "sourire" : "grave", yeux: yeuxDe(ctx, 4) }, 600, 1000, 0.84, -1) +
      place({ qui: "mere", assis: true, brasAvant: emue && ll > 4.3 ? 70 : 30, brasArriere: emue && ll > 4.3 ? 60 : 10, bouche: emue ? boucheDe(ctx, "femme", "sourire") : "grave", sourcils: emue && ll < 1.8 ? "triste" : undefined, larmes: emue, larmesT: ll, yeux: yeuxDe(ctx, 1), regard: emue && ll > 1.8 ? "haut" : undefined, tete: emue ? -4 : 2 }, 450, 1000, 0.88, -1))}
    ${emue && ll > 4.3 ? `<g opacity="${entre(ll, 4.3, 0.8)}">${fumee(430, 560, t, 500, { lumieres: 1, op: 0.6 })}</g>` : ""}`;
};
HUD.assemblee = (ctx) => {
  const ll = FX(ctx, "larmes");
  return `${vignette("as", 0.45)}${etiquette(380, 300, "« Dieu les gardait »", entre(ll, 4.4, 0.4), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 5. Titre
SCENES.titre = (ctx) => {
  const t = ctx.t;
  return `<defs><radialGradient id="ti-f" cx=".5" cy=".75" r=".75"><stop offset="0" stop-color="#4a2e1a"/><stop offset="1" stop-color="#100804"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#ti-f)"/>
    ${fumee(360, 840, t, 300, { lumieres: 1, op: 0.8 })}
    ${lampeHuile("ti-l", 360, 880, t, 1.5, 1.2)}`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.3, 0.6), b = entre(ctx.lt, 0.8, 0.6), c = entre(ctx.lt, 1.4, 0.6);
  return `${vignette("ti", 0.5)}
    <text x="360" y="${300 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="76" fill="#fff1d8" opacity="${a}">Les prières</text>
    <text x="360" y="${396 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="84" fill="${OR_C}" opacity="${b}">des saints</text>
    <g opacity="${c}"><path d="M260 440h200" stroke="${OR_C}" stroke-width="2"/>
      <text x="360" y="476" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="4" fill="#f3e2c8">APOCALYPSE 8</text></g>`;
};

// ---------------------------------------------------------------- 6-7. La vision du ciel
SCENES.ciel = (ctx) => {
  const t = ctx.t, lc = FX(ctx, "coupes"), ls = FX(ctx, "silence");
  if (ls < -0.2) {
    const brille = entre(lc, 3.4, 1.0);
    const anciens = [["ancien", 70, 1000, 1], ["vieillard", 190, 985, 1], ["ancien", 530, 985, -1], ["vieillard", 650, 1000, -1]];
    return `${cielVision("ci", t)}
      ${halo("ci-ag", 360, 700, 150, "#ffffff", 0.6)}${brebis(360, 820, 1.0, 1, {})}
      ${anciens.map(([q, x, y, d], i) => place({ qui: q, assis: true, objet: lc > 3.2 ? "coupe" : undefined, brasAvant: lc > 3.2 ? 80 : 40, bouche: "sourire", yeux: yeuxDe(ctx, i + 2), regard: "bas", tete: 16 }, x, y, 0.82, d)).join("")}
      ${brille > 0 ? anciens.map(([q, x, y, d], i) => `${halo("ci-c" + i, x + d * 70, y - 250, 60, "#fff2b0", 0.7 * brille)}${fumee(x + d * 70, y - 260, t + i, 260, { n: 14, lumieres: brille, op: brille, couleur: "#b89060" })}`).join("") : ""}`;
  }
  const monte = entre(ls, 4.2, 1.0), calme = 1 - entre(ls, 0.2, 0.5) * (1 - monte);
  return `${cielVision("cv", t, { sombre: 0.25 * (1 - monte) * entre(ls, 0.2, 0.5) })}
    ${autel(360, 900, 1.1)}
    ${monte > 0 ? `<g opacity="${monte}">${fumee(360, 740, t, 600, { n: 44, lumieres: 1, couleur: "#b89060" })}</g>` : ""}
    ${ange(ctx, 220, 1000, 0.86, 1, { objet: "encensoir", brasAvant: 70, regard: monte > 0 ? "haut" : "bas", id: "cv-a" })}`;
};
HUD.ciel = (ctx) => {
  const lc = FX(ctx, "coupes"), ls = FX(ctx, "silence");
  return `${vignette("ci", 0.25)}
    ${etiquette(360, 420, "l'Agneau", entre(lc, 1.6, 0.4) * (1 - entre(lc, 3.2, 0.4)), { couleur: "#5a3a00", fond: OR_C })}
    ${etiquette(360, 420, "les prières des saints", entre(lc, 6.7, 0.4) * (1 - entre(ls, -0.4, 0.3)), { couleur: "#5a3a00", fond: OR_C })}
    ${etiquette(500, 420, "silence…", entre(ls, 0.6, 0.6) * (1 - entre(ls, 4.0, 0.4)), { couleur: "#fff", fond: "#5a4a3a" })}`;
};

// ---------------------------------------------------------------- 9. Dieu garde nos prières
SCENES.garde = (ctx) => {
  const t = ctx.t, l = LG(ctx, 8);
  const niveau = entre(l, 0.5, 6.0);
  const maisons = [[-120, 900], [40, 880], [200, 905], [360, 885], [520, 900], [680, 890]];
  let lueurs = "";
  maisons.forEach(([x, y], i) => {
    for (let k = 0; k < 3; k++) {
      const u = (t * 0.22 + i * 0.17 + k / 3) % 1;
      const px = mix(x + 40, 360, u * u), py = mix(y - 90, 330, u);
      lueurs += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(4 + 3 * Math.sin(t * 4 + i + k)).toFixed(1)}" fill="#fff2b0" opacity="${(Math.min(1, u * 5) * (1 - u * 0.6)).toFixed(3)}"/>`;
    }
  });
  return `${ciel("ga", [[0, "#060a26"], [0.7, "#1e2650"], [1, "#3a3a6a"]])}${etoiles(t, 70, 600, 1)}
    ${halo("ga-c", 360, 290, 200, "#ffd890", 0.5)}
    <g transform="translate(360 300)"><path d="M-110 0q0 80 110 80t110 -80z" fill="#d9a83a"/><ellipse cx="0" cy="0" rx="110" ry="22" fill="#f2cf6a"/><ellipse cx="0" cy="4" rx="${(96 * (0.2 + 0.8 * niveau)).toFixed(1)}" ry="${(16 * (0.2 + 0.8 * niveau)).toFixed(1)}" fill="#fff2b0" opacity="${(0.4 + 0.6 * niveau).toFixed(3)}"/><path d="M-30 80h60l10 30h-80z" fill="#b8862a"/></g>
    ${collines(820, 20, "#141a34", 3)}
    ${maisons.map(([x, y]) => maison(x, y - 140, 150, 140, { toitPlat: true, fenetres: 1, mur: "#2e3052", ombreMur: "#24263f", allume: 1 })).join("")}
    ${lueurs}
    <rect x="-160" y="900" width="1040" height="180" fill="#181a30"/>`;
};
HUD.garde = (ctx) => {
  const l = LG(ctx, 8);
  return `${vignette("ga", 0.4)}
    ${etiquette(170, 520, "pas une larme", entre(l, 2.5, 0.3), { couleur: "#5a3a00", fond: OR_C, taille: 20 })}
    ${etiquette(550, 580, "pas un soupir", entre(l, 3.4, 0.3), { couleur: "#5a3a00", fond: OR_C, taille: 20 })}`;
};

// ---------------------------------------------------------------- 10. Le ciel fait silence
SCENES.ecoute = (ctx) => {
  const t = ctx.t, l = LG(ctx, 9);
  const tait = entre(l, 2.6, 0.8), monte = entre(l, 3.8, 0.8);
  const anges = [[80, 1000, 1], [235, 950, 1], [485, 950, -1], [640, 1000, -1]];
  const notes = tait < 1 ? Array.from({ length: 10 }, (_, i) => { const u = (t * 0.4 + i / 10) % 1, x = anges[i % 4][0] + (anges[i % 4][2]) * 60 + Math.sin(u * 8 + i) * 20, y = 680 - u * 300; return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="34" fill="#8a6a2a" opacity="${((1 - u) * (1 - tait)).toFixed(3)}">${i % 2 ? "♪" : "♫"}</text>`; }).join("") : "";
  return `${cielVision("ec", t, { sombre: 0.2 * tait * (1 - monte * 0.5) })}
    ${notes}
    ${monte > 0 ? `<g opacity="${monte}">${fumee(360, 820, t, 700, { n: 44, lumieres: 1, couleur: "#b89060" })}</g>` : ""}
    ${anges.map(([x, y, d], i) => {
      const leve = 1 - tait;
      const tr = `<g transform="translate(${x + d * 46} ${y - 300 * 0.7 - 10 + tait * 60}) rotate(${d * mix(-30, 60, tait)}) scale(${d} 1)"><path d="M0 0h70l22 -14v28l-22 -14" fill="#e6bb52" stroke="#b8862a" stroke-width="3"/></g>`;
      return ange(ctx, x, y, 0.7, d, { brasAvant: mix(90, 20, tait), tete: tait > 0.5 ? 10 : -4, regard: monte > 0.5 ? "haut" : undefined, graine: i, id: "ec-a" + i }) + tr;
    }).join("")}`;
};
HUD.ecoute = (ctx) => {
  const l = LG(ctx, 9);
  return `${vignette("ec", 0.3)}${etiquette(360, 420, "tout le ciel écoute", entre(l, 2.8, 0.4), { couleur: "#fff", fond: "#5a4a3a" })}`;
};

// ---------------------------------------------------------------- 11. Dieu répond : le feu sur la terre
SCENES.feu = (ctx) => {
  const t = ctx.t, l = LG(ctx, 10);
  const plein = entre(l, 0.4, 1.6), jet = entre(l, 2.6, 1.1), terre = entre(l, 4.4, 1.2);
  const fx = mix(250, 470, jet), fy = mix(300, 850, jet * jet);
  return `<defs><linearGradient id="fe-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe8"/><stop offset=".4" stop-color="#f2d690"/><stop offset=".5" stop-color="#2a3058"/><stop offset="1" stop-color="#0a0e26"/></linearGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#fe-g)"/>
    ${rayons(360, 120, t, "#ffffff", 14, 0.14, 700)}
    ${autel(420, 420, 0.8)}
    ${[[-80, 470], [140, 455], [400, 470], [640, 460], [860, 470]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="190" ry="44" fill="#fbf4e4" opacity=".9"/>`).join("")}
    ${etoiles(t, 30, 800, 0.4).replace(/cy="(\d+(\.\d+)?)"/g, (m, y) => `cy="${Math.max(560, +y)}"`)}
    ${collines(820, 24, "#141a34", 6)}
    ${[-100, 60, 220, 380, 540].map((x, i) => maison(x, 760 + (i % 2) * 10, 140, 130, { toitPlat: true, fenetres: 1, mur: teinte("#2e3052", "#7a5a50", terre * (i === 2 ? 1 : 0.6)), ombreMur: teinte("#24263f", "#5a4040", terre * 0.6), allume: 0.4 + 0.6 * terre })).join("")}
    <rect x="-160" y="900" width="1040" height="180" fill="#181a30"/>
    ${terre > 0 ? `${halo("fe-t", 360, 840, 420, "#ffc35a", 0.5 * terre)}` : ""}
    ${jet > 0 && jet < 1 ? `<path d="M250 300Q${(fx + 250) / 2} ${fy - 200} ${fx.toFixed(1)} ${fy.toFixed(1)}" stroke="#ffb03a" stroke-width="8" fill="none" opacity=".5"/>${halo("fe-b", fx, fy, 60, "#ffcc4a", 0.9)}<circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="16" fill="#fff2b0"/>` : ""}
    ${ange(ctx, 250, 460, 0.6, 1, { objet: "encensoir", brasAvant: jet > 0 ? mix(60, 150, Math.min(1, jet * 3)) : 70, id: "fe-a" })}
    ${plein > 0 && jet <= 0 ? halo("fe-c", 300, 330, 50, "#ff9a2a", 0.8 * plein) : ""}`;
};
HUD.feu = (ctx) => {
  const l = LG(ctx, 10);
  return `${vignette("fe", 0.3)}${etiquette(360, 540, "« le feu de l'autel… jeté sur la terre »", entre(l, 2.8, 0.4) * (1 - entre(l, 4.6, 0.4)), { couleur: "#5a3a00", fond: OR_C, taille: 19 })}
    ${etiquette(360, 540, "Dieu agit sur la terre", entre(l, 5.0, 0.4), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 12. La porte
SCENES.porte = (ctx) => {
  const t = ctx.t, l = FX(ctx, "porte");
  const frappe = l > 3.6 && l < 4.5, ouvre = entre(l, 4.4, 0.5), debout = l > 4.3;
  return `${chambre("po", t, { hiver: 1 })}
    ${ouvre > 0 ? `<rect x="560" y="440" width="150" height="380" fill="#3a4a7a" opacity="${ouvre}"/>${[0, 1, 2, 3].map((i) => `<circle cx="${570 + ((i * 41 + t * 20) % 130)}" cy="${450 + ((i * 67 + t * 40) % 360)}" r="3" fill="#fff" opacity="${ouvre}"/>`).join("")}` : ""}
    ${ouvre > 0 ? `<g opacity="${ouvre}">${place({ qui: "fils", objet: "baluchon", brasAvant: 20, bouche: "grave", sourcils: "triste", yeux: yeuxDe(ctx, 3), regard: "bas", tete: 8 }, 635, 830, 0.76, -1)}</g>` : ""}
    ${porteBattant(ouvre, frappe ? Math.sin(t * 40) * 2 : 0)}
    ${fumee(330, 820, t, 900, { lumieres: 1 })}
    ${eclairage("po-e", LUMIERES.lampe, 1)}
    ${eclaire("po-e", (!debout ? banc(200, 1000, 0.5) : "") + place({ qui: "mere", assis: !debout, brasAvant: debout ? 100 : 150, brasArriere: debout ? 80 : 140, bouche: debout ? "sourire" : boucheDe(ctx, "femme", "grave"), yeux: yeuxDe(ctx, 1), regard: debout ? undefined : "bas", tete: debout ? -2 : 10 }, debout ? 250 : 200, 1000, 0.95, 1))}`;
};
HUD.porte = (ctx) => {
  const l = FX(ctx, "porte");
  const a = l > 3.6 && l < 4.6 ? 1 : 0;
  return `${vignette("po", 0.5)}${a ? `<text x="560" y="400" ${SANS} font-weight="800" font-size="34" fill="#fff6df" transform="rotate(-8 560 400)">toc… toc…</text>` : ""}`;
};

// ---------------------------------------------------------------- 13. À retenir
SCENES.retenir = (ctx) => {
  const t = ctx.t;
  return `${chambre("rt", t, { hiver: 1 })}
    ${porteBattant(0)}
    ${fumee(330, 820, t, 900, { lumieres: 1 })}
    ${eclairage("rt-e", LUMIERES.lampe, 1)}
    ${eclaire("rt-e", place({ qui: "mere", brasAvant: 100, brasArriere: 90, bouche: "sourire", yeux: yeuxDe(ctx, 1), tete: 4 }, 380, 1000, 0.95, 1) +
      place({ qui: "fils", brasAvant: 100, brasArriere: 90, bouche: "sourire", larmes: true, larmesT: t, yeux: yeuxDe(ctx, 3), tete: 6 }, 490, 1000, 0.95, -1))}`;
};
HUD.retenir = () => vignette("rt", 0.5);

// ---------------------------------------------------------------- 14. Pour nous aujourd'hui
SCENES.aujourdhui = (ctx) => {
  const t = ctx.t, l = LG(ctx, 13);
  const monte = entre(l, 10.6, 1.0);
  return `${ciel("aj", [[0, "#060a26"], [1, "#2a3060"]])}${etoiles(t, 70, 340, 1)}
    <!-- maison en coupe -->
    <path d="M-20 360L360 200L740 360z" fill="#3a2a30"/>
    <rect x="0" y="360" width="720" height="560" fill="#e8d6b8"/><rect x="0" y="360" width="720" height="30" fill="#c8b090"/>
    <path d="M40 470q120 40 240 0t240 0t200 0" stroke="#3a7a4a" stroke-width="12" fill="none"/>${[100, 220, 340, 460, 580, 680].map((x, i) => `<circle cx="${x}" cy="${484 + (i % 2) * 8}" r="8" fill="${i % 2 ? "#c84a3a" : "#e0b84e"}"/>`).join("")}
    <rect x="520" y="560" width="130" height="150" rx="6" fill="#141a36"/><path d="M585 560v150M520 635h130" stroke="#7a5a3a" stroke-width="7"/>
    ${dallage(900, 1080, "#a88a68", "#8a6e50")}
    <g transform="translate(360 840)"><rect x="-230" y="0" width="460" height="20" rx="4" fill="#7a5535"/><rect x="-220" y="20" width="16" height="140" fill="#5a3d25"/><rect x="204" y="20" width="16" height="140" fill="#5a3d25"/>
      ${[-160, -60, 60, 160].map((x) => `<ellipse cx="${x}" cy="-4" rx="30" ry="8" fill="#f2eadb" stroke="#c9b48a" stroke-width="2"/>`).join("")}
      <ellipse cx="0" cy="-10" rx="40" ry="14" fill="#c9883e"/></g>
    <g transform="translate(560 1000)"><rect x="-40" y="-100" width="80" height="12" rx="3" fill="#6b4a30"/><rect x="-40" y="-190" width="12" height="100" fill="#6b4a30"/><rect x="-34" y="-88" width="10" height="88" fill="#5a3d25"/><rect x="24" y="-88" width="10" height="88" fill="#5a3d25"/></g>
    ${lampeHuile("aj-l", 300, 836, t, 0.9, 1)}
    ${halo("aj-h", 300, 760, 260, "#ffc35a", 0.35)}
    ${monte > 0 ? `<g opacity="${monte}">${fumee(300, 800, t, 560, { lumieres: 1, couleur: "#c8a060" })}</g>` : ""}
    ${place({ qui: "soeur", assis: true, brasAvant: 66, brasArriere: 56, bouche: boucheDe(ctx, "narr", "grave"), yeux: yeuxDe(ctx, 2), regard: monte > 0.5 ? "haut" : "bas", tete: monte > 0.5 ? -6 : 10 }, 170, 1000, 0.9, 1)}`;
};
HUD.aujourdhui = (ctx) => {
  const l = LG(ctx, 13);
  const disp = 1 - entre(l, 6.3, 0.4);
  return `${vignette("aj", 0.4)}
    ${["un enfant", "un conjoint", "un ami", "une guérison"].map((m, i) => etiquette([150, 360, 560, 380][i], [600, 560, 620, 680][i], m, entre(l, [2.6, 3.4, 4.2, 4.95][i], 0.3) * disp, { couleur: "#fff", fond: "#5a3a3a", taille: 20 })).join("")}
    ${etiquette(560, 760, "une place vide", entre(l, 6.6, 0.4) * (1 - entre(l, 9.6, 0.4)), { couleur: "#fff", fond: "#5a3a3a", taille: 20 })}
    ${etiquette(360, 300, "elle monte devant Dieu", entre(l, 10.8, 0.4), { couleur: "#5a3a00", fond: OR_C })}`;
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

// La brebis (l'Agneau), reprise du jour 40.
function brebis(x, y, s, sens, o = {}) {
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
