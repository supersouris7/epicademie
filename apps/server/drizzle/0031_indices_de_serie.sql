-- Indices à la demande comptés par le serveur (3 par série). Colonne avec valeur par défaut :
-- compatible avec le code précédent.
-- Retour arrière :
--   ALTER TABLE "sessions" DROP COLUMN "hints";
ALTER TABLE "sessions" ADD COLUMN "hints" jsonb DEFAULT '[]'::jsonb NOT NULL;