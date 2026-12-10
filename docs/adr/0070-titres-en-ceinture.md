# 0070 — Titres en ceinture : ceinture de classe + insigne de matière choisis

- Statut : Acceptée (décision client du 01/12/2026, ticket 177)
- Date : 2026-12-10
- Reprend, sous forme de ceintures : [0055](0055-titres-portes.md) (remplacée par 0056, elle-même
  conservée pour le contour d'avatar de la barre du joueur, hors périmètre ici)

## Contexte

Les titres gagnés (classe et matière) s'affichaient tous ou seulement le meilleur. Le client fournit
deux planches (01/12) : 5 ceintures à emplacement rond vide (base, bronze, argent, or, diamant) et
4 emblèmes de titre de classe (sifflet, coupe, livre et toque, couronne), plus 28 insignes de matière
(7 matières × 4 paliers). L'enfant porte désormais une ceinture et un insigne de son choix.

## Décision

- **Règle d'affichage** : le titre de classe est une **ceinture** (basique par défaut, puis bronze
  Coach, argent Champion, or Maître, diamant Grand maître). Dans l'emplacement rond de la ceinture :
  l'**insigne du titre de matière** choisi (matière + palier), vide si aucun. L'en-tête de
  « Mes progrès » affiche la ceinture choisie avec l'insigne et le libellé
  (« Maître de 5e · Virtuose en Maths »).
- **Enregistrement** : colonne `title_choice` (jsonb) sur `profiles` (migration 0058, réversible ;
  exportée avec le profil, effacée avec lui en cascade). `null` : ceinture de base et emplacement
  vide. Remplit `Profile.titleChoice` (`TitleChoiceSchema` : `belt {grade, tier} | null`,
  `insignia {target, tier} | null`).
- **Point d'accès** : `PUT /profiles/:id/title-choice` (famille, comme le reste du profil).
  **Contrôle serveur** : chaque titre choisi doit être gagné **et récupéré** par le profil
  (`class_rewards.title_at` / `mastery_rewards.title_at` non nul), de la bonne sorte ; sinon 409.
  La ceinture de base et l'emplacement vide (`null`) sont toujours acceptés. Un palier gagné le
  restant, le choix n'est pas revérifié à la lecture.
- **Sélection** : fenêtre « Changer de titre » ouverte depuis l'en-tête de « Mes progrès » ; liste
  la ceinture de base + les titres de classe gagnés, et « Aucun insigne » + les titres de matière
  gagnés. Un toucher applique aussitôt (mutation + cache React Query).
- **Images** : `public/assets/rewards/titles/`, découpées par `pnpm --filter @epicademie/web
assets:titles` à partir des planches de `assets-src/originals/rewards/titles/`. Fond sombre gardé,
  aucun détourage : cases rectangulaires recadrées au plus près ; chaque ceinture est remise à
  l'échelle sur son emplacement rond (`BELT_BOX`) comme les contours d'avatar. Matière sans insigne
  dans la planche : insigne générique (toque de l'emblème Maître sur l'anneau du palier).
- **Emblèmes de classe** : ils illustrent les titres de classe dans la liste des titres gagnés
  (« Mes titres ») et dans l'annonce de gain (fête du titre), à la place de l'avatar dans le contour.
- **Hors périmètre** (interdits) : HUD, MainNav, barre du joueur (l'affichage sous le pseudo reste une
  décision à part), barre d'outils du téléphone, accueil.

## Conséquences

- `CharacterAvatar` + contours (`rewards/frames/`) restent pour la barre du joueur et le parcours ;
  l'en-tête de « Mes progrès », « Mes titres » et la fête du titre passent aux ceintures
  (`BeltArt`, `design/titles.ts`).
- L'export RGPD inclut `title_choice` (colonne du profil) ; l'effacement suit la cascade du profil.
