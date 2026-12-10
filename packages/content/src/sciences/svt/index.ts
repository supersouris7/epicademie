import type { Chapter } from '../../types.ts';
import { adnGenes } from './adn-genes.ts';
import { agriculture } from './agriculture.ts';
import { alleles } from './alleles.ts';
import { biodiversite } from './biodiversite.ts';
import { biodiversiteDynamique } from './biodiversite-dynamique.ts';
import { caracteresPartages } from './caracteres.ts';
import { changementClimatique } from './changement-climatique.ts';
import { caryotype } from './caryotype.ts';
import { cellulesChromosomes } from './cellules-chromosomes.ts';
import { circulationSang } from './circulation.ts';
import { digestionAliments } from './digestion.ts';
import { ecosystemes } from './ecosystemes.ts';
import { histoireTerre } from './histoire-terre.ts';
import { effortPhysique } from './effort.ts';
import { energies } from './energies.ts';
import { espece } from './espece.ts';
import { groupesEmboites } from './groupes.ts';
import { histoireVivant } from './histoire-vivant.ts';
import { maitriseReproduction } from './maitrise-reproduction.ts';
import { messageNerveux } from './message-nerveux.ts';
import { meteoClimat } from './meteo-climat.ts';
import { parentes } from './parentes.ts';
import { parentesEvolution } from './parentes-evolution.ts';
import { antibiotiques } from './antibiotiques.ts';
import { defenses } from './defenses.ts';
import { microOrganismes } from './micro-organismes.ts';
import { vaccination } from './vaccination.ts';
import { pollutions } from './pollutions.ts';
import { preserver } from './preserver.ts';
import { puberte } from './puberte.ts';
import { reflexe } from './reflexe.ts';
import { reproductionHumaine } from './reproduction-humaine.ts';
import { reproductionModes } from './reproduction-modes.ts';
import { ressources } from './ressources.ts';
import { ressourcesPlanete } from './ressources-planete.ts';
import { respiration } from './respiration.ts';
import { respirationHumaine } from './respiration-humaine.ts';
import { risques } from './risques.ts';
import { roches } from './roches.ts';
import { seismes } from './seismes.ts';
import { selectionNaturelle } from './selection-naturelle.ts';
import { solutionsClimat } from './solutions-climat.ts';
import { sommeilEcrans } from './sommeil-ecrans.ts';
import { structureGlobe } from './structure-globe.ts';
import { substancesSante } from './substances-sante.ts';
import { tectonique } from './tectonique.ts';
import { vegetaux } from './vegetaux.ts';
import { volcans } from './volcans.ts';

/** SVT, cycle 4 (préfixe « v », ADR 0034). Le lot de contenu ajoute ses chapitres ici, sans toucher à catalog.ts. */
export const SVT_CHAPTERS: readonly Chapter[] = [
  {
    id: 'v5-terre',
    subject: 'sciences',
    grade: '5e',
    domain: 'svt',
    title: 'Météo, climat et géologie',
    skills: [meteoClimat, seismes, volcans, risques],
  },
  {
    id: 'v5-nutrition',
    subject: 'sciences',
    grade: '5e',
    domain: 'svt',
    title: 'Nutrition des êtres vivants',
    skills: [vegetaux, respiration, ecosystemes, biodiversite],
  },
  {
    id: 'v5-corps',
    subject: 'sciences',
    grade: '5e',
    domain: 'svt',
    title: 'Le corps en activité',
    skills: [respirationHumaine, circulationSang, digestionAliments, effortPhysique],
  },
  {
    id: 'v5-classer',
    subject: 'sciences',
    grade: '5e',
    domain: 'svt',
    title: 'Classer le vivant',
    skills: [caracteresPartages, groupesEmboites, parentes, espece],
  },
  {
    id: 'v4-terre',
    subject: 'sciences',
    grade: '4e',
    domain: 'svt',
    title: 'La Terre interne',
    skills: [structureGlobe, tectonique, roches, histoireTerre],
  },
  {
    id: 'v4-reproduction',
    subject: 'sciences',
    grade: '4e',
    domain: 'svt',
    title: 'Reproduction et sexualité',
    skills: [reproductionModes, puberte, reproductionHumaine, maitriseReproduction],
  },
  {
    id: 'v4-nerveux',
    subject: 'sciences',
    grade: '4e',
    domain: 'svt',
    title: 'Système nerveux et santé',
    skills: [messageNerveux, reflexe, sommeilEcrans, substancesSante],
  },
  {
    id: 'v4-action-humaine',
    subject: 'sciences',
    grade: '4e',
    domain: 'svt',
    title: 'Écosystèmes et action humaine',
    skills: [ressources, pollutions, agriculture, preserver],
  },
  {
    id: 'v3-genetique',
    subject: 'sciences',
    grade: '3e',
    domain: 'svt',
    title: 'Génétique',
    skills: [cellulesChromosomes, adnGenes, alleles, caryotype],
  },
  {
    id: 'v3-evolution',
    subject: 'sciences',
    grade: '3e',
    domain: 'svt',
    title: 'Évolution',
    skills: [biodiversiteDynamique, selectionNaturelle, parentesEvolution, histoireVivant],
  },
  {
    id: 'v3-climat',
    subject: 'sciences',
    grade: '3e',
    domain: 'svt',
    title: 'Climat et action humaine',
    skills: [changementClimatique, energies, ressourcesPlanete, solutionsClimat],
  },
  {
    id: 'v3-immunite',
    subject: 'sciences',
    grade: '3e',
    domain: 'svt',
    title: 'Immunité',
    skills: [microOrganismes, defenses, vaccination, antibiotiques],
  },
];
