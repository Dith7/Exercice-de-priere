// Jour 40 — « Il use de patience » (2 Pierre 3.8-15), racontée par une mère qui attend le retour de son fils

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const OR = "#e0b84e", OR_C = "#f6d77a";
const L40 = (ctx, i) => ctx.t - ctx.ligneDebut(i);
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
const bez = (p, u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]); };

// ---------------------------------------------------------------- Décor : la maison de la mère, la route
/** Petite lampe posée sur l'appui de la fenêtre. */
function lampeFenetre(p, x, y, t, s, force) {
  return lampeHuile(p, x, y, t, s, force);
}
/** Maison de la mère vue de dehors. o = { x, y (sol), nuit, lampe, porte (0..1), dedans } */
function maisonMere(p, t, o = {}) {
  const x = 0, y = 0, nuit = o.nuit ?? 1, lampe = o.lampe ?? 1, porte = o.porte || 0, S = o.s || 1;
  const mur = teinte("#e6d3ae", "#3e4266", nuit), ombre = teinte("#cdb68e", "#30344f", nuit);
  const vitre = teinte("#3a2c22", "#ffcf6a", lampe * nuit);
  return `<g transform="translate(${o.x ?? 20} ${o.y ?? 860}) scale(${S})">
    ${lampe > 0 ? halo(p + "-hf", x + 90, y - 165, 240, "#ffc35a", 0.55 * lampe * nuit) : ""}
    <rect x="${x}" y="${y - 290}" width="320" height="290" fill="${mur}"/>
    <rect x="${x + 230}" y="${y - 290}" width="90" height="290" fill="${ombre}" opacity=".6"/>
    <rect x="${x - 10}" y="${y - 304}" width="340" height="18" fill="${ombre}"/>
    ${[0, 1, 2, 3, 4].map((k) => `<rect x="${x + 6 + k * 66}" y="${y - 296}" width="14" height="10" fill="${teinte("#a8885e", "#22263e", nuit)}"/>`).join("")}
    <!-- fenêtre -->
    <rect x="${x + 44}" y="${y - 226}" width="92" height="104" rx="6" fill="${teinte("#5a4430", "#1e1a2a", nuit)}"/>
    <rect x="${x + 52}" y="${y - 218}" width="76" height="88" rx="4" fill="${vitre}"/>
    ${lampe > 0 ? `<rect x="${x + 52}" y="${y - 218}" width="76" height="88" rx="4" fill="url(#${p}-vg)"/><defs><radialGradient id="${p}-vg" cx=".5" cy=".85" r=".8"><stop offset="0" stop-color="#fff2b8" stop-opacity="${lampe}"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient></defs>` : ""}
    <path d="M${x + 90} ${y - 218}v88" stroke="${teinte("#5a4430", "#2a2238", nuit)}" stroke-width="5"/>
    <path d="M${x + 36} ${y - 120}h108" stroke="${ombre}" stroke-width="10" stroke-linecap="round"/>
    ${lampe > 0 ? lampeFenetre(p + "-lf", x + 74, y - 128, t, 0.55, lampe) : ""}
    <!-- porte -->
    <path d="M${x + 170} ${y}V${y - 150}q40 -40 80 0V${y}z" fill="${porte > 0 ? teinte("#2a1a10", "#ffd890", porte * (0.4 + 0.6 * nuit)) : "#2a1a10"}"/>
    ${o.dedans || ""}
    <path d="M${x + 170 + 80 * porte} ${y}V${y - 150 - (1 - porte) * 0}q${(40 - 40 * porte)} ${-40 + 40 * porte * 0.6} ${(80 - 80 * porte)} 0V${y}z" fill="${teinte("#7a5535", "#3a2c3a", nuit)}" stroke="${teinte("#5a3d25", "#262036", nuit)}" stroke-width="4"/>
    <path d="M${x + 162} ${y}V${y - 152}q48 -50 96 0V${y}" fill="none" stroke="${ombre}" stroke-width="8"/>
    <rect x="${x - 10}" y="${y - 6}" width="340" height="10" fill="${ombre}"/>
  </g>`;
}
/** Grande maison de premier plan (portes à la taille des personnages). Porte centrée en x = 360, fenêtre en x ≈ 120. */
const MAISON = { x: -60, y: 880, s: 2 };
function maisonProche(p, t, o = {}) { return maisonMere(p, t, { ...MAISON, ...o }); }
const FENETRE = [MAISON.x + 90 * MAISON.s, MAISON.y - 170 * MAISON.s];
/** Route qui part de la maison et se perd derrière les collines. */
const ROUTE = [[480, 1000], [720, 900], [580, 720], [660, 600]];
function route(nuit) {
  const g = [], d = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24, [x, y] = bez(ROUTE, u), l = mix(120, 10, u);
    g.push(`${(x - l).toFixed(1)} ${y.toFixed(1)}`); d.unshift(`${(x + l).toFixed(1)} ${y.toFixed(1)}`);
  }
  return `<path d="M${g.join("L")}L${d.join("L")}z" fill="${teinte("#d8bf92", "#3c3a54", nuit)}"/>`;
}
/** Paysage : ciel, collines, route. nuit : 0 = jour, 1 = nuit ; matin pour l'aube. */
function paysage(p, t, nuit, o = {}) {
  const aube = o.aube || 0;
  const ciel0 = nuit > 0.5 ? [[0, "#060a1e"], [0.6, "#18224c"], [1, "#3a3a62"]]
    : aube ? [[0, "#5a6a9a"], [0.5, "#e8a07a"], [1, "#ffe6b8"]] : [[0, "#7ab0dc"], [0.6, "#cfe4ee"], [1, "#f4e6c8"]];
  return `${ciel(p, ciel0)}
    ${nuit > 0.5 ? etoiles(t, 80, 520, 1) + lune(p + "-l", o.luneX ?? 560, o.luneY ?? 160, 30) : ""}
    ${aube ? astre(p + "-s", 600, 560 - aube * 60, 52, "#fff4d0", "#ffc87a", 0.75) : ""}
    ${collines(560, 26, teinte("#a9b07a", "#1a2038", nuit), 4)}
    ${collines(610, 18, teinte("#8c9a62", "#151a30", nuit), 7)}
    ${collines(700, 14, teinte("#b9a56e", "#232742", nuit), 2)}
    ${route(nuit)}
    <rect x="-160" y="860" width="1040" height="220" fill="${teinte("#c9b080", "#262840", nuit)}"/>`;
}
/** Position sur la route : u = 0 près de la maison, 1 à l'horizon. Renvoie [x, y, échelle]. */
const surRoute = (u) => { const [x, y] = bez(ROUTE, u); return [x, y, mix(0.82, 0.16, Math.pow(u, 0.8))]; };

// ---------------------------------------------------------------- 1. Le village, la nuit
SCENES.nuit = (ctx) => {
  const t = ctx.t;
  return `${ciel("nu", [[0, "#060a1e"], [0.55, "#16204a"], [0.85, "#3a3a5e"], [1, "#4a4262"]])}
    ${etoiles(t, 90, 560, 1)}${lune("nu-l", 600, 170, 30)}
    ${collines(560, 22, "#141a34", 3)}
    ${[[-150, 600, 160, 200], [30, 560, 140, 240], [190, 620, 120, 170], [660, 580, 150, 220]].map(([x, y, w, h]) => maison(x, y, w, h, { toitPlat: true, fenetres: 2, mur: "#33385a", ombreMur: "#2a2e4a" })).join("")}
    ${maisonMere("nu-m", t, { x: 330, y: 860, nuit: 1, lampe: 1 })}
    ${dallage(860, 1080, "#2a2c44", "#20223a")}
    ${cypres(250, 870, 190, "#10162a", "#1a2236", t, 2)}${cypres(690, 880, 150, "#10162a", "#1a2236", t, 5)}`;
};
HUD.nuit = () => vignette("nu", 0.55);

// ---------------------------------------------------------------- 2. À la fenêtre
function interieur(p, t, o = {}) {
  const matin = o.matin || 0, lampe = o.lampe ?? 1;
  const dehors = matin > 0 ? [[0, "#7a8ac0"], [0.6, "#f2b88a"], [1, "#ffe8c0"]] : [[0, "#0a1030"], [1, "#2a3060"]];
  return `${murEnduit(-160, -100, 1040, 920, teinte("#5a4a52", "#c9ad84", matin), teinte("#4a3e46", "#ad916a", matin), 41)}
    <path d="M-160 -100H880v70H-160z" fill="${teinte("#2e2226", "#6a4a30", matin)}"/>
    <!-- grande fenêtre sur la route -->
    <g transform="translate(0 130)">
    <defs><linearGradient id="${p}-ci" x1="0" y1="0" x2="0" y2="1">${dehors.map(([o2, c]) => `<stop offset="${o2}" stop-color="${c}"/>`).join("")}</linearGradient><clipPath id="${p}-cf"><rect x="370" y="200" width="290" height="330"/></clipPath></defs>
    <g clip-path="url(#${p}-cf)">
      <rect x="370" y="200" width="290" height="330" fill="url(#${p}-ci)"/>
      ${matin > 0 ? astre(p + "-so", 600, 430, 30, "#fff4d0", "#ffc87a", 0.6) : [[400, 230], [470, 260], [560, 220], [630, 280], [520, 300]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2" fill="#fffbe8" opacity="${0.5 + 0.5 * Math.sin(t * 2 + i)}"/>`).join("")}
      ${o.lune ? lune(p + "-lu", o.lune[0], o.lune[1], 20) : ""}
      <path d="M370 470Q450 430 520 450T660 440V530H370z" fill="${teinte("#1a2038", "#a89a6a", matin)}"/>
      <path d="M500 530Q530 500 520 480Q512 462 560 450" stroke="${teinte("#3c3a54", "#d8bf92", matin)}" stroke-width="14" fill="none" stroke-linecap="round"/>
      ${o.dansFenetre || ""}
    </g>
    <path d="M515 200v330M370 365h290" stroke="${teinte("#2e2226", "#5a3d25", matin)}" stroke-width="9"/>
    <rect x="360" y="190" width="310" height="350" rx="8" fill="none" stroke="${teinte("#3a2a2c", "#6a4a30", matin)}" stroke-width="16"/>
    <rect x="340" y="534" width="350" height="22" rx="4" fill="${teinte("#5a4038", "#8a6a48", matin)}"/>
    ${lampe > 0 ? lampeHuile(p + "-la", 440, 534, t, 1, lampe) : ""}
    </g>
    <rect x="-40" y="420" width="220" height="14" fill="${teinte("#3a2c2a", "#6b4a30", matin)}"/>
    <path d="M0 420q0 -46 22 -50h16q22 4 22 50z" fill="${teinte("#6a4a3a", "#b5653a", matin)}"/><path d="M80 420q-4 -30 20 -34q24 4 20 34z" fill="${teinte("#5a4a4a", "#a88a6a", matin)}"/><rect x="134" y="394" width="34" height="26" rx="4" fill="${teinte("#4a3a30", "#8a6a48", matin)}"/>
    ${dallage(820, 1080, teinte("#4a3e40", "#a88a62", matin), teinte("#3a3032", "#8a6e4c", matin))}
    <ellipse cx="300" cy="1000" rx="260" ry="34" fill="${teinte("#5a3a34", "#a8603a", matin)}" opacity=".7"/><ellipse cx="300" cy="1000" rx="230" ry="24" fill="none" stroke="${teinte("#7a5a40", "#d9a86a", matin)}" stroke-width="4" stroke-dasharray="14 8" opacity=".6"/>`;
}
SCENES.fenetre = (ctx) => {
  const t = ctx.t, l = L40(ctx, 1);
  const pose = entre(l, 0.2, 1.4);
  return `${interieur("fe", t, { lampe: 1 })}
    ${eclairage("fe-e", LUMIERES.lampe, 1)}
    ${eclaire("fe-e", place({ qui: "mere", brasAvant: mix(64, 20, pose), brasArriere: 10, bouche: boucheDe(ctx, "femme", "grave"), yeux: yeuxDe(ctx, 1), tete: 4 }, 330, 995, 1.0, 1))}`;
};
HUD.fenetre = () => vignette("fe", 0.6);

// ---------------------------------------------------------------- 3. Le départ
SCENES.depart = (ctx) => {
  const t = ctx.t, l = L40(ctx, 2);
  const u = clamp((l - 1.2) / 4.8);
  const [fx, fy, fs] = surRoute(u * 1.02);
  const part = 1 - entre(l, 5.4, 0.7);
  return `${paysage("dp", t, 0)}
    ${nuages(t, [[120, 250, 0.9], [520, 300, 0.7]], "#ffffff", "#e2e8ee")}
    ${maisonProche("dp-m", t, { nuit: 0, lampe: 0 })}
    ${part > 0 ? `<g opacity="${part.toFixed(3)}">${place({ qui: "fils", pas: u > 0 && u < 1 ? t * 3.6 : undefined, objet: "baluchon", brasAvant: 12, bouche: "grave", yeux: yeuxDe(ctx, 3), tete: 0 }, fx, fy, fs, 1)}</g>` : ""}
    ${place({ qui: "mere", brasAvant: l < 1.6 ? 100 : mix(100, 40, entre(l, 1.6, 1.2)), brasArriere: 10, bouche: boucheDe(ctx, "femme", "triste"), sourcils: "triste", yeux: yeuxDe(ctx, 1), tete: 4 }, 330, 990, 0.86, 1)}`;
};
HUD.depart = () => vignette("dp", 0.3);

// ---------------------------------------------------------------- 4. Les voisins se moquent
SCENES.moqueries = (ctx) => {
  const t = ctx.t, l = L40(ctx, 3);
  const rit = (i) => (Math.sin(t * 9 + i) > 0 ? "parle" : "sourire");
  return `${paysage("mq", t, 0.75, { luneX: 620, luneY: 220 })}
    ${maisonProche("mq-m", t, { nuit: 0.75, lampe: entre(l, 0.0, 0.8) })}
    ${eclairage("mq-e", LUMIERES.soir, 1)}
    ${eclaire("mq-e", place({ qui: "mere", brasAvant: 20, brasArriere: 10, bouche: boucheDe(ctx, "femme", "grave"), sourcils: l < 5.2 ? "triste" : undefined, yeux: yeuxDe(ctx, 1), tete: 6 }, 330, 990, 0.86, 1) +
      place({ qui: "voisin", brasAvant: l > 1.2 && l < 3.0 ? 110 : 40, bouche: l > 1.2 && l < 5 ? rit(1) : "sourire", yeux: yeuxDe(ctx, 3), tete: -6 }, 520, 1000, 0.86, -1) +
      place({ qui: "voisine", brasAvant: l > 3.0 && l < 5 ? 120 : 20, bouche: l > 3 && l < 5 ? rit(2) : "sourire", yeux: yeuxDe(ctx, 4), tete: -4 }, 640, 1010, 0.86, -1))}
    ${bulle(470, 560, "Encore ta lampe ?", 0.95, entre(l, 1.3, 0.3) * (1 - entre(l, 5.3, 0.4)), { queue: 10 })}
    ${bulle(560, 470, "Il ne reviendra jamais !", 0.95, entre(l, 3.05, 0.3) * (1 - entre(l, 5.3, 0.4)), { fond: "#a3243a", couleur: "#fff", trait: "#7a1a2a", queue: 10 })}`;
};
HUD.moqueries = () => vignette("mq", 0.45);

// ---------------------------------------------------------------- 5. Les moqueurs : « Où est la promesse ? »
SCENES.place = (ctx) => {
  const t = ctx.t, l = L40(ctx, 4);
  return `${ciel("pl", [[0, "#8ab8e0"], [0.6, "#d6e8ee"], [1, "#f4e4c0"]])}
    ${collines(440, 20, "#c7b48a", 3)}
    <g transform="translate(360 430)"><rect x="-260" y="0" width="520" height="24" fill="#e8dcc4"/>${[-220, -132, -44, 44, 132, 220].map((x) => colonne(x, 0, 190, 26)).join("")}<path d="M-280 -190L0 -260L280 -190z" fill="#e8dcc4"/><path d="M-240 -196L0 -250L240 -196z" fill="#d6c6a4"/></g>
    ${dallage(820, 1080, "#d8c4a0", "#b8a27e")}
    ${place({ qui: "frere", brasAvant: 16, bouche: "triste", sourcils: "triste", yeux: yeuxDe(ctx, 1), tete: 6 }, 130, 990, 0.86, 1)}
    ${place({ qui: "soeur", brasAvant: 24, bouche: "triste", sourcils: "triste", yeux: yeuxDe(ctx, 2), tete: 4 }, 250, 1000, 0.84, 1)}
    ${place({ qui: "marchand", brasAvant: l > 2.2 && l < 7 ? 120 + Math.sin(t * 5) * 8 : 40, bouche: l > 2.2 && l < 9 ? (Math.sin(t * 10) > 0 ? "parle" : "sourire") : "sourire", yeux: yeuxDe(ctx, 3), tete: -6 }, 490, 990, 0.88, -1)}
    ${place({ qui: "voisin", brasAvant: l > 7 ? 130 : 30, brasArriere: l > 7 ? 120 : 10, bouche: l > 7 ? "parle" : "sourire", yeux: yeuxDe(ctx, 4), tete: -4 }, 620, 1000, 0.86, -1)}
    ${bulle(430, 520, "Où est la promesse de son avènement ?", 0.86, entre(l, 4.5, 0.35) * (1 - entre(l, 8.9, 0.4)), { queue: 30 })}
    ${bulle(560, 610, "Tout continue comme avant !", 0.9, entre(l, 6.95, 0.3), { fond: "#a3243a", couleur: "#fff", trait: "#7a1a2a", queue: 20 })}`;
};
HUD.place = () => vignette("pl", 0.3);

// ---------------------------------------------------------------- 6. Titre
SCENES.titre = (ctx) => {
  const t = ctx.t;
  return `<defs><radialGradient id="ti-f" cx=".5" cy=".7" r=".75"><stop offset="0" stop-color="#2a2a4e"/><stop offset="1" stop-color="#060818"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#ti-f)"/>
    ${etoiles(t, 60, 1000, 0.7)}
    <g transform="translate(360 800)"><rect x="-120" y="-150" width="240" height="190" rx="8" fill="#ffcf6a" opacity=".9"/><path d="M0 -150v190M-120 -55h240" stroke="#2a2238" stroke-width="10"/><rect x="-130" y="-160" width="260" height="210" rx="10" fill="none" stroke="#2a2238" stroke-width="14"/><rect x="-150" y="44" width="300" height="20" rx="4" fill="#3a2c3a"/></g>
    ${lampeHuile("ti-l", 330, 844, t, 1.3, 1.2)}`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.35, 0.7), b = entre(ctx.lt, 0.9, 0.7), c = entre(ctx.lt, 1.6, 0.7);
  return `${vignette("ti", 0.5)}
    <text x="360" y="${360 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="100" fill="${OR_C}" opacity="${a}">Il use</text>
    <text x="360" y="${452 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="64" fill="#fff1d8" opacity="${b}">de patience</text>
    <g opacity="${c}"><path d="M260 492h200" stroke="${OR_C}" stroke-width="2"/>
      <text x="360" y="528" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="4" fill="#f3e2c8">2 PIERRE 3</text></g>`;
};

// ---------------------------------------------------------------- 7-8. La lettre lue à l'assemblée
function banc(x, y, s) {
  return `<g transform="translate(${x} ${y - 96 * s}) scale(${s})"><rect x="-80" y="0" width="160" height="16" rx="4" fill="#7a5535"/><rect x="-70" y="16" width="14" height="80" fill="#5a3d25"/><rect x="56" y="16" width="14" height="80" fill="#5a3d25"/></g>`;
}
SCENES.assemblee = (ctx) => {
  const t = ctx.t, l = L40(ctx, 6), l7 = L40(ctx, 7);
  const touche = l7 > 0;
  const fond = [["voisine", 150, 790], ["vieillard", 260, 800], ["soeur", 600, 795], ["aieule", 700, 780]];
  return `${murEnduit(-160, -100, 1040, 900, "#b49a72", "#9a805c", 61)}
    <path d="M-160 -100H880v70H-160z" fill="#5a3d25"/>${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${-140 + k * 190}" y="-30" width="26" height="22" fill="#3a2614"/>`).join("")}
    <rect x="470" y="200" width="150" height="180" rx="6" fill="#141c3a"/><path d="M545 200v180M470 290h150" stroke="#5a3d25" stroke-width="8"/>
    ${dallage(800, 1080, "#9a8058", "#7d6644")}
    ${lampeHuile("as-l1", 40, 520, t, 0.9, 1)}${lampeHuile("as-l2", 640, 470, t, 0.9, 1)}
    <rect x="10" y="520" width="80" height="12" fill="#6b4a30"/><rect x="610" y="470" width="80" height="12" fill="#6b4a30"/>
    ${halo("as-c", 380, 640, 360, "#ffc35a", 0.3)}
    ${eclairage("as-e", [1.06, 0.88, 0.7], 1)}
    ${eclaire("as-e", fond.map(([q, x, y], i) => place({ qui: q, tete: i % 2 ? 4 : -4, bouche: touche && i % 2 ? "sourire" : "grave", yeux: yeuxDe(ctx, i + 3) }, x, y, 0.62, x < 380 ? 1 : -1)).join("") +
      place({ qui: "ancien", objet: "rouleau", brasAvant: 80, bouche: boucheDe(ctx, "paul", "grave"), yeux: yeuxDe(ctx, 2) }, 410, 900, 0.84, 1) +
      banc(560, 1010, 0.9) + place({ qui: "frere", assis: true, brasAvant: 30, bouche: touche ? "sourire" : "grave", yeux: yeuxDe(ctx, 7) }, 560, 1010, 0.9, -1) +
      banc(150, 1020, 0.95) + place({ qui: "mere", assis: true, brasAvant: touche ? 44 : 30, bouche: touche ? boucheDe(ctx, "femme", "grave") : "grave", sourcils: touche ? "triste" : undefined, yeux: yeuxDe(ctx, 1), tete: touche ? 6 : -2, larmes: touche && l7 > 3.5, larmesT: l7 }, 150, 1020, 0.95, 1))}`;
};
HUD.assemblee = (ctx) => {
  const l7 = L40(ctx, 7);
  return `${vignette("as", 0.55)}${etiquette(300, 610, "« ne voulant pas qu'aucun périsse »", entre(l7, 0.3, 0.5) * (1 - entre(l7, 8.6, 0.4)), { taille: 19, couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 9-12. L'attente : ce que la mère comprend
SCENES.attente = (ctx) => {
  const t = ctx.t;
  const lo = t - ctx.fxDebut("oubli"), lt = t - ctx.fxDebut("temps"), lc = t - ctx.fxDebut("chance"), ls = t - ctx.fxDebut("sens");
  // la lune traverse la fenêtre, soir après soir
  const cycle = lo > 0 && lt < 0 ? ((lo * 0.7) % 1) : 0.45;
  const lu = [mix(380, 650, cycle), 360 - Math.sin(cycle * Math.PI) * 120];
  const chemin = lt > 0 ? entre(lt, 3.0, 1.8) : 0;
  const route = chemin > 0 ? `<path d="M560 450Q512 462 520 480Q530 500 500 530" stroke="${OR_C}" stroke-width="5" fill="none" stroke-dasharray="10 9" stroke-dashoffset="${(-t * 30).toFixed(1)}" opacity="${chemin}" pathLength="1" />` : "";
  return `${interieur("an", t, { lampe: 1, lune: lu, dansFenetre: route })}
    ${eclairage("an-e", LUMIERES.lampe, 1)}
    ${banc(190, 1000, 0.9)}
    ${eclaire("an-e", place({ qui: "mere", assis: true, brasAvant: ls > 0 ? 50 : 30, bouche: boucheDe(ctx, "femme", ls > 0 || lc > 0 ? "sourire" : "grave"), yeux: yeuxDe(ctx, 1), tete: -6 }, 190, 1000, 0.9, 1))}`;
};
HUD.attente = (ctx) => {
  const t = ctx.t;
  const lo = t - ctx.fxDebut("oubli"), lt = t - ctx.fxDebut("temps"), lc = t - ctx.fxDebut("chance"), ls = t - ctx.fxDebut("sens");
  let h = vignette("an", 0.5);
  // compteur de soirs
  const n = lt < 0 ? Math.round(mix(1, 730, Math.pow(clamp((lo - 0.4) / 4.4), 1.6))) : lc < 0 ? 730 : Math.min(735, 730 + Math.floor(Math.max(0, lc - 0.2) / 0.8));
  const aC = entre(lo, 0.3, 0.5) * (1 - entre(ls, 0, 0.5));
  if (aC > 0) h += `<g opacity="${aC.toFixed(3)}" transform="translate(180 330)"><rect x="-150" y="-66" width="300" height="118" rx="20" fill="#0b1614" opacity=".78"/>
      <text x="0" y="-8" text-anchor="middle" ${SERIF} font-size="58" fill="${OR_C}">${n} soirs</text>
      <text x="0" y="30" text-anchor="middle" ${SANS} font-weight="600" font-size="18" fill="#f3e2c8">${lt < 0 ? "la lampe n'a jamais manqué" : lc < 0 ? "et elle attend encore" : "une chance de plus"}</text></g>`;
  // « +1 chance » qui monte à chaque soir de plus
  if (lc > 0 && ls < 0) for (let k = 0; k < 5; k++) { const ph = lc - 0.2 - k * 0.8; if (ph > 0 && ph < 1.2) h += `<text x="${300}" y="${(370 - ph * 60).toFixed(1)}" ${SANS} font-weight="800" font-size="22" fill="${OR_C}" opacity="${(1 - ph / 1.2).toFixed(2)}">+1</text>`; }
  h += etiquette(510, 740, "pas de force", entre(lt, 0.4, 0.4) * (1 - entre(lt, 2.9, 0.4)), { couleur: "#fff", fond: "#5a3a3a" });
  h += etiquette(510, 740, "le temps de revenir", entre(lt, 3.0, 0.4) * (1 - entre(ls, 0, 0.4)), { couleur: "#5a3a00", fond: OR_C, vers: [0, -110] });
  h += etiquette(480, 730, "Dieu ne tarde pas", entre(ls, 0.2, 0.4), { couleur: "#5a3a00", fond: OR_C });
  h += etiquette(480, 790, "il veut que tous reviennent", entre(ls, 2.0, 0.4), { couleur: "#fff", fond: "#03615d" });
  h += etiquette(480, 850, "sa patience = notre chance", entre(ls, 5.5, 0.4), { couleur: "#fff", fond: "#03615d" });
  return h;
};

// ---------------------------------------------------------------- 13-14. Le retour
SCENES.retour = (ctx) => {
  const t = ctx.t, lr = t - ctx.fxDebut("retour"), lp = t - ctx.fxDebut("porte");
  // le fils : apparaît à l'horizon, s'arrête devant la lumière, puis descend jusqu'à la porte
  let u = 1, marche = false, alpha = entre(lr, 1.4, 0.8);
  if (lp < 0) { u = mix(1, 0.55, clamp((lr - 1.4) / 1.6)); marche = lr > 1.4 && lr < 3.0; }
  else { u = mix(0.55, 0.0, clamp(lp / 2.0)); marche = lp < 2.0; }
  const [fx, fy, fs] = surRoute(u);
  const ouvre = entre(lp, 2.3, 0.7);
  const vu = lp < 0 ? entre(lr, 3.6, 0.6) : 1 - entre(lp, 0.5, 0.6);
  const fils = place({ qui: "fils", pas: marche ? t * 3.4 : undefined, objet: "baluchon", brasAvant: lp > 1.9 && ouvre < 0.5 ? 100 + Math.sin(t * 14) * 10 : lp > 2.8 ? 80 : 12, bouche: lp > 3.1 ? boucheDe(ctx, "femme", "sourire") === "parle" ? "parle" : "sourire" : "grave", yeux: yeuxDe(ctx, 3), tete: lp > 2.8 ? 6 : -2, regard: lr > 3.6 && lp < 0 ? "haut" : undefined }, lp < 0 ? fx : fx, fy, fs, -1);
  const mere = ouvre > 0 ? place({ qui: "mere", brasAvant: mix(20, 90, entre(lp, 3.0, 0.6)), brasArriere: mix(10, 80, entre(lp, 3.0, 0.6)), bouche: "sourire", yeux: yeuxDe(ctx, 1), tete: 6 }, mix(360, 320, entre(lp, 2.6, 0.6)), 995, 0.82, 1) : "";
  return `${paysage("rt", t, 1, { luneX: 560, luneY: 160 })}
    ${vu > 0 ? `<path d="M${FENETRE[0]} ${FENETRE[1]}L${fx - 20} ${fy - 200 * fs}L${fx + 20} ${fy}z" fill="#ffd27a" opacity="${(0.22 * vu).toFixed(3)}"/>` : ""}
    ${maisonProche("rt-m", t, { nuit: 1, lampe: 1, porte: ouvre })}
    ${eclairage("rt-e", LUMIERES.nuit, 0.8)}${eclairage("rt-e2", LUMIERES.lampe, 1)}
    ${ouvre > 0 ? `<path d="M280 880l-80 120h320l-40 -120z" fill="#ffd890" opacity="${(0.3 * ouvre).toFixed(3)}"/>` : ""}
    ${ouvre > 0 ? `<g opacity="${ouvre.toFixed(3)}">${eclaire("rt-e2", mere)}</g>` : ""}
    ${alpha > 0 ? `<g opacity="${alpha.toFixed(3)}" filter="url(#rt-e)">${fils}</g>` : ""}`;
};
HUD.retour = (ctx) => {
  const lp = ctx.t - ctx.fxDebut("porte");
  return `${vignette("rt", 0.5)}${etiquette(380, 420, "« J'ai vu la lampe… »", entre(lp, 3.2, 0.4), { couleur: "#5a3a00", fond: OR_C, taille: 24 })}`;
};

// ---------------------------------------------------------------- 15. À retenir
SCENES.retenir = (ctx) => {
  const t = ctx.t;
  return `${interieur("rn", t, { lampe: 1, matin: 0.5 })}
    ${banc(190, 1000, 0.9)}${banc(330, 1000, 0.9)}
    ${place({ qui: "mere", assis: true, brasAvant: 30, bouche: "sourire", yeux: yeuxDe(ctx, 1), tete: -4 }, 170, 1000, 0.9, 1)}
    ${place({ qui: "fils", assis: true, brasAvant: 30, bouche: "sourire", yeux: yeuxDe(ctx, 3), tete: 4 }, 330, 1000, 0.9, -1)}`;
};
HUD.retenir = () => vignette("rn", 0.45);

// ---------------------------------------------------------------- 16-17. L'aube : attendre ensemble
SCENES.aube = (ctx) => {
  const t = ctx.t, l = L40(ctx, 15);
  const jour = clamp(l / 16);
  const le = t - ctx.fxDebut("ensemble");
  return `${paysage("ab", t, 0, { aube: 0.4 + jour * 0.6 })}
    ${rayons(600, 520 - jour * 40, t, "#fff3c4", 14, 0.1)}
    ${maisonProche("ab-m", t, { nuit: 0.15, lampe: 1 })}
    ${eclairage("ab-e", LUMIERES.aube, 1)}
    ${eclaire("ab-e", place({ qui: "mere", brasAvant: le > 4.3 ? 40 : 20, brasArriere: 10, bouche: boucheDe(ctx, "femme", "sourire"), yeux: yeuxDe(ctx, 1), tete: -4, regard: "haut" }, 380, 990, 0.84, 1) +
      place({ qui: "fils", brasAvant: 20, brasArriere: le > 4.3 ? 50 : 10, bouche: "sourire", yeux: yeuxDe(ctx, 3), tete: -4, regard: "haut" }, 500, 995, 0.86, 1))}
    ${oiseaux(t, 3, 300, "#5a4a3a", 30, 0.8)}`;
};
HUD.aube = (ctx) => {
  const le = ctx.t - ctx.fxDebut("ensemble");
  return `${vignette("ab", 0.3)}${etiquette(470, 460, "celui qui a promis de revenir", entre(le, 4.3, 0.5), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 18. Pour nous aujourd'hui
SCENES.aujourdhui = (ctx) => {
  const t = ctx.t, l = L40(ctx, 17);
  const tourne = entre(l, 9.4, 0.6);
  const u = mix(0.62, 0.42, clamp((l - 9.8) / 2.4));
  const [fx, fy, fs] = surRoute(u);
  return `${paysage("aj", t, 1, { luneX: 600, luneY: 170 })}
    ${maisonProche("aj-m", t, { nuit: 1, lampe: 1 })}
    ${eclairage("aj-e", LUMIERES.nuit, 0.8)}
    ${tourne > 0 ? `<path d="M${FENETRE[0]} ${FENETRE[1]}L${fx - 16} ${fy - 200 * fs}L${fx + 16} ${fy}z" fill="#ffd27a" opacity="${(0.22 * tourne).toFixed(3)}"/>` : ""}
    <g filter="url(#aj-e)">${place({ qui: "onesime", pas: l > 9.8 ? t * 3.4 : undefined, brasAvant: 14, bouche: "grave", yeux: yeuxDe(ctx, 3), regard: tourne > 0.5 ? "haut" : "bas", tete: tourne > 0.5 ? -4 : 8 }, fx, fy, fs, tourne > 0.5 ? -1 : 1)}</g>`;
};
HUD.aujourdhui = (ctx) => {
  const l = L40(ctx, 17);
  const [fx, fy, fs] = surRoute(0.62);
  return `${vignette("aj", 0.45)}
    ${etiquette(200, 380, "vous qui attendez", entre(l, 0.3, 0.4) * (1 - entre(l, 5.2, 0.4)), { couleur: "#5a3a00", fond: OR_C, vers: [-60, 120] })}
    ${etiquette(fx, fy - 260 * fs - 50, "un proche loin de Dieu", entre(l, 2.3, 0.4) * (1 - entre(l, 5.2, 0.4)), { couleur: "#fff", fond: "#5a3a3a" })}
    ${etiquette(fx, fy - 260 * fs - 50, "ou vous, sur la route", entre(l, 5.4, 0.4) * (1 - entre(l, 9.2, 0.4)), { couleur: "#fff", fond: "#5a3a3a" })}
    ${etiquette(360, 330, "La lampe est encore allumée", entre(l, 9.4, 0.5), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 19. Écran final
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
