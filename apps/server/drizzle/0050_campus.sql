-- Campus (docs/adr/0061) : trois tables nouvelles, une ligne par profil (financements, carnet, campagne en cours).
-- Aucune donnée existante touchée ; supprimées avec le profil (cascade).
-- Retour arrière : le code précédent ignore ces tables ; pour les supprimer :
--   DROP TABLE "campus_runs"; DROP TABLE "campus_notebook"; DROP TABLE "campus_nodes";
CREATE TABLE "campus_nodes" (
	"profile_id" uuid NOT NULL,
	"node_id" text NOT NULL,
	"state" text NOT NULL,
	"funded_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	"placed" text,
	CONSTRAINT "campus_nodes_profile_id_node_id_pk" PRIMARY KEY("profile_id","node_id"),
	CONSTRAINT "campus_nodes_state" CHECK ("campus_nodes"."state" in ('funded', 'done')),
	CONSTRAINT "campus_nodes_done_has_date" CHECK (("campus_nodes"."state" = 'done') = ("campus_nodes"."completed_at" is not null))
);
--> statement-breakpoint
CREATE TABLE "campus_notebook" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" uuid NOT NULL,
	"node_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"entry_values" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "campus_runs" (
	"profile_id" uuid PRIMARY KEY NOT NULL,
	"node_id" text NOT NULL,
	"seed" integer,
	"card_index" integer DEFAULT 0 NOT NULL,
	"tried" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "campus_nodes" ADD CONSTRAINT "campus_nodes_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campus_notebook" ADD CONSTRAINT "campus_notebook_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campus_runs" ADD CONSTRAINT "campus_runs_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "campus_notebook_profile" ON "campus_notebook" USING btree ("profile_id","created_at");