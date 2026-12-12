// Vidéo spéciale — « Plus que 10 jours » (jour 35 sur 45)

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const OR = "#f2a91e", OR_C = "#ffd27a", VERT = "#03615d", VERT_F = "#024542";

function etiquette(x, y, texte, a, o = {}) {
  if (a <= 0) return "";
  const l = texte.length * (o.taille || 22) * 0.56 + 40;
  return `<g opacity="${a.toFixed(3)}" transform="translate(${x} ${y + (1 - a) * 12})">
    <rect x="${-l / 2}" y="-26" width="${l}" height="48" rx="24" fill="${o.fond || "#fffaf0"}" opacity=".96"/>
    <text x="0" y="7" text-anchor="middle" ${SANS} font-weight="700" font-size="${o.taille || 22}" fill="${o.couleur || VERT_F}">${texte}</text></g>`;
}
/** Frise de 45 perles : n remplies. */
function frise(x0, x1, y, n, t, o = {}) {
  const r = o.r || 6, amp = o.amp ?? 16;
  const w = (u) => y + Math.sin(u * Math.PI * 2) * amp;
  const chemin = "M" + Array.from({ length: 101 }, (_, i) => `${(x0 + (x1 + 40 - x0) * i / 100).toFixed(1)} ${w((x1 + 40 - x0) * i / 100 / (x1 - x0)).toFixed(1)}`).join(" L");
  return `<path d="${chemin}" stroke="${o.fil || "#e2c98a"}" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${Array.from({ length: 45 }, (_, i) => { const x = x0 + (x1 - x0) * i / 44, yy = w(i / 44);
      if (i < n) return `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r}" fill="${o.plein || VERT}"/>`;
      const g = o.brille ? 0.5 + 0.5 * Math.sin(t * 5 - i * 0.6) : 0;
      if (o.vide) return `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r - 1}" fill="#0b1614" stroke="#c9b88a" stroke-width="2" opacity=".8"/>`;
      return `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r - 0.5 + g * 1.5}" fill="#fff6e0" stroke="${OR}" stroke-width="3"/>`; }).join("")}
    <circle cx="${x1 + 44}" cy="${w((x1 + 44 - x0) / (x1 - x0)).toFixed(1)}" r="${r * 3.4}" fill="${OR}" opacity=".25"/>
    <g transform="translate(${x1 + 44} ${w((x1 + 44 - x0) / (x1 - x0)).toFixed(1)}) scale(${r / 6})"><path d="M0 12q-14 -8 -6 -26q4 8 8 8q0 -10 -4 -18q20 12 12 30q-4 8 -10 6z" fill="${OR}"/></g>`;
}

// ---------------------------------------------------------------- 1. Le chemin parcouru, de Matthieu à Jacques
// Trois tableaux neufs pour les Évangiles synoptiques (aucune vidéo n'existait avant le jour 13).
function bethleem(t, ctx) {
  const scint = 0.85 + 0.15 * Math.sin(t * 3);
  const mages = [["ancien", 0], ["vieillard", 1], ["nicodeme", 2]];
  return `${ciel("be", [[0, "#0d1736"], [0.55, "#26386a"], [1, "#4a4a72"]])}
    ${etoiles(t, 90, 640, 1)}
    ${halo("be-h", 470, 210, 300, "#fff3c4", 0.45 * scint)}${rayons(470, 210, t * 0.3, "#fff3c4", 10, 0.1 * scint, 900)}
    <g transform="translate(470 210) scale(${scint.toFixed(3)})"><path d="M0 -58L9 -10L58 0L9 10L0 80L-9 10L-58 0L-9 -10z" fill="#fff8dc"/><circle r="12" fill="#ffffff"/></g>
    <path d="M470 290L380 660M470 290L560 660" stroke="#fff3c4" stroke-width="2" opacity=".18"/>
    ${collines(640, 30, "#2c3352", 3)}
    ${maison(330, 600, 110, 90, { mur: "#c9b48e", ombreMur: "#a8946f", toitPlat: true, allume: 0.9, fenetres: 1 })}
    ${maison(450, 580, 120, 110, { mur: "#d8c49c", ombreMur: "#b3a07c", toitPlat: true, allume: 1, fenetres: 2 })}
    ${maison(240, 620, 80, 70, { mur: "#bba783", ombreMur: "#9c8a69", toitPlat: true, allume: 0.6, fenetres: 1 })}
    ${halo("be-m", 510, 650, 120, "#ffcd6b", 0.35)}
    ${collines(760, 22, "#3a3a52", 6)}
    <rect x="-160" y="800" width="1040" height="280" fill="#45405a"/>
    ${cypres(80, 800, 170, "#1f2a32", "#2c3a42", t, 1)}${cypres(660, 790, 150, "#1f2a32", "#2c3a42", t, 3)}
    ${mages.map(([q, i]) => place({ qui: q, brasAvant: i === 0 ? 120 : 20, brasArriere: 10, pas: t * 2.4 + i, bouche: "sourire", yeux: yeuxDe(ctx, i + 4), regard: "haut", tete: -6 }, 190 + i * 110 + t * 6, 880 - i * 12, 0.6, 1)).join("")}
    ${herbes(1000, 26, t, "#2f3a3a", null, 2)}`;
}
function tempete(t, ctx) {
  const roul = Math.sin(t * 2.2) * 7, hb = Math.sin(t * 1.8) * 16;
  const vagues = (y, c, amp, ph, ecume) => {
    const pts = Array.from({ length: 15 }, (_, i) => [-160 + i * 80, y - amp * (0.6 + 0.6 * Math.sin(t * 2.4 + i * 1.3 + ph))]);
    const d = `M-200 ${y}` + pts.map(([x, yy]) => `Q${x - 40} ${yy - 30} ${x} ${yy} T${x + 40} ${y}`).join("");
    return `<path d="${d}V1080H-200z" fill="${c}"/>${ecume ? pts.map(([x, yy]) => `<path d="M${x - 26} ${yy + 6}q20 -18 40 -4" stroke="#e8f2f6" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>`).join("") : ""}`;
  };
  return `${ciel("te", [[0, "#141b26"], [0.5, "#2c3846"], [1, "#4a5662"]])}
    ${nuages(t * 4, [[80, 170, 1.1, 2, 0.95], [520, 120, 1.2, 5, 0.95], [320, 300, 0.9, 7, 0.85]], "#3e4856", "#262e38")}
    <path d="M560 180l-40 110l34 -6l-48 120" stroke="#fff6c8" stroke-width="5" fill="none" opacity="${0.35 + 0.35 * Math.max(0, Math.sin(t * 5))}"/>
    ${halo("te-j", 400, 560, 300, "#fff3c4", 0.32)}
    ${vagues(640, "#2c4c60", 46, 0, true)}
    <g transform="translate(370 ${745 + hb}) rotate(${roul})">
      <rect x="-14" y="-330" width="12" height="320" fill="#4a3019"/>
      <path d="M-8 -320q-120 40 -110 180q60 -20 110 -10z" fill="#d8cbb0" opacity=".95"/><path d="M-118 -140l-20 30" stroke="#d8cbb0" stroke-width="4"/>
      ${place({ qui: "frere", brasAvant: 80, brasArriere: 120, bouche: "o", yeux: "ouverts", sourcils: "triste", tete: 12 }, -120, -14, 0.6, 1)}
      ${place({ qui: "jesus", brasAvant: 155, brasArriere: 25, bouche: "parle", yeux: yeuxDe(ctx, 7), tete: -4 }, 110, -14, 0.66, -1)}
      <path d="M-250 -20q250 46 500 0l-36 74q-214 26 -428 0z" fill="#6b4426"/><path d="M-244 -10q244 40 488 0" stroke="#3f2715" stroke-width="6" fill="none"/>
      <path d="M-230 20q230 36 460 0" stroke="#54341c" stroke-width="3" fill="none"/>
    </g>
    ${vagues(830, "#1f3c50", 50, 2, true)}${vagues(960, "#16303f", 60, 4, false)}
    ${Array.from({ length: 60 }, (_, i) => { const x = ((hasard(i) * 1100 + t * 420) % 1100) - 200, y = ((hasard(i + 50) * 1100 + t * 900) % 1100) - 50; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l-9 26" stroke="#c8d6e0" stroke-width="2" opacity=".45"/>`; }).join("")}`;
}
function prodigue(t, ctx) {
  const course = Math.sin(t * 9);
  return `${ciel("pr", [[0, "#e7a36a"], [0.5, "#f6cf94"], [1, "#fbe6bc"]])}
    ${astre("pr-s", 160, 380, 60, "#fff1c8", "#ffd27a", 0.6)}
    ${collines(560, 24, "#c79a6e", 2)}${collines(640, 30, "#b08660", 5)}
    ${maison(470, 520, 190, 150, { mur: "#efe0c2", ombreMur: "#d6c19c", toitPlat: true, fenetres: 2, allume: 0.5 })}
    ${olivier(700, 720, 0.9, t)}
    <rect x="-160" y="700" width="1040" height="380" fill="#d8b47c"/>
    <path d="M-160 1080L60 1080Q300 860 590 672L555 670Q240 820 -160 940z" fill="#ead2a0"/>
    ${place({ qui: "frere", brasAvant: 70, brasArriere: 20, pas: undefined, bouche: "triste", sourcils: "triste", yeux: yeuxDe(ctx, 9), regard: "bas", tete: 14 }, 200, 905, 0.78, 1)}
    ${place({ qui: "vieillard", brasAvant: 110 + course * 10, brasArriere: 100 - course * 10, pas: t * 9, bouche: "sourire", yeux: yeuxDe(ctx, 8), tete: -6 }, 410 - (t % 3) * 4, 860 - Math.abs(course) * 8, 0.74, -1)}
    ${herbes(1060, 26, t, "#9a8a4a", "#f6e2a0", 4)}`;
}

const PLAN = [
  [bethleem, -9, "Matthieu"], [tempete, 2.85, "Marc"], [prodigue, 3.45, "Luc"],
  ["g4", 4.05, "Jean", 70], ["g5", 4.55, "Jean"], ["g6", 5.05, "Jean"], ["g8", 5.75, "Jean"], ["g7", 6.85, "Jean"],
  ["a1", 9.0, "Actes", 40], ["a2", 10.0, "Actes"], ["a3", 10.75, "Actes"], ["a4", 11.6, "Actes"],
  ["l1", 13.6, "Romains"], ["l2", 14.4, "Corinthiens"], ["m2", 15.2, "Hébreux"], ["m8", 15.95, "Jacques"],
];
function planCourant(l) { let i = 0; while (i < PLAN.length - 1 && l >= PLAN[i + 1][1]) i++; return i; }
SCENES.montage = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(0);
  return `<rect x="-160" y="-100" width="1040" height="1180" fill="#0b1614"/>
    ${PLAN.map(([k, d, , cadre = 0], i) => {
      const fin = i < PLAN.length - 1 ? PLAN[i + 1][1] : 99;
      if (l < d - 0.1 || l > fin + 0.35) return "";
      const a = i === 0 ? 1 : entre(l, d - 0.1, 0.3);
      const u = clamp((l - d) / Math.max(1.0, fin - d + 0.35));
      const z = 1.0 + u * 0.07, dx = (i % 2 ? -1 : 1) * u * 18;
      const contenu = typeof k === "function" ? k(t, ctx)
        : `<image href="../build/s10/${k}.jpg" x="${-90 + cadre}" y="-10" width="900" height="1012" preserveAspectRatio="xMidYMid slice"/>`;
      return `<g opacity="${a.toFixed(3)}" transform="translate(${360 + dx} 500) scale(${z}) translate(-360 -500)">${contenu}</g>`;
    }).join("")}`;
};
HUD.montage = (ctx) => {
  const l = ctx.t - ctx.ligneDebut(0);
  const n = Math.min(35, Math.max(1, Math.round(clamp(l / 16.4) * 35)));
  const i = planCourant(l), d = PLAN[i][1];
  const nouveau = i === 0 || PLAN[i - 1][2] !== PLAN[i][2];
  const a = nouveau ? entre(l, d - 0.05, 0.25) : 1;
  return `${vignette("mo", 0.5)}
    <g opacity="${entre(ctx.t, 0.2, 0.8).toFixed(3)}"><rect x="250" y="14" width="220" height="110" rx="22" fill="#0b1614" opacity=".18" transform="translate(0 4)"/>
    <rect x="250" y="14" width="220" height="110" rx="22" fill="#fffaf0" opacity=".94"/></g>
    <defs><linearGradient id="mo-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1614" stop-opacity="0"/><stop offset=".45" stop-color="#0b1614" stop-opacity=".7"/><stop offset="1" stop-color="#0b1614" stop-opacity=".8"/></linearGradient></defs>
    <rect x="0" y="820" width="720" height="180" fill="url(#mo-b)"/>
    <text x="360" y="${912 + (1 - a) * 10}" text-anchor="middle" ${SERIF} font-size="44" fill="#fffaf0" opacity="${a.toFixed(3)}">${PLAN[i][2]}</text>
    ${frise(70, 610, 962, n, ctx.t, { r: 5.5, amp: 8, fil: "#8a7a5a", plein: "#34c0ad" })}`;
};

// ---------------------------------------------------------------- 2. La piste : jour 35
SCENES.piste = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(2);
  const scroll = t * 240;
  const ph = t * 9;
  const spect = [];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 26; k++) {
    const sx = ((k * 46 + (r % 2) * 23 - scroll * (0.9 + r * 0.03)) % 1196 + 1196) % 1196 - 200;
    const c = ["#a3243a", "#3a6a8a", "#c98a3e", "#5a7a4a", "#7b5a8c", "#e2d3b4", "#2f6f7a"][Math.floor(hasard(k * 3 + r) * 7)];
    const pk = ["#a86a43", "#c08458", "#8a5434", "#cf9a72"][Math.floor(hasard(k * 7 + r) * 4)];
    const yy = 612 + r * 46 - Math.abs(Math.sin(t * 6 + k + r)) * 4;
    spect.push(`<path d="M${sx - 13} ${yy + 18}q13 -24 26 0z" fill="${c}"/><circle cx="${sx}" cy="${yy - 2}" r="9" fill="${pk}"/>${hasard(k + r) > 0.55 ? `<path d="M${sx - 9} ${yy + 5}l-7 -16M${sx + 9} ${yy + 5}l7 -16" stroke="${pk}" stroke-width="4.5" stroke-linecap="round"/>` : ""}`);
  }
  const arrivee = entre(l, 2.6, 1.3);
  return `${ciel("pi", [[0, "#6aa4d8"], [0.55, "#cfe4f0"], [1, "#f4e6c4"]])}
    ${halo("pi-a", 820, 760, 420, "#fff6d8", 0.3 + 0.5 * arrivee)}
    ${collines(560, 26, "#a8b48a", 4)}
    ${Array.from({ length: 4 }, (_, r) => `<rect x="-160" y="${590 + r * 46}" width="1040" height="46" fill="${["#d8c4a0", "#cdb790", "#c4ad84", "#bba37a"][r]}"/><path d="M-160 ${590 + r * 46}H880" stroke="#9a845e" stroke-width="3"/>`).join("")}
    ${spect.join("")}
    <rect x="-160" y="774" width="1040" height="16" fill="#9a845e"/>
    <rect x="-160" y="790" width="1040" height="290" fill="#d9b680"/>
    ${Array.from({ length: 24 }, (_, k) => { const sx = ((k * 97 - scroll * 1.6) % 2300 + 2300) % 2300 - 300; return `<ellipse cx="${sx}" cy="${830 + hasard(k) * 200}" rx="${8 + hasard(k + 1) * 18}" ry="3" fill="#c49e66"/>`; }).join("")}
    <g opacity="${arrivee}"><rect x="${mix(900, 640, arrivee)}" y="640" width="14" height="380" fill="#efe6d4"/><rect x="${mix(900, 640, arrivee) + 14}" y="640" width="70" height="40" fill="${OR}"/><path d="M${mix(900, 640, arrivee) + 14} 680h70" stroke="${VERT}" stroke-width="6"/></g>
    ${place({ qui: "coureur", brasAvant: 40 + Math.sin(ph) * 50, brasArriere: 40 - Math.sin(ph) * 50, pas: ph, bouche: "sourire", yeux: yeuxDe(ctx, 1), regard: undefined, tete: -4 }, 260, 975 - Math.abs(Math.sin(ph)) * 10, 0.95, 1)}`;
};
HUD.piste = (ctx) => {
  const l = ctx.t - ctx.ligneDebut(2);
  const n = 35;
  const dix = entre(l, 4.8, 0.5);
  const a = entre(l, 0.3, 0.5);
  return `${vignette("pi", 0.3)}
    <g opacity="${a}"><rect x="40" y="200" width="640" height="${180 + dix * 0}" rx="28" fill="#fffaf0" opacity=".94"/>
      <text x="80" y="252" ${SANS} font-weight="700" font-size="18" letter-spacing="3" fill="#c88c1a">LE NOUVEAU TESTAMENT EN 45 JOURS</text>
      <text x="80" y="306" ${SERIF} font-size="46" fill="${VERT_F}">Jour ${Math.max(1, n)}</text>
      <text x="640" y="306" text-anchor="end" ${SERIF} font-style="italic" font-size="40" fill="#c97a0a" opacity="${dix}" transform="translate(${(1 - dix) * 20} 0)">plus que 10 !</text>
      ${frise(80, 590, 344, n, ctx.t, { r: 6, amp: 8, brille: dix > 0 })}</g>`;
};

// ---------------------------------------------------------------- 3. La route vers la Jérusalem nouvelle
// La route part de nous (en bas) et monte vers la cité. Les panneaux suivent l'ordre de lecture :
// Pierre le plus proche, puis Jean, Jude, et l'Apocalypse tout près de la porte de la cité.
const ROUTE = { p0: [400, 1090], p1: [180, 860], p2: [520, 700], p3: [362, 532] };
function routePoint(u) {
  const { p0, p1, p2, p3 } = ROUTE, v = 1 - u;
  const f = (k) => v * v * v * p0[k] + 3 * v * v * u * p1[k] + 3 * v * u * u * p2[k] + u * u * u * p3[k];
  return [f(0), f(1)];
}
const routeLarg = (u) => mix(470, 34, Math.pow(u, 0.8));
function plaque(nom, jours, a, o) {
  if (a <= 0) return "";
  const fs = o.fs || 36, lt = Math.max(nom.length * fs * 0.5, jours.length * 17 * 0.64) + 44;
  const h = 78, pointe = 26, sens = o.sens;
  const x0 = sens > 0 ? -lt / 2 - pointe / 2 : -lt / 2 + pointe / 2;
  const contour = sens > 0
    ? `M${x0} ${-h / 2 + 6}q0 -6 6 -6h${lt - 6}l${pointe} ${h / 2}l${-pointe} ${h / 2}h${-(lt - 6)}q-6 0 -6 -6z`
    : `M${x0 + lt} ${-h / 2 + 6}q0 -6 -6 -6h${-(lt - 6)}l${-pointe} ${h / 2}l${pointe} ${h / 2}h${lt - 6}q6 0 6 -6z`;
  const cx = x0 + lt / 2;
  const bois = o.or ? ["#ffe6a0", "#f2b93a", "#c98a14"] : ["#d9ae72", "#c08a4c", "#8a5a2c"];
  const encre = o.or ? "#5a3a00" : "#4a2a10";
  const tombe = 1 - a, osc = Math.sin(clamp(a) * Math.PI * 3) * (1 - a) * 6;
  const id = "pl-" + nom.slice(0, 4);
  return `<g transform="translate(${o.x} ${o.y}) scale(${o.s})" opacity="${clamp(a * 2).toFixed(3)}">
    <ellipse cx="6" cy="2" rx="${30 + lt * 0.12}" ry="8" fill="#5a3a20" opacity=".28"/>
    <path d="M-16 4q16 -14 32 0" fill="#7a8a4a"/><path d="M-22 4l6 -16M-10 4l2 -18M10 4l-2 -16M20 4l4 -14" stroke="#6a7a3e" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(0 ${(-tombe * 60).toFixed(1)}) rotate(${osc.toFixed(2)})">
      <rect x="-7" y="-196" width="14" height="198" rx="3" fill="#7a5232"/><rect x="2" y="-196" width="5" height="198" fill="#5e3e24"/>
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bois[0]}"/><stop offset=".55" stop-color="${bois[1]}"/><stop offset="1" stop-color="${bois[2]}"/></linearGradient></defs>
      <g transform="translate(0 -150)">
        ${o.or ? `<ellipse cx="${cx}" cy="0" rx="${lt * 0.75}" ry="62" fill="#fff0b0" opacity=".35"/><ellipse cx="${cx}" cy="0" rx="${lt * 0.6}" ry="48" fill="#fff0b0" opacity=".35"/>` : ""}
        <path d="${contour}" fill="url(#${id})" stroke="${o.or ? "#a8700c" : "#6e4422"}" stroke-width="3.5"/>
        <path d="M${x0 + 10} -14q${lt * 0.3} -5 ${lt * 0.6} 0M${x0 + 18} 20q${lt * 0.3} 4 ${lt * 0.55} -1" stroke="${o.or ? "#d99a1e" : "#a8743e"}" stroke-width="2" fill="none" opacity=".6"/>
        <circle cx="${x0 + 9}" cy="${-h / 2 + 9}" r="2.8" fill="#4a3220"/><circle cx="${x0 + 9}" cy="${h / 2 - 9}" r="2.8" fill="#4a3220"/><circle cx="${x0 + lt - 9}" cy="${-h / 2 + 9}" r="2.8" fill="#4a3220"/><circle cx="${x0 + lt - 9}" cy="${h / 2 - 9}" r="2.8" fill="#4a3220"/>
        <text x="${cx}" y="4" text-anchor="middle" ${SERIF} font-size="${fs}" fill="${encre}">${nom}</text>
        <text x="${cx}" y="27" text-anchor="middle" ${SANS} font-weight="700" font-size="17" letter-spacing="1.5" fill="${encre}" opacity=".85">${jours}</text>
      </g>
    </g></g>`;
}
function cite(t, eclat) {
  const tours = [-150, -78, 0, 78, 150];
  const gemmes = ["#c94a4a", "#3a6ab0", "#3a9a6a", "#d9a020", "#8a4ab0", "#2a9ab0", "#e07a3a", "#5a8a3a"];
  return `<g>
    ${halo("ci-h", 0, -90, 300, "#fff6d8", 0.55 + 0.4 * eclat)}
    <rect x="-170" y="-2" width="340" height="14" fill="#fff0c0"/>
    ${gemmes.map((c, i) => `<rect x="${-170 + i * 42.5}" y="0" width="42.5" height="12" fill="${c}" opacity=".85"/>`).join("")}
    <rect x="-170" y="-96" width="340" height="96" fill="#fff6dc"/>
    <rect x="-170" y="-96" width="340" height="10" fill="#ffe7a8"/>
    ${Array.from({ length: 17 }, (_, i) => `<rect x="${-170 + i * 21}" y="-108" width="12" height="12" fill="#fff6dc"/>`).join("")}
    ${tours.map((x) => { const h = x === 0 ? 190 : Math.abs(x) > 100 ? 130 : 155, lg = x === 0 ? 64 : 50;
      return `<rect x="${x - lg / 2}" y="${-h}" width="${lg}" height="${h}" fill="#fffaea"/><rect x="${x + lg / 2 - 16}" y="${-h}" width="16" height="${h}" fill="#f6e2b0" opacity=".75"/>
        ${Array.from({ length: 4 }, (_, k) => `<rect x="${x - lg / 2 + k * (lg / 4) + 2}" y="${-h - 10}" width="${lg / 4 - 6}" height="10" fill="#fffaea"/>`).join("")}
        <path d="M${x - lg * 0.3} ${-h - 10}q${lg * 0.3} ${-lg * 0.55} ${lg * 0.6} 0z" fill="#f6c24a"/><path d="M${x} ${-h - 10 - lg * 0.27}v-14" stroke="#f6c24a" stroke-width="3"/>
        <rect x="${x - 7}" y="${-h + 30}" width="14" height="24" rx="7" fill="#f2b93a" opacity=".85"/><rect x="${x - 7}" y="${-h + 76}" width="14" height="24" rx="7" fill="#f2b93a" opacity=".6"/>`; }).join("")}
    ${[-110, 0, 110].map((x) => `<path d="M${x - 20} 0v-44q20 -22 40 0v44z" fill="#fff3c4"/><path d="M${x - 14} 0v-40q14 -16 28 0v40z" fill="#ffe08a" opacity="${0.6 + 0.4 * eclat}"/><circle cx="${x}" cy="-50" r="5" fill="#ffffff"/>`).join("")}
  </g>`;
}
SCENES.route = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(3);
  const eclat = entre(l, 3.7, 1.2);
  const N = 40, gauche = [], droite = [];
  for (let i = 0; i <= N; i++) { const u = i / N, [x, y] = routePoint(u), w = routeLarg(u) / 2; gauche.push(`${(x - w).toFixed(1)} ${y.toFixed(1)}`); droite.unshift(`${(x + w).toFixed(1)} ${y.toFixed(1)}`); }
  const milieu = Array.from({ length: N + 1 }, (_, i) => routePoint(i / N).map((v) => v.toFixed(1)).join(" ")).join(" L");
  const panneaux = [
    ["Pierre", "JOURS 39-40", 0.12, 1, 0.15, {}],
    ["Jean", "JOURS 40-41", 0.34, -1, 0.85, {}],
    ["Jude", "JOUR 42", 0.54, 1, 1.4, {}],
    ["Apocalypse", "JOURS 42-45", 0.72, -1, 2.1, { or: true, fs: 40 }],
  ];
  const fleurs = Array.from({ length: 30 }, (_, i) => { const u = hasard(i + 70) * 0.7, [x, y] = routePoint(u), w = routeLarg(u) / 2, cote = i % 2 ? 1 : -1;
    const fx = x + cote * (w + 14 + hasard(i + 90) * 50), sc = mix(1, 0.4, u);
    return `<circle cx="${fx.toFixed(1)}" cy="${y.toFixed(1)}" r="${(4 * sc).toFixed(1)}" fill="${["#fff3c4", "#f6a0a0", "#ffffff", "#f2c94a"][i % 4]}"/>`; }).join("");
  return `${ciel("ro", [[0, "#34406e"], [0.3, "#c98a7a"], [0.55, "#f2c290"], [0.75, "#fde3b0"], [1, "#fff2cc"]])}
    ${etoiles(t, 30, 200, 0.5)}
    ${rayons(362, 440, t * 0.4, "#fff3c4", 18, 0.07 + 0.12 * eclat, 1400)}
    ${nuages(t, [[90, 330, 0.55, 3, 0.55], [640, 290, 0.6, 6, 0.5]], "#fff2dc", "#f2d2b0")}
    <g transform="translate(362 532) scale(${(0.86 + 0.06 * eclat).toFixed(3)})">${cite(t, eclat)}</g>
    ${collines(540, 18, "#c9a07e", 3)}
    ${collines(600, 26, "#b48a68", 7)}
    ${collines(700, 30, "#9a7a52", 11)}
    <rect x="-160" y="760" width="1040" height="320" fill="#8e7a48"/>
    ${collines(770, 20, "#86743f", 13)}
    ${cypres(70, 650, 110, "#4a5a3a", "#5e6e48", t, 2)}${cypres(600, 650, 120, "#4a5a3a", "#5e6e48", t, 4)}
    ${olivier(-30, 880, 0.9, t)}${olivier(760, 900, 1.0, t)}
    <path d="M${gauche.join(" L")} L${droite.join(" L")}z" fill="#e6cc96"/>
    <path d="M${gauche.join(" L")}" stroke="#c4a26a" stroke-width="5" fill="none"/>
    <path d="M${droite.join(" L")}" stroke="#c4a26a" stroke-width="5" fill="none"/>
    <path d="M${milieu}" stroke="#fff4d8" stroke-width="4" fill="none" stroke-dasharray="16 22" opacity=".55"/>
    ${fleurs}
    ${panneaux.map(([nom, jours, u, cote, d, o]) => { const [x, y] = routePoint(u), w = routeLarg(u) / 2, s = mix(1.0, 0.68, u / 0.72);
      const fs = o.fs || 36, demi = (Math.max(nom.length * fs * 0.5, jours.length * 17 * 0.64) + 44 + 26) / 2 * s;
      const px = clamp(x + cote * (w + demi * 0.55 + 18), 44 + demi, 676 - demi);
      return plaque(nom, jours, entre(l, d, 0.45), { ...o, x: px, y, s, sens: -cote }); }).join("")}
    ${herbes(1075, 34, t, "#6a7a3e", "#f6e2a0", 3)}`;
};
HUD.route = (ctx) => {
  const l = ctx.t - ctx.ligneDebut(3);
  return `${vignette("ro", 0.35)}${etiquette(360, 222, "La Jérusalem nouvelle", entre(l, 3.8, 0.5), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 4. Pris du retard ? On rattrape
SCENES.retard = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(4);
  const salue = entre(l, 0.5, 0.4), debout = entre(l, 0.9, 0.35), court = entre(l, 1.4, 0.3);
  const avance = court > 0 ? Math.min(200, (l - 1.4) * 120) : 0, arrivee = avance >= 200;
  const groupe = [["frere", 0], ["soeur2", 1], ["vieillard", 2], ["enfant", 3], ["voisine", 4]];
  return `${ciel("re", [[0, "#7fb0dc"], [0.6, "#d6e8ee"], [1, "#f4e4c0"]])}
    ${astre("re-s", 600, 170, 34, "#fff6d8", "#ffe3a0", 0.5)}
    ${nuages(t, [[120, 160, 0.5, 4, 0.85], [520, 110, 0.4, 3, 0.7]], "#ffffff", "#e3ecf2")}
    ${collines(560, 24, "#a8b48a", 4)}${collines(660, 20, "#94a878", 8)}
    <rect x="-160" y="740" width="1040" height="340" fill="#9ab070"/>
    <path d="M-160 1000Q300 920 880 820" stroke="#e2cfa2" stroke-width="110" fill="none"/>
    ${herbes(1070, 30, t, "#6a8a4a", "#f2e8a0", 6)}
    ${groupe.map(([q, i]) => { const x = 470 + i * 70 + Math.sin(t * 0.7) * 4, y = 900 - i * 22;
      return place({ qui: q, brasAvant: salue > 0 && i < 3 ? 150 + Math.sin(t * 7 + i) * 15 : 16, brasArriere: 10, pas: salue > 0.5 ? undefined : t * 3 + i, bouche: salue > 0 ? "sourire" : "grave", yeux: yeuxDe(ctx, i + 2), tete: salue > 0 ? 0 : 0 }, x, y, 0.62 - i * 0.03, salue > 0.3 ? -1 : 1); }).join("")}
    ${debout < 1 ? `<g opacity="${1 - debout}"><path d="M70 ${986 - 96 * 0.95 + 22}q-6 -30 30 -36q50 -8 96 2q36 8 30 34z" fill="#9a8a76"/><path d="M80 ${986 - 96 * 0.95 - 6}q50 -10 110 0" stroke="#b4a48e" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="148" cy="${986 - 96 * 0.95 + 24}" rx="86" ry="8" fill="#5a6a3a" opacity=".35"/>${place({ qui: "soeur", assis: true, brasAvant: 20, bouche: "triste", sourcils: "triste", yeux: yeuxDe(ctx, 1), regard: "bas", tete: 8 }, 130, 986, 0.95, 1)}</g>` : ""}
    ${debout > 0 ? `<g opacity="${debout}"><path d="M70 ${986 - 96 * 0.95 + 22}q-6 -30 30 -36q50 -8 96 2q36 8 30 34z" fill="#9a8a76"/><path d="M80 ${986 - 96 * 0.95 - 6}q50 -10 110 0" stroke="#b4a48e" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="148" cy="${986 - 96 * 0.95 + 24}" rx="86" ry="8" fill="#5a6a3a" opacity=".35"/>${place({ qui: "soeur", brasAvant: arrivee ? 150 + Math.sin(t * 7) * 15 : court > 0 ? 40 + Math.sin(t * 9) * 45 : 30, brasArriere: arrivee ? 10 : court > 0 ? 40 - Math.sin(t * 9) * 45 : 10, pas: court > 0 && !arrivee ? t * 9 : undefined, bouche: "sourire", yeux: yeuxDe(ctx, 1), regard: undefined }, 150 + avance, 986 - avance * 0.25 - (court > 0 && !arrivee ? Math.abs(Math.sin(t * 9)) * 8 : 0), 0.95 - avance * 0.0006, 1)}</g>` : ""}`;
};
HUD.retard = (ctx) => {
  const l = ctx.t - ctx.ligneDebut(4);
  return `${vignette("re", 0.3)}${etiquette(360, 260, "Il n'est pas trop tard !", entre(l, 1.8, 0.4), { couleur: "#fff", fond: VERT })}`;
};

// ---------------------------------------------------------------- 5. Écran final : le flyer animé
SCENES.fin = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(5);
  const a = (d) => entre(l, d, 0.5);
  const pop = entre(l, 0.8, 0.5), zp = 0.6 + 0.4 * pop + Math.sin(clamp((l - 0.8) / 0.6) * Math.PI) * 0.08;
  return `<defs><radialGradient id="fi-f" cx=".5" cy=".38" r=".8"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#fbf3e2"/><stop offset="1" stop-color="#f0e2c4"/></radialGradient></defs>
    <rect x="-200" y="-200" width="1120" height="1680" fill="url(#fi-f)"/>
    <rect x="22" y="22" width="676" height="1236" rx="30" fill="none" stroke="#e2c98a" stroke-width="3"/>
    <image href="../../public/images/logo-partage.webp" x="210" y="${70 + (1 - a(0.1)) * 14}" width="300" height="149" opacity="${a(0.1)}"/>
    <text x="360" y="268" text-anchor="middle" ${SANS} font-weight="700" font-size="17" letter-spacing="5" fill="#c88c1a" opacity="${a(0.3)}">LE NOUVEAU TESTAMENT EN 45 JOURS</text>
    <text x="360" y="${360 + (1 - a(0.4)) * 16}" text-anchor="middle" ${SERIF} font-size="76" fill="${VERT_F}" opacity="${a(0.4)}">Plus que</text>
    <g transform="translate(360 640) scale(${zp.toFixed(3)})" opacity="${pop}">
      <text x="0" y="8" text-anchor="middle" ${SERIF} font-size="320" fill="#d8901a">10</text>
      <text x="0" y="0" text-anchor="middle" ${SERIF} font-size="320" fill="${OR}">10</text></g>
    <text x="360" y="${745 + (1 - a(1.3)) * 16}" text-anchor="middle" ${SERIF} font-style="italic" font-size="72" fill="${VERT}" opacity="${a(1.3)}">jours !</text>
    <g opacity="${a(1.8)}">${frise(70, 600, 830, Math.floor(35 * entre(l, 1.8, 1.0)), t, { r: 6, amp: 14, brille: true })}</g>
    <g opacity="${a(2.0)}"><text x="360" y="935" text-anchor="middle" ${SERIF} font-style="italic" font-size="34" fill="${VERT_F}">« Courons avec persévérance…</text>
      <text x="360" y="977" text-anchor="middle" ${SERIF} font-style="italic" font-size="34" fill="${VERT_F}">les regards fixés sur Jésus. »</text>
      <text x="360" y="1012" text-anchor="middle" ${SANS} font-weight="700" font-size="15" letter-spacing="3" fill="#c88c1a">HÉBREUX 12.1-2</text></g>
    <g opacity="${a(3.3)}" transform="translate(360 ${1085 + (1 - a(3.3)) * 14})"><rect x="-230" y="-34" width="460" height="64" rx="32" fill="${OR}"/>
      <text x="0" y="9" text-anchor="middle" ${SANS} font-weight="800" font-size="24" fill="#3a2600">Rendez-vous le 22 décembre</text></g>
    <g opacity="${a(4.0)}" transform="translate(360 1170)"><rect x="-200" y="-28" width="400" height="54" rx="27" fill="${VERT_F}"/>
      <text x="0" y="7" text-anchor="middle" ${SANS} font-weight="700" font-size="21" fill="#fff">exercice-de-priere.online</text></g>`;
};
