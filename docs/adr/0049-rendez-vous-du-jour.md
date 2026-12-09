# 0049 — Rendez-vous du jour : quêtes, coffre du jour, feu de la semaine

- Statut : Acceptée
- Date : 2026-11-30

## Contexte

Le jeu n'avait aucune boucle quotidienne. Contraintes : jamais de quête de durée, ni message de
perte, ni notification, ni rappel de révision visible par l'enfant ([ADR 0017](0017-moteur-adaptatif.md)).

## Décision

- Trois quêtes par jour, tirées par le serveur au premier appel du jour parmi les quêtes faisables
  (classe jouée, chapitres ouverts à la famille, notions en maintenance exclues) : médaille nouvelle,
  5 réponses trouvées seul du premier coup, boss, notion découverte ; « Termine une série » complète.
- Le tirage est figé dans `daily_quests` (clé profil + jour). La progression n'est pas stockée : elle
  se calcule sur les faits déjà enregistrés (réponses, parties, médailles). Les autres modules ne
  changent pas et le client ne déclare rien.
- Coffre du jour (`ECONOMY.dailyChest` : 20 pièces, 1 Indice garanti, 1 objet au hasard) : demandé
  par l'enfant, une seule fois par jour (mise à jour conditionnelle de `chest_opened_at`, profil
  verrouillé).
- Feu de la semaine : une bûche par jour joué (réponse, partie ou duel), complet à 4, calculé du
  lundi au dimanche ; rien n'est stocké (son coffre :
  [ADR 0051](0051-coffre-de-flamme.md)).
- « Jour » : fuseau de la famille (`config.timeZone`), commun à tous ses profils, comme la répétition
  espacée.

## Conséquences

- Un coffre non ouvert à minuit n'est pas reporté ; aucun message ne le signale.
- Le premier appel du jour écrit en base (tirage), bien qu'il s'agisse d'une lecture ; la vue parent
  (`played-days`) est en lecture seule.
- Une médaille rendue impossible en cours de journée (notion mise en maintenance) laisse la quête
  ouverte jusqu'au lendemain.

## Options écartées

- Compteurs mis à jour par chaque module de jeu : couplage et risque d'écart avec les faits.
- Coffre crédité automatiquement en fin de partie : le moment de l'ouverture disparaît.
- Fuseau par profil : aucun profil n'en porte, et les familles jouent dans un même fuseau.
