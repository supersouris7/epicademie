import { zoneName } from './cartes.ts';
import { fmt, frac } from './rational.ts';
import type { Question } from './types.ts';

/** Bonne réponse en texte enrichi (pour la correction). */
export function formatAnswer(q: Question): string {
  const a = q.answer;
  switch (a.kind) {
    case 'number':
      return `${fmt(a.value)}${a.unit ? ` ${a.unit === '%' ? '%' : a.unit}` : ''}`;
    case 'fraction':
      return frac(a.value);
    case 'choice':
      return a.options[a.correct] ?? '';
    case 'point':
      return q.figure?.kind === 'grid' && q.figure.axes
        ? `le point de coordonnées (${fmt(a.x)} ; ${fmt(a.y)}), entouré en vert`
        : 'le nœud entouré en vert';
    case 'zone':
      return `**${zoneName(a.map, a.zone) ?? a.zone}**`;
    case 'text':
      return a.accepted[0] ?? '';
    case 'order':
      return a.correct.map((i) => a.items[i] ?? '').join(' → ');
    case 'match':
      return a.left.map((l, i) => `${l} ↔ ${a.right[a.pairs[i] ?? 0] ?? ''}`).join(' ; ');
    case 'cloze':
      return a.parts
        .map((p, i) => {
          const b = a.blanks[i];
          return `${p}${b ? `**${b.mode === 'list' ? (b.options[b.correct] ?? '') : (b.accepted[0] ?? '')}**` : ''}`;
        })
        .join('');
  }
}
