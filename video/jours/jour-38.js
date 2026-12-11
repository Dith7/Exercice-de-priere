// Jour 38 — « Par la foi » (Hébreux 11 – 12), raconté par un chrétien hébreu

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const OR = "#e0b84e", OR_C = "#f6d77a";

const eclaire = (id, contenu) => `<g filter="url(#${id})">${contenu}</g>`;
const secousse = (t, a) => a <= 0 ? [0, 0] : [Math.sin(t * 71) * a + Math.sin(t * 43) * a * 0.5, Math.cos(t * 67) * a * 0.7];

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
  return `<g transform="translate(${x} ${y}) scale(${(s * f).toFixed(3)} ${(s * f * (1 + Math.sin(t * 17 + g) * 0.07)).toFixed(3)})">
    <path d="M0 0q-11 -12 0 -34q11 22 0 34z" fill="#ffb02e"/><path d="M0 -2q-5 -7 0 -18q5 11 0 18z" fill="#fff2b0"/></g>`;
}
function etiquette(x, y, texte, a, o = {}) {
  if (a <= 0) return "";
  const l = texte.length * (o.taille || 22) * 0.54 + 36;
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x} ${y + (1 - a) * 12})">
    <rect x="${-l / 2}" y="-24" width="${l}" height="44" rx="22" fill="${o.fond || "#fffaf0"}" opacity=".95"/>
    <text x="0" y="6" text-anchor="middle" ${SANS} font-weight="700" font-size="${o.taille || 22}" fill="${o.couleur || "#024542"}">${texte}</text></g>`;
}
/** Pluie : traits obliques qui tombent. */
function pluie(t, force, n = 120) {
  if (force <= 0) return "";
  return Array.from({ length: n }, (_, i) => {
    const x = -160 + hasard(i) * 1100, v = 900 + hasard(i + 5) * 500;
    const y = ((hasard(i + 9) * 1300 + t * v) % 1300) - 150;
    return `<path d="M${(x - y * 0.12).toFixed(1)} ${y.toFixed(1)}l-5 26" stroke="#cfdcec" stroke-width="1.8" opacity="${(force * (0.35 + hasard(i + 2) * 0.4)).toFixed(2)}"/>`;
  }).join("");
}
/** Chameau de profil (tourné vers la droite). */
function chameau(x, y, s, t, marche, charge = "#a3243a", sens = 1) {
  const ph = marche ? t * 4.2 : 0;
  const jambe = (jx, k) => { const a = marche ? Math.sin(ph + k * Math.PI) * 14 : 0;
    return `<path d="M${jx} -150 L${jx + a * 0.4} -80 L${jx + a} 0" stroke="#a8783e" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="${jx + a + 4}" cy="0" rx="12" ry="5" fill="#7a5428"/>`; };
  return `<ellipse cx="${x}" cy="${y + 2}" rx="${110 * s}" ry="${12 * s}" fill="#000" opacity=".2"/>
    <g transform="translate(${x} ${y + (marche ? Math.abs(Math.sin(ph)) * -3 : 0)}) scale(${s * sens} ${s})">
      ${jambe(-60, 1)}${jambe(54, 0)}
      <path d="M-96 -150q-6 -50 40 -64q30 -60 70 -10q20 -40 54 0q20 10 22 40l40 -60q8 -40 40 -36q22 4 24 22l-20 8q-14 -2 -16 8l-38 90q-20 30 -60 30h-120q-40 0 -56 -28z" fill="#c4914e"/>
      <path d="M-90 -140q60 20 160 0" stroke="#a8783e" stroke-width="5" fill="none"/>
      <path d="M134 -244q6 -6 12 0" stroke="#3a2a1e" stroke-width="3" fill="none"/><circle cx="168" cy="-252" r="3" fill="#2a1d15"/>
      ${jambe(-40, 0)}${jambe(74, 1)}
      ${charge ? `<path d="M-60 -214q50 -30 100 0l10 60h-120z" fill="${charge}"/><path d="M-62 -180h124" stroke="${OR}" stroke-width="5"/><rect x="-80" y="-170" width="40" height="50" rx="8" fill="#8a6a44"/><rect x="50" y="-172" width="40" height="52" rx="8" fill="#7a5a3a"/>` : ""}
    </g>`;
}

// ---------------------------------------------------------------- 1. La maison pillée
SCENES.maison = (ctx) => {
  const t = ctx.t;
  return `${murEnduit(-160, -100, 1040, 900, "#a8906a", "#8e7856", 23)}
    <path d="M-160 -100H880v60H-160z" fill="#6b4a30"/>${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${-140 + k * 190}" y="-40" width="26" height="22" fill="#5a3d25"/>`).join("")}
    <!-- Fenêtre : la nuit -->
    <rect x="470" y="180" width="170" height="210" rx="6" fill="#0e1636"/>${[[500, 220], [600, 250], [530, 330], [615, 350], [580, 200]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2" fill="#fffbe8" opacity="${0.5 + 0.5 * Math.sin(t * 2 + i)}"/>`).join("")}
    <path d="M555 180v210M470 285h170" stroke="#5a3d25" stroke-width="9"/><rect x="462" y="172" width="186" height="226" rx="8" fill="none" stroke="#6b4a30" stroke-width="14"/>
    <!-- Étagères vides, traces des objets disparus -->
    <rect x="-60" y="260" width="300" height="12" fill="#6b4a30"/><rect x="-60" y="400" width="300" height="12" fill="#6b4a30"/>
    ${[[-30, 220, 34, 40], [40, 230, 28, 30], [130, 360, 50, 40], [190, 370, 30, 30]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000" opacity=".12"/>`).join("")}
    <path d="M60 222q10 -14 22 0v38h-22z" fill="#c2703d"/>
    ${dallage(800, 1080, "#9a8058", "#7d6644")}
    <!-- Désordre : banc renversé, jarre brisée, coffre ouvert -->
    <g transform="translate(560 900) rotate(-78)"><rect x="-90" y="-14" width="180" height="20" fill="#7a5535"/><rect x="-80" y="6" width="16" height="60" fill="#5a3d25"/><rect x="64" y="6" width="16" height="60" fill="#5a3d25"/></g>
    <path d="M60 930l30 -60l40 20l-20 40z" fill="#c2703d"/><path d="M130 940l20 -30l30 26z" fill="#a65a2c"/><path d="M180 935l16 -14l14 18z" fill="#c2703d"/>
    <g transform="translate(-60 860)"><rect x="0" y="0" width="150" height="80" fill="#6b4a30"/><path d="M0 0l20 -70h150l-20 70z" fill="#7a5535"/><rect x="10" y="10" width="130" height="60" fill="#3a2614"/></g>
    ${lampeHuile("ma-l", 400, 880, t, 0.9, 1)}
    ${eclairage("ma-e", [1.05, 0.86, 0.68], 1)}
    ${eclaire("ma-e", place({ qui: "soeur2", tete: 6, sourcils: "triste", bouche: "triste", yeux: yeuxDe(ctx, 4), regard: "bas" }, 180, 860, 0.78, 1) +
      `<g transform="translate(300 ${985 - 96 * 0.98}) scale(0.98)"><rect x="-46" y="0" width="150" height="16" rx="4" fill="#7a5535"/><rect x="-38" y="16" width="14" height="80" fill="#5a3d25"/><rect x="82" y="16" width="14" height="80" fill="#5a3d25"/></g>` +
      place({ qui: "temoin", assis: true, brasAvant: 36, bouche: boucheDe(ctx, "deb", "triste"), sourcils: "triste", yeux: yeuxDe(ctx, 1), tete: 6 }, 300, 985 + souffle(ctx) * 0.3, 0.98, 1))}`;
};
HUD.maison = () => vignette("ma", 0.6);

// ---------------------------------------------------------------- 2. La lettre arrive : l'assemblée
SCENES.assemblee = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(1);
  const deroule = entre(l, 2.2, 1.6);
  const fond = [["voisine", 110, 780], ["vieillard", 230, 790], ["soeur", 470, 785], ["voisin", 600, 790], ["aieule", 700, 770]];
  return `${murEnduit(-160, -100, 1040, 900, "#b49a72", "#9a805c", 61)}
    <path d="M-160 -100H880v70H-160z" fill="#5a3d25"/>
    <path d="M300 800v-300q60 -60 120 0v300z" fill="#3a2614"/><path d="M310 800v-290q50 -50 100 0v290z" fill="#1a1230"/>
    ${dallage(800, 1080, "#9a8058", "#7d6644")}
    ${lampeHuile("as-l1", 40, 520, t, 0.9, 1)}${lampeHuile("as-l2", 620, 500, t, 0.9, 1)}
    <rect x="10" y="520" width="80" height="12" fill="#6b4a30"/><rect x="590" y="500" width="80" height="12" fill="#6b4a30"/>
    ${halo("as-c", 360, 640, 360, "#ffc35a", 0.3)}
    ${eclairage("as-e", [1.06, 0.88, 0.7], 1)}
    ${eclaire("as-e", fond.map(([q, x, y], i) => place({ qui: q, tete: i % 2 ? 4 : -4, bouche: "grave", yeux: yeuxDe(ctx, i + 3), regard: "bas" }, x, y, 0.62, x < 360 ? 1 : -1)).join("") +
      place({ qui: "ancien", objet: "rouleau", brasAvant: 70 + deroule * 10, bouche: "grave", yeux: yeuxDe(ctx, 2), regard: "bas" }, 360, 900, 0.82, 1) +
      place({ qui: "frere", assis: true, brasAvant: 30, bouche: "grave", yeux: yeuxDe(ctx, 7) }, 560, 1010, 0.9, -1) +
      place({ qui: "temoin", assis: true, brasAvant: 30, bouche: boucheDe(ctx, "deb", "grave"), yeux: yeuxDe(ctx, 1), tete: -4 }, 120, 1020, 0.95, 1))}
    ${deroule > 0 ? `<g transform="translate(424 700)" opacity="${deroule}"><rect x="-4" y="-40" width="${70 * deroule}" height="80" fill="#efe0bb"/><path d="M6 -24h${54 * deroule}M6 -10h${50 * deroule}M6 4h${54 * deroule}M6 18h${40 * deroule}" stroke="#8b6f47" stroke-width="3"/></g>` : ""}`;
};
HUD.assemblee = () => vignette("as", 0.55);

// ---------------------------------------------------------------- 3. Titre
SCENES.titre = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const n = Math.floor(clamp(lt / 4.5) * 160);
  return `${ciel("ti", [[0, "#070b22"], [0.6, "#16204a"], [1, "#2a2a4a"]])}
    ${etoiles(t, n, 900, 1)}
    ${collines(860, 30, "#0e1430", 3)}
    <path d="M330 1080Q360 960 352 860" stroke="#2a3050" stroke-width="40" fill="none"/>`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.35, 0.7), b = entre(ctx.lt, 0.9, 0.7), c = entre(ctx.lt, 1.6, 0.7);
  return `${vignette("ti", 0.5)}
    <text x="360" y="${420 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="88" fill="#fff6df" opacity="${a}">Par</text>
    <text x="360" y="${520 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="96" fill="#f6c75a" opacity="${b}">la foi</text>
    <g opacity="${c}"><path d="M260 560h200" stroke="#f6c75a" stroke-width="2"/>
      <text x="360" y="596" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="4" fill="#f3e2c8">HÉBREUX 11</text></g>`;
};

// ---------------------------------------------------------------- 4. Ce qu'on ne voit pas : le chemin dans la brume
SCENES.brume = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(3);
  const u = entre(l, -0.3, 6.0);
  const pierres = Array.from({ length: 14 }, (_, k) => {
    const v = k / 13, y = mix(1010, 560, Math.pow(v, 0.8)), x = 360 + Math.sin(v * 5) * 120 * (1 - v);
    const visible = clamp((u * 1.2 - v) * 5 + 0.15);
    return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(70 * (1 - v * 0.8)).toFixed(1)}" ry="${(16 * (1 - v * 0.8)).toFixed(1)}" fill="#c9bda4" opacity="${visible.toFixed(2)}"/><ellipse cx="${x.toFixed(1)}" cy="${(y - 3).toFixed(1)}" rx="${(60 * (1 - v * 0.8)).toFixed(1)}" ry="${(10 * (1 - v * 0.8)).toFixed(1)}" fill="#e2d8c2" opacity="${visible.toFixed(2)}"/>`;
  }).join("");
  const v = clamp(u * 1.2 - 0.12), px = 360 + Math.sin(v * 5) * 120 * (1 - v), py = mix(1010, 560, Math.pow(v, 0.8)) + 10;
  return `${ciel("br", [[0, "#b8c4cc"], [0.5, "#dfe3e0"], [1, "#c9ccc0"]])}
    ${halo("br-h", 360, 440, 380, "#fff6d8", 0.75)}
    ${collines(600, 20, "#aab4a8", 2)}
    ${collines(700, 26, "#8f9e88", 5)}
    ${pierres}
    ${brume("br1", 520, t, "#ffffff", 0.55)}${brume("br2", 640, t * 1.3, "#ffffff", 0.45)}
    ${place({ qui: "temoin", brasAvant: 14, brasArriere: 10 + Math.sin(t * 5) * 8, pas: u < 1 ? t * 5 : 0, bouche: "grave", yeux: yeuxDe(ctx, 1), regard: "haut" }, px, py, mix(0.9, 0.35, v), 1)}
    ${brume("br3", 780, t * 0.8, "#ffffff", 0.3)}`;
};
HUD.brume = () => vignette("br", 0.35);

// ---------------------------------------------------------------- 5. Noé
function arche(x, y, s, t) {
  const pl = Array.from({ length: 9 }, (_, k) => `<path d="M${-40 + k * 2} ${-40 - k * 26}H${770 - k * 3}" stroke="#5a3a20" stroke-width="2.5" opacity=".7"/>`).join("");
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-60 -260H800Q790 -60 690 0H30Q-60 -60 -60 -260z" fill="#8a5a32"/>
    <path d="M-60 -260H800Q796 -200 780 -150H-46Q-60 -200 -60 -260z" fill="#9a6a3e"/>
    ${pl}
    ${Array.from({ length: 12 }, (_, k) => `<path d="M${0 + k * 64} -260v${k === 0 || k === 11 ? 200 : 256}" stroke="#6b4426" stroke-width="5" opacity=".6"/>`).join("")}
    <rect x="60" y="-400" width="620" height="140" fill="#7a4e2a"/><path d="M40 -400L370 -470L700 -400z" fill="#6b4426"/>
    ${Array.from({ length: 7 }, (_, k) => `<rect x="${110 + k * 82}" y="-370" width="30" height="40" fill="#2a1a10"/>`).join("")}
    <rect x="440" y="-230" width="80" height="120" fill="#3a2414"/><path d="M440 -110L560 40" stroke="#7a5535" stroke-width="18"/>
    ${[[-40, 0], [740, 0]].map(([sx]) => `<path d="M${sx} 0l20 -420M${sx + 50} 0l-20 -420" stroke="#a88a5a" stroke-width="6"/>${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${sx + 4 + k * 3} ${-60 - k * 64}h${42 - k * 6}" stroke="#a88a5a" stroke-width="5"/>`).join("")}`).join("")}
  </g>`;
}
SCENES.noe = (ctx) => {
  const t = ctx.t, l0 = ctx.fxDebut("pluie"), l = t - l0;
  const nuit = entre(l, 7.6, 1.8), pl = entre(l, 8.0, 1.0);
  const moque = entre(l, 5.9, 0.6) * (1 - entre(l, 8.3, 0.8));
  const fuite = entre(l, 8.3, 1.5);
  const frappe = Math.sin(t * 9) > 0.3 && pl < 0.5;
  return `${ciel("no", [[0, teinte("#6faee0", "#2a3240", nuit)], [0.6, teinte("#cfe6f0", "#4a5060", nuit)], [1, teinte("#f0e2b8", "#5a5a5e", nuit)]])}
    ${astre("no-s", 620, 160, 36, "#fff6d8", "#ffe7a0", 0.55 * (1 - nuit))}
    ${nuages(t, [[60, 140, 0.5, 3, 0.8 - nuit * 0.8], [520, 90, 0.45, 4, 0.7 - nuit * 0.7]], "#ffffff", "#e3ecf2")}
    ${nuit > 0 ? nuages(t * 2, [[-40, 100, 1.4, 8, nuit], [300, 40, 1.6, 6, nuit], [700, 120, 1.3, 7, nuit], [160, 220, 1.2, 9, nuit * 0.9]], "#4a5262", "#363c4a") : ""}
    ${collines(640, 30, teinte("#b7a679", "#5a5a50", nuit), 4)}
    ${collines(720, 16, teinte("#a89160", "#4e4a40", nuit), 9)}
    ${arche(-30, 840, 0.86, t)}
    <rect x="-160" y="830" width="1040" height="250" fill="${teinte("#c7a66e", "#5e5444", nuit)}"/>
    ${[0, 1, 2, 3, 4].map((k) => `<rect x="${360 + k * 30}" y="${905 + (k % 2) * 6}" width="120" height="12" rx="3" fill="#a87a48" transform="rotate(${k * 2 - 4} 420 910)"/>`).join("")}
    ${eclairage("no-e", [mix(1, 0.62, nuit), mix(1, 0.66, nuit), mix(1, 0.78, nuit)], 1)}
    ${eclaire("no-e", [
      place({ qui: "noe", objet: "marteau", brasAvant: frappe ? 120 : 70, brasArriere: 10, bouche: "grave", yeux: yeuxDe(ctx, 1), regard: pl > 0.3 ? "haut" : undefined, tete: pl > 0.3 ? -8 : 0 }, 200, 960, 0.9, 1),
      place({ qui: "sem", objet: "sac", brasAvant: 40, pas: t * 4, bouche: "grave", yeux: yeuxDe(ctx, 2) }, mix(10, 90, (Math.sin(t * 0.6) + 1) / 2), 1000, 0.95, 1),
      moque > 0 ? `<g opacity="${moque}">${place({ qui: "villageois", brasAvant: 80, bouche: Math.sin(t * 8) > 0 ? "parle" : "sourire", yeux: yeuxDe(ctx, 3), tete: -6 }, 600 + fuite * 300, 990, 0.9, -1)}${place({ qui: "voisine", brasAvant: 20, bouche: "sourire", yeux: yeuxDe(ctx, 5), tete: 8 }, 700 + fuite * 300, 970, 0.82, -1)}</g>` : "",
    ].join(""))}
    ${pluie(t, pl)}`;
};
HUD.noe = () => vignette("no", 0.4);

// ---------------------------------------------------------------- 6. Abraham part sans savoir où
SCENES.abraham = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(5);
  const u = l / 9;
  const avance = 90 * u;
  return `${ciel("ab", [[0, "#f3b07a"], [0.45, "#f8d6a2"], [1, "#f4e2b8"]])}
    ${astre("ab-s", 130, 520, 46, "#fff1c4", "#ffc88a", 0.7)}
    <!-- Ur, au loin, avec sa ziggourat -->
    <g opacity=".75"><path d="M-160 600h300v40h-300z" fill="#c89a6a"/><path d="M-110 600h180v-40h-150v-40h120v-40h-90v120z" fill="#b8865a"/><rect x="-70" y="470" width="60" height="16" fill="#a8764a"/></g>
    ${collines(640, 18, "#e2b98a", 3)}
    <!-- L'inconnu, à droite : l'horizon se perd dans la brume -->
    ${collines(700, 24, "#d4a874", 7)}
    <rect x="-160" y="720" width="1040" height="360" fill="#d9b482"/>
    <path d="M-160 900Q200 880 420 820T880 740" stroke="#e8cfa2" stroke-width="70" fill="none"/>
    ${brume("ab1", 690, t, "#fff4dc", 0.6)}
    <defs><linearGradient id="ab-in" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff6e4" stop-opacity="0"/><stop offset="1" stop-color="#fff6e4" stop-opacity=".95"/></linearGradient></defs>
    <rect x="500" y="420" width="380" height="520" fill="url(#ab-in)"/>
    ${chameau(20 + avance, 930, 0.7, t, true, "#a3243a")}
    ${place({ qui: "sem", objet: "baton", brasAvant: 20, pas: t * 4.2, bouche: "grave", yeux: yeuxDe(ctx, 3) }, -110 + avance, 960, 0.82, 1)}
    ${place({ qui: "sara", brasAvant: 18, brasArriere: 10, pas: t * 4.2 + 1, bouche: "sourire", yeux: yeuxDe(ctx, 2) }, 200 + avance, 975, 0.86, 1)}
    ${place({ qui: "abraham", objet: "baton", brasAvant: 26, brasArriere: 8 + Math.sin(t * 4.2) * 8, pas: t * 4.2, bouche: "grave", yeux: yeuxDe(ctx, 1), regard: "haut" }, 330 + avance, 990, 0.94, 1)}
    ${chameau(-280 + avance, 900, 0.6, t, true, "#3a5a8a")}`;
};
HUD.abraham = () => vignette("ab", 0.4);

// ---------------------------------------------------------------- 7. Compte les étoiles
SCENES.etoiles = (ctx) => {
  const t = ctx.t, l = t - ctx.fxDebut("etoiles");
  const n = Math.floor(20 + 360 * entre(l, 0.2, 4.6));
  const part = entre(t, ctx.ligneDebut(7) + 0.4, 6);
  return `${ciel("et", [[0, "#04061a"], [0.5, "#0d1436"], [0.85, "#1e2650"], [1, "#2a2a48"]])}
    <defs><filter id="et-vf" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter></defs>
    <g filter="url(#et-vf)" opacity="${0.5 * entre(l, 1.5, 3)}"><path d="M-160 520Q300 200 880 -60" stroke="#8a90c8" stroke-width="160" fill="none"/></g>
    ${etoiles(t, n, 720, 1)}
    ${Array.from({ length: 14 }, (_, i) => `<circle cx="${(X0 + hasard(i + 400) * LARG).toFixed(1)}" cy="${(-40 + hasard(i + 401) * 600).toFixed(1)}" r="${(2.4 + hasard(i) * 1.6).toFixed(1)}" fill="#fffbe8" opacity="${entre(l, 0.2 + i * 0.25, 0.4)}"/>`).join("")}
    ${collines(800, 24, "#0a0e22", 6)}
    <!-- La tente -->
    <path d="M-120 880L60 700L260 880z" fill="#3a2a2a"/><path d="M60 700L120 880H0z" fill="#1a1010"/>
    ${halo("et-t", 60, 860, 200, "#ffb04a", 0.4)}
    <path d="M-160 880H880V1080H-160z" fill="#141428"/>
    ${eclairage("et-e", [0.62, 0.68, 0.95], 1)}
    ${eclaire("et-e", place({ qui: "sara", brasAvant: 10, bouche: "sourire", yeux: yeuxDe(ctx, 2), regard: "haut", tete: -6 }, 260 + part * 120, 960, 0.82, 1) +
      place({ qui: "abraham", objet: "baton", brasAvant: part > 0 ? 24 : 120, brasArriere: 10, pas: part > 0 && part < 1 ? t * 3 : undefined, bouche: "sourire", yeux: yeuxDe(ctx, 1), regard: "haut", tete: -10 }, 410 + part * 140, 985, 0.92, 1))}`;
};
HUD.etoiles = () => vignette("et", 0.45);

// ---------------------------------------------------------------- 8. Vu de loin
SCENES.loin = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(8);
  const ville = entre(l, 3.8, 2);
  const tours = [[-80, 60], [-40, 110], [0, 150], [40, 120], [80, 70]];
  return `${ciel("lo", [[0, "#3a3a6a"], [0.4, "#c87a6a"], [0.7, "#f6b46a"], [1, "#f8dca0"]])}
    ${halo("lo-h", 560, 560, 420, "#fff2c0", 0.4 + 0.4 * ville)}
    <g transform="translate(560 600)" opacity="${0.35 + 0.65 * ville}">
      ${tours.map(([x, h]) => `<rect x="${x - 16}" y="${-h}" width="32" height="${h}" fill="#fff0c0"/><path d="M${x - 20} ${-h}l20 -26l20 26z" fill="#ffe08a"/>`).join("")}
      <rect x="-110" y="-40" width="220" height="40" fill="#fff4d4"/>
    </g>
    ${rayons(560, 560, t, "#fff3c4", 14, 0.14 * ville)}
    ${collines(640, 20, "#9a6a6a", 5)}
    <path d="M-160 760Q140 640 420 700T880 760V1080H-160z" fill="#5a3a4a"/>
    <path d="M-160 860Q200 780 480 820T880 880V1080H-160z" fill="#3a2434"/>
    ${eclairage("lo-e", [0.72, 0.6, 0.66], 1)}
    ${eclaire("lo-e", place({ qui: "noe", objet: "baton", brasAvant: 18, yeux: yeuxDe(ctx, 3), bouche: "sourire", regard: "haut" }, 40, 760, 0.5, 1) +
      place({ qui: "sara", brasAvant: 60, yeux: yeuxDe(ctx, 2), bouche: "sourire" }, 150, 820, 0.62, 1) +
      place({ qui: "abraham", objet: "baton", brasAvant: 20, brasArriere: 100 * entre(l, 5.6, 0.6), yeux: yeuxDe(ctx, 1), bouche: "sourire", regard: "haut" }, 280, 900, 0.86, 1))}
    ${etiquette(560, 460, "La promesse", ville)}`;
};
HUD.loin = () => vignette("lo", 0.45);

// ---------------------------------------------------------------- 9. La mer ouverte
function murEau(p, cote, t) {
  // cote = -1 : mur gauche ; 1 : mur droit. Point de fuite (360, 430).
  const bx = cote < 0 ? 210 : 510, ex = cote < 0 ? -160 : 880;
  const haut = Array.from({ length: 21 }, (_, k) => { const u = k / 20, x = mix(ex, 360 + cote * 30, u), y = mix(120, 420, u) + Math.sin(t * 2 + k) * 6 * (1 - u);
    return `${x.toFixed(1)} ${y.toFixed(1)}`; });
  return `<defs><linearGradient id="${p}-g" x1="${cote < 0 ? 1 : 0}" y1="0" x2="${cote < 0 ? 0 : 1}" y2="0"><stop offset="0" stop-color="#3aa6c0"/><stop offset=".5" stop-color="#1e6f9a"/><stop offset="1" stop-color="#0e3a66"/></linearGradient></defs>
    <path d="M${ex} 1080L${ex} 120L${haut.join(" L")} L${360 + cote * 30} 430L${bx} 1080z" fill="url(#${p}-g)"/>
    ${Array.from({ length: 10 }, (_, k) => { const y = ((k * 110 - t * 60) % 1000 + 1000) % 1000; const u = (y - 100) / 980;
      return `<path d="M${ex} ${y + 120}Q${mix(ex, bx, 0.5)} ${y + 100} ${mix(360 + cote * 30, bx, clamp((y + 120 - 430) / 650))} ${y + 140}" stroke="#bfeaf4" stroke-width="3" fill="none" opacity="${(0.18 + 0.1 * Math.sin(k)).toFixed(2)}"/>`; }).join("")}
    ${Array.from({ length: 5 }, (_, k) => { const fx = mix(ex, bx, 0.3 + hasard(k + 30 * cote) * 0.5) + Math.sin(t * 0.7 + k) * 40, fy = 400 + hasard(k + 7) * 500;
      return `<g transform="translate(${fx.toFixed(1)} ${fy.toFixed(1)}) scale(${cote})"><path d="M0 0q16 -10 32 0q-16 10 -32 0zM0 0l-10 -8v16z" fill="#0a2a4a" opacity=".55"/></g>`; }).join("")}
    <path d="M${ex} 120L${haut.join(" L")}" stroke="#effaff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M${360 + cote * 30} 430L${bx} 1080" stroke="#d8f4fa" stroke-width="5" opacity=".7"/>`;
}
SCENES.mer = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(9);
  const gens = Array.from({ length: 8 }, (_, k) => {
    const u = ((l + 6 + k * 1.1) / 9) % 1, y = mix(1020, 470, Math.pow(u, 0.7)), s = mix(0.75, 0.08, Math.pow(u, 0.7));
    const x = 360 + (k % 2 ? 1 : -1) * mix(60, 6, u);
    return { u, svg: place({ qui: ["frere", "soeur", "enfant", "vieillard", "voisine", "sem", "aieule", "voisin"][k], brasAvant: 14, pas: t * 5 + k, bouche: "sourire", yeux: "ouverts", sansOmbre: s < 0.2 }, x, y, s, k % 2 ? -1 : 1) };
  }).sort((a, b) => b.u - a.u);
  return `${ciel("me", [[0, "#1e2240"], [0.6, "#4a4a6a"], [1, "#c88a6a"]])}
    ${halo("me-c", 360, 300, 260, "#fff2c0", 0.5)}
    <path d="M330 420q-20 -180 30 -360q50 180 30 360z" fill="#fff4d6" opacity=".45"/>
    <path d="M150 1080L330 430H390L570 1080z" fill="#d8c08a"/>
    ${Array.from({ length: 14 }, (_, k) => { const v = hasard(k + 50), y = mix(460, 1060, v), w = mix(10, 60, v);
      return `<ellipse cx="${(360 + (hasard(k + 51) - 0.5) * mix(40, 380, v)).toFixed(1)}" cy="${y.toFixed(1)}" rx="${w}" ry="${w * 0.22}" fill="#b89e6a" opacity=".7"/>`; }).join("")}
    ${gens.map((g) => g.svg).join("")}
    ${murEau("me-g", -1, t)}${murEau("me-d", 1, t)}
    <path d="M560 1080q40 -120 180 -130q120 0 140 130z" fill="#6a5a4a"/>
    ${place({ qui: "moise", objet: "baton", brasAvant: 150 + Math.sin(t * 1.2) * 4, brasArriere: 30, bouche: "grave", yeux: yeuxDe(ctx, 1), regard: "haut", tete: -6 }, 690, 980, 0.95, -1)}`;
};
HUD.mer = () => vignette("me", 0.45);

// ---------------------------------------------------------------- 10. Jéricho et Rahab
SCENES.jericho = (ctx) => {
  const t = ctx.t, l = t - ctx.fxDebut("murs");
  const chute = (k) => entre(l, 2.3 + hasard(k) * 0.8, 0.9);
  const [sx, sy] = secousse(t, l > 2.2 && l < 4.2 ? 6 : 0);
  const segs = Array.from({ length: 9 }, (_, k) => k);
  const pierre = "#c9a77a", pierreO = "#a8865a";
  const segment = (k) => {
    const x = -160 + k * 120;
    if (k === 6) return "";
    const c = chute(k);
    return `<g transform="translate(${x + 60} ${520 + c * 260}) rotate(${(hasard(k + 3) - 0.5) * 50 * c}) translate(${-x - 60} -520)" opacity="${1 - c * 0.6}">
      <rect x="${x}" y="420" width="120" height="${300}" fill="${k % 2 ? pierre : "#c19e70"}"/>
      ${Array.from({ length: 7 }, (_, r) => `<path d="M${x} ${450 + r * 40}h120" stroke="${pierreO}" stroke-width="2"/>`).join("")}
      ${k % 3 === 1 ? `<rect x="${x + 20}" y="340" width="80" height="90" fill="${pierre}"/><path d="M${x + 14} 340h92" stroke="${pierreO}" stroke-width="8"/>` : ""}
      ${Array.from({ length: 6 }, (_, j) => `<rect x="${x + 4 + j * 20}" y="404" width="12" height="16" fill="${pierre}"/>`).join("")}
    </g>`;
  };
  const poussiereChute = l > 2.3 ? `<defs><filter id="je-pf" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20"/></filter></defs>
    <g filter="url(#je-pf)" opacity="${(0.8 * entre(l, 2.4, 0.6) * (1 - entre(l, 5, 3))).toFixed(2)}">${segs.filter((k) => k !== 6).map((k) => `<ellipse cx="${-100 + k * 120}" cy="${720 - entre(l, 2.4, 3) * 80}" rx="110" ry="80" fill="#d8c4a0"/>`).join("")}</g>` : "";
  const rx = -160 + 6 * 120;
  return `<g transform="translate(${sx} ${sy})">
    ${ciel("jr", [[0, "#7fb0d8"], [0.6, "#d8e4e0"], [1, "#f0dcb0"]])}
    ${collines(560, 20, "#c4ad80", 3)}
    <path d="M-160 720Q360 640 880 720V1080H-160z" fill="#b89a6a"/>
    ${segs.map(segment).join("")}
    <!-- La maison de Rahab, dans la muraille, reste debout -->
    <rect x="${rx}" y="420" width="120" height="300" fill="#c19e70"/>${Array.from({ length: 7 }, (_, r) => `<path d="M${rx} ${450 + r * 40}h120" stroke="${pierreO}" stroke-width="2"/>`).join("")}
    <rect x="${rx + 10}" y="300" width="100" height="120" fill="#d8b888"/><rect x="${rx + 4}" y="292" width="112" height="12" fill="#a8865a"/>
    <rect x="${rx + 36}" y="330" width="48" height="56" rx="4" fill="#2a1a10"/>
    ${l > 5.4 ? place({ qui: "rahab", brasAvant: 40, bouche: "sourire", yeux: yeuxDe(ctx, 2), sansOmbre: true }, rx + 60, 470, 0.32, -1) : ""}
    <path d="M${rx + 78} 384q${4 + Math.sin(t * 2) * 3} 110 ${-2 + Math.sin(t * 2.3) * 4} 290" stroke="#c8102e" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${halo("jr-r", rx + 60, 360, 120, "#fff2c0", 0.4 * entre(l, 5, 1))}
    ${segs.filter((k) => k !== 6).map((k) => { const c = chute(k), x = -160 + k * 120; return c > 0.6 ? `<g opacity="${((c - 0.6) / 0.4).toFixed(2)}">${[0, 1, 2, 3, 4].map((j) => `<rect x="${x + hasard(k * 9 + j) * 100}" y="${700 + hasard(k * 7 + j) * 40}" width="${30 + hasard(j + k) * 30}" height="${18 + hasard(j) * 14}" fill="${j % 2 ? pierre : pierreO}" transform="rotate(${(hasard(j * 3 + k) - 0.5) * 40} ${x + 50} 720)"/>`).join("")}</g>` : ""; }).join("")}
    ${poussiereChute}
    <path d="M-160 900Q360 860 880 900V1080H-160z" fill="#a8885a"/>
    ${[["pretre", -40], ["pretre2", 60], ["pretre", 160]].map(([q, x], i) => place({ qui: q, brasAvant: 80, bouche: "grave", yeux: yeuxDe(ctx, i), pas: l < 2.3 ? t * 3 + i : undefined, tete: -8 }, x + (l < 2.3 ? (l + 1) * 14 : 46), 1000, 0.72, 1) +
      `<path d="M${x + (l < 2.3 ? (l + 1) * 14 : 46) + 28} ${1000 - 300 * 0.72}q40 -10 60 -50l10 6q-14 44 -66 58z" fill="#d9c4a0"/>`).join("")}
  </g>`;
};
HUD.jericho = () => vignette("jr", 0.4);

// ---------------------------------------------------------------- 11. Les autres témoins
function medaillon(x, y, nom, icone, a) {
  if (a <= 0) return "";
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x} ${y + (1 - a) * 20})">
    <circle r="86" fill="#2a1d12"/><circle r="86" fill="none" stroke="${OR}" stroke-width="5"/><circle r="76" fill="none" stroke="${OR}" stroke-width="1.5" opacity=".6"/>
    <g transform="translate(0 -10)">${icone}</g>
    <rect x="-80" y="66" width="160" height="40" rx="20" fill="${OR}"/>
    <text x="0" y="93" text-anchor="middle" ${SERIF} font-size="24" fill="#2a1d12">${nom}</text></g>`;
}
const ICONES = {
  gedeon: `<path d="M-30 40q0 -50 30 -50q30 0 30 50z" fill="#c2703d"/>${flamme(0, -10, 1.4, 0)}`,
  barak: `<path d="M-40 40L40 -40" stroke="#c9cdd2" stroke-width="8" stroke-linecap="round"/><path d="M-28 16l-12 12" stroke="#8a5a2b" stroke-width="12" stroke-linecap="round"/><path d="M-20 -6l14 14" stroke="${OR}" stroke-width="6"/>`,
  samson: `<rect x="-46" y="-40" width="26" height="80" fill="#e8dcc4"/><rect x="20" y="-40" width="26" height="80" fill="#e8dcc4"/><path d="M-50 -46h100" stroke="#e8dcc4" stroke-width="10"/><path d="M-8 -20l16 30l-10 0l10 30" stroke="#2a1d12" stroke-width="4" fill="none"/>`,
  david: `<path d="M-40 -30q40 80 80 0" stroke="#a8875a" stroke-width="4" fill="none"/><circle cx="0" cy="12" r="12" fill="#8a8a8a"/><circle cx="34" cy="-30" r="8" fill="#a8875a"/>`,
  samuel: `<path d="M-30 30q10 -60 50 -70l10 10q-40 20 -44 64z" fill="#e8d8b0"/><path d="M26 -40q8 30 -4 46" stroke="${OR}" stroke-width="4" fill="none"/><ellipse cx="22" cy="12" rx="6" ry="9" fill="${OR}"/>`,
  prophetes: `<rect x="-40" y="-30" width="80" height="60" fill="#efe0bb"/><rect x="-48" y="-36" width="14" height="72" rx="7" fill="#a8874f"/><rect x="34" y="-36" width="14" height="72" rx="7" fill="#a8874f"/><path d="M-26 -14h52M-26 0h46M-26 14h52" stroke="#8b6f47" stroke-width="3"/>`,
};
SCENES.noms = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(11);
  const tS = ctx.fxDebut("souffrir"), ls = t - tS;
  const proc = entre(ls, -0.3, 0.9);
  const lumiere = entre(ls, 6.0, 1.4);
  const noms = [["Gédéon", "gedeon", 2.0], ["Barak", "barak", 3.0], ["Samson", "samson", 3.7], ["David", "david", 4.6], ["Samuel", "samuel", 5.4], ["Prophètes", "prophetes", 6.6]];
  const gal = noms.map(([n, ic, d], i) => medaillon(140 + (i % 3) * 220, 380 + Math.floor(i / 3) * 280, n, ICONES[ic], entre(l, d, 0.6))).join("");
  const gens = ["temoin", "soeur", "vieillard", "frere", "veuve", "sem", "voisine", "ancien", "enfant"];
  const proc2 = gens.map((q, k) => { const x = ((k * 150 + ls * 40) % 1350) - 260;
    return place({ qui: q, brasAvant: 14, pas: t * 4 + k, bouche: lumiere > 0.5 ? "sourire" : "grave", yeux: yeuxDe(ctx, k), regard: lumiere > 0.5 ? "haut" : "bas", tete: lumiere > 0.5 ? -6 : 6 }, x, 900 + (k % 2) * 30, 0.62, 1); }).join("");
  return `<defs><radialGradient id="no-f" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#3e2c1e"/><stop offset="1" stop-color="#120c08"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#no-f)"/>
    ${poussiere(t, 30, "#ffd89a", [0, 200, 720, 760], 4, 8)}
    <g opacity="${1 - proc}">${gal}
      <text x="360" y="${250 + (1 - entre(l, 0.2, 0.8)) * 16}" text-anchor="middle" ${SERIF} font-style="italic" font-size="44" fill="${OR_C}" opacity="${entre(l, 0.2, 0.8)}">Et que dirai-je encore ?</text>
      <path d="M250 274h220" stroke="${OR}" stroke-width="2" opacity="${entre(l, 0.6, 0.8)}"/></g>
    ${proc > 0 ? `<g opacity="${proc}">
      ${ciel("no2", [[0, teinte("#2a2238", "#f6c88a", lumiere)], [0.6, teinte("#4a3240", "#fbe2b0", lumiere)], [1, teinte("#5a3a30", "#fff0c8", lumiere)]])}
      ${halo("no2-s", 360, 720, 500, "#fff2c0", 0.7 * lumiere)}${rayons(360, 760, t, "#fff3c4", 14, 0.2 * lumiere)}
      ${collines(760, 26, teinte("#2a1a24", "#c49a6a", lumiere), 2)}
      <path d="M-160 900Q360 840 880 900V1080H-160z" fill="${teinte("#1e141a", "#a8885a", lumiere)}"/>
      ${eclairage("no2-e", [mix(0.45, 1.04, lumiere), mix(0.4, 0.95, lumiere), mix(0.5, 0.86, lumiere)], 1)}
      ${eclaire("no2-e", proc2)}</g>` : ""}`;
};
HUD.noms = () => vignette("no", 0.5);

// ---------------------------------------------------------------- 12. Le stade : la nuée de témoins
SCENES.stade = (ctx) => {
  const t = ctx.t, tF = ctx.fxDebut("fardeau"), tC = ctx.fxDebut("course"), tFin = ctx.ligneDebut(15) + 2.6;
  const lf = t - tF;
  const foule = entre(lf, 0.4, 3.2);
  const pose = entre(lf, 4.2, 0.6), chaines = entre(lf, 5.5, 0.6);
  const U = tFin - tC, x = clamp((t - tC) / U);
  const scroll = t < tC ? 0 : 2300 * (1 - (1 - x) * (1 - x));
  const vit = t < tC ? 0 : (1 - x) * 2;
  const course = t >= tC && x < 1;
  const rx = 260 + 150 * entre(t, tFin - 2.2, 2.2);
  const ph = t < tC ? 0 : (2300 * 2 / U) * ((t - tC) - (t - tC) * (t - tC) / (2 * U)) / 46;
  const jx = 560 + 2300 - scroll;
  const regarde = entre(t, tC + 4.8, 0.5);
  // Gradins qui défilent
  const gradins = Array.from({ length: 5 }, (_, r) => `<rect x="-160" y="${400 + r * 50}" width="1040" height="50" fill="${["#d8c4a0", "#cdb790", "#c4ad84", "#bba37a", "#b29a70"][r]}"/><path d="M-160 ${400 + r * 50}H880" stroke="#9a845e" stroke-width="3"/>`).join("");
  const spect = [];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 40; k++) {
    const wx = k * 46 + (r % 2) * 23, sx = ((wx - scroll * (0.9 + r * 0.03)) % 1840 + 1840) % 1840 - 200;
    if (sx < -180 || sx > 900) continue;
    const vis = clamp((foule * 1.4 - hasard(k + r * 40) * 0.6));
    if (vis <= 0) continue;
    const c = ["#a3243a", "#3a6a8a", "#c98a3e", "#5a7a4a", "#7b5a8c", "#e2d3b4", "#2f6f7a"][Math.floor(hasard(k * 3 + r) * 7)];
    const pk = ["#a86a43", "#c08458", "#8a5434", "#cf9a72"][Math.floor(hasard(k * 7 + r) * 4)];
    const sautille = Math.abs(Math.sin(t * 6 + k + r)) * 4 * (course ? 1 : 0.3);
    const yy = 432 + r * 50 - sautille;
    spect.push(`<g opacity="${vis.toFixed(2)}"><path d="M${sx - 14} ${yy + 20}q14 -26 28 0z" fill="${c}"/><circle cx="${sx}" cy="${yy - 2}" r="10" fill="${pk}"/>${(course || foule > 0.9) && hasard(k + r) > 0.6 ? `<path d="M${sx - 10} ${yy + 6}l-8 -18M${sx + 10} ${yy + 6}l8 -18" stroke="${pk}" stroke-width="5" stroke-linecap="round"/>` : ""}</g>`);
  }
  const heros = [["noe", 40], ["abraham", 150], ["sara", 240], ["moise", 340], ["rahab", 440], ["vieillard", 540]].map(([q, wx], i) => {
    const sx = wx + 60 - scroll * 1.0;
    if (sx < -200 || sx > 900) return "";
    const a = entre(lf, 0.8 + i * 0.4, 0.6);
    return `<g opacity="${a}">${place({ qui: q, brasAvant: course ? 120 + Math.sin(t * 8 + i) * 20 : 40, brasArriere: course ? 100 : 10, bouche: course ? "o" : "sourire", yeux: yeuxDe(ctx, i), sansOmbre: true }, sx, 690, 0.48, 1)}</g>`;
  }).join("");
  const poteaux = Array.from({ length: 8 }, (_, k) => { const sx = ((k * 330 - scroll) % 2640 + 2640) % 2640 - 300; return `<rect x="${sx}" y="660" width="14" height="60" fill="#e8dcc4"/>`; }).join("");
  return `${ciel("st", [[0, "#6aa4d8"], [0.6, "#cfe4f0"], [1, "#f4e6c4"]])}
    ${halo("st-j", 820, 600, 400, "#fff6d8", 0.3 + 0.4 * regarde)}
    ${collines(380, 30, "#a8b48a", 4)}
    ${gradins}
    ${spect.join("")}
    <rect x="-160" y="650" width="1040" height="20" fill="#9a845e"/>
    ${heros}
    <rect x="-160" y="670" width="1040" height="410" fill="#d9b680"/>
    ${poteaux}
    ${Array.from({ length: 30 }, (_, k) => { const sx = ((k * 97 - scroll * 1.6) % 2900 + 2900) % 2900 - 300; return `<ellipse cx="${sx}" cy="${740 + hasard(k) * 300}" rx="${8 + hasard(k + 1) * 20}" ry="3" fill="#c49e66"/>`; }).join("")}
    <!-- Ligne de départ en pierre -->
    <g transform="translate(${180 - scroll * 1.6} 0)"><rect x="-10" y="820" width="40" height="240" fill="#e8dcc4"/><path d="M0 830v220M20 830v220" stroke="#b8a888"/></g>
    <!-- Jésus à l'arrivée -->
    ${jx < 900 ? `${halo("st-jl", jx, 700, 300, "#fff6d8", 0.6)}${rayons(jx, 720, t, "#fff3c4", 12, 0.15)}<rect x="${jx + 70}" y="560" width="16" height="420" fill="#e8dcc4"/>
      ${place({ qui: "jesus", brasAvant: mix(40, 100, entre(t, tFin - 1.2, 0.8)), brasArriere: mix(10, 70, entre(t, tFin - 1.2, 0.8)), bouche: "sourire", yeux: yeuxDe(ctx, 9) }, jx, 975, 0.95, -1)}` : ""}
    <!-- Le coureur -->
    ${chaines < 1 ? `<g opacity="${1 - chaines}" transform="translate(0 ${chaines * 30})"><path d="M${rx - 30} 968q30 14 60 0" stroke="#6a6a6a" stroke-width="6" fill="none" stroke-dasharray="10 4"/><circle cx="${rx - 70}" cy="975" r="18" fill="#4a4a4a"/></g>` : `<g transform="translate(${-scroll * 1.6} 0)"><path d="M${rx - 40} 990q30 10 60 0" stroke="#6a6a6a" stroke-width="6" fill="none" stroke-dasharray="10 4"/><circle cx="${rx - 80}" cy="988" r="18" fill="#4a4a4a"/></g>`}
    ${pose > 0 ? `<g transform="translate(${-scroll * 1.6} 0)"><path d="M${rx - 110} ${mix(790, 990, pose)}q-14 -60 30 -70q50 0 50 60q0 14 -16 18z" fill="#7a6a4a" transform="rotate(${pose * 70} ${rx - 70} 960)"/></g>` : ""}
    ${pose < 1 ? `<g opacity="${1 - pose}"><path d="M${rx - 96} 800q-34 -110 40 -124q60 4 50 96q-6 34 -46 44z" fill="#7a6a4a"/><path d="M${rx - 78} 720q30 -12 56 6" stroke="#5a4a30" stroke-width="5" fill="none"/><path d="M${rx - 50} 690l24 -10M${rx - 54} 760l40 -40" stroke="#5a4a30" stroke-width="6" fill="none"/></g>` : ""}
    ${place({ qui: "coureur", brasAvant: course ? 40 + Math.sin(ph) * 50 : pose < 1 ? 20 : 30, brasArriere: course ? 40 - Math.sin(ph) * 50 : 10, pas: course ? ph : (t > tFin ? undefined : t < tC && pose > 0 ? undefined : undefined), bouche: boucheDe(ctx, "deb", course ? "o" : pose > 0 ? "sourire" : "grave"), yeux: yeuxDe(ctx, 1), regard: regarde > 0.5 ? undefined : "bas", sourcils: pose < 0.5 ? "triste" : undefined, tete: course ? -4 : 0 }, rx, 985 - (course ? Math.abs(Math.sin(ph)) * 10 * vit : 0), 0.95, 1)}`;
};
HUD.stade = () => vignette("st", 0.35);

// ---------------------------------------------------------------- 13. Pour nous aujourd'hui
SCENES.aujourdhui = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(16);
  const clair = entre(l, 3.6, 1.6);
  const pas = entre(l, 3.9, 2.0);
  return `${ciel("au", [[0, teinte("#9aa6b4", "#f6c88a", clair)], [0.6, teinte("#c8ccc8", "#fbe2b0", clair)], [1, teinte("#bfc2b6", "#fff0c8", clair)]])}
    ${halo("au-h", 360, 470, 360, "#fff6d8", 0.4 + 0.5 * clair)}
    ${clair > 0 ? `<g opacity="${clair}">${rayons(360, 470, t, "#fff3c4", 14, 0.18)}${place({ qui: "jesus", brasAvant: 70, brasArriere: 50, bouche: "sourire", yeux: "ouverts", sansOmbre: true }, 360, 640, 0.3, 1)}</g>` : ""}
    ${collines(640, 20, "#9aa48a", 2)}
    <path d="M300 1080Q340 820 360 650L372 650Q400 820 520 1080z" fill="#d8c8a2"/>
    ${brume("au1", 600, t, "#ffffff", 0.6 * (1 - clair * 0.8))}${brume("au2", 700, t * 1.3, "#ffffff", 0.5 * (1 - clair * 0.8))}
    ${collines(860, 30, "#7a8a68", 7)}
    ${herbes(1060, 30, t, "#5d7a3f", "#e8d8a0", 3)}
    ${place({ qui: "soeur", brasAvant: 20, brasArriere: 10, pas: pas > 0 && pas < 1 ? t * 4 : undefined, bouche: clair > 0.5 ? "sourire" : "grave", yeux: yeuxDe(ctx, 2), regard: "haut", tete: -6 }, mix(200, 300, pas), mix(1000, 960, pas), 1.0, 1)}`;
};
HUD.aujourdhui = () => vignette("au", 0.4);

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
