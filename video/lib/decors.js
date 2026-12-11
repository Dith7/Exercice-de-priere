// Bibliothèque de décors pour « Parole en Scène » : ciels, nuages, collines, mer, maisons, arbres, lumières.
// Tout est dessiné sur une zone plus large que l'écran (de -160 à 880 en x, jusqu'à 1080 en y)
// pour que la caméra puisse se déplacer sans montrer de bord.
// Chaque fonction qui crée un dégradé reçoit un préfixe `p` : deux scènes affichées en fondu n'ont ainsi pas les mêmes id.

const X0 = -160, X1 = 880, LARG = X1 - X0;
/** Hasard reproductible : même graine, même valeur, à chaque image. */
const hasard = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mix = (a, b, u) => a + (b - a) * u;
/** Mélange de deux couleurs #rrggbb. */
function teinte(c1, c2, u) {
  const a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
  const r = Math.round(mix(a >> 16, b >> 16, u)), g = Math.round(mix((a >> 8) & 255, (b >> 8) & 255, u)), bl = Math.round(mix(a & 255, b & 255, u));
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}

/** Ciel en dégradé vertical. arrets = [[position, couleur], ...] */
function ciel(p, arrets, bas = 1080) {
  return `<defs><linearGradient id="${p}-ciel" x1="0" y1="0" x2="0" y2="1">${arrets.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs>
    <rect x="${X0}" y="-100" width="${LARG}" height="${bas + 100}" fill="url(#${p}-ciel)"/>`;
}

/** Halo lumineux doux (soleil, lune, lampe). */
function halo(p, x, y, r, couleur, force = 0.6) {
  return `<defs><radialGradient id="${p}-halo-${Math.round(x)}-${Math.round(y)}"><stop offset="0" stop-color="${couleur}" stop-opacity="${force}"/><stop offset=".45" stop-color="${couleur}" stop-opacity="${force * 0.35}"/><stop offset="1" stop-color="${couleur}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="${x}" cy="${y}" r="${r}" fill="url(#${p}-halo-${Math.round(x)}-${Math.round(y)})"/>`;
}

/** Soleil ou lune avec halo. */
function astre(p, x, y, r, couleur, haloCouleur, force = 0.55) {
  return `${halo(p, x, y, r * 4.2, haloCouleur, force)}<circle cx="${x}" cy="${y}" r="${r}" fill="${couleur}"/>`;
}

function lune(p, x, y, r = 34) {
  return `${halo(p, x, y, r * 5, "#cfe0ff", 0.35)}<circle cx="${x}" cy="${y}" r="${r}" fill="#f4efd8"/>
    <circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.18}" fill="#ddd5b8"/><circle cx="${x + r * 0.28}" cy="${y + r * 0.3}" r="${r * 0.12}" fill="#ddd5b8"/><circle cx="${x + r * 0.1}" cy="${y - r * 0.45}" r="${r * 0.08}" fill="#ddd5b8"/>`;
}

/** Étoiles qui scintillent. */
function etoiles(t, n = 70, hMax = 560, force = 1) {
  return Array.from({ length: n }, (_, i) => {
    const x = X0 + hasard(i) * LARG, y = -60 + hasard(i + 99) * (hMax + 60), r = 0.8 + hasard(i + 7) * 1.8;
    const sc = 0.55 + 0.45 * Math.sin(t * (1.5 + hasard(i + 3) * 2) + i);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fffbe8" opacity="${(sc * force).toFixed(2)}"/>`;
  }).join("");
}

/** Un nuage moelleux (plusieurs bosses + ombre dessous). */
function nuage(x, y, s, couleur = "#ffffff", ombre = "#dfe6ee", op = 0.95) {
  return `<g transform="translate(${x.toFixed(1)} ${y}) scale(${s})" opacity="${op}">
    <ellipse cx="0" cy="10" rx="120" ry="26" fill="${ombre}"/>
    <circle cx="-62" cy="-4" r="34" fill="${couleur}"/><circle cx="-16" cy="-26" r="48" fill="${couleur}"/><circle cx="40" cy="-14" r="40" fill="${couleur}"/><circle cx="84" cy="2" r="28" fill="${couleur}"/>
    <ellipse cx="6" cy="4" rx="112" ry="22" fill="${couleur}"/>
    <path d="M-90 12q90 18 186 0" stroke="${ombre}" stroke-width="6" fill="none" opacity=".7"/>
  </g>`;
}

/** Nuages qui dérivent lentement. */
function nuages(t, liste, couleur, ombre) {
  return liste.map(([x, y, s, v, op], i) => {
    const xx = ((x + t * (v || 6) - X0) % (LARG + 400) + LARG + 400) % (LARG + 400) + X0 - 200;
    return nuage(xx, y, s, couleur, ombre, op ?? 0.95);
  }).join("");
}

/** Ligne de collines : profil sinueux reproductible, rempli jusqu'en bas. */
function collines(y, amplitude, couleur, graine = 1, bas = 1080, pas = 40) {
  let d = `M${X0} ${bas}L${X0} ${y}`;
  for (let x = X0; x <= X1 + pas; x += pas) {
    const h = Math.sin(x * 0.006 + graine) * amplitude + Math.sin(x * 0.017 + graine * 3) * amplitude * 0.35 + (hasard(Math.round(x / pas) + graine * 50) - 0.5) * amplitude * 0.15;
    d += `L${x} ${(y - h).toFixed(1)}`;
  }
  return `<path d="${d}L${X1 + pas} ${bas}z" fill="${couleur}"/>`;
}

/** Montagne avec sommet enneigé (l'Olympe, vu de Thessalonique). */
function montagne(x, y, l, h, couleur, neige = "#f3f4f6") {
  return `<path d="M${x - l / 2} ${y}L${x - l * 0.12} ${y - h * 0.86}L${x} ${y - h}L${x + l * 0.18} ${y - h * 0.8}L${x + l / 2} ${y}z" fill="${couleur}"/>
    <path d="M${x - l * 0.12} ${y - h * 0.86}L${x} ${y - h}L${x + l * 0.18} ${y - h * 0.8}L${x + l * 0.1} ${y - h * 0.74}L${x + l * 0.03} ${y - h * 0.8}L${x - l * 0.05} ${y - h * 0.72}z" fill="${neige}" opacity=".9"/>`;
}

/** Mer avec reflets qui scintillent. */
function mer(p, y, t, haut = "#3d8fb0", bas = "#2a6f8f", reflet = "#e8f6ff") {
  let s = `<defs><linearGradient id="${p}-mer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${haut}"/><stop offset="1" stop-color="${bas}"/></linearGradient></defs>
    <rect x="${X0}" y="${y}" width="${LARG}" height="${1080 - y}" fill="url(#${p}-mer)"/>`;
  for (let i = 0; i < 46; i++) {
    const yy = y + 6 + hasard(i + 400) * 220, x = X0 + hasard(i + 500) * LARG + Math.sin(t * 0.8 + i) * 12;
    const w = 14 + hasard(i + 600) * 40 * (0.5 + (yy - y) / 220), o = 0.25 + 0.35 * Math.max(0, Math.sin(t * 2 + i * 1.7));
    s += `<path d="M${x.toFixed(1)} ${yy.toFixed(1)}h${w.toFixed(1)}" stroke="${reflet}" stroke-width="${(1.5 + (yy - y) / 90).toFixed(1)}" stroke-linecap="round" opacity="${o.toFixed(2)}"/>`;
  }
  return s;
}

/** Bateau marchand à voile carrée, qui tangue. */
function bateau(x, y, s, t, voile = "#efe2c4", coque = "#6b4426", graine = 0) {
  const r = Math.sin(t * 1.3 + graine) * 2.2, dy = Math.sin(t * 1.1 + graine) * 2.5;
  return `<g transform="translate(${x} ${y + dy}) scale(${s}) rotate(${r})">
    <path d="M-110 0q110 26 220 0l-18 34q-92 14 -184 0z" fill="${coque}"/>
    <path d="M-104 6q104 22 208 0" stroke="#3f2715" stroke-width="4" fill="none"/>
    <path d="M110 0q24 -18 30 -42" stroke="${coque}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <circle cx="142" cy="-44" r="6" fill="${coque}"/>
    <rect x="-4" y="-170" width="8" height="172" fill="#4a3019"/>
    <path d="M-70 -160h140" stroke="#4a3019" stroke-width="6" stroke-linecap="round"/>
    <path d="M-66 -156q66 -10 132 0q8 50 -4 110q-62 10 -124 0q-12 -60 -4 -110z" fill="${voile}"/>
    <path d="M-60 -116q60 -6 120 0M-62 -80q62 -6 124 0" stroke="#d6c49e" stroke-width="3" fill="none"/>
    <path d="M0 -170L-104 0M0 -170L104 0" stroke="#4a3019" stroke-width="1.6" opacity=".7"/>
    <path d="M4 -178l22 6l-22 6z" fill="#b5392b"/>
  </g>`;
}

/** Maison grecque : murs enduits, toit de tuiles, fenêtres, porte ; ombre sur un côté. */
function maison(x, y, w, h, o = {}) {
  const mur = o.mur || "#efe3cc", ombre = o.ombreMur || "#d9c6a6", toit = o.toit || "#b75f37", tuile = o.tuile || "#93482a";
  const hautToit = o.toitPlat ? 10 : Math.min(w * 0.28, 70);
  const toitSvg = o.toitPlat
    ? `<rect x="${x - 6}" y="${y - 10}" width="${w + 12}" height="12" fill="${ombre}"/>`
    : `<path d="M${x - 12} ${y + 2}L${x + w / 2} ${y - hautToit}L${x + w + 12} ${y + 2}z" fill="${toit}"/>` +
      Array.from({ length: Math.max(2, Math.floor(w / 18)) }, (_, i) => {
        const xx = x - 8 + (i + 0.5) * ((w + 16) / Math.max(2, Math.floor(w / 18)));
        return `<path d="M${xx.toFixed(1)} ${y}L${mix(xx, x + w / 2, 0.92).toFixed(1)} ${(y - hautToit * 0.92).toFixed(1)}" stroke="${tuile}" stroke-width="2" opacity=".55"/>`;
      }).join("") + `<path d="M${x - 14} ${y + 3}h${w + 28}" stroke="${tuile}" stroke-width="5" stroke-linecap="round"/>`;
  const fenetres = (o.fenetres ?? 2) > 0
    ? Array.from({ length: o.fenetres ?? 2 }, (_, i) => {
        const fx = x + w * ((i + 1) / ((o.fenetres ?? 2) + 1)) - 9, fy = y + h * 0.22;
        const allume = o.allume ? `<rect x="${fx}" y="${fy}" width="18" height="24" rx="2" fill="#ffcd6b" opacity="${o.allume}"/>` : "";
        return `<rect x="${fx}" y="${fy}" width="18" height="24" rx="2" fill="#4c3a2c"/>${allume}<path d="M${fx - 3} ${fy + 26}h24" stroke="${ombre}" stroke-width="3"/>`;
      }).join("")
    : "";
  const porte = o.porte === false ? "" : `<path d="M${x + w * 0.5 - 13} ${y + h}v-40q13 -12 26 0v40z" fill="#6b4a30"/>`;
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${mur}"/>
    <rect x="${x + w * 0.72}" y="${y}" width="${w * 0.28}" height="${h}" fill="${ombre}" opacity=".55"/>
    <rect x="${x}" y="${y + h - 8}" width="${w}" height="8" fill="${ombre}"/>
    ${toitSvg}${fenetres}${porte}
  </g>`;
}

/** Cyprès : flamme sombre élancée, avec reflets. */
function cypres(x, y, h, couleur = "#2f4a32", clair = "#41623f", t = 0, graine = 0) {
  const b = Math.sin(t * 0.9 + graine) * h * 0.012;
  const w = h * 0.16;
  return `<g>
    <rect x="${x - 3}" y="${y - h * 0.08}" width="6" height="${h * 0.08 + 2}" fill="#4a3322"/>
    <path d="M${x} ${y - h}q${w * 0.9 + b} ${h * 0.35} ${w} ${h * 0.7}q${-w * 0.1} ${h * 0.2} ${-w} ${h * 0.25}q${-w * 0.9} ${-h * 0.05} ${-w} ${-h * 0.25}q${w * 0.1 + b} ${-h * 0.35} ${w} ${-h * 0.7}z" fill="${couleur}"/>
    <path d="M${x} ${y - h * 0.92}q${-w * 0.6 + b} ${h * 0.4} ${-w * 0.7} ${h * 0.8}" stroke="${clair}" stroke-width="${w * 0.35}" fill="none" stroke-linecap="round" opacity=".55"/>
  </g>`;
}

/** Olivier : tronc tordu et feuillage argenté en touffes. */
function olivier(x, y, s = 1, t = 0, feuille = "#7d9461", clair = "#a8bb8a", tronc = "#6b5640") {
  const v = Math.sin(t * 1.1 + x) * 2;
  const touffes = [[-50, -120, 42], [0, -150, 52], [52, -122, 44], [-24, -100, 36], [30, -96, 38], [-78, -92, 28], [78, -94, 28]];
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-10 0q-6 -40 4 -70q-30 -20 -40 -40M-2 -70q20 -30 46 -40M-4 -70q2 -40 -4 -70" stroke="${tronc}" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M-12 0q-2 -36 8 -66" stroke="#4f3e2d" stroke-width="5" fill="none" opacity=".6"/>
    <g transform="translate(${v} 0)">
      ${touffes.map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="${r}" ry="${r * 0.72}" fill="${feuille}"/>`).join("")}
      ${touffes.map(([a, b, r]) => `<ellipse cx="${a - r * 0.25}" cy="${b - r * 0.25}" rx="${r * 0.55}" ry="${r * 0.32}" fill="${clair}" opacity=".7"/>`).join("")}
    </g>
  </g>`;
}

/** Herbes et petites fleurs au premier plan. */
function herbes(y, n, t, couleur = "#5d7a3f", fleur = null, graine = 0) {
  return Array.from({ length: n }, (_, i) => {
    const x = X0 + hasard(i + graine) * LARG, h = 14 + hasard(i + graine + 30) * 26, v = Math.sin(t * 1.6 + i) * 3;
    const f = fleur && hasard(i + graine + 60) > 0.6 ? `<circle cx="${(x + v).toFixed(1)}" cy="${(y - h).toFixed(1)}" r="4" fill="${fleur}"/>` : "";
    return `<path d="M${x.toFixed(1)} ${y}q${(v - 4).toFixed(1)} ${-h / 2} ${v.toFixed(1)} ${-h}M${(x + 6).toFixed(1)} ${y}q${(v + 6).toFixed(1)} ${-h / 2} ${(v + 10).toFixed(1)} ${(-h * 0.8).toFixed(1)}" stroke="${couleur}" stroke-width="3" fill="none" stroke-linecap="round"/>${f}`;
  }).join("");
}

/** Pavage en perspective (dalles de pierre). */
function dallage(yHaut, yBas, couleur = "#cdb791", joint = "#a8916c", fuite = 360) {
  let s = `<rect x="${X0}" y="${yHaut}" width="${LARG}" height="${yBas - yHaut}" fill="${couleur}"/>`;
  const rangs = 7;
  for (let i = 1; i <= rangs; i++) {
    const u = Math.pow(i / rangs, 1.7), y = yHaut + (yBas - yHaut) * u;
    s += `<path d="M${X0} ${y.toFixed(1)}H${X1}" stroke="${joint}" stroke-width="${(1 + u * 2.5).toFixed(1)}"/>`;
  }
  for (let k = -10; k <= 10; k++) {
    const xb = fuite + k * 120;
    s += `<path d="M${fuite + k * 40} ${yHaut}L${xb} ${yBas}" stroke="${joint}" stroke-width="2.5" opacity=".8"/>`;
  }
  for (let i = 0; i < 26; i++) {
    const x = X0 + hasard(i + 900) * LARG, y = yHaut + hasard(i + 901) * (yBas - yHaut);
    s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(8 + hasard(i) * 20).toFixed(1)}" ry="4" fill="${joint}" opacity=".25"/>`;
  }
  return s;
}

/** Mur enduit, avec taches et fissures discrètes. */
function murEnduit(x, y, w, h, couleur = "#e9dcc2", tache = "#d6c4a3", graine = 3) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${couleur}"/>`;
  for (let i = 0; i < 18; i++) {
    const cx = x + hasard(i + graine * 10) * w, cy = y + hasard(i + graine * 10 + 1) * h;
    s += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(20 + hasard(i + 2) * 60).toFixed(1)}" ry="${(10 + hasard(i + 3) * 30).toFixed(1)}" fill="${tache}" opacity=".16"/>`;
  }
  for (let i = 0; i < 4; i++) {
    const cx = x + hasard(i + graine * 20) * w, cy = y + hasard(i + graine * 20 + 5) * h * 0.7;
    s += `<path d="M${cx.toFixed(1)} ${cy.toFixed(1)}l8 18l-6 14l10 22" stroke="${tache}" stroke-width="2" fill="none" opacity=".9"/>`;
  }
  return s;
}

/** Poutres et planches de bois. */
function planches(x, y, w, h, couleur = "#7a5535", joint = "#5a3d25", larg = 46) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${couleur}"/>`;
  for (let xx = x; xx < x + w; xx += larg) {
    s += `<path d="M${xx} ${y}v${h}" stroke="${joint}" stroke-width="3"/>`;
    for (let k = 0; k < 2; k++) {
      const gy = y + hasard(xx + k * 7) * h;
      s += `<path d="M${xx + 8} ${gy.toFixed(1)}q${larg / 2 - 8} 6 ${larg - 16} 0" stroke="${joint}" stroke-width="1.5" fill="none" opacity=".5"/>`;
    }
  }
  return s;
}

/** Lampe à huile en terre cuite, posée, avec flamme vivante et halo. */
function lampeHuile(p, x, y, t, s = 1, force = 1) {
  const f = 1 + Math.sin(t * 13 + x) * 0.08 + Math.sin(t * 7.7 + y) * 0.06;
  return `${halo(p, x + 26 * s, y - 18 * s, 190 * s * f, "#ffc35a", 0.45 * force)}
    <g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="2" rx="34" ry="7" fill="#000" opacity=".25"/>
      <path d="M-30 -4q0 -18 30 -18q22 0 34 8l10 4q-6 10 -14 8q-16 8 -30 8q-30 0 -30 -10z" fill="#b8693c"/>
      <ellipse cx="-2" cy="-18" rx="11" ry="4" fill="#7a3f20"/>
      <path d="M-30 -8q-14 -4 -12 8" stroke="#b8693c" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M-24 -6q20 6 50 -2" stroke="#e39a63" stroke-width="3" fill="none" opacity=".6"/>
      <g transform="translate(42 -6) scale(${f} ${f * (1 + Math.sin(t * 17) * 0.06)})">
        <path d="M0 0q-11 -12 0 -34q11 22 0 34z" fill="#ffb02e"/><path d="M0 -2q-5 -7 0 -18q5 11 0 18z" fill="#fff2b0"/>
      </g>
    </g>`;
}

/** Rayons de lumière qui tournent doucement autour d'un point. */
function rayons(x, y, t, couleur = "#fff3c4", n = 12, op = 0.16, long = 1400) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + t * 0.03, l = 6 + (i % 3) * 4;
    const ax = x + Math.cos(a - l / 200) * long, ay = y + Math.sin(a - l / 200) * long, bx = x + Math.cos(a + l / 200) * long, by = y + Math.sin(a + l / 200) * long;
    return `<path d="M${x} ${y}L${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}z" fill="${couleur}" opacity="${(op * (0.6 + 0.4 * Math.sin(t * 0.7 + i))).toFixed(3)}"/>`;
  }).join("");
}

/** Poussière ou braises qui flottent dans la lumière. */
function poussiere(t, n = 30, couleur = "#fff2c8", zone = [0, 0, 720, 1000], vitesse = 8, graine = 0) {
  const [x, y, w, h] = zone;
  return Array.from({ length: n }, (_, i) => {
    const px = x + ((hasard(i + graine) * w + Math.sin(t * 0.4 + i) * 30) % w), py = y + (((hasard(i + graine + 50) * h - t * vitesse * (0.5 + hasard(i + 3))) % h) + h) % h;
    const o = 0.25 + 0.5 * Math.abs(Math.sin(t * 0.9 + i * 2.1));
    return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(1 + hasard(i + graine + 9) * 2.2).toFixed(2)}" fill="${couleur}" opacity="${o.toFixed(2)}"/>`;
  }).join("");
}

/** Oiseaux en vol (deux battements d'ailes). */
function oiseaux(t, n = 4, y0 = 260, couleur = "#3f3a36", vitesse = 45, s = 1) {
  return Array.from({ length: n }, (_, i) => {
    const x = ((t * vitesse * (0.8 + hasard(i) * 0.4) + i * 170) % (LARG + 200)) + X0 - 100, y = y0 + i * 26 + Math.sin(t * 1.5 + i) * 10;
    const a = Math.sin(t * 9 + i * 2) * 8;
    return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${8 * s} ${(-6 - a) * s} ${16 * s} 0q${8 * s} ${(-6 - a) * s} ${16 * s} 0" stroke="${couleur}" stroke-width="${2.6 * s}" fill="none" stroke-linecap="round"/>`;
  }).join("");
}

/** Brume : bandes floues qui glissent. */
function brume(p, y, t, couleur = "#ffffff", op = 0.25) {
  return `<defs><filter id="${p}-flou" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter></defs>
    <g filter="url(#${p}-flou)" opacity="${op}">
      ${[0, 1, 2].map((i) => `<ellipse cx="${(((i * 380 + t * (10 + i * 4)) % 1300) - 300).toFixed(1)}" cy="${y + i * 30}" rx="260" ry="26" fill="${couleur}"/>`).join("")}
    </g>`;
}

/** Vignette : bords assombris, à poser par-dessus la scène (HUD). */
function vignette(p, force = 0.5, h = 1000) {
  return `<defs><radialGradient id="${p}-vig" cx=".5" cy=".48" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${force}"/></radialGradient></defs>
    <rect width="720" height="${h}" fill="url(#${p}-vig)"/>`;
}

/** Fondu de bas d'écran vers la couleur du bandeau de sous-titres. */
function fonduBas(p, couleur = "#0b1614", op = 0.35) {
  return `<defs><linearGradient id="${p}-fb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${couleur}" stop-opacity="0"/><stop offset="1" stop-color="${couleur}" stop-opacity="${op}"/></linearGradient></defs>
    <rect y="820" width="720" height="180" fill="url(#${p}-fb)"/>`;
}

/** Pilier / colonne dorique. */
function colonne(x, y, h, l = 34, couleur = "#ece2cf", ombre = "#cbbd9f") {
  return `<g><rect x="${x - l / 2 - 6}" y="${y - h}" width="${l + 12}" height="10" fill="${ombre}"/><rect x="${x - l / 2 - 3}" y="${y - h + 10}" width="${l + 6}" height="8" fill="${couleur}"/>
    <rect x="${x - l / 2}" y="${y - h + 18}" width="${l}" height="${h - 26}" fill="${couleur}"/>
    ${[0.25, 0.5, 0.75].map((u) => `<path d="M${x - l / 2 + l * u} ${y - h + 20}v${h - 30}" stroke="${ombre}" stroke-width="2"/>`).join("")}
    <rect x="${x + l * 0.15}" y="${y - h + 18}" width="${l * 0.35}" height="${h - 26}" fill="${ombre}" opacity=".5"/>
    <rect x="${x - l / 2 - 6}" y="${y - 8}" width="${l + 12}" height="8" fill="${ombre}"/></g>`;
}

/** Filtre d'éclairage : teinte les personnages selon la lumière de la scène (nuit bleue, lampe chaude…).
 *  rvb = multiplicateurs [r, v, b] ; force entre 0 et 1. À utiliser : <g filter="url(#id)">…</g> */
function eclairage(id, rvb, force = 1) {
  const [r, v, b] = rvb.map((k) => 1 + (k - 1) * force);
  return `<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${r} 0 0 0 0  0 ${v} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0"/></filter></defs>`;
}
const LUMIERES = { nuit: [0.52, 0.6, 0.95], lampe: [1.08, 0.88, 0.68], aube: [1.05, 0.9, 0.82], soir: [1.02, 0.82, 0.74], jour: [1, 1, 1] };
