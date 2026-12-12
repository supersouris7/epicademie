-- Renommage de la monnaie rare « rubis » en « diamant » (ticket 192) : colonne et contrainte, sans perte de données.
-- Retour arrière :
--   ALTER TABLE "profiles" RENAME CONSTRAINT "profiles_diamonds_nonnegative" TO "profiles_rubies_nonnegative";
--   ALTER TABLE "profiles" RENAME COLUMN "diamonds" TO "rubies";
ALTER TABLE "profiles" RENAME COLUMN "rubies" TO "diamonds";
--> statement-breakpoint
ALTER TABLE "profiles" RENAME CONSTRAINT "profiles_rubies_nonnegative" TO "profiles_diamonds_nonnegative";
