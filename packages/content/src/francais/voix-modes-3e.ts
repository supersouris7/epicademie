import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import { faitsVerbes, sujetEcrit, texteForme, type Verbe } from './conjugaison-3e.donnees.ts';
import { notion3e } from './grammaire-3e-outils.ts';
import { aChoisir, aEcrire, completer, qcm, saisie, texte } from './grammaire-5e-outils.ts';
import { at, avecOuSansAccents, pickN } from './outils.ts';
import {
  CONDITIONNELS,
  CONJONCTIONS,
  faitsVoixModes3e,
  forme,
  INDICATIFS,
  LIGNES_TEMPS,
  NON_PASSIVES,
  NOM_VALEUR_COND,
  PASSAGES_TEMPS,
  PASSES,
  phraseConj,
  SENS_VOIX_MODES_3E,
  SI_PASSE,
  SI_PRESENT,
  SUBJONCTIFS,
  TEMPS_SIMPLES,
  TEMPS_VOIX,
  VALEUR_IDS,
  VALEURS_TEMPS,
  VERBES_AVOIR,
  VERBES_COND,
  VOIX,
  type PhraseConj,
  type PhraseSi,
  type TempsCond,
  type ValeurCond,
  type ValeurId,
  type Voix,
} from './voix-modes-3e.donnees.ts';

/**
 * Chapitre « Voix, modes et valeurs » (3e). Programme de français du cycle 4 (BO n° 10 de 2026), troisième :
 * « Maitriser l’emploi des voix, des modes (emplois élargis du subjonctif après certaines conjonctions) et des valeurs
 * aspectuelles et temporelles des temps ».
 */

const jeu = <T>(rng: Rng, items: readonly T[], n: number): T[] => pickN(rng, items, n);
const sujetForme = (p: number, f: string): string => `${sujetEcrit(p, f, 'm', false)}${f}`;

// ───────────────────────── 1. Voix active et voix passive ─────────────────────────

const pourquoiActif = (r: Voix) => `Le sujet « ${r.agent} » agit : c’est la voix active.`;
const POURQUOI_ETRE =
  'Ici, « être » et le participe forment un passé composé : le sujet fait l’action, ce n’est pas la voix passive.';

function voixDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const [a, b, c] = jeu(rng, VOIX, 3) as [Voix, Voix, Voix];
      return qcm(
        rng,
        a.passif,
        [
          [b.actif, pourquoiActif(b)],
          [c.actif, pourquoiActif(c)],
        ],
        {
          prompt: 'Choisis la phrase qui est à la voix passive.',
          hint: 'À la voix passive, le verbe se forme avec l’auxiliaire être et un participe passé.',
          etapes: [
            'Cherche, dans chaque phrase, qui fait l’action.',
            'Repère la phrase où le sujet subit l’action : le verbe est « être » suivi d’un participe passé.',
          ],
        },
      );
    }
    case 2: {
      const [a, b, c] = jeu(rng, VOIX, 3) as [Voix, Voix, Voix];
      return qcm(
        rng,
        a.passif,
        [
          [b.actif, pourquoiActif(b)],
          [c.actif, pourquoiActif(c)],
          [rng.pick(NON_PASSIVES), POURQUOI_ETRE],
        ],
        {
          prompt: 'Choisis la seule phrase dont le sujet subit l’action.',
          hint: 'Une phrase avec « être » n’est pas forcément passive : demande-toi si le sujet agit ou subit.',
          etapes: [
            'Observe le sujet de chaque phrase : fait-il l’action ?',
            'Écarte les phrases où le sujet agit, même avec « être » et un participe.',
            'Garde la phrase où le sujet reçoit l’action d’un autre.',
          ],
        },
      );
    }
    case 3: {
      const r = rng.pick(VOIX);
      return saisie(
        avecOuSansAccents(r.verbePassif),
        [
          [
            r.verbeActif,
            'Tu as gardé le verbe de la phrase active. À la voix passive, il faut « être » et un participe passé.',
          ],
          [r.tempsFaux, `Le temps change : l’auxiliaire être doit rester au même temps que « ${r.verbeActif} ».`],
          ...(r.accordFaux
            ? [
                [
                  r.accordFaux,
                  'Le participe passé et l’auxiliaire s’accordent avec le sujet de la phrase passive (le complément de la phrase active).',
                ] as const,
              ]
            : []),
        ],
        {
          prompt:
            'Mets la phrase à la voix passive. Écris seulement le verbe, au même temps que dans la phrase active.',
          figure: texte([r.actif], 'La phrase active'),
          hint: 'Le complément d’objet direct devient le sujet : accorde le participe passé avec lui.',
          etapes: [
            'Repère le temps du verbe de la phrase active.',
            'Mets l’auxiliaire être à ce temps, avec le nouveau sujet.',
            'Ajoute le participe passé du verbe, accordé avec le nouveau sujet.',
          ],
        },
      );
    }
    case 4: {
      const r = rng.pick(VOIX);
      return completer(
        [
          aEcrire('Sujet :', r.agent),
          aEcrire('Verbe :', r.verbeActif),
          aEcrire('Complément d’objet direct :', r.patient),
        ],
        {
          prompt: 'Mets la phrase à la voix active. Écris le sujet, le verbe, puis le complément d’objet direct.',
          figure: texte([r.passif], 'La phrase passive'),
          hint: 'Le complément d’agent devient le sujet de la phrase active.',
          etapes: [
            'Repère le complément d’agent : il dit qui fait l’action.',
            'Place-le en sujet et remplace « être + participe » par le verbe conjugué au même temps.',
            'Place le sujet de la phrase passive en complément d’objet direct.',
          ],
        },
      );
    }
    case 5: {
      const [a, b] = jeu(rng, VOIX, 2) as [Voix, Voix];
      const lignes = rng.shuffle([a.passif, b.actif, rng.pick(NON_PASSIVES)]);
      const numero = lignes.indexOf(a.passif) + 1;
      return completer(
        [
          aChoisir('Ligne de la phrase passive :', ['1', '2', '3'], String(numero)),
          aEcrire('Complément d’agent :', `par ${a.agent}`, a.agent),
          aChoisir('Temps du verbe passif :', rng.shuffle(TEMPS_VOIX), a.temps),
        ],
        {
          prompt: 'Lis le texte. Relève la phrase à la voix passive, son complément d’agent et le temps de son verbe.',
          figure: texte(lignes, 'Le texte'),
          hint: 'Une seule ligne a un sujet qui subit l’action : cherche « par » devant celui qui agit.',
          etapes: [
            'Observe le sujet de chaque ligne : agit-il ou subit-il ?',
            'Relève dans la phrase passive le groupe introduit par « par » : c’est le complément d’agent.',
            'Repère le temps de l’auxiliaire être pour trouver le temps du verbe.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 2. Subjonctif après certaines conjonctions ─────────────────────────

const POURQUOI_PARCE_QUE =
  'Après « parce que », le verbe est à l’indicatif : « La rivière ne coule plus parce que l’été a été très sec ».';
const POURQUOI_COMME = 'Après « comme », le verbe est à l’indicatif : « Alice s’en alla comme elle était venue ».';

/** Les formes d'un verbe à la personne de la phrase, pour trouver la forme juste et les erreurs typiques. */
function formesConj(r: PhraseConj) {
  return {
    subj: forme(r, 'subj-present'),
    ind: forme(r, 'ind-present'),
    fut: forme(r, 'ind-futur'),
    imp: forme(r, 'ind-imparfait'),
  };
}

const sansDoublon = <T extends { verbe: Verbe }>(items: readonly T[], autre: T): T[] =>
  items.filter((x) => x.verbe !== autre.verbe);

function subjonctifDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const conj = rng.pick(CONJONCTIONS);
      return qcm(
        rng,
        conj,
        [
          ['parce que', POURQUOI_PARCE_QUE],
          ['comme', POURQUOI_COMME],
        ],
        {
          prompt: 'Choisis la conjonction qui est suivie du subjonctif.',
          hint: 'Une seule des trois appelle le subjonctif ; les deux autres sont suivies de l’indicatif.',
          etapes: [
            'Lis chaque conjonction et imagine une phrase avec elle.',
            'Rappelle-toi : avant que, afin que, jusqu’à ce que, quoique et bien que sont suivies du subjonctif.',
          ],
        },
      );
    }
    case 2: {
      const r = rng.pick(SUBJONCTIFS);
      const f = formesConj(r);
      return qcm(
        rng,
        f.subj,
        [
          [f.ind, `Après « ${r.conj} », on n’emploie pas l’indicatif présent : il faut le subjonctif.`],
          [f.fut, `Le futur ne s’emploie pas après « ${r.conj} » : il faut le subjonctif.`],
          [f.imp, `L’imparfait de l’indicatif ne convient pas après « ${r.conj} » : il faut le subjonctif présent.`],
        ],
        {
          prompt: 'Choisis la forme du verbe qui complète la phrase.',
          figure: texte([phraseConj(r, '…')], 'La phrase'),
          hint: 'Regarde la conjonction : elle commande le mode du verbe qui la suit.',
          etapes: [
            'Repère la conjonction qui introduit la subordonnée.',
            'Rappelle-toi qu’elle est suivie du subjonctif.',
            'Choisis la forme du subjonctif présent, pas celle de l’indicatif.',
          ],
        },
      );
    }
    case 3: {
      const r = rng.pick(SUBJONCTIFS);
      const f = formesConj(r);
      return saisie(
        avecOuSansAccents(f.subj),
        [
          [f.ind, `C’est l’indicatif présent. Après « ${r.conj} », il faut le subjonctif présent.`],
          [f.fut, `C’est le futur. Après « ${r.conj} », il faut le subjonctif présent.`],
        ],
        {
          prompt: `Écris le verbe « ${r.verbe} » au subjonctif présent pour compléter la phrase.`,
          figure: texte([phraseConj(r, '…')], 'La phrase'),
          hint: 'Cherche le sujet du verbe, puis la forme du subjonctif présent à cette personne.',
          etapes: [
            'Repère le sujet de la subordonnée : à quelle personne est-il ?',
            'Cherche la forme du subjonctif présent de ce verbe à cette personne.',
          ],
        },
      );
    }
    case 4: {
      const s = rng.pick(SUBJONCTIFS);
      const i = rng.pick(sansDoublon(INDICATIFS, s));
      const ordre = rng.shuffle([
        { r: s, juste: forme(s, 'subj-present') },
        { r: i, juste: forme(i, 'ind-present') },
      ]);
      return completer(
        ordre.map((o, k) => aEcrire(`Verbe ${k + 1} (${o.r.verbe}, présent) :`, o.juste)),
        {
          prompt:
            'Complète chaque phrase avec le verbe entre parenthèses, au présent et au mode que la conjonction demande.',
          figure: texte(
            ordre.map((o, k) => `${k + 1}. ${phraseConj(o.r, '…')}`),
            'Les phrases',
          ),
          hint: 'Une des deux conjonctions est suivie du subjonctif, l’autre de l’indicatif.',
          etapes: [
            'Lis chaque phrase et repère sa conjonction.',
            'Après « parce que », garde l’indicatif présent.',
            'Après les autres conjonctions, écris le subjonctif présent.',
          ],
        },
      );
    }
    case 5: {
      const s = rng.pick(SUBJONCTIFS);
      const i = rng.pick(INDICATIFS);
      const p = rng.pick(PASSES);
      const ordre = rng.shuffle([
        { r: s, juste: forme(s, 'subj-present'), temps: 'présent' },
        { r: i, juste: forme(i, 'ind-present'), temps: 'présent' },
        { r: p, juste: forme(p, 'subj-passe'), temps: 'passé' },
      ]);
      return completer(
        ordre.map((o, k) => aEcrire(`Verbe ${k + 1} (${o.r.verbe}, ${o.temps}) :`, o.juste)),
        {
          prompt:
            'Lis le texte. Complète chaque trou avec le verbe entre parenthèses, au temps indiqué et au mode que la conjonction demande.',
          figure: texte(
            ordre.map((o, k) => `${k + 1}. ${phraseConj(o.r, '…')}`),
            'Le texte',
          ),
          hint: 'Repère chaque conjonction : elle te dit si le verbe est à l’indicatif ou au subjonctif.',
          etapes: [
            'Repère la conjonction de chaque phrase.',
            'Pour le subjonctif passé, cherche l’auxiliaire au subjonctif présent et le participe passé.',
            'Écris chaque verbe au mode et au temps demandés.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 3. Conditionnel : temps et mode ─────────────────────────

const TEMPS_RECONNUS = ['conditionnel présent', 'conditionnel passé', 'futur simple', 'plus-que-parfait'] as const;
type TempsReconnu = (typeof TEMPS_RECONNUS)[number];
const TEMPS_ID: Readonly<Record<TempsReconnu, 'cond-present' | 'cond-passe' | 'ind-futur' | 'ind-pqp'>> = {
  'conditionnel présent': 'cond-present',
  'conditionnel passé': 'cond-passe',
  'futur simple': 'ind-futur',
  'plus-que-parfait': 'ind-pqp',
};
const MARQUE_TEMPS: Readonly<Record<TempsReconnu, string>> = {
  'conditionnel présent': 'il s’écrit en un seul mot, avec -rais, -rait, -rions, -riez, -raient',
  'conditionnel passé': 'il s’écrit en deux mots : « aurais », « aurait »… ou « serais »… et un participe passé',
  'futur simple': 'il s’écrit en un seul mot, avec -rai, -ras, -ra, -rons, -rez, -ront',
  'plus-que-parfait': 'il s’écrit en deux mots : « avais », « avait »… ou « étais »… et un participe passé',
};

function siDraft(rng: Rng, r: PhraseSi, compose: boolean): QuestionDraft {
  const cible = compose ? 'cond-passe' : 'cond-present';
  const juste = texteForme(r.verbe, cible, r.p);
  const autres: readonly (readonly [string, string])[] = compose
    ? [
        [
          texteForme(r.verbe, 'ind-pqp', r.p),
          'C’est le plus-que-parfait : il se trouve déjà dans la proposition en « si ». La suite prend le conditionnel passé.',
        ],
        [
          texteForme(r.verbe, 'cond-present', r.p),
          'C’est le conditionnel présent : l’hypothèse est au plus-que-parfait, donc la suite est au conditionnel passé.',
        ],
      ]
    : [
        [
          texteForme(r.verbe, 'ind-futur', r.p),
          'C’est le futur simple. Avec « si » et l’imparfait, la suite est au conditionnel présent.',
        ],
        [
          texteForme(r.verbe, 'ind-imparfait', r.p),
          'C’est l’imparfait, déjà employé après « si ». La suite est au conditionnel présent.',
        ],
      ];
  return saisie(avecOuSansAccents(juste), autres, {
    prompt: `Écris le verbe « ${r.verbe} » au conditionnel ${compose ? 'passé' : 'présent'} pour compléter la phrase.`,
    figure: texte([`${r.debut} ${r.sujet}${r.sujet.endsWith('’') ? '' : ' '}… ${r.fin}`], 'La phrase'),
    hint: compose
      ? 'L’hypothèse est au plus-que-parfait : cherche le temps composé qui lui répond.'
      : 'L’hypothèse est à l’imparfait : cherche le temps qui lui répond.',
    etapes: compose
      ? [
          'Repère le temps de la proposition en « si » : le plus-que-parfait.',
          'Mets l’auxiliaire au conditionnel présent, avec le bon sujet.',
          'Ajoute le participe passé du verbe.',
        ]
      : [
          'Repère le temps de la proposition en « si » : l’imparfait.',
          'Cherche les terminaisons -rais, -rait, -rions, -riez, -raient.',
          'Vérifie que le verbe s’accorde avec son sujet.',
        ],
  });
}

function conditionnelDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const v = rng.pick(VERBES_COND);
      const p = rng.int(0, 5);
      const [cond, fut, imp] = [
        sujetForme(p, texteForme(v, 'cond-present', p)),
        sujetForme(p, texteForme(v, 'ind-futur', p)),
        sujetForme(p, texteForme(v, 'ind-imparfait', p)),
      ] as const;
      return qcm(
        rng,
        cond,
        [
          [fut, 'Cette forme est au futur simple : le « r » est suivi de -ai, -as, -a, -ons, -ez, -ont.'],
          [imp, 'Cette forme est à l’imparfait : elle n’a pas le « r » du conditionnel avant la terminaison.'],
        ],
        {
          prompt: 'Choisis la forme qui est au conditionnel présent.',
          hint: 'Le conditionnel présent s’entend avec -rais, -rait, -rions, -riez, -raient.',
          etapes: [
            'Regarde la fin de chaque forme.',
            'Écarte la forme en -rai, -ras, -ra, -rons, -rez, -ront : c’est le futur.',
            'Écarte la forme sans « r » avant la terminaison : c’est l’imparfait.',
          ],
        },
      );
    }
    case 2: {
      if (rng.int(0, 1) === 0) {
        return qcm(
          rng,
          'l’indicatif',
          [
            ['le subjonctif', 'Le subjonctif a ses propres formes, comme « que je vienne », « qu’il fasse ».'],
            ['l’impératif', 'L’impératif sert à donner un ordre : « viens ! », « faites ! ».'],
            ['l’infinitif', 'L’infinitif ne se conjugue pas : « venir », « faire ».'],
          ],
          {
            prompt: 'Choisis le mode dont le conditionnel est un temps.',
            hint: 'Le futur, l’imparfait et le conditionnel appartiennent au même mode.',
            etapes: [
              'Rappelle-toi les modes : indicatif, subjonctif, impératif, infinitif.',
              'Compare « je viendrais » avec « je viendrai » et « je venais ».',
              'Cherche le mode que ces trois temps ont en commun.',
            ],
          },
        );
      }
      const v = rng.pick(VERBES_AVOIR);
      const p = rng.int(0, 5);
      const temps = rng.pick(TEMPS_RECONNUS);
      const f = sujetForme(p, texteForme(v, TEMPS_ID[temps], p));
      return qcm(
        rng,
        temps,
        TEMPS_RECONNUS.filter((t) => t !== temps).map(
          (t) => [t, `Ce n’est pas le ${t} : ${MARQUE_TEMPS[t]}.`] as const,
        ),
        {
          prompt: `Choisis le temps de la forme « ${f} ».`,
          hint: 'Compte les mots, puis regarde la terminaison ou l’auxiliaire.',
          etapes: [
            'Compte les mots du verbe : un seul, ou auxiliaire et participe ?',
            'Pour un seul mot, regarde la terminaison : -rais… ou -rai…',
            'Pour deux mots, regarde le temps de l’auxiliaire.',
          ],
        },
      );
    }
    case 3:
      return siDraft(rng, rng.pick(SI_PRESENT), false);
    case 4:
      return siDraft(rng, rng.pick(SI_PASSE), true);
    case 5: {
      const c = rng.pick(CONDITIONNELS);
      const valeurs = Object.keys(NOM_VALEUR_COND) as ValeurCond[];
      return completer(
        [
          aChoisir('Temps :', ['conditionnel présent', 'conditionnel passé'] satisfies TempsCond[], c.temps),
          aChoisir('Valeur :', rng.shuffle(valeurs.map((x) => NOM_VALEUR_COND[x])), NOM_VALEUR_COND[c.valeur]),
        ],
        {
          prompt: `Lis la phrase. Pour le verbe « ${c.verbe} », choisis son temps, puis sa valeur.`,
          figure: texte([c.phrase], 'La phrase'),
          hint:
            c.valeur === 'futur'
              ? 'Cherche le temps du verbe qui précède : le conditionnel peut dire un futur vu depuis le passé.'
              : 'Cherche l’indice dans la phrase : « si », « selon », une demande polie ou un jeu.',
          etapes: [
            'Compte les mots du verbe : un seul pour le présent, deux pour le passé.',
            'Cherche l’indice qui donne la valeur : « si », « selon », « s’il vous plaît », un verbe au passé…',
            'Rappelle-toi : le futur dans le passé est une valeur temporelle, les autres sont modales.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 4. Valeurs aspectuelles et temporelles ─────────────────────────

const pourquoiValeur = (id: ValeurId): string => `Ce n’est pas ${VALEURS_TEMPS[id].nom} : ${VALEURS_TEMPS[id].indice}.`;
const ligneAutre = (rng: Rng, id: ValeurId) => rng.pick(LIGNES_TEMPS.filter((x) => x.valeur === id));

/** Quatre valeurs : la bonne d'abord, puis celles du même temps, puis d'autres. */
function valeursProches(rng: Rng, id: ValeurId, n: number): ValeurId[] {
  const meme = VALEUR_IDS.filter((x) => x !== id && VALEURS_TEMPS[x].temps === VALEURS_TEMPS[id].temps);
  const reste = VALEUR_IDS.filter((x) => x !== id && !meme.includes(x));
  return [...rng.shuffle(meme), ...rng.shuffle(reste)].slice(0, n);
}

const ASPECTS: Readonly<Record<'borné' | 'non borné', readonly string[]>> = {
  borné: ['borné', 'bornée', 'aspect borné', 'action bornée'],
  'non borné': ['non borné', 'non-borné', 'non bornée', 'non-bornée', 'aspect non borné', 'action non bornée'],
};

function valeursDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const [a, b, c] = jeu(rng, VALEUR_IDS, 3) as [ValeurId, ValeurId, ValeurId];
      const bonne = ligneAutre(rng, a);
      const un = ligneAutre(rng, b);
      const deux = ligneAutre(rng, c);
      const why = (x: typeof un) => `Ici, le verbe « ${x.verbe} » ${VALEURS_TEMPS[x.valeur].consigne}.`;
      return qcm(
        rng,
        bonne.phrase,
        [
          [un.phrase, why(un)],
          [deux.phrase, why(deux)],
        ],
        {
          prompt: `Choisis la phrase où le verbe ${VALEURS_TEMPS[a].consigne}.`,
          hint: 'Cherche dans chaque phrase le verbe et le mot qui précise le moment : date, « depuis », « chaque »…',
          etapes: [
            'Repère le verbe de chaque phrase et son temps.',
            'Cherche l’indice de la valeur demandée dans la phrase.',
          ],
        },
      );
    }
    case 2: {
      const r = rng.pick(LIGNES_TEMPS);
      const autres = valeursProches(rng, r.valeur, 3);
      return qcm(
        rng,
        VALEURS_TEMPS[r.valeur].nom,
        autres.map((x) => [VALEURS_TEMPS[x].nom, pourquoiValeur(x)] as const),
        {
          prompt: `Quelle est la valeur du verbe « ${r.verbe} » dans la phrase ?`,
          figure: texte([r.phrase], 'La phrase'),
          hint: 'Repère le temps du verbe, puis le mot de la phrase qui précise le moment.',
          etapes: [
            'Repère le temps du verbe.',
            'Cherche le mot qui précise le moment : une date, « depuis », « chaque », « dans cinq minutes »…',
            'Choisis la valeur que cet indice annonce.',
          ],
        },
      );
    }
    case 3: {
      const ids = VALEUR_IDS.filter((x) => VALEURS_TEMPS[x].aspect !== undefined);
      const r = ligneAutre(rng, rng.pick(ids));
      const aspect = VALEURS_TEMPS[r.valeur].aspect ?? 'borné';
      const autre = aspect === 'borné' ? 'non borné' : 'borné';
      return saisie(
        ASPECTS[aspect].flatMap((x) => avecOuSansAccents(x)),
        [
          [
            at(ASPECTS[autre], 0),
            aspect === 'borné'
              ? 'Le passé simple montre l’action en entier, avec son début et sa fin : elle est bornée.'
              : 'L’imparfait montre l’action en train de se dérouler, sans ses limites : elle n’est pas bornée.',
          ],
        ],
        {
          prompt: `Observe le verbe « ${r.verbe} ». Écris « borné » si l’action est vue en entier, avec son début et sa fin, ou « non borné » si elle est vue en train de se dérouler.`,
          figure: texte([r.phrase], 'La phrase'),
          hint: 'Repère le temps du verbe : il montre l’action en entier ou en cours.',
          etapes: [
            'Repère le temps du verbe : passé simple ou imparfait.',
            'Retiens : le passé simple montre l’action en entier, avec un début et une fin.',
            'Retiens : l’imparfait montre l’action en train de se dérouler, sans limites.',
          ],
        },
      );
    }
    case 4: {
      const r = rng.pick(LIGNES_TEMPS);
      const autres = valeursProches(rng, r.valeur, 3);
      return completer(
        [
          aChoisir('Temps :', rng.shuffle(TEMPS_SIMPLES), VALEURS_TEMPS[r.valeur].temps),
          aChoisir(
            'Valeur :',
            rng.shuffle([r.valeur, ...autres].map((x) => VALEURS_TEMPS[x].nom)),
            VALEURS_TEMPS[r.valeur].nom,
          ),
        ],
        {
          prompt: `Lis la phrase. Pour le verbe « ${r.verbe} », choisis le temps, puis la valeur.`,
          figure: texte([r.phrase], 'La phrase'),
          hint: 'Trouve d’abord le temps du verbe, puis l’indice de la valeur dans la phrase.',
          etapes: [
            'Repère le temps du verbe : une forme simple ou composée ?',
            'Cherche l’indice dans la phrase : date, « depuis », « chaque », « soudain »…',
            'Choisis la valeur que cet indice annonce pour ce temps.',
          ],
        },
      );
    }
    case 5: {
      const p = rng.pick(PASSAGES_TEMPS);
      return completer(
        p.lignes.map((x, k) =>
          aChoisir(
            `Ligne ${k + 1}, « ${x.verbe} » :`,
            rng.shuffle([x.valeur, ...valeursProches(rng, x.valeur, 3)].map((id) => VALEURS_TEMPS[id].nom)),
            VALEURS_TEMPS[x.valeur].nom,
          ),
        ),
        {
          prompt: 'Lis le texte. Pour chaque verbe indiqué, choisis la valeur du temps employé.',
          figure: texte(
            p.lignes.map((x, k) => `${k + 1}. ${x.phrase}`),
            p.titre,
          ),
          hint: 'Repère le temps de chaque verbe, puis le mot de la ligne qui précise le moment.',
          etapes: [
            'Lis le texte en entier pour comprendre la situation.',
            'Repère, ligne par ligne, le temps du verbe demandé.',
            'Cherche l’indice de la valeur : « autrefois », « soudain », « depuis »…',
          ],
        },
      );
    }
  }
}

// ───────────────────────── Notions ─────────────────────────

const verbesDe = (...listes: readonly (readonly { readonly verbe: Verbe }[])[]): Verbe[] => [
  ...new Set(listes.flatMap((l) => l.map((x) => x.verbe))),
];

export const F3_VOIX_MODES: readonly Skill[] = [
  notion3e({
    id: 'f3-voix-active-passive',
    title: 'La voix active et la voix passive',
    memo: [
      'À la **voix active**, le sujet fait l’action ; à la **voix passive**, il la subit.',
      'Le verbe passif s’écrit avec être, au temps du verbe actif, et un participe passé accordé avec le sujet.',
      'Le **complément d’agent**, introduit par « par » ou « de », dit qui fait l’action.',
    ],
    faits: faitsVoixModes3e(
      'v3-programme',
      'v3-passif-2020',
      'f4-passive-sens',
      'f4-passive-formes',
      'f4-passive-complement',
      'f4-passive-transitif',
      'f4-participe-emploi',
    ),
    sens: SENS_VOIX_MODES_3E.voix,
    generate: voixDraft,
  }),
  notion3e({
    id: 'f3-subjonctif-conjonctions',
    title: 'Le subjonctif après certaines conjonctions',
    memo: [
      'Après avant que, afin que, jusqu’à ce que, quoique et bien que, le verbe se met au **subjonctif**.',
      'Après « parce que », on garde l’indicatif.',
      'Exemple : Je rentrerai avant que la nuit soit tombée.',
    ],
    faits: [
      ...faitsVoixModes3e(
        'v3-programme',
        'v3-avant-que',
        'v3-afin-que',
        'v3-afin-que-exemple',
        'v3-jusqua-ce-que',
        'v3-quoique',
        'v3-concession',
        'v3-bien-que-exemple',
        'v3-cause',
        'v3-parce-que-exemple',
        'v3-comparaison',
        'v3-comme-exemple',
      ),
      ...faitsVerbes(verbesDe(SUBJONCTIFS, INDICATIFS, PASSES)),
    ],
    sens: SENS_VOIX_MODES_3E.subjonctif,
    generate: subjonctifDraft,
  }),
  notion3e({
    id: 'f3-conditionnel-temps-mode',
    title: 'Le conditionnel : temps et mode',
    memo: [
      'Le **conditionnel** est un temps de l’indicatif : présent (je viendrais) ou passé (je serais venu).',
      'Il a une valeur temporelle : un futur vu depuis le passé, comme dans « Il disait qu’il viendrait ».',
      'Il a aussi des valeurs modales : hypothèse, information non confirmée, demande polie.',
    ],
    faits: [
      ...faitsVoixModes3e(
        'v3-conditionnel-programme',
        'cond-indicatif',
        'cond-futur-passe',
        'cond-hypothese',
        'f4-cp-irreel',
        'f4-cp-modele',
        'cond-eventualite',
        'cond-temporelle',
        'cond-attenuation',
      ),
      ...faitsVerbes([...new Set([...VERBES_COND, ...VERBES_AVOIR, ...verbesDe(SI_PRESENT, SI_PASSE)])]),
    ],
    sens: SENS_VOIX_MODES_3E.conditionnel,
    generate: conditionnelDraft,
  }),
  notion3e({
    id: 'f3-valeurs-aspect-temps',
    title: 'Les valeurs aspectuelles et temporelles des temps',
    memo: [
      'Un temps a des **valeurs** : le sens qu’il prend dans la phrase.',
      'L’imparfait montre une durée, une description ou une répétition ; le passé simple montre l’action en entier.',
      'Le présent peut dire une vérité générale, un futur proche ou raconter le passé ; le passé composé montre une action achevée.',
    ],
    faits: faitsVoixModes3e(
      'v3-programme',
      'v3-valeurs-2020',
      'aspect-borne',
      'vt-valeurs',
      'vt-present-verite',
      'vt-futur-proche',
      'vt-present-narration',
      'vt-imparfait-roles',
      'vt-ps-totalite',
      'vt-pc-lien',
    ),
    sens: SENS_VOIX_MODES_3E.valeurs,
    generate: valeursDraft,
  }),
];
