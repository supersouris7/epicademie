import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Skill } from '../types.ts';
import {
  aChoisir,
  aEcrire,
  aTrous,
  bullesLignes,
  completer,
  ecritures,
  qcm,
  saisie,
  segment,
  texte,
} from './grammaire-5e-outils.ts';
import { notion4e } from './grammaire-4e-outils.ts';
import { at, lowerFirst, pickN } from './outils.ts';
import { MOTS, type Mot } from './paroles-5e.donnees.ts';
import {
  CITATIONS,
  DOUBLES_ORAL,
  ECHANGES,
  EXPOSES,
  PERSONNELS,
  REGISTRES,
  REMPLACEMENTS,
  REPERES,
  REPERE_TRANSPOSE,
  SENS_PAROLES_4E,
  SITUATIONS,
  SYNTAXE,
  TRANSPOSITIONS,
  direct4,
  faitsParoles4e,
  indirect4,
  proposition4,
  type Registre,
  type Replique4e,
} from './paroles-4e.donnees.ts';

/**
 * Chapitre « Paroles rapportées et registres » (4e). Programme de français du cycle 4 (BO n° 10 de 2026), quatrième :
 * « Observer, distinguer et employer à bon escient grammaire de l’écrit et grammaire de l’oral ».
 */

/** La dernière bulle du QCM, quand la bonne proposition est trop longue pour être recopiée. */
const conclure = (q: QuestionDraft, bulle: Rich): QuestionDraft => ({
  ...q,
  steps: [...q.steps.slice(0, -1), bulle],
});

/** Écritures d’une phrase : avec ou sans point final ou point d’interrogation. */
const phrases = (...justes: readonly string[]): string[] =>
  ecritures(...justes.flatMap((j) => [j, j.replace(/\s*[?!.]$/, '')]));

// ───────────────────────── 1. Identifier le registre ─────────────────────────

const NOMS_REGISTRE: Readonly<Record<Registre, readonly string[]>> = {
  familier: ['familier', 'registre familier', 'le registre familier', 'langage familier', 'familière'],
  courant: ['courant', 'registre courant', 'le registre courant', 'langage courant', 'courante'],
  soutenu: ['soutenu', 'registre soutenu', 'le registre soutenu', 'langage soutenu', 'soutenue'],
};
const WHY_REGISTRE: Readonly<Record<Registre, string>> = {
  familier: 'Un registre familier se repère à un mot relâché ou à une construction comme une négation sans « ne ».',
  courant: 'Un registre courant n’a ni mot relâché ni mot recherché.',
  soutenu: 'Un registre soutenu emploie un mot recherché, qui évite toute familiarité.',
};
const etapesRegistre = [
  'Lis la phrase et repère les mots que tu entends chaque jour.',
  'Cherche un mot relâché, un mot recherché ou un « ne » oublié.',
];
const INDICE_REGISTRE = 'Compare chaque mot avec celui que tu emploierais dans un devoir.';

/** Sans « râler » : « Il ne cesse de… » mêle un tour soutenu à la phrase, deux registres seraient défendables. */
const MOTS_4E = MOTS.filter((m) => m.mot !== 'râler');
/** Phrases courantes sûres : « le fier cheval » sonne trop recherché pour être classé « courant ». */
const COURANTS = MOTS_4E.filter((m) => m.mot !== 'coursier');
const FAMILIERS = MOTS_4E.filter((m) => m.registre === 'familier');
const SOUTENUS = MOTS_4E.filter((m) => m.registre === 'soutenu');

interface Phrase {
  readonly phrase: string;
  readonly registre: Registre;
}
const PHRASES: Readonly<Record<Registre, readonly Phrase[]>> = {
  familier: [
    ...FAMILIERS.map((m): Phrase => ({ phrase: m.phrase, registre: 'familier' })),
    ...SYNTAXE.map((s): Phrase => ({ phrase: s.oral, registre: 'familier' })),
  ],
  courant: [
    ...[...new Map(COURANTS.map((m) => [m.neutre, m])).values()].map((m): Phrase => ({
      phrase: m.neutre,
      registre: 'courant',
    })),
    // Les questions avec inversion sont écartées : on les classe parfois « soutenu » (deux réponses défendables).
    ...SYNTAXE.filter((s) => s.marque === 'sans-ne').map((s): Phrase => ({ phrase: s.courant, registre: 'courant' })),
  ],
  soutenu: SOUTENUS.map((m): Phrase => ({ phrase: m.phrase, registre: 'soutenu' })),
};

const DETERMINANTS = ['le', 'la', 'les', 'un', 'une', 'des', 'mon', 'ma', 'mes', 'son', 'sa', 'ses', 'ton', 'ce'];
/** Le mot marqué seul, ou avec son déterminant tel qu’il est dans la phrase. */
function ecrituresMot(m: Mot): string[] {
  const mots = m.phrase.split(/\s+/);
  const i = mots.findIndex((x) => x.replace(/[.,]/g, '') === m.mot);
  const avant = mots[i - 1] ?? '';
  return ecritures(m.mot, ...(DETERMINANTS.includes(avant.toLowerCase()) ? [`${avant} ${m.mot}`] : []));
}

function registreDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const r = rng.pick(REGISTRES);
      const x = rng.pick(PHRASES[r]);
      return qcm(
        rng,
        r,
        REGISTRES.filter((a) => a !== r).map((a) => [a, WHY_REGISTRE[a]] as const),
        {
          prompt: 'Lis la phrase, puis choisis son registre.',
          figure: texte([x.phrase]),
          hint: INDICE_REGISTRE,
          etapes: etapesRegistre,
        },
      );
    }
    case 2: {
      const r = rng.pick(REGISTRES);
      const bonne = rng.pick(PHRASES[r]);
      const autres = REGISTRES.filter((a) => a !== r);
      const pool = autres.flatMap((a) => PHRASES[a]);
      const faux = [
        rng.pick(PHRASES[at(autres, 0)]),
        rng.pick(PHRASES[at(autres, 1)]),
        ...pickN(rng, pool, pool.length),
      ];
      const uniques = [...new Map(faux.map((f) => [f.phrase, f])).values()].slice(0, 3);
      return conclure(
        qcm(
          rng,
          bonne.phrase,
          uniques.map((f) => [f.phrase, WHY_REGISTRE[f.registre]] as const),
          {
            prompt: `Choisis la phrase au registre ${r}.`,
            hint: 'Lis les quatre phrases et repère les mots qui changent le ton.',
            etapes: [
              'Écarte les phrases dont le ton ne correspond pas à la consigne.',
              'Cherche dans les phrases restantes le mot qui donne le ton demandé.',
            ],
          },
        ),
        `Retiens la phrase au registre **${r}** : ${bonne.phrase}`,
      );
    }
    case 3: {
      const r = rng.pick(REGISTRES);
      const x = rng.pick(PHRASES[r]);
      return saisie(
        ecritures(...NOMS_REGISTRE[r]),
        REGISTRES.filter((a) => a !== r).map((a) => [a, WHY_REGISTRE[a]] as const),
        {
          prompt: 'Écris le nom du registre de la phrase.',
          figure: texte([x.phrase]),
          hint: 'Cherche un mot ou une construction qui change le ton.',
          etapes: etapesRegistre,
        },
      );
    }
    case 4: {
      const mots = [rng.pick(FAMILIERS), rng.pick(rng.next() < 0.5 ? SOUTENUS : FAMILIERS)];
      if (at(mots, 0).mot === at(mots, 1).mot) mots[1] = rng.pick(SOUTENUS);
      const ordonnes = rng.shuffle(mots);
      const trous = ordonnes.flatMap((m, i) => [
        aEcrire(`Phrase ${i + 1}, mot qui marque le ton :`, ...ecrituresMot(m)),
        aChoisir('registre :', REGISTRES, m.registre),
      ]);
      return completer(trous, {
        prompt: 'Lis les deux phrases. Écris le mot qui marque le registre, puis choisis ce registre.',
        figure: texte(ordonnes.map((m) => m.phrase)),
        hint: 'Traite une phrase à la fois : un seul mot y change le ton.',
        etapes: bullesLignes(
          ordonnes.map((m) => `un seul mot n’est pas courant, il remplace « ${m.courant} »`),
          1,
        ),
      });
    }
    default: {
      const f = rng.pick(FAMILIERS);
      const s = rng.pick(SOUTENUS);
      const c = rng.pick(COURANTS.filter((m) => m.neutre !== f.neutre && m.neutre !== s.neutre));
      const o = rng.pick(SYNTAXE);
      const lignes = rng.shuffle([
        { phrase: f.phrase, registre: 'familier', raison: `« ${f.mot} » est un mot relâché` },
        { phrase: s.phrase, registre: 'soutenu', raison: `« ${s.mot} » est un mot recherché` },
        { phrase: c.neutre, registre: 'courant', raison: 'tous les mots sont ordinaires' },
        {
          phrase: o.oral,
          registre: 'familier',
          raison: o.marque === 'sans-ne' ? 'la négation oublie « ne »' : 'la question garde l’ordre sujet puis verbe',
        },
      ]);
      return completer(
        lignes.map((l, i) => aChoisir(`Phrase ${i + 1} :`, REGISTRES, l.registre)),
        {
          prompt: 'Lis ces quatre phrases. Choisis le registre de chacune.',
          figure: texte(lignes.map((l) => l.phrase)),
          hint: 'Un registre peut revenir. La façon de construire la phrase compte aussi.',
          etapes: bullesLignes(
            lignes.map((l) => l.raison),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 2. Le registre d’un oral scolaire ─────────────────────────

const WHY_FAMILIER = 'Ce mot est familier : on l’écarte dans un exposé.';
const WHY_SANS_NE = 'À l’oral scolaire, la négation garde ses deux mots : « ne » et « pas ».';
const WHY_SENS = 'Ce mot est correct, mais il ne dit pas la même chose.';
const INDICE_ORAL = 'Pense à ta classe : évite les mots relâchés et les mots oubliés.';

function oralDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const s = rng.pick(SITUATIONS);
      return conclure(
        qcm(
          rng,
          s.correct,
          [
            [s.mot, WHY_FAMILIER],
            [s.syntaxe, WHY_SANS_NE],
          ],
          {
            prompt: 'Pendant ton exposé, choisis la phrase à dire devant la classe.',
            hint: INDICE_ORAL,
            etapes: [
              'Lis chaque phrase comme devant un public.',
              'Écarte les mots relâchés et la négation incomplète.',
            ],
          },
        ),
        `Retiens la phrase adaptée : **${s.correct.replace(/\.$/, '')}**.`,
      );
    }
    case 2: {
      const r = rng.pick(REMPLACEMENTS);
      const [autreFamilier, autre] = r.intrus;
      return qcm(
        rng,
        r.courant,
        [
          [r.familier, WHY_FAMILIER],
          [autreFamilier, 'Ce mot ne remplace pas le mot cité : cherche le même sens.'],
          [autre, WHY_SENS],
        ],
        {
          prompt: `Dans ton exposé, choisis le mot qui remplace « ${r.familier} ».`,
          figure: texte([r.phrase]),
          hint: 'Le bon mot garde le sens et convient à la classe.',
          etapes: ['Cherche le sens du mot dans la phrase.', 'Choisis un mot de même sens, sans ton relâché.'],
        },
      );
    }
    case 3: {
      const s = rng.pick(SYNTAXE);
      return saisie(
        phrases(s.courant, ...(s.autre ? [s.autre] : [])),
        [[s.oral, s.marque === 'sans-ne' ? WHY_SANS_NE : 'La question garde ici la construction familière.']],
        {
          prompt: 'Écris cette phrase dans un registre adapté à un exposé.',
          figure: texte([s.oral]),
          hint:
            s.marque === 'sans-ne'
              ? 'Vérifie que la négation a bien ses deux mots.'
              : 'Place le verbe avant le pronom, avec un trait d’union.',
          etapes: [
            s.marque === 'sans-ne' ? 'Repère la négation de la phrase.' : 'Repère le mot qui ouvre la question.',
            s.marque === 'sans-ne'
              ? 'Ajoute le premier mot de la négation devant le verbe.'
              : 'Place le sujet après le verbe, avec un trait d’union.',
          ],
        },
      );
    }
    case 4: {
      const d = rng.pick(DOUBLES_ORAL);
      return saisie(phrases(d.inversion, d.estCeQue), [[d.oral, 'La phrase garde sa construction familière.']], {
        prompt: 'Écris cette question comme pour un débat en classe. Corrige les deux défauts.',
        figure: texte([d.oral]),
        hint: 'Regarde l’ordre des mots, puis la négation.',
        etapes: [
          'Place le verbe avant le sujet pour poser la question.',
          'Ajoute le premier mot de la négation à sa place.',
        ],
      });
    }
    default: {
      const e = rng.pick(EXPOSES);
      const lignes = rng.shuffle(e.lignes);
      return aTrous(
        lignes.map((l, i) =>
          segment(
            `Ligne ${i + 1} : `,
            // La question passe aussi sans espace avant le point d’interrogation.
            aEcrire('', ...l.justes.flatMap((j) => phrases(j, j.replace(' ?', '?')))).blank,
            '',
          ),
        ),
        {
          prompt: 'Réécris chaque ligne pour un exposé en classe. Remplace les mots familiers, garde les autres mots.',
          figure: texte(
            lignes.map((l) => l.oral),
            e.titre,
          ),
          hint: 'Pour chaque ligne, vérifie les mots, la négation et la façon de poser la question.',
          etapes: [
            'Remplace chaque mot relâché par un mot courant de même sens.',
            'Garde les deux mots de chaque négation.',
            'Place le pronom après le verbe dans la question, ou emploie « est-ce que ».',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 3. Du discours direct au discours indirect ─────────────────────────

const quePronom = (p: 'il' | 'elle') => `qu’${p}`;
const WHY_GUILLEMETS = 'Au discours indirect, on supprime les guillemets.';

function transpositionDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const c = rng.pick(CITATIONS);
      const bonne = `${c.sujet} ${c.verbe} ${c.mot === 'si' ? 'si' : 'que'} ${c.suite}.`;
      const faux: [string, Rich][] =
        c.mot === 'que'
          ? [
              [`${c.sujet} ${c.verbe} que « ${c.paroles} »`, WHY_GUILLEMETS],
              [`${c.sujet} ${c.verbe} ${c.suite}.`, 'Il manque le mot qui relie les paroles au verbe.'],
            ]
          : [
              [
                `${c.sujet} ${c.verbe} si ${c.inversee ?? ''}.`,
                'Au discours indirect, le sujet ne passe pas après le verbe.',
              ],
              [
                `${c.sujet} ${c.verbe} que ${c.suite}.`,
                'Une question à laquelle on répond oui ou non commence par « si ».',
              ],
            ];
      return conclure(
        qcm(rng, bonne, faux, {
          prompt: 'Lis la réplique. Choisis la phrase qui la rapporte au discours indirect.',
          figure: texte([`${c.sujet} ${c.verbe} : « ${c.paroles} »`]),
          hint: 'Cherche le mot qui relie les paroles au verbe.',
          etapes: [
            'Enlève les deux points et les guillemets.',
            c.mot === 'que'
              ? 'Relie les paroles au verbe avec un mot de liaison.'
              : 'Relie la question au verbe et garde l’ordre sujet puis verbe.',
          ],
        }),
        `Retiens la forme indirecte : **${c.mot === 'si' ? 'si' : 'que'}** relie les paroles.`,
      );
    }
    case 2: {
      const p = rng.pick(PERSONNELS);
      const debut = `${p.sujet} ${p.verbe}`;
      const bonne = `${debut} ${quePronom(p.pronom)} ${p.forme} ${p.fin}.`;
      return conclure(
        qcm(
          rng,
          bonne,
          [
            [
              `${debut} ${quePronom(p.pronom)} ${p.formeJe} ${p.fin}.`,
              'Le verbe doit s’accorder avec le nouveau sujet.',
            ],
            [`${debut} que je ${p.formeJe} ${p.fin}.`, '« Je » désignerait ici une autre personne.'],
            [`${debut} ${quePronom(p.pronom)} ${p.forme} ${p.fin} ?`, 'Une phrase indirecte ne pose pas de question.'],
          ],
          {
            prompt: 'Choisis la phrase qui rapporte ces paroles au discours indirect.',
            figure: texte([`${debut} : « ${p.paroles} »`]),
            hint: 'Demande-toi qui parle et quel pronom le désigne.',
            etapes: [
              'Remplace « je » par le pronom de la personne qui parle.',
              'Vérifie que le verbe s’accorde avec ce pronom.',
            ],
          },
        ),
        `Retiens le pronom : **${p.pronom}** désigne la personne qui parle.`,
      );
    }
    case 3: {
      const p = rng.pick(PERSONNELS);
      return aTrous(
        [
          segment(`${p.sujet} ${p.verbe} `, aEcrire('', quePronom(p.pronom)).blank, ''),
          segment('', aEcrire('', p.forme).blank, ` ${p.fin}.`),
        ],
        {
          prompt: 'Passe au discours indirect : complète la phrase.',
          figure: texte([`${p.sujet} ${p.verbe} : « ${p.paroles} »`]),
          hint: 'Trouve le mot qui relie, suivi du pronom, puis conjugue.',
          etapes: [
            'Relie les paroles avec « que » devant le pronom de la personne qui parle.',
            'Conjugue le verbe avec ce pronom.',
          ],
        },
      );
    }
    case 4: {
      const t = rng.pick(TRANSPOSITIONS);
      return saisie(
        ecritures(t.forme),
        t.fautes.map((f) => [f, 'Après un verbe de parole au passé, le temps du verbe cité change.'] as const),
        {
          prompt: `Applique la concordance des temps. Écris le verbe : « ${t.sujet} ${t.intro} ${quePronom(t.pronom)} … ${t.fin}. »`,
          figure: texte([`${t.sujet} ${t.intro} : « ${t.paroles} »`]),
          hint: 'Le verbe de parole est au passé : regarde le temps du verbe cité.',
          etapes: [
            'Repère le temps du verbe cité entre guillemets.',
            t.changement === 'présent'
              ? 'Remplace le présent par l’imparfait.'
              : t.changement === 'futur'
                ? 'Remplace le futur par le conditionnel.'
                : 'Remplace le passé composé par le plus-que-parfait.',
          ],
        },
      );
    }
    default: {
      const deux = pickN(rng, REPERES, 2);
      const segments = deux.flatMap((r) => [
        segment(`${r.sujet} ${r.intro} ${quePronom(r.pronom)} `, aEcrire('', r.forme).blank, r.fin ? ` ${r.fin}` : ''),
        segment('', aEcrire('', ...REPERE_TRANSPOSE[r.repere]).blank, '.'),
      ]);
      return aTrous(segments, {
        prompt: 'Complète le récit au discours indirect avec la concordance des temps : verbe, puis moment.',
        figure: texte(
          deux.map((r) => `${r.sujet} ${r.intro} : « ${r.paroles} »`),
          'Les paroles',
        ),
        hint: 'Le moment se dit autrement quand on rapporte plus tard.',
        etapes: [
          'Mets chaque verbe à un autre temps, car le verbe de parole est au passé.',
          'Remplace « demain » et « hier » par des mots situés dans le récit.',
        ],
      });
    }
  }
}

// ───────────────────────── 4. Alterner direct et indirect ─────────────────────────

const WHY_UNE_FACON = 'Ce texte garde la même façon de rapporter les paroles : il n’alterne pas.';

/** Phrase fautive : le mot de liaison suivi de guillemets. */
const melange = (r: Replique4e) => `${r.sujet} ${r.verbe} ${r.mot} « ${r.paroles} »`;
const inversee4 = (r: Replique4e) => `${r.sujet} ${r.verbe} ${r.mot} ${r.inversee} ?`;

function alternanceDraft(rng: Rng, level: Level): QuestionDraft {
  const e = rng.pick(ECHANGES);
  switch (level) {
    case 1: {
      const [a, b] = rng.next() < 0.5 ? [direct4, indirect4] : [indirect4, direct4];
      return conclure(
        qcm(
          rng,
          `${a(e.premiere)} ${b(e.seconde)}`,
          [
            [`${direct4(e.premiere)} ${direct4(e.seconde)}`, WHY_UNE_FACON],
            [`${indirect4(e.premiere)} ${indirect4(e.seconde)}`, WHY_UNE_FACON],
          ],
          {
            prompt: 'Choisis le texte qui alterne les deux façons de rapporter les paroles.',
            hint: 'Cherche où les guillemets apparaissent puis disparaissent.',
            etapes: [
              'Rappelle-toi : au direct, les paroles sont citées entre guillemets.',
              'Compare les deux phrases de chaque texte.',
            ],
          },
        ),
        'Retiens le bon texte : une phrase **citée** et une phrase **intégrée**.',
      );
    }
    case 2:
      return conclure(
        qcm(
          rng,
          indirect4(e.seconde),
          [
            [direct4(e.seconde), 'Cette phrase cite les paroles : elle est au discours direct.'],
            [inversee4(e.seconde), 'Au discours indirect, ni point d’interrogation ni sujet inversé.'],
            [melange(e.seconde), WHY_GUILLEMETS],
          ],
          {
            prompt: 'Choisis la phrase qui continue ce texte au discours indirect.',
            figure: texte([direct4(e.premiere)]),
            hint: 'La suite doit dépendre du verbe, sans guillemets.',
            etapes: [
              'Cherche la phrase sans guillemets ni point d’interrogation.',
              'Vérifie que le sujet précède son verbe.',
            ],
          },
        ),
        'Retiens la suite : les paroles sont reliées au verbe, **sans guillemets**.',
      );
    case 3: {
      // Les questions en « où » ou « quand » donneraient le mot à recopier : seuls « que » et « si » sont demandés.
      const choisies = ECHANGES.flatMap((x) => [
        { r: x.premiere, autre: x.seconde },
        { r: x.seconde, autre: x.premiere },
      ]).filter((x) => x.r.mot === 'que' || x.r.mot === 'si');
      const { r, autre } = rng.pick(choisies);
      const elide = proposition4(r).startsWith('qu’');
      const mot = elide ? 'qu’' : r.mot;
      return aTrous([segment(`${r.sujet} ${r.verbe} `, aEcrire('', mot).blank, `${elide ? '' : ' '}${r.suite}.`)], {
        prompt: 'Complète la phrase avec le mot qui relie les paroles au verbe.',
        figure: texte([direct4(autre), `Paroles à rapporter : « ${r.paroles} »`]),
        hint: 'Demande-toi si c’est une information ou une question.',
        etapes: [
          'Regarde les paroles à rapporter : information ou question ?',
          'Choisis le mot de liaison qui convient à ce sens.',
        ],
      });
    }
    case 4: {
      const r = rng.next() < 0.5 ? e.premiere : e.seconde;
      const autre = r === e.premiere ? e.seconde : e.premiere;
      const prop = proposition4(r);
      return saisie(
        phrases(`${prop}.`),
        [
          [`${r.mot} ${r.inversee} ?`, 'Au discours indirect, ni point d’interrogation ni sujet inversé.'],
          [`« ${r.paroles} »`, 'Les paroles ne sont plus citées : intègre-les à la phrase.'],
          [r.suite, 'Il manque le mot qui relie les paroles au verbe.'],
        ],
        {
          prompt: `Écris la fin de la phrase au discours indirect : « ${r.sujet} ${r.verbe} … »`,
          figure: texte([direct4(autre), `Paroles à rapporter : « ${r.paroles} »`]),
          hint: 'Commence par le mot de liaison, puis écris le sujet avant le verbe.',
          etapes: [
            'Choisis le mot qui relie les paroles au verbe.',
            'Écris ensuite le sujet, puis le verbe, sans guillemets.',
          ],
        },
      );
    }
    default: {
      const autre = rng.pick(ECHANGES.filter((x) => x.titre !== e.titre));
      const repliques = [e.premiere, e.seconde, autre.premiere, autre.seconde];
      // Une question et une réponse restent toujours à écrire : lignes 2 et 3, ou lignes 1 et 4.
      const aRapporter = rng.next() < 0.5 ? [1, 2] : [0, 3];
      return aTrous(
        aRapporter.map((i) => {
          const r = at(repliques, i);
          return segment(
            `Ligne ${i + 1} : ${r.sujet} ${r.verbe} `,
            aEcrire('', proposition4(r), `${proposition4(r)}.`).blank,
            '.',
          );
        }),
        {
          prompt: 'Complète le récit : écris au discours indirect la fin des lignes à rapporter.',
          figure: texte(
            repliques.map((r, i) =>
              aRapporter.includes(i)
                ? `Ligne ${i + 1}, à rapporter (${lowerFirst(r.sujet)}) : « ${r.paroles} »`
                : `Ligne ${i + 1} : ${direct4(r)}`,
            ),
            'Le récit',
          ),
          hint: 'Choisis « que », « si », « où » ou « quand », puis garde le sujet avant le verbe.',
          etapes: [
            'Pour chaque ligne, demande-toi si les paroles donnent une information ou posent une question.',
            'Relie les paroles au verbe, sans guillemets ni point d’interrogation.',
            'Écris le sujet avant le verbe.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── Chapitre ─────────────────────────

export const F4_PAROLES: readonly Skill[] = [
  notion4e({
    id: 'f4-identifier-registre',
    title: 'Identifier le registre',
    memo: [
      'Un **registre de langue** est une façon de s’exprimer : **familier**, **courant** ou **soutenu**.',
      'Il se voit aux mots et à la construction : « gosse » est familier, « enfant » est courant.',
    ],
    faits: faitsParoles4e(
      'f4-registres-programme',
      'f4-registre-definition',
      'f4-trois-registres',
      'p5-trois-registres',
      'p5-sans-ne',
      'p5-question-orale',
      'f4-connotations',
    ),
    sens: SENS_PAROLES_4E.registres,
    generate: registreDraft,
  }),
  notion4e({
    id: 'f4-registre-oral-scolaire',
    title: 'Un registre adapté à l’oral scolaire',
    memo: [
      'En classe, choisis un registre **courant**, ou **soutenu** : évite le registre **familier**.',
      'Garde les deux mots de la négation : « je ne sais pas ».',
    ],
    faits: faitsParoles4e('f4-oral-programme', 'f4-oral-approprie', 'p5-sans-ne', 'p5-question-orale'),
    sens: SENS_PAROLES_4E.oral,
    generate: oralDraft,
  }),
  notion4e({
    id: 'f4-discours-direct-indirect',
    title: 'Passer du discours direct au discours indirect',
    memo: [
      'Au **discours indirect**, les paroles dépendent d’un verbe : « Elle dit qu’elle part. »',
      'Les pronoms changent, et après un verbe au passé, les temps changent aussi.',
    ],
    faits: faitsParoles4e(
      'f4-alternance-programme',
      'f4-direct',
      'f4-indirect',
      'f4-transposition',
      'f4-concordance',
      'f4-imparfait',
      'f4-futur-passe',
      'f4-plus-que-parfait',
      'f4-lendemain',
      'f4-veille',
      'f4-interro-totale',
      'f4-interro-indirecte',
    ),
    sens: SENS_PAROLES_4E.transposition,
    generate: transpositionDraft,
  }),
  notion4e({
    id: 'f4-alternance-direct-indirect',
    title: 'Alterner discours direct et indirect',
    memo: [
      'Dans un récit, tu peux alterner le **discours direct** et le **discours indirect**.',
      'Le direct cite les paroles ; l’indirect les relie au verbe, sans guillemets.',
    ],
    faits: faitsParoles4e(
      'f4-alternance-programme',
      'f4-direct',
      'f4-indirect',
      'f4-interro-totale',
      'f4-interro-indirecte',
      'f4-flaubert',
    ),
    sens: SENS_PAROLES_4E.alternance,
    generate: alternanceDraft,
  }),
];
