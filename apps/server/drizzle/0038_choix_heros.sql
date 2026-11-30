-- Choix du héros : les profils existants sont considérés comme ayant déjà choisi (colonne ajoutée
-- à vrai), les nouveaux ne l'ont pas encore fait (valeur par défaut remise à faux ensuite).
-- Retour arrière : le code précédent ignore la colonne ; pour la supprimer :
--   ALTER TABLE "profiles" DROP COLUMN "hero_chosen";
ALTER TABLE "profiles" ADD COLUMN "hero_chosen" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ALTER COLUMN "hero_chosen" SET DEFAULT false;
