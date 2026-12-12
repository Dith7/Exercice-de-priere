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
      return `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r - 0.5 + g * 1.5}" fill="#fff6e0" stroke="${OR}" stroke-width="3"/>`; }).join("")}
    <circle cx="${x1 + 44}" cy="${w((x1 + 44 - x0) / (x1 - x0)).toFixed(1)}" r="${r * 3.4}" fill="${OR}" opacity=".25"/>
    <g transform="translate(${x1 + 44} ${w((x1 + 44 - x0) / (x1 - x0)).toFixed(1)}) scale(${r / 6})"><path d="M0 12q-14 -8 -6 -26q4 8 8 8q0 -10 -4 -18q20 12 12 30q-4 8 -10 6z" fill="${OR}"/></g>`;
}

// ---------------------------------------------------------------- 1. Le chemin parcouru (montage)
SCENES.montage = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(0);
  const plan = [[7, -9], [6, 1.6], [8, 3.2], [1, 4.8], [2, 6.6], [3, 8.7], [4, 9.6], [5, 10.5]];
  return `<rect x="-160" y="-100" width="1040" height="1180" fill="#0b1614"/>
    ${plan.map(([k, d], i) => {
      const fin = i < plan.length - 1 ? plan[i + 1][1] : 99;
      if (l < d - 0.1 || l > fin + 0.5) return "";
      const a = i === 0 ? 1 : entre(l, d - 0.1, 0.45);
      const u = clamp((l - d) / Math.max(1.2, fin - d + 0.5));
      const z = 1.0 + u * 0.08, dx = (i % 2 ? -1 : 1) * u * 20;
      return `<g opacity="${a.toFixed(3)}" transform="translate(${360 + dx} 500) scale(${z}) translate(-360 -500)"><image href="../build/s10/m${k}.jpg" x="-90" y="-10" width="900" height="1012" preserveAspectRatio="xMidYMid slice"/></g>`;
    }).join("")}`;
};
HUD.montage = (ctx) => {
  const l = ctx.t - ctx.ligneDebut(0);
  const n = Math.min(35, Math.floor(clamp((l - 0.3) / 10) * 35) + 1);
  return `${vignette("mo", 0.55)}
    <rect x="0" y="880" width="720" height="120" fill="#0b1614" opacity=".55"/>
    <g transform="translate(0 0)">${frise(70, 610, 940, n, ctx.t, { r: 5.5, amp: 10, fil: "#7a6a4a" })}</g>`;
};

// ---------------------------------------------------------------- 2. La piste : jour 35
SCENES.piste = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(1);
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
  const arrivee = entre(l, 3.2, 1.5);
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
  const l = ctx.t - ctx.ligneDebut(1);
  const n = Math.min(35, Math.floor(clamp((l + 0.3) / 1.6) * 35));
  const dix = entre(l, 5.5, 0.5);
  const a = entre(l, 0.3, 0.5);
  return `${vignette("pi", 0.3)}
    <g opacity="${a}"><rect x="40" y="200" width="640" height="${180 + dix * 0}" rx="28" fill="#fffaf0" opacity=".94"/>
      <text x="80" y="252" ${SANS} font-weight="700" font-size="18" letter-spacing="3" fill="#c88c1a">LE NOUVEAU TESTAMENT EN 45 JOURS</text>
      <text x="80" y="306" ${SERIF} font-size="46" fill="${VERT_F}">Jour ${Math.max(1, n)}</text>
      <text x="640" y="306" text-anchor="end" ${SERIF} font-style="italic" font-size="38" fill="${OR}" opacity="${dix}">plus que 10 !</text>
      ${frise(80, 590, 344, n, ctx.t, { r: 6, amp: 8, brille: dix > 0 })}</g>`;
};

// ---------------------------------------------------------------- 3. La route vers la Jérusalem nouvelle
SCENES.route = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(2);
  const cite = entre(l, 3.0, 2.5);
  const panneau = (x, y, s, nom, a, sens) => a <= 0 ? "" : `<g opacity="${a.toFixed(3)}" transform="translate(${x} ${y + (1 - a) * 30}) scale(${s})">
    <rect x="-6" y="-170" width="12" height="170" fill="#7a5535"/>
    <path d="M${sens < 0 ? -150 : -20} -170h170l${sens < 0 ? -20 : 20} 30l${sens < 0 ? 20 : -20} 30h-170z" transform="${sens < 0 ? "translate(0 0)" : ""}" fill="#fffaf0" stroke="#c9a46a" stroke-width="4"/>
    <text x="${sens < 0 ? -65 : 65}" y="-124" text-anchor="middle" ${SERIF} font-size="34" fill="${VERT_F}">${nom}</text></g>`;
  const tours = [[-90, 70], [-50, 120], [-12, 170], [26, 130], [64, 150], [100, 80]];
  return `${ciel("ro", [[0, "#3a4a7a"], [0.35, "#e8a07a"], [0.65, "#f8d8a0"], [1, "#fff0c8"]])}
    ${halo("ro-h", 360, 470, 380, "#fff6d8", 0.5 + 0.4 * cite)}${rayons(360, 470, t, "#fff3c4", 16, 0.08 + 0.14 * cite)}
    <g transform="translate(360 500) scale(${0.9 + 0.1 * cite})" opacity="${0.55 + 0.45 * cite}">
      ${tours.map(([x, h]) => `<rect x="${x - 18}" y="${-h}" width="36" height="${h}" fill="#fff4d0"/><path d="M${x - 22} ${-h}l22 -26l22 26z" fill="#ffe08a"/><rect x="${x - 6}" y="${-h + 20}" width="12" height="18" rx="6" fill="#f6c75a"/>`).join("")}
      <rect x="-130" y="-46" width="260" height="46" fill="#fff8e0"/><path d="M-26 0v-34q26 -22 52 0v34z" fill="#ffe8a0"/>
    </g>
    ${collines(560, 26, "#c49a7a", 3)}
    ${collines(640, 30, "#a87a62", 7)}
    <path d="M340 520Q300 640 360 760T260 1080H620Q480 900 520 760T380 520z" fill="#e8d0a0"/>
    <path d="M360 524Q320 640 380 760T300 1080" stroke="#fff4d8" stroke-width="5" fill="none" stroke-dasharray="18 22" opacity=".7"/>
    ${olivier(-60, 900, 1.0, t)}${olivier(780, 880, 1.1, t)}${cypres(120, 760, 150, "#5a6a4a", "#6a7a5a", t, 2)}${cypres(640, 740, 140, "#5a6a4a", "#6a7a5a", t, 4)}
    ${panneau(420, 640, 0.55, "Jude", entre(l, 2.1, 0.5), 1)}
    ${panneau(300, 720, 0.7, "Jean", entre(l, 1.4, 0.5), -1)}
    ${panneau(470, 830, 0.85, "Pierre", entre(l, 0.3, 0.5), 1)}
    ${panneau(330, 990, 0.95, "Apocalypse", entre(l, 2.9, 0.5), -1)}
    ${herbes(1070, 30, t, "#7a8a4a", "#f6e2a0", 3)}`;
};
HUD.route = (ctx) => {
  const l = ctx.t - ctx.ligneDebut(2);
  return `${vignette("ro", 0.4)}${etiquette(360, 290, "La Jérusalem nouvelle", entre(l, 3.0, 0.6), { couleur: "#5a3a00", fond: OR_C })}`;
};

// ---------------------------------------------------------------- 4. Pris du retard ? On rattrape
SCENES.retard = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(3);
  const salue = entre(l, 2.2, 0.5), debout = entre(l, 2.9, 0.4), court = entre(l, 3.9, 0.3);
  const avance = court > 0 ? (l - 3.9) * 120 : 0;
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
    ${debout < 1 ? `<g opacity="${1 - debout}"><rect x="78" y="${986 - 96 * 0.95}" width="150" height="20" rx="8" fill="#8a7a6a"/>${place({ qui: "soeur", assis: true, brasAvant: 20, bouche: "triste", sourcils: "triste", yeux: yeuxDe(ctx, 1), regard: "bas", tete: 8 }, 130, 986, 0.95, 1)}</g>` : ""}
    ${debout > 0 ? `<g opacity="${debout}"><rect x="78" y="${986 - 96 * 0.95}" width="150" height="20" rx="8" fill="#8a7a6a"/>${place({ qui: "soeur", brasAvant: court > 0 ? 40 + Math.sin(t * 9) * 45 : 30, brasArriere: court > 0 ? 40 - Math.sin(t * 9) * 45 : 10, pas: court > 0 ? t * 9 : undefined, bouche: "sourire", yeux: yeuxDe(ctx, 1), regard: undefined }, 150 + avance, 986 - avance * 0.25 - (court > 0 ? Math.abs(Math.sin(t * 9)) * 8 : 0), 0.95 - avance * 0.0006, 1)}</g>` : ""}`;
};
HUD.retard = (ctx) => {
  const l = ctx.t - ctx.ligneDebut(3);
  return `${vignette("re", 0.3)}${etiquette(360, 260, "Il n'est pas trop tard !", entre(l, 5.5, 0.5), { couleur: "#fff", fond: VERT })}`;
};

// ---------------------------------------------------------------- 5. Écran final : le flyer animé
SCENES.fin = (ctx) => {
  const t = ctx.t, l = t - ctx.ligneDebut(4);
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
    <g opacity="${a(5.9)}" transform="translate(360 ${1085 + (1 - a(5.9)) * 14})"><rect x="-230" y="-34" width="460" height="64" rx="32" fill="${OR}"/>
      <text x="0" y="9" text-anchor="middle" ${SANS} font-weight="800" font-size="24" fill="#3a2600">Rendez-vous le 22 décembre</text></g>
    <g opacity="${a(6.6)}" transform="translate(360 1170)"><rect x="-200" y="-28" width="400" height="54" rx="27" fill="${VERT_F}"/>
      <text x="0" y="7" text-anchor="middle" ${SANS} font-weight="700" font-size="21" fill="#fff">exercice-de-priere.online</text></g>`;
};
