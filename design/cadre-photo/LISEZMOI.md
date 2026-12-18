# Cadre photo « Viens ! » : fiche de fabrication et photomontage

- `fiche.js` produit `out/cadre-photo-fiche-fabrication.pdf` (2 pages A4 : cotes et consignes pour l'imprimeur, poignées au dos et conseils pour le jour J) : `NODE_PATH=$(npm root -g) node fiche.js`.
- `montage.py` compose `cadre-photo-montage.jpg` : fond de parc flou dessiné, photo du groupe détourée du flyer (`design/flyer-viens/assets/groupe-detoure.webp`, non versionnée), cadre numérique posé devant deux visages, la main du jeune homme assis repassée devant le bord du cadre.
- `apercu-petit.jpg` et `montage-petit.jpg` sont les images intégrées à la fiche.

Le fichier à imprimer reste `cadre-photo-70x100-impression.pdf` (généré par `design/souvenirs-viens`).
