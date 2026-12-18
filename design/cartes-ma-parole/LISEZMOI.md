# Cartes « Ma Parole pour 2027 »

Cartes pliées (85 × 55 mm fermées), un verset chacune, tirées au sort à la rencontre « Viens ! » du 22 décembre 2026.

- `liste.py` choisit les versets : 37 marqués par les lecteurs de l'appli (badge ♥), 63 promesses choisies, et 10 en anglais (World English Bible). Il écrit `versets.json`.
- `cartes.js` produit les PDF dans `out/` : `NODE_PATH=$(npm root -g) node cartes.js`.

Impression : A4, 4 cartes par feuille, recto-verso bord long, papier 250 à 300 g. Couper aux traits de coupe, plier au trait pointillé.
