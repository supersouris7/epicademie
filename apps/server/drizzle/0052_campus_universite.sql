-- Campus v2 « Université » (docs/adr/0063) : équipements construits par profil, carnet de terrain (thème, niveau, score),
-- campagne en cours par question. Les données du Campus v1 (financements de test, carnet de décisions, campagne en cours)
-- sont abandonnées : le v1 n'a été ouvert qu'en recette. Rien d'autre n'est touché (profils, pièces, XP intacts).
-- Retour arrière (les tables repartent vides, au format v1) :
--   DROP TABLE "campus_equipment"; DROP TABLE "campus_notebook"; DROP TABLE "campus_runs";
--   CREATE TABLE "campus_nodes" ("profile_id" uuid NOT NULL REFERENCES "profiles"("id") ON DELETE cascade, "node_id" text NOT NULL, "state" text NOT NULL, "funded_at" timestamp with time zone DEFAULT now() NOT NULL, "completed_at" timestamp with time zone, "placed" text, PRIMARY KEY ("profile_id", "node_id"), CHECK ("state" in ('funded', 'done')), CHECK (("state" = 'done') = ("completed_at" is not null)));
--   CREATE TABLE "campus_notebook" ("id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL, "profile_id" uuid NOT NULL REFERENCES "profiles"("id") ON DELETE cascade, "node_id" text NOT NULL, "created_at" timestamp with time zone DEFAULT now() NOT NULL, "entry_values" jsonb NOT NULL); CREATE INDEX "campus_notebook_profile" ON "campus_notebook" USING btree ("profile_id","created_at");
--   CREATE TABLE "campus_runs" ("profile_id" uuid PRIMARY KEY NOT NULL REFERENCES "profiles"("id") ON DELETE cascade, "node_id" text NOT NULL, "seed" integer, "card_index" integer DEFAULT 0 NOT NULL, "tried" jsonb DEFAULT '[]'::jsonb NOT NULL, "started_at" timestamp with time zone DEFAULT now() NOT NULL);
DELETE FROM "campus_notebook";--> statement-breakpoint
DELETE FROM "campus_runs";--> statement-breakpoint
CREATE TABLE "campus_equipment" (
	"profile_id" uuid NOT NULL,
	"equipment_id" text NOT NULL,
	"level" smallint NOT NULL,
	"tested" boolean DEFAULT false NOT NULL,
	"ph_sensor" boolean DEFAULT false NOT NULL,
	"built_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "campus_equipment_profile_id_equipment_id_pk" PRIMARY KEY("profile_id","equipment_id"),
	CONSTRAINT "campus_equipment_level" CHECK ("campus_equipment"."level" between 1 and 3)
);
--> statement-breakpoint
DROP TABLE "campus_nodes" CASCADE;--> statement-breakpoint
ALTER TABLE "campus_notebook" ADD COLUMN "equipment_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_notebook" ADD COLUMN "level" smallint NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_notebook" ADD COLUMN "score" smallint NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_notebook" ADD COLUMN "total" smallint NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_runs" ADD COLUMN "equipment_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_runs" ADD COLUMN "level" smallint NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_runs" ADD COLUMN "rotation" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_runs" ADD COLUMN "ph" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_runs" ADD COLUMN "position" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_runs" ADD COLUMN "score" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_equipment" ADD CONSTRAINT "campus_equipment_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campus_notebook" DROP COLUMN "node_id";--> statement-breakpoint
ALTER TABLE "campus_notebook" DROP COLUMN "entry_values";--> statement-breakpoint
ALTER TABLE "campus_runs" DROP COLUMN "node_id";--> statement-breakpoint
ALTER TABLE "campus_runs" DROP COLUMN "card_index";--> statement-breakpoint
ALTER TABLE "campus_runs" DROP COLUMN "tried";