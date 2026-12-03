# Décisions techniques

## Next.js (App Router)

Next.js a été choisi comme framework principal du projet afin de regrouper l'interface React, le routage via `src/app` et la logique serveur (Server Components et Server Actions pour l'authentification et la gestion du profil).

## JavaScript

Le projet utilise JavaScript (`.js` / `.jsx`) plutôt que TypeScript afin de faciliter la prise en main par l'ensemble du groupe.

## PostgreSQL et Prisma

PostgreSQL est utilisé comme système de gestion de base de données relationnelle (compatible avec le serveur pédagogique de l'université). Prisma v5 sert d'ORM pour typer les requêtes, centraliser le schéma dans `prisma/schema.prisma` et gérer les relations entre utilisateurs, salons, playlists et messages.

## Authentification et Sécurité (bcryptjs & HMAC)

Les mots de passe ne sont jamais stockés en clair : ils sont hachés avec `bcryptjs` (facteur de coût 10) lors de l'inscription et de la modification du profil. Les sessions utilisateurs reposent sur un cookie `httpOnly` signé en HMAC-SHA256 côté serveur pour empêcher toute falsification ou usurpation d'identité.

## Socket.IO

Un serveur Node.js / Express dédié utilisant Socket.IO assure la synchronisation temps réel des salons et la messagerie instantanée.

## Tailwind CSS et ESLint

Tailwind CSS est utilisé pour styliser directement les composants React, et ESLint garantit la cohérence du code sur le dépôt.
