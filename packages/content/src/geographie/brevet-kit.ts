import type { Level, QuestionDraft, Trap } from '../types.ts';
import type { Rng } from '../rng.ts';
import type { MapId } from '../cartes.ts';
import { zoneName } from '../cartes.ts';
import { choice } from '../build.ts';
import { PROGRAMME_C4, type Fait, type Libre, type Notion } from './kit.ts';

/** Outils communs aux notions du lot ge-3e-04 (« Repères et méthode (brevet) »). */

/** Preuve d’un fait : source du registre, citation exacte, deux bulles « quoi faire » et indice ciblé. */
export interface Preuve {
  readonly quote: string;
  readonly src?: string;
  readonly bulles: readonly [string, string];
  readonly indice: string;
  readonly choix?: readonly string[];
}

export const preuve = (
  src: string | undefined,
  quote: string,
  bulles: readonly [string, string],
  indice: string,
  /** Propositions du texte à trous quand la saisie libre admettrait des synonymes. */
  choix?: readonly string[],
): Preuve => ({
  quote,
  bulles,
  indice,
  ...(src && src !== PROGRAMME_C4 ? { src } : {}),
  ...(choix ? { choix } : {}),
});

type Paire = readonly [string, string];
const expliquees = (wrong: readonly Paire[]) => wrong.map(([label, why]) => ({ label, why }));

/** Fait cité : question, réponse, erreurs expliquées, texte à trous (liste si `choix`), preuve. */
export const fait = (q: string, a: string, wrong: readonly Paire[], gap: Fait['gap'], p: Preuve): Fait => ({
  q,
  a,
  wrong: expliquees(wrong),
  gap,
  explain: p.bulles[1],
  ...p,
});

export const libre = (q: string, accepted: readonly string[], pieges: readonly Paire[], p: Preuve): Libre => ({
  q,
  accepted,
  traps: pieges.map(([text, why]) => ({ text, why })),
  explain: p.bulles[1],
  ...p,
});

/** Texte à lire du niveau 5 : questions à réponse écrite seulement. */
export const texte = (title: string, lines: readonly string[], ecrire: readonly Libre[]): Notion['docs'][number] => ({
  title,
  lines,
  qs: [],
  ecrire,
});

const sansAccent = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '');

/** Écritures acceptées : chaque forme, avec ou sans accent, seule ou précédée d’un des articles. */
export const ecritures = (formes: readonly string[], articles: readonly string[] = []): string[] => [
  ...new Set(formes.flatMap((f) => [f, ...articles.map((a) => `${a}${f}`)]).flatMap((f) => [f, sansAccent(f)])),
];

/** Zone à situer sur une carte. */
export interface Lieu {
  readonly zone: string;
  /** Complément de « Touche » : « la région de Toulouse ». */
  readonly cible: string;
  /** Question à choix des niveaux 1 et 2. */
  readonly question: string;
  readonly quote: string;
  readonly bulles: readonly [string, string];
  /** Zones proposées en erreur pour ce lieu, à la place de la liste commune. */
  readonly autres?: readonly string[];
  /** La zone est coloriée dans les questions à choix (« quel est le pays colorié ? »). */
  readonly surligne?: boolean;
}

/**
 * Question de carte : zone à choisir (niveaux 1 et 2), à toucher (niveaux 3 et 4) ; le niveau 5 reste sur les textes.
 * `pools` : repères du niveau 3 puis du niveau 4. `autres` : zones proposées en erreur.
 */
export function carteLieux(
  map: MapId,
  pools: readonly [readonly Lieu[], readonly Lieu[]],
  autres: readonly string[],
  hint: string,
) {
  const nom = (z: string) => zoneName(map, z) ?? z;
  return (rng: Rng, level: Level): QuestionDraft | undefined => {
    if (level === 5) return undefined;
    const pool = level <= 2 ? [...pools[0], ...pools[1]] : level === 4 ? pools[1] : pools[0];
    const l = rng.pick(pool);
    const faux = rng.shuffle((l.autres ?? autres).filter((z) => z !== l.zone));
    const why = (z: string) => `Tu as choisi ${nom(z)} : ce n’est pas là. Cherche de nouveau sur la carte.`;
    const steps = [...l.bulles, `Retiens la réponse : **${nom(l.zone)}**.`];
    if (level <= 2) {
      return {
        prompt: `${level === 1 ? '' : 'Attention aux pièges ! '}${l.question}`,
        figure: { kind: 'map', map, ...(l.surligne ? { highlight: [l.zone] } : {}) },
        ...choice(
          rng,
          nom(l.zone),
          faux.slice(0, level === 1 ? 2 : 3).map((z) => ({ label: nom(z), why: why(z) })),
        ),
        hint,
        steps,
        targetSeconds: 25,
      };
    }
    const traps: Trap[] = faux.slice(0, 2).map((z) => ({ zone: z, why: why(z) }));
    return {
      prompt: `${level === 3 ? 'Sur la carte, touche' : 'Sans aide : touche sur la carte'} ${l.cible}.`,
      figure: { kind: 'map', map },
      answer: { kind: 'zone', map, zone: l.zone },
      traps,
      hint,
      steps,
      targetSeconds: 30,
    };
  };
}
