// Logo Exercice de Prière vectorisé (livre, flamme, nom) : couleurs au choix selon le fond.
const P = require('./parts.json');
let n = 0;
// variante : 'clair' (fond blanc : vert d'origine) ou 'sombre' (fond vert : blanc + flamme dorée)
module.exports = function logoSvg({ variante = 'clair', nom = true, style = '' } = {}) {
  const id = 'fl' + (n++);
  const coul = variante === 'sombre' ? '#ffffff' : '#03615d';
  const h = nom ? P.h : 330;
  return `<svg viewBox="0 0 ${P.w} ${h}" style="${style}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${P.fy[0]}" x2="0" y2="${P.fy[1]}"><stop offset="0" stop-color="#ffd54f"/><stop offset=".55" stop-color="#f6b62a"/><stop offset="1" stop-color="#e8901c"/></linearGradient></defs>`
    + `<path d="${P.livre}" fill="${coul}"/><path d="${P.flamme}" fill="url(#${id})"/>${nom ? `<path d="${P.texte}" fill="${coul}"/>` : ''}</svg>`;
};
