# Flyer « Viens ! »

Rencontre de clôture du 22 décembre 2026. Rendu HTML/CSS dans Chromium (Playwright), 1080 × 1350 à l'échelle 2 (2160 × 2700).

```sh
node design/flyer-viens/flyer.js        # fr et en → design/flyer-viens/out/flyer-viens-{fr,en}.png
```

Puis, pour l'appli (fichiers servis par `/api/rencontre/flyer`, visibles des lecteurs seulement si l'organisateur le permet) :

- JPEG qualité 88 → `private/flyers/flyer-viens-{fr,en}.jpg`
- PDF 160 × 200 mm (JPEG qualité 93) → `private/flyers/flyer-viens-{fr,en}.pdf`

Polices : Google Fonts (Luckiest Guy, Anton, Great Vibes, Montserrat). Photo du groupe : fournie par l'organisateur, détourée ; non versionnée (assets/groupe-detoure.webp, à remettre avant de relancer le script).
