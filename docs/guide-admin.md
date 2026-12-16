# Guide rapide de l’administrateur
1. Se connecter en « Admin Institut ».
2. Responsables : examiner les inscriptions et demandes de nouvelles communautés. L’approbation d’une nouvelle communauté crée sa fiche ; une demande de responsable crée également son compte. Les propositions d’événements pour une nouvelle communauté sont publiées seulement après approbation.
3. Communautés : ajouter la communauté et son référent, après son accord. Les coordonnées restent privées.
4. Événements : saisir la date, les heures, le thème, le maximum attendu et une URL d’affiche. Une communauté peut cocher « À la une » pour promouvoir son rendez-vous. Un avertissement de date déjà occupée permet de confirmer et continuer. Ne pas inscrire d’informations personnelles sur les participants dans les notes.
5. Conventions : saisir les dates ; une alerte apparaît 60 jours avant l’échéance.
6. Tableau de bord : lire les chiffres, exporter en CSV ou générer un bilan (à relire).
7. Journal : consulter les connexions, créations et exports.
8. Mentions légales : la page publique `/mentions-legales` est une notice de prototype. Remplacer son contact de démonstration et faire valider le texte, les durées et les transferts avant toute mise en service.

Les comptes individuels de responsables sont rattachés à une seule communauté et restent bloqués tant que l’Admin Institut ne les a pas approuvés. Le compte démo `RESP_PASSWORD` conserve l’accès à la communauté n° 1. Les conventions, le journal, l’approbation et l’export sont réservés au rôle Admin Institut.

Pour une base Neon déjà installée, appliquer une fois `docs/migrations/2026-responsables-evenements.sql`, puis `docs/migrations/2026-communautes-evenements-publics.sql`. Les deux migrations sont additives et peuvent être rejouées sans recréer les données existantes. Les installations neuves peuvent partir de `docs/base.sql`.
