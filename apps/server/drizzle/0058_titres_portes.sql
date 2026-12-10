-- Titres portés (docs/adr/0070) : ceinture de classe et insigne de matière choisis par l'enfant,
-- enregistrés par profil. Colonne nullable, aucune donnée existante touchée : null = ceinture de
-- base et emplacement vide. Exportée avec le profil, effacée avec lui (cascade).
-- Retour arrière : la colonne est ignorée par l'ancienne version du code ; pour la supprimer :
--   ALTER TABLE "profiles" DROP COLUMN "title_choice";
ALTER TABLE "profiles" ADD COLUMN "title_choice" jsonb;
