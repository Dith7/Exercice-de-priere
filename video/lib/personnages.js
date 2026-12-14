// Personnages de « Parole en Scène », dessinés en SVG (repris de l'artefact « Théâtre du jour »).
// Repère d'un personnage debout : 240 × 460, pieds à y = 450, centre x = 120.
// Les bras tournent autour de l'épaule : 0° = le long du corps, 90° = tendu à l'horizontale vers l'avant.

const PEAU = { brun: "#a86a43", clair: "#c08458", fonce: "#8a5434", pale: "#cf9a72" };

const CASTING = {
  jesus: { peau: PEAU.brun, robe: "#f1e9da", robeOmbre: "#d9ccb4", manteau: "#9b3b2f", cheveux: "#2a1c14", barbeCourte: true, crepus: true, aureole: true },
  samaritaine: { peau: PEAU.clair, robe: "#c98a3e", robeOmbre: "#a9702c", voile: "#2f6f7a", voileOmbre: "#245863", ceinture: "#7a3324", femme: true, boucles: true },
  villageois: { peau: PEAU.fonce, robe: "#5f7f99", robeOmbre: "#4c6880", turban: "#e8dcc4", cheveux: "#2a1d15", barbe: true },
  villageoise: { peau: PEAU.brun, robe: "#4f8a5b", robeOmbre: "#3f7049", voile: "#c2703d", voileOmbre: "#a65a2c", femme: true },
  nicodeme: { peau: PEAU.clair, robe: "#3d4f7a", robeOmbre: "#2f3e62", manteau: "#6b5a8e", turban: "#efe4cf", cheveux: "#7d7d7d", barbe: true, barbeGrise: true },
  // Ajouts pour les jours suivants
  paul: { peau: PEAU.brun, robe: "#33467a", robeOmbre: "#27375f", manteau: "#8a5a2b", cheveux: "#24170f", barbe: true },
  debiteur: { peau: PEAU.fonce, robe: "#a37b4c", robeOmbre: "#86633a", ceinture: "#5b3a22", cheveux: "#22160f", barbeCourte: true, crepus: true },
  soeur: { peau: PEAU.pale, robe: "#b5654a", robeOmbre: "#93503a", voile: "#ece1cd", voileOmbre: "#d3c4a8", ceinture: "#6e3a2a", femme: true, boucles: true },
  voisin: { peau: PEAU.clair, robe: "#6d7f62", robeOmbre: "#58684f", manteau: "#a78b5f", cheveux: "#3b2a1d", barbe: true },
  voisine: { peau: PEAU.brun, robe: "#7b5a8c", robeOmbre: "#634771", voile: "#3f4f6b", voileOmbre: "#323f57", femme: true },
  silvain: { peau: PEAU.clair, robe: "#5b7a5a", robeOmbre: "#4a6449", manteau: "#c9b38a", cheveux: "#4a3424", barbe: true },
  timothee: { peau: PEAU.brun, robe: "#6f87b3", robeOmbre: "#5a7096", ceinture: "#3c3a52", cheveux: "#21160f" },
  ancien: { peau: PEAU.fonce, robe: "#efe6d4", robeOmbre: "#d6c8ad", manteau: "#7a4b8a", turban: "#e9dfcb", cheveux: "#9a9a9a", barbe: true, barbeGrise: true },
  frere: { peau: PEAU.brun, robe: "#c48a3a", robeOmbre: "#a5722c", cheveux: "#22160f", barbeCourte: true, crepus: true },
  soeur2: { peau: PEAU.fonce, robe: "#3f7f86", robeOmbre: "#32676d", voile: "#e3b04b", voileOmbre: "#c4943a", femme: true },
  enfant: { peau: PEAU.brun, robe: "#e2d3b4", robeOmbre: "#c9b896", ceinture: "#9b3b2f", cheveux: "#22160f", crepus: true },
  vieillard: { peau: PEAU.clair, robe: "#8a7a5e", robeOmbre: "#716349", manteau: "#4f5d7a", cheveux: "#c9c9c9", barbe: true, barbeGrise: true, vieux: true },
  aieule: { peau: PEAU.brun, robe: "#6b5a8a", robeOmbre: "#574971", voile: "#e2dbcd", voileOmbre: "#c9c0ae", femme: true, vieux: true },
  eunice: { peau: PEAU.clair, robe: "#8a4f6a", robeOmbre: "#713f56", voile: "#e8c98a", voileOmbre: "#cfae6c", ceinture: "#4a2a3a", femme: true, boucles: true },
  veuve: { peau: PEAU.fonce, robe: "#55525e", robeOmbre: "#44424c", voile: "#2f2e38", voileOmbre: "#24232b", femme: true, vieux: true },
  onesime: { peau: PEAU.brun, robe: "#cdbb98", robeOmbre: "#b3a07c", ceinture: "#6b4a2e", cheveux: "#1f150e", crepus: true },
  onesimeVieux: { peau: PEAU.brun, robe: "#efe6d4", robeOmbre: "#d6c8ad", manteau: "#6b4a8a", clavi: "#8a3b2a", cheveux: "#c9c9c9", barbe: true, barbeGrise: true, vieux: true },
  philemon: { peau: PEAU.clair, robe: "#f1e9da", robeOmbre: "#d9ccb4", manteau: "#7a2f4a", clavi: "#7a2f4a", bord: "#c9a24a", cheveux: "#3a2a1e", barbe: true },
  apphia: { peau: PEAU.pale, robe: "#5a7fa8", robeOmbre: "#4a6a8e", voile: "#efe2c4", voileOmbre: "#d6c6a4", ceinture: "#c9a24a", bord: "#c9a24a", femme: true, boucles: true },
  tychique: { peau: PEAU.fonce, robe: "#9a6a3a", robeOmbre: "#80562c", manteau: "#4a6a5a", ceinture: "#3a2a1e", cheveux: "#1f150e", barbeCourte: true, crepus: true },
  soldat: { peau: PEAU.clair, robe: "#a3322a", robeOmbre: "#82261f", cheveux: "#3a2a1e", soldat: true },
  grandPretre: { peau: PEAU.clair, robe: "#2c4c8e", robeOmbre: "#223c72", ceinture: "#c9a24a", turban: "#f4efe4", cheveux: "#3a2a1e", barbe: true, pectoral: true, clochettes: true, lame: true, bord: "#c9a24a" },
  pretreBlanc: { peau: PEAU.clair, robe: "#f6f3ec", robeOmbre: "#e0dacb", ceinture: "#ece6d8", turban: "#f8f5ee", cheveux: "#3a2a1e", barbe: true },
  pretre: { peau: PEAU.brun, robe: "#f3efe6", robeOmbre: "#dcd4c2", ceinture: "#3f5a9a", turban: "#f6f2ea", cheveux: "#24170f", barbeCourte: true },
  pretre2: { peau: PEAU.fonce, robe: "#f3efe6", robeOmbre: "#dcd4c2", ceinture: "#8a2f3a", turban: "#f6f2ea", cheveux: "#1f150e", barbe: true },
  temoin: { peau: PEAU.clair, robe: "#7a6a52", robeOmbre: "#62553f", manteau: "#4a5a6e", ceinture: "#3a2a1e", cheveux: "#2e2018", barbe: true },
  noe: { peau: PEAU.clair, robe: "#8a6a44", robeOmbre: "#705434", ceinture: "#4a3220", turban: "#d9ccb0", cheveux: "#d0d0d0", barbe: true, barbeGrise: true, vieux: true },
  sem: { peau: PEAU.brun, robe: "#6a7f5a", robeOmbre: "#566848", ceinture: "#3a2a1e", cheveux: "#22160f", barbeCourte: true },
  abraham: { peau: PEAU.brun, robe: "#e8dcc4", robeOmbre: "#cdbd9e", manteau: "#8a3a2a", turban: "#c9a46a", cheveux: "#cfcfcf", barbe: true, barbeGrise: true, vieux: true, bord: "#3a5a8a" },
  sara: { peau: PEAU.clair, robe: "#3a6a8a", robeOmbre: "#2e5670", voile: "#e2d2b0", voileOmbre: "#c9b690", ceinture: "#a3243a", femme: true, vieux: true },
  moise: { peau: PEAU.fonce, robe: "#d9c8a4", robeOmbre: "#bfae88", manteau: "#5a3a6a", turban: "#e8dcc4", cheveux: "#bdbdbd", barbe: true, barbeGrise: true, vieux: true },
  rahab: { peau: PEAU.brun, robe: "#a8283a", robeOmbre: "#8a1f2e", voile: "#e8b84a", voileOmbre: "#c99a32", ceinture: "#5a2a1e", femme: true, boucles: true, bord: "#e8b84a" },
  coureur: { peau: PEAU.clair, robe: "#ece3cf", robeOmbre: "#d2c4a4", ceinture: "#4a5a6e", cheveux: "#2e2018", barbe: true, tunique: true },
  marchand: { peau: PEAU.clair, robe: "#4a6a8a", robeOmbre: "#3a5670", manteau: "#c9a46a", turban: "#a3243a", cheveux: "#2e2018", barbe: true },
  simon: { peau: PEAU.brun, robe: "#9a7a4a", robeOmbre: "#80643a", ceinture: "#4a3220", cheveux: "#22160f", barbeCourte: true, crepus: true },
  bavarde: { peau: PEAU.clair, robe: "#c46a3a", robeOmbre: "#a5562c", voile: "#2f6f7a", voileOmbre: "#245863", ceinture: "#5a2a1e", femme: true, boucles: true },
  jeanVieux: { peau: PEAU.clair, robe: "#ebe3d0", robeOmbre: "#d2c6ac", manteau: "#8a3a3a", cheveux: "#ececec", barbe: true, barbeGrise: true, vieux: true },
  jeanJeune: { peau: PEAU.clair, robe: "#c9a46a", robeOmbre: "#ad8a52", manteau: "#8a3a3a", cheveux: "#3a2a1e" },
  disciple: { peau: PEAU.brun, robe: "#5a7aa0", robeOmbre: "#4a6688", ceinture: "#3a2a1e", cheveux: "#22160f", barbeCourte: true },
  marie: { peau: PEAU.brun, robe: "#3a5a8a", robeOmbre: "#2e4a72", voile: "#e8e0cc", voileOmbre: "#cfc4ac", ceinture: "#2a3e6a", femme: true },
  joseph: { peau: PEAU.brun, robe: "#8a6a44", robeOmbre: "#705434", manteau: "#5a7a5a", turban: "#d9ccb0", cheveux: "#2a1c14", barbe: true },
  gaius: { peau: PEAU.fonce, robe: "#e2d3b4", robeOmbre: "#c9b896", manteau: "#3f7a5a", ceinture: "#7a3a2a", cheveux: "#1f150e", barbe: true },
  diotrephe: { peau: PEAU.clair, robe: "#5a2a4a", robeOmbre: "#45203a", manteau: "#c9a46a", bord: "#c9a46a", cheveux: "#2e2018", barbe: true },
  pierre: { peau: PEAU.clair, robe: "#4a5f86", robeOmbre: "#3b4c6c", manteau: "#a87a44", cheveux: "#6a6058", barbe: true, crepus: true },
  mere: { peau: PEAU.brun, robe: "#3f6a78", robeOmbre: "#325662", voile: "#d9c7a2", voileOmbre: "#bfab84", ceinture: "#8a3a2a", femme: true },
  fils: { peau: PEAU.brun, robe: "#a8613a", robeOmbre: "#8a4e2e", ceinture: "#3a2a1e", cheveux: "#22160f", crepus: true },
  berger: { peau: PEAU.fonce, robe: "#8a7550", robeOmbre: "#6e5c3e", manteau: "#5e4a36", turban: "#d9ccb0", ceinture: "#3a2a1e", cheveux: "#1f150e", barbe: true },
  orfevre: { peau: PEAU.fonce, robe: "#b9a27a", robeOmbre: "#9c8660", ceinture: "#4a3220", cheveux: "#1f150e", barbe: true, bandeau: "#a3243a", tablier: true },
  creancier: { peau: PEAU.clair, robe: "#8e2f2a", robeOmbre: "#73231f", manteau: "#d29b3c", turban: "#efe4cf", cheveux: "#3a2a1e", barbe: true },
};

const CRUCHE_SVG = `<path d="M78 20h44v18c34 12 52 46 52 92c0 52-30 88-74 92c-44-4-74-40-74-92c0-46 18-80 52-92z" fill="#c2703d"/><path d="M78 20h44" stroke="#8f4a22" stroke-width="10" stroke-linecap="round"/><path d="M152 62c30 0 38 40 12 60" stroke="#a65a2c" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M40 120c10 30 30 50 60 56" stroke="#e19a64" stroke-width="8" fill="none" stroke-linecap="round" opacity=".6"/><path d="M30 104h140" stroke="#8f4a22" stroke-width="5" opacity=".5"/>`;

// Petit papier tenu en main (reconnaissance de dette) ; barre = barré en rouge.
function papierSvg(barre) {
  const lignes = [16, 26, 36, 46].map((y) => `<path d="M10 ${y}h${y === 46 ? 22 : 40}" stroke="#8a6f4a" stroke-width="3" stroke-linecap="round"/>`).join("");
  const croix = barre ? `<path d="M4 6L56 62M56 6L4 62" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/>` : "";
  return `<g transform="rotate(-8)"><rect x="0" y="0" width="60" height="68" rx="4" fill="#f3e6c4" stroke="#cbb68a" stroke-width="2"/>${lignes}<path d="M34 56q6 -8 10 0t10 -2" stroke="#2b2b55" stroke-width="2.5" fill="none"/>${croix}</g>`;
}

function bouche(etat, x, y) {
  if (etat === "parle") return `<ellipse cx="${x}" cy="${y + 2}" rx="7" ry="6" fill="#5c1f17"/><path d="M${x - 5} ${y + 5}q5 3 10 0" fill="#d9776a"/>`;
  if (etat === "o") return `<ellipse cx="${x}" cy="${y + 3}" rx="5.5" ry="7.5" fill="#5c1f17"/>`;
  if (etat === "grave") return `<path d="M${x - 8} ${y + 3}h16" stroke="#5c1f17" stroke-width="3.5" stroke-linecap="round"/>`;
  if (etat === "triste") return `<path d="M${x - 8} ${y + 6}q8 -7 16 0" fill="none" stroke="#5c1f17" stroke-width="3.5" stroke-linecap="round"/>`;
  return `<path d="M${x - 9} ${y}q9 9 18 0" fill="none" stroke="#5c1f17" stroke-width="3.5" stroke-linecap="round"/>`;
}

function yeux(etat, femme, regard) {
  if (etat === "fermes") return `<path d="M100 104q6 5 12 0M128 104q6 5 12 0" stroke="#1f1a17" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  const cils = femme ? `<path d="M100 98l-3-3M140 98l3-3" stroke="#1f1a17" stroke-width="2.5" stroke-linecap="round"/>` : "";
  const r = etat === "surpris" ? 6.5 : 5.5;
  if (regard === "haut") return `<ellipse cx="107" cy="101" rx="4.8" ry="${r}" fill="#1f1a17"/><ellipse cx="135" cy="101" rx="4.8" ry="${r}" fill="#1f1a17"/>
    <circle cx="108.6" cy="98.6" r="1.6" fill="#fff"/><circle cx="136.6" cy="98.6" r="1.6" fill="#fff"/>${cils}`;
  if (regard === "bas") return `<path d="M100 106q6 4 12 0M128 106q6 4 12 0" stroke="#1f1a17" stroke-width="4" fill="none" stroke-linecap="round"/>${cils}`;
  return `<path d="M99 99q7 -5 14 0M127 99q7 -5 14 0" stroke="#1f1a17" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/><ellipse cx="106" cy="104" rx="4.8" ry="${r}" fill="#1f1a17"/><ellipse cx="134" cy="104" rx="4.8" ry="${r}" fill="#1f1a17"/>
    <circle cx="107.6" cy="101.8" r="1.6" fill="#fff"/><circle cx="135.6" cy="101.8" r="1.6" fill="#fff"/>${cils}`;
}

function larmes(t) {
  const goutte = (x, d) => { const p = ((t + d) % 1.6) / 1.6; return `<path d="M${x} ${112 + p * 26}q-4 7 0 10q4 -3 0 -10z" fill="#9fd3ea" opacity="${(1 - p) * 0.95}"/>`; };
  return `<path d="M101 110q2 14 -1 26M139 110q-2 14 1 26" stroke="#9fd3ea" stroke-width="2.5" opacity=".55" fill="none" stroke-linecap="round"/>${goutte(100, 0)}${goutte(140, 0.7)}`;
}

function sourcils(etat, couleur) {
  const dy = etat === "surpris" ? -6 : etat === "triste" ? 0 : -2;
  const inc = etat === "triste" ? 4 : 0;
  return `<path d="M98 ${92 + dy + inc}q8 -5 15 -1M127 ${91 + dy}q7 -4 15 1" stroke="${couleur}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
}

function bras(c, cote, angle, objet) {
  // cote : -1 = bras arrière (gauche à l'écran), 1 = bras avant
  const px = cote < 0 ? 90 : 150, py = 180;
  const manche = c.manteau && cote < 0 ? c.manteau : c.robe;
  let contenu = "";
  if (objet === "cruche") contenu = `<g transform="rotate(${angle * cote} 0 0) translate(-6 70) scale(.42)">${CRUCHE_SVG}</g>`;
  if (objet === "papier" || objet === "papierBarre") contenu = `<g transform="rotate(${angle * cote} 0 0) translate(-20 92)">${papierSvg(objet === "papierBarre")}</g>`;
  if (objet === "rouleau") contenu = `<g transform="translate(0 104) rotate(${angle * cote}) translate(-35 -26)"><rect x="8" y="4" width="54" height="40" fill="#efe0bb" stroke="#c4ab7c" stroke-width="2"/><path d="M16 14h38M16 22h34M16 30h38M16 38h24" stroke="#8b6f47" stroke-width="2.2"/><rect x="0" y="0" width="10" height="48" rx="5" fill="#a8874f"/><rect x="60" y="0" width="10" height="48" rx="5" fill="#a8874f"/></g>`;
  if (objet === "lampe") contenu = `<g transform="translate(0 104) rotate(${angle * cote}) translate(-24 -6)"><path d="M0 14q24 18 48 0q-4 -12 -24 -12q-20 0 -24 12z" fill="#b5653a"/><path d="M44 6q10 -2 14 4" stroke="#b5653a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M4 8q-6 -14 2 -24q2 12 6 16z" fill="#ffcf57"/></g>`;
  if (objet === "panier") contenu = `<g transform="translate(0 104) rotate(${angle * cote}) translate(-34 -10)"><path d="M6 14q28 -40 56 0" stroke="#8a6a3a" stroke-width="5" fill="none"/><ellipse cx="22" cy="12" rx="14" ry="9" fill="#d9a55a"/><ellipse cx="44" cy="10" rx="13" ry="9" fill="#c98f45"/><path d="M0 14h68l-8 30h-52z" fill="#b08544"/><path d="M4 24h60M8 34h52" stroke="#8a6a3a" stroke-width="3"/></g>`;
  if (objet === "lance") contenu = `<g transform="translate(0 104) rotate(${angle * cote})"><path d="M0 -330v420" stroke="#6b4a2e" stroke-width="6" stroke-linecap="round"/><path d="M-8 -326l8 -40l8 40z" fill="#c9cdd2"/><path d="M0 -366v40" stroke="#8e949a" stroke-width="2"/></g>`;
  if (objet === "baluchon") contenu = `<g transform="translate(0 104) rotate(${angle * cote}) translate(-20 -4)"><path d="M20 0q-22 4 -20 30q2 22 22 22q22 0 22 -22q0 -26 -24 -30z" fill="#a8875a"/><path d="M8 8q12 -10 24 0" stroke="#6b4a2e" stroke-width="4" fill="none"/><path d="M8 26q14 6 26 -2" stroke="#8a6a40" stroke-width="2" fill="none"/></g>`;
  if (objet === "encensoir") contenu = `<g transform="translate(0 104) rotate(${angle * cote})"><path d="M0 0v34M-10 4l10 30l10 -30" stroke="#b8922e" stroke-width="2.4" fill="none"/><path d="M-20 34h40q-2 22 -20 24q-18 -2 -20 -24z" fill="#d9b24a" stroke="#a07a22" stroke-width="2"/><path d="M-14 38q14 6 28 0" stroke="#f2d27a" stroke-width="2" fill="none"/><ellipse cx="0" cy="34" rx="20" ry="5" fill="#8a3a1a"/><circle cx="-6" cy="33" r="3" fill="#ff8a2a"/><circle cx="6" cy="34" r="3" fill="#ffb04a"/></g>`;
  if (objet === "coupe") contenu = `<g transform="translate(0 104) rotate(${angle * cote})"><path d="M-22 -4h44q-4 24 -22 26q-18 -2 -22 -26z" fill="#d9b24a" stroke="#a07a22" stroke-width="2"/><ellipse cx="0" cy="-4" rx="22" ry="6" fill="#8e1e22"/><ellipse cx="-6" cy="-5" rx="8" ry="2" fill="#c0392b"/><path d="M0 22v8M-10 30h20" stroke="#a07a22" stroke-width="4"/></g>`;
  if (objet === "baton") contenu = `<g transform="translate(0 104) rotate(${angle * cote})"><path d="M0 -300v390" stroke="#7a5535" stroke-width="8" stroke-linecap="round"/><path d="M0 -300q0 -34 24 -30q18 6 6 22" stroke="#7a5535" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-2 -260v300" stroke="#9a7048" stroke-width="2"/></g>`;
  if (objet === "marteau") contenu = `<g transform="translate(0 104) rotate(${angle * cote})"><path d="M0 -10v70" stroke="#7a5535" stroke-width="7" stroke-linecap="round"/><rect x="-16" y="52" width="32" height="18" rx="3" fill="#8a7a6a"/><rect x="-16" y="52" width="32" height="6" rx="3" fill="#a89a8a"/></g>`;
  if (objet === "sac") contenu = `<g transform="translate(0 104) rotate(${angle * cote})"><path d="M-30 -10q-10 70 30 80q40 -10 30 -80q-30 -14 -60 0z" fill="#7a6a4a"/><path d="M-30 -10q30 12 60 0" stroke="#5a4a30" stroke-width="4" fill="none"/></g>`;
  if (objet === "pince") contenu = `<g transform="translate(0 104) rotate(${angle * cote})"><path d="M-4 -6L-10 150M4 -6L10 150" stroke="#4a4a4e" stroke-width="6" stroke-linecap="round"/><path d="M-10 150q-14 14 0 26M10 150q14 14 0 26" stroke="#4a4a4e" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="0" cy="40" r="5" fill="#6a6a70"/></g>`;
  if (objet === "tige") contenu = `<g transform="translate(0 104) rotate(${angle * cote}) rotate(${-112 * cote})"><path d="M0 -10v104" stroke="#5a5a60" stroke-width="5" stroke-linecap="round"/><ellipse cx="0" cy="98" rx="12" ry="5" fill="#5a5a60"/><rect x="-6" y="-14" width="12" height="40" rx="4" fill="#7a5535"/></g>`;
  if (objet === "plume") contenu = `<g transform="rotate(${angle * cote} 0 0) translate(-2 96)"><path d="M0 0l26 -46q4 8 -2 16z" fill="#f4efe2" stroke="#b9ad92" stroke-width="2"/></g>`;
  return `<g transform="rotate(${-angle * cote} ${px} ${py})">
    <path d="M${px - 13} ${py - 4}h26l4 96c0 8-34 8-34 0z" fill="${manche}"/>
    <path d="M${px + 4} ${py}h9l4 94q-6 4 -13 4z" fill="#000" opacity=".12"/>
    ${c.soldat ? "" : `<path d="M${px - 16} ${py + 86}h33v9q-16 5 -33 0z" fill="${c.bord || c.robeOmbre}"/>`}
    <ellipse cx="${px}" cy="${py + 105}" rx="11" ry="13" fill="${c.peau}"/>
    <ellipse cx="${px + 9}" cy="${py + 100}" rx="4.5" ry="7" fill="${c.peau}" transform="rotate(-25 ${px + 9} ${py + 100})"/>
    <path d="M${px - 6} ${py + 112}q6 4 12 0" stroke="#000" stroke-opacity=".18" stroke-width="1.6" fill="none"/>
    <g transform="translate(${px} ${py})">${contenu}</g>
  </g>`;
}

/**
 * o : { qui, brasArriere, brasAvant (degrés), bouche, yeux, sourcils, assis, objet, objetArriere, tete (degrés d'inclinaison) }
 * Renvoie le contenu SVG d'un personnage tourné vers la droite, dans le repère 240 × 460.
 */
/** Pied chaussé d'une sandale, vu de profil, pointe vers la droite. */
function sandale(cx, cy, peau, lev = 0) {
  return `<g transform="translate(0 ${-lev})"><path d="M${cx - 20} ${cy + 5}q0 -12 12 -13q18 -2 28 6q4 4 0 8z" fill="${peau}"/>
    <path d="M${cx - 22} ${cy + 4}h44q2 5 -2 7h-40q-4 -2 -2 -7z" fill="#5b3e24"/>
    <path d="M${cx - 6} ${cy - 7}l4 11M${cx + 6} ${cy - 5}l-2 10" stroke="#5b3e24" stroke-width="3" stroke-linecap="round"/></g>`;
}

function personnage(o) {
  const c = CASTING[o.qui];
  const assis = Boolean(o.assis);
  const dy = assis ? 60 : 0;
  const tete = o.tete || 0;

  const pas = o.pas === undefined ? null : o.pas;
  const pieds = pas === null
    ? sandale(102, 443, c.peau) + sandale(146, 443, c.peau)
    : sandale(102 + Math.sin(pas) * 12, 443, c.peau, Math.max(0, Math.sin(pas)) * 7) + sandale(146 - Math.sin(pas) * 12, 443, c.peau, Math.max(0, -Math.sin(pas)) * 7);
  const trims = (c.clavi ? `<path d="M108 172l-8 262M132 172l8 262" stroke="${c.clavi}" stroke-width="7" opacity=".9"/>` : "") +
    (c.bord ? `<path d="M66 428q54 14 108 0" stroke="${c.bord}" stroke-width="9" fill="none"/>` : "");
  // Assis : le buste descend de 60, la cuisse part vers l'avant, la jambe tombe jusqu'au sol.
  const robe = assis
    ? `${sandale(152, 440, c.peau)}${sandale(206, 440, c.peau)}
       <path d="M88 230q32 -10 64 0l8 88h38q16 0 18 22l8 100q-50 10-98 2l2 -88h-46q-8 -60 6 -124z" fill="${c.robe}"/>
       <path d="M176 352l8 92q-20 2-40 0l2 -92z" fill="${c.robeOmbre}" opacity=".5"/>
       <path d="M128 352q40 6 84 -6" stroke="${c.robeOmbre}" stroke-width="4" fill="none" opacity=".7"/>`
    : c.tunique ? `${[[110, 102, 1], [132, 146, -1]].map(([hx, px, sg]) => { const d = pas === null ? 0 : Math.sin(pas) * 12 * sg, lv = pas === null ? 0 : Math.max(0, Math.sin(pas) * sg) * 7;
         return `<path d="M${hx} 318L${(hx + px + d) / 2 + (lv ? 8 : 0)} 384L${px + d} ${440 - lv}" stroke="${c.peau}" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }).join("")}
       <path d="M88 168q32 -10 64 0l16 160q-48 12 -96 0z" fill="${c.robe}" stroke="#00000022" stroke-width="2"/>
       <path d="M120 200l2 128q-24 2 -46 -2z" fill="${c.robeOmbre}" opacity=".45"/><path d="M76 322q44 12 92 0" stroke="${c.robeOmbre}" stroke-width="5" fill="none"/>`
    : `<path d="M88 168q32 -10 64 0l24 272q-56 14-112 0z" fill="${c.robe}" stroke="#00000022" stroke-width="2"/>
       <path d="M120 200l4 240q-30 2-60 -2z" fill="${c.robeOmbre}" opacity=".45"/>
       <path d="M150 190l20 246q-10 3 -20 4z" fill="#000" opacity=".10"/>
       <path d="M96 200q-6 110 -14 236" stroke="#fff" stroke-width="5" opacity=".12" fill="none" stroke-linecap="round"/>
       <path d="M132 300q4 70 8 136M108 330q-2 50 -6 104" stroke="${c.robeOmbre}" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/>
       ${trims}`;
  const manteau = c.manteau
    ? (assis
      ? `<path d="M150 230q-40 50 -66 100l-10 -6q24 -50 62 -98z" fill="${c.manteau}"/><rect x="80" y="318" width="70" height="16" rx="8" fill="${c.manteau}"/>`
      : `<path d="M150 170q-50 70 -86 262l-10 -6q30 -150 70 -258z" fill="${c.manteau}"/>`)
    : "";
  const armure = c.soldat && !assis
    ? `${[0, 1, 2, 3].map((k) => `<path d="M${86 - k} ${182 + k * 22}q34 ${-8} ${68 + k * 2} 0v20q-34 -8 -${68 + k * 2} 0z" fill="${k % 2 ? "#a9adb3" : "#c3c7cc"}" stroke="#7d8288" stroke-width="2"/>`).join("")}
       <path d="M84 178q36 -16 72 0l-4 10q-32 -12 -64 0z" fill="#d5d9de" stroke="#7d8288" stroke-width="2"/>
       ${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${80 + k * 14}" y="270" width="11" height="42" rx="3" fill="#7a4a2a" stroke="#5a3418" stroke-width="1.5"/>`).join("")}
       <path d="M80 268h80" stroke="#5a3418" stroke-width="6"/>`
    : "";
  const ceinture = c.ceinture && !assis ? `<path d="M80 262q40 10 80 0v14q-40 10-80 0z" fill="${c.ceinture}"/>` : "";

  const cheveuxArriere = c.cheveuxLongs
    ? `<path d="M80 112q-2 -52 40 -54q42 2 40 54l4 54q-14 -8 -18 -40q-26 -20 -52 0q-4 32-18 40z" fill="${c.cheveux}"/>`
    : "";
  const voileArriere = c.voile ? `<path d="M74 118q-4 -66 46 -68q50 2 46 68l14 70q-60 16-120 0z" fill="${c.voileOmbre}"/>` : "";
  const visage = `<rect x="110" y="134" width="20" height="34" rx="8" fill="${c.peau}"/>
    <circle cx="120" cy="110" r="36" fill="${c.peau}"/>
    <ellipse cx="86" cy="112" rx="6" ry="9" fill="${c.peau}"/><path d="M84 107q4 4 1 10" stroke="#000" stroke-opacity=".2" stroke-width="2" fill="none"/>`;
  const barbe = c.barbeCourte
    ? `<path d="M86 112q2 30 18 38q8 4 16 4q8 0 16 -4q16 -8 18 -38q-4 22-14 28q-10 6-20 6q-10 0-20 -6q-10 -6-14 -28z" fill="${c.cheveux}" opacity=".92"/>`
    : c.barbe
      ? `<path d="M88 116q2 38 32 42q30 -4 32 -42q-8 22-32 22q-24 0-32 -22z" fill="${c.barbeGrise ? "#9a9a9a" : c.cheveux}"/>`
      : "";
  const boucle = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.cheveux}"/>`;
  const crepusArriere = c.crepus
    ? `<ellipse cx="120" cy="92" rx="50" ry="44" fill="${c.cheveux}"/>` +
      Array.from({ length: 16 }, (_, i) => { const a = Math.PI * (0.95 + (i / 15) * 1.1); return boucle(120 + Math.cos(a) * 48, 94 + Math.sin(a) * 42, 11); }).join("")
    : "";
  const crepusAvant = c.crepus
    ? `<path d="M84 100q4 -34 36 -36q32 2 36 36q-8 -14 -18 -16q-6 6 -18 4q-12 2 -18 -4q-10 2 -18 16z" fill="${c.cheveux}"/>` +
      [[92, 82, 8], [104, 74, 8], [118, 70, 8], [132, 72, 8], [146, 80, 8]].map(([x, y, r]) => boucle(x, y, r)).join("")
    : "";
  const aureole = c.aureole
    ? `<circle cx="120" cy="96" r="70" fill="#ffd27a" opacity=".28"/><circle cx="120" cy="96" r="62" fill="none" stroke="#f2b93a" stroke-width="5" opacity=".9"/>`
    : "";
  const cheveuxCourts = !c.crepus && !c.turban && !c.voile && c.cheveux
    ? `<path d="M84 104q2 -40 36 -42q34 2 36 42q-6 -20 -16 -24q-20 8 -40 0q-12 6-16 24z" fill="${c.cheveux}"/><path d="M98 74q12 -8 26 -6M112 68q14 -2 26 6" stroke="#fff" stroke-opacity=".16" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : "";
  const cheveuxAvant = c.cheveuxLongs ? `<path d="M85 104q6 -36 35 -36q29 0 35 36q-14 -20 -35 -20q-21 0-35 20z" fill="${c.cheveux}"/>` : "";
  const turban = c.turban ? `<path d="M82 98q4 -40 38 -42q34 2 38 42q-38 -14-76 0z" fill="${c.turban}"/><path d="M84 92q36 -12 72 0" stroke="#cdbf9f" stroke-width="5" fill="none"/>` : "";
  const voileAvant = c.voile ? `<path d="M80 108q2 -54 40 -56q38 2 40 56q-10 -34 -40 -34q-30 0-40 34z" fill="${c.voile}"/>` : "";
  const boucles = c.boucles ? `<circle cx="86" cy="124" r="4" fill="#f2b93a"/>` : "";
  const nez = `<path d="M121 108q5 9 -1 12" stroke="${c.peau === PEAU.fonce ? "#6b3f24" : "#8a5434"}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  const joues = c.femme ? `<circle cx="100" cy="120" r="6" fill="#e0866e" opacity=".35"/><circle cx="140" cy="120" r="6" fill="#e0866e" opacity=".35"/>` : "";

  return `<g>
    <g transform="translate(0 ${dy}) rotate(${tete} 120 150)">${aureole}${crepusArriere}</g>
    <g transform="translate(0 ${dy})">${voileArriere}${cheveuxArriere}${bras(c, -1, o.brasArriere || 0, o.objetArriere)}</g>
    <g>${robe}</g>${assis ? "" : pieds}
    ${manteau}${ceinture}${armure}
    ${c.pectoral && !assis ? `<path d="M92 172l14 92M148 172l-14 92" stroke="#c9a24a" stroke-width="9"/><path d="M86 250q34 10 68 0v18q-34 10 -68 0z" fill="#c9a24a"/>
      <rect x="98" y="186" width="44" height="56" rx="4" fill="#d8b64e" stroke="#a8862e" stroke-width="2"/>
      ${[0, 1, 2, 3].map((r) => [0, 1, 2].map((k) => `<rect x="${102 + k * 13.5}" y="${190 + r * 13}" width="10" height="10" rx="2" fill="${["#c0392b", "#2e8b57", "#2a5caa", "#8e44ad", "#e67e22", "#16a085", "#d4ac0d", "#7f8c8d", "#c0392b", "#1abc9c", "#2c3e8a", "#a0522d"][r * 3 + k]}"/>`).join("")).join("")}` : ""}
    ${c.tablier && !assis ? `<path d="M88 196q32 -10 64 0l12 206q-44 14 -88 0z" fill="#7a4a28"/><path d="M88 196q32 -10 64 0l3 40q-35 -8 -70 0z" fill="#8a5a34"/>
      <path d="M94 198q-4 -34 14 -50M146 198q4 -34 -14 -50" stroke="#5a3418" stroke-width="5" fill="none"/>
      <path d="M84 252q36 8 72 0" stroke="#5a3418" stroke-width="4" fill="none"/><path d="M96 300l6 4M130 330l7 -3M108 360l5 5" stroke="#3a2010" stroke-width="3" opacity=".5" stroke-linecap="round"/>
      <rect x="100" y="262" width="40" height="26" rx="4" fill="#6a3e20"/>` : ""}
    ${c.clochettes && !assis ? Array.from({ length: 9 }, (_, k) => k % 2 ? `<circle cx="${70 + k * 12.5}" cy="${434 + Math.sin(k) * 1.5}" r="5" fill="#e8c34a" stroke="#a8862e" stroke-width="1.5"/>` : `<ellipse cx="${70 + k * 12.5}" cy="${434}" rx="5" ry="6" fill="#b5392b"/>`).join("") : ""}
    <g transform="translate(0 ${dy}) rotate(${tete} 120 150)">
      ${visage}<path d="M138 86q18 22 12 54q-8 18 -26 24q22 -26 14 -78z" fill="#000" opacity=".07"/><path d="M112 150q8 6 16 0v10q-8 4-16 0z" fill="#000" opacity=".12"/>${c.vieux ? `<path d="M99 114q7 5 14 0M127 114q7 5 14 0M106 80q14 -4 28 0M104 87q16 -4 32 0" stroke="#000" stroke-opacity=".22" stroke-width="2" fill="none" stroke-linecap="round"/>` : ""}${barbe}${joues}${nez}
      ${o.larmes ? larmes(o.larmesT || 0) : ""}
      ${yeux(o.yeux || "ouverts", c.femme, o.regard)}
      ${sourcils(o.sourcils || o.yeux, c.barbeGrise ? "#7d7d7d" : "#2a1d15")}
      ${bouche(o.bouche || "sourire", 120, c.barbe ? 128 : c.barbeCourte ? 130 : 126)}
      ${cheveuxCourts}${cheveuxAvant}${crepusAvant}${turban}${voileAvant}${boucles}
      ${c.bandeau ? `<path d="M84 84q36 -16 72 0" stroke="${c.bandeau}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M152 84q12 6 10 22" stroke="${c.bandeau}" stroke-width="6" fill="none" stroke-linecap="round"/>` : ""}
      ${c.lame ? `<rect x="104" y="80" width="32" height="10" rx="3" fill="#e8c34a" stroke="#a8862e" stroke-width="1.5"/>` : ""}
      ${c.soldat ? `<path d="M80 104q0 -50 40 -52q40 2 40 52h-12q-4 -32 -28 -34q-24 2 -28 34z" fill="#bfc3c8"/><path d="M76 104h22" stroke="#9aa0a6" stroke-width="6" stroke-linecap="round"/>
        <path d="M86 102v30q8 6 14 -2v-28z" fill="#a9adb3"/><path d="M92 52q28 -34 56 0" stroke="#b5392b" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M96 50q24 -26 48 0" stroke="#d95a46" stroke-width="5" fill="none"/>` : ""}
    </g>
    <g transform="translate(0 ${dy})">${bras(c, 1, o.brasAvant || 0, o.objet)}</g>
  </g>`;
}

/** Un personnage placé dans une scène : x, y = position des pieds ; sens = 1 vers la droite, -1 vers la gauche. */
function place(o, x, y, echelle = 1, sens = 1) {
  const ombre = o.sansOmbre ? "" : `<ellipse cx="${x + (o.assis ? 30 : 4) * echelle * sens}" cy="${y + 2}" rx="${(o.assis ? 82 : 66) * echelle}" ry="${11 * echelle}" fill="#1a0f08" opacity=".22"/>`;
  return `${ombre}<g transform="translate(${x} ${y}) scale(${echelle * sens} ${echelle}) translate(-120 -450)">${personnage(o)}</g>`;
}
