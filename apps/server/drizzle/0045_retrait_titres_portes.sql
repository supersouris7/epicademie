-- Retrait des titres portés (docs/adr/0056) : le contour de l'avatar est le meilleur titre de classe
-- gagné, sans choix. Seuls les choix sont supprimés ; les titres gagnés ne sont pas touchés.
-- Retour arrière : recrée la table vide (sans ligne, la version précédente affiche la ceinture de base) :
--   CREATE TABLE "title_choices" (
--     "profile_id" uuid PRIMARY KEY NOT NULL REFERENCES "profiles"("id") ON DELETE cascade,
--     "belt_target" text, "belt_tier" text, "insignia_target" text, "insignia_tier" text,
--     "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
--     CONSTRAINT "title_choices_belt_whole" CHECK (("belt_target" is null) = ("belt_tier" is null)),
--     CONSTRAINT "title_choices_insignia_whole" CHECK (("insignia_target" is null) = ("insignia_tier" is null)));
DROP TABLE "title_choices";
