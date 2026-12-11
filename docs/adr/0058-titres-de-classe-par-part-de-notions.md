# 0058 — Titres de classe : part des notions de la classe médaillées

- Statut : Acceptée
- Date : 2026-12-05
- Remplace, pour le palier de classe : [0053](0053-recompenses-de-classe.md)

## Contexte

Le palier de classe exigeait le trophée de chaque matière, donc toutes les notions de toutes les matières au
palier visé : trop long à obtenir.

## Décision

- Le palier de classe se calcule sur les **notions jouables de la classe** (matières disponibles de la classe,
  notions désactivées ou en maintenance exclues) ayant **au moins une médaille** (bronze ou plus, quel que soit
  le niveau).
- Seuils : Coach (bronze) 20 %, Champion (argent) 40 %, Maître (or) 70 %, Grand maître (diamant) 100 %.
  Calcul entier : `done * 100 >= seuil * total` (`classTierReached`, moteur).
- Serveur seul juge (`awardMastery`, rattrapage à la connexion) ; le client ne déclare rien. Les trophées de
  matière et de chapitre ne changent pas.
- Les paliers déjà gagnés restent acquis (insertion idempotente, jamais de retrait) ; ceux que la nouvelle règle
  rend atteints sont attribués au prochain rattrapage.
- Écran : les titres s'affichent sans condition chiffrée ; « Mes titres » n'a pas de texte de règle à changer.
  Amendé (décision client du 01/12/2026, tuile du titre de classe) : la **condition courte** du prochain
  titre (« 40 % des notions médaillées ») est affichée sur la tuile du parcours et, dans « Mes titres »,
  sous le prochain contour seul.
