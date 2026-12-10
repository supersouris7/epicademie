-- Pixel, le chat ninja, rejoint Alex et Lina (06/12/2026) : chaque profil le possède dès le début.
-- Le héros porté ne change pas. Retour arrière : DELETE FROM "owned_heroes" WHERE "hero" = 'pixel' AND "source" = 'depart';
-- (puis remettre sur Alex les profils qui portent Pixel : UPDATE "profiles" SET "hero" = 'alex' WHERE "hero" = 'pixel').
INSERT INTO "owned_heroes" ("profile_id", "hero", "source")
SELECT "id", 'pixel', 'depart' FROM "profiles"
ON CONFLICT DO NOTHING;
