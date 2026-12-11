import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import type { SujetC } from './conjugaison-6e.donnees.ts';
import { FINS5, compose5, forme5, type TempsCompose5, type TempsSimple5 } from './formes-5e.donnees.ts';
import {
  aChoisir,
  aEcrire,
  aTrous,
  ecritures,
  notion,
  qcm,
  relier,
  saisie,
  segment,
  texte,
} from './grammaire-5e-outils.ts';
import { capitale } from './outils-5e.ts';
import { at, pickN } from './outils.ts';
import { sourceDe } from './present.donnees.ts';
import {
  CHOIX_ACTION,
  CHOIX_FOND,
  CONSIGNES,
  EMPLOIS,
  LIGNES_REGLEMENT,
  NOM_EMPLOI,
  NOM_VALEUR,
  ORDRES,
  PASSAGES,
  PHRASES_MODES,
  REPERE_VALEUR,
  RESUME_VALEUR,
  SCENES,
  SENS_TEMPS_MODES,
  TEXTES_VALEURS,
  faitTempsModes,
  formesVerbe,
  type Choix,
  type Emploi,
  type Emploi5,
  type Valeur,
} from './temps-modes-5e.donnees.ts';

/**
 * Chapitre « Emploi des temps et des modes » (5e). Programme de français du cycle 4 (arrêté du 18 février 2026),
 * cinquième : valeurs temporelles et aspectuelles des temps simples et composés, modes indicatif et impératif.
 */

const VALEURS = Object.keys(NOM_VALEUR) as Valeur[];
const nom = (v: Valeur) => capitale(NOM_VALEUR[v]);

// ───────────────────────── 1. Valeurs des temps ─────────────────────────

const PRESENT3: readonly Valeur[] = ['enonciation', 'verite', 'narration'];
const NIVEAU2: readonly Valeur[] = [
  'enonciation',
  'verite',
  'proche',
  'narration',
  'description',
  'habitude',
  'evenement',
];
/** Un présent de narration raconte aussi un évènement : les deux libellés ne sont jamais proposés ensemble. */
const compatibles = (juste: Valeur, autre: Valeur) => !(juste === 'narration' && autre === 'evenement');
const INDICE_VALEUR = 'Demande-toi à quel moment l’action a lieu et ce que le verbe apporte au texte.';
const SUJET_DEVANT = /(?:^|\s)(j’|je |tu |il |elle |nous |vous |ils |elles )?(l’|les )?$/iu;

/** Le verbe seul, ou précédé des pronoms (sujet, complément) qui le précèdent dans la phrase. */
export const avecPronom = (phrase: string, verbe: string): string[] => {
  const [, sujet = '', complement = ''] = SUJET_DEVANT.exec(phrase.slice(0, phrase.indexOf(verbe))) ?? [];
  return ecritures(verbe, `${complement}${verbe}`, `${sujet}${complement}${verbe}`);
};

/** La raison d’une valeur, sans « Ici, » ni point final. */
const repereCourt = (v: Valeur) => REPERE_VALEUR[v].replace('Ici, ', '').replace(/\.$/, '');

const choisirValeur = (rng: Rng, x: Emploi, choix: readonly Valeur[], prompt: string) =>
  qcm(
    rng,
    nom(x.valeur),
    pickN(
      rng,
      choix.filter((v) => v !== x.valeur && compatibles(x.valeur, v)),
      choix === PRESENT3 ? 2 : 3,
    ).map((v) => [nom(v), `Cette valeur ne convient pas. On la choisit quand ${repereCourt(v)}.`] as const),
    {
      prompt,
      figure: texte([x.phrase], 'La phrase'),
      hint: INDICE_VALEUR,
      etapes: [`Lis la phrase et repère le verbe « ${x.verbe} ».`, `Observe le moment. ${REPERE_VALEUR[x.valeur]}`],
    },
  );

function valeursDraft(rng: Rng, level: Level): QuestionDraft {
  const dans = (v: readonly Valeur[]) => rng.pick(EMPLOIS.filter((e) => v.includes(e.valeur)));
  switch (level) {
    case 1: {
      const x = dans(PRESENT3);
      return choisirValeur(rng, x, PRESENT3, `Choisis la valeur du présent « ${x.verbe} » dans la phrase.`);
    }
    case 2: {
      const x = dans(NIVEAU2);
      return choisirValeur(rng, x, NIVEAU2, `Choisis la valeur du verbe « ${x.verbe} » dans la phrase.`);
    }
    case 3: {
      const x = dans(['anterieurPasse', 'anterieurFutur']);
      const [aux, ...reste] = x.verbe.split(' ');
      return saisie(
        avecPronom(x.phrase, x.verbe),
        [
          [reste.join(' '), 'Un temps composé comprend aussi l’auxiliaire : écris les deux mots.'],
          [aux ?? '', 'L’auxiliaire ne suffit pas : ajoute le participe passé.'],
        ],
        {
          prompt: 'Écris le verbe qui exprime une action accomplie avant une autre.',
          figure: texte([x.phrase], 'La phrase'),
          hint: 'Cherche les deux actions, puis celle qui doit se terminer la première.',
          etapes: [
            'Repère les deux verbes conjugués de la phrase.',
            `Compare leurs moments. ${REPERE_VALEUR[x.valeur]}`,
          ],
        },
      );
    }
    case 4: {
      const ecartee = rng.pick<Valeur>(['narration', 'evenement']);
      const cinq = pickN(
        rng,
        VALEURS.filter((v) => v !== ecartee),
        5,
      ).map((v) => rng.pick(EMPLOIS.filter((e) => e.valeur === v)));
      const reperes = ['A', 'B', 'C', 'D', 'E'];
      const raison = (i: number) => `${at(reperes, i)} : ${repereCourt(at(cinq, i).valeur)}`;
      return relier(
        rng,
        cinq.map((e, i) => ({
          gauche: `${at(reperes, i)} : « ${e.verbe} »`,
          droite: nom(e.valeur),
          cle: at(reperes, i),
          resume: RESUME_VALEUR[e.valeur],
        })),
        {
          figure: texte(
            cinq.map((e, i) => `${at(reperes, i)}. ${e.phrase}`),
            'Les phrases',
          ),
          prompt: 'Associe chaque verbe indiqué à la valeur de son temps.',
          hint: 'Commence par les verbes dont le moment est clair, puis procède par élimination.',
          etapes: [
            `Observe ${raison(0)} ; ${raison(1)}.`,
            `Compare ${raison(2)} ; ${raison(3)}.`,
            `Vérifie ${raison(4)}.`,
          ],
        },
      );
    }
    default: {
      const t = rng.pick(TEXTES_VALEURS);
      const lettres = ['A', 'B', 'C'];
      const raison = (i: number) => `${at(lettres, i)} : ${repereCourt(at(t.cibles, i)[1])}`;
      return aTrous(
        [
          ...t.cibles.map(([, v], i) => {
            const options = VALEURS.filter((autre) => compatibles(v, autre)).map(nom);
            return segment(`(${at(lettres, i)}) `, aChoisir('', options, nom(v)).blank, '.');
          }),
          segment(
            'Verbe de l’action finie avant : ',
            aEcrire('', ...avecPronom(t.lignes.join(' '), t.anterieur)).blank,
            '.',
          ),
        ],
        {
          prompt:
            'Lis le texte. Choisis la valeur des verbes A, B, C. Puis écris le verbe sans lettre dont l’action est finie avant.',
          figure: texte(t.lignes, t.titre),
          hint: 'Traite un verbe à la fois, puis cherche la forme composée qui précède une autre action.',
          etapes: [
            `Observe ${raison(0)} ; ${raison(1)}.`,
            `Compare ${raison(2)}.`,
            'Cherche le verbe sans lettre écrit en deux mots : son action est finie avant.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 2. Premier plan et arrière-plan ─────────────────────────

const AIDE_PLAN =
  'L’imparfait peint le décor, à l’arrière-plan ; le passé simple fait avancer le récit, au premier plan.';
const WHY_FOND = 'Ce verbe à l’imparfait décrit le décor : il est à l’arrière-plan.';
const WHY_ACTION = 'Ce verbe au passé simple raconte un évènement : il est au premier plan.';
const sceneTexte = (s: (typeof SCENES)[number]) => `${s.fond} ; ${s.action}.`;

const trouChoix = (rng: Rng, x: Choix) =>
  segment(
    `${x.avant} `,
    aChoisir('', rng.shuffle([x.imp, x.ps]), x.juste === 'imp' ? x.imp : x.ps).blank,
    ` ${x.apres}`,
  );

function plansDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const [a, b, c] = pickN(rng, SCENES, 3) as [(typeof SCENES)[number], ...(typeof SCENES)[number][]];
      const action = `${capitale(a.action)}.`;
      return qcm(
        rng,
        action,
        [b, c].map((s) => [`${s?.fond}.`, WHY_FOND] as const),
        {
          prompt: 'Choisis la phrase qui raconte un évènement du premier plan.',
          hint: 'Cherche l’action qui surgit et change la situation.',
          etapes: ['Lis chaque phrase et cherche ce qui se passe.', `Observe le temps des verbes. ${AIDE_PLAN}`],
        },
      );
    }
    case 2: {
      const p = rng.pick(PASSAGES);
      const bon = rng.pick(p.premier);
      return qcm(
        rng,
        bon,
        p.fond.map((v) => [v, WHY_FOND] as const),
        {
          prompt: 'Lis le texte. Choisis le verbe qui appartient au premier plan.',
          figure: texte(p.lignes, p.titre),
          hint: 'Cherche l’action brève qui fait avancer l’histoire.',
          etapes: ['Repère les verbes qui décrivent le décor.', `Écarte-les. ${AIDE_PLAN}`],
        },
      );
    }
    case 3: {
      const s = rng.pick(SCENES);
      const premier = rng.next() < 0.5;
      const [formes, autre] = premier ? [s.formesAction, s.formesFond] : [s.formesFond, s.formesAction];
      return saisie(
        ecritures(...formes),
        autre.map((v) => [v, premier ? WHY_FOND : WHY_ACTION] as const),
        {
          prompt: `Écris le verbe de ${premier ? 'premier plan' : 'l’arrière-plan'} de la phrase.`,
          figure: texte([sceneTexte(s)], 'La phrase'),
          hint: 'Sépare le décor, qui dure, de l’évènement qui survient.',
          etapes: ['Repère les deux verbes conjugués de la phrase.', `Compare-les. ${AIDE_PLAN}`],
        },
      );
    }
    case 4: {
      const choix = rng.shuffle([...pickN(rng, CHOIX_FOND, 2), ...pickN(rng, CHOIX_ACTION, 2)]);
      return aTrous(
        choix.map((x) => trouChoix(rng, x)),
        {
          prompt: 'Complète le récit : choisis pour chaque phrase l’imparfait ou le passé simple.',
          figure: texte(
            choix.map((x) => `${x.imp} ou ${x.ps}`),
            'Les formes proposées',
          ),
          hint: 'Lis le début de chaque phrase : il dit si l’action dure ou survient.',
          etapes: [
            'Repère les mots qui montrent une durée ou une habitude : choisis l’imparfait.',
            'Repère les mots qui annoncent un évènement soudain : choisis le passé simple.',
          ],
        },
      );
    }
    default: {
      const p = rng.pick(PASSAGES);
      const rangs = ['Premier', 'Deuxième', 'Troisième'];
      const trous = (verbes: readonly string[], plan: string) =>
        verbes.map((v, i) => segment(`${at(rangs, i)} verbe ${plan} : `, aEcrire('', ...formesVerbe(v)).blank, '.'));
      return aTrous([...trous(p.premier, 'du premier plan'), ...trous(p.fond, 'de l’arrière-plan')], {
        prompt: 'Lis le texte. Écris dans l’ordre les verbes du premier plan, puis ceux de l’arrière-plan.',
        figure: texte(p.lignes, p.titre),
        hint: 'Garde l’ordre du texte, et sépare les évènements de ce qui dure.',
        etapes: [
          'Cherche les deux évènements qui font avancer le récit : ils sont au passé simple.',
          'Relève ensuite les trois verbes à l’imparfait : ils peignent le décor.',
        ],
      });
    }
  }
}

// ───────────────────────── 3. Indicatif ou impératif ─────────────────────────

const WHY_IND = 'Le sujet est écrit : ce verbe est à l’indicatif.';
const WHY_QUESTION = 'Cette question garde un sujet, placé après le verbe : c’est l’indicatif.';
const INDICE_MODE = 'Cherche un sujet près du verbe : l’impératif n’en exprime pas.';
const sansPonct = (s: string) => s.replace(/\s*[.!?]$/, '');
/** Un ordre, quel que soit son mode, finit par la même ponctuation. */
const exclame = (s: string) => `${sansPonct(s)} !`;

function modesDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const trois = pickN(rng, ORDRES, 3);
      return qcm(
        rng,
        at(trois, 0).imp,
        trois.slice(1).map((o) => [o.ind, WHY_IND] as const),
        {
          prompt: 'Choisis la phrase dont le verbe est à l’impératif.',
          hint: INDICE_MODE,
          etapes: [
            'Cherche le verbe de chaque phrase.',
            'Vérifie s’il est précédé d’un sujet comme « tu » ou « vous ».',
          ],
        },
      );
    }
    case 2: {
      const quatre = pickN(rng, ORDRES, 4);
      return qcm(
        rng,
        exclame(at(quatre, 0).imp),
        [
          [exclame(at(quatre, 1).futur), 'Ce futur donne un ordre, mais le verbe reste à l’indicatif.'],
          [at(quatre, 2).question, WHY_QUESTION],
          [exclame(at(quatre, 3).ind), 'Ce présent peut ordonner, mais le sujet est écrit : indicatif.'],
        ],
        {
          prompt: 'Choisis la phrase dont le verbe est au mode impératif.',
          hint: 'Un ordre ne suffit pas : regarde la forme du verbe et son sujet.',
          etapes: ['Cherche un sujet écrit, avant ou après le verbe.', 'Écarte les phrases qui en ont un.'],
        },
      );
    }
    case 3: {
      const o = rng.pick(ORDRES);
      const sujet = at(o.ind.split(' '), 0);
      return saisie(
        ecritures(o.verbeImp.toLowerCase()),
        [
          [o.faute, 'Cette forme n’est pas celle de l’impératif présent : relis la personne et la terminaison.'],
          [`${sujet.toLowerCase()} ${o.verbeInd}`, 'À l’impératif, le sujet disparaît : écris seulement le verbe.'],
        ],
        {
          prompt: 'Transforme la phrase à l’impératif présent. Écris seulement le verbe.',
          figure: texte([o.ind], 'À l’indicatif'),
          hint: 'Retire le sujet, puis vérifie la terminaison pour cette personne.',
          etapes: [
            'Repère le verbe et la personne du sujet.',
            o.ind.startsWith('Tu ') && o.verbeInd.endsWith('es')
              ? 'Enlève le sujet, puis le « s » final : c’est un verbe en -er.'
              : 'Enlève le sujet et garde la terminaison de la même personne.',
          ],
        },
      );
    }
    case 4: {
      const emplois = pickN(rng, Object.keys(NOM_EMPLOI) as Emploi5[], 5);
      const paires = emplois.map((e) => ({ e, phrase: rng.pick(PHRASES_MODES[e]) }));
      const reperes = ['A', 'B', 'C', 'D', 'E'];
      return relier(
        rng,
        paires.map((p, i) => ({
          gauche: `Phrase ${at(reperes, i)}`,
          droite: NOM_EMPLOI[p.e],
          cle: at(reperes, i),
          resume: NOM_EMPLOI[p.e].replace(' : ', ', '),
        })),
        {
          figure: texte(
            paires.map((p, i) => `${at(reperes, i)}. ${p.phrase}`),
            'Les phrases',
          ),
          prompt: 'Associe chaque phrase à son mode et à son emploi.',
          hint: 'Cherche d’abord le sujet, puis ce que la phrase veut obtenir.',
          etapes: [
            'Cherche un sujet pour décider du mode.',
            'Demande-toi si la phrase ordonne, défend, informe ou questionne.',
          ],
        },
      );
    }
    default: {
      const [ordreInd, autreInd] = rng.shuffle(['futur', 'presentOrdre'] as const);
      const emplois = rng.shuffle([
        'defense',
        'question',
        ordreInd ?? 'futur',
        rng.pick(['ordre', autreInd ?? 'presentOrdre'] as const),
      ] as const);
      const lignes = emplois.map((e) => ({ e, phrase: rng.pick(LIGNES_REGLEMENT[e]) }));
      const consigne = rng.pick(CONSIGNES);
      const options = Object.values(NOM_EMPLOI);
      const lettres = ['A', 'B', 'C', 'D'];
      return aTrous(
        [
          ...lignes.map((l, i) => segment(`(${at(lettres, i)}) `, aChoisir('', options, NOM_EMPLOI[l.e]).blank, '.')),
          segment(
            `Réécris « ${sansPonct(consigne.indicatif)} » à l’impératif : ${consigne.debut}`,
            aEcrire('', consigne.verbe.toLowerCase()).blank,
            consigne.suite,
          ),
        ],
        {
          prompt:
            'Lis le règlement. Choisis le mode et l’emploi de chaque ligne. Puis réécris l’autre consigne à l’impératif présent.',
          figure: texte(
            lignes.map((l, i) => `(${at(lettres, i)}) ${l.phrase}`),
            'Le règlement',
          ),
          hint: 'Un ordre peut aussi se dire à l’indicatif : regarde le sujet.',
          etapes: [
            'Cherche un sujet exprimé dans chaque ligne, puis ce qu’elle veut obtenir.',
            'Pour réécrire, enlève le sujet et mets le verbe à l’impératif présent.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 4. Aspect accompli ou non accompli ─────────────────────────

type Simple = Exclude<TempsSimple5, 'conditionnel présent' | 'impératif présent'>;
const CORRESPOND: Record<Simple, TempsCompose5> = {
  présent: 'passé composé',
  imparfait: 'plus-que-parfait',
  'futur simple': 'futur antérieur',
  'passé simple': 'passé antérieur',
};
const SIMPLES = Object.keys(CORRESPOND) as Simple[];

const SUJETS: readonly SujetC[] = [
  { texte: 'Il', personne: 'il', genre: 'm' },
  { texte: 'Elle', personne: 'il', genre: 'f' },
  { texte: 'Ils', personne: 'ils', genre: 'm' },
  { texte: 'Elles', personne: 'ils', genre: 'f' },
];

export const VERBES_AVOIR_ASPECT = [
  'chanter',
  'jouer',
  'danser',
  'regarder',
  'écouter',
  'dessiner',
  'porter',
  'trouver',
  'finir',
  'choisir',
  'remplir',
  'réussir',
  'faire',
  'prendre',
] as const;
export const VERBES_ASPECT = [...VERBES_AVOIR_ASPECT, 'aller', 'venir'] as const;
type VerbeAspect = (typeof VERBES_ASPECT)[number];

export interface Tirage {
  readonly s: SujetC;
  readonly v: VerbeAspect;
  readonly t: Simple;
}

export const formeSimple = ({ s, v, t }: Tirage): string => forme5(t, v, s.personne);
export const formeAccomplie = ({ s, v, t }: Tirage): string => compose5(CORRESPOND[t], v, s);
const phraseDe = (x: Tirage, verbe: string) => `${x.s.texte} ${verbe} ${FINS5[x.v] ?? ''}.`;
const tirer = (rng: Rng, verbes: readonly VerbeAspect[], temps: readonly Simple[]): Tirage => ({
  s: rng.pick(SUJETS),
  v: rng.pick(verbes),
  t: rng.pick(temps),
});

const WHY_SIMPLE = 'Ce verbe tient en un seul mot : temps simple, aspect non accompli.';
const WHY_COMPOSE = 'Ce verbe a un auxiliaire et un participe passé : aspect accompli.';
const INDICE_ASPECT = 'Compte les mots du verbe : un temps composé en a un de plus.';
const ASPECTS = ['accompli', 'non accompli'] as const;

/** « Il finit » est un présent ou un passé simple : dans ce cas, le sujet passe au pluriel pour lever le doute. */
export const sansDoute = (x: Tirage): Tirage =>
  (x.t === 'présent' || x.t === 'passé simple') &&
  forme5('présent', x.v, x.s.personne) === forme5('passé simple', x.v, x.s.personne)
    ? { ...x, s: at(SUJETS, x.s.genre === 'm' ? 2 : 3) }
    : x;

const trousAccompli = (x: Tirage) => ecritures(formeAccomplie(x), `${x.s.texte.toLowerCase()} ${formeAccomplie(x)}`);

const saisieAccompli = (x: Tirage, autres: readonly Simple[], prompt: string): QuestionDraft => {
  const simple = formeSimple(x);
  return saisie(
    trousAccompli(x),
    [
      [simple, 'Cette forme est simple : ajoute un auxiliaire et un participe passé.'],
      ...autres.map(
        (t) => [formeAccomplie({ ...x, t }), 'Le temps de l’auxiliaire doit être celui du verbe de départ.'] as const,
      ),
    ],
    {
      prompt,
      figure: texte([phraseDe(x, simple)], 'Aspect non accompli'),
      hint: 'Prends l’auxiliaire au temps du verbe donné, puis ajoute le participe passé.',
      etapes: [
        `Repère le temps du verbe : ${x.t}.`,
        x.v === 'aller' || x.v === 'venir'
          ? `Mets « être » à ce temps, puis accorde le participe passé avec le sujet : tu obtiens le ${CORRESPOND[x.t]}.`
          : `Mets l’auxiliaire à ce temps, puis ajoute le participe passé : tu obtiens le ${CORRESPOND[x.t]}.`,
      ],
    },
  );
};

function aspectDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const trois = pickN(rng, VERBES_ASPECT, 3).map((v) => tirer(rng, [v], ['présent']));
      const bon = at(trois, 0);
      return qcm(
        rng,
        phraseDe(bon, formeAccomplie(bon)),
        trois.slice(1).map((x) => [phraseDe(x, formeSimple(x)), WHY_SIMPLE] as const),
        {
          prompt: 'Choisis la phrase dont l’action est achevée.',
          hint: INDICE_ASPECT,
          etapes: ['Lis chaque verbe.', 'Cherche un auxiliaire « avoir » ou « être » suivi d’un participe passé.'],
        },
      );
    }
    case 2: {
      const x = tirer(rng, VERBES_ASPECT, SIMPLES);
      const accompli = rng.next() < 0.5;
      const montre = (t: Simple) => phraseDe(x, (accompli ? formeSimple : formeAccomplie)({ ...x, t }));
      const bon = phraseDe(x, (accompli ? formeAccomplie : formeSimple)(x));
      return qcm(
        rng,
        bon,
        pickN(rng, SIMPLES, 3).map((t) => [montre(t), accompli ? WHY_SIMPLE : WHY_COMPOSE] as const),
        {
          prompt: `Choisis la phrase à l’aspect ${accompli ? 'accompli' : 'non accompli'}.`,
          hint: INDICE_ASPECT,
          etapes: [
            'Observe la forme de chaque verbe.',
            accompli ? 'Cherche le temps composé.' : 'Cherche le temps simple.',
          ],
        },
      );
    }
    case 3:
      return saisieAccompli(
        sansDoute(tirer(rng, VERBES_AVOIR_ASPECT, ['présent'])),
        ['imparfait', 'futur simple'],
        'Écris le verbe à l’aspect accompli, au temps composé qui correspond.',
      );
    case 4: {
      const x = sansDoute(tirer(rng, VERBES_ASPECT, ['imparfait', 'futur simple', 'passé simple']));
      return saisieAccompli(x, ['présent'], 'Observe le temps du verbe, puis écris sa forme accomplie.');
    }
    default: {
      const [v1, v2, v3, v4] = pickN(rng, VERBES_ASPECT, 4) as [VerbeAspect, VerbeAspect, VerbeAspect, VerbeAspect];
      const accomplis = rng.pick([
        [true, false, false],
        [false, true, false],
        [false, false, true],
        [true, true, false],
        [false, true, true],
        [true, false, true],
      ]);
      const phrases = [v1, v2, v3].map((v, i) => ({ x: tirer(rng, [v], SIMPLES), compose: at(accomplis, i) }));
      // La phrase à transformer n’est pas à juger : la consigne ne dit rien des trois autres.
      const cible = sansDoute(tirer(rng, [v4], ['imparfait', 'futur simple', 'passé simple']));
      const lettres = ['A', 'B', 'C'];
      return aTrous(
        [
          ...phrases.map((p, i) =>
            segment(
              `(${at(lettres, i)}) aspect `,
              aChoisir('', ASPECTS, p.compose ? 'accompli' : 'non accompli').blank,
              '.',
            ),
          ),
          segment(
            `(D) à l’aspect accompli : ${cible.s.texte.toLowerCase()} `,
            aEcrire('', formeAccomplie(cible)).blank,
            ` ${FINS5[cible.v] ?? ''}.`,
          ),
        ],
        {
          prompt: 'Choisis l’aspect des phrases A, B et C. Puis écris la phrase D à l’aspect accompli.',
          figure: texte(
            [
              ...phrases.map(
                (p, i) => `(${at(lettres, i)}) ${phraseDe(p.x, p.compose ? formeAccomplie(p.x) : formeSimple(p.x))}`,
              ),
              `(D) ${phraseDe(cible, formeSimple(cible))}`,
            ],
            'Les phrases',
          ),
          hint: 'Un auxiliaire suivi d’un participe passé signale une action achevée.',
          etapes: [
            'Compte les mots de chaque verbe pour trouver son aspect.',
            'Pour réécrire, garde le temps du verbe sur l’auxiliaire et ajoute le participe passé.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── Notions ─────────────────────────

const f = faitTempsModes;

const aspect = notion({
  id: 'f5-accompli-non-accompli',
  title: 'Aspect accompli ou non accompli',
  memo: [
    'Un **temps simple** montre un **aspect non accompli** : « elle dort », l’action est en cours.',
    'Le **temps composé** correspondant montre un **aspect accompli** : « elle a dormi », l’action est achevée.',
    'L’auxiliaire prend le temps simple : « elle dormait » donne « elle avait dormi ».',
  ],
  faits: [f('t5-valeurs'), f('t5-accompli'), f('t5-opposition'), f('t5-latin')],
  sens: [SENS_TEMPS_MODES.aspect],
  generate: aspectDraft,
});

export const F5_TEMPS_MODES: readonly Skill[] = [
  notion({
    id: 'f5-valeurs-temps',
    title: 'Les valeurs des temps',
    memo: [
      'La **valeur d’un temps** est le sens que ce temps prend dans la phrase.',
      'Le présent peut dire le moment où l’on parle, une vérité générale, un récit ou un futur proche.',
      'L’imparfait peut décrire ou répéter ; le **plus-que-parfait** place une action avant une autre, dans le passé.',
    ],
    faits: [
      f('t5-valeurs'),
      f('t5-valeurs-sens'),
      f('t5-present-valeurs'),
      f('t5-enonciation'),
      f('t5-verite'),
      f('t5-narration'),
      f('t5-imparfait'),
      f('t5-passe-evenement'),
      f('t5-passe-compose'),
      f('t5-pqp'),
      f('t5-futur-anterieur'),
    ],
    sens: [SENS_TEMPS_MODES.valeurs],
    generate: valeursDraft,
  }),
  notion({
    id: 'f5-premier-arriere-plan',
    title: 'Premier plan et arrière-plan du récit',
    memo: [
      'Dans un récit au passé, l’imparfait peint souvent l’**arrière-plan** : décor, état ou habitude.',
      'Le passé simple porte souvent le **premier plan** : l’évènement qui survient.',
      'Exemple : « Il neigeait quand le chat miaula. »',
    ],
    faits: [
      f('t5-valeurs'),
      f('t5-imparfait'),
      f('t5-passe-evenement'),
      f('t5-recit'),
      f('t5-arriere-plan'),
      f('t5-premier-plan'),
    ],
    sens: [SENS_TEMPS_MODES.plans],
    generate: plansDraft,
  }),
  notion({
    id: 'f5-indicatif-imperatif',
    title: 'Indicatif ou impératif',
    memo: [
      'Le **mode indicatif** a un sujet exprimé et situe l’action dans le temps.',
      'Le **mode impératif** donne un ordre ou une **défense**, sans sujet : « Ne bouge pas. »',
      'Un indicatif peut aussi ordonner : « Vous signerez ici. »',
    ],
    faits: [
      f('t5-modes'),
      f('t5-indicatif'),
      f('t5-imperatif'),
      f('t5-personnes'),
      f('t5-defense'),
      f('t5-futur-ordre'),
      f('t5-present-ordre'),
      f('t5-souhait'),
    ],
    sens: [SENS_TEMPS_MODES.modes],
    generate: modesDraft,
  }),
  {
    ...aspect,
    lesson: { ...aspect.lesson, sources: [...(aspect.lesson.sources ?? []), ...VERBES_ASPECT.map(sourceDe)] },
  },
];
