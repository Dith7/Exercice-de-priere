# Cartes « Ma Parole pour 2027 »

Petites cartes pliées (45 × 62 mm fermées, 90 × 62 mm à plat), un verset chacune, tirées au sort à la rencontre « Viens ! » du 22 décembre 2026.

- `liste.py` choisit les versets : 37 marqués par les lecteurs de l'appli (badge ♥), 63 promesses choisies, et 10 en anglais (World English Bible). Il écrit `versets.json`.
- `cartes.js` produit les PDF dans `out/` : `NODE_PATH=$(npm root -g) node cartes.js`.

Impression : feuille A4 en paysage, 9 cartes par feuille (3 colonnes × 3 rangées), recto-verso retournement bord court, papier 250 à 300 g : 12 feuilles pour les 100 cartes françaises (la dernière n'en porte qu'une), 2 pour les 10 anglaises. Couper aux traits de coupe (coupes droites d'un bord à l'autre de la feuille), plier au trait pointillé.
