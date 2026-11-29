import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import {
  A_ACCORDER,
  A_PLURALISER,
  ATTRIBUTIFS,
  ATTRIBUTS_COMPLEMENT,
  ATTRIBUTS_DIFFICILES,
  ATTRIBUTS_SIMPLES,
  AVEC_COI,
  AVEC_ETRE,
  AVOIR_APRES,
  AVOIR_AVANT,
  EMPLOIS_ATTRIBUTIFS,
  ETENDUS,
  GNS,
  NON_ATTRIBUTIFS,
  PARTICIPES,
  QCM_AVOIR,
  RECITS_ATTRIBUT,
  REPERE_REGLE,
  SENS_ACCORDS,
  SUJETS_DIFFICILES,
  SUJETS_ELOIGNES,
  SUJETS_MULTIPLES,
  faitAccords,
  faux,
  forme,
  juste,
  type Accord,
  type Participe,
  type Rang,
} from './accords-5e.donnees.ts';
import {
  aChoisir,
  aEcrire,
  aTrous,
  bullesLignes,
  ecritures,
  notion,
  qcm,
  saisie,
  segment,
  texte,
} from './grammaire-5e-outils.ts';
import { at, pickN } from './outils.ts';

/**
 * Chapitre « Les accords » (5e). Programme de français du cycle 4 (arrêté du 18 février 2026), cinquième : chaînes
 * d’accord du groupe nominal et de l’attribut, accord sujet-verbe complexe, participe passé, verbes attributifs.
 */
const LETTRES = ['A', 'B', 'C', 'D'];

// ───────────────────────── 1. Chaîne d'accord du groupe nominal ─────────────────────────

const WHY_ADJ = 'L’adjectif suit le genre et le nombre du nom qu’il précise.';
const WHY_NOM = 'Le déterminant et le nom doivent avoir le même nombre.';
const WHY_COMPLEMENT = 'Ici, l’adjectif a suivi le nom du complément, et non le nom noyau.';
const etapesGn = (noyau: string) => [
  `Cherche le nom noyau du groupe : « ${noyau} ».`,
  'Vérifie le genre et le nombre de chaque mot qui l’accompagne.',
];
/** Orthographe de 1990 : les écritures rectifiées sont justes elles aussi. */
const RECTIFIEES: Readonly<Record<string, string>> = { fraîches: 'fraiches', ruisselle: 'ruissèle' };
const rectifiees = (forme: string): string[] => {
  const autre = RECTIFIEES[forme];
  return autre ? [forme, autre] : [forme];
};
/** Le nom que précise l’adjectif termine le début de la phrase. */
const dernierMot = (t: string) => t.slice(t.lastIndexOf(' ') + 1);

function gnDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const g = rng.pick(GNS);
      return qcm(
        rng,
        `${g.det} ${g.nom} ${g.adj}`,
        [
          [`${g.det} ${g.nom} ${g.fauxAdj}`, WHY_ADJ],
          [`${g.det} ${g.fauxNom} ${g.adj}`, WHY_NOM],
        ],
        {
          prompt: 'Choisis le groupe nominal correctement accordé.',
          hint: 'Le nom commande les autres mots du groupe.',
          etapes: etapesGn(g.nom),
        },
      );
    }
    case 2: {
      const g = rng.pick(GNS);
      const phrase = (nom: string, adj: string) => `${g.det} ${nom} ${adj} ${g.complement}`;
      return qcm(
        rng,
        phrase(g.nom, g.adj),
        [
          [phrase(g.nom, g.adjComplement), WHY_COMPLEMENT],
          [phrase(g.nom, g.fauxAdj), WHY_ADJ],
          [phrase(g.fauxNom, g.adj), WHY_NOM],
        ],
        {
          prompt: 'Choisis le groupe nominal étendu correctement accordé.',
          hint: 'Le complément du nom ne commande pas l’adjectif.',
          etapes: etapesGn(g.nom),
        },
      );
    }
    case 3: {
      const x = rng.pick(A_ACCORDER);
      return saisie(
        ecritures(...rectifiees(x.forme)),
        x.fautes.map((f) => [f, WHY_ADJ] as const),
        {
          prompt: `Écris l’adjectif « ${x.base} » correctement accordé.`,
          figure: texte([`${x.avant} (${x.base}) ${x.apres}`], 'La phrase'),
          hint: 'Cherche le nom que précise l’adjectif, avec son genre et son nombre.',
          etapes: [
            `Repère le nom précisé par l’adjectif : « ${dernierMot(x.avant)} ».`,
            'Cherche son genre et son nombre, puis accorde l’adjectif.',
          ],
        },
      );
    }
    case 4: {
      const x = rng.pick(ETENDUS);
      const [debut, a, b, fin] = x.morceaux;
      const [t1, t2, t3] = x.trous;
      return aTrous(
        [
          segment(`${debut} (${t1[0]}) `, aEcrire('', t1[1]).blank, ''),
          segment(`${a} (${t2[0]}) `, aEcrire('', t2[1]).blank, ''),
          segment(`${b} (${t3[0]}) `, aEcrire('', t3[1]).blank, fin),
        ],
        {
          prompt: 'Complète : accorde chaque adjectif avec le nom noyau du groupe nominal.',
          figure: texte([x.trous.map(([donne]) => donne).join(', ')], 'Les adjectifs à accorder'),
          hint: 'Le nom du complément ne commande aucun de ces adjectifs.',
          etapes: [
            'Cherche le nom noyau, juste après le déterminant ou ses adjectifs.',
            'Donne à chaque adjectif le genre et le nombre de ce nom.',
          ],
        },
      );
    }
    default: {
      const [a, b] = pickN(rng, A_PLURALISER, 2);
      const groupes = [a, b].filter((x) => x !== undefined);
      return aTrous(
        groupes.flatMap((x, i) =>
          x.pluriel.map((mot, j) =>
            segment(j === 0 ? `(${at(LETTRES, i)}) ` : '', aEcrire('', mot).blank, j === 3 ? ` ${x.suite}` : ''),
          ),
        ),
        {
          prompt: 'Écris chaque groupe au pluriel dans la phrase : un mot par trou.',
          figure: texte(
            groupes.map((x, i) => `(${at(LETTRES, i)}) ${x.singulier}`),
            'Au singulier',
          ),
          hint: 'Passe le déterminant, le nom puis les adjectifs au pluriel.',
          etapes: [
            'Repère dans chaque groupe le déterminant, le nom et les adjectifs.',
            'Mets chaque mot au pluriel, sans changer le genre.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 2. Accord de l'attribut ─────────────────────────

const WHY_ATTRIBUT = 'L’attribut du sujet suit le genre et le nombre du sujet.';
const INDICE_ATTRIBUT = 'Trouve le sujet : c’est lui qui commande l’attribut.';

function attributDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const a = rng.pick(level === 1 ? ATTRIBUTS_SIMPLES : ATTRIBUTS_COMPLEMENT);
      const phrase = (f: string) => `${a.sujet} ${a.verbe} ${f}.`;
      return qcm(
        rng,
        phrase(a.forme),
        a.fautes.slice(0, level === 1 ? 2 : 3).map((f) => [phrase(f), WHY_ATTRIBUT] as const),
        {
          prompt:
            level === 1
              ? 'Choisis la phrase dont l’attribut est bien accordé.'
              : 'Choisis la phrase où l’attribut s’accorde avec le nom noyau.',
          hint: INDICE_ATTRIBUT,
          etapes: [
            `Repère le sujet et son nom noyau : « ${a.noyau} ».`,
            'Donne à l’adjectif placé après le verbe le genre et le nombre de ce nom.',
          ],
        },
      );
    }
    case 3: {
      // La forme donnée entre parenthèses n’est jamais déjà la réponse.
      const a = rng.pick([...ATTRIBUTS_SIMPLES, ...ATTRIBUTS_COMPLEMENT].filter((x) => x.forme !== x.base));
      return saisie(
        ecritures(a.forme),
        a.fautes.map((f) => [f, WHY_ATTRIBUT] as const),
        {
          prompt: `Écris l’attribut « ${a.base} » correctement accordé.`,
          figure: texte([`${a.sujet} ${a.verbe} (${a.base}).`], 'La phrase'),
          hint: INDICE_ATTRIBUT,
          etapes: [
            'Pose la question « qui est-ce qui ? » avant le verbe.',
            `Donne à l’adjectif le genre et le nombre du nom « ${a.noyau} ».`,
          ],
        },
      );
    }
    case 4: {
      const a = rng.pick(ATTRIBUTS_DIFFICILES);
      return saisie(
        ecritures(a.forme),
        a.fautes.map((f) => [f, WHY_ATTRIBUT] as const),
        {
          prompt: `Cherche tout le sujet, puis écris l’attribut « ${a.base} » bien accordé.`,
          figure: texte([`${a.avant} (${a.base}) ${a.apres}`], 'La phrase'),
          hint: 'Le sujet peut être loin, placé après le verbe ou formé de deux noms.',
          etapes: ['Cherche tout le sujet, même loin de l’adjectif.', `Vérifie son genre et son nombre : ${a.repere}.`],
        },
      );
    }
    default: {
      const r = rng.pick(RECITS_ATTRIBUT);
      return aTrous(
        r.lignes.map((a) => segment(`${a.avant} (${a.base}) `, aEcrire('', a.forme).blank, a.apres)),
        {
          prompt: `Complète le texte « ${r.titre} » : accorde chaque attribut.`,
          hint: 'Traite une phrase à la fois : le sujet d’abord, l’accord ensuite.',
          etapes: [
            'Repère tout le sujet de chaque phrase, même éloigné ou placé après le verbe.',
            'Observe son genre et son nombre, puis écris l’adjectif.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 3. Sujet éloigné ou plusieurs noms ─────────────────────────

const phraseTrouee = (x: Accord) => `${x.avant} … ${x.apres}`;
const WHY_SUJET = 'Le verbe s’accorde avec le sujet entier, pas avec le mot le plus proche.';
const INDICE_SUJET = 'Cherche qui fait l’action : le mot placé juste avant le verbe peut tromper.';
const etapesSujet = (x: Accord) => [
  'Cherche le sujet du verbe.',
  `Observe ${x.repere}.`,
  `Mets le verbe au ${x.nombre === 'sg' ? 'singulier' : 'pluriel'}, comme son sujet.`,
];
const secondePersonne = (x: Accord) =>
  x.formes[0].endsWith('e') ? `${x.formes[0]}s` : x.formes[1].replace(/ent$/, 'ez');

const saisieVerbe = (x: Accord): QuestionDraft =>
  saisie(
    ecritures(...rectifiees(juste(x))),
    [
      [faux(x), WHY_SUJET],
      [x.infinitif, 'Ici, le verbe doit être conjugué avec son sujet.'],
    ],
    {
      prompt: `Écris le verbe « ${x.infinitif} » à l’${x.temps === 'présent' ? 'indicatif présent' : 'imparfait'}.`,
      figure: texte([phraseTrouee(x)], 'La phrase'),
      hint: INDICE_SUJET,
      etapes: etapesSujet(x),
    },
  );

function sujetDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const x = rng.pick(level === 1 ? SUJETS_ELOIGNES : SUJETS_MULTIPLES);
      const autres: (readonly [string, string])[] = [
        [faux(x), WHY_SUJET],
        [secondePersonne(x), 'Cette forme va avec « tu » ou « vous », pas avec ce sujet.'],
        [x.infinitif, 'L’infinitif ne s’accorde pas : il faut un verbe conjugué.'],
      ];
      return qcm(rng, juste(x), autres.slice(0, level === 1 ? 2 : 3), {
        prompt:
          level === 1
            ? `Choisis la forme du verbe « ${x.infinitif} » qui complète la phrase.`
            : `Choisis la forme de « ${x.infinitif} » qui s’accorde avec tout le sujet.`,
        figure: texte([phraseTrouee(x)], 'La phrase'),
        hint: INDICE_SUJET,
        etapes: etapesSujet(x),
      });
    }
    case 3:
      return saisieVerbe(rng.pick(SUJETS_ELOIGNES));
    case 4:
      return saisieVerbe(rng.pick(SUJETS_DIFFICILES));
    default: {
      const trois = rng.shuffle([rng.pick(SUJETS_ELOIGNES), rng.pick(SUJETS_MULTIPLES), rng.pick(SUJETS_DIFFICILES)]);
      return aTrous(
        trois.map((x, i) =>
          segment(
            `(${at(LETTRES, i)}) ${x.avant} (${x.infinitif}, ${x.temps}) `,
            aEcrire('', ...rectifiees(juste(x))).blank,
            ` ${x.apres}`,
          ),
        ),
        {
          prompt: 'Complète le texte : conjugue chaque verbe au temps indiqué.',
          figure: texte(
            trois.map((x, i) => `(${at(LETTRES, i)}) ${x.infinitif}, ${x.temps}`),
            'Les verbes',
          ),
          hint: 'Pour chaque verbe, cherche le sujet avant de choisir la terminaison.',
          etapes: [
            'Repère le sujet de chaque verbe, même éloigné ou inversé.',
            'Compte les noms qui le composent, puis choisis la terminaison.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 4. Participe passé ─────────────────────────

const RANGS: readonly Rang[] = [0, 1, 2, 3];
const autresFormes = (x: Participe): string[] => [
  ...new Set(RANGS.map((r) => PARTICIPES[x.infinitif][r] as string).filter((f) => f !== forme(x))),
];
const entiere = (x: Participe, f: string) => `${x.avant} ${f} ${x.apres}`;
const AIDE_PP = 'Repère l’auxiliaire, puis cherche le sujet ou le complément placé avant.';
const etapesPp = (x: Participe) => [
  'Repère l’auxiliaire : « être » ou « avoir ».',
  `Observe la règle. ${REPERE_REGLE[x.regle]}`,
];

const saisiePp = (x: Participe, prompt: string): QuestionDraft =>
  saisie(
    ecritures(forme(x)),
    autresFormes(x).map((f) => [f, REPERE_REGLE[x.regle]] as const),
    {
      prompt,
      figure: texte([`${x.avant} … ${x.apres}`], 'La phrase'),
      hint: AIDE_PP,
      etapes: etapesPp(x),
    },
  );

function participeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const x = rng.pick(AVEC_ETRE);
      return qcm(
        rng,
        forme(x),
        pickN(rng, autresFormes(x), 2).map((f) => [f, REPERE_REGLE.etre] as const),
        {
          prompt: `Choisis le participe passé du verbe « ${x.infinitif} » qui complète la phrase.`,
          figure: texte([`${x.avant} … ${x.apres}`], 'La phrase'),
          hint: 'Avec cet auxiliaire, regarde le sujet.',
          etapes: etapesPp(x),
        },
      );
    }
    case 2: {
      const q = rng.pick(QCM_AVOIR);
      const x = q.juste;
      return qcm(
        rng,
        entiere(x, forme(x)),
        q.faux.map((r) => [entiere(x, PARTICIPES[x.infinitif][r]), REPERE_REGLE[x.regle]] as const),
        {
          prompt: 'Choisis la phrase dont le participe passé est bien accordé.',
          hint: 'Demande-toi où se trouve le complément d’objet direct.',
          etapes: ['Cherche le complément d’objet direct du verbe.', `Regarde sa place. ${REPERE_REGLE[x.regle]}`],
        },
      );
    }
    case 3: {
      const x = rng.pick([...AVEC_ETRE, ...AVOIR_APRES]);
      return saisiePp(x, `Écris le participe passé du verbe « ${x.infinitif} » correctement accordé.`);
    }
    case 4: {
      const x = rng.pick([...AVOIR_AVANT, ...AVEC_COI]);
      return saisiePp(x, `Cherche le complément placé avant, puis écris le participe passé de « ${x.infinitif} ».`);
    }
    default: {
      const quatre = rng.shuffle([AVEC_ETRE, AVOIR_APRES, AVOIR_AVANT, AVEC_COI].map((g) => rng.pick(g)));
      return aTrous(
        quatre.map((x, i) =>
          segment(`(${at(LETTRES, i)}) ${x.avant} (${x.infinitif}) `, aEcrire('', forme(x)).blank, ` ${x.apres}`),
        ),
        {
          prompt: 'Complète le texte : écris et accorde chaque participe passé.',
          figure: texte(
            quatre.map((x, i) => `(${at(LETTRES, i)}) ${x.infinitif}`),
            'Les verbes',
          ),
          hint: 'Distingue l’auxiliaire, puis le complément direct ou indirect.',
          etapes: [
            'Repère l’auxiliaire de chaque phrase : avec « être », regarde le sujet.',
            'Avec « avoir », cherche un COD placé avant ; un COI ne change rien.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 5. Verbes attributifs ─────────────────────────

const AIDE_ATTRIBUTIF = 'Un verbe attributif relie le sujet à un mot qui le décrit.';
const EMPLOI = ['attributif', 'non attributif'] as const;

function attributifDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const bon = rng.pick(ATTRIBUTIFS);
      // Au niveau 1, seulement des actions ; au niveau 2, aussi des auxiliaires et des lieux.
      const pool =
        level === 1
          ? NON_ATTRIBUTIFS.filter(([, why]) => why.includes('objet') || why.includes('action'))
          : NON_ATTRIBUTIFS;
      return qcm(rng, bon.phrase, pickN(rng, pool, level === 1 ? 2 : 3), {
        prompt:
          level === 1
            ? 'Choisis la phrase qui contient un verbe attributif.'
            : 'Choisis la seule phrase dont le verbe relie le sujet à un attribut.',
        hint: AIDE_ATTRIBUTIF,
        etapes: [
          'Repère le verbe de chaque phrase.',
          'Cherche celui qui dit comment est le sujet ou ce qu’il est.',
          `Vérifie : « ${bon.attribut} » décrit le sujet.`,
        ],
      });
    }
    case 3: {
      const x = rng.pick(ATTRIBUTIFS);
      const sujet = x.phrase.slice(0, x.phrase.indexOf(at(x.verbes, 0))).trim();
      return saisie(
        ecritures(...x.verbes),
        [
          [x.attribut, 'Ce mot est l’attribut : cherche le verbe qui le relie au sujet.'],
          [sujet, 'Ce groupe est le sujet : cherche le verbe.'],
        ],
        {
          prompt: 'Écris le verbe attributif de la phrase.',
          figure: texte([x.phrase], 'La phrase'),
          hint: AIDE_ATTRIBUTIF,
          etapes: ['Repère le sujet de la phrase.', 'Cherche le mot conjugué qui le relie à sa description.'],
        },
      );
    }
    case 4: {
      // Quatre phrases : deux emplois attributifs, deux autres.
      const quatre = rng.shuffle([
        ...pickN(
          rng,
          EMPLOIS_ATTRIBUTIFS.filter((e) => e.attributif),
          2,
        ),
        ...pickN(
          rng,
          EMPLOIS_ATTRIBUTIFS.filter((e) => !e.attributif),
          2,
        ),
      ]);
      return aTrous(
        quatre.map((e, i) =>
          segment(
            `(${at(LETTRES, i)}) verbe « ${e.verbe} » : `,
            aChoisir('', EMPLOI, at(EMPLOI, e.attributif ? 0 : 1)).blank,
            '.',
          ),
        ),
        {
          prompt: 'Lis les phrases. Choisis pour chaque verbe indiqué : attributif ou non.',
          figure: texte(
            quatre.map((e, i) => `(${at(LETTRES, i)}) ${e.phrase}`),
            'Les phrases',
          ),
          hint: 'Un même verbe peut être attributif dans une phrase et pas dans une autre.',
          etapes: bullesLignes(
            quatre.map((e) => e.repere),
            2,
          ),
        },
      );
    }
    default: {
      const combien = rng.pick([1, 2, 3]);
      const quatre = rng.shuffle([
        ...pickN(
          rng,
          EMPLOIS_ATTRIBUTIFS.filter((e) => e.attributif),
          combien,
        ),
        ...pickN(
          rng,
          EMPLOIS_ATTRIBUTIFS.filter((e) => !e.attributif),
          4 - combien,
        ),
      ]);
      // Les attributs à écrire viennent d’autres phrases, avec d’autres verbes : rien n’est dit des verbes à juger.
      const annoncees = pickN(
        rng,
        ATTRIBUTIFS.filter((x) => !quatre.some((e) => e.verbe === x.verbes[0])),
        2,
      );
      const suite = ['E', 'F'];
      return aTrous(
        [
          ...quatre.map((e, i) =>
            segment(
              `(${at(LETTRES, i)}) verbe « ${e.verbe} » : `,
              aChoisir('', EMPLOI, at(EMPLOI, e.attributif ? 0 : 1)).blank,
              '.',
            ),
          ),
          ...annoncees.map((x, i) =>
            segment(`Attribut de la phrase (${at(suite, i)}) : `, aEcrire('', x.attribut).blank, '.'),
          ),
        ],
        {
          prompt: 'Juge les verbes des phrases A à D. Les phrases E et F ont un attribut du sujet : écris-le.',
          figure: texte(
            [
              ...quatre.map((e, i) => `(${at(LETTRES, i)}) ${e.phrase}`),
              ...annoncees.map((x, i) => `(${at(suite, i)}) ${x.phrase}`),
            ],
            'Le texte',
          ),
          hint: 'Cherche d’abord les verbes qui relient le sujet à une description.',
          etapes: [
            'Observe ce qui suit chaque verbe indiqué.',
            'Dans les deux dernières phrases, relève le mot qui décrit le sujet.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── Notions ─────────────────────────

const f = faitAccords;

export const F5_ACCORDS: readonly Skill[] = [
  notion({
    id: 'f5-chaine-accord-gn',
    title: 'La chaîne d’accord du groupe nominal',
    memo: [
      'Dans le groupe nominal, le **nom noyau** donne son genre et son nombre.',
      'La **chaîne d’accord** relie le déterminant, le nom et les adjectifs.',
      'Un complément du nom ne change rien : « les tables rondes de la cantine ».',
    ],
    faits: [f('k5-gn'), f('k5-noyau'), f('k5-determinant'), f('k5-adjectif')],
    sens: [SENS_ACCORDS.gn],
    generate: gnDraft,
  }),
  notion({
    id: 'f5-accord-attribut',
    title: 'L’accord de l’attribut du sujet',
    memo: [
      'L’**attribut du sujet** dit comment est le sujet ou ce qu’il est.',
      'Un adjectif attribut s’accorde avec le sujet : « les arbres semblent fragiles ».',
      'Deux noms féminins demandent un féminin pluriel : « la porte et la fenêtre sont closes ».',
    ],
    faits: [f('k5-attribut'), f('k5-attribut-def'), f('k5-etre'), f('k5-adjectif'), f('k5-pp-etre')],
    sens: [SENS_ACCORDS.attribut],
    generate: attributDraft,
  }),
  notion({
    id: 'f5-accord-sujet-eloigne',
    title: 'Sujet éloigné ou à plusieurs noms',
    memo: [
      'Le **groupe sujet** commande l’accord du verbe, même éloigné ou placé après lui.',
      'Cherche le nom noyau : « le bruit des vagues berce les campeurs ».',
      'Deux noms liés par « et » demandent le pluriel : « le coq et la poule picorent ».',
    ],
    faits: [f('k5-sujet'), f('k5-gs'), f('k5-gs-pronom'), f('k5-plusieurs')],
    sens: [SENS_ACCORDS.sujet],
    generate: sujetDraft,
  }),
  notion({
    id: 'f5-participe-passe',
    title: 'Le participe passé avec être et avoir',
    memo: [
      'Avec « être », le **participe passé** s’accorde avec le sujet.',
      'Avec « avoir », il s’accorde avec le **COD** placé avant : « ces crêpes, je les ai mangées ».',
      'Il ne change pas pour un COD placé après ni pour un **COI** comme « leur ».',
    ],
    faits: [
      f('k5-participe'),
      f('k5-pp-etre'),
      f('k5-pp-avoir'),
      f('k5-pp-apres'),
      f('k5-pp-coi'),
      f('k5-cod'),
      f('k5-coi'),
    ],
    sens: [SENS_ACCORDS.participe],
    generate: participeDraft,
  }),
  notion({
    id: 'f5-verbes-attributifs',
    title: 'Les verbes attributifs',
    memo: [
      'Un **verbe attributif** relie le sujet à son attribut : être, devenir, rester, sembler, paraître.',
      'Certains ne le sont que parfois : « il tombe amoureux » mais « il tombe dans l’escalier ».',
      'Employé comme auxiliaire, « être » n’est pas attributif : « elle est venue ».',
    ],
    faits: [
      f('k5-attributifs'),
      f('k5-etre'),
      f('k5-nuances'),
      f('k5-modales'),
      f('k5-emplois-etre'),
      f('k5-devenir'),
      f('k5-demeurer'),
      f('k5-rester'),
      f('k5-tomber'),
      f('k5-paraitre'),
    ],
    sens: [SENS_ACCORDS.attributifs],
    generate: attributifDraft,
  }),
];
