-- Record personnel aux défis, tenu par le serveur. Nouvelle table seulement : aucune donnée
-- existante n'est touchée, compatible avec le code précédent.
-- Retour arrière :
--   DROP TABLE "defi_records";
--> statement-breakpoint
CREATE TABLE "defi_records" (
	"profile_id" uuid NOT NULL,
	"mode" text NOT NULL,
	"subject" text NOT NULL,
	"grade" text NOT NULL,
	"points" integer NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "defi_records_profile_id_mode_subject_grade_pk" PRIMARY KEY("profile_id","mode","subject","grade")
);
--> statement-breakpoint
ALTER TABLE "defi_records" ADD CONSTRAINT "defi_records_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;