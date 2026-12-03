# Installation du projet

## Prérequis

Avant d'installer le projet, il faut disposer de :

- Git
- Node.js
- npm
- Un accès à une base de données PostgreSQL (ex. serveur pédagogique de l'université ou instance locale)

## Récupérer le projet

Cloner le dépôt :

`git clone https://github.com/Projet-IL-video-sync/Projet-IL-gestion-de-video-synchroniser-Groupe-N.git`

Entrer dans le dossier du projet :

`cd Projet-IL-gestion-de-video-synchroniser-Groupe-N`

## Configurer les variables d'environnement

Copier le fichier `.env.exemple` vers `.env` à la racine du projet et renseigner les valeurs :

- `DATABASE_URL` : URL de connexion PostgreSQL avec le schéma utilisé
- `SESSION_SECRET` : clé secrète servant à signer les cookies de session

## Installer les dépendances et initialiser Prisma

Installer les dépendances (ce qui génère automatiquement le client Prisma) :

`npm install`

Synchroniser le schéma Prisma avec la base de données PostgreSQL :

`npm run db:push`

## Lancer le serveur de développement

Pour lancer le projet en développement (Next.js + serveur Socket.IO) :

`npm run dev`

L'application web est accessible sur `http://localhost:3000` et le serveur temps réel sur le port `4000`.

## Arrêter le serveur

Pour arrêter le serveur de développement :

`Ctrl + C`

## Administration de la plateforme

Ajouter dans `.env` une clé partagée entre Next.js et le serveur temps réel :

`ADMIN_API_KEY="une-longue-chaine-aleatoire"`

Appliquer le schéma (ajout de la colonne `role`) :

`npm run db:push`

Donner le rôle administrateur à un compte existant (via `npm run db:studio` ou en SQL) :

`UPDATE "user" SET role = 'ADMIN' WHERE username = 'mon_pseudo';`

Le panneau est ensuite accessible sur `http://localhost:3000/admin`.
