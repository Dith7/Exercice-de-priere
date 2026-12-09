#!/bin/sh
# Déclenche un rappel : rappel.sh matin | rappel.sh soir | rappel.sh formation | rappel.sh formation-relance | rappel.sh rattrapage | rappel.sh manche | rappel.sh anniversaire
# Le secret passe par l'entrée standard pour ne pas apparaître dans la liste des processus.
set -eu
printf 'header = "Authorization: Bearer %s"\n' "$CRON_SECRET" | curl --config - \
  --fail --silent --show-error --max-time 300 \
  --request POST "http://127.0.0.1:3002/api/cron/rappels?moment=$1"
echo
