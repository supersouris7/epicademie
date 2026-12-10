-- Facturation et remboursement de l'abonnement (ticket pilotage #34, docs/adr/0072) : numéro de
-- facture séquentiel par année (table invoice_counters), identifiant du paiement chez le
-- prestataire (remboursement Stripe) et date de remboursement. Colonnes nullable : aucune donnée
-- existante n'est touchée (null = pas de facture / pas de paiement / pas de remboursement).
-- Retour arrière : les colonnes sont ignorées par l'ancienne version du code ; pour les retirer :
--   DROP INDEX "subscriptions_payment_ref_unique";
--   DROP INDEX "subscriptions_invoice_number_unique";
--   ALTER TABLE "subscriptions" DROP COLUMN "payment_ref";
--   ALTER TABLE "subscriptions" DROP COLUMN "invoice_number";
--   ALTER TABLE "subscriptions" DROP COLUMN "refunded_at";
--   DROP TABLE "invoice_counters";
CREATE TABLE "invoice_counters" (
	"year" text PRIMARY KEY NOT NULL,
	"seq" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "payment_ref" text;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "invoice_number" text;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "refunded_at" timestamp with time zone;--> statement-breakpoint
CREATE UNIQUE INDEX "subscriptions_payment_ref_unique" ON "subscriptions" USING btree ("payment_ref");--> statement-breakpoint
CREATE UNIQUE INDEX "subscriptions_invoice_number_unique" ON "subscriptions" USING btree ("invoice_number");