-- Kit de départ : 5 objets Indice pour les profils existants (les nouveaux le reçoivent à leur
-- création). Ajout au stock déjà gagné, plafonné à 9 (MAX_ITEM_STOCK). Aucune donnée retirée :
-- le code précédent reste compatible.
-- Retour arrière : restaurer la sauvegarde prise avant la migration ; sans elle, les indices
-- offerts restent (sans effet sur l'ancien code).
INSERT INTO "inventory" ("profile_id", "item", "count")
SELECT "id", 'indice', 5 FROM "profiles"
ON CONFLICT ("profile_id", "item") DO UPDATE SET "count" = LEAST("inventory"."count" + 5, 9);
