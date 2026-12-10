# 0065 — Campus v3 « L'université qui grandit » : quartiers, cartes de décision, étoiles, validés par le serveur

- Statut : Remplacée par [l'ADR 0066](0066-campus-v4.md) (Campus v4) ; avait remplacé la v2 de l'ADR 0063 pour le contenu et l'interface
- Date : 2026-12-06

## Décision

- **Quatre quartiers** (Écologie, Technologie, Informatique, Maths appliquées) de trois bâtiments à trois niveaux et d'un
  monument ; Langues est visible mais bâché (« Bientôt »). Catalogue unique dans `packages/content/src/campus/catalog.ts` :
  ajouter un bâtiment, un projet, un événement ou un décor est une donnée et son générateur de cartes.
- **Cartes de décision** (tri, méthode, calcul, comparaison, recommandation, justification, remise en ordre) tirées par des
  générateurs à contraintes ; chaque erreur montre une conséquence et laisse un nouvel essai. Un tirage par graine ; la
  1re partie d'un niveau est le scénario par défaut. Réponse = identifiant du choix (`ordre` : identifiants séparés par des
  virgules). Les cartes ne quittent le serveur que sans leur réponse.
- **Économie** : 1er bâtiment d'un quartier 40 pièces (Jardin gratuit), 2e et 3e 120 et 180, niveaux 90 et 150, monument 200,
  décors 20 à 60. **Campagnes, rejeux, projets et événements gratuits** : un échec ne coûte rien. Barème dans `CAMPUS_COSTS`.
- **Récompenses non monétaires** : étoiles (3 sans erreur, 2 avec une ou deux erreurs, 1 sinon, meilleur score gardé), titres
  de campus (calculés), population (4 par niveau), décors gagnés par projets et événements. Aucun gain d'XP, de pièces ou de coffre.
- **Événements** : après chaque 3e campagne de bâtiment, un événement éligible apparaît (ordre du catalogue, sans hasard) ; un
  seul à la fois, sans expiration, ignorable.
- **Serveur** : `campus_equipment` (+ étoiles), `campus_notebook` (+ étoiles, phrase du carnet), `campus_runs` (+ erreurs),
  `campus_unlocks` (projets, monuments, événements), `campus_decor`, `campus_profile` (compteur). Achat atomique (profil
  verrouillé `FOR UPDATE`, débit conditionnel, mise à jour conditionnelle). Migration 0053 réversible ; l'Observatoire de la
  v2 (jamais en production) et les campagnes en cours sont supprimés, Jardin, Station et Serre gardent niveau et état.
- **Interface** : vue de côté dessinée en code (`art.tsx`), un quartier par écran sur smartphone, plusieurs en panorama sur
  grand écran ; aucun emoji ; chaque image du lot Campus remplacera le SVG correspondant quand elle existera.

## Conséquences

- Les notions sont du cycle 4, sources **à vérifier** : le jeu n'affiche jamais de classe (relecture Pédagogie avant publication).
- La simulation de l'économie (`economy.test.ts`) porte les 12 bâtiments au niveau 3 en 88 jours pour un élève à 35 % de réussite.
