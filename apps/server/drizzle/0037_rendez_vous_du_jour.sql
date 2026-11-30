-- Rendez-vous du jour (docs/adr/0048) : quêtes tirées et coffre du jour, une ligne par profil et
-- par jour. Table nouvelle, aucune donnée existante touchée.
-- Retour arrière : le code précédent ignore la table ; pour la supprimer :
--   DROP TABLE "daily_quests";
CREATE TABLE "daily_quests" (
	"profile_id" uuid NOT NULL,
	"day" date NOT NULL,
	"quests" jsonb NOT NULL,
	"chest_opened_at" timestamp with time zone,
	CONSTRAINT "daily_quests_profile_id_day_pk" PRIMARY KEY("profile_id","day")
);
--> statement-breakpoint
ALTER TABLE "daily_quests" ADD CONSTRAINT "daily_quests_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;