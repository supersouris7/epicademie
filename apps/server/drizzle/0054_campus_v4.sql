-- Campus v4 « Mon campus qui grandit » (docs/adr/0066) : cinq bâtiments à arbre (étape commune puis deux voies), chantiers de
-- trois questions, collection de variantes. Remplace le Campus v3, qui n'a été ouvert qu'en recette.
-- Migration des données v3 (par profil) : niveau = meilleur niveau du quartier ; voie = celle de l'équipement le plus avancé
-- (Serre, Jardin, Solaire, Robots, Navette, Cantine, Plans et Atelier : voie A ; Mare, Éolienne, Arrosage, Stade : voie B) ; étoiles
-- du même équipement ; variante de collection si l'étape 3 avait déjà une campagne réussie. Rien n'est perdu : pièces
-- dépensées en v3 (équipements, monuments, décors payants, recalculés depuis le barème v3) moins la valeur des étapes accordées
-- (30 + 80 + 150 par bâtiment) = pièces rendues (jamais négatif) ; diamants du capteur de pH rendus ; une trace par profil
-- (campus_migration). Les tables v3 sont ARCHIVÉES (une ligne JSON par profil dans campus_v3_archive) puis supprimées ;
-- l'archive sera supprimée plus tard, après accord du client.
-- Retour arrière (les tables v3 sont recréées depuis l'archive, pièces et diamants rendus repris, tables v4 supprimées) :
--   CREATE TABLE "campus_equipment" ("profile_id" uuid NOT NULL REFERENCES "profiles"("id") ON DELETE cascade, "equipment_id" text NOT NULL, "level" smallint NOT NULL, "tested" boolean DEFAULT false NOT NULL, "ph_sensor" boolean DEFAULT false NOT NULL, "built_at" timestamp with time zone DEFAULT now() NOT NULL, "stars" smallint[] DEFAULT '{0,0,0}'::smallint[] NOT NULL, CONSTRAINT "campus_equipment_profile_id_equipment_id_pk" PRIMARY KEY ("profile_id", "equipment_id"), CONSTRAINT "campus_equipment_level" CHECK ("level" between 1 and 3), CONSTRAINT "campus_equipment_stars" CHECK (cardinality("stars") = 3));
--   CREATE TABLE "campus_notebook" ("id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL, "profile_id" uuid NOT NULL REFERENCES "profiles"("id") ON DELETE cascade, "created_at" timestamp with time zone DEFAULT now() NOT NULL, "target_id" text NOT NULL, "level" smallint NOT NULL, "score" smallint NOT NULL, "total" smallint NOT NULL, "stars" smallint DEFAULT 1 NOT NULL, "journal" jsonb); CREATE INDEX "campus_notebook_profile" ON "campus_notebook" USING btree ("profile_id", "created_at");
--   CREATE TABLE "campus_runs" ("profile_id" uuid PRIMARY KEY NOT NULL REFERENCES "profiles"("id") ON DELETE cascade, "target_id" text NOT NULL, "level" smallint NOT NULL, "seed" integer, "ph" boolean DEFAULT false NOT NULL, "position" integer DEFAULT 0 NOT NULL, "score" integer DEFAULT 0 NOT NULL, "errors" integer DEFAULT 0 NOT NULL, "missed" boolean DEFAULT false NOT NULL, "started_at" timestamp with time zone DEFAULT now() NOT NULL);
--   CREATE TABLE "campus_unlocks" ("profile_id" uuid NOT NULL REFERENCES "profiles"("id") ON DELETE cascade, "unlock_id" text NOT NULL, "kind" text NOT NULL, "state" text NOT NULL, "stars" smallint DEFAULT 0 NOT NULL, "at" timestamp with time zone DEFAULT now() NOT NULL, CONSTRAINT "campus_unlocks_profile_id_unlock_id_pk" PRIMARY KEY ("profile_id", "unlock_id"), CONSTRAINT "campus_unlocks_kind" CHECK ("kind" in ('projet', 'monument', 'evenement')), CONSTRAINT "campus_unlocks_state" CHECK ("state" in ('built', 'done', 'open', 'ignored')), CONSTRAINT "campus_unlocks_stars" CHECK ("stars" between 0 and 3));
--   CREATE TABLE "campus_decor" ("profile_id" uuid NOT NULL REFERENCES "profiles"("id") ON DELETE cascade, "decor_id" text NOT NULL, "slot" text, CONSTRAINT "campus_decor_profile_id_decor_id_pk" PRIMARY KEY ("profile_id", "decor_id")); CREATE UNIQUE INDEX "campus_decor_slot" ON "campus_decor" USING btree ("profile_id", "slot") WHERE "slot" is not null;
--   CREATE TABLE "campus_profile" ("profile_id" uuid PRIMARY KEY NOT NULL REFERENCES "profiles"("id") ON DELETE cascade, "campaigns" integer DEFAULT 0 NOT NULL);
--   INSERT INTO "campus_equipment" SELECT r.* FROM "campus_v3_archive" a, jsonb_populate_recordset(null::"campus_equipment", a."data"->'equipment') r;
--   INSERT INTO "campus_notebook" SELECT r.* FROM "campus_v3_archive" a, jsonb_populate_recordset(null::"campus_notebook", a."data"->'notebook') r;
--   INSERT INTO "campus_runs" SELECT r.* FROM "campus_v3_archive" a, jsonb_populate_recordset(null::"campus_runs", a."data"->'runs') r;
--   INSERT INTO "campus_unlocks" SELECT r.* FROM "campus_v3_archive" a, jsonb_populate_recordset(null::"campus_unlocks", a."data"->'unlocks') r;
--   INSERT INTO "campus_decor" SELECT r.* FROM "campus_v3_archive" a, jsonb_populate_recordset(null::"campus_decor", a."data"->'decor') r;
--   INSERT INTO "campus_profile" SELECT r.* FROM "campus_v3_archive" a, jsonb_populate_recordset(null::"campus_profile", a."data"->'profile') r;
--   UPDATE "profiles" SET "coins" = greatest(0, "profiles"."coins" - m."refunded_coins"), "diamonds" = greatest(0, "profiles"."diamonds" - m."returned_diamonds") FROM "campus_migration" m WHERE m."profile_id" = "profiles"."id";
--   DROP TABLE "campus_v3_archive"; DROP TABLE "campus_migration"; DROP TABLE "campus_collection"; DROP TABLE "campus_sites"; DROP TABLE "campus_buildings";
CREATE TABLE "campus_buildings" (
	"profile_id" uuid NOT NULL,
	"building" text NOT NULL,
	"level" smallint DEFAULT 0 NOT NULL,
	"lane" text,
	"stars" smallint[] DEFAULT '{0,0,0}'::smallint[] NOT NULL,
	"lane_paid" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "campus_buildings_profile_id_building_pk" PRIMARY KEY("profile_id","building"),
	CONSTRAINT "campus_buildings_building" CHECK ("campus_buildings"."building" in ('nature', 'energie', 'robots', 'maths', 'langues')),
	CONSTRAINT "campus_buildings_level" CHECK ("campus_buildings"."level" between 0 and 3),
	CONSTRAINT "campus_buildings_lane" CHECK ("campus_buildings"."lane" is null or "campus_buildings"."lane" in ('a', 'b')),
	CONSTRAINT "campus_buildings_stars" CHECK (cardinality("campus_buildings"."stars") = 3),
	CONSTRAINT "campus_buildings_paid" CHECK ("campus_buildings"."lane_paid" >= 0),
	CONSTRAINT "campus_buildings_lane_level" CHECK ("campus_buildings"."lane" is null or "campus_buildings"."level" >= 1)
);
--> statement-breakpoint
CREATE TABLE "campus_collection" (
	"profile_id" uuid NOT NULL,
	"variant_id" text NOT NULL,
	"best_stars" smallint NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "campus_collection_profile_id_variant_id_pk" PRIMARY KEY("profile_id","variant_id"),
	CONSTRAINT "campus_collection_variant" CHECK ("campus_collection"."variant_id" in ('nature-a', 'nature-b', 'energie-a', 'energie-b', 'robots-a', 'robots-b', 'maths-a', 'maths-b', 'langues-a', 'langues-b')),
	CONSTRAINT "campus_collection_stars" CHECK ("campus_collection"."best_stars" between 0 and 9)
);
--> statement-breakpoint
CREATE TABLE "campus_migration" (
	"profile_id" uuid PRIMARY KEY NOT NULL,
	"refunded_coins" integer NOT NULL,
	"returned_diamonds" integer NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "campus_sites" (
	"profile_id" uuid NOT NULL,
	"building" text NOT NULL,
	"step" smallint NOT NULL,
	"lane" text,
	"replay" boolean DEFAULT false NOT NULL,
	"seed" integer NOT NULL,
	"position" smallint DEFAULT 0 NOT NULL,
	"errors" integer DEFAULT 0 NOT NULL,
	"paid" integer DEFAULT 0 NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "campus_sites_profile_id_building_pk" PRIMARY KEY("profile_id","building"),
	CONSTRAINT "campus_sites_building" CHECK ("campus_sites"."building" in ('nature', 'energie', 'robots', 'maths', 'langues')),
	CONSTRAINT "campus_sites_step" CHECK ("campus_sites"."step" between 1 and 3),
	CONSTRAINT "campus_sites_lane" CHECK ("campus_sites"."lane" is null or "campus_sites"."lane" in ('a', 'b')),
	CONSTRAINT "campus_sites_position" CHECK ("campus_sites"."position" between 0 and 2),
	CONSTRAINT "campus_sites_progress" CHECK ("campus_sites"."errors" >= 0 and "campus_sites"."paid" >= 0)
);
--> statement-breakpoint
CREATE TABLE "campus_v3_archive" (
	"profile_id" uuid PRIMARY KEY NOT NULL,
	"data" jsonb NOT NULL,
	"archived_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "campus_buildings" ADD CONSTRAINT "campus_buildings_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campus_collection" ADD CONSTRAINT "campus_collection_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campus_migration" ADD CONSTRAINT "campus_migration_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campus_sites" ADD CONSTRAINT "campus_sites_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campus_v3_archive" ADD CONSTRAINT "campus_v3_archive_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
-- 1. Archive : une ligne JSON par profil qui a des données v3.
INSERT INTO "campus_v3_archive" ("profile_id", "data")
SELECT s."pid", jsonb_build_object(
	'equipment', coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM "campus_equipment" t WHERE t."profile_id" = s."pid"), '[]'::jsonb),
	'notebook', coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM "campus_notebook" t WHERE t."profile_id" = s."pid"), '[]'::jsonb),
	'runs', coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM "campus_runs" t WHERE t."profile_id" = s."pid"), '[]'::jsonb),
	'unlocks', coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM "campus_unlocks" t WHERE t."profile_id" = s."pid"), '[]'::jsonb),
	'decor', coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM "campus_decor" t WHERE t."profile_id" = s."pid"), '[]'::jsonb),
	'profile', coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM "campus_profile" t WHERE t."profile_id" = s."pid"), '[]'::jsonb)
)
FROM (
	SELECT "profile_id" AS "pid" FROM "campus_equipment"
	UNION SELECT "profile_id" FROM "campus_notebook"
	UNION SELECT "profile_id" FROM "campus_runs"
	UNION SELECT "profile_id" FROM "campus_unlocks"
	UNION SELECT "profile_id" FROM "campus_decor"
	UNION SELECT "profile_id" FROM "campus_profile"
) s;--> statement-breakpoint
-- 2. Bâtiments : niveau, voie et étoiles de l'équipement le plus avancé de chaque quartier ; pièces « payées » pour la voie.
INSERT INTO "campus_buildings" ("profile_id", "building", "level", "lane", "stars", "lane_paid")
SELECT b."profile_id", b."building", b."level",
	CASE WHEN b."level" >= 2 THEN b."lane" END,
	ARRAY[
		CASE WHEN b."level" >= 1 THEN coalesce(b."stars"[1], 0) ELSE 0 END,
		CASE WHEN b."level" >= 2 THEN coalesce(b."stars"[2], 0) ELSE 0 END,
		CASE WHEN b."level" >= 3 THEN coalesce(b."stars"[3], 0) ELSE 0 END
	]::smallint[],
	CASE b."level" WHEN 3 THEN 230 WHEN 2 THEN 80 ELSE 0 END
FROM (
	SELECT DISTINCT ON (e."profile_id", m."building") e."profile_id", m."building", e."level", m."lane", e."stars"
	FROM "campus_equipment" e
	JOIN (VALUES
		('eco-jardin', 'nature', 'a'), ('eco-mare', 'nature', 'b'), ('eco-serre', 'nature', 'a'),
		('tech-atelier', 'energie', 'a'), ('tech-eolienne', 'energie', 'b'), ('tech-solaire', 'energie', 'a'),
		('info-robots', 'robots', 'a'), ('info-arrosage', 'robots', 'b'), ('info-navette', 'robots', 'a'),
		('maths-plans', 'maths', 'a'), ('maths-cantine', 'maths', 'a'), ('maths-stade', 'maths', 'b')
	) AS m("equipment_id", "building", "lane") ON m."equipment_id" = e."equipment_id"
	ORDER BY e."profile_id", m."building", e."level" DESC, m."lane" ASC
) b;--> statement-breakpoint
-- 3. Collection : une variante pour chaque bâtiment final dont l'étape 3 avait déjà une campagne réussie.
INSERT INTO "campus_collection" ("profile_id", "variant_id", "best_stars")
SELECT "profile_id", "building" || '-' || "lane", "stars"[1] + "stars"[2] + "stars"[3]
FROM "campus_buildings"
WHERE "level" = 3 AND "lane" IS NOT NULL AND "stars"[3] > 0;--> statement-breakpoint
-- 4. Remboursement : pièces dépensées en v3 moins valeur des étapes accordées ; diamants du capteur de pH rendus.
INSERT INTO "campus_migration" ("profile_id", "refunded_coins", "returned_diamonds")
SELECT s."pid",
	greatest(0,
		coalesce((
			SELECT sum(
				CASE WHEN e."equipment_id" = 'eco-jardin' THEN 0 ELSE
					CASE m."rank" WHEN 1 THEN 40 WHEN 2 THEN 120 ELSE 180 END END
				+ CASE WHEN e."level" >= 2 THEN 90 ELSE 0 END
				+ CASE WHEN e."level" >= 3 THEN 150 ELSE 0 END)
			FROM "campus_equipment" e
			JOIN (VALUES
				('eco-jardin', 1), ('eco-mare', 2), ('eco-serre', 3), ('tech-atelier', 1), ('tech-eolienne', 2), ('tech-solaire', 3),
				('info-robots', 1), ('info-arrosage', 2), ('info-navette', 3), ('maths-plans', 1), ('maths-cantine', 2), ('maths-stade', 3)
			) AS m("equipment_id", "rank") ON m."equipment_id" = e."equipment_id"
			WHERE e."profile_id" = s."pid"), 0)
		+ 200 * (SELECT count(*) FROM "campus_unlocks" u WHERE u."profile_id" = s."pid" AND u."kind" = 'monument')
		+ coalesce((
			SELECT sum(p."price")
			FROM "campus_decor" d
			JOIN (VALUES
				('eco-buisson', 20), ('eco-arbre', 30), ('eco-bacs', 25), ('eco-nichoir', 30),
				('tech-lampadaire', 25), ('tech-guirlandes', 40), ('tech-tri', 20), ('tech-drone', 60),
				('info-feu', 30), ('info-colis', 20), ('info-borne', 35), ('info-ecran', 45),
				('maths-fontaine', 50), ('maths-statue', 60), ('maths-banc', 20), ('maths-affichage', 25), ('maths-velos', 25)
			) AS p("decor_id", "price") ON p."decor_id" = d."decor_id"
			WHERE d."profile_id" = s."pid"), 0)
		- coalesce((
			SELECT sum(CASE WHEN b."level" >= 1 THEN 30 ELSE 0 END + CASE WHEN b."level" >= 2 THEN 80 ELSE 0 END + CASE WHEN b."level" >= 3 THEN 150 ELSE 0 END)
			FROM "campus_buildings" b WHERE b."profile_id" = s."pid"), 0)
	),
	CASE WHEN EXISTS (SELECT 1 FROM "campus_equipment" e WHERE e."profile_id" = s."pid" AND e."ph_sensor") THEN 3 ELSE 0 END
FROM (SELECT "profile_id" AS "pid" FROM "campus_v3_archive") s;--> statement-breakpoint
UPDATE "profiles" SET "coins" = "profiles"."coins" + m."refunded_coins", "diamonds" = "profiles"."diamonds" + m."returned_diamonds"
FROM "campus_migration" m WHERE m."profile_id" = "profiles"."id";--> statement-breakpoint
-- 5. Les tables v3 deviennent inutiles (leurs données sont dans l'archive).
DROP TABLE "campus_runs";--> statement-breakpoint
DROP TABLE "campus_notebook";--> statement-breakpoint
DROP TABLE "campus_equipment";--> statement-breakpoint
DROP TABLE "campus_unlocks";--> statement-breakpoint
DROP TABLE "campus_decor";--> statement-breakpoint
DROP TABLE "campus_profile";
