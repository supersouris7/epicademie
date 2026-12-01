-- Coffre de flamme (docs/adr/0051) : un coffre par profil et par semaine. Table nouvelle, aucune
-- donnée existante touchée.
-- Retour arrière : le code précédent ignore la table ; pour la supprimer :
--   DROP TABLE "fire_chests";
CREATE TABLE "fire_chests" (
	"profile_id" uuid NOT NULL,
	"week" date NOT NULL,
	"opened_at" timestamp with time zone DEFAULT now() NOT NULL,
	"unseen_chest" jsonb,
	CONSTRAINT "fire_chests_profile_id_week_pk" PRIMARY KEY("profile_id","week")
);
--> statement-breakpoint
ALTER TABLE "fire_chests" ADD CONSTRAINT "fire_chests_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;