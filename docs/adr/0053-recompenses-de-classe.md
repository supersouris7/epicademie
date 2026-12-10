# 0053 — Récompenses de classe et parcours des matières

- Statut : Acceptée (complète 0050)
- Date : 2026-12-01
- Ticket de pilotage : 170

## Décision

- **Classe** : quand toutes ses matières disponibles ont au moins le trophée d'un palier, méga coffre et titre
  (`classTitle` : Coach, Champion, Maître, Grand maître). Une fois par classe et par palier. Compte une matière
  disponible qui a au moins un chapitre jouable dans la classe (parcours Adulte : profils adultes seulement).
- Un palier gagné le reste ; une matière ajoutée ensuite compte pour les paliers suivants.
- Même moteur et même attribution que 0050 (serveur seul, sous verrou du profil, fin de partie et rattrapage).
- Table à part `class_rewards` (profil, classe, palier ; clé primaire) : la version précédente du code
  l'ignore, alors qu'une sorte nouvelle dans `mastery_rewards` ferait échouer la validation de ses réponses.
- API : `kind: 'classe'` dans les paliers et `mega` (facultatif) sur le coffre.
- Choix de la matière de l'Entraînement en parcours : trophée de chaque matière, puis méga coffre et titre.

## Équilibrage

`ECONOMY.masteryChest.classe`, plus riche à chaque palier que le grand coffre d'une matière :

| Palier  | Rareté     | Pièces | Objets | Rubis |
| ------- | ---------- | ------ | ------ | ----- |
| Bronze  | épique     | 400    | 4      | 3     |
| Argent  | épique     | 500    | 5      | 4     |
| Or      | légendaire | 700    | 5      | 6     |
| Diamant | légendaire | 1000   | 6      | 8     |

## Conséquences

- Les paliers déjà mérités sont donnés à la première connexion après la mise à jour.
- Une classe à une seule matière (parcours Adulte) donne son palier de classe avec le trophée de cette matière.
- Une matière dont toutes les notions sont en maintenance ne compte pas tant qu'elle le reste.
- Retour arrière : image précédente ; la table `class_rewards` est ignorée (`DROP TABLE` pour la retirer).
