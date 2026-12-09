import type { Chapter, Skill } from '../../types.ts';
import { COMPLEMENTS_DONNEES as D } from './complements-donnees.ts';
import { COMPLEMENTS_FONCTIONS as F } from './complements-fonctions.ts';
import { COMPLEMENTS_GEOMETRIE as G } from './complements-geometrie.ts';
import { COMPLEMENTS_NOMBRES as N } from './complements-nombres.ts';
import { relatifs } from './relatifs.ts';
import { rationnels } from './rationnels.ts';
import { puissances } from './puissances.ts';
import { racines } from './racines.ts';
import { litteral } from './litteral.ts';
import { transformations } from './transformations.ts';
import { espace } from './espace.ts';
import { triangles } from './triangles.ts';
import { parallelogrammes } from './parallelogrammes.ts';
import { statistiques } from './statistiques.ts';
import { probabilites } from './probabilites.ts';
import { proportionnalite } from './proportionnalite.ts';
import { fonctions } from './fonctions.ts';
import { algorithmique } from './algorithmique.ts';

/** Chapitre enrichi des notions ajoutées par l’audit (avant le boss). */
const plus = (chapter: Chapter, added: readonly Skill[]): Chapter => ({
  ...chapter,
  skills: [...chapter.skills, ...added],
});

/** Mathématiques de 4e (cycle 4, BO n°10 du 5/03/2026), dans l’ordre du programme. */
export const QUATRIEME: readonly Chapter[] = [
  relatifs,
  plus(rationnels, N.rationnels),
  puissances,
  racines,
  plus(litteral, N.litteral),
  plus(transformations, G.transformations),
  plus(espace, G.espace),
  plus(triangles, G.triangles),
  parallelogrammes,
  plus(statistiques, D.statistiques),
  plus(probabilites, D.probabilites),
  plus(proportionnalite, D.proportionnalite),
  plus(fonctions, F.fonctions),
  plus(algorithmique, F.algorithmique),
];
