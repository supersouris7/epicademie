-- Titres portés (docs/adr/0055) : ceinture et insigne choisis, une ligne par profil. Table nouvelle,
-- aucune donnée existante touchée : sans ligne, la ceinture de base s'affiche.
-- Retour arrière : le code précédent ignore la table ; pour la supprimer :
--   DROP TABLE "title_choices";
CREATE TABLE "title_choices" (
	"profile_id" uuid PRIMARY KEY NOT NULL,
	"belt_target" text,
	"belt_tier" text,
	"insignia_target" text,
	"insignia_tier" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "title_choices_belt_whole" CHECK (("title_choices"."belt_target" is null) = ("title_choices"."belt_tier" is null)),
	CONSTRAINT "title_choices_insignia_whole" CHECK (("title_choices"."insignia_target" is null) = ("title_choices"."insignia_tier" is null))
);
--> statement-breakpoint
ALTER TABLE "title_choices" ADD CONSTRAINT "title_choices_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;