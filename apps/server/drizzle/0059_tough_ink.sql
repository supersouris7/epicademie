-- Coûts d'exploitation saisis à la main (tableau de bord commercial, ticket pilotage #35) :
-- un montant par mois comptable et par poste. Aucune donnée personnelle. La saisie est
-- idempotente (index unique mois+poste : le montant est mis à jour, pas dupliqué).
-- Retour arrière : la table est ignorée par l'ancienne version du code ; pour la supprimer :
--   DROP TABLE "operating_costs";
CREATE TABLE "operating_costs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"month" text NOT NULL,
	"label" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"currency" text DEFAULT 'EUR' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "operating_costs_amount_positive" CHECK ("operating_costs"."amount_cents" > 0),
	CONSTRAINT "operating_costs_month_format" CHECK ("operating_costs"."month" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$')
);
--> statement-breakpoint
CREATE UNIQUE INDEX "operating_costs_month_label_unique" ON "operating_costs" USING btree ("month","label");