import type { Chapter, Skill } from '../types.ts';
import { choice } from '../build.ts';
import { SKILLS as LIEUX } from './lieux.ts';
import { SKILLS as VIE } from './vie.ts';
import { SKILLS as TRANSPORTS } from './transports.ts';
import { SKILLS as INTERNET } from './internet.ts';
import { SKILLS as MIEUX_HABITER } from './habiter.ts';
import { SKILLS as METROPOLE } from './metropole.ts';
import { SKILLS as FAIBLE_DENSITE } from './faible-densite.ts';
import { SKILLS as LITTORAUX } from './littoraux.ts';
import { SKILLS as REPERES } from './reperes.ts';
import { SKILLS as MONDE_HABITE } from './monde-habite.ts';
import { SKILLS as REPERES_MONDE } from './reperes-monde.ts';
import { SKILLS as DEMOGRAPHIE } from './demographie.ts';
import { SKILLS as CHANGEMENT_GLOBAL } from './changement-global.ts';
import { SKILLS as RESSOURCES } from './ressources.ts';
import { SKILLS as REPERES_5E } from './reperes-5e.ts';
import { SKILLS as URBANISATION } from './urbanisation.ts';
import { SKILLS as MOBILITES } from './mobilites.ts';
import { SKILLS as MONDIALISATION } from './mondialisation.ts';
import { SKILLS as REPERES_4E } from './reperes-4e.ts';
import { SKILLS as DYNAMIQUES_TERRITORIALES } from './dynamiques-territoriales.ts';
import { SKILLS as UNION_EUROPEENNE } from './union-europeenne.ts';
import { SKILLS as AMENAGEMENT } from './amenagement.ts';
import { SKILLS as REPERES_BREVET } from './reperes-brevet.ts';
import { SKILLS as METHODE_BREVET } from './methode-brevet.ts';
import { GEO_FETCHED_ON, REGIONS } from './donnees.generated.ts';

/**
 * Géographie (docs/adr/0024-contenus-hors-maths.md). Sources institutionnelles seulement (21/11/2026) ; régions et
 * chefs-lieux (INSEE, Code officiel géographique au 1er janvier 2025) récupérés par apps/web/scripts/geo.ts.
 */

const INSEE = `INSEE, Code officiel géographique au 1er janvier 2025 (relevé du ${GEO_FETCHED_ON})`;

type Rng = { pick<T>(l: readonly T[]): T; shuffle<T>(l: readonly T[]): T[] };

/** Régions de l'Hexagone et de Corse (codes 11 à 94) ; l'outre-mer s'ajoute au niveau 2. */
const HEXAGONE = REGIONS.filter((r) => Number(r.code) >= 11);
/** Trois autres réponses, tirées sans doublon. */
const others = <T>(rng: Rng, list: readonly T[], skip: T, n = 3) =>
  rng.shuffle(list.filter((x) => x !== skip)).slice(0, n);

const regions: Skill = {
  id: 'gcm1-regions',
  title: 'Les régions et leur chef-lieu',
  lesson: {
    memo: [
      'La France compte 18 régions : 13 dans l’Hexagone et en Corse, 5 en outre-mer.',
      'Chaque région a un chef-lieu : Bretagne → Rennes, Occitanie → Toulouse, Grand Est → Strasbourg.',
    ],
    source: `Géographie : les régions françaises. ${INSEE}.`,
  },
  generate: (rng, level) => {
    const pool = level === 1 ? HEXAGONE : REGIONS;
    const r = rng.pick(pool);
    const { answer, traps } = choice(
      rng,
      r.chefLieu,
      others(rng, pool, r).map((o) => ({
        label: o.chefLieu,
        why: `${o.chefLieu} est le chef-lieu de la région ${o.name}.`,
      })),
    );
    return {
      prompt: `Quel est le chef-lieu de la région **${r.name}** ?`,
      answer,
      traps,
      hint: 'C’est souvent la plus grande ville de la région.',
      steps: [`La région ${r.name} a pour chef-lieu ${r.chefLieu}.`, `Réponse : **${r.chefLieu}**.`],
    };
  },
};

const chapter = (id: string, grade: Chapter['grade'], title: string, skills: readonly Skill[]): Chapter => ({
  id,
  subject: 'geographie',
  grade,
  domain: 'reperes',
  title,
  skills,
});

export const GEOGRAPHIE_CHAPTERS: readonly Chapter[] = [
  chapter('gcm1-regions', 'cm1', 'Les régions de France', [regions]),
  chapter('gcm1-lieux', 'cm1', 'Les lieux où j’habite', LIEUX),
  chapter('gcm2-se-deplacer', 'cm2', 'Se déplacer', TRANSPORTS),
  chapter('gcm2-internet', 'cm2', 'Communiquer grâce à Internet', INTERNET),
  chapter('gcm2-mieux-habiter', 'cm2', 'Mieux habiter', MIEUX_HABITER),
  chapter('gcm2-departements', 'cm2', 'Repères : France et Europe', REPERES),
  chapter('g6-habiter-metropole', '6e', 'Habiter une métropole', METROPOLE),
  chapter('g6-faible-densite', '6e', 'Habiter un espace de faible densité', FAIBLE_DENSITE),
  chapter('g6-littoraux', '6e', 'Habiter les littoraux', LITTORAUX),
  chapter('g6-monde-habite', '6e', 'Le monde habité', MONDE_HABITE),
  chapter('g6-prefectures', '6e', 'Repères : la France et le monde', REPERES_MONDE),
  chapter('g5-demographie-developpement', '5e', 'Démographie et développement', DEMOGRAPHIE),
  chapter('g5-ressources-limitees', '5e', 'Des ressources limitées, à gérer et à renouveler', RESSOURCES),
  chapter('g5-changement-global', '5e', 'Changement global et risques', CHANGEMENT_GLOBAL),
  chapter('g5-reperes', '5e', 'Repères de 5e', REPERES_5E),
  chapter('g4-urbanisation-monde', '4e', 'L’urbanisation du monde', URBANISATION),
  chapter('g4-mobilites-transnationales', '4e', 'Les mobilités humaines transnationales', MOBILITES),
  chapter('g4-espaces-mondialisation', '4e', 'Des espaces transformés par la mondialisation', MONDIALISATION),
  chapter('g4-reperes', '4e', 'Repères de 4e', REPERES_4E),
  chapter('g3-dynamiques-territoriales', '3e', 'Dynamiques territoriales de la France', DYNAMIQUES_TERRITORIALES),
  chapter('g3-amenager-territoire', '3e', 'Aménager le territoire', AMENAGEMENT),
  chapter('g3-union-europeenne', '3e', 'La France et l’Union européenne', UNION_EUROPEENNE),
  chapter('g3-reperes-brevet', '3e', 'Repères et méthode (brevet)', [...REPERES_BREVET, ...METHODE_BREVET]),
];

/** Retirés des programmes (arrêté du 22 avril 2026) : plus proposés, gardés pour la progression des enfants. */
export const GEOGRAPHIE_RETIRED_CHAPTERS: readonly Chapter[] = [
  { ...chapter('gcm1-se-loger', 'cm1', 'Se loger, travailler, avoir des loisirs', VIE), retired: true },
];
