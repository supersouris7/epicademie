-- Étapes du feu de la semaine (docs/adr/0052) : une attribution par profil, semaine et étape. Table
-- nouvelle, aucune donnée existante touchée.
-- Retour arrière : le code précédent ignore la table ; pour la supprimer :
--   DROP TABLE "fire_steps";
CREATE TABLE "fire_steps" (
	"profile_id" uuid NOT NULL,
	"week" date NOT NULL,
	"days" integer NOT NULL,
	"item" text,
	"granted_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fire_steps_profile_id_week_days_pk" PRIMARY KEY("profile_id","week","days")
);
--> statement-breakpoint
ALTER TABLE "fire_steps" ADD CONSTRAINT "fire_steps_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;