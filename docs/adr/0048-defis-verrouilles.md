# ADR 0048 — Défis débloqués par matière

- Statut : Acceptée (remplace en partie 0044 : plus de médaille nouvelle en défi hors notion déjà acquise)
- Date : 2026-11-30
- Ticket de pilotage : 160

## Contexte

Les défis tiraient leurs questions parmi les notions en or ou en diamant, sans seuil : avec une ou deux notions, la
partie tournait en boucle sur les mêmes questions.

## Décision

- Une matière est débloquée à partir de `DEFI_MIN_MEDALS` (5) notions médaillées, **bronze ou mieux**, toutes classes
  confondues. Les questions sont tirées parmi ces notions.
- Règle pure dans le moteur (`defiAccess`, `packages/engine/src/defi.ts`). L'appelant lui donne les notions de la
  matière que le joueur peut ouvrir (chapitres accessibles, hors chapitres retirés) ; une notion désactivée ne compte
  pas. Elle sert aussi à tout autre mode qui doit appliquer le même verrou, serveur compris.
- Écran : cadenas et « 3/5 médailles » (lecteur d'écran : « verrouillé, 3 médailles sur 5 »), ce qu'il reste à gagner
  et un bouton vers l'Entraînement. Les tuiles Contre-la-montre et Survie de l'accueil sont verrouillées tant
  qu'aucune matière n'est débloquée.
- Les médailles se gagnent uniquement à l'Entraînement (Épreuve comprise). En défi, le serveur ne retient la série d'une
  notion que si elle était déjà acquise (or ou diamant) avant la partie ; une notion en bronze ou en argent n'y change
  pas de médaille et ne donne aucun coffre de médaille.
- Pendant le chargement de la progression, les tuiles de l'accueil restent verrouillées, sans compteur ; ensuite elles
  nomment la matière la plus proche (« Maths : 3/5 médailles »).
- « CRITIQUE ! » en défi : seulement pour une réponse juste qui rapporte un bonus de rapidité (`isDefiCritical`).

## Conséquences

- Contre-la-montre et Survie : verrou appliqué par l'écran seul. Le serveur ne contrôle pas le tirage des notions, mais
  une partie en défi ne donne aucune médaille nouvelle sur une notion pas encore acquise ; il continue de recompter les
  points et de plafonner l'XP.
- Une notion acquise peut encore passer d'or à diamant en défi (un coffre par médaille nouvelle, ADR 0044).
- Les notions en bronze ou en argent entrent dans les défis : leur révision espacée suit le résultat, comme avant pour
  toute notion pas encore acquise (seules les notions acquises sont protégées, ADR 0042).
- Aucune migration. Retour arrière : image précédente.
