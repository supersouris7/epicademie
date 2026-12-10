import type { Skill } from '../types.ts';
import { verbsFor } from './verbs.ts';

/**
 * Anglais : notion historique à 3 niveaux (docs/adr/0024-contenus-hors-maths.md). Règle : sources
 * institutionnelles seulement (21/11/2026). Formes : British Council, LearnEnglish (verbs.ts).
 * Les chapitres à 5 niveaux ont leur propre fichier (la 3e « Les temps du passé » : passe-3e.ts).
 */

// ——— Participe passé (chapitre de 5e) ———
/**
 * Participe passé (notion historique à 3 niveaux, chapitre de 5e) : hors des notions du lot an-5e-01, gardée sans
 * changement d’énoncé pour la progression des élèves.
 */
export const PAST_PARTICIPLE_SKILL: Skill = {
  id: 'a5-participe',
  title: 'Le participe passé des verbes irréguliers',
  lesson: {
    memo: [
      'Le participe passé sert avec have : I have **eaten** (j’ai mangé).',
      'Chez les irréguliers, il est parfois égal au prétérit (bought, bought), parfois différent (went, **gone**).',
    ],
    source:
      'Anglais, collège : participe passé des verbes irréguliers. Formes : British Council, LearnEnglish, « Irregular verbs ».',
  },
  generate: (rng, level) => {
    const v = rng.pick(verbsFor(level));
    const traps = v.past
      .filter((p) => p !== v.participle)
      .map((p) => ({
        text: p,
        why: `« ${p} », c’est le prétérit. Le participe passé de « ${v.base} » est différent.`,
      }));
    return {
      prompt: `Quel est le participe passé de **to ${v.base}** (${v.french}) ?`,
      answer: { kind: 'text', accepted: [v.participle] },
      traps,
      hint: 'Récite le verbe en entier : base, prétérit, participe passé. C’est la 3e forme.',
      steps: [
        `On récite les trois formes : **${v.base}** – **${v.past.join(' / ')}** – **${v.participle}**.`,
        `Le participe passé est la 3e : **${v.participle}**.`,
      ],
    };
  },
};
