-- Médailles de notion déjà récompensées : un seul coffre par médaille et par notion.
-- Les médailles déjà obtenues sont inscrites (sans coffre ni retrait) : elles ne rapportent plus.
-- Retour arrière : le code précédent ignore la table ; pour la supprimer :
--   DROP TABLE "medal_rewards";
CREATE TABLE "medal_rewards" (
	"profile_id" uuid NOT NULL,
	"skill_id" text NOT NULL,
	"medal" text NOT NULL,
	"session_id" uuid,
	"obtained_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "medal_rewards_profile_id_skill_id_medal_pk" PRIMARY KEY("profile_id","skill_id","medal")
);
--> statement-breakpoint
ALTER TABLE "medal_rewards" ADD CONSTRAINT "medal_rewards_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
INSERT INTO "medal_rewards" ("profile_id", "skill_id", "medal")
SELECT s."profile_id", s."skill_id", m."medal"
FROM "skill_states" s
JOIN (VALUES ('bronze', 3), ('argent', 4), ('or', 5), ('diamant', 6)) AS m ("medal", "score")
  ON s."best_series" >= m."score"
ON CONFLICT DO NOTHING;
