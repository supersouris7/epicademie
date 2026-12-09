-- Récompenses de maîtrise « à récupérer » (ticket 186) : le serveur marque un coffre ou un titre gagné,
-- le joueur le récupère d'un toucher. Les paliers existants ont déjà été remis : marqués récupérés.
-- Retour arrière :
--   ALTER TABLE "mastery_rewards" DROP COLUMN "collected_at", DROP COLUMN "title_at";
--   ALTER TABLE "class_rewards" DROP COLUMN "collected_at", DROP COLUMN "title_at";
ALTER TABLE "mastery_rewards" ADD COLUMN "collected_at" timestamp with time zone;
--> statement-breakpoint
ALTER TABLE "mastery_rewards" ADD COLUMN "title_at" timestamp with time zone;
--> statement-breakpoint
ALTER TABLE "class_rewards" ADD COLUMN "collected_at" timestamp with time zone;
--> statement-breakpoint
ALTER TABLE "class_rewards" ADD COLUMN "title_at" timestamp with time zone;
--> statement-breakpoint
UPDATE "mastery_rewards" SET "collected_at" = "obtained_at", "title_at" = "obtained_at";
--> statement-breakpoint
UPDATE "class_rewards" SET "collected_at" = "obtained_at", "title_at" = "obtained_at";
