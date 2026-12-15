# Portail des communautés tech de Lomé
Next.js, TypeScript, Neon Postgres, Vercel.

## Installation
1. `npm install`
2. Créer les tables avec `docs/base.sql` dans Neon.
3. Créer `.env.local` : DATABASE_URL, AUTH_SECRET, ADMIN_PASSWORD, RESP_PASSWORD, GEMINI_API_KEY (facultatif).
4. `npm run dev`

## Déploiement
Importer le dépôt dans Vercel et ajouter les mêmes variables.

## Limites du MVP
Un compte partagé par rôle ; le responsable de démonstration gère la communauté n° 1. Modification, suppression des données et comptes individuels restent à faire.
