import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import {
  aChoisir,
  aEcrire,
  bullesLignes,
  completer,
  ecritures,
  qcm,
  saisie,
  sansPoint,
  texte,
} from './grammaire-5e-outils.ts';
import { groupeEcrit, notion4e } from './grammaire-4e-outils.ts';
import { at, pickN } from './outils.ts';
import {
  AUTRES_QUE,
  CONJONCTIVES,
  CONJONCTIVES_PIEGES,
  DIRECTES,
  ENUMERATIONS,
  FAUTIFS,
  HYPOTHESES,
  IMBRIQUEES,
  INDIRECTES,
  LIEES,
  PASSAGES,
  PHRASES_QUE,
  RELATIVES,
  RELATIVES_ELOIGNEES,
  SENS_SUBORDINATION_4E,
  SUBORDONNEE_APRES,
  SUBORDONNEE_AVANT,
  SUBORDONNEE_INSEREE,
  faitsSubordination4e,
  type Complexe,
  type Indirecte,
  type Relative,
} from './subordination-4e.donnees.ts';

/**
 * Chapitre « La subordination » (4e). Programme de français du cycle 4 (BO n° 10 de 2026), quatrième :
 * « Comprendre ce qu’est une phrase pour mieux lire et mieux écrire ».
 */

// ───────────────────────── 1. Principale et subordonnée ─────────────────────────

const reperer = (c: Complexe) => [
  `Repère le mot qui introduit une proposition : « ${c.mot} ».`,
  `Enlève « ${c.subordonnee} » : il reste « ${c.principale} », qui tient seule.`,
];

function principaleDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const c = rng.pick(SUBORDONNEE_APRES);
      return qcm(
        rng,
        c.subordonnee,
        [
          [c.principale, 'C’est la principale : la subordonnée dépend d’elle.'],
          [c.groupe, 'Ce groupe n’a pas de verbe conjugué : ce n’est pas une proposition.'],
        ],
        {
          prompt: `Choisis la proposition subordonnée de « ${c.phrase} »`,
          hint: 'Cherche la proposition qui commence par un mot subordonnant.',
          etapes: reperer(c),
        },
      );
    }
    case 2: {
      const c = rng.pick(SUBORDONNEE_AVANT);
      const sans = c.subordonnee.slice(c.mot.length).trim();
      return qcm(
        rng,
        c.principale,
        [
          [c.subordonnee, 'C’est la subordonnée : elle commence par le mot subordonnant.'],
          [sans, 'Ces mots appartiennent à la subordonnée, qui garde son mot subordonnant.'],
          [c.groupe, 'Ce groupe n’a pas de verbe conjugué : la principale est plus longue.'],
        ],
        {
          prompt: `Quelle est la proposition principale de « ${c.phrase} » ?`,
          hint: 'La place ne compte pas : la principale peut venir en second.',
          etapes: reperer(c),
        },
      );
    }
    case 3: {
      const c = rng.pick([...SUBORDONNEE_APRES, ...SUBORDONNEE_AVANT]);
      return saisie(
        groupeEcrit(c.subordonnee),
        [
          [c.principale, 'C’est la principale : cherche la proposition qui dépend d’elle.'],
          [c.subordonnee.slice(c.mot.length).trim(), 'Garde le mot subordonnant : il fait partie de la subordonnée.'],
          [c.mot, 'Écris la proposition entière, pas seulement son premier mot.'],
        ],
        {
          prompt: 'Écris la proposition subordonnée de cette phrase.',
          figure: texte([c.phrase]),
          hint: 'La subordonnée commence par un mot subordonnant et contient un verbe.',
          etapes: reperer(c),
        },
      );
    }
    case 4: {
      const c = rng.pick(SUBORDONNEE_INSEREE);
      // La virgule restée après le retrait de la subordonnée n’est pas la compétence travaillée.
      const entre = `, ${c.subordonnee},`;
      const avecVirgule = c.phrase.includes(entre) ? [c.phrase.replace(entre, ',')] : [];
      return saisie(
        ecritures(c.principale, `${c.principale}.`, ...avecVirgule),
        [
          [c.subordonnee, 'C’est la subordonnée : écris ce qui reste autour d’elle.'],
          [c.phrase, 'Retire la subordonnée avant d’écrire la principale.'],
        ],
        {
          prompt: 'Écris la proposition principale : ses deux morceaux, à la suite, sans la subordonnée.',
          figure: texte([c.phrase]),
          hint: 'La subordonnée s’est glissée au milieu de la principale.',
          etapes: reperer(c),
        },
      );
    }
    default: {
      const p = rng.pick(IMBRIQUEES);
      return completer(
        [
          aEcrire('Verbe conjugué de la principale :', p.verbe),
          aChoisir('La subordonnée citée dépend de :', ['la principale', 'l’autre subordonnée'], p.dependDe),
          aEcrire('Groupe nominal qu’elle complète :', ...p.appui),
        ],
        {
          prompt: `Observe la phrase, puis la subordonnée « ${p.seconde} ».`,
          figure: texte([p.phrase]),
          hint: 'Trouve le nom que la subordonnée citée complète, puis sa proposition.',
          etapes: [
            `Repère les deux subordonnées : « ${p.premiere} » et « ${p.seconde} ».`,
            `Prends le verbe conjugué qui reste hors d’elles : « ${p.verbe} ».`,
            `Cherche le nom complété : « ${p.appui[0]} », puis vois dans quelle proposition il se trouve.`,
          ],
        },
      );
    }
  }
}

// ───────────────────────── 2. Subordonnée relative ─────────────────────────

const etapesRelative = (r: Relative) => [
  `Repère le pronom relatif : « ${r.pronom} ».`,
  `Regarde le nom placé juste avant, repris par ce pronom : « ${r.antecedent[0]} ».`,
];

function relativeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const r = rng.pick(RELATIVES);
      return qcm(
        rng,
        r.relative,
        [
          [r.autres[0], 'Ce groupe n’a ni pronom relatif ni verbe conjugué.'],
          [r.antecedent[0], 'C’est le groupe repris par le pronom : la relative vient après.'],
        ],
        {
          prompt: `Choisis la proposition relative de « ${r.phrase} »`,
          hint: 'La relative commence par un pronom relatif.',
          etapes: [
            `Repère le pronom relatif : « ${r.pronom} ».`,
            'Prends ce pronom, puis le verbe et les mots qui en dépendent.',
          ],
        },
      );
    }
    case 2: {
      const r = rng.pick(RELATIVES);
      return qcm(
        rng,
        r.antecedent[0],
        r.autres.map(
          (a) => [a, `« ${r.pronom} » ne reprend pas « ${a} » : regarde le nom juste avant le pronom.`] as const,
        ),
        {
          prompt: `Dans « ${r.phrase} », quel est l’antécédent de « ${r.pronom} » ?`,
          hint: 'Regarde le groupe nominal que le pronom permet de ne pas répéter.',
          etapes: etapesRelative(r),
        },
      );
    }
    case 3: {
      const r = rng.pick([...RELATIVES, ...RELATIVES_ELOIGNEES]);
      const sans = r.relative.slice(r.pronom.length).trim();
      return saisie(
        groupeEcrit(r.relative),
        [
          [sans, 'Écris aussi le pronom relatif : il ouvre la proposition.'],
          [r.pronom, 'Écris la proposition entière, avec son verbe.'],
          [r.antecedent[0], 'C’est l’antécédent : il reste hors de la relative.'],
        ],
        {
          prompt: 'Écris la proposition subordonnée relative de cette phrase.',
          figure: texte([r.phrase]),
          hint: 'Pars du pronom relatif et va jusqu’au dernier mot qui dépend de son verbe.',
          etapes: [
            `Repère le pronom relatif : « ${r.pronom} ».`,
            `Prends son verbe et ce qui en dépend : « ${r.relative} ».`,
          ],
        },
      );
    }
    case 4: {
      const r = rng.pick(RELATIVES_ELOIGNEES);
      return saisie(
        r.antecedent.flatMap((a) => ecritures(a)),
        [
          [r.autres[0], 'Ce nom est le plus proche, mais le verbe de la relative ne lui convient pas.'],
          [r.pronom, 'C’est le pronom : écris le groupe qu’il reprend.'],
        ],
        {
          prompt: `Écris l’antécédent du pronom relatif « ${r.pronom} ».`,
          figure: texte([r.phrase]),
          hint: 'Le nom voisin trompe parfois : vérifie l’accord dans la relative.',
          etapes: [
            `Regarde l’accord dans « ${r.relative} ».`,
            `Compare avec chaque nom : seul « ${r.antecedent[0]} » convient pour l’accord.`,
          ],
        },
      );
    }
    default: {
      const lignes = [...pickN(rng, RELATIVES, 2), rng.pick(RELATIVES_ELOIGNEES)];
      const melange = rng.shuffle(lignes);
      return completer(
        melange.map((r, i) => aEcrire(`Ligne ${i + 1}, antécédent de « ${r.pronom} » :`, ...r.antecedent)),
        {
          prompt: 'Lis le texte. Écris l’antécédent du pronom relatif de chaque ligne.',
          figure: texte(melange.map((r) => r.phrase)),
          hint: 'Pour chaque ligne, vérifie le sens et l’accord.',
          etapes: bullesLignes(
            melange.map((r) =>
              RELATIVES.includes(r)
                ? `juste avant « ${r.pronom} », on trouve « ${r.antecedent[0]} »`
                : `l’accord désigne « ${r.antecedent[0]} »`,
            ),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 3. Subordonnée conjonctive ─────────────────────────

const ROLES_QUE = ['conjonction de subordination', 'pronom relatif'] as const;

function conjonctiveDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const c = rng.pick(CONJONCTIVES);
      const principale = `${c.sujet} ${c.verbe}`;
      return qcm(
        rng,
        c.conjonctive,
        [
          [principale, 'C’est le début de la principale, qui attend un complément.'],
          [c.sujet, 'Ce groupe est le sujet de la principale, sans verbe.'],
        ],
        {
          prompt: `Choisis la subordonnée conjonctive de « ${c.phrase} »`,
          hint: 'Cherche la conjonction qui ouvre une seconde proposition.',
          etapes: [
            `Repère le verbe de la principale : « ${c.verbe} ».`,
            `Trouve « que » juste après : il ouvre « ${c.conjonctive} ».`,
          ],
        },
      );
    }
    case 2: {
      const bon = rng.pick(PHRASES_QUE.filter((p) => p.role === 'conjonction de subordination'));
      const relatif = rng.pick(PHRASES_QUE.filter((p) => p.role === 'pronom relatif'));
      const autres = pickN(rng, AUTRES_QUE, 2);
      return qcm(
        rng,
        bon.phrase,
        [[relatif.phrase, `Ici, « que » reprend « ${relatif.avant} » : c’est un pronom relatif.`], ...autres],
        {
          prompt: 'Dans quelle phrase « que » introduit-il une subordonnée conjonctive ?',
          hint: 'La conjonction suit souvent un verbe et ne reprend aucun nom.',
          etapes: [
            `Regarde le mot placé avant « que » : dans la bonne phrase, c’est « ${bon.avant} », un verbe.`,
            'Vérifie que « que » ne reprend aucun nom et ne compare rien.',
          ],
        },
      );
    }
    case 3: {
      const c = rng.pick(CONJONCTIVES);
      return saisie(
        groupeEcrit(c.conjonctive),
        [
          [c.conjonctive.slice(4), 'Écris aussi la conjonction « que » : elle fait partie de la subordonnée.'],
          [`${c.sujet} ${c.verbe}`, 'C’est la principale, privée de son complément.'],
        ],
        {
          prompt: 'Écris la subordonnée conjonctive de cette phrase.',
          figure: texte([c.phrase]),
          hint: 'Pars de la conjonction et va jusqu’au bout de la proposition.',
          etapes: [
            `Repère le verbe de la principale : « ${c.verbe} ».`,
            `Remplace la suite par « cela » : « ${c.sujet} ${c.verbe} cela ».`,
            'Recopie les mots que « cela » vient de remplacer.',
          ],
        },
      );
    }
    case 4: {
      const c = rng.pick(CONJONCTIVES_PIEGES);
      return saisie(
        groupeEcrit(c.conjonctive),
        [
          [c.relative, 'C’est une relative : son « que » reprend un nom.'],
          [c.conjonctive.slice(4), 'Écris aussi la conjonction « que ».'],
        ],
        {
          prompt: 'La phrase contient deux fois « que ». Écris la subordonnée conjonctive en entier.',
          figure: texte([c.phrase]),
          hint: 'Un seul « que » suit directement un verbe et ne reprend aucun nom.',
          etapes: [
            `Écarte « ${c.relative} » : ce « que » reprend un nom.`,
            `Cherche le « que » qui complète le verbe « ${c.verbe} ».`,
          ],
        },
      );
    }
    default: {
      // Deux phrases à deux « que », puis la subordonnée de la seconde à écrire (la tâche du niveau 4).
      const lignes = pickN(rng, CONJONCTIVES_PIEGES, 2);
      const seconde = at(lignes, 1);
      return completer(
        [
          ...lignes.flatMap((c, i) => {
            const relativeDAbord = c.phrase.indexOf(c.relative) <= c.phrase.indexOf(c.conjonctive);
            const roles = relativeDAbord ? [...ROLES_QUE].reverse() : ROLES_QUE;
            return [
              aChoisir(`Ligne ${i + 1}, premier « que » :`, ROLES_QUE, at(roles, 0)),
              aChoisir(`Ligne ${i + 1}, second « que » :`, ROLES_QUE, at(roles, 1)),
            ];
          }),
          aEcrire('Subordonnée conjonctive de la ligne 2, en entier :', ...groupeEcrit(seconde.conjonctive)),
        ],
        {
          prompt: 'Lis le texte. Analyse chaque « que », puis écris la subordonnée demandée.',
          figure: texte(lignes.map((c) => c.phrase)),
          hint: 'Pour chaque « que », demande-toi s’il reprend un nom.',
          etapes: [
            ...lignes.map(
              (c, i) =>
                `${i === 0 ? 'Observe' : 'Compare'} la ligne ${i + 1} : dans « ${c.relative} », « que » reprend un nom.`,
            ),
            `Vérifie que l’autre « que » complète un verbe : « ${at(lignes, 0).verbe} », puis « ${seconde.verbe} ».`,
          ],
        },
      );
    }
  }
}

// ───────────────────────── 4. Interrogative indirecte ─────────────────────────

const NOM_PORTEE = {
  totale: 'interrogative indirecte totale',
  partielle: 'interrogative indirecte partielle',
} as const;
const preuve = (x: Indirecte) =>
  x.portee === 'totale'
    ? `Pose la question directe : « ${x.directe} » On répond par oui ou par non.`
    : `Pose la question directe : « ${x.directe} » Oui ou non ne suffit pas.`;

function interrogativeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const x = rng.pick(INDIRECTES);
      return qcm(
        rng,
        x.phrase,
        [
          [rng.pick(DIRECTES), 'C’est une question directe : elle finit par un point d’interrogation.'],
          [rng.pick(HYPOTHESES).phrase, 'Ici, « si » pose une condition : personne ne questionne.'],
        ],
        {
          prompt: 'Quelle phrase contient une interrogation indirecte ?',
          hint: 'La question est rapportée dans une subordonnée, sans point d’interrogation.',
          etapes: [
            'Écarte la phrase qui finit par un point d’interrogation.',
            `Cherche la question rapportée, et non une condition : « ${x.subordonnee} ».`,
          ],
        },
      );
    }
    case 2: {
      const hypothese = rng.int(0, 3) === 0;
      const x = rng.pick(INDIRECTES);
      const h = rng.pick(HYPOTHESES);
      const choix = [NOM_PORTEE.totale, NOM_PORTEE.partielle, 'subordonnée de condition', 'question directe'];
      const bon = hypothese ? 'subordonnée de condition' : NOM_PORTEE[x.portee];
      const why: Readonly<Record<string, string>> = {
        [NOM_PORTEE.totale]: 'Une interrogation totale pose une question à réponse oui ou non : pas ici.',
        [NOM_PORTEE.partielle]: 'Une interrogation partielle porte sur un élément : lieu, moment, personne.',
        'subordonnée de condition': 'Une condition ne demande rien : elle dit à quelle condition un fait a lieu.',
        'question directe': 'Une question directe finit par un point d’interrogation.',
      };
      const sub = hypothese ? h.subordonnee : x.subordonnee;
      return qcm(
        rng,
        bon,
        choix.filter((c) => c !== bon).map((c) => [c, why[c] ?? ''] as const),
        {
          prompt: `Dans « ${hypothese ? h.phrase : x.phrase} », qu’est-ce que « ${sub} » ?`,
          hint: 'Demande-toi si quelqu’un cherche une réponse, et laquelle.',
          etapes: hypothese
            ? [
                `Cherche un verbe qui demande ou ignore : la phrase n’en contient pas.`,
                `Retiens que « ${sub} » fixe une condition.`,
              ]
            : [`Repère le mot qui introduit la subordonnée : « ${x.mot} ».`, preuve(x)],
        },
      );
    }
    case 3: {
      const x = rng.pick(INDIRECTES);
      return saisie(
        groupeEcrit(x.subordonnee),
        [
          [x.subordonnee.slice(x.mot.length).trim(), 'Écris aussi le mot qui introduit la question.'],
          [x.directe, 'C’est la question directe : recopie la subordonnée de la phrase.'],
          [x.mot, 'Écris toute la subordonnée, avec son verbe.'],
        ],
        {
          prompt: 'Écris la subordonnée interrogative indirecte de cette phrase.',
          figure: texte([x.phrase]),
          hint: 'Elle suit un verbe qui demande, cherche ou ignore.',
          etapes: [`Repère le mot qui introduit la question : « ${x.mot} ».`, preuve(x)],
        },
      );
    }
    case 4: {
      const p = rng.pick(PASSAGES);
      return saisie(
        ecritures(p.fin, `${p.fin}.`, `Je te demande ${p.fin}`, `Je te demande ${p.fin}.`),
        [
          [p.inversee, 'Remets le sujet devant le verbe : l’interrogation indirecte n’a pas d’inversion.'],
          [sansPoint(p.directe.replace(/ \?$/, '')), 'Transforme la question en subordonnée, sans inversion.'],
          [`${p.fin} ?`, 'Retire le point d’interrogation.'],
        ],
        {
          prompt: 'Transforme la question. Écris la fin de la phrase après « Je te demande ».',
          figure: texte([`Question : ${p.directe}`, 'Je te demande …'], 'La question à rapporter'),
          hint:
            p.portee === 'totale'
              ? 'Cette question appelle oui ou non : choisis le mot qui l’introduit, puis place le sujet.'
              : 'Garde le mot interrogatif, puis place le sujet devant le verbe.',
          etapes: [
            p.portee === 'totale'
              ? 'Commence par « si », car la réponse attendue est oui ou non.'
              : 'Garde le début interrogatif de la question.',
            'Place le sujet devant le verbe et enlève le point d’interrogation.',
          ],
        },
      );
    }
    default: {
      const t = rng.pick(INDIRECTES.filter((x) => x.portee === 'totale'));
      const p = rng.pick(INDIRECTES.filter((x) => x.portee === 'partielle'));
      const h = rng.pick(HYPOTHESES);
      const lignes = rng.shuffle([
        { phrase: t.phrase, role: NOM_PORTEE.totale, raison: `« ${t.mot} » attend oui ou non` },
        { phrase: p.phrase, role: NOM_PORTEE.partielle, raison: `« ${p.mot} » vise un élément précis` },
        { phrase: h.phrase, role: 'subordonnée de condition', raison: '« si » fixe une condition' },
      ]);
      const choix = [NOM_PORTEE.totale, NOM_PORTEE.partielle, 'subordonnée de condition'];
      return completer(
        [
          ...lignes.map((l, i) => aChoisir(`Ligne ${i + 1} :`, choix, l.role)),
          aEcrire('Mot qui introduit la question partielle :', p.mot, ...(p.mot === 'quel' ? ['quel chemin'] : [])),
        ],
        {
          prompt: 'Lis le texte. Analyse la subordonnée de chaque ligne.',
          figure: texte(lignes.map((l) => l.phrase)),
          hint: 'Un même mot peut poser une condition ou introduire une question.',
          etapes: bullesLignes(
            lignes.map((l) => l.raison),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 5. Point-virgule ─────────────────────────

const LIAISON = 'il sépare deux propositions liées par une idée';
const PARTIES = 'il sépare des parties qui ont déjà des virgules';
const MAL = 'il est mal placé';
const dernierMot = (t: string) => at(t.split(' '), t.split(' ').length - 1);
const phraseLiee = (l: { a: string; b: string }) => `${l.a} ; ${l.b}.`;
const phraseListe = (e: { debut: string; premiere: string; seconde: string }) =>
  `${e.debut} ${e.premiere} ; ${e.seconde}.`;

function pointVirguleDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const l = rng.pick(LIEES);
      const faux = pickN(rng, FAUTIFS, 2);
      return qcm(rng, phraseLiee(l), faux, {
        prompt: 'Choisis la phrase où le point-virgule est bien placé.',
        hint: 'De chaque côté, cherche des mots qui forment un tout.',
        etapes: [
          'Lis ce qui précède et ce qui suit le signe.',
          `Garde la phrase avec deux propositions : « ${l.a} » puis « ${l.b} ».`,
        ],
      });
    }
    case 2: {
      const liee = rng.int(0, 1) === 0;
      const phrase = liee ? phraseLiee(rng.pick(LIEES)) : phraseListe(rng.pick(ENUMERATIONS));
      const bon = liee ? LIAISON : PARTIES;
      const why: Readonly<Record<string, string>> = {
        [LIAISON]: 'Les deux côtés ne sont pas deux propositions : vérifie les verbes conjugués.',
        [PARTIES]: 'Ici, chaque côté forme une proposition entière avec son verbe.',
        'il termine la phrase': 'La phrase continue après lui, sans majuscule.',
        'il annonce des paroles': 'Aucune parole n’est rapportée : ce rôle revient aux deux-points.',
      };
      return qcm(
        rng,
        bon,
        Object.keys(why)
          .filter((r) => r !== bon)
          .map((r) => [r, why[r] ?? ''] as const),
        {
          prompt: 'Quel est le rôle du point-virgule dans cette phrase ?',
          figure: texte([phrase]),
          hint: 'Compte les verbes conjugués et regarde les virgules.',
          etapes: [
            liee
              ? 'Compte les verbes conjugués : il y en a un de chaque côté.'
              : 'Cherche les virgules : chaque côté en contient une.',
            liee
              ? 'Remarque que les deux propositions vont ensemble.'
              : 'Remarque qu’un seul verbe sert à toute la liste.',
          ],
        },
      );
    }
    case 3: {
      const l = rng.pick(LIEES);
      const mot = dernierMot(l.a);
      return saisie(
        [mot, mot.replace(/^l’/, '')].flatMap((m) => [m, `${m} ;`, `${m};`]).filter((m, i, a) => a.indexOf(m) === i),
        [
          [at(l.b.split(' '), 0), 'Le point-virgule se place avant ce mot : écris le mot qui précède.'],
          [dernierMot(l.b), 'La phrase se termine par un point, pas par un point-virgule.'],
        ],
        {
          prompt: 'Place le point-virgule : écris le mot juste avant lui.',
          figure: texte([`${l.a} ${l.b}.`], 'La phrase sans son point-virgule'),
          hint: 'Trouve où finit la première proposition.',
          etapes: [
            'Repère les verbes conjugués et leurs sujets.',
            `Sépare les propositions : la seconde commence à « ${at(l.b.split(' '), 0)} ».`,
          ],
        },
      );
    }
    case 4: {
      const e = rng.pick(ENUMERATIONS);
      const mot = dernierMot(e.premiere);
      const avantVirgule = at(e.premiere.split(','), 0);
      return saisie(
        [mot, `${mot} ;`, `${mot};`],
        [
          [dernierMot(avantVirgule), 'Une virgule suit déjà ce mot, à l’intérieur du premier groupe.'],
          [dernierMot(e.debut), 'Ce mot ouvre la liste : cherche la frontière entre les deux groupes.'],
        ],
        {
          prompt: 'La liste a deux groupes. Écris le mot après lequel placer le point-virgule.',
          figure: texte([`${e.debut} ${e.premiere} ${e.seconde}.`], 'La phrase sans son point-virgule'),
          hint: 'Chaque groupe contient déjà une virgule : trouve où le second commence.',
          etapes: [
            `Repère le premier objet de la liste et sa précision.`,
            `Cherche le début du second groupe : « ${e.seconde} ».`,
          ],
        },
      );
    }
    default: {
      const l = rng.pick(LIEES);
      const e = rng.pick(ENUMERATIONS);
      const [f] = rng.pick(FAUTIFS);
      const quatrieme =
        rng.int(0, 1) === 0
          ? { phrase: phraseLiee(rng.pick(LIEES.filter((x) => x !== l))), role: LIAISON }
          : { phrase: phraseListe(rng.pick(ENUMERATIONS.filter((x) => x !== e))), role: PARTIES };
      const lignes = rng.shuffle([
        { phrase: phraseLiee(l), role: LIAISON },
        { phrase: phraseListe(e), role: PARTIES },
        { phrase: f, role: MAL },
        quatrieme,
      ]);
      const court: Readonly<Record<string, string>> = {
        [LIAISON]: 'deux propositions entourent le signe',
        [PARTIES]: 'des virgules sont déjà là',
        [MAL]: 'des mots inséparables sont coupés',
      };
      return completer(
        lignes.map((x, i) => aChoisir(`Ligne ${i + 1} :`, [LIAISON, PARTIES, MAL], x.role)),
        {
          prompt: 'Relis ce texte. Juge le point-virgule de chaque ligne.',
          figure: texte(lignes.map((x) => x.phrase)),
          hint: 'Une ligne peut contenir une erreur.',
          etapes: bullesLignes(
            lignes.map((x) => court[x.role] ?? ''),
            2,
          ),
        },
      );
    }
  }
}

export const F4_SUBORDINATION: readonly Skill[] = [
  notion4e({
    id: 'f4-principale-subordonnee',
    title: 'Proposition principale et subordonnée',
    memo: [
      'La **proposition subordonnée** dépend de la **proposition principale**.',
      'Un **mot subordonnant** l’ouvre souvent : « Je sors quand il fait beau ».',
      'Une subordonnée peut en contenir une autre.',
    ],
    faits: faitsSubordination4e(
      'subordination-programme',
      'imbrication-programme',
      'subordonnee-definition',
      'subordonnant',
      'subordonnee-inclut',
      'proposition-academie',
      'conjonctions-histoire',
    ),
    sens: SENS_SUBORDINATION_4E.principale,
    generate: principaleDraft,
  }),
  notion4e({
    id: 'f4-subordonnee-relative',
    title: 'La subordonnée relative',
    memo: [
      'La **proposition relative** commence par un **pronom relatif** : qui, que, dont, où…',
      'Ce pronom reprend souvent un nom, son **antécédent** : « le vélo qui grince ».',
    ],
    faits: faitsSubordination4e(
      'fonctions-sub-programme',
      'relative-pronom',
      'antecedent',
      'relative-tlfi',
      'proverbe-relative',
    ),
    sens: SENS_SUBORDINATION_4E.relative,
    generate: relativeDraft,
  }),
  notion4e({
    id: 'f4-subordonnee-conjonctive',
    title: 'La subordonnée conjonctive',
    memo: [
      'La **subordonnée conjonctive** commence par la conjonction « que ».',
      'Elle complète souvent un verbe : « Je pense que tu as raison ».',
      'Ce « que » ne reprend aucun nom, à la différence du **pronom relatif**.',
    ],
    faits: faitsSubordination4e(
      'fonctions-sub-programme',
      'conjonctive',
      'completive-gn',
      'que-relatif',
      'que-histoire',
    ),
    sens: SENS_SUBORDINATION_4E.conjonctive,
    generate: conjonctiveDraft,
  }),
  notion4e({
    id: 'f4-interrogative-indirecte',
    title: 'La subordonnée interrogative indirecte',
    memo: [
      'L’**interrogation indirecte** est une question placée dans une subordonnée, sans point d’interrogation ni inversion.',
      '**Totale**, elle commence par « si » : « Je demande si tu viens ».',
      '**Partielle**, elle vise un élément avec « où », « quand », « qui »…',
    ],
    faits: faitsSubordination4e(
      'interrogative-programme',
      'indirecte',
      'totale',
      'partielle',
      'partielle-mots',
      'si-hypothese',
      'si-histoire',
    ),
    sens: SENS_SUBORDINATION_4E.interrogative,
    generate: interrogativeDraft,
  }),
  notion4e({
    id: 'f4-point-virgule',
    title: 'Le point-virgule',
    memo: [
      'Le **point-virgule** sépare des propositions unies par une idée : « Il pleut ; je rentre ».',
      'Il sépare aussi les parties d’une phrase qui ont déjà des virgules.',
    ],
    faits: faitsSubordination4e('point-virgule-programme', 'point-virgule', 'juxtaposition'),
    sens: SENS_SUBORDINATION_4E.pointVirgule,
    generate: pointVirguleDraft,
  }),
];
