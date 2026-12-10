import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import type { TexteLong } from './lecture.donnees.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import {
  DEFINITIONS,
  DERIVES,
  DEUX_DOCUMENTS,
  DEVINETTES,
  DOSSIERS,
  ELEMENTS,
  ENIGMES,
  ENIGMES_PIEGES,
  EXTRAITS,
  GENRES,
  INFOS_A_PRELEVER,
  LONGS_DOCUMENTS,
  LONGS_INFERENCE,
  LONGS_PERSONNAGES,
  LONGS_RECITS,
  MOTIVATIONS,
  MOTS_RARES,
  NARRATEURS_CACHES,
  PAIRES,
  POLYSEMIE,
  QUI_RACONTE,
  QUI_SE_CACHE,
  RECITS_A_CONSTRUIRE,
  RECITS_DANS_LE_DESORDRE,
  RECITS_MOTS,
  REPRISES,
  SENS_LECTURE_CM2,
  SUJETS,
  TEXTES_TROMPEURS,
  faitLectureCm2,
  sourcesLectureCm2,
  type Derive,
  type Extrait,
  type Genre,
  type Mot,
  type Choix,
  type Saisie,
  type SuiteGuidee,
} from './lecture-cm2.donnees.ts';
import { associer, avecSansArticle, ecrire, qcm, ranger, saisir, tolerer, trous } from './lecture-outils.ts';
import { at, document, pickN, textTraps } from './outils.ts';

/**
 * Chapitre « Lire et comprendre » (CM2). Programme de français du cycle 3 (BO du 17 avril 2025), lecture : textes et
 * documents, informations explicites et implicites, mots inconnus, personnages.
 */
const PARTIES: Readonly<Record<string, string>> = {
  'l2-prog-motivations': 'culture littéraire, cours moyen',
  'l2-prog-reprises': 'principes de la lecture au cycle 3',
};
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), ${PARTIES[id] ?? 'CM2'} — « ${faitLectureCm2(id).citation} »`;

const sansPoint = (t: string) => t.replace(/\.$/, '');
/** Une fois sur `n`. */
const unSur = (rng: Rng, n: number) => rng.int(1, n) === 1;

// ───────────────────────── Formes communes ─────────────────────────

/** Les trois bulles d'une réponse : où regarder, quoi relier, puis la réponse en gras. */
const bulles = (q: QuestionDraft, ...steps: Rich[]): QuestionDraft => ({ ...q, steps });
const enGras = (verbe: string, reponses: readonly string[]): Rich => `${verbe} : **${reponses.join(' ; ')}**.`;

const ordonner = (rng: Rng, s: SuiteGuidee, prompt: string): QuestionDraft =>
  ranger(rng, s.ordre, {
    prompt: `${prompt} (${s.titre})`,
    ...(s.lignes.length > 0 ? { figure: document(s.titre, s.lignes) } : {}),
    hint: 'Cherche d’abord le tout premier fait. Les mots de temps t’aident.',
    steps: [...s.aide, enGras('Range', s.resume)],
  });

/** Texte long : une bulle pour les trous 1 et 2, une pour les trous 3 et 4, puis les réponses. */
function texteLong(rng: Rng, t: TexteLong, q: { readonly prompt: string; readonly hint: string }): QuestionDraft {
  const preuves = t.trous.map((x) => x.preuve);
  return bulles(
    trous(rng, t, t.trous, { ...q, etapes: [] }),
    preuves.slice(0, 2).join(' '),
    preuves.slice(2).join(' '),
    enGras(
      'Choisis dans l’ordre',
      t.trous.map((x) => x.bon),
    ),
  );
}

// ───────────────────────── 1. Texte narratif ─────────────────────────

const ACTIONS: Readonly<Record<Genre, string>> = {
  recit: 'Il raconte une histoire.',
  documentaire: 'Il informe sur un sujet réel.',
  theatre: 'Il fait parler des personnages sur scène.',
  poeme: 'Il joue avec des vers.',
};
const GENRES_TOUS: readonly Genre[] = ['recit', 'poeme', 'theatre', 'documentaire'];

const LIRE_GENRE = 'Lis le texte. Cherche des événements, des informations ou des répliques.';

function queFait(rng: Rng, x: Extrait): QuestionDraft {
  const autres = (['recit', 'documentaire', 'theatre'] as const).filter((g) => g !== x.genre);
  const { answer, traps } = choice(
    rng,
    ACTIONS[x.genre],
    autres.map((g) => ({
      label: ACTIONS[g],
      why: `Pas encore. Ce serait juste pour un texte où ${GENRES[g].critere}.`,
    })),
  );
  return {
    prompt: 'Lis ce texte. Que fait-il ?',
    figure: document('Le texte', x.lignes),
    answer,
    traps,
    hint: 'Demande-toi : y a-t-il une aventure, des informations ou des répliques ?',
    steps: [LIRE_GENRE, x.indice, `Choisis : **${sansPoint(ACTIONS[x.genre])}**.`],
    targetSeconds: 45,
  };
}

function quelGenre(rng: Rng, x: Extrait): QuestionDraft {
  const { answer, traps } = choice(
    rng,
    GENRES[x.genre].nom,
    GENRES_TOUS.filter((g) => g !== x.genre).map((g) => ({
      label: GENRES[g].nom,
      why: `Pas encore. Voici comment on reconnaît ${GENRES[g].nom} : ${GENRES[g].critere}.`,
    })),
  );
  return {
    prompt: 'Observe bien la forme du texte. De quel genre est-il ?',
    figure: document('Le texte', x.lignes),
    answer,
    traps,
    hint: 'Regarde la mise en page : vers, noms avant les paroles, ou phrases à la suite ?',
    steps: [
      'Observe la mise en page, puis ce que dit le texte.',
      x.indice,
      `Retiens : ${GENRES[x.genre].critere}. Choisis **${GENRES[x.genre].nom}**.`,
    ],
    targetSeconds: 45,
  };
}

function associerGenres(rng: Rng): QuestionDraft {
  const choisis = pickN(rng, GENRES_TOUS, 3).map((g) => rng.pick(EXTRAITS.filter((x) => x.genre === g)));
  return bulles(
    associer(
      rng,
      `Associe chaque extrait à son genre. Débuts : ${choisis.map((x) => `« ${x.lignes[0]} »`).join(' ')}`,
      choisis.map((x) => [x.lignes.join(' / '), GENRES[x.genre].nom]),
      'Cherche les vers, les répliques ou les événements.',
      [],
    ),
    'Observe la forme : lignes en vers, ou noms avant les paroles ?',
    'Cherche ensuite des événements vécus, ou des informations sur le réel.',
    enGras(
      'Associe',
      choisis.map((x) => `${x.cle} → ${GENRES[x.genre].nom}`),
    ),
  );
}

const SAISIE_GENRE: Readonly<Record<'recit' | 'documentaire', readonly string[]>> = {
  recit: [
    'récit',
    'un récit',
    'le récit',
    'recit',
    'un recit',
    'le recit',
    'texte narratif',
    'un texte narratif',
    'narratif',
  ],
  documentaire: ['documentaire', 'un documentaire', 'le documentaire', 'texte documentaire', 'un texte documentaire'],
};

function genreTrompeur(rng: Rng): QuestionDraft {
  const t = rng.pick(TEXTES_TROMPEURS);
  const autre = t.genre === 'recit' ? 'documentaire' : 'recit';
  return ecrire(
    tolerer(SAISIE_GENRE[t.genre]),
    avecSansArticle([
      [GENRES[autre].nom, `Pas encore : relis la fin. Un seul événement vécu, ou des faits toujours vrais ?`],
      ['un poème', 'Le texte n’est pas écrit en vers.'],
      ['une pièce de théâtre', 'Aucun nom de personnage ne précède des paroles.'],
    ]),
    {
      prompt: 'Attention, ce texte peut tromper ! Écris son genre : récit ou documentaire.',
      figure: document(t.titre, t.lignes),
      hint: 'Un événement unique arrive-t-il à quelqu’un ?',
      steps: [
        'Lis jusqu’à la fin. Cherche un événement précis, arrivé à quelqu’un.',
        t.preuve,
        `Écris **${GENRES[t.genre].nom}**.`,
      ],
    },
  );
}

function narratifDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return queFait(rng, rng.pick(EXTRAITS.filter((x) => x.genre !== 'poeme')));
    case 2:
      return unSur(rng, 3) ? associerGenres(rng) : quelGenre(rng, rng.pick(EXTRAITS));
    case 3:
      return ordonner(rng, rng.pick(RECITS_A_CONSTRUIRE), 'Construis un récit : remets les phrases dans l’ordre.');
    case 4:
      return unSur(rng, 2)
        ? genreTrompeur(rng)
        : ordonner(
            rng,
            rng.pick(RECITS_DANS_LE_DESORDRE),
            'Le récit ne suit pas l’ordre ! Range les faits du premier au dernier.',
          );
    default:
      return texteLong(rng, rng.pick(LONGS_RECITS), {
        prompt: 'Lis ce long récit. Complète chaque phrase.',
        hint: 'Relis le texte : qui agit, que se passe-t-il, comment ça finit ?',
      });
  }
}

// ───────────────────────── 2. Texte documentaire ─────────────────────────

const LIRE_DOCS = 'Lis les deux documents. Cherche ce qui les relie.';

function associerSousTitres(rng: Rng): QuestionDraft {
  const d = rng.pick(DOSSIERS);
  return bulles(
    associer(
      rng,
      `Dossier « ${d.sujet} ». Associe chaque phrase à son sous-titre.`,
      d.paragraphes.map((p) => [p.phrase, p.titre]),
      'Quelle question ou quel thème la phrase traite-t-elle ?',
      [],
    ),
    'Lis chaque sous-titre : il annonce un thème.',
    'Cherche à quel thème répond chaque phrase. Commence par la plus sûre.',
    enGras(
      'Associe',
      d.paragraphes.map((p) => `${p.cle} → ${p.titre.replace(' ?', '')}`),
    ),
  );
}

/** Saisie avec une explication en trois bulles : méthode, indice du texte, réponse. */
const enquete = (s: Saisie, consigne: string, methode: Rich, hint: string): QuestionDraft =>
  bulles(saisir(s, consigne, [], hint), methode, s.preuve, `Écris **${at(s.accepted, 0)}**.`);

/** QCM avec une explication en trois bulles. */
const choisir = (rng: Rng, c: Choix, methode: Rich, consigne: string, hint: string): QuestionDraft =>
  bulles(
    qcm(rng, c, 2, { consigne, definition: methode, hint }),
    methode,
    c.preuve,
    `Choisis **${sansPoint(c.bon)}**.`,
  );

function documentaireDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return choisir(
        rng,
        rng.pick(SUJETS),
        'Lis les deux phrases. Cherche ce qui revient.',
        'Lis le document.',
        'Quel mot ou quel animal revient dans les phrases ?',
      );
    case 2:
      return associerSousTitres(rng);
    case 3:
      return enquete(
        rng.pick(INFOS_A_PRELEVER),
        'Cherche l’information dans le document.',
        'Lis la question. Repère ses mots importants.',
        'Repère le mot de la question dans une ligne.',
      );
    case 4: {
      if (unSur(rng, 3)) {
        return bulles(
          associer(
            rng,
            'Associe chaque élément d’un document à son rôle.',
            ELEMENTS.map(([e, r]) => [e, r]),
            'Imagine un document sur les volcans : à quoi sert chaque partie ?',
            [],
          ),
          'Imagine une page sur les volcans, avec toutes ses parties.',
          'Demande-toi à quoi sert chaque partie. Commence par la plus sûre.',
          enGras(
            'Associe',
            ELEMENTS.map(([, , court]) => court),
          ),
        );
      }
      return enquete(
        rng.pick(DEUX_DOCUMENTS),
        'Rapproche les deux documents.',
        LIRE_DOCS,
        'Quelle information relie les deux documents ?',
      );
    }
    default:
      return texteLong(rng, rng.pick(LONGS_DOCUMENTS), {
        prompt: 'Lis ce document composite en entier. Complète chaque phrase.',
        hint: 'Chaque réponse se trouve dans une ligne du document, ou se déduit de plusieurs.',
      });
  }
}

// ───────────────────────── 3. Inférences ─────────────────────────

const LIRE_INDICES = 'Lis les indices un par un.';

function apparierPhrases(rng: Rng, n: 3 | 5, prompt: string): QuestionDraft {
  const paires = pickN(rng, PAIRES, n);
  return bulles(
    {
      ...associer(
        rng,
        prompt,
        paires.map(([p, d]) => [p, d]),
        'Pour chaque phrase, demande-toi : qu’est-ce que cela montre ?',
        [],
      ),
      figure: document(
        'Les phrases',
        paires.map(([p]) => p),
      ),
    },
    'Lis chaque phrase. Repère le détail qui parle.',
    'Demande-toi ce que ce détail montre. Commence par le plus sûr.',
    enGras(
      'Associe',
      paires.map(([, , court]) => court),
    ),
  );
}

function inferenceDraft(rng: Rng, level: Level): QuestionDraft {
  const hint = 'Relie les indices à ce que tu connais.';
  const devinette = 'Lis les deux phrases. Relève les indices.';
  switch (level) {
    case 1:
      return choisir(rng, rng.pick(DEVINETTES), devinette, 'Lis comme un détective.', hint);
    case 2: {
      if (unSur(rng, 2)) return apparierPhrases(rng, 3, 'Associe chaque phrase à ce qu’elle laisse comprendre.');
      const c = rng.pick(DEVINETTES);
      return bulles(
        qcm(rng, c, 3, { consigne: 'Lis entre les lignes.', definition: devinette, hint }),
        devinette,
        c.preuve,
        `Choisis **${sansPoint(c.bon)}**.`,
      );
    }
    case 3:
      return enquete(rng.pick(ENIGMES), 'À toi de deviner et d’écrire.', LIRE_INDICES, hint);
    case 4:
      return unSur(rng, 2)
        ? apparierPhrases(rng, 5, 'Associe chaque phrase à sa déduction.')
        : enquete(
            rng.pick(ENIGMES_PIEGES),
            'Gare à la fausse piste !',
            'Compare tous les indices : un détail peut tromper.',
            'Un détail trompe : compare tous les indices.',
          );
    default:
      return texteLong(rng, rng.pick(LONGS_INFERENCE), {
        prompt: 'Lis cette histoire en entier. Complète avec ce que tu déduis.',
        hint: 'Plusieurs lignes se complètent : relie-les.',
      });
  }
}

// ───────────────────────── 4. Sens d'un mot ─────────────────────────

const MOTS_FACILES = MOTS_RARES.filter((m) =>
  ['pénombre', 'vacarme', 'embarcation', 'murmure', 'dérobé'].includes(m.mot),
);

/** Autres écritures justes d'un mot du texte : avec article, ou à l'infinitif. */
const VARIANTES: Readonly<Record<string, readonly string[]>> = {
  pénombre: ['la pénombre', 'une pénombre'],
  récif: ['un récif', 'le récif'],
  embarcation: ['une embarcation', 'l’embarcation', 'petite embarcation', 'une petite embarcation'],
  vacarme: ['un vacarme', 'le vacarme', 'quel vacarme'],
  chancelle: ['chanceler'],
  arpente: ['arpenter'],
  hisse: ['hisser'],
  épie: ['épier'],
  murmure: ['murmurer'],
  scrute: ['scruter'],
  dérobé: ['a dérobé', 'dérober'],
};

function sensChoix(rng: Rng, m: Mot, n: 2 | 3, prompt: string): QuestionDraft {
  const { answer, traps } = choice(
    rng,
    m.sens,
    m.faux.slice(0, n).map(([label, why]) => ({ label, why })),
  );
  return {
    prompt: `${prompt} Dans ce texte, que veut dire « ${m.mot} » ?`,
    figure: document('Dans le texte', m.lignes),
    answer,
    traps,
    hint: 'Essaie chaque proposition à la place du mot. Laquelle va avec les mots autour ?',
    steps: [
      n === 3 ? 'Souviens-toi : ce mot a plusieurs sens.' : 'Lis les mots autour du mot : c’est le **contexte**.',
      `Repère ${m.indice}.`,
      `Choisis **${m.sens}**.`,
    ],
    targetSeconds: 45,
  };
}

function apparierSens(rng: Rng): QuestionDraft {
  const trois = pickN(rng, POLYSEMIE, 3);
  const phrase = (m: Mot) => `« ${m.mot} » : ${m.lignes.join(' ')}`;
  return bulles(
    associer(
      rng,
      `Associe chaque phrase au sens du mot cité. Phrases : ${trois.map((m) => m.lignes[0]).join(' ')}`,
      trois.map((m) => [phrase(m), m.sens]),
      'Lis la phrase entière avant de choisir.',
      [],
    ),
    'Lis chaque phrase en entier.',
    'Cherche les mots autour : ils choisissent le bon sens.',
    enGras(
      'Associe',
      trois.map((m) => `${m.cle} → ${m.court}`),
    ),
  );
}

/** Mots du texte qui ne sont pas la réponse : les plus longs (pièges de recopie). */
const autresMots = (m: Mot): string[] =>
  [...new Set(m.lignes.join(' ').match(/[\p{L}]{6,}/gu) ?? [])]
    .filter((w) => w.toLowerCase() !== m.mot.toLowerCase())
    .sort((a, b) => b.length - a.length)
    .slice(0, 3);

function retrouver(m: Mot): QuestionDraft {
  const accepted = tolerer([m.mot, ...(VARIANTES[m.mot] ?? [])]);
  return {
    prompt: `Écris le mot du texte qui veut dire : « ${m.sens} ».`,
    figure: document('Dans le texte', m.lignes),
    answer: { kind: 'text', accepted },
    traps: textTraps(
      accepted,
      autresMots(m).map((w) => [w, `« ${w} » est dans le texte, mais il ne veut pas dire « ${m.sens} ».`] as const),
    ),
    hint: 'Essaie chaque mot du texte à la place du sens demandé.',
    steps: ['Cherche le mot qui irait bien avec ce sens.', `Repère ${m.indice}.`, `Écris **${m.mot}**.`],
    targetSeconds: 60,
  };
}

function fabriquer(d: Derive): QuestionDraft {
  const [premiere = '', trou = ''] = d.lignes;
  // « illisible », « immangeable » : la lettre doublée est souvent oubliée.
  const simple = d.mot.startsWith('in') ? [] : [d.mot.charAt(0) + d.mot.slice(2)];
  return ecrire(
    tolerer([d.mot]),
    [
      [d.base, `« ${d.base} » dit le contraire : il manque le préfixe qui veut dire « ne… pas ».`],
      [`in${d.base}`, 'Devant certaines lettres, le préfixe « in- » change d’écriture.'],
      ...simple.map((x) => [x, 'Il manque une lettre : garde la lettre doublée.'] as const),
      [`dé${d.base}`, 'Le préfixe « dé- » ne s’emploie pas ici. Cherche celui qui dit « ne… pas ».'],
    ],
    {
      prompt: `Fabrique un mot à partir de « ${d.base} » : il veut dire « ${d.sens} ». Complète le texte et écris-le.`,
      figure: document('Le mot à fabriquer', [premiere, trou.replace(d.mot, '…')]),
      hint: 'Ajoute devant le mot un préfixe qui veut dire « ne… pas ».',
      steps: [
        `Pars du mot « ${d.base} ».`,
        'Ajoute devant un **préfixe** qui veut dire « ne… pas » : « in- », « il- » ou « im- ».',
        `Écris **${d.mot}** : ${d.ecriture}.`,
      ],
    },
  );
}

function sensDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return sensChoix(rng, rng.pick(MOTS_FACILES), 2, 'Lis le texte.');
    case 2:
      return unSur(rng, 2) ? apparierSens(rng) : sensChoix(rng, rng.pick(POLYSEMIE), 3, 'Un mot, plusieurs sens !');
    case 3:
      return retrouver(rng.pick(MOTS_RARES));
    case 4: {
      if (unSur(rng, 2)) return fabriquer(rng.pick(DERIVES));
      const mots = pickN(rng, MOTS_RARES, 5);
      return bulles(
        {
          ...associer(
            rng,
            `Associe chaque mot à son sens : ${mots.map((m) => m.mot).join(', ')}.`,
            mots.map((m) => [m.mot, m.sens]),
            'Lis la ligne de chaque mot. Commence par le plus sûr.',
            [],
          ),
          figure: document(
            'Phrases',
            mots.map((m) => m.lignes.join(' ')),
          ),
        },
        'Lis la phrase de chaque mot.',
        'Commence par le mot le plus sûr, puis continue.',
        enGras(
          'Associe',
          mots.map((m) => `${m.mot} → ${m.court}`),
        ),
      );
    }
    default: {
      const t = rng.pick(RECITS_MOTS);
      const mots = t.mots.map(({ mot, indice }) => {
        const m = MOTS_RARES.find((x) => x.mot === mot);
        if (!m) throw new RangeError(`mot inconnu : ${mot}`);
        return { ...m, indice };
      });
      const relire = (xs: readonly Mot[]) => xs.map((m) => `Pour « ${m.mot} », relis ${m.indice}.`).join(' ');
      return bulles(
        trous(
          rng,
          t,
          mots.map((m, i) => ({
            etiquette: `« ${m.mot} » veut dire`,
            bon: m.sens,
            // Un des pièges est le sens d'un autre mot du récit : il faut relier chaque mot à sa ligne.
            faux: [at(mots, (i + 1) % mots.length).sens, m.faux[0][0]],
            preuve: m.indice,
          })),
          {
            prompt: 'Lis ce récit. Choisis le sens de chaque mot.',
            hint: 'Retrouve la ligne du mot. Les mots autour te guident.',
            etapes: [],
          },
        ),
        relire(mots.slice(0, 2)),
        relire(mots.slice(2)),
        enGras(
          'Choisis dans l’ordre',
          mots.map((m) => m.court),
        ),
      );
    }
  }
}

// ───────────────────────── 5. Personnages et narrateur ─────────────────────────

function associerReprises(rng: Rng): QuestionDraft {
  const r = rng.pick(REPRISES);
  return bulles(
    {
      ...associer(
        rng,
        'Lis le texte. Associe chaque groupe de mots au personnage qu’il désigne.',
        r.paires,
        'Qui a ce métier, cet âge ou cette espèce dans le texte ?',
        [],
      ),
      figure: document('Les personnages', r.lignes),
    },
    'Lis le texte en entier. Repère les noms des personnages.',
    r.preuve,
    enGras(
      'Associe',
      r.paires.map(([a, b]) => `${a} → ${b}`),
    ),
  );
}

function personnagesDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return choisir(
        rng,
        rng.pick(QUI_RACONTE),
        'Cherche le **narrateur** : qui dit « je » ?',
        'Lis le texte.',
        'Qui est appelé ? Qui répond avec « je » ?',
      );
    case 2:
      return associerReprises(rng);
    case 3:
      return enquete(
        rng.pick(QUI_SE_CACHE),
        'Retrouve le bon personnage.',
        'Cherche qui parle et qui agit.',
        'Cherche qui parle et qui agit. « Il » et « elle » t’indiquent aussi le genre.',
      );
    case 4: {
      if (unSur(rng, 2)) {
        const paires = pickN(rng, MOTIVATIONS, 5);
        return bulles(
          {
            ...associer(
              rng,
              'Pourquoi agissent-ils ainsi ? Associe chaque action à sa raison.',
              paires.map(([a, r]) => [a, r]),
              'Imagine ce que le personnage veut obtenir ou éviter.',
              [],
            ),
            figure: document(
              'Les actions',
              paires.map(([a]) => a),
            ),
          },
          'Lis chaque action. Imagine ce que veut le personnage.',
          'Demande-toi ce qu’il veut obtenir ou éviter : c’est sa **motivation**.',
          enGras(
            'Associe',
            paires.map(([, , court]) => court),
          ),
        );
      }
      return enquete(
        rng.pick(NARRATEURS_CACHES),
        'Le narrateur ne se présente pas ! Mène l’enquête.',
        'Cherche le prénom dit à la personne qui raconte avec « je ».',
        'Qui est appelé par son prénom, près de « je » ?',
      );
    }
    default:
      return texteLong(rng, rng.pick(LONGS_PERSONNAGES), {
        prompt: 'Lis ce récit. Qui raconte, qui agit, pourquoi ? Complète les phrases.',
        hint: 'Cherche d’abord s’il y a un « je » qui raconte.',
      });
  }
}

// ───────────────────────── Chapitre ─────────────────────────

interface Notion {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly Rich[];
  readonly factId: string;
  readonly faits: readonly string[];
  readonly sens: Sens;
  readonly generate: Skill['generate'];
}

const skill = (n: Notion): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 2,
  sens: [n.sens],
  lesson: {
    memo: n.memo,
    source: programme(n.factId),
    sources: sourcesLectureCm2([n.factId, ...n.faits]),
  },
  generate: n.generate,
});

const faitsDes = (xs: readonly { readonly faitId: string }[]) => xs.map((x) => x.faitId);

export const FCM2_LECTURE: readonly Skill[] = [
  skill({
    id: 'fcm2-texte-narratif',
    title: 'Le texte narratif',
    memo: [
      'Un **texte narratif** est un **récit** : des personnages vivent des événements.',
      'Exemple : « Léa ouvrit la porte. » Un poème, lui, a des vers.',
    ],
    sens: SENS_LECTURE_CM2.narratif,
    factId: 'l2-prog-genres',
    faits: DEFINITIONS.narratif,
    generate: narratifDraft,
  }),
  skill({
    id: 'fcm2-texte-documentaire',
    title: 'Le texte documentaire',
    memo: [
      'Un **texte documentaire** informe sur le réel, comme une fiche sur la baleine.',
      'Un **document composite** mêle titre, texte, schéma, **légende** et **source**. Lis chaque partie !',
    ],
    sens: SENS_LECTURE_CM2.documentaire,
    factId: 'l2-prog-composite',
    faits: ['l2-prog-rapprocher', ...DEFINITIONS.documentaire],
    generate: documentaireDraft,
  }),
  skill({
    id: 'fcm2-inferences',
    title: 'Les inférences',
    memo: [
      'Un texte ne dit pas tout : fais une **inférence** avec les **indices**.',
      'Exemple : « Zoé claque des dents. » Elle a sans doute froid.',
    ],
    sens: SENS_LECTURE_CM2.inferences,
    factId: 'l2-prog-inferences',
    faits: ['l2-prog-essentiel', ...DEFINITIONS.inferences],
    generate: inferenceDraft,
  }),
  skill({
    id: 'fcm2-sens-mot',
    title: 'Le sens d’un mot',
    memo: [
      'Un mot inconnu ? Lis le **contexte** et regarde sa forme : « illisible » contient « lisible ».',
      'Un **mot polysémique** a plusieurs sens, comme « glace ».',
    ],
    sens: SENS_LECTURE_CM2.motInconnu,
    factId: 'l2-prog-contexte',
    faits: ['l2-prog-polysemie', ...DEFINITIONS.sens, ...faitsDes([...POLYSEMIE, ...MOTS_RARES, ...DERIVES])],
    generate: sensDraft,
  }),
  skill({
    id: 'fcm2-personnages-narrateur',
    title: 'Les personnages et le narrateur',
    memo: [
      'Un **personnage** agit dans l’histoire ; le **narrateur** la raconte.',
      'Une **reprise** évite de répéter : « Mme Roux », puis « la boulangère ».',
      'L’**auteur**, lui, écrit le livre.',
    ],
    sens: SENS_LECTURE_CM2.personnages,
    factId: 'l2-prog-motivations',
    faits: ['l2-prog-reprises', ...DEFINITIONS.personnages],
    generate: personnagesDraft,
  }),
];
