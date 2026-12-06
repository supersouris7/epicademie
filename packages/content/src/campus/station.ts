import type { CampusTable } from '@epicademie/shared';
import type { Rng } from '../rng.ts';
import { buildN1, buildN2, buildN3, drawN1, drawN2, drawN3, N1_DEFAULT, N2_DEFAULT, N3_DEFAULT } from './mare.ts';
import type { CardDef, Site } from './model.ts';

/** Une question vrai/faux de campagne : sa réponse et son explication ne quittent pas le serveur. */
export interface CampusQ {
  readonly text: string;
  readonly answer: boolean;
  readonly explanation: string;
  readonly table: CampusTable | null;
}

const THE: Record<Site, string> = { mare: 'la mare', ruisseau: 'le ruisseau' };

function card(cards: readonly CardDef[], id: string): CardDef {
  const found = cards.find((c) => c.id === id);
  if (!found) throw new Error(`carte absente : ${id}`);
  return found;
}

/** Conséquence de la mauvaise réponse à une carte à deux choix (la seule). */
function consequenceOf(c: CardDef): string {
  const [text] = Object.values(c.consequences);
  if (!text) throw new Error(`conséquence absente : ${c.id}`);
  return text;
}

/** Conséquence du choix qui porte ce libellé (carte de méthode ou de justification). */
function consequenceFor(c: CardDef, label: string): string {
  const id = c.choices.find((x) => x.label === label)?.id ?? '';
  return c.consequences[id] ?? '';
}

/**
 * Questions de la Station de la mare, par niveau, tirées des scénarios du parcours (observé ou supposé ; comparer à
 * durée égale ; vérifier sur plusieurs jours). `rng` nul : le scénario par défaut (1re campagne du niveau).
 */
export function stationQuestions(level: 1 | 2 | 3, rng: Rng | null): CampusQ[] {
  if (level === 1) {
    const { cards } = buildN1(rng ? drawN1(rng) : N1_DEFAULT, rng);
    return cards
      .filter((c) => c.id.startsWith('t'))
      .map((c) => {
        const statement = /« (.*) »/.exec(c.prompt)?.[1] ?? c.prompt;
        return {
          text: `« ${statement} » : c’est une observation, pas une supposition.`,
          answer: c.correct === 'observe',
          explanation: consequenceOf(c),
          table: c.table,
        };
      });
  }
  if (level === 2) {
    const s = buildN2(rng ? drawN2(rng) : N2_DEFAULT, rng);
    const vf = card(s.cards, 'vf');
    const compare = card(s.cards, 'compare');
    const winner = s.notebook.winner === 'ruisseau' ? 'ruisseau' : 'mare';
    const loser: Site = winner === 'mare' ? 'ruisseau' : 'mare';
    return [
      { text: vf.prompt, answer: false, explanation: vf.consequences.vrai ?? '', table: vf.table },
      {
        text: `À durée égale (10 minutes), ${THE[winner]} montre plus d’animaux que ${THE[loser]}.`,
        answer: true,
        explanation: `En 10 minutes : la mare ${String(s.notebook.mare)}, le ruisseau ${String(s.notebook.ruisseau)}.`,
        table: compare.table,
      },
      {
        text: 'Additionner les deux relevés permet de savoir quel endroit a le plus d’animaux.',
        answer: false,
        explanation: consequenceFor(card(s.cards, 'methode'), 'Additionner les deux relevés'),
        table: vf.table,
      },
    ];
  }
  const s = buildN3(rng ? drawN3(rng) : N3_DEFAULT, rng);
  const jour = card(s.cards, 'jour');
  const pluie = card(s.cards, 'pluie');
  const justif = card(s.cards, 'justif');
  const winner = s.notebook.winner === 'ruisseau' ? 'ruisseau' : 'mare';
  return [
    { text: jour.prompt, answer: false, explanation: jour.consequences.vrai ?? '', table: jour.table },
    { text: pluie.prompt, answer: true, explanation: pluie.consequences.faux ?? '', table: pluie.table },
    {
      text: `Sur les 3 jours, le meilleur emplacement pour le panneau est ${THE[winner]}.`,
      answer: true,
      explanation: `À durée égale, ${String(s.notebook.sWin)} animaux contre ${String(s.notebook.sLose)} sur les 3 jours.`,
      table: pluie.table,
    },
    {
      text: 'Le jour où l’on a vu le plus d’animaux suffit pour choisir l’emplacement.',
      answer: false,
      explanation: consequenceFor(justif, 'Le jour où j’ai vu le plus d’animaux'),
      table: pluie.table,
    },
  ];
}
