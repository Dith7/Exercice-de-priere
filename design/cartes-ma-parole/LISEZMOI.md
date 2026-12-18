# Cartes « Ma Parole pour 2027 »

Petites cartes pliées (47 × 66 mm fermées, 94 × 66 mm à plat), un verset chacune, tirées au sort à la rencontre « Viens ! » du 22 décembre 2026.

- `liste.py` choisit les versets : 37 marqués par les lecteurs de l'appli (badge ♥), 63 promesses choisies, et 10 en anglais (World English Bible). Il écrit `versets.json`.
- `cartes.js` produit les PDF dans `out/` : `NODE_PATH=$(npm root -g) node cartes.js`.

Impression : A4, 8 cartes par feuille (2 colonnes × 4 rangées), recto-verso bord long, papier 250 à 300 g : 13 feuilles pour les 100 cartes françaises, 2 pour les 10 anglaises. Couper aux traits de coupe (coupes droites d'un bord à l'autre de la feuille), plier au trait pointillé.

## Version paysage (9 par A4)

`cartes-paysage.js` produit `out/cartes-ma-parole-2027-fr-paysage.pdf` et `out/cartes-my-word-2027-en-paysage.pdf` : carte pliée en haut, comme une carte de vœux, 62 × 45,5 mm fermée (62 × 91 mm à plat), 3 colonnes × 3 rangées. Au recto, le dos de la carte est imprimé à l'envers au-dessus de la couverture ; au verso, l'intérieur est tourné d'un demi-tour : c'est voulu, la carte est à l'endroit une fois pliée. 12 feuilles pour les 100 cartes françaises (la dernière n'en porte qu'une), 2 pour les 10 anglaises. Mêmes réglages d'impression.
