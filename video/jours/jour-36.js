// Jour 36 — « Comme un frère » (Philémon)

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;
const GREC = `font-family="DejaVu Serif, Noto Serif, serif"`;

/** Personnages éclairés : enveloppe un groupe dans un filtre de lumière déjà défini. */
const eclaire = (id, contenu) => `<g filter="url(#${id})">${contenu}</g>`;

/** Mur d'enceinte avec chaperon de tuiles. */
function enceinte(x, y, w, h, mur, ombre, tuile) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${mur}"/>
    <rect x="${x}" y="${y + h - 10}" width="${w}" height="10" fill="${ombre}"/>
    <path d="M${x - 6} ${y}h${w + 12}v-12h-${w + 12}z" fill="${tuile}"/>
    ${Array.from({ length: Math.floor(w / 20) }, (_, i) => `<path d="M${x - 4 + i * 20} ${y - 12}q10 -7 20 0" fill="none" stroke="${ombre}" stroke-width="2"/>`).join("")}
    ${Array.from({ length: 10 }, (_, i) => `<ellipse cx="${x + hasard(i + x) * w}" cy="${y + 12 + hasard(i + y) * (h - 24)}" rx="${10 + hasard(i) * 22}" ry="${5 + hasard(i + 1) * 8}" fill="${ombre}" opacity=".3"/>`).join("")}`;
}

/** Brasero : coupe de métal sur pieds, braises qui respirent. */
function brasero(p, x, y, s, t, force = 1) {
  const g = 0.75 + 0.25 * Math.sin(t * 3.1) * Math.sin(t * 1.7 + 1);
  return `${halo(p + "-br", x, y - 40 * s, 260 * s, "#ff8a2a", 0.5 * force * g)}
    <g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-50 -60l-26 60M50 -60l26 60M0 -60v60" stroke="#3a2d24" stroke-width="7" stroke-linecap="round"/>
      <path d="M-70 -80h140q-10 30 -70 34q-60 -4 -70 -34z" fill="#4a3a30"/>
      ${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${-56 + i * 14}" cy="${-82 - (i % 3) * 4}" rx="11" ry="7" fill="${teinte("#5a3020", "#ff6a1a", g * force * (0.6 + hasard(i) * 0.4))}"/>`).join("")}
      ${Array.from({ length: 5 }, (_, i) => `<ellipse cx="${-40 + i * 20}" cy="${-88}" rx="6" ry="3" fill="#ffc04a" opacity="${(g * force * hasard(i + 4)).toFixed(2)}"/>`).join("")}
      ${Array.from({ length: 8 }, (_, i) => { const per = 1.2 + hasard(i) * 1.3, ph = ((t + hasard(i + 3) * per) % per) / per;
        return `<circle cx="${((hasard(i + 7) - 0.5) * 90 + Math.sin(t * 2 + i) * 8).toFixed(1)}" cy="${(-90 - ph * 160).toFixed(1)}" r="${(2.4 - ph * 1.6).toFixed(2)}" fill="#ffcf5a" opacity="${((1 - ph) * force).toFixed(2)}"/>`; }).join("")}
    </g>`;
}

// ---------------------------------------------------------------- 1. La fuite, de nuit, à Colosses
SCENES.fuite = (ctx) => {
  const t = ctx.t;
  const tC = ctx.fxDebut("course");
  const porte = entre(t, 2.4, 1.0);
  const u = 0.22 * entre(t, 3.0, 5.2) + 0.78 * entre(t, tC + 0.2, 7.8);
  // Chemin : de la porte (600, 760) vers le premier plan à gauche (130, 975)
  const px = mix(600, 120, u) + Math.sin(u * 3) * 30, py = mix(762, 975, Math.pow(u, 1.2)), ech = mix(0.17, 0.95, Math.pow(u, 1.1));
  const court = t > tC + 0.2;
  const lanterne = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
  return `${ciel("fu", [[0, "#070d24"], [0.45, "#142250"], [0.8, "#2a3a6a"], [1, "#3a4a78"]])}
    ${etoiles(t, 110, 520)}
    ${lune("fu", 610, 150, 32)}
    ${nuages(t, [[80, 120, 0.5, 3, 0.35], [460, 260, 0.4, 2, 0.3]], "#4a5a8a", "#36446e")}
    <!-- Le mont Cadmos enneigé, derrière Colosses -->
    ${montagne(140, 560, 760, 330, "#2c3a64", "#c9d6f0")}
    <path d="M140 230L230 300L180 330L260 380" stroke="#a9b9dc" stroke-width="3" fill="none" opacity=".4"/>
    ${montagne(-140, 560, 420, 180, "#26325a", "#b3c2e3")}
    ${collines(600, 34, "#1e2a4e", 3)}
    ${brume("fu", 590, t, "#9fb0e0", 0.22)}
    <!-- Colosses, sur sa colline, à gauche -->
    <path d="M-160 640q140 -90 300 -40v60h-300z" fill="#1b2546"/>
    ${[[-120, 586, 60, 40], [-60, 572, 54, 44], [-4, 580, 60, 38], [50, 596, 50, 34], [-150, 606, 50, 34]].map(([x, y, w, h], i) => maison(x, y, w, h, { toitPlat: i % 2 === 1, fenetres: 1, porte: false, allume: hasard(i + 2) > 0.5 ? 0.85 : 0, mur: "#3a4670", ombreMur: "#2e3860", toit: "#4a3a52", tuile: "#3a2e44" })).join("")}
    ${collines(700, 18, "#18223f", 8)}
    <!-- La villa de Philémon, à droite -->
    <g>
      <path d="M520 600l170 -80l200 80z" fill="#5a3a40"/><rect x="540" y="600" width="340" height="110" fill="#4a5478"/>
      ${[0, 1, 2].map((k) => `<rect x="${580 + k * 90}" y="626" width="22" height="30" rx="2" fill="#2a2e48"/>`).join("")}
      <rect x="760" y="626" width="22" height="30" rx="2" fill="#ffcd6b" opacity=".7"/>
      ${cypres(510, 700, 240, "#101a30", "#1e2c48", t, 1)}${cypres(870, 700, 210, "#101a30", "#1e2c48", t, 2)}
      ${enceinte(470, 690, 420, 90, "#56608a", "#454f78", "#5a3a48")}
      <!-- Le portail -->
      <rect x="566" y="700" width="74" height="80" fill="#1a1c2e"/>
      <path d="M560 700h86" stroke="#3a2e3a" stroke-width="8"/>
      <path d="M568 702h34v78h-34z" fill="#5a4030"/>
      <g transform="translate(638 702) scale(${1 - porte * 0.75} 1)"><path d="M0 0h-34v78h34z" fill="#5a4030"/><path d="M-30 6v66M-18 6v66" stroke="#4a3224" stroke-width="2"/></g>
      ${halo("fu-l", 660, 700, 90, "#ffc35a", 0.6 * lanterne)}
      <path d="M656 690v-14" stroke="#3a2e24" stroke-width="3"/><rect x="650" y="690" width="14" height="18" rx="3" fill="#ffcf6a" opacity="${lanterne}"/>
    </g>
    <!-- La route -->
    <path d="M560 780Q420 800 330 860T-160 1000V1080H880V1000Q760 960 700 860T610 780z" fill="#2a2a44"/>
    <path d="M600 780Q500 810 420 860T60 1080H-160V990Q120 930 280 850T570 780z" fill="#3a3a58"/>
    ${Array.from({ length: 30 }, (_, i) => { const v = hasard(i + 70); const x = mix(580, 0, v) + (hasard(i + 71) - 0.5) * 120 * v, y = mix(790, 1040, v);
      return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(3 + v * 10).toFixed(1)}" ry="${(1.5 + v * 4).toFixed(1)}" fill="#22223a"/>`; }).join("")}
    ${herbes(1040, 40, t, "#1d2a3a", null, 9)}
    <!-- Borne milliaire -->
    <g transform="translate(470 880)"><rect x="-14" y="-90" width="28" height="90" rx="10" fill="#6a6f8a"/><path d="M-8 -66h16M-8 -54h16" stroke="#4a4f6a" stroke-width="3"/><ellipse cx="0" cy="0" rx="22" ry="6" fill="#000" opacity=".3"/></g>
    ${eclairage("fu-n", [0.34, 0.4, 0.72], 1)}
    ${u > 0.001 ? eclaire("fu-n", place({ qui: "onesime", objet: "baluchon", brasAvant: court ? 40 + Math.sin(t * 9) * 30 : 30, brasArriere: court ? 30 - Math.sin(t * 9) * 30 : 14, pas: court ? t * 9 : t * 4, tete: court ? 6 : -4, bouche: court ? "o" : "grave", yeux: "ouverts", sourcils: "triste" }, px, py + (court ? -Math.abs(Math.sin(t * 9)) * 6 : 0), ech, -1)) : ""}
    ${brume("fu2", 940, t * 1.4, "#8fa0d0", 0.16)}`;
};
HUD.fuite = () => vignette("fu", 0.6);

// ---------------------------------------------------------------- 2. Titre : la lettre de Paul
SCENES.titre = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const deroule = entre(lt, 0.4, 1.8);
  const casse = entre(lt, 3.2, 1.2);
  const maillon = (x, y, r, k) => `<ellipse cx="${x}" cy="${y}" rx="26" ry="15" transform="rotate(${r} ${x} ${y})" fill="none" stroke="${k % 2 ? "#7d7368" : "#9a9086"}" stroke-width="8"/>`;
  return `<defs><radialGradient id="ti-fond" cx=".5" cy=".55" r=".7"><stop offset="0" stop-color="#4a3326"/><stop offset="1" stop-color="#150e0a"/></radialGradient></defs>
    <rect x="-160" y="-100" width="1040" height="1180" fill="url(#ti-fond)"/>
    ${poussiere(t, 30, "#ffd89a", [0, 300, 720, 700], 5, 3)}
    <g transform="translate(360 640) rotate(-2)">
      <rect x="${-240 * deroule}" y="-80" width="${480 * deroule}" height="160" fill="#ecdcb4"/>
      ${Array.from({ length: 30 }, (_, i) => `<path d="M${-240 * deroule} ${-76 + i * 5.3}h${480 * deroule}" stroke="#c9a96a" stroke-width="1" opacity="${0.15 + hasard(i) * 0.15}"/>`).join("")}
      <g opacity="${entre(lt, 1.6, 0.8)}">
        <text x="0" y="-26" text-anchor="middle" ${GREC} font-size="26" fill="#3f2c1a" letter-spacing="2">ΠΑΥΛΟΣ ΔΕΣΜΙΟΣ</text>
        <text x="0" y="8" text-anchor="middle" ${GREC} font-size="26" fill="#3f2c1a" letter-spacing="2">ΧΡΙΣΤΟΥ ΙΗΣΟΥ</text>
        <text x="0" y="46" text-anchor="middle" ${GREC} font-size="22" fill="#5a3f26" letter-spacing="2">ΦΙΛΗΜΟΝΙ ΤΩ ΑΓΑΠΗΤΩ</text>
      </g>
      <rect x="${-252 * deroule - 12}" y="-92" width="24" height="184" rx="10" fill="#8a6a3e"/><rect x="${240 * deroule - 12}" y="-92" width="24" height="184" rx="10" fill="#8a6a3e"/>
    </g>
    <text x="360" y="790" text-anchor="middle" ${SANS} font-size="17" fill="#d9c49a" opacity="${entre(lt, 2.2, 0.6)}" letter-spacing="1">« Paul, prisonnier du Christ Jésus, à Philémon, le bien-aimé »</text>
    <!-- La chaîne qui se brise -->
    <g transform="translate(0 ${casse * 8})">
      ${[0, 1, 2, 3].map((k) => maillon(110 + k * 44 - casse * 30, 880 + Math.sin(k) * 3, k % 2 ? 90 : 0, k)).join("")}
      ${[0, 1, 2, 3].map((k) => maillon(478 + k * 44 + casse * 30, 880 + Math.sin(k) * 3, k % 2 ? 90 : 0, k + 1)).join("")}
      <g opacity="${1 - casse}">${maillon(360, 880, 90, 0)}</g>
      ${casse > 0 && casse < 1 ? Array.from({ length: 10 }, (_, i) => `<circle cx="${360 + Math.cos(i) * casse * 80}" cy="${880 + Math.sin(i * 1.7) * casse * 60}" r="3" fill="#ffd25a" opacity="${1 - casse}"/>`).join("") : ""}
    </g>`;
};
HUD.titre = (ctx) => {
  const a = entre(ctx.lt, 0.35, 0.7), b = entre(ctx.lt, 0.9, 0.7), c = entre(ctx.lt, 1.6, 0.7);
  return `${vignette("ti", 0.5)}
    <text x="360" y="${300 + (1 - a) * 20}" text-anchor="middle" ${SERIF} font-size="80" fill="#fff6df" opacity="${a}">Comme</text>
    <text x="360" y="${388 + (1 - b) * 20}" text-anchor="middle" ${SERIF} font-style="italic" font-size="80" fill="#f6c75a" opacity="${b}">un frère</text>
    <g opacity="${c}"><path d="M260 428h200" stroke="#f6c75a" stroke-width="2"/>
      <text x="360" y="466" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="3" fill="#f3e2c8">LETTRE À PHILÉMON</text></g>`;
};

// ---------------------------------------------------------------- 3. Le saviez-vous : le fer et le nom
SCENES.fer = (ctx) => {
  const t = ctx.t;
  const tF = ctx.fxDebut("fer"), tN = ctx.fxDebut("nom");
  const leve = entre(t, tF + 4.9, 1.0);
  const chaud = 1 - entre(t, tN - 0.4, 1.6) * 0.7;
  const nom = entre(t, tN + 0.2, 0.6);
  const lettres = `<text x="0" y="16" text-anchor="middle" ${SERIF} font-size="46" letter-spacing="6" fill="${teinte("#5a4a40", "#ffd27a", leve * chaud)}" stroke="${teinte("#3a2e28", "#ff6a1a", leve * chaud)}" stroke-width="2">FVG</text>`;
  return `<rect x="-160" y="-100" width="1040" height="1180" fill="#140e0b"/>
    ${murEnduit(-160, -100, 1040, 900, "#2e241e", "#241c17", 71)}
    <rect x="-160" y="800" width="1040" height="280" fill="#1c1511"/>
    ${brasero("fe", 360, 860, 1.5, t, 1)}
    <!-- Le fer à marquer -->
    <g transform="translate(${mix(300, 360, leve)} ${mix(740, 520, leve)}) rotate(${mix(28, -8, leve)})">
      <rect x="0" y="-7" width="260" height="14" rx="6" fill="#3a3533"/><rect x="200" y="-10" width="90" height="20" rx="8" fill="#6b4a2e"/>
      <g transform="translate(-58 0)"><rect x="-54" y="-30" width="108" height="60" rx="6" fill="${teinte("#3a3533", "#c84a1a", leve * chaud)}"/>${lettres}</g>
    </g>
    ${halo("fe-l", 300, 520, 160, "#ff7a2a", 0.5 * leve * chaud)}
    <g opacity="${nom}">
      <rect x="-160" y="-100" width="1040" height="1180" fill="#140e0b" opacity=".72"/>
      <rect x="110" y="380" width="500" height="150" rx="16" fill="#3a2a20" stroke="#f2b93a" stroke-width="4"/>
      <text x="360" y="478" text-anchor="middle" ${GREC} font-size="64" fill="#ffe7b8">Ὀνήσιμος</text>
      <text x="360" y="600" text-anchor="middle" ${SANS} font-size="26" fill="#d9c49a">Onésime</text>
      <text x="360" y="690" text-anchor="middle" ${SERIF} font-size="58" fill="#fff">« utile »</text>
    </g>`;
};
HUD.fer = (ctx) => {
  const tF = ctx.fxDebut("fer"), tN = ctx.fxDebut("nom");
  const a = entre(ctx.t, tF + 5.6, 0.5) * (1 - entre(ctx.t, tN, 0.4));
  return `${vignette("fe", 0.6)}
    <g opacity="${a}"><rect x="170" y="640" width="380" height="54" rx="27" fill="#2a1d16" stroke="#c99a52" stroke-width="2"/>
      <text x="360" y="675" text-anchor="middle" ${SANS} font-size="21" fill="#f3e2c8"><tspan font-weight="700" fill="#ffc96a">FVG</tspan>itivus : « fugitif »</text></g>`;
};

// ---------------------------------------------------------------- 4. Rome : la foule
SCENES.rome = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const insula = (x, w, etages, mur, ombre, graine) => {
    const h = etages * 92;
    let s = `<rect x="${x}" y="${790 - h}" width="${w}" height="${h}" fill="${mur}"/><rect x="${x + w - 26}" y="${790 - h}" width="26" height="${h}" fill="${ombre}" opacity=".6"/>
      <path d="M${x - 8} ${790 - h}h${w + 16}v-14h-${w + 16}z" fill="#9a4a2e"/>`;
    for (let e = 1; e < etages; e++) {
      const y = 790 - h + (e - 1) * 92 + 20;
      for (let k = 0; k < Math.floor(w / 62); k++) {
        const fx = x + 18 + k * 62, ouvert = hasard(graine + e * 7 + k) > 0.5;
        s += `<rect x="${fx}" y="${y}" width="30" height="44" rx="3" fill="#3a2a22"/>${ouvert ? "" : `<rect x="${fx}" y="${y}" width="15" height="44" fill="#7a5a3a"/><rect x="${fx + 15}" y="${y}" width="15" height="44" fill="#6b4c30"/>`}`;
      }
      if (e === 2) s += `<rect x="${x + 6}" y="${y + 56}" width="${w - 12}" height="8" fill="#6b4a30"/>${Array.from({ length: Math.floor(w / 16) }, (_, k) => `<rect x="${x + 10 + k * 16}" y="${y + 64}" width="3" height="18" fill="#6b4a30"/>`).join("")}`;
    }
    // Linge
    s += `<path d="M${x + 10} ${790 - h + 130}q${w / 2} 20 ${w - 20} 0" stroke="#4a3a2a" stroke-width="1.5" fill="none"/>${[0.25, 0.5, 0.7].map((v, k) => `<rect x="${x + 10 + (w - 20) * v - 9}" y="${790 - h + 138 + Math.sin(v * 3) * 6}" width="18" height="24" fill="${["#e9dcc3", "#c98a3e", "#6f87b3"][k]}" transform="rotate(${Math.sin(t * 2 + k) * 4} ${x + 10 + (w - 20) * v} ${790 - h + 136})"/>`).join("")}`;
    // Boutique au rez-de-chaussée
    s += `<path d="M${x + 14} 790v-70q${(w - 28) / 2} -26 ${w - 28} 0v70z" fill="#2e2018"/>
      <path d="M${x + 4} 716l${w - 8} 0l-14 26h-${w - 36}z" fill="${["#b5392b", "#3f7f86", "#c98a3e"][graine % 3]}"/>
      ${[0, 1, 2].map((k) => `<g transform="translate(${x + 34 + k * 26} 788)"><path d="M-9 0q-4 -32 9 -40q13 8 9 40z" fill="#b5673a"/></g>`).join("")}`;
    return s;
  };
  const gens2 = [["villageoise", 40, -12, -1], ["voisin", 560, 14, 1], ["timothee", 250, -10, -1], ["eunice", 720, 10, 1]];
  const fond = gens2.map(([qui, x0, v, sens], i) => place({ qui, pas: t * 4 + i * 2, brasAvant: 10 + Math.sin(t * 4 + i) * 10, bouche: "grave", yeux: yeuxDe(ctx, i + 20) }, x0 + lt * v * 2, 815, 0.48, sens)).join("");
  const gens = [["villageois", -40, 18, 1], ["creancier", 820, -20, -1], ["voisine", 120, 26, 1], ["ancien", 700, -14, -1], ["frere", 980, -30, -1], ["villageoise", -200, 22, 1], ["silvain", 460, -16, -1], ["soeur2", 300, 12, 1]];
  const foule = (prof) => gens.filter((g, i) => i % 2 === prof).map(([qui, x0, v, sens], i) => {
    const x = ((x0 + lt * v * 2 - X0) % (LARG + 200) + LARG + 200) % (LARG + 200) + X0 - 100;
    if (!prof && x > 60 && x < 640) return "";
    return place({ qui, pas: t * 4.4 + i, brasAvant: 10 + Math.sin(t * 4.4 + i) * 12, brasArriere: 10 - Math.sin(t * 4.4 + i) * 12, bouche: "grave", yeux: yeuxDe(ctx, i + prof * 5) }, x, prof ? 835 : 1000, prof ? 0.6 : 1.0, sens);
  }).join("");
  return `${ciel("ro", [[0, "#8fc2e2"], [0.6, "#d8e8ee"], [1, "#f4e6cc"]])}
    ${nuages(t, [[0, 90, 0.6, 5], [520, 60, 0.7, 4]], "#ffffff", "#e3ebf1")}
    <!-- L'aqueduc et un temple, au loin -->
    <g opacity=".75">${Array.from({ length: 16 }, (_, i) => `<path d="M${-160 + i * 66} 520v-120h66v120h-12q0 -60 -21 -60q-21 0 -21 60z" fill="#c9b694"/>`).join("")}<rect x="-160" y="392" width="1060" height="16" fill="#bfa984"/></g>
    <g transform="translate(560 470)"><path d="M-80 0h160l-80 -30z" fill="#e6dccb"/>${[-64, -40, -16, 16, 40, 64].map((x) => `<rect x="${x - 5}" y="0" width="10" height="56" fill="#efe9de"/>`).join("")}<rect x="-86" y="56" width="172" height="10" fill="#d6ccb8"/></g>
    ${insula(-170, 250, 5, "#d9a066", "#b8814e", 1)}${insula(90, 200, 4, "#e8c08a", "#c79c66", 2)}${insula(300, 230, 5, "#c98a5a", "#a86c40", 3)}${insula(540, 200, 4, "#e2b07a", "#c08d58", 4)}${insula(750, 180, 5, "#d49a6a", "#b07848", 5)}
    <!-- Trottoir et chaussée de basalte -->
    <rect x="-160" y="790" width="1040" height="40" fill="#bfae90"/>
    <rect x="-160" y="830" width="1040" height="250" fill="#5a5a60"/>
    ${Array.from({ length: 60 }, (_, i) => { const x = -160 + (i % 15) * 72 + (Math.floor(i / 15) % 2) * 36, y = 840 + Math.floor(i / 15) * 60; return `<path d="M${x} ${y + 10}l24 -8l34 6l6 30l-28 14l-32 -8z" fill="#6a6a72" stroke="#48484e" stroke-width="3"/>`; }).join("")}
    ${fond}${foule(1)}
    ${place({ qui: "onesime", objet: "baluchon", pas: t * 3.2, brasAvant: 30, brasArriere: 10, tete: Math.sin(t * 0.9) * 8, bouche: "grave", yeux: yeuxDe(ctx, 2), regard: Math.sin(t * 0.7) > 0.3 ? "haut" : undefined }, 200 + lt * 30, 950 - Math.abs(Math.sin(t * 3.2)) * 3, 1.0)}
    ${foule(0)}
    ${poussiere(t, 20, "#fff2d0", [0, 300, 720, 600], 4, 41)}`;
};
HUD.rome = () => vignette("ro", 0.32);

// ---------------------------------------------------------------- 5. Chez Paul : la maison louée, à Rome
function chezPaul(p, ctx, soir) {
  const t = ctx.t;
  return `${murEnduit(-160, -100, 1040, 980, teinte("#e2c9a2", "#6e5a48", soir), teinte("#cfb48a", "#5e4c3c", soir), 81)}
    ${[-130, 130, 390, 650].map((x) => `<rect x="${x}" y="300" width="200" height="260" fill="none" stroke="${teinte("#6b8a7a", "#3a4a44", soir)}" stroke-width="4"/><rect x="${x + 70}" y="380" width="60" height="100" fill="none" stroke="${teinte("#b5392b", "#5a2a24", soir)}" stroke-width="3" opacity=".6"/>`).join("")}
    <rect x="-160" y="590" width="1040" height="300" fill="${teinte("#5a6a64", "#2e3632", soir)}"/><path d="M-160 590h1040" stroke="#2c241c" stroke-width="8"/>
    <!-- Poutres -->
    <rect x="-160" y="110" width="1040" height="40" fill="#5a3d25"/>${[-120, 120, 360, 600, 840].map((x) => `<rect x="${x}" y="150" width="26" height="30" fill="#4a3220"/>`).join("")}
    <!-- Fenêtre : les toits de Rome -->
    <rect x="460" y="190" width="180" height="150" fill="${teinte("#a9d0ea", "#16224a", soir)}"/>
    ${soir > 0.5 ? `<circle cx="600" cy="230" r="15" fill="#f4efd8"/>` : `<circle cx="600" cy="230" r="18" fill="#fff4c2"/>`}
    <path d="M460 340v-40l30 -10v-20l40 10v20l50 -24l60 30v34z" fill="${teinte("#c98a5a", "#2a2840", soir)}"/>
    <path d="M452 182h196v14h-196zM452 336h196v14h-196z" fill="#4a3220"/><path d="M550 190v150" stroke="#4a3220" stroke-width="6"/>
    ${planches(-160, 890, 1040, 190, teinte("#7a5535", "#4a3322", soir), teinte("#5a3d25", "#38261a", soir), 90)}`;
}

SCENES.maison = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const arrive = entre(lt, 0.8, 3.8);
  const assis = entre(lt, 5.0, 0.6);
  const paulParle = ctx.ligneVoix && ctx.ligneVoix.voix === "paul";
  const lumiere = entre(t, ctx.ligneDebut(6) + 6.5, 2.0);
  // Chaîne entre la main de Paul et celle du soldat
  const chaine = Array.from({ length: 9 }, (_, i) => { const v = i / 8; const x = mix(498, 612, v), y = mix(826, 768, v) + Math.sin(v * Math.PI) * 40;
    return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="4.5" transform="rotate(${i % 2 ? 70 : -20} ${x.toFixed(1)} ${y.toFixed(1)})" fill="none" stroke="#8e8e8e" stroke-width="3.5"/>`; }).join("");
  const onesimeDebout = place({ qui: "onesime", objet: "baluchon", pas: arrive < 1 ? t * 3.4 : null, brasAvant: 26, brasArriere: 8, bouche: "grave", yeux: yeuxDe(ctx, 2), tete: 4 }, mix(-60, 250, arrive), 930, 1.0);
  const onesimeAssis = place({ qui: "onesime", assis: true, brasAvant: 30, brasArriere: 20, bouche: lumiere > 0.3 ? "sourire" : "grave", yeux: yeuxDe(ctx, 2), regard: "haut", tete: -6, larmes: lumiere > 0.2 && lumiere < 0.95, larmesT: t }, 250, 945, 1.0);
  return `${chezPaul("ma", ctx, 0)}
    <path d="M460 340L640 340L720 900L380 900z" fill="#fff3c8" opacity="${0.1 + lumiere * 0.1}"/>
    ${brasero("ma", 90, 890, 0.7, t, 0.8)}
    ${place({ qui: "soldat", objet: "lance", brasAvant: 20, brasArriere: 8, bouche: "grave", yeux: yeuxDe(ctx, 7), tete: -3 }, 650, 920, 1.05, -1)}
    <rect x="390" y="840" width="200" height="20" rx="5" fill="#7a5535"/><rect x="404" y="860" width="16" height="50" fill="#5a3d25"/><rect x="560" y="860" width="16" height="50" fill="#5a3d25"/>
    ${place({ qui: "paul", assis: true, brasAvant: paulParle ? 50 + Math.sin(t * 2.2) * 18 : 34, brasArriere: 4, bouche: boucheDe(ctx, "paul", "sourire"), yeux: yeuxDe(ctx, 3), tete: 4 }, 470, 935 + souffle(ctx, 1) * 0.5, 1.05, -1)}
    ${chaine}
    <g opacity="${1 - assis}">${onesimeDebout}</g><g opacity="${assis}">${onesimeAssis}</g>
    ${halo("ma-g", 360, 600, 500, "#fff0b0", 0.25 * lumiere)}
    ${poussiere(t, 22, "#fff2c8", [380, 340, 300, 520], 4, 51)}`;
};
HUD.maison = () => vignette("ma", 0.5);

// ---------------------------------------------------------------- 6. La lettre, le soir
SCENES.lettre = (ctx) => {
  const t = ctx.t;
  const paulParle = ctx.ligneVoix && ctx.ligneVoix.voix === "paul";
  const onesParle = ctx.ligneVoix && ctx.ligneVoix.voix === "deb";
  const ecrit = paulParle ? Math.sin(t * 8) * 6 : 0;
  const espoir = ctx.ligne.voix === "paul" ? entre(t, ctx.ligne.debut + 3.5, 2) : 0;
  return `${chezPaul("le", ctx, 1)}
    ${eclairage("le-l", LUMIERES.lampe, 1)}
    <!-- Le soldat somnole dans un coin -->
    ${eclaire("le-l", place({ qui: "soldat", assis: true, objet: "lance", brasAvant: 30, yeux: "fermes", bouche: "grave", tete: 14 + Math.sin(t * 0.8) * 3 }, 700, 930, 0.95, -1))}
    <!-- Table, lettre, lampe -->
    <ellipse cx="380" cy="905" rx="130" ry="14" fill="#000" opacity=".3"/>
    <rect x="270" y="800" width="230" height="20" rx="5" fill="#7a5535"/><rect x="284" y="820" width="16" height="82" fill="#5a3d25"/><rect x="470" y="820" width="16" height="82" fill="#5a3d25"/>
    <g transform="translate(300 786) rotate(-2)"><rect x="0" y="0" width="120" height="18" fill="#efe0bb"/>${[0, 1, 2].map((k) => `<path d="M8 ${5 + k * 4}h${100 - k * 20}" stroke="#7b6446" stroke-width="1.5"/>`).join("")}</g>
    <g transform="translate(450 790)"><rect x="-10" y="-10" width="20" height="12" rx="3" fill="#2a2a3a"/></g>
    ${lampeHuile("le", 430, 800, t, 0.85, 1.3)}
    ${eclaire("le-l", place({ qui: "paul", assis: true, objet: "plume", brasAvant: 74 + ecrit, bouche: boucheDe(ctx, "paul", "grave"), yeux: yeuxDe(ctx, 3), tete: paulParle ? 4 : 8 }, 210, 935 + souffle(ctx, 1) * 0.5, 1.08))}
    ${eclaire("le-l", place({ qui: "onesime", assis: true, brasAvant: 20, brasArriere: 14, bouche: onesParle ? boucheDe(ctx, "deb", "triste") : espoir > 0.4 ? "sourire" : "triste", sourcils: espoir > 0.4 ? "" : "triste", yeux: yeuxDe(ctx, 2), tete: onesParle ? -4 : 6 - espoir * 8, regard: espoir > 0.4 ? "haut" : undefined }, 560, 940 + souffle(ctx, 3) * 0.5, 1.02, -1))}
    ${poussiere(t, 18, "#ffd89a", [300, 560, 260, 300], 4, 61)}`;
};
HUD.lettre = () => `<rect width="720" height="1000" fill="#1a1838" opacity=".14"/>${vignette("le", 0.66)}`;

// ---------------------------------------------------------------- 7. « Mets-le sur mon compte »
SCENES.compte = (ctx) => {
  const t = ctx.t;
  const tC = ctx.fxDebut("compte");
  const dette = [0, 1, 2].map((i) => entre(t, tC + 0.4 + i * 0.6, 0.4));
  const passe = entre(t, tC + 3.4, 1.4);
  const signe = entre(t, tC + 5.3, 2.2);
  const sceau = entre(t, tC + 7.7, 0.35);
  const ligneDette = (i, y) => `<g opacity="${dette[i]}"><text x="0" y="${y + 8}" ${SERIF} font-size="30" fill="#ffb08a">${["un tort", "une dette", "une perte"][i]}</text><path d="M0 ${y + 18}h200" stroke="#8a7656" stroke-width="2" stroke-dasharray="4 5"/></g>`;
  const tablette = (x, titre, contenu, couleur) => `<g transform="translate(${x} 300)">
      <rect x="-18" y="-18" width="276" height="340" rx="12" fill="#7a5535"/><rect x="0" y="0" width="240" height="304" rx="6" fill="#3e3326"/>
      <rect x="6" y="6" width="228" height="292" rx="4" fill="#4e4130"/>
      <text x="120" y="48" text-anchor="middle" ${SERIF} font-size="30" fill="${couleur}">${titre}</text>
      <path d="M24 66h192" stroke="#8a7656" stroke-width="2"/>
      <g transform="translate(20 110)">${contenu}</g>
    </g>`;
  const lignesO = [0, 1, 2].map((i) => `<g transform="translate(${passe * 320} ${-passe * 20 + Math.sin(passe * Math.PI) * -40})" opacity="${1 - passe * 0.15}">${ligneDette(i, i * 54)}</g>`).join("");
  return `${planches(-160, -100, 1040, 1180, "#5d3f26", "#4a3019", 96)}
    ${halo("co", 360, 420, 620, "#ffc56b", 0.3)}
    ${tablette(30, "Onésime", passe < 1 ? lignesO : "", "#f2dfb8")}
    ${tablette(400, "Paul", passe >= 1 ? [0, 1, 2].map((i) => ligneDette(i, i * 54)).join("") : "", "#f6c75a")}
    ${passe > 0.98 ? `<g transform="translate(150 470)" opacity="${entre(t, tC + 4.9, 0.4)}"><circle r="34" fill="none" stroke="#7fbf7a" stroke-width="6"/><path d="M-16 0l10 12l20 -24" stroke="#7fbf7a" stroke-width="7" fill="none" stroke-linecap="round"/></g>` : ""}
    <path d="M285 450h100" stroke="#f6c75a" stroke-width="5" stroke-dasharray="10 8" opacity="${passe > 0 && passe < 1 ? 1 : 0}"/><path d="M380 438l18 12l-18 12z" fill="#f6c75a" opacity="${passe > 0 && passe < 1 ? 1 : 0}"/>
    <!-- La signature de Paul, de sa propre main -->
    <g transform="translate(80 700) rotate(-2)">
      <rect x="0" y="0" width="560" height="190" rx="6" fill="#ecdcb4"/>
      <defs><clipPath id="co-clip"><rect x="0" y="0" width="${560 * signe}" height="190"/></clipPath></defs>
      <g clip-path="url(#co-clip)">
        <text x="28" y="80" ${GREC} font-style="italic" font-size="32" fill="#2a1f50">ἐγὼ Παῦλος ἔγραψα</text>
        <text x="28" y="140" ${GREC} font-style="italic" font-size="32" fill="#2a1f50">τῇ ἐμῇ χειρί, ἐγὼ ἀποτίσω</text>
      </g>
      <g transform="translate(500 150) scale(${0.6 + sceau * 0.4})" opacity="${sceau}"><circle r="34" fill="#a3221a"/><circle r="26" fill="none" stroke="#c84a3a" stroke-width="3"/><text y="9" text-anchor="middle" ${SERIF} font-size="26" fill="#f6d0c0">Π</text></g>
    </g>
    <text x="360" y="945" text-anchor="middle" ${SANS} font-size="19" fill="#f3e2c8" opacity="${signe}">« Moi Paul, je l'écris de ma main : je paierai. »</text>`;
};
HUD.compte = () => vignette("co", 0.55);

// ---------------------------------------------------------------- 8. La route du retour
SCENES.route = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const x = 160 + lt * 22;
  return `${ciel("rt", [[0, "#79b6dc"], [0.55, "#cfe5ef"], [1, "#f4e8cc"]])}
    ${astre("rt", 600, 130, 36, "#fff6cf", "#fff1b8", 0.45)}
    ${nuages(t, [[20, 120, 0.7, 5], [420, 80, 0.8, 4], [760, 210, 0.5, 6, 0.85]], "#ffffff", "#e0e9f0")}
    ${oiseaux(t, 3, 220, "#5a4a3d", 30, 1)}
    ${montagne(520, 560, 620, 240, "#8a9cb8", "#eef2f8")}
    ${collines(560, 50, "#9cae84", 2)}
    ${collines(640, 30, "#86a06a", 5)}
    ${cypres(80, 640, 150, "#3a5a3a", "#557d4f", t, 1)}${cypres(120, 650, 110, "#3a5a3a", "#557d4f", t, 2)}
    ${olivier(640, 660, 0.7, t)}
    ${collines(720, 16, "#7a9660", 9)}
    <!-- La voie romaine -->
    <path d="M-160 900Q200 800 880 760V820Q300 860 -160 1000z" fill="#b9a988"/>
    ${Array.from({ length: 24 }, (_, i) => { const v = i / 23; const xx = mix(-160, 880, v), y = mix(950, 790, v) + Math.sin(v * 3) * 6; return `<path d="M${xx} ${y - 12 + v * 4}l${30 - v * 12} -2l${4 - v} ${24 - v * 8}l${-30 + v * 12} 2z" fill="#a89878" stroke="#8a7a5c" stroke-width="2"/>`; }).join("")}
    <rect x="-160" y="960" width="1040" height="120" fill="#8a9c62"/>
    ${herbes(980, 60, t, "#5d7a3f", "#f2c94c", 3)}
    <g transform="translate(560 830)"><rect x="-16" y="-100" width="32" height="100" rx="12" fill="#d6ccb8"/><text x="0" y="-62" text-anchor="middle" ${SERIF} font-size="13" fill="#7a6a50">M · P</text><text x="0" y="-44" text-anchor="middle" ${SERIF} font-size="14" fill="#7a6a50">XII</text><ellipse cx="0" cy="0" rx="24" ry="6" fill="#000" opacity=".2"/></g>
    ${place({ qui: "tychique", objet: "rouleau", pas: t * 4, brasAvant: 40, brasArriere: 8 + Math.sin(t * 4) * 10, bouche: "sourire", yeux: yeuxDe(ctx, 5), tete: -4 }, x + 170, 888 - Math.abs(Math.sin(t * 4)) * 3, 0.92)}
    ${place({ qui: "onesime", objet: "baluchon", pas: t * 4 + 1.5, brasAvant: 24, brasArriere: 10 + Math.sin(t * 4 + 1.5) * 10, bouche: "grave", yeux: yeuxDe(ctx, 2), sourcils: "triste", tete: 6 }, x, 905 - Math.abs(Math.sin(t * 4 + 1.5)) * 3, 0.95)}
    ${poussiere(t, 16, "#fff6dc", [0, 400, 720, 500], 3, 71)}`;
};
HUD.route = () => vignette("rt", 0.3);

// ---------------------------------------------------------------- 9. Chez Philémon : le retour
SCENES.porte = (ctx) => {
  const t = ctx.t;
  const tF = ctx.fxDebut("frappe"), tA = ctx.fxDebut("accueil");
  const frappe = t > tF + 1.0 && t < tF + 3.2 ? Math.max(0, Math.sin((t - tF) * 11)) : 0;
  const entre1 = entre(t, tF + 3.9, 1.6);
  const lit = t > tF + 6.5 && t < tA;
  const accueil = entre(t, tA + 4.6, 1.2);
  const ouvre = entre(t, tA + 5.4, 1.0);
  const oX = mix(800, 470, entre1) + ouvre * 18, pX = mix(300, 320, ouvre) + ouvre * 40;
  const colonne2 = (x) => colonne(x, 880, 560, 40, "#efe6d4", "#cfc1a5");
  return `${ciel("pt", [[0, "#8cc4e6"], [1, "#f6ead0"]], 380)}
    ${nuages(t, [[60, 80, 0.5, 4], [500, 120, 0.4, 5]], "#ffffff", "#e3ebf1")}
    <!-- Le péristyle : toits de tuiles tout autour -->
    <path d="M-160 330h1040v-60h-1040z" fill="#a85a35"/>${Array.from({ length: 32 }, (_, i) => `<path d="M${-160 + i * 34} 330q17 16 34 0" fill="#b8693e" stroke="#8a4524" stroke-width="2"/>`).join("")}
    ${murEnduit(-160, 330, 1040, 550, "#efe0c4", "#d9c4a0", 91)}
    <rect x="-160" y="640" width="1040" height="240" fill="#a5452f"/><path d="M-160 640h1040" stroke="#e6c25d" stroke-width="6"/>
    ${[-110, 150, 410].map((x) => `<rect x="${x}" y="420" width="180" height="180" fill="none" stroke="#a5452f" stroke-width="4"/><circle cx="${x + 90}" cy="510" r="30" fill="none" stroke="#3f7f86" stroke-width="3"/>`).join("")}
    <!-- Le portail, à droite -->
    <rect x="690" y="560" width="150" height="320" fill="#3a2a20"/><path d="M680 560h170" stroke="#5a3d25" stroke-width="14"/>
    <g transform="translate(${840 + frappe * 2} 570) scale(${1 - entre(t, tF + 3.6, 0.6) * 0.8} 1)"><path d="M0 0h-146v310h146z" fill="#6b4a30"/>${[0, 1, 2, 3].map((k) => `<path d="M${-130 + k * 36} 10v290" stroke="#55392a" stroke-width="3"/>`).join("")}<circle cx="-120" cy="160" r="7" fill="#c9a24a"/></g>
    ${colonne2(-60)}${colonne2(640)}
    ${dallage(880, 1080, "#d9c9a6", "#b8a47e")}
    <!-- Bassin (impluvium) -->
    <path d="M60 960h300l-20 40h-260z" fill="#b8a47e"/><rect x="80" y="966" width="260" height="20" fill="#7ab8d4"/>
    ${[0, 1, 2].map((k) => `<path d="M${120 + k * 70} ${974 + Math.sin(t * 2 + k) * 2}h30" stroke="#e8f6ff" stroke-width="2" opacity=".7"/>`).join("")}
    <!-- L'église réunie -->
    ${place({ qui: "apphia", assis: true, bouche: accueil > 0.3 ? "sourire" : "grave", yeux: yeuxDe(ctx, 11), brasAvant: 20, regard: accueil > 0.5 ? "haut" : undefined }, 120, 900, 0.88)}
    ${place({ qui: "voisin", bouche: accueil > 0.3 ? "sourire" : "grave", yeux: yeuxDe(ctx, 12), brasAvant: 10 }, 20, 875, 0.86)}
    ${entre1 <= 0 ? "" : place({ qui: "tychique", objet: "rouleau", brasAvant: lit ? 58 : 30, brasArriere: lit ? 44 : 8, bouche: lit ? "parle" : "sourire", yeux: yeuxDe(ctx, 13), tete: 4 }, mix(850, 650, entre1), 900, 0.95, -1)}
    ${place({ qui: "philemon", brasAvant: 18 + ouvre * 80, brasArriere: 10 + ouvre * 90, bouche: accueil > 0.2 ? "sourire" : "grave", sourcils: accueil > 0.2 ? "" : "triste", yeux: yeuxDe(ctx, 14), tete: -accueil * 4 }, pX, 925 + souffle(ctx, 2), 1.08)}
    ${entre1 <= 0 ? "" : place({ qui: "onesime", brasAvant: 12 + ouvre * 60, brasArriere: 6 + ouvre * 50, pas: entre1 > 0 && entre1 < 1 ? t * 4 : null, bouche: accueil > 0.4 ? "sourire" : "grave", sourcils: accueil > 0.4 ? "" : "triste", regard: accueil > 0.4 ? "haut" : "bas", larmes: accueil > 0.3, larmesT: t, yeux: yeuxDe(ctx, 2), tete: 10 - accueil * 12 }, oX, 925, 1.0, -1)}
    <g opacity="${frappe > 0.05 ? 1 : 0}" transform="translate(600 640) rotate(-8)"><text ${SANS} font-weight="800" font-size="36" fill="#fff" stroke="#3a2600" stroke-width="6" paint-order="stroke">Toc ! Toc !</text></g>
    ${poussiere(t, 24, "#fff2c8", [180, 380, 520, 500], 4, 81)}`;
};
HUD.porte = () => vignette("pt", 0.38);

// ---------------------------------------------------------------- 10. L'évêque Onésime, à Éphèse
SCENES.eveque = (ctx) => {
  const t = ctx.t, lt = ctx.lt;
  const nom = entre(lt, 4.0, 0.8);
  return `${murEnduit(-160, -100, 1040, 760, "#d6e0d4", "#bccabc", 101)}
    ${[-120, 110, 340, 570].map((x) => `<rect x="${x}" y="230" width="190" height="290" fill="none" stroke="#3f6a6a" stroke-width="5"/><path d="M${x + 95} 300q-30 30 0 60q30 -30 0 -60z" fill="#c9a24a" opacity=".5"/>`).join("")}
    <rect x="-160" y="560" width="1040" height="250" fill="#2f5a5a"/><path d="M-160 560h1040" stroke="#1c2e2e" stroke-width="10"/>
    <rect x="300" y="110" width="120" height="110" fill="#fff4d0"/><path d="M360 110v110M300 165h120" stroke="#7a5535" stroke-width="6"/>
    <path d="M300 220L420 220L560 900L150 900z" fill="#fff3c8" opacity=".16"/>
    ${dallage(810, 1080, "#d9c6a0", "#b49c74")}
    ${lampeHuile("ev1", 80, 556, t, 0.7, 0.6)}${lampeHuile("ev2", 620, 556, t, 0.7, 0.6)}
    ${place({ qui: "voisine", bouche: "sourire", yeux: yeuxDe(ctx, 11), brasAvant: 10 }, 720, 875, 0.9, -1)}
    ${place({ qui: "silvain", bouche: "sourire", yeux: yeuxDe(ctx, 12), brasAvant: 12 }, 600, 880, 0.92, -1)}
    ${place({ qui: "onesimeVieux", objet: "rouleau", brasAvant: 54, brasArriere: 36 + Math.sin(t * 1.4) * 16, bouche: "sourire", yeux: yeuxDe(ctx, 2), tete: 3 }, 220, 930 + souffle(ctx, 1), 1.1)}
    ${place({ qui: "soeur", assis: true, bouche: "sourire", yeux: yeuxDe(ctx, 8), brasAvant: 20, regard: "haut" }, 480, 965, 0.95, -1)}
    ${place({ qui: "enfant", bouche: "sourire", yeux: yeuxDe(ctx, 9), brasAvant: 10, regard: "haut" }, 640, 975, 0.6, -1)}
    ${poussiere(t, 26, "#fff4cf", [180, 260, 360, 600], 4, 91)}`;
};
HUD.eveque = (ctx) => {
  const a = entre(ctx.lt, 4.0, 0.8);
  return `${vignette("ev", 0.42)}<g opacity="${a}"><rect x="150" y="330" width="420" height="52" rx="26" fill="#1c2e2e" opacity=".88"/>
    <text x="360" y="364" text-anchor="middle" ${SANS} font-weight="600" font-size="21" fill="#f6e3b8">Onésime, évêque d'Éphèse ?</text></g>`;
};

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
