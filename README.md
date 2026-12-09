# Exercice de Prière

PWA de suivi de la lecture du Nouveau Testament en 45 jours, du dimanche 8 novembre au mardi 22 décembre 2026.
Le besoin d'origine est dans [docs/cahier-des-besoins.txt](docs/cahier-des-besoins.txt).

## Décisions qui s'écartent du cahier

| Sujet | Cahier | Retenu |
| --- | --- | --- |
| Base de données | SQLite | Postgres, déjà présent sur le VPS |
| Proxy et HTTPS | Caddy | Nginx et Certbot, déjà en place |
| Planification | cron | Minuteurs systemd (`Africa/Douala`) |
| Adresse | Sous-domaine | Domaine dédié : exercice-de-priere.online |
| PIN oublié | Non prévu | Page `/admin` : compte organisateur et phrase secrète |
| Début du programme | Jeudi 5 novembre | Dimanche 8 novembre, fin le mardi 22 décembre |
| F7.1 et F7.2 | Après le lancement | Inclus dès le départ |
| Rattrapage | Sans limite | Sans limite ; la phrase du PDF reste un conseil |
| Identification | Pseudo puis PIN, un seul parcours | Deux onglets : créer un compte, se connecter |
| Tableau du groupe | Une seule liste | Ligues par manches, et une liste complète « Tous » |
| Partage (F7.1) | Texte | Image avec pseudo, progression, ligue et logo |
| Administration | Aucune | Vue d'ensemble, messages d'encouragement, PIN oublié |

La date de début se règle dans [src/lib/program.ts](src/lib/program.ts). Après un changement, relancer `npm run db:seed` pour aligner les dates en base.

Choix pris par défaut, faciles à changer : rappel du soir à 19h, code temporaire non forcé à changer.

## Ligues

Inspirées de Duolingo et réglées dans [src/lib/leagues.ts](src/lib/leagues.ts).

- 5 manches de 9 jours, comme les blocs du calendrier papier. Tout le monde commence en Bronze.
- Chaque jour coché rapporte 1 point dans la manche où il est coché : un jour rattrapé compte aussi.
- En fin de manche : 7 points ou plus pour monter d'une ligue, moins de 4 pour descendre d'une ligue.
- Le passage dépend de seuils et non d'un rang, et tout se recalcule à partir des dates de pointage.
- Limite connue : décocher puis recocher un ancien jour rapporte à nouveau un point dans la manche en cours.

## Animations et guidage

- [src/app/animations.css](src/app/animations.css) regroupe tout le mouvement, coupé si le téléphone demande de réduire les animations.
- Un seul élément de guidage s'affiche à la fois ([src/components/attention.ts](src/components/attention.ts)) : installation, visite guidée, conseils, encouragement.
- Au lancement, le service worker enregistre les pages principales et leurs fichiers, même non visités. Un pointage met à jour les pages de progression.

## Développement

Prérequis : Node 20.9 ou plus récent, et une base Postgres locale.

```sh
npm install
cp .env.example .env          # puis remplir les valeurs
npm run db:migrate
npm run db:seed
npm run dev                   # http://localhost:3100
```

Pour simuler une date, ajouter `PROGRAM_TODAY_OVERRIDE=2026-11-19` au `.env`. Ne jamais le définir en production.

## Tests

```sh
npm run typecheck
npm test
```

Les tests de base de données sont ignorés par défaut. Ils **effacent les tables** de la base indiquée, qui doit donc être dédiée :

```sh
TEST_DATABASE_URL=postgres://postgres@127.0.0.1:5432/exercice_priere_test npm test
```

## Déploiement sur le VPS

Remplacer `DOMAINE`. Le domaine doit déjà pointer vers le VPS (enregistrement A).

```sh
# 1. Base de données
sudo -u postgres psql -c "CREATE USER exercice_priere WITH PASSWORD '...'"
sudo -u postgres psql -c "CREATE DATABASE exercice_priere OWNER exercice_priere"

# 2. Application, dans /var/www/exercice-priere
cp .env.example .env          # valeurs de production, chmod 600 .env
npm ci
npm run build
npm run db:migrate
npm run db:seed
npm run admin:create -- Madex CODE_PIN
pm2 start deploy/ecosystem.config.cjs && pm2 save

# 3. Nginx et HTTPS
sed 's/DOMAINE/exercice-de-priere.online/g' deploy/nginx.conf.template > /etc/nginx/sites-available/exercice-priere
ln -s /etc/nginx/sites-available/exercice-priere /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
certbot --nginx -d exercice-de-priere.online -d www.exercice-de-priere.online

# 4. Rappels et sauvegardes
cp deploy/systemd/* /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now exercice-priere-rappel-matin.timer exercice-priere-rappel-soir.timer exercice-priere-sauvegarde.timer
```

`npm ci` doit installer les dépendances de développement, car `drizzle-kit` et `typescript` servent à la compilation.

Pour vérifier les minuteurs et lancer un envoi à la main :

```sh
systemctl list-timers 'exercice-priere*'
systemctl start exercice-priere-rappel@matin.service
journalctl -u exercice-priere-rappel@matin.service
```

Un envoi est enregistré pour la journée : relancer le même moment le même jour ne renvoie rien.

### À vérifier sur de vrais téléphones

L'abonnement aux notifications et leur réception n'ont pas pu être testés avant la mise en ligne en HTTPS. À contrôler sur un Android et un iPhone :

1. Installer l'app, puis activer les rappels depuis l'app installée.
2. Lancer un envoi à la main : la notification arrive et son appui ouvre l'accueil.
3. Désactiver les rappels : la ligne disparaît de `push_subscriptions`.

Après une mise à jour du fichier `public/sw.js`, augmenter `VERSION` en tête du fichier.
