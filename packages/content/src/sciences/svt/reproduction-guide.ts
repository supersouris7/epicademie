import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { ordre } from '../st/outils.ts';
import type { Qcm } from './kit.ts';
import type { Dossier, Rangement, Trous, saisieur } from './reproduction-kit.ts';
import { associerGuide, document, ecrireGuide, qcmGuide, termeGuide, type Definitions } from './terre-kit.ts';

// ——— Squelette guidé du chapitre « Reproduction et sexualité » (4e) : 3 bulles, chacune dit quoi faire ———

type Guide = readonly [string, string];
type Guidee<T> = Omit<T, 'explication'> & { readonly guide: Guide };
type Terme<T extends string> = ReturnType<ReturnType<typeof saisieur<T>>>;

export type QcmGuidee = Omit<Qcm, 'explication'> & { readonly explication: Guide };

export interface ContenuGuide<T extends string> {
  readonly defs: Definitions<T>;
  /** Deuxième bulle des questions sur un terme : ce qu'il faut repérer. */
  readonly reperes: Readonly<Record<T, string>>;
  readonly indice: string;
  readonly simples: readonly [T, T, T];
  readonly cas: readonly QcmGuidee[];
  readonly rangements: readonly Guidee<Rangement>[];
  readonly trous: readonly Guidee<Trous>[];
  readonly faciles: readonly Terme<T>[];
  readonly saisies: readonly Terme<T>[];
  readonly series: readonly (readonly (readonly [string, string])[])[];
  readonly pieges: readonly QcmGuidee[];
  readonly dossiers: readonly (Omit<Dossier, 'questions'> & { readonly questions: readonly QcmGuidee[] })[];
}

export const genererGuide =
  <T extends string>(c: ContenuGuide<T>) =>
  (rng: Rng, level: number): QuestionDraft => {
    const terme = (s: Terme<T>) =>
      ecrireGuide({ ...s, guide: [`Lis la définition : ${c.defs[s.t]}.`, c.reperes[s.t]] }, 40);
    if (level === 1) {
      const t = rng.pick(c.simples);
      const autres = c.simples.filter((x) => x !== t);
      return qcmGuide(rng, termeGuide(c.defs, t, autres, c.indice, c.reperes[t]), 30);
    }
    if (level === 2) {
      if (rng.int(0, 2) > 0) return qcmGuide(rng, rng.pick(c.cas), 40);
      const termes = rng.shuffle(Object.keys(c.defs) as T[]).slice(0, 3);
      return associerGuide(
        rng,
        termes.map((t) => [t, c.defs[t]] as const),
        {
          prompt: `Associe chaque terme à sa description : ${termes.join(', ')}.`,
          indice: c.indice,
          guide: ['Lis chaque description et repère son mot clé.', 'Relie d’abord le terme dont tu es sûr.'],
        },
        50,
      );
    }
    if (level === 3) {
      const forme = rng.int(0, 2);
      if (forme === 0) {
        const r = rng.pick(c.rangements);
        return {
          prompt: r.prompt,
          answer: ordre(rng, r.suite),
          hint: r.indice,
          steps: [...r.guide, `Range ainsi : **${r.suite.join(' → ')}**.`],
          targetSeconds: 60,
        };
      }
      if (forme === 1) {
        const t = rng.pick(c.trous);
        return {
          prompt: t.prompt,
          answer: {
            kind: 'cloze',
            parts: t.parts,
            blanks: t.choix.map(([options, correct]) => ({ mode: 'list' as const, options, correct })),
          },
          hint: t.indice,
          steps: [...t.guide, `Complète avec : **${t.choix.map(([options, i]) => options[i]).join(' ; ')}**.`],
          targetSeconds: 45,
        };
      }
      return terme(rng.pick(c.faciles));
    }
    if (level === 4) {
      const forme = rng.int(0, 2);
      if (forme === 0) {
        const serie = rng.pick(c.series);
        return associerGuide(
          rng,
          serie,
          {
            prompt: `Associe les cinq éléments : ${serie.map((p) => p[0]).join(', ')}.`,
            indice: 'Commence par les paires dont tu es sûr, puis procède par élimination.',
            guide: ['Commence par les paires dont tu es sûr.', 'Élimine les descriptions déjà prises.'],
          },
          75,
        );
      }
      if (forme === 1) return qcmGuide(rng, rng.pick(c.pieges), 50);
      return terme(rng.pick(c.saisies));
    }
    const d = rng.pick(c.dossiers);
    return { ...qcmGuide(rng, rng.pick(d.questions), 75), figure: document(d.titre, [...d.lignes]) };
  };
