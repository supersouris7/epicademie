# ADR 0047 — Défis débloqués par matière

- Statut : Acceptée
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
- « CRITIQUE ! » en défi : seulement pour une réponse juste qui rapporte un bonus de rapidité (`isDefiCritical`).

## Conséquences

- Contre-la-montre et Survie : verrou appliqué par l'écran seul ; le serveur n'ouvre aucune récompense de plus qu'à
  l'Entraînement sur ces notions et continue de recompter les points.
- Les notions en bronze ou en argent entrent dans les défis : leur révision espacée suit le résultat, comme avant pour
  toute notion pas encore acquise (seules les notions acquises sont protégées, ADR 0042).
- Aucune migration. Retour arrière : image précédente.
