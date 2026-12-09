# Parole en Scène : fabrication des vidéos

Chaque vidéo est générée par programme : décors et personnages en SVG, voix de synthèse, sous-titres, musique douce, puis l'écran de fin.

## Prérequis

- Python 3 avec `edge-tts`, `numpy` et `Pillow` ; Node avec `playwright` (Chromium) ; `ffmpeg`.
- Polices : Inter installée sur la machine, DM Serif Display dans `fonts/`.
- Réseau : `speech.platform.bing.com` (voix Microsoft Edge, sans clé).

Voix : Rémy (narrateur), Henri (Paul, Jésus), Vivienne (femmes), Gérard (autres hommes). Voir `VOIX` dans `voix.py`.

## Fabriquer la vidéo d'un jour

Depuis ce dossier, pour le jour N :

1. `jours/jour-N.json` : le texte, réplique par réplique (scène, voix, pastille, sous-titre, carte « À retenir »…).
2. `jours/jour-N.js` : les décors de chaque scène (`SCENES.nom = (ctx) => svg`), avec les personnages de `lib/personnages.js`.
3. Commandes :

```sh
python3 voix.py jours/jour-N.json build/jN            # voix + chronologie (timeline.json)
python3 son.py build/jN                               # bande son (audio.wav)
node apercu.mjs build/jN jours/jour-N.js 6 30 60      # quelques images pour vérifier
node rendu.mjs build/jN jours/jour-N.js build/jN/sans-fin.mp4
python3 fin.py build/jN/sans-fin.mp4 "Colossiens 2 – 1 Thessaloniciens 3" build/jN/jour-N.mp4
ffmpeg -ss 6 -i build/jN/jour-N.mp4 -frames:v 1 -vf scale=720:-1 -q:v 4 build/jN/jour-N.jpg
```

4. Ajouter le jour dans `SCENES` de `src/lib/scenes.ts` (titre, référence, durée, question), puis déposer
   `jour-N.mp4` et `jour-N.jpg` dans `VIDEO_DIR` sur le serveur (`/var/www/exercice-priere-videos`).
   La vidéo n'apparaît dans l'appli qu'à partir du jour N.
