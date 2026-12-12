/**
 * Espagnol 3e, « Le subjonctif présent » (lot es-3e-03) : données citées. Chaque fait porte l'identifiant de sa source
 * (registre `sources.ts`) et une citation exacte. Les formes viennent de `conjugaisons-3e.generated.ts` (tableaux
 * « Subjuntivo » et « Imperativo » du Diccionario de la lengua española).
 */
import { SUBJONCTIF, type SubjVerb } from './conjugaisons-3e.generated.ts';
import type { Fait } from './se-presenter-faits.ts';

const fait = (id: string, sourceId: string, claim: string, quote: string): Fait => ({ id, sourceId, quote, claim });
const PROGRAMME = 'espagnol-college-2025';
const PCIC = 'cervantes-pcic-subjuntivo';

export const FAITS_SUBJONCTIF: readonly Fait[] = [
  fait('programme-subjonctif', PROGRAMME, 'le présent du subjonctif est au programme', 'Le présent du subjonctif :'),
  fait(
    'programme-cuando',
    PROGRAMME,
    '« cuando » + subjonctif présent pour « quand » + futur',
    'Proposition subordonnée temporelle (quand + futur = cuando + subjonctif présent).',
  ),
  fait('programme-para-que', PROGRAMME, '« para que » exprime le but', 'Proposition subordonnée de but : para que.'),
  fait(
    'formes-reguliers',
    PCIC,
    'les réguliers ont un modèle',
    'Paradigma de los verbos regulares en las tres conjugaciones',
  ),
  fait(
    'formes-heritees',
    PCIC,
    'des irrégularités du présent se retrouvent',
    'Irregularidades heredadas del presente de indicativo',
  ),
  fait('formes-pido', PCIC, '« pido » donne « pida »', 'pido > pida / pidamos'),
  fait(
    'formes-irregulieres',
    PCIC,
    'ser et ir ont un radical à part',
    'Irregularidades en el tema y en la raíz: estar, ser, dar, ir',
  ),
  fait('souhait-ojala', PCIC, '« ojalá » exprime un souhait', 'Ojalá que tengas suerte.'),
  fait('souhait-quiero', PCIC, '« quiero que » + subjonctif', 'Quiero que vengas.'),
  fait(
    'ordre-rapporte',
    PCIC,
    'un ordre rapporté passe au subjonctif',
    'Siéntate [imperativo]. > Dice que me siente [presente de subjuntivo].',
  ),
  fait(
    'defense',
    PCIC,
    'la défense emploie les formes du subjonctif présent',
    'Imperativo negativo: coincidencia con el presente de subjuntivo',
  ),
  fait('defense-exemple', PCIC, 'exemple de défense', 'No te vayas.'),
  fait(
    'emploi-cuando',
    PCIC,
    '« cuando » tourné vers l’avenir : subjonctif, pas futur',
    'Cuando llegues / *Cuando llegarás',
  ),
  fait('emploi-cuando-passe', PCIC, '« cuando » avec l’indicatif ou le subjonctif', 'Me fui cuando llegaron.'),
  fait('emploi-para-que', PCIC, '« para que » + subjonctif', 'Te lo doy para que lo uses.'),
  fait('emploi-es-bueno', PCIC, '« es bueno que » + subjonctif', 'Es bueno que estudies.'),
  ...(Object.keys(SUBJONCTIF) as SubjVerb[]).map((v) =>
    fait(`forme-${v}`, `rae-dle-subj3e-${v}`, `subjonctif de « ${v} » avec « yo »`, `yo | ${SUBJONCTIF[v].yo}`),
  ),
];
