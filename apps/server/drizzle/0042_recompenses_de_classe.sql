-- Paliers de classe (docs/adr/0053) : un méga coffre par classe et par palier, une seule fois. Table
-- nouvelle, aucune donnée existante touchée : les paliers déjà mérités sont attribués par le serveur à
-- la prochaine connexion.
-- Retour arrière : le code précédent ignore la table ; pour la supprimer :
--   DROP TABLE "class_rewards";
CREATE TABLE "class_rewards" (
	"profile_id" uuid NOT NULL,
	"grade" text NOT NULL,
	"tier" text NOT NULL,
	"chest" jsonb NOT NULL,
	"obtained_at" timestamp with time zone DEFAULT now() NOT NULL,
	"shown_at" timestamp with time zone,
	CONSTRAINT "class_rewards_profile_id_grade_tier_pk" PRIMARY KEY("profile_id","grade","tier")
);
--> statement-breakpoint
ALTER TABLE "class_rewards" ADD CONSTRAINT "class_rewards_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;