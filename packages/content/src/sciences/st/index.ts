import type { Chapter } from '../../types.ts';
import { besoinsAnimaux } from './besoins-animaux.ts';
import { besoinsVegetaux } from './besoins-vegetaux.ts';
import { productionVegetale } from './besoins-vegetaux-6e.ts';
import { microOrganismes } from './micro-organismes-6e.ts';
import { origineMatiere } from './origine-matiere-6e.ts';
import { transformationAliments } from './transformation-aliments-6e.ts';
import { actionsHumaines } from './actions-humaines.ts';
import { biodiversite } from './biodiversite-6e.ts';
import { cellule } from './cellule-6e.ts';
import { classification } from './classification-6e.ts';
import { developpementEtPuberte } from './developpement-6e.ts';
import { reproduction } from './reproduction-6e.ts';
import { algorithmes } from './algorithmes.ts';
import { chaineEnergie } from './chaine-energie.ts';
import { chimieSecurite } from './chimie-6e.ts';
import { circuitElectrique } from './circuit-6e.ts';
import { conditionsVie } from './conditions-vie-6e.ts';
import { rechauffement } from './rechauffement-6e.ts';
import { reponsesClimat } from './reponses-climat-6e.ts';
import { exploitationRessources } from './ressources-6e.ts';
import { famillesMateriaux } from './familles-materiaux-6e.ts';
import { besoinFonctionSolution } from './fonctions-objets-6e.ts';
import { representerObjet } from './representations-6e.ts';
import { objetsEnvironnement } from './objets-environnement-6e.ts';
import { sourcesConversions } from './energie-6e.ts';
import { typesMouvements } from './types-mouvements-6e.ts';
import { vitesseUniforme } from './vitesse-6e.ts';
import { dissolutionMatiere } from './dissolution-6e.ts';
import { etatsMatiere } from './etats-6e.ts';
import { masseVolumeMatiere } from './masse-volume-6e.ts';
import { melangesMatiere } from './melanges-6e.ts';
import { chaineInformation } from './chaine-information.ts';
import { conducteurs } from './conducteurs.ts';
import { securiteElectrique } from './securite-electrique.ts';
import { chainesAlimentaires } from './chaines.ts';
import { decomposeurs } from './decomposeurs.ts';
import { peuplement } from './peuplement.ts';
import { relations } from './relations.ts';
import { alimentation } from './alimentation.ts';
import { besoinsAlimentaires } from './besoins-alimentaires.ts';
import { circulation } from './circulation.ts';
import { digestion } from './digestion.ts';
import { classer } from './classer.ts';
import { conversions } from './conversions.ts';
import { developpement } from './developpement.ts';
import { dissolution } from './dissolution.ts';
import { eau } from './eau.ts';
import { energieQuotidien } from './energie-quotidien.ts';
import { formesEnergie } from './energie-formes.ts';
import { sourcesEnergie } from './energie-sources.ts';
import { etats } from './etats.ts';
import { masseVolume } from './masse-volume.ts';
import { materiaux } from './materiaux.ts';
import { melanges } from './melanges.ts';
import { mouvement } from './mouvement.ts';
import { renouvelables } from './renouvelables.ts';
import { separer } from './separer.ts';
import { signal } from './signal.ts';
import { trajectoire } from './trajectoire.ts';
import { vitesse } from './vitesse.ts';
import { famillesMateriauxCm1 } from './familles-materiaux-cm1.ts';
import { besoinFonctionCm1 } from './besoin-fonction-cm1.ts';
import { evolutionObjetCm1 } from './evolution-objet-cm1.ts';
import { circuitSimpleCm1 } from './circuit-simple-cm1.ts';

/**
 * Sciences et technologie, CM1 à 6e (préfixe `p…` pour le domaine physique-chimie, `v…` pour la SVT, `t…`
 * pour la technologie, ADR 0034).
 * Le lot de contenu ajoute ses chapitres ici, sans toucher à catalog.ts.
 */
export const ST_CHAPTERS: readonly Chapter[] = [
  {
    id: 'pcm1-matiere',
    subject: 'sciences',
    grade: 'cm1',
    domain: 'physique-chimie',
    title: 'La matière',
    skills: [etats, eau, masseVolume, melanges],
  },
  {
    id: 'pcm1-mouvement-energie',
    subject: 'sciences',
    grade: 'cm1',
    domain: 'physique-chimie',
    title: 'Mouvement et énergie',
    skills: [sourcesEnergie, formesEnergie, mouvement, energieQuotidien],
  },
  {
    id: 'vcm1-vivant',
    subject: 'sciences',
    grade: 'cm1',
    domain: 'svt',
    title: 'Le vivant',
    skills: [classer, besoinsVegetaux, besoinsAnimaux, developpement],
  },
  {
    id: 'tcm1-materiaux-objets',
    subject: 'sciences',
    grade: 'cm1',
    domain: 'technologie',
    title: 'Matériaux et objets techniques',
    skills: [famillesMateriauxCm1, besoinFonctionCm1, evolutionObjetCm1, circuitSimpleCm1],
  },
  {
    id: 'pcm2-materiaux-melanges',
    subject: 'sciences',
    grade: 'cm2',
    domain: 'physique-chimie',
    title: 'Matériaux et mélanges',
    skills: [materiaux, separer, dissolution],
  },
  {
    id: 'pcm2-mouvement-energie',
    subject: 'sciences',
    grade: 'cm2',
    domain: 'physique-chimie',
    title: 'Mouvement et énergie',
    skills: [trajectoire, vitesse, renouvelables, conversions],
  },
  {
    id: 'vcm2-corps-humain',
    subject: 'sciences',
    grade: 'cm2',
    domain: 'svt',
    title: 'Le corps humain',
    skills: [digestion, alimentation, besoinsAlimentaires, circulation],
  },
  {
    id: 'vcm2-ecosystemes',
    subject: 'sciences',
    grade: 'cm2',
    domain: 'svt',
    title: 'Écosystèmes',
    skills: [peuplement, relations, chainesAlimentaires, actionsHumaines],
  },
  {
    id: 'tcm2-objets-programmation',
    subject: 'sciences',
    grade: 'cm2',
    domain: 'technologie',
    title: 'Objets techniques et programmation',
    skills: [chaineInformation, algorithmes, securiteElectrique],
  },
  {
    id: 'p6-matiere',
    subject: 'sciences',
    grade: '6e',
    domain: 'physique-chimie',
    title: 'La matière',
    skills: [etatsMatiere, masseVolumeMatiere, melangesMatiere, dissolutionMatiere, chimieSecurite],
  },
  {
    id: 'p6-mouvements-energie',
    subject: 'sciences',
    grade: '6e',
    domain: 'physique-chimie',
    title: 'Mouvements et énergie',
    skills: [typesMouvements, vitesseUniforme, sourcesConversions, circuitElectrique],
  },
  {
    id: 'p6-electricite-energie',
    subject: 'sciences',
    grade: '6e',
    domain: 'physique-chimie',
    title: 'Électricité et énergie',
    skills: [conducteurs, chaineEnergie],
  },
  {
    id: 'p6-signal-information',
    subject: 'sciences',
    grade: '6e',
    domain: 'physique-chimie',
    title: 'Signal et information',
    skills: [signal],
  },
  {
    id: 'v6-vivant',
    subject: 'sciences',
    grade: '6e',
    domain: 'svt',
    title: 'Le vivant',
    skills: [cellule, classification, reproduction, developpementEtPuberte, biodiversite],
  },
  {
    id: 'v6-decomposition',
    subject: 'sciences',
    grade: '6e',
    domain: 'svt',
    title: 'La décomposition',
    skills: [decomposeurs],
  },
  {
    id: 'v6-nutrition',
    subject: 'sciences',
    grade: '6e',
    domain: 'svt',
    title: 'Nutrition',
    skills: [productionVegetale, origineMatiere, transformationAliments, microOrganismes],
  },
  {
    id: 'v6-terre',
    subject: 'sciences',
    grade: '6e',
    domain: 'svt',
    title: 'La planète Terre',
    skills: [conditionsVie, rechauffement, reponsesClimat, exploitationRessources],
  },
  {
    id: 't6-materiaux-objets',
    subject: 'sciences',
    grade: '6e',
    domain: 'technologie',
    title: 'Matériaux et objets techniques',
    skills: [famillesMateriaux, besoinFonctionSolution, representerObjet, objetsEnvironnement],
  },
];
