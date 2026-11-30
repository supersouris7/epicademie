-- Statistiques d'usage : catégorie grossière d'appareil par partie (nulle pour les parties
-- existantes) et opposition de la famille (acceptation par défaut).
-- Retour arrière : le code précédent ignore ces colonnes ; pour les supprimer :
--   DROP INDEX "sessions_started_at_idx";
--   ALTER TABLE "sessions" DROP COLUMN "device_type";
--   ALTER TABLE "sessions" DROP COLUMN "device_system";
--   ALTER TABLE "sessions" DROP COLUMN "device_installed";
--   ALTER TABLE "families" DROP COLUMN "usage_stats";
ALTER TABLE "families" ADD COLUMN "usage_stats" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "sessions" ADD COLUMN "device_type" text;--> statement-breakpoint
ALTER TABLE "sessions" ADD COLUMN "device_system" text;--> statement-breakpoint
ALTER TABLE "sessions" ADD COLUMN "device_installed" boolean;--> statement-breakpoint
CREATE INDEX "sessions_started_at_idx" ON "sessions" USING btree ("started_at");