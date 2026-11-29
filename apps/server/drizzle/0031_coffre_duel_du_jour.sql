-- Coffre du jour des Duels : une ligne par profil et par jour (exportée et effacée avec la famille).
-- Nouvelle table seulement : compatible avec le code précédent. Retour arrière :
--   DROP TABLE "duel_daily_chests";
CREATE TABLE "duel_daily_chests" (
	"profile_id" uuid NOT NULL,
	"day" date NOT NULL,
	"obtained_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "duel_daily_chests_profile_id_day_pk" PRIMARY KEY("profile_id","day")
);
--> statement-breakpoint
ALTER TABLE "duel_daily_chests" ADD CONSTRAINT "duel_daily_chests_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;