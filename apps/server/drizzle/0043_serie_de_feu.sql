-- Série de feu (docs/adr/0054) : un coffre par profil, cycle et rang. Table nouvelle, aucune donnée
-- existante touchée : les tables de l'ancien feu de la semaine et ses attributions sont gardées.
-- Retour arrière : le code précédent ignore la table ; pour la supprimer :
--   DROP TABLE "streak_chests";
CREATE TABLE "streak_chests" (
	"profile_id" uuid NOT NULL,
	"cycle" date NOT NULL,
	"days" integer NOT NULL,
	"granted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"unseen_chest" jsonb,
	CONSTRAINT "streak_chests_profile_id_cycle_days_pk" PRIMARY KEY("profile_id","cycle","days")
);
--> statement-breakpoint
ALTER TABLE "streak_chests" ADD CONSTRAINT "streak_chests_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;