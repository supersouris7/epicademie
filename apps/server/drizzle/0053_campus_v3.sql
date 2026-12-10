-- Campus v3 « L'université qui grandit » (docs/adr/0064) : quatre quartiers, cartes de décision, étoiles, projets, monuments,
-- événements et décors. Les identifiants de la v2 deviennent « eco-… » (jardin, mare, serre gardent niveau et état) ;
-- l'Observatoire (jamais ouvert en production) et les campagnes en cours (format changé) sont supprimés. Le carnet est gardé :
-- ses étoiles sont déduites du score. Rien d'autre n'est touché (profils, pièces, XP intacts).
-- Retour arrière (les tables repartent au format v2 ; les bâtiments des nouveaux quartiers et leurs données sont perdus) :
--   DROP TABLE "campus_decor"; DROP TABLE "campus_profile"; DROP TABLE "campus_unlocks"; DELETE FROM "campus_runs";
--   ALTER TABLE "campus_equipment" DROP CONSTRAINT "campus_equipment_stars"; ALTER TABLE "campus_equipment" DROP COLUMN "stars";
--   ALTER TABLE "campus_runs" DROP COLUMN "errors"; ALTER TABLE "campus_runs" DROP COLUMN "missed";
--   ALTER TABLE "campus_runs" ADD COLUMN "rotation" integer DEFAULT 0 NOT NULL; ALTER TABLE "campus_runs" RENAME COLUMN "target_id" TO "equipment_id";
--   ALTER TABLE "campus_notebook" DROP COLUMN "stars"; ALTER TABLE "campus_notebook" DROP COLUMN "journal"; ALTER TABLE "campus_notebook" RENAME COLUMN "target_id" TO "equipment_id";
--   DELETE FROM "campus_equipment" WHERE "equipment_id" NOT LIKE 'eco-%'; DELETE FROM "campus_notebook" WHERE "equipment_id" NOT LIKE 'eco-%';
--   UPDATE "campus_equipment" SET "equipment_id" = substr("equipment_id", 5); UPDATE "campus_notebook" SET "equipment_id" = substr("equipment_id", 5);
DELETE FROM "campus_runs";--> statement-breakpoint
DELETE FROM "campus_equipment" WHERE "equipment_id" = 'observatoire';--> statement-breakpoint
DELETE FROM "campus_notebook" WHERE "equipment_id" = 'observatoire';--> statement-breakpoint
UPDATE "campus_equipment" SET "equipment_id" = 'eco-' || "equipment_id" WHERE "equipment_id" in ('jardin', 'mare', 'serre');--> statement-breakpoint
UPDATE "campus_notebook" SET "equipment_id" = 'eco-' || "equipment_id" WHERE "equipment_id" in ('jardin', 'mare', 'serre');--> statement-breakpoint
ALTER TABLE "campus_notebook" RENAME COLUMN "equipment_id" TO "target_id";--> statement-breakpoint
ALTER TABLE "campus_runs" RENAME COLUMN "equipment_id" TO "target_id";--> statement-breakpoint
ALTER TABLE "campus_runs" DROP COLUMN "rotation";--> statement-breakpoint
CREATE TABLE "campus_decor" (
	"profile_id" uuid NOT NULL,
	"decor_id" text NOT NULL,
	"slot" text,
	CONSTRAINT "campus_decor_profile_id_decor_id_pk" PRIMARY KEY("profile_id","decor_id")
);--> statement-breakpoint
CREATE TABLE "campus_profile" (
	"profile_id" uuid PRIMARY KEY NOT NULL,
	"campaigns" integer DEFAULT 0 NOT NULL
);--> statement-breakpoint
CREATE TABLE "campus_unlocks" (
	"profile_id" uuid NOT NULL,
	"unlock_id" text NOT NULL,
	"kind" text NOT NULL,
	"state" text NOT NULL,
	"stars" smallint DEFAULT 0 NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "campus_unlocks_profile_id_unlock_id_pk" PRIMARY KEY("profile_id","unlock_id"),
	CONSTRAINT "campus_unlocks_kind" CHECK ("campus_unlocks"."kind" in ('projet', 'monument', 'evenement')),
	CONSTRAINT "campus_unlocks_state" CHECK ("campus_unlocks"."state" in ('built', 'done', 'open', 'ignored')),
	CONSTRAINT "campus_unlocks_stars" CHECK ("campus_unlocks"."stars" between 0 and 3)
);--> statement-breakpoint
ALTER TABLE "campus_equipment" ADD COLUMN "stars" smallint[] DEFAULT '{0,0,0}'::smallint[] NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_notebook" ADD COLUMN "stars" smallint DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_notebook" ADD COLUMN "journal" jsonb;--> statement-breakpoint
ALTER TABLE "campus_runs" ADD COLUMN "errors" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_runs" ADD COLUMN "missed" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "campus_decor" ADD CONSTRAINT "campus_decor_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campus_profile" ADD CONSTRAINT "campus_profile_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campus_unlocks" ADD CONSTRAINT "campus_unlocks_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "campus_decor_slot" ON "campus_decor" USING btree ("profile_id","slot") WHERE "campus_decor"."slot" is not null;--> statement-breakpoint
ALTER TABLE "campus_equipment" ADD CONSTRAINT "campus_equipment_stars" CHECK (cardinality("campus_equipment"."stars") = 3);--> statement-breakpoint
UPDATE "campus_notebook" SET "stars" = CASE WHEN "score" >= "total" THEN 3 WHEN "total" - "score" <= 2 THEN 2 ELSE 1 END;
