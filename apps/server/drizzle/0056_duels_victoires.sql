-- Duels joués et gagnés sur le profil (historique, sans classement public) : compteurs pour la fiche du profil.
-- Retour arrière :
--   ALTER TABLE "profiles" DROP CONSTRAINT "profiles_duel_wins_le_games";
--   ALTER TABLE "profiles" DROP CONSTRAINT "profiles_duel_wins_nonnegative";
--   ALTER TABLE "profiles" DROP CONSTRAINT "profiles_duel_games_nonnegative";
--   ALTER TABLE "profiles" DROP COLUMN "duel_wins";
--   ALTER TABLE "profiles" DROP COLUMN "duel_games";
ALTER TABLE "profiles" ADD COLUMN "duel_games" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "duel_wins" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_duel_games_nonnegative" CHECK ("profiles"."duel_games" >= 0);--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_duel_wins_nonnegative" CHECK ("profiles"."duel_wins" >= 0);--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_duel_wins_le_games" CHECK ("profiles"."duel_wins" <= "profiles"."duel_games");