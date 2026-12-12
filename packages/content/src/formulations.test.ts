import { describe, expect, it } from 'vitest';
import { allSkillEntries, generate, maxLevelOf } from './catalog.ts';
import type { Level } from './types.ts';

/**
 * Formulations claires (signalements des joueurs) : chaque énoncé dit qui fait quoi. Détecteurs simples sur tout
 * le catalogue, hors maths : pas d'avertissement « piège » qui brouille la question, pas de pronom sans
 * antécédent en début d'énoncé (histoire, géographie, EMC, sciences), pas de « Qui » suivi d'un participe passé
 * sans agent (« Qui est couronné… ? »).
 */
const SEEDS = 25;

/** Avertissements qui brouillent la consigne (le piège se trouve dans les propositions, pas dans l'énoncé). */
const AVERTISSEMENT =
  /attention,? (?:au|aux) pièges?|attention, (?:il y a un )?pièges?|piège possible|il y a des pièges|il y a un piège/i;

/** Pronom ou démonstratif sans antécédent : « Il a… », « Cette cellule… ». « Il y a » et « Il fait » restent des tournures. */
const PRONOM_DEBUT = /^(?:Il|Elle|Ils|Elles|Ce|Cet|Cette|Ces|Cela|Celui|Celle|Ceux|Celles)\b(?!-| y a| fait)/;

/** « Qui est couronné… ? » : voix passive dont l'agent manque. */
const QUI_PASSIF = /^Qui (?:est|sont) (?!général)\p{L}+(?:é|ée|és|ées)\b/u;

/** Énoncés où le pronom ou le démonstratif renvoie à une phrase ou un programme montré juste après (figure ou citation). */
const PRONOM_PERMIS = new Set(['t3-variables']);

function enonces(sujets: readonly string[]): { id: string; prompt: string }[] {
  const out: { id: string; prompt: string }[] = [];
  for (const e of allSkillEntries()) {
    if (!sujets.includes((e as { chapter: { subject: string } }).chapter.subject)) continue;
    const id = (e as { skill: { id: string } }).skill.id;
    for (let level = 1; level <= maxLevelOf(id); level++) {
      for (let seed = 1; seed <= SEEDS; seed++) {
        out.push({ id, prompt: generate(id, level as Level, seed * 7919).prompt });
      }
    }
  }
  return out;
}

describe('formulations des énoncés', () => {
  const tous = enonces(['francais', 'histoire', 'geographie', 'sciences', 'anglais', 'espagnol']);

  it('aucun énoncé ne commence par un avertissement « piège »', () => {
    const fautifs = new Set(tous.filter((q) => AVERTISSEMENT.test(q.prompt)).map((q) => `${q.id} : ${q.prompt}`));
    expect([...fautifs].slice(0, 20)).toEqual([]);
  });

  it('aucun énoncé d’histoire, géographie, EMC ou sciences ne commence par un pronom sans antécédent', () => {
    const matieres = new Set(enonces(['histoire', 'geographie', 'sciences']).map((q) => q.id));
    const fautifs = new Set(
      tous
        .filter((q) => matieres.has(q.id) && !PRONOM_PERMIS.has(q.id) && PRONOM_DEBUT.test(q.prompt))
        .map((q) => `${q.id} : ${q.prompt}`),
    );
    expect([...fautifs].slice(0, 20)).toEqual([]);
  });

  it('aucune question « Qui est + participe passé » sans agent (histoire, géographie, EMC)', () => {
    const matieres = new Set(enonces(['histoire', 'geographie']).map((q) => q.id));
    const fautifs = new Set(
      tous.filter((q) => matieres.has(q.id) && QUI_PASSIF.test(q.prompt)).map((q) => `${q.id} : ${q.prompt}`),
    );
    expect([...fautifs].slice(0, 20)).toEqual([]);
  });
});
