# Portail des communautés tech de Lomé
Next.js, TypeScript, Neon Postgres, Vercel.

## Installation
1. `npm install`
2. Créer les tables avec `docs/base.sql` dans Neon. Pour une base déjà existante, exécuter une fois `docs/migrations/2026-responsables-evenements.sql`.
3. Créer `.env.local` : DATABASE_URL, AUTH_SECRET, ADMIN_PASSWORD, RESP_PASSWORD, GEMINI_API_KEY (facultatif).
4. `npm run dev`

## Déploiement
Importer le dépôt dans Vercel et ajouter les mêmes variables.

## Accès et données
- Visiteur : consultation des communautés, de leurs événements et des événements publics.
- Admin Institut : accès aux communautés, conventions, journal, export et approbation des responsables.
- Responsable communauté : compte individuel lié à une communauté, activé après approbation par l’Admin Institut. L’accès démo partagé reste disponible via `RESP_PASSWORD`.
- Les conventions et le journal sont protégés côté serveur, pas seulement masqués dans la navigation.
- Le formulaire d’événement recueille la date, les heures, le thème, le nombre maximal attendu et une URL d’affiche avec aperçu. Un conflit de date est signalé sans empêcher l’enregistrement.
- Les inscriptions de responsables restent en attente jusqu’à leur approbation. Les visiteurs ne voient ni les coordonnées des référents ni les comptes rendus d’événements.
- L’index unique `evenements_atelier_notion_unique` et le contrôle du formulaire empêchent de recréer un doublon exact « Atelier Notion ».
- La page `/mentions-legales` décrit les données du prototype. Son contact, les transferts, les bases légales et les procédures doivent être validés par l’Institut avant production.

## Limites du MVP
Le responsable de démonstration partagé reste limité à la communauté n° 1. La purge des données à la clôture du pilote est manuelle. Modification et suppression générale des données restent à faire.
