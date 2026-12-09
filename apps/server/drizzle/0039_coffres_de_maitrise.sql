-- Paliers de chapitre et de matière : un coffre par palier, une seule fois. Aucune donnée reprise :
-- les paliers déjà mérités sont attribués par le serveur à la prochaine connexion.
-- Retour arrière : le code précédent ignore la table ; pour la supprimer :
--   DROP TABLE "mastery_rewards";
CREATE TABLE "mastery_rewards" (
	"profile_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"target" text NOT NULL,
	"tier" text NOT NULL,
	"chest" jsonb NOT NULL,
	"obtained_at" timestamp with time zone DEFAULT now() NOT NULL,
	"shown_at" timestamp with time zone,
	CONSTRAINT "mastery_rewards_profile_id_kind_target_tier_pk" PRIMARY KEY("profile_id","kind","target","tier")
);
--> statement-breakpoint
ALTER TABLE "mastery_rewards" ADD CONSTRAINT "mastery_rewards_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;