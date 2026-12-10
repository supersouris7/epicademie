# 0057 — Coffres : une seule échelle, celle des matières

- Statut : Acceptée
- Date : 2026-12-02
- Remplace, pour l’apparence et la taille des coffres : [0044](0044-coffres-de-medaille.md),
  [0050](0050-coffres-de-chapitre.md), [0054](0054-serie-de-feu.md)

## Contexte

Le nom d’un coffre suivait la médaille (bronze à diamant, « Grand », « Méga ») mais son image suivait une
rareté réglée par source (commun à légendaire) : un « Méga coffre de bronze » s’affichait en or. Décision du
client du 02/12 : une seule échelle, la matière.

## Décision

- **Matière** : bronze, argent, or, diamant donnent le nom (« Coffre d’argent », « 2 coffres d’or »), l’image et
  la richesse du contenu, partout (chemins, barre de série, ouverture, bilans). Les mots commun, rare, épique,
  légendaire, « Grand », « Méga » et « Petit coffre » disparaissent de l’écran.
- **Type** : `ChestRarity` reste la clé interne, en correspondance unique avec la matière (`CHEST_MATTER` :
  commun = bronze, rare = argent, épique = or, légendaire = diamant). Les images, la base (`chest` en texte,
  coffres non ouverts en JSON) et les coffres déjà gagnés ne changent pas : aucune migration. Un coffre
  d’avant (sans matière de départ) garde sa matière et ne monte pas.
- **Montée à l’ouverture** : matière de départ (plancher, jamais descendue), puis une chance de monter d’un
  cran, d’un autre, etc. (la dernière chance se répète). Tirage côté serveur à l’attribution du coffre ; l’API
  renvoie la matière de départ (`startRarity`) et la matière finale (`rarity`) ; le contenu est celui de la
  matière finale. Jamais de « garanti » à l’écran.
- **Taille = nombre de coffres** : palier de chapitre 1 coffre, de matière 2, de classe 3, chacun avec sa chance
  de monter. Stockage : un coffre seul ou la liste de ceux du palier (colonne JSON existante).
- **Paramètres** : une table de contenu par matière et les chances de montée, réunies dans `ECONOMY`
  (`economy.ts`) et vérifiées par `economy.test.ts` (gains attendus de toutes les sources proches de
  l’ancien barème). Acad-Héros possible quand un coffre de maîtrise finit en diamant (`diamondHero`).
- **Écran d’ouverture** : un seul coffre à la fois ; on touche le coffre lui-même (aucun bouton « Ouvrir ») ;
  le nombre de coffres restant à ouvrir s’affiche sous le coffre ; saut d’attente discret ; tremblement, flash et
  changement d’image cran par cran. « Réduire les animations » : ni scintillement, ni saut, ni flash.
