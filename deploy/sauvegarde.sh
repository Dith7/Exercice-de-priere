#!/bin/sh
# N5 : sauvegarde quotidienne, hors du dossier de l'application, gardée 14 jours.
set -eu
DESTINATION=/var/backups/exercice-priere
mkdir -p "$DESTINATION"
chmod 700 "$DESTINATION"
pg_dump --format=custom --dbname="$DATABASE_URL" --file="$DESTINATION/exercice-priere-$(date +%F).dump"
find "$DESTINATION" -name '*.dump' -mtime +14 -delete
# Bible audio : une copie qui s'enrichit chaque jour (rien n'y est effacé) ; la refaire coûterait des semaines de quota.
if [ -n "${AUDIO_DIR:-}" ] && [ -d "$AUDIO_DIR" ]; then
  rsync -a "$AUDIO_DIR"/ "$DESTINATION/audio/"
fi
