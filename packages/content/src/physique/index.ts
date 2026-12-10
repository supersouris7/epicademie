import type { Chapter, Skill } from '../types.ts';
import { structureAtome } from './atome-structure.ts';
import { atomesMolecules } from './atomes.ts';
import { circuitsSerieDerivation } from './circuits.ts';
import { combustions } from './combustions.ts';
import { conducteursIsolants } from './conducteurs.ts';
import { conservationTransformation } from './conservation-transformation.ts';
import { conservationMasse } from './conservation.ts';
import { conservationEnergie } from './conservation-energie.ts';
import { conversionsEnergie } from './conversions-energie.ts';
import { elementsUnivers } from './elements-univers.ts';
import { energieCinetique } from './energie-cinetique.ts';
import { energieElectrique } from './energie-electrique.ts';
import { etats } from './etats.ts';
import { forcesNotion } from './forces.ts';
import { forcesEquilibre } from './forces-equilibre.ts';
import { sourcesFormesEnergie } from './formes-energie.ts';
import { formulesChimiques } from './formules.ts';
import { frequenceNotion } from './frequence.ts';
import { gravitationNotion } from './gravitation.ts';
import { intensiteNotion } from './intensite.ts';
import { interactionsNotion } from './interactions.ts';
import { ions } from './ions.ts';
import { loiOhm } from './loi-ohm.ts';
import { loisCircuits } from './lois-circuits.ts';
import { masseVolumique } from './masse-volumique.ts';
import { corpsPurs } from './melanges.ts';
import { mouvementForce } from './mouvement-force.ts';
import { ondesLumineusesSonores } from './ondes-lumineuses-sonores.ts';
import { mouvementPlanetes } from './mouvement-planetes.ts';
import { mouvementUniforme } from './mouvement-uniforme.ts';
import { phAcidesBases } from './ph.ts';
import { poidsMasse } from './poids-masse.ts';
import { puissanceElectrique } from './puissance-electrique.ts';
import { prefixesSi } from './prefixes.ts';
import { securiteSignaux } from './securite-signaux.ts';
import { propagationLumiere } from './propagation-lumiere.ts';
import { propagationSon } from './propagation-son.ts';
import { referentielNotion } from './referentiel.ts';
import { solubiliteNotion } from './solubilite.ts';
import { sonsAudibles } from './sons-audibles.ts';
import { tensionNotion } from './tension.ts';
import { transmettreInformation } from './transmettre-information.ts';
import { trajectoireNotion } from './trajectoire.ts';
import { transformationChimique } from './transformation.ts';
import { ultrasons } from './ultrasons.ts';
import { unitesSi } from './unites.ts';
import { vitesseCaracteres } from './vitesse-caracteres.ts';
import { vitesseMoyenne } from './vitesse-moyenne.ts';
import { vitessesSignaux } from './vitesse-signaux.ts';

/**
 * Physique-chimie, cycle 4 (docs/adr/0024-contenus-hors-maths.md). Sources institutionnelles : programme de
 * physique-chimie du cycle 4 (BOEN n° 31 du 30 juillet 2020), Dictionnaire de l’Académie française, CNRTL, BIPM.
 * Le programme est écrit pour tout le cycle : la répartition 5e / 4e / 3e est un choix de
 * progression (des relations les plus simples aux plus composées).
 * Le chapitre 5e « Organisation de la matière » (5 niveaux) a ses fichiers et ses faits cités
 * (`donnees-matiere.ts`), de même que les chapitres 5e « Mouvement » (`donnees-mouvement.ts`), « Énergie et
 * circuits » (`donnees-energie.ts`) et « Signaux et unités » (`donnees-signaux.ts`, identifiant historique
 * `p5-unites`).
 * Les chapitres 4e « Atomes et transformations » (`donnees-atomes.ts`) et « Mouvement et interactions »
 * (`donnees-interactions.ts`) suivent le même modèle, comme le chapitre 4e « Électricité »
 * (`donnees-electricite.ts`). Le chapitre 4e « Signaux » partage les faits de `donnees-signaux.ts`, et le chapitre 3e
 * « Constitution de la matière » a ses faits dans `donnees-constitution.ts`, comme le chapitre 3e « Gravitation et poids »
 * dans `donnees-gravitation.ts`, le chapitre 3e « Énergie » dans `donnees-energie-3e.ts` et le chapitre 3e « Signaux pour communiquer » dans
 * `donnees-signaux-3e.ts`.
 */

const chapter = (id: string, grade: Chapter['grade'], title: string, skills: readonly Skill[]): Chapter => ({
  id,
  subject: 'sciences',
  grade,
  domain: 'physique-chimie',
  title,
  skills,
});

export const PHYSIQUE_CHAPTERS: readonly Chapter[] = [
  chapter('p5-unites', '5e', 'Signaux et unités', [propagationLumiere, propagationSon, unitesSi, prefixesSi]),
  chapter('p5-matiere', '5e', 'Organisation de la matière', [
    etats,
    corpsPurs,
    masseVolumique,
    solubiliteNotion,
    conservationMasse,
  ]),
  chapter('p5-mouvement', '5e', 'Mouvement', [trajectoireNotion, referentielNotion, mouvementUniforme, vitesseMoyenne]),
  chapter('p5-energie', '5e', 'Énergie et circuits', [
    sourcesFormesEnergie,
    conversionsEnergie,
    circuitsSerieDerivation,
    conducteursIsolants,
  ]),
  chapter('p4-atomes', '4e', 'Atomes et transformations', [
    atomesMolecules,
    formulesChimiques,
    transformationChimique,
    combustions,
    conservationTransformation,
  ]),
  chapter('p4-mouvement', '4e', 'Mouvement et interactions', [
    vitesseCaracteres,
    interactionsNotion,
    forcesNotion,
    mouvementForce,
  ]),
  chapter('p4-electricite', '4e', 'Électricité', [tensionNotion, intensiteNotion, loisCircuits, loiOhm]),
  chapter('p4-signaux', '4e', 'Signaux', [vitessesSignaux, frequenceNotion, sonsAudibles]),
  chapter('p3-constitution', '3e', 'Constitution de la matière', [
    structureAtome,
    ions,
    phAcidesBases,
    elementsUnivers,
  ]),
  chapter('p3-gravitation', '3e', 'Gravitation et poids', [
    poidsMasse,
    gravitationNotion,
    forcesEquilibre,
    mouvementPlanetes,
  ]),
  chapter('p3-energie', '3e', 'Énergie', [
    energieCinetique,
    conservationEnergie,
    puissanceElectrique,
    energieElectrique,
  ]),
  chapter('p3-signaux', '3e', 'Signaux pour communiquer', [
    ondesLumineusesSonores,
    ultrasons,
    transmettreInformation,
    securiteSignaux,
  ]),
];
