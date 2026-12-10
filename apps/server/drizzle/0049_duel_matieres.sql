-- Matières du Duel enregistrées avec le profil (ticket de pilotage 225) : null = toutes les matières entraînées.
-- Retour arrière :
--   ALTER TABLE "profiles" DROP COLUMN "duel_subjects";
ALTER TABLE "profiles" ADD COLUMN "duel_subjects" jsonb;
