-- Duels récompensés par profil et par jour (plafond et coffre ; exportés et effacés avec la famille).
-- Nouvelle table seulement : compatible avec le code précédent. Retour arrière :
--   DROP TABLE "duel_daily_rewards";
CREATE TABLE "duel_daily_rewards" (
	"profile_id" uuid NOT NULL,
	"day" date NOT NULL,
	"rewarded" integer DEFAULT 1 NOT NULL,
	"first_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "duel_daily_rewards_profile_id_day_pk" PRIMARY KEY("profile_id","day")
);
--> statement-breakpoint
ALTER TABLE "duel_daily_rewards" ADD CONSTRAINT "duel_daily_rewards_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;