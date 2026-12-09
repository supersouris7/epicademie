-- Coffre de la série « à ouvrir » (ticket de pilotage 203) : gagné, il attend l'appui du joueur ; le butin
-- n'est crédité qu'à l'ouverture. Les coffres déjà accordés (butin déjà remis) sont marqués ouverts.
-- Retour arrière :
--   ALTER TABLE "streak_chests" DROP COLUMN "opened_at";
ALTER TABLE "streak_chests" ADD COLUMN "opened_at" timestamp with time zone;
--> statement-breakpoint
UPDATE "streak_chests" SET "opened_at" = "granted_at";
