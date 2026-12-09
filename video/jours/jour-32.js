// Jour 32 — « La dette clouée » (Colossiens 2.14)

const SERIF = `font-family="DM Serif Display, Georgia, serif"`;
const SANS = `font-family="Inter, sans-serif"`;

function fondBrun() {
  return `<defs><radialGradient id="brun" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#4a3326"/><stop offset="1" stop-color="#1f1510"/></radialGradient></defs>
    <rect width="720" height="1000" fill="url(#brun)"/>`;
}

function murBriques(couleur = "#4b3a30", joint = "#33271f") {
  let s = `<rect width="720" height="1000" fill="${joint}"/>`;
  for (let r = 0; r < 26; r++) for (let c = -1; c < 8; c++) {
    const x = c * 100 + (r % 2) * 50, y = r * 40;
    s += `<rect x="${x + 3}" y="${y + 3}" width="94" height="34" rx="3" fill="${couleur}" opacity="${0.85 + ((r * 7 + c * 3) % 5) * 0.03}"/>`;
  }
  return s;
}

function maisons(soir) {
  const mur = soir ? "#e2cdb0" : "#f2e8d8", toit = soir ? "#a85a35" : "#c2683d";
  const m = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${mur}"/><path d="M${x - 8} ${y}h${w + 16}l-${w / 2 + 8} -${h * 0.35}z" fill="${toit}"/>
    <rect x="${x + w * 0.2}" y="${y + h * 0.3}" width="${w * 0.18}" height="${h * 0.22}" rx="3" fill="#5b4636"/><rect x="${x + w * 0.62}" y="${y + h * 0.3}" width="${w * 0.18}" height="${h * 0.22}" rx="3" fill="#5b4636"/>`;
  return m(20, 560, 130, 160) + m(160, 590, 110, 130) + m(-30, 640, 90, 120);
}

function decorRue(ctx, soir) {
  const ciel = soir ? ["#f0a868", "#f8d7a4"] : ["#9fd0e6", "#f6ead2"];
  return `<defs><linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ciel[0]}"/><stop offset="1" stop-color="${ciel[1]}"/></linearGradient></defs>
    <rect width="720" height="1000" fill="url(#ciel)"/>
    <circle cx="${soir ? 140 : 600}" cy="${soir ? 520 : 260}" r="${soir ? 60 : 46}" fill="${soir ? "#f4c06a" : "#fbe39a"}" opacity=".9"/>
    <path d="M0 640q180 -90 360 -40t360 -30v430H0z" fill="${soir ? "#c59f7a" : "#cdbb92"}"/>
    ${maisons(soir)}
    <!-- maison du débiteur, à droite -->
    <rect x="420" y="470" width="300" height="430" fill="${soir ? "#dcc4a3" : "#efe2cc"}"/>
    <path d="M405 470h330l-165 -90z" fill="${soir ? "#9c5231" : "#b85f36"}"/>
    <rect x="500" y="650" width="120" height="250" rx="8" fill="#6d4a2f"/><rect x="510" y="662" width="100" height="228" rx="6" fill="#80583a"/>
    <circle cx="595" cy="780" r="6" fill="#d9b35a"/>
    <rect x="450" y="540" width="50" height="60" rx="4" fill="#5b4636"/>
    <rect x="0" y="895" width="720" height="105" fill="${soir ? "#a88d6c" : "#c9b48d"}"/>
    ${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 95 + 6}" y="910" width="84" height="30" rx="6" fill="#00000010"/>`).join("")}`;
}

SCENES.titre = (ctx) => {
  const a = entre(ctx.t, 1.3, 0.5), clou = entre(ctx.t, 4.4, 0.25), choc = ctx.t > 4.65 && ctx.t < 4.9 ? Math.sin((ctx.t - 4.65) * 80) * 3 : 0;
  const q = entre(ctx.t, 2.2, 0.6);
  return `${fondBrun()}
    <g transform="translate(360 470) rotate(${-6 + choc * 0.3}) scale(${0.7 + a * 0.3})" opacity="${a}">
      <rect x="-230" y="-95" width="460" height="190" rx="10" fill="#f6c84c" stroke="#3a2600" stroke-width="7"/>
      <text y="-12" text-anchor="middle" ${SANS} font-weight="800" font-size="74" fill="#2b2b2b" letter-spacing="2">LA DETTE</text>
      <text y="68" text-anchor="middle" ${SANS} font-weight="800" font-size="74" fill="#2b2b2b" letter-spacing="2">CLOUÉE</text>
      <g transform="translate(0 ${-150 + clou * 60})" opacity="${clou}">
        <rect x="-7" y="-10" width="14" height="70" rx="3" fill="#8e8e8e"/><ellipse cx="0" cy="-10" rx="22" ry="8" fill="#6f6f6f"/>
      </g>
    </g>
    <text x="360" y="690" text-anchor="middle" ${SERIF} font-style="italic" font-size="38" fill="#f1e4c8" opacity="${q}">« … en le clouant à la croix »</text>`;
};

SCENES.grec = (ctx) => {
  const a = entre(ctx.lt, 0.3, 0.5), b = entre(ctx.lt, 2.6, 0.5), c = entre(ctx.lt, 4.4, 0.5);
  return `${fondBrun()}
    <g opacity="${a}">
      <rect x="110" y="300" width="500" height="150" rx="14" fill="#5a3a26" stroke="#c99a52" stroke-width="5"/>
      <text x="360" y="398" text-anchor="middle" ${SERIF} font-size="74" fill="#f6dfb0">χειρόγραφον</text>
      <text x="360" y="500" text-anchor="middle" ${SERIF} font-style="italic" font-size="32" fill="#e6cfa4">cheirographon</text>
    </g>
    <g opacity="${b}">
      <text x="230" y="600" text-anchor="middle" ${SERIF} font-size="52" fill="#f6c75a">χείρ</text>
      <text x="230" y="640" text-anchor="middle" ${SANS} font-size="22" fill="#e9dcc3">la main</text>
      <text x="360" y="600" text-anchor="middle" ${SANS} font-size="40" fill="#c99a52">+</text>
      <text x="490" y="600" text-anchor="middle" ${SERIF} font-size="52" fill="#f6c75a">γράφω</text>
      <text x="490" y="640" text-anchor="middle" ${SANS} font-size="22" fill="#e9dcc3">écrire</text>
    </g>
    <text x="360" y="740" text-anchor="middle" ${SERIF} font-style="italic" font-size="38" fill="#fff" opacity="${c}">un écrit de la main</text>`;
};

SCENES.papier = (ctx) => {
  const lignes = [0, 1, 2, 3, 4, 5].map((i) => {
    const p = entre(ctx.lt, 1.6 + i * 0.5, 0.5);
    const y = 560 + i * 42, w = i === 5 ? 180 : 300;
    return `<path d="M210 ${y}q20 -8 40 0t40 0t40 0t40 0t40 0t40 0t40 0" transform="scale(${w / 300} 1) translate(${(210 * (300 / w - 1)).toFixed(1)} 0)" stroke="#5c4632" stroke-width="3.5" fill="none" stroke-dasharray="320" stroke-dashoffset="${320 * (1 - p)}"/>`;
  }).join("");
  const sig = entre(ctx.lt, 5.0, 1.4);
  const titre = entre(ctx.lt, 0.5, 0.6);
  // la plume suit la signature
  const px = 330 + sig * 170, py = 860 - Math.sin(sig * 12) * 8;
  return `<rect width="720" height="1000" fill="#5d3f26"/>
    ${Array.from({ length: 9 }, (_, i) => `<rect x="0" y="${i * 120}" width="720" height="4" fill="#4a3019"/>`).join("")}
    <g transform="rotate(-3 360 620)">
      <rect x="160" y="300" width="400" height="620" rx="8" fill="#f1e2bd"/><rect x="160" y="300" width="400" height="620" rx="8" fill="none" stroke="#d1b885" stroke-width="4"/>
      <text x="360" y="380" text-anchor="middle" ${SERIF} font-style="italic" font-size="34" fill="#4b3420" opacity="${titre}">Je reconnais devoir</text>
      <text x="360" y="440" text-anchor="middle" ${SERIF} font-size="44" fill="#7a2c1d" opacity="${entre(ctx.lt, 1.0, 0.6)}">cent deniers</text>
      <path d="M200 475h320" stroke="#c7ad7c" stroke-width="2"/>
      ${lignes}
      <path d="M330 860q14 -30 26 -2t28 -6q10 -26 22 2t30 -4q14 -12 28 4t36 -6" stroke="#22224a" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="300" stroke-dashoffset="${300 * (1 - sig)}"/>
      <text x="200" y="870" ${SANS} font-size="18" fill="#7d6648">signé de ma main :</text>
    </g>
    <g transform="translate(${px} ${py}) rotate(-30)" opacity="${entre(ctx.lt, 4.6, 0.4) * (1 - entre(ctx.lt, 6.8, 0.4))}">
      <path d="M0 0l70 -150q10 14 -2 34z" fill="#f4efe2" stroke="#b9ad92" stroke-width="2"/>
    </g>`;
};

SCENES.maison = (ctx) => {
  return `${decorRue(ctx, false)}
    ${place({ qui: "debiteur", objet: "papier", brasAvant: 55, tete: 6, bouche: boucheDe(ctx, "deb", "triste"), yeux: yeuxDe(ctx, 1), sourcils: "triste" }, 260, 930 + souffle(ctx), 1.25)}`;
};

SCENES.porte = (ctx) => {
  const frappe = ctx.lt < 3.2 ? Math.max(0, Math.sin(ctx.lt * 11)) : 0;
  const arrive = entre(ctx.lt, 0, 0.9);
  const toc = ctx.lt > 0.2 && ctx.lt < 3.2 ? 1 : 0;
  return `${decorRue(ctx, true)}
    ${place({ qui: "creancier", brasAvant: 95 + frappe * 25, bouche: "grave", yeux: yeuxDe(ctx, 2), sourcils: "triste" }, 700 - arrive * 30, 930, 1.18, -1)}
    <g opacity="${toc}" transform="translate(470 620) rotate(-8)">
      <text ${SANS} font-weight="800" font-size="40" fill="#fff" stroke="#3a2600" stroke-width="6" paint-order="stroke">Toc ! Toc !</text>
    </g>
    ${place({ qui: "debiteur", objet: "papier", brasAvant: 50, bouche: boucheDe(ctx, "deb", "o"), yeux: yeuxDe(ctx, 1, "surpris"), sourcils: "triste", tete: -4 }, 220, 930 + souffle(ctx), 1.25)}`;
};

SCENES.prison = (ctx) => {
  const flamme = 1 + Math.sin(ctx.t * 13) * 0.06 + Math.sin(ctx.t * 7) * 0.05;
  const ecrit = boucheDe(ctx, "paul") === "parle" ? Math.sin(ctx.t * 9) * 6 : 0;
  return `${murBriques()}
    <rect x="470" y="250" width="110" height="90" fill="#151010"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${484 + i * 26}" y="250" width="9" height="90" fill="#d9d9d9"/>`).join("")}
    <path d="M470 340h110l90 560h-420z" fill="#f6e7b8" opacity=".14"/>
    <rect x="0" y="880" width="720" height="120" fill="#2a201a"/>
    <radialGradient id="halo"><stop offset="0" stop-color="#ffcf6a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf6a" stop-opacity="0"/></radialGradient>
    <circle cx="600" cy="690" r="${170 * flamme}" fill="url(#halo)"/>
    <rect x="380" y="760" width="320" height="22" rx="6" fill="#6b4a2e"/><rect x="400" y="782" width="18" height="110" fill="#5a3c24"/><rect x="662" y="782" width="18" height="110" fill="#5a3c24"/>
    <g transform="rotate(-4 470 740)"><rect x="410" y="728" width="140" height="34" rx="4" fill="#f1e2bd"/>
      ${[0, 1, 2].map((i) => `<path d="M420 ${737 + i * 8}h${110 - i * 20}" stroke="#7b6446" stroke-width="2"/>`).join("")}</g>
    <rect x="592" y="712" width="18" height="48" rx="4" fill="#efe4cf"/>
    <path d="M601 ${712 - 26 * flamme}q-12 18 0 26q12 -8 0 -26z" fill="#ffb02e"/>
    ${place({ qui: "paul", assis: true, brasAvant: 72 + ecrit, objet: "plume", bouche: boucheDe(ctx, "paul", "grave"), yeux: yeuxDe(ctx, 3) }, 270, 930 + souffle(ctx, 1) * 0.6, 1.2)}
    ${Array.from({ length: 8 }, (_, i) => `<ellipse cx="${330 + i * 22}" cy="${928 - (i % 2) * 2}" rx="11" ry="6" fill="none" stroke="#9c9c9c" stroke-width="4"/>`).join("")}`;
};

SCENES.croix = (ctx) => {
  const tClou = ctx.fxDebut("clou"), tEff = ctx.fxDebut("efface");
  const arrive = entre(ctx.t, tClou - 0.2, 0.9);
  const clou = entre(ctx.t, tClou + 1.4, 0.3);
  const choc = ctx.t > tClou + 1.7 && ctx.t < tClou + 2.0 ? Math.sin((ctx.t - tClou) * 90) * 4 : 0;
  const ecriteau = ctx.lt < 7 ? 0.5 + 0.5 * Math.sin(ctx.lt * 4) : 0;
  const lignes = [0, 1, 2, 3, 4].map((i) => {
    const o = 1 - entre(ctx.t, tEff + 0.6 + i * 0.55, 0.45);
    return `<path d="M-78 ${-8 + i * 22}h${i === 4 ? 90 : 156}" stroke="#5c4632" stroke-width="5" stroke-linecap="round" opacity="${o}"/>`;
  }).join("");
  const paye = entre(ctx.t, tEff + 4.6, 0.35);
  return `<defs><linearGradient id="soir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d4d7a"/><stop offset=".55" stop-color="#e98f5f"/><stop offset="1" stop-color="#f6c98a"/></linearGradient></defs>
    <rect width="720" height="1000" fill="url(#soir)"/>
    <circle cx="560" cy="720" r="90" fill="#ffd38a" opacity=".85"/>
    <path d="M0 860q200 -150 360 -150t360 150v140H0z" fill="#4a2f2a"/>
    <g transform="translate(${choc} 0)">
      <rect x="338" y="260" width="44" height="560" rx="6" fill="#7a5233"/><rect x="200" y="380" width="320" height="40" rx="6" fill="#7a5233"/>
      <rect x="338" y="260" width="12" height="560" fill="#8d6340"/>
      <g transform="translate(360 300)">
        <rect x="-80" y="-34" width="160" height="56" rx="4" fill="#efe2c3" stroke="${ecriteau ? "#f6c75a" : "#c9b48d"}" stroke-width="${3 + ecriteau * 5}"/>
        <text y="-9" text-anchor="middle" ${SANS} font-weight="700" font-size="12" fill="#5c4632">JÉSUS DE NAZARETH,</text>
        <text y="9" text-anchor="middle" ${SANS} font-weight="700" font-size="12" fill="#5c4632">ROI DES JUIFS</text>
      </g>
      <g transform="translate(360 ${560 + (1 - arrive) * 500}) rotate(${(1 - arrive) * 25 - 3})" opacity="${arrive}">
        <rect x="-100" y="-90" width="200" height="200" rx="6" fill="#f1e2bd" stroke="#d1b885" stroke-width="4"/>
        <text y="-38" text-anchor="middle" ${SERIF} font-style="italic" font-size="24" fill="#4b3420">nos dettes</text>
        ${lignes}
        <g transform="translate(0 40) rotate(-14)" opacity="${paye}">
          <rect x="-86" y="-34" width="172" height="68" rx="8" fill="none" stroke="#c0392b" stroke-width="6"/>
          <text y="16" text-anchor="middle" ${SANS} font-weight="900" font-size="46" fill="#c0392b" letter-spacing="3">PAYÉ</text>
        </g>
        <g transform="translate(0 ${-118 + clou * 26})" opacity="${entre(ctx.t, tClou + 1.0, 0.2)}">
          <rect x="-6" y="-4" width="12" height="30" rx="3" fill="#8e8e8e"/><ellipse cx="0" cy="-4" rx="17" ry="6" fill="#6f6f6f"/>
        </g>
      </g>
    </g>`;
};

SCENES.liberte = (ctx) => {
  const leve = entre(ctx.lt, 1.0, 0.8);
  const oiseaux = [0, 1, 2].map((i) => { const x = (ctx.t * 40 + i * 180) % 820 - 60, y = 300 + i * 40 + Math.sin(ctx.t * 2 + i) * 8;
    return `<path d="M${x} ${y}q10 -10 20 0q10 -10 20 0" stroke="#5b4a3d" stroke-width="3" fill="none"/>`; }).join("");
  return `<defs><linearGradient id="matin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0ef"/><stop offset="1" stop-color="#fff1d0"/></linearGradient></defs>
    <rect width="720" height="1000" fill="url(#matin)"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M560 620L${i * 110 - 100} 0" stroke="#fff3c4" stroke-width="40" opacity=".18"/>`).join("")}
    <circle cx="560" cy="620" r="80" fill="#ffd66e"/>
    ${oiseaux}
    <path d="M0 700q200 -80 380 -30t340 -20v350H0z" fill="#b9c98f"/>
    <path d="M0 790q260 -50 720 -10v220H0z" fill="#9fb873"/>
    ${maisons(false)}
    ${place({ qui: "debiteur", objet: "papierBarre", brasAvant: 60 + leve * 80, brasArriere: leve * 120, bouche: boucheDe(ctx, "deb", "sourire"), yeux: yeuxDe(ctx, 1) }, 330, 940 + souffle(ctx) - leve * 6, 1.28)}`;
};

SCENES.fin = (ctx) => {
  const a = entre(ctx.lt, 0.4, 0.6), b = entre(ctx.lt, 1.1, 0.8);
  const c = entre(ctx.t, ctx.ligne.fin + 0.2, 0.6);
  const q = TL.question;
  // Coupe la question en lignes d'environ 24 caractères
  const mots = q.split(" "), lignes = []; let cur = "";
  for (const m of mots) { if ((cur + " " + m).trim().length > 24 && cur) { lignes.push(cur); cur = m; } else cur = (cur + " " + m).trim(); }
  if (cur) lignes.push(cur);
  const y0 = 560 - lignes.length * 30;
  return `<rect width="720" height="1280" fill="#fbf6ea"/>
    <text x="360" y="${y0 - 70}" text-anchor="middle" ${SANS} font-weight="700" font-size="20" letter-spacing="4" fill="#c88c1a" opacity="${a}">ET VOUS ?</text>
    ${lignes.map((l, i) => `<text x="360" y="${y0 + i * 62}" text-anchor="middle" ${SERIF} font-size="52" fill="#024542" opacity="${b}">${l}</text>`).join("")}
    <g opacity="${c}" transform="translate(360 ${y0 + lignes.length * 62 + 90})">
      <rect x="-210" y="-28" width="420" height="56" rx="28" fill="#03615d"/>
      <path d="M-178 8q-10 -12 0 -26q2 10 8 12q2 -8 -2 -14q14 8 8 24q-6 10 -14 4z" fill="#f6c75a"/>
      <text x="14" y="7" text-anchor="middle" ${SANS} font-weight="600" font-size="20" fill="#fff">Prenez un moment pour y répondre</text>
    </g>`;
};
