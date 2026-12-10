-- Médailles par difficulté (docs/adr/0068) : `best_level` enregistre le plus haut niveau (1 à 5) auquel une série a été réussie
-- (0 = inconnu, cas de toutes les lignes existantes). `best_series` (la médaille acquise) n'est ni modifiée ni recalculée :
-- aucun joueur ne perd de médaille, les récompenses déjà ouvertes ne sont pas redonnées.
-- Retour arrière :
--   ALTER TABLE "skill_states" DROP CONSTRAINT "skill_states_best_level_range";
--   ALTER TABLE "skill_states" DROP COLUMN "best_level";
ALTER TABLE "skill_states" ADD COLUMN "best_level" smallint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "skill_states" ADD CONSTRAINT "skill_states_best_level_range" CHECK ("skill_states"."best_level" between 0 and 5);