-- Suites de la relecture sécurité du Campus v4 (PR 755, ticket supersouris7/academy-fighters-pilotage#249) :
-- 1. CHECK de cohérence étape/voie sur campus_sites (défense en profondeur) : étape 1 commune (sans voie), étapes 2 et 3 avec une voie.
-- 2. Purge datée de l'archive campus_v3_archive (carnets v3 d'enfants) : accord du client du 2026-12-10 (ticket #249) ; toutes les
-- lignes archivées avant ce passage sont supprimées (minimisation des données). La purge est IRRÉVERSIBLE : le retour arrière de la
-- migration 0054 ne pourra plus restaurer les tables v3 depuis l'archive.
-- Retour arrière (la contrainte est retirée ; la purge de l'archive, elle, ne se défait pas) :
--   ALTER TABLE "campus_sites" DROP CONSTRAINT "campus_sites_step_lane";
ALTER TABLE "campus_sites" ADD CONSTRAINT "campus_sites_step_lane" CHECK (("campus_sites"."step" = 1 and "campus_sites"."lane" is null) or ("campus_sites"."step" > 1 and "campus_sites"."lane" is not null));--> statement-breakpoint
-- Purge datée de l'archive v3 (accord client, 2026-12-10) : les carnets archivés avant ce jour partent.
DELETE FROM "campus_v3_archive" WHERE "archived_at" < now();
