# Vérification des programmes en vigueur — 10/12/2026 (CM1 → 3e, toutes matières)

Vérification demandée par le ticket de pilotage #42 : pour chaque classe et chaque matière, la référence du
programme en vigueur à la rentrée 2026 (année scolaire 2026-2027) et la fidélité des objectifs cités, à partir des
textes officiels téléchargés (BO n° 22 du 28/05/2026, BO n° 12 du 19/03/2026, BO n° 24 du 11/06/2026, BO n° 24 du
13/06/2024, arrêté EMC 2024, calendriers de mise en œuvre). L'article 3 des trois arrêtés de 2026 confirme une
application échelonnée : CP et CM1 à la rentrée 2026, CE1/CE2/CM2/6e à la rentrée 2027.

## Références vérifiées, par matière et par classe

| Matière                              | Classe           | Programme en vigueur en 2026-2027                                                                                                                                   | Registre                                                           |
| ------------------------------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| français                             | CM1, CM2, 6e     | arrêté du 17/04/2025, BO n° 16 du 17/04/2025 (CM1 et 6e rentrée 2025, CM2 rentrée 2026)                                                                             | `francais-cycle3-2025`                                             |
| français                             | 5e, 4e, 3e       | arrêté du 18/02/2026, BO n° 10 du 05/03/2026 (5e rentrée 2026 ; 4e et 3e suivies en avance par décision produit, l'ancien programme 2020 y étant encore en vigueur) | `francais-cycle4-2026`                                             |
| mathématiques                        | CM1, CM2, 6e     | arrêté du 17/04/2025, BO n° 16 du 17/04/2025 (même calendrier)                                                                                                      | `maths-cycle3-2025`                                                |
| mathématiques                        | CE2 (évaluation) | BO n° 41 du 31/10/2024                                                                                                                                              | `build.ts`                                                         |
| mathématiques                        | 5e, 4e, 3e       | arrêté du 18/02/2026, BO n° 10 du 05/03/2026 (comme le français)                                                                                                    | `maths-cycle4-2026`                                                |
| histoire-géographie                  | CM1              | arrêté du 22/04/2026 (MENE2608631A), BO n° 22 du 28/05/2026, annexe 4 — rentrée 2026                                                                                | `hg-cycle3-2026`                                                   |
| histoire-géographie                  | CM2, 6e          | BOEN n° 31 du 30/07/2020 et BOEN n° 25 du 22/06/2023 — jusqu'à la rentrée 2027                                                                                      | `cycle3-2020`                                                      |
| histoire-géographie                  | 5e, 4e, 3e       | BOEN n° 31 du 30/07/2020 (cycle 4 non modifié par les arrêtés de 2026)                                                                                              | `cycle4-2020`                                                      |
| langues vivantes (anglais, espagnol) | CM1              | arrêté du 26/02/2026 (MENE2602911A), BO n° 12 du 19/03/2026, annexe 2 — rentrée 2026                                                                                | `lve-cm-2026`                                                      |
| langues vivantes                     | CM2              | cycle 3 de 2020 — jusqu'à la rentrée 2027                                                                                                                           | `cycle3-2020`                                                      |
| langues vivantes                     | 6e, 5e, 4e, 3e   | arrêté du 05/05/2025, BO n° 22 de 2025 (annexe 3 anglais, annexe 9 espagnol), niveau A2 du CECRL — 6e rentrée 2025, 5e 2026, 4e 2027, 3e 2028                       | `lv-college-2025`, `anglais-college-2025`, `espagnol-college-2025` |
| sciences et technologie              | CM1              | arrêté du 05/06/2026 (MENE2611650A), BO n° 24 du 11/06/2026, annexe 2 — rentrée 2026                                                                                | (texte cité dans `sciences-cm1.md`)                                |
| sciences et technologie              | CM2, 6e          | BOEN n° 31 du 30/07/2020 et BOEN n° 25 du 22/06/2023 — jusqu'à la rentrée 2027                                                                                      | `cycle3-2020`                                                      |
| SVT, physique-chimie                 | 5e, 4e, 3e       | BOEN n° 31 du 30/07/2020 (cycles 2-3 seuls modifiés en 2026)                                                                                                        | `cycle4-2020`                                                      |
| technologie                          | 5e, 4e, 3e       | arrêté du 09/02/2024, BO n° 9 du 29/02/2024 (MENE2402802A) — 5e rentrée 2024, 4e 2025, 3e 2026                                                                      | `sciences/techno/sources.ts`                                       |
| EMC                                  | CM1 → 3e         | arrêté du 29/05/2024 (MENE2413934A), BO n° 24 du 13/06/2024 — entrée en vigueur progressive 2024-2026, en vigueur partout en 2026-2027                              | `emc-2024`                                                         |

## Corrections faites dans cette PR

- `campus/tree.ts` : les cinq sources « à vérifier » du Campus sont résolues — SVT et physique-chimie cycle 4
  confirmées au BOEN n° 31 du 30/07/2020 ; mathématiques cycle 4 corrigées en BO n° 10 du 05/03/2026 (et non 2020) ; technologie cycle 4 corrigée en BO n° 9 du 29/02/2024 ; langues vivantes cycle 4 corrigées en arrêté du
  05/05/2025, BO n° 22 de 2025, niveau A2 du CECRL. `checked: true` partout.
- `histoire/kit.ts` : la référence de la classe de CM1 passe du cycle 3 de 2020 (hors vigueur au CM1 depuis la
  rentrée 2026) au BO n° 22 du 28/05/2026, annexe 4.

## Vérifié conforme, sans changement

Mathématiques (toutes classes), français (toutes classes), anglais CM1 (BO n° 12 de 2026) et CM2 (2020 jusqu'en
2027), espagnol collège (annexe 9 de 2025), EMC (2024), histoire-géographie CM2/6e (2020 + 2023) et cycle 4 (2020),
sciences CM2/6e (2020), SVT/physique-chimie/technologie cycle 4, chapitres « se repérer » CM1 (déjà sur le BO
n° 22 de 2026).

## Reste à faire (suivi dans les fichiers par classe)

- Attendus essentiels absents : lignes « absente » des fichiers `*-cm1.md` à `*-3e.md` (notamment lots
  `hi-cm1-05`, `hi-cm1-07`, `hi-cm1-08`, `ge-cm1-05`…`ge-cm1-08`, `st-cm1-07`, `st-cm1-10`…`st-cm1-12`).
- Chapitres en ligne mais hors programme 2026-2027 au CM1 : conservés en l'état et toujours cités au programme de
  2020 (voir le bas de `histoire-cm1.md`, `geographie-cm1.md`, `sciences-cm1.md`).
- Re-citer sur le BO n° 24 de 2026 les faits des chapitres CM1 de sciences actuellement cités au cycle 3 de 2020
  (lots `st-cm1-*`) ; basculer le kit géographie CM1 sur `hg-cycle3-2026` avec les lots `ge-cm1-05`…`ge-cm1-08` (les
  seuls chapitres CM1 de géographie en ligne, `gcm1-lieux` et `gcm1-se-loger`, sont hors programme 2026 et gardent
  la citation 2020).
