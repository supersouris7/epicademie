import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import {
  AVEC_CC,
  COMPLETIVES,
  DESIGNE_EXPANSION,
  ECRITURES_FONCTION,
  ECRITURES_FONCTION_RELATIVE,
  FONCTIONS_COMPLETIVE,
  GROUPES_NOMINAUX,
  NOMS_FONCTION_RELATIVE,
  POURQUOI_EXPANSION,
  POURQUOI_FONCTION,
  POURQUOI_FONCTION_RELATIVE,
  PROVERBES,
  RAISON_FONCTION,
  RELATIVES_FONCTIONS,
  RELATIVES_QUE,
  SANS_CC,
  SENS_FONCTIONS_3E,
  TYPES_EXPANSION,
  type FonctionRelative,
} from './fonctions-3e.donnees.ts';
import { choisirValeur, faits3e, notion3e } from './grammaire-3e-outils.ts';
import { aChoisir, aEcrire, bullesLignes, completer, ecritures, qcm, saisie, texte } from './grammaire-5e-outils.ts';
import { at, pickN } from './outils.ts';

/**
 * Chapitre « Fonctions dans les structures complexes » (3e). Programme de français du cycle 4 (BO n° 10 de 2026),
 * troisième : « Connaitre les différents constituants d’une phrase ».
 */

const sansPoint = (t: string) => t.replace(/[.?!]$/, '');

// ───────────────────────── 1. Subordonnées complétives ─────────────────────────

const RELATIVE = 'relative : ce n’est pas une complétive';
const sansQue = (sub: string) => sub.replace(/^qu(e|’)\s*/i, '').trim();

function completiveDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const c = rng.pick(COMPLETIVES);
      return qcm(
        rng,
        c.sub,
        [
          [c.reste, 'C’est le reste de la principale : cherche la proposition introduite par « que ».'],
          [sansQue(c.sub), 'Garde la conjonction « que » : elle fait partie de la subordonnée.'],
        ],
        {
          prompt: `Choisis la subordonnée complétive de « ${c.phrase} »`,
          hint: 'Elle commence par la conjonction « que » et complète un mot de la phrase.',
          etapes: [
            'Repère la conjonction « que » : elle ouvre la subordonnée.',
            'Prends « que » et tout ce qui dépend de son verbe.',
          ],
        },
      );
    }
    case 2: {
      const c = rng.pick(COMPLETIVES);
      return choisirValeur(
        rng,
        c.fonction,
        { valeurs: FONCTIONS_COMPLETIVE, pourquoi: POURQUOI_FONCTION, nombre: 3 },
        {
          prompt: `Quelle est la fonction de la subordonnée « ${c.sub} » ?`,
          figure: texte([c.phrase]),
          hint: 'Essaie de la remplacer par « cela » et regarde sa place.',
          etapes: [c.preuve, 'Compare avec les fonctions proposées.'],
        },
      );
    }
    case 3: {
      const c = rng.pick(COMPLETIVES);
      return saisie(
        ecritures(c.sub),
        [
          [c.reste, 'C’est le reste de la principale : cherche la proposition introduite par « que ».'],
          [sansQue(c.sub), 'Écris aussi la conjonction « que » : elle ouvre la subordonnée.'],
        ],
        {
          prompt: 'Écris la subordonnée complétive de cette phrase.',
          figure: texte([c.phrase]),
          hint: 'Pars de la conjonction « que » et va jusqu’à la fin de la proposition.',
          etapes: [
            'Repère le mot « que » qui complète un mot de la principale.',
            'Prends « que » et tout ce qui dépend de son verbe.',
          ],
        },
      );
    }
    case 4: {
      const c = rng.pick(COMPLETIVES.filter((x) => x.fonction !== 'COD'));
      const autres = pickN(
        rng,
        FONCTIONS_COMPLETIVE.filter((f) => f !== c.fonction),
        2,
      );
      return saisie(
        [...ECRITURES_FONCTION[c.fonction]],
        autres.map((f) => [at(ECRITURES_FONCTION[f], 0), POURQUOI_FONCTION[f]] as const),
        {
          prompt: `Écris la fonction de la subordonnée « ${c.sub} ».`,
          figure: texte([c.phrase]),
          hint: 'Place-la dans la phrase et teste la manipulation qui convient.',
          etapes: [c.preuve, 'Compare avec les fonctions possibles.'],
        },
      );
    }
    default: {
      const fonctions = pickN(rng, FONCTIONS_COMPLETIVE, 3);
      const lignes = rng.shuffle([
        ...fonctions.map((f) => {
          const c = rng.pick(COMPLETIVES.filter((x) => x.fonction === f));
          return {
            texte: c.phrase,
            reponse: f,
            raison: RAISON_FONCTION[f],
          };
        }),
        {
          texte: rng.pick(RELATIVES_QUE),
          reponse: RELATIVE,
          raison: '« que » remplace un nom déjà cité : c’est une relative, pas une complétive',
        },
      ]);
      return completer(
        lignes.map((l, i) => aChoisir(`Ligne ${i + 1} :`, [...FONCTIONS_COMPLETIVE, RELATIVE], l.reponse)),
        {
          prompt: 'Lis le texte. Donne la fonction de la subordonnée en « que » de chaque ligne.',
          figure: texte(lignes.map((l) => l.texte)),
          hint: 'Une ligne contient un « que » qui reprend un nom.',
          etapes: bullesLignes(
            lignes.map((l) => l.raison),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 2. Subordonnées relatives ─────────────────────────

const FONCTIONS_RELATIVE: readonly FonctionRelative[] = ['épithète', 'apposition', 'sujet'];
const POURQUOI_RELATIVE_NOM: Readonly<Record<string, string>> = {
  ...Object.fromEntries(FONCTIONS_RELATIVE.map((f) => [NOMS_FONCTION_RELATIVE[f], POURQUOI_FONCTION_RELATIVE[f]])),
  'complément circonstanciel': 'Une relative qui reprend un nom le complète : elle n’est pas circonstancielle.',
  'complément d’objet direct': 'Une relative qui reprend un nom le complète : elle n’est pas COD du verbe.',
};
const sansPronom = (relative: string) => relative.split(' ').slice(1).join(' ');
const sansDeterminant = (groupe: string) => groupe.split(' ').slice(1).join(' ');

function relativeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const r = rng.pick(RELATIVES_FONCTIONS);
      return qcm(
        rng,
        r.relative,
        [
          [r.antecedent, 'C’est l’antécédent : il reste hors de la relative.'],
          [sansPronom(r.relative), 'Garde le pronom relatif : il ouvre la relative.'],
        ],
        {
          prompt: `Choisis la proposition relative de « ${r.phrase} »`,
          hint: 'La relative commence par un pronom relatif.',
          etapes: [
            `Repère le pronom relatif : « ${at(r.relative.split(' '), 0)} ».`,
            'Prends ce pronom, puis le verbe et les mots qui en dépendent.',
          ],
        },
      );
    }
    case 2: {
      const r = rng.pick(RELATIVES_FONCTIONS);
      const noms = [
        NOMS_FONCTION_RELATIVE.épithète,
        NOMS_FONCTION_RELATIVE.apposition,
        'complément circonstanciel',
        'complément d’objet direct',
      ];
      return choisirValeur(
        rng,
        NOMS_FONCTION_RELATIVE[r.fonction],
        { valeurs: noms, pourquoi: POURQUOI_RELATIVE_NOM, nombre: 3 },
        {
          prompt: `Quelle est la fonction de la relative « ${r.relative} » ?`,
          figure: texte([r.phrase]),
          hint: 'Cherche le nom que la relative complète, puis regarde s’il y a des virgules.',
          etapes: [
            `Repère le nom complété : « ${r.antecedent} ».`,
            'Cherche des virgules autour de la relative : sans virgule, c’est une épithète.',
          ],
        },
      );
    }
    case 3: {
      const r = rng.pick(RELATIVES_FONCTIONS);
      const autre: FonctionRelative = r.fonction === 'épithète' ? 'apposition' : 'épithète';
      return saisie(
        [...ECRITURES_FONCTION_RELATIVE[r.fonction]],
        [
          [at(ECRITURES_FONCTION_RELATIVE[autre], 0), POURQUOI_FONCTION_RELATIVE[autre]],
          [
            'complément circonstanciel',
            'Une relative qui reprend un nom le complète : elle n’est pas circonstancielle.',
          ],
        ],
        {
          prompt: `Écris la fonction de la relative « ${r.relative} » : épithète ou apposition.`,
          figure: texte([r.phrase]),
          hint: 'Regarde si des virgules la détachent du nom.',
          etapes: [
            `Repère le nom complété : « ${r.antecedent} ».`,
            'Cherche des virgules autour de la relative : avec virgules, c’est une apposition.',
          ],
        },
      );
    }
    case 4: {
      const proverbe = rng.int(0, 3) === 0;
      const p = rng.pick(PROVERBES);
      const r = rng.pick(RELATIVES_FONCTIONS);
      const fonction: FonctionRelative = proverbe ? 'sujet' : r.fonction;
      const phrase = proverbe ? p.phrase : r.phrase;
      const relative = proverbe ? p.relative : r.relative;
      const autres = FONCTIONS_RELATIVE.filter((f) => f !== fonction);
      return saisie(
        [...ECRITURES_FONCTION_RELATIVE[fonction]],
        autres.map((f) => [at(ECRITURES_FONCTION_RELATIVE[f], 0), POURQUOI_FONCTION_RELATIVE[f]] as const),
        {
          prompt: `Écris la fonction de la relative « ${relative} ».`,
          figure: texte([phrase]),
          hint: 'Cherche d’abord si elle reprend un nom, puis regarde la ponctuation.',
          etapes: [
            proverbe
              ? 'Cherche le nom que le pronom reprend : il n’y en a aucun.'
              : `Repère le nom complété : « ${r.antecedent} ».`,
            proverbe
              ? 'Cherche le verbe que cette relative commande : c’est son sujet.'
              : 'Regarde les virgules : sans virgule, épithète ; avec virgules, apposition.',
          ],
        },
      );
    }
    default: {
      const e = rng.pick(RELATIVES_FONCTIONS.filter((x) => x.fonction === 'épithète'));
      const a = rng.pick(RELATIVES_FONCTIONS.filter((x) => x.fonction === 'apposition'));
      const p = rng.pick(PROVERBES);
      const lignes: { texte: string; fonction: FonctionRelative }[] = rng.shuffle([
        { texte: e.phrase, fonction: 'épithète' },
        { texte: a.phrase, fonction: 'apposition' },
        { texte: p.phrase, fonction: 'sujet' },
      ]);
      const numero = lignes.findIndex((l) => l.fonction === 'apposition') + 1;
      const noms = FONCTIONS_RELATIVE.map((f) => NOMS_FONCTION_RELATIVE[f]);
      const raison: Readonly<Record<FonctionRelative, string>> = {
        épithète: 'la relative complète un nom, sans virgule',
        apposition: 'des virgules détachent la relative de son nom',
        sujet: 'la relative n’a pas d’antécédent et commande le verbe',
      };
      return completer(
        [
          ...lignes.map((l, i) => aChoisir(`Ligne ${i + 1} :`, noms, NOMS_FONCTION_RELATIVE[l.fonction])),
          aEcrire(`Antécédent de la relative de la ligne ${numero} :`, a.antecedent, sansDeterminant(a.antecedent)),
        ],
        {
          prompt: 'Lis le texte. Donne la fonction de la relative de chaque ligne, puis écris l’antécédent demandé.',
          figure: texte(lignes.map((l) => l.texte)),
          hint: 'Une des relatives n’a pas de nom devant elle.',
          etapes: bullesLignes(
            lignes.map((l) => raison[l.fonction]),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 3. Groupe verbal complexe ─────────────────────────

function groupeVerbalDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(SANS_CC);
      return qcm(
        rng,
        p.gv,
        [
          [p.gs, 'C’est le groupe sujet : il commande l’accord du verbe.'],
          [p.verbe, 'Le verbe est le noyau du groupe verbal, mais le groupe contient aussi ses compléments.'],
        ],
        {
          prompt: `Choisis le groupe verbal de « ${p.phrase} »`,
          hint: 'Il commence par le verbe conjugué et garde tout ce qui le complète.',
          etapes: [
            `Repère le groupe sujet : « ${p.gs} ».`,
            'Retiens que le groupe verbal est tout ce qui reste, à partir du verbe.',
          ],
        },
      );
    }
    case 2: {
      const p = rng.pick(SANS_CC);
      return qcm(
        rng,
        p.gv,
        [
          [p.gs, 'C’est le groupe sujet : il commande l’accord du verbe.'],
          [p.verbe, 'Le verbe est le noyau du groupe verbal, mais le groupe contient aussi ses compléments.'],
          [sansPoint(p.phrase), 'C’est la phrase entière : elle contient aussi le groupe sujet.'],
        ],
        {
          prompt: `Quel est le groupe verbal de « ${p.phrase} » ?`,
          hint: 'Enlève le groupe sujet : le groupe verbal est le reste.',
          etapes: [
            `Repère le groupe sujet : « ${p.gs} ».`,
            'Cherche le verbe conjugué, puis tout ce qui dépend de lui, subordonnée comprise.',
          ],
        },
      );
    }
    case 3: {
      const p = rng.pick(SANS_CC);
      return saisie(
        ecritures(p.gv),
        [
          [p.gs, 'C’est le groupe sujet : écris ce qui le suit.'],
          [p.verbe, 'Écris aussi les compléments du verbe, subordonnée ou groupe prépositionnel compris.'],
        ],
        {
          prompt: 'Écris le groupe verbal de cette phrase.',
          figure: texte([p.phrase]),
          hint: 'Il commence par le verbe conjugué et va jusqu’à la fin de la phrase.',
          etapes: [`Repère le groupe sujet : « ${p.gs} ».`, 'Recopie le verbe conjugué et tout ce qui le suit.'],
        },
      );
    }
    case 4: {
      const p = rng.pick(AVEC_CC);
      return saisie(
        ecritures(p.gv),
        [
          [
            p.cc ?? '',
            'C’est un complément circonstanciel : il est facultatif et ne fait pas partie du groupe verbal.',
          ],
          [p.gs, 'C’est le groupe sujet : écris le groupe qui contient le verbe.'],
        ],
        {
          prompt: 'Écris le groupe verbal de la phrase, sans le groupe sujet ni le complément circonstanciel.',
          figure: texte([p.phrase]),
          hint: 'Un complément circonstanciel se supprime ou se déplace : il reste en dehors.',
          etapes: [
            `Repère le groupe sujet : « ${p.gs} ».`,
            `Repère le complément circonstanciel, qu’on peut supprimer : « ${p.cc ?? ''} ».`,
          ],
        },
      );
    }
    default: {
      const lignes = rng.shuffle([rng.pick(SANS_CC), ...pickN(rng, AVEC_CC, 2)]);
      return completer(
        lignes.map((p, i) => aEcrire(`Ligne ${i + 1}, groupe verbal :`, p.gv)),
        {
          prompt: 'Lis le texte. Écris le groupe verbal de chaque ligne.',
          figure: texte(lignes.map((p) => p.phrase)),
          hint: 'Un complément circonstanciel reste en dehors du groupe verbal.',
          etapes: bullesLignes(
            lignes.map(
              (p) => `le groupe verbal commence au verbe « ${p.verbe} »${p.cc ? ` et laisse de côté « ${p.cc} »` : ''}`,
            ),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 4. Groupe nominal étendu ─────────────────────────

const NOMS_EXPANSION = Object.values(TYPES_EXPANSION);
const RAISON_EXPANSION: Readonly<Record<'adjectif' | 'complement' | 'relative', string>> = {
  adjectif: 'un seul mot qui qualifie le nom',
  complement: 'il commence par une préposition',
  relative: 'il commence par un pronom relatif et contient un verbe',
};

function groupeNominalDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const g = rng.pick(GROUPES_NOMINAUX);
      return qcm(
        rng,
        g.gn,
        [
          [g.incomplet, 'Il manque une expansion : le groupe nominal étendu est plus long.'],
          [g.reste, 'C’est le groupe verbal : il ne contient pas le nom noyau du sujet.'],
        ],
        {
          prompt: `Choisis le groupe nominal étendu sujet de « ${g.phrase} »`,
          hint: 'Il contient le nom noyau et toutes ses expansions.',
          etapes: [`Repère le nom noyau du sujet : « ${g.noyau} ».`, 'Ajoute tout ce qui le précise, avant le verbe.'],
        },
      );
    }
    case 2: {
      const g = rng.pick(GROUPES_NOMINAUX);
      const x = rng.pick(g.expansions);
      return choisirValeur(
        rng,
        TYPES_EXPANSION[x.type],
        { valeurs: NOMS_EXPANSION, pourquoi: POURQUOI_EXPANSION, nombre: 3 },
        {
          prompt: `Quelle est la nature de l’expansion « ${x.texte} » ?`,
          figure: texte([g.phrase]),
          hint: 'Regarde son premier mot et cherche un verbe conjugué ou une préposition.',
          etapes: [
            `Repère le nom noyau : « ${g.noyau} ».`,
            `Regarde comment « ${x.texte} » s’y rattache : un seul mot, une préposition ou un pronom relatif.`,
          ],
        },
      );
    }
    case 3: {
      const g = rng.pick(GROUPES_NOMINAUX);
      return saisie(
        ecritures(g.noyau),
        [
          [at(g.expansions, 0).texte, 'C’est une expansion : elle précise le nom, elle n’en est pas le noyau.'],
          [at(g.gn.split(' '), 0), 'C’est le déterminant : le noyau est le nom qu’il accompagne.'],
        ],
        {
          prompt: `Écris le nom noyau du groupe nominal « ${g.gn} ».`,
          figure: texte([g.phrase]),
          hint: 'Le noyau est le nom que toutes les autres parties précisent.',
          etapes: ['Repère le déterminant, qui annonce le nom.', 'Cherche le nom que les autres mots précisent.'],
        },
      );
    }
    case 4: {
      const g = rng.pick(GROUPES_NOMINAUX.filter((x) => x.expansions.length > 1));
      const x = rng.pick(g.expansions);
      return saisie(
        ecritures(x.texte),
        [
          ...g.expansions
            .filter((y) => y !== x)
            .map((y) => [y.texte, 'Cette expansion est d’une autre nature.'] as const),
          [g.noyau, 'C’est le nom noyau : cherche une expansion qui le précise.'],
        ],
        {
          prompt: `Dans « ${g.gn} », écris l’expansion qui est ${DESIGNE_EXPANSION[x.type]}.`,
          figure: texte([g.phrase]),
          hint: 'Compare la forme de chaque expansion : un mot, une préposition ou un pronom relatif.',
          etapes: [
            `Repère le nom noyau : « ${g.noyau} ».`,
            'Classe chaque expansion : adjectif, groupe prépositionnel ou relative.',
          ],
        },
      );
    }
    default: {
      const groupes = pickN(rng, GROUPES_NOMINAUX, 3);
      // La dernière expansion de chaque groupe : un même texte pose toujours la même question.
      const choix = groupes.map((g) => ({ g, x: at(g.expansions, g.expansions.length - 1) }));
      const options = [TYPES_EXPANSION.adjectif, TYPES_EXPANSION.complement, TYPES_EXPANSION.relative];
      const premier = at(groupes, 0);
      return completer(
        [
          aEcrire('Nom noyau du groupe sujet de la ligne 1 :', premier.noyau),
          ...choix.map(({ x }, i) =>
            aChoisir(`Ligne ${i + 1}, nature de « ${x.texte} » :`, options, TYPES_EXPANSION[x.type]),
          ),
        ],
        {
          prompt: 'Lis le texte. Écris le nom noyau demandé, puis donne la nature de chaque expansion indiquée.',
          figure: texte(groupes.map((g) => g.phrase)),
          hint: 'Regarde la forme de chaque expansion : un mot, une préposition ou un pronom relatif.',
          etapes: bullesLignes(
            choix.map(({ x }) => `« ${x.texte} » : ${RAISON_EXPANSION[x.type]}`),
            2,
          ),
        },
      );
    }
  }
}

export const F3_FONCTIONS: readonly Skill[] = [
  notion3e({
    id: 'f3-subordonnees-completives',
    title: 'Les subordonnées complétives',
    memo: [
      'La **subordonnée complétive** est introduite par « que » et complète un mot de la phrase.',
      'Elle peut être sujet, COD, attribut du sujet ou complément du nom.',
      'Exemple : « Je crois que tu as raison » : la complétive est COD, car on peut dire « Je crois cela ».',
    ],
    faits: faits3e(
      'fonctions-programme',
      'conjonctive',
      'conj-sujet',
      'conj-cod',
      'conj-attribut',
      'conj-cdn',
      'completive-gn',
    ),
    sens: SENS_FONCTIONS_3E.completives,
    generate: completiveDraft,
  }),
  notion3e({
    id: 'f3-subordonnees-relatives',
    title: 'Les subordonnées relatives',
    memo: [
      'La **proposition relative** complète un nom, son antécédent : sans virgule, elle est **épithète** (« Les élèves qui ont révisé »).',
      'Entre virgules, elle est en **apposition** : « Mon oncle, qui habite Lyon, joue du violon ».',
      'Sans nom devant elle, elle est sujet du verbe : « Qui sème le vent récolte la tempête ».',
    ],
    faits: faits3e('fonctions-programme', 'rel-fonctions', 'rel-virgules', 'relative-epithete', 'proverbe-relative'),
    sens: SENS_FONCTIONS_3E.relatives,
    generate: relativeDraft,
  }),
  notion3e({
    id: 'f3-groupe-verbal-complexe',
    title: 'Le groupe verbal dans les structures complexes',
    memo: [
      'Le **groupe verbal** est formé du verbe conjugué et de ses compléments.',
      'Il peut contenir une subordonnée : « pense que la porte est fermée ».',
      'Le complément circonstanciel, facultatif, reste en dehors.',
    ],
    faits: faits3e('gv-programme', 'proposition', 'cc-sens', 'cc-natures'),
    sens: SENS_FONCTIONS_3E.groupeVerbal,
    generate: groupeVerbalDraft,
  }),
  notion3e({
    id: 'f3-groupe-nominal-etendu',
    title: 'Le groupe nominal étendu complexe',
    memo: [
      'Le **groupe nominal étendu** a un nom noyau et des expansions.',
      'Une expansion est un adjectif épithète, un complément du nom ou une proposition relative.',
      'Exemple : « Le vieux pont de pierre que je traverse ».',
    ],
    faits: faits3e('gn-programme', 'gn-noyau', 'gn-formule', 'complement-nom', 'epithete', 'precision'),
    sens: SENS_FONCTIONS_3E.groupeNominal,
    generate: groupeNominalDraft,
  }),
];
