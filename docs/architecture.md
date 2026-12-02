# Architecture du projet

## Technologies

Le projet repose sur :

- Next.js (App Router & Server Actions)
- React (JavaScript / JSX)
- Tailwind CSS
- PostgreSQL & Prisma ORM
- bcryptjs (hachage des mots de passe)
- Express & Socket.IO (communication temps réel)
- ESLint

## Organisation du projet

Les principaux dossiers du dépôt sont :

- `prisma/` : définition du schéma de base de données PostgreSQL (`schema.prisma`)
- `server/` : serveur Node.js / Socket.IO pour la gestion temps réel des salons et du chat
- `src/app/` : pages Next.js (`login`, `register`, `profile`, `room/[id]`) et Server Actions (`src/app/actions/`)
- `src/components/` : composants React réutilisables
- `src/lib/` : client Prisma (`prisma.js`), gestion des sessions signées (`auth.js`) et client Socket.IO (`socket.js`)

## Base de données et Authentification

La persistance des comptes et du modèle relationnel (`user`, `room`, `playlist`, `playlist_item`, `message`) est assurée dans PostgreSQL via Prisma.

L'authentification s'appuie sur des Server Actions Next.js :
- hachage systématique des mots de passe avec `bcryptjs` ;
- session maintenue dans un cookie `httpOnly` signé par HMAC (`SESSION_SECRET`) ;
- vérification côté serveur de l'utilisateur courant avant tout accès ou modification du profil.
