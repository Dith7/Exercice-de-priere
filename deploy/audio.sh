#!/bin/sh
# Bible audio : chaque matin, juste après la remise à zéro du quota gratuit de Gemini (9h à Douala),
# produit les chapitres manquants avec toutes les clés du .env (GEMINI_API_KEY, _V2, _V3…),
# le français en priorité ; l'anglais avec le quota restant une fois le français entièrement fait.
set -u
cd /var/www/exercice-priere
npm run -s audio -- --langue auto
