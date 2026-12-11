import type { Chapter, Skill } from '../../types.ts';
import { arithmetique } from './arithmetique.ts';
import { puissances } from './puissances.ts';
import { racines } from './racines.ts';
import { litteral } from './litteral.ts';
import { thales } from './thales.ts';
import { trigonometrie } from './trigonometrie.ts';
import { espace } from './espace.ts';
import { vecteurs } from './vecteurs.ts';
import { statistiques } from './statistiques.ts';
import { probabilites } from './probabilites.ts';
import { fonctions } from './fonctions.ts';
import { proportionnalite } from './proportionnalite.ts';
import { algorithmique } from './algorithmique.ts';
import { COMPLEMENTS_DONNEES as D } from './complements-donnees.ts';
import { COMPLEMENTS_FONCTIONS as F } from './complements-fonctions.ts';
import { COMPLEMENTS_LITTERAL as L } from './complements-litteral.ts';
import { COMPLEMENTS_NOMBRES as N } from './complements-nombres.ts';
import { COMPLEMENTS_PROPORTIONNALITE as P } from './complements-proportionnalite.ts';

/** Chapitre enrichi des notions ajoutées par l’audit (avant le boss). */
const plus = (chapter: Chapter, added: readonly Skill[]): Chapter => ({
  ...chapter,
  skills: [...chapter.skills, ...added],
});

/** Mathématiques de 3e (cycle 4, BO n°10 du 5/03/2026), dans l’ordre du programme. */
export const TROISIEME: readonly Chapter[] = [
  plus(arithmetique, N.arithmetique),
  puissances,
  racines,
  plus(litteral, L.litteral),
  thales,
  trigonometrie,
  espace,
  vecteurs,
  plus(statistiques, D.statistiques),
  probabilites,
  plus(fonctions, F.fonctions),
  plus(proportionnalite, P.proportionnalite),
  algorithmique,
];
