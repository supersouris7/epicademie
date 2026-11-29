import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Sens, Skill } from '../types.ts';
import {
  COMPLEMENTS_DU_NOM,
  COMPLETS,
  DEUX_FONCTIONS,
  DOUBLES_REPRISES,
  EPITHETES,
  GROUPES_NOMINAUX,
  GROUPES_PREPOSITIONNELS,
  MARQUES,
  OBJETS_PRONOMS,
  RECITS,
  REMPLACEMENTS,
  REPRISES,
  SENS_PRONOMS_GN_6E,
  SUJETS_PRONOMS,
  faitPronomsGn6e,
  sourcesPronomsGn6e,
  type AvecExpansion,
  type Expansion,
  type FonctionGn,
  type FonctionPronom,
  type GroupeNom,
  type PronomPhrase,
  type Reprise,
} from './pronoms-gn-6e.donnees.ts';
import { at, document, listes, pickN, saisies, segments, textTraps } from './outils.ts';

/**
 * Chapitre « Pronoms et groupe nominal » (6e). Programme de français du cycle 3 (BO du 17 avril 2025),
 * enseignement de la langue, 6e : « Identifier les mots, un groupe de mots selon leur nature » et
 * « Analyser le groupe nominal ».
 */
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), 6e — « ${faitPronomsGn6e(id).citation} »`;

// ───────────────────────── 1. Le pronom personnel et sa fonction ─────────────────────────

const FONCTIONS_PRONOM: readonly FonctionPronom[] = [
  'sujet',
  'complément d’objet direct',
  'complément d’objet indirect',
];
const whyFonction = (p: PronomPhrase, choisie: string): string =>
  choisie === 'attribut du sujet'
    ? `« ${p.verbe} » n’est pas un verbe attributif : « ${p.pronom} » ne dit pas ce qu’est le sujet. ${p.preuve}`
    : `Ici, « ${p.pronom} » n’est pas ${choisie}. ${p.preuve}`;

const CHOIX_PRONOM: Readonly<Record<FonctionPronom, string>> = {
  sujet: 'Choisis parmi « il », « elle », « ils » et « elles ».',
  'complément d’objet direct': 'Choisis parmi « le », « la » et « les ».',
  'complément d’objet indirect': 'Choisis « lui » au singulier ou « leur » au pluriel.',
};
const TESTS_FONCTION: Readonly<Record<FonctionPronom, string>> = {
  sujet: 'ce groupe commande le verbe',
  'complément d’objet direct': 'ce groupe complète le verbe sans préposition',
  'complément d’objet indirect': 'ce groupe complète le verbe avec « à »',
};
/** Bulles du niveau 5 : le pronom sujet, puis les deux pronoms compléments, avec leur ligne. */
const sujetsDe = (lignes: readonly PronomPhrase[]): string => {
  const i = lignes.findIndex((l) => l.fonction === 'sujet');
  const l = at(lignes, i);
  return `Observe la ligne ${i + 1} : « ${l.pronom} » commande le verbe « ${l.verbe} ».`;
};
const complementsDe = (lignes: readonly PronomPhrase[]): string => {
  const essais = lignes.flatMap((l, i) =>
    l.fonction === 'sujet' ? [] : [`« ${l.construction ?? ''} » pour la ligne ${i + 1}`],
  );
  return `Essaie ${essais.join(' et ')}. Observe à chaque fois s’il faut « à ».`;
};

function pronomFonctionDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(SUJETS_PRONOMS);
      const { answer, traps } = choice(rng, p.pronom, [
        { label: p.verbe, why: `« ${p.verbe} » est le verbe : il change avec le temps et la personne.` },
        { label: p.nom, why: `« ${p.nom} » est un nom : un déterminant le précède.` },
      ]);
      return {
        prompt: `Choisis le pronom personnel dans : « ${p.phrase} »`,
        answer,
        traps,
        hint: 'Cherche le petit mot qui indique la personne : qui parle, à qui, ou de qui.',
        steps: [
          'Cherche le petit mot qui dit qui parle, à qui, ou de qui.',
          `Écarte « ${p.verbe} », le verbe, et « ${p.nom} », un nom.`,
          `Choisis le pronom personnel : **${p.pronom}**.`,
        ],
      };
    }
    case 2: {
      const p = rng.pick([...OBJETS_PRONOMS, ...SUJETS_PRONOMS]);
      const { answer, traps } = choice(
        rng,
        p.fonction,
        [...FONCTIONS_PRONOM, 'attribut du sujet']
          .filter((f) => f !== p.fonction)
          .map((f) => ({ label: f, why: whyFonction(p, f) })),
      );
      return {
        prompt: `Choisis la fonction du pronom « ${p.pronom} » dans : « ${p.phrase} »`,
        answer,
        traps,
        hint: 'Trouve d’abord qui commande le verbe. Sinon, construis le verbe avec « quelqu’un » : faut-il « à » ?',
        steps: [
          `Repère le verbe « ${p.verbe} » et le pronom « ${p.pronom} ».`,
          p.preuve,
          `Choisis sa fonction : « ${p.pronom} » est **${p.fonction}**.`,
        ],
      };
    }
    case 3: {
      const r = rng.pick(REMPLACEMENTS);
      const accepted = [r.pronom];
      const candidats: readonly (readonly [string, string])[] =
        r.fonction === 'sujet'
          ? (['Il', 'Elle', 'Ils', 'Elles'] as const).map((c) => [
              c,
              `« ${c} » ne convient pas : « ${r.groupe} » est au ${r.accord}.`,
            ])
          : (['le', 'la', 'les', 'lui', 'leur'] as const).map((c) => [
              c,
              `« ${c} » ne convient pas : « ${r.groupe} » est ${r.fonction} (${r.accord}).`,
            ]);
      return {
        prompt: `Remplace « ${r.groupe} » par un pronom personnel : « ${r.phrase} » devient « ${r.trou} » Écris ce pronom.`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, candidats),
        hint: 'Cherche d’abord la fonction du groupe, puis son genre et son nombre.',
        steps: [
          `Observe « ${r.groupe} » : ${TESTS_FONCTION[r.fonction]}.`,
          `Retiens sa fonction, ${r.fonction}, et son accord : ${r.accord}.`,
          CHOIX_PRONOM[r.fonction],
          `Écris ce pronom : **${r.pronom}**.`,
        ],
      };
    }
    case 4: {
      const d = rng.pick(DEUX_FONCTIONS);
      return {
        prompt: `Lis la phrase « ${d.phrase} » Écris ses deux pronoms, puis choisis la fonction du complément.`,
        answer: {
          kind: 'cloze',
          parts: segments(['Pronom sujet : ', 'Pronom complément : ', 'Fonction du pronom complément : ']),
          blanks: [...saisies([d.sujet, d.complement]), ...listes(FONCTIONS_PRONOM.slice(1), [d.fonction])],
        },
        hint: 'La place ne suffit pas : repère le pronom qui commande le verbe, puis construis le verbe avec « quelqu’un ».',
        steps: [
          `Repère « ${d.sujet} » : ce pronom commande le verbe, c’est le sujet.`,
          `Essaie « ${d.construction} » : ${d.fonction === 'complément d’objet direct' ? 'sans' : 'avec'} « à », « ${d.complement} » est ${d.fonction}.`,
          `Écris : **${d.sujet}** ; **${d.complement}** ; **${d.fonction}**.`,
        ],
      };
    }
    default: {
      const lignes = rng.shuffle([
        rng.pick(SUJETS_PRONOMS),
        rng.pick(OBJETS_PRONOMS.filter((o) => o.fonction === 'complément d’objet direct')),
        rng.pick(OBJETS_PRONOMS.filter((o) => o.fonction === 'complément d’objet indirect')),
      ]);
      const r = rng.pick(REMPLACEMENTS);
      return {
        prompt: `Lis le texte. Donne la fonction du pronom indiqué aux lignes 1 à 3. À la ligne 4, remplace « ${r.groupe} » par un pronom.`,
        figure: document('Carnet de bord', [...lignes.map((l) => l.phrase), r.phrase]),
        answer: {
          kind: 'cloze',
          parts: segments([
            ...lignes.map((l, i) => `Ligne ${i + 1}, « ${l.pronom} » : `),
            'Ligne 4, pronom de remplacement : ',
          ]),
          blanks: [
            ...listes(
              FONCTIONS_PRONOM,
              lignes.map((l) => l.fonction),
            ),
            ...saisies([r.pronom]),
          ],
        },
        hint: 'Analyse chaque verbe séparément. Pour la ligne 4, la fonction du groupe décide de la forme du pronom.',
        steps: [
          sujetsDe(lignes),
          complementsDe(lignes),
          `Observe « ${r.groupe} » à la ligne 4 : ${r.fonction}, ${r.accord}.`,
          `Réponds : **${lignes.map((l) => l.fonction).join(' ; ')}** ; **${r.pronom}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 2. Le pronom et son antécédent ─────────────────────────

const texte = (r: Reprise) => `${r.premiere} ${r.pronom} ${r.suite}`;
const preuveReprise = (r: Reprise) => `Remplace « ${r.pronom} » par « ${r.antecedent} » : la phrase garde son sens.`;
const bullesAntecedent = (r: Reprise, verbe: string) => [
  `Regarde le pronom « ${r.pronom} » : il est au ${MARQUES[r.pronom]}.`,
  `Cherche avant lui un groupe nominal au ${MARQUES[r.pronom]}.`,
  preuveReprise(r),
  `${verbe} l’antécédent : **${r.antecedent}**.`,
];
const whyAutre = (r: Reprise) =>
  `« ${r.autre} » n’est pas au ${MARQUES[r.pronom]} : « ${r.pronom} » ne peut pas le reprendre.`;
const sansDeterminant = (gn: string) => gn.slice(gn.indexOf(' ') + 1);

function antecedentDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const r = rng.pick(REPRISES);
      const { answer, traps } = choice(rng, r.antecedent, [
        { label: r.autre, why: whyAutre(r) },
        {
          label: r.verbe,
          why: `« ${r.verbe} » est un verbe : un antécédent de pronom personnel est un groupe nominal.`,
        },
      ]);
      return {
        prompt: `Lis : « ${texte(r)} » Choisis l’antécédent du pronom « ${r.pronom} ».`,
        answer,
        traps,
        hint: 'Observe si le pronom est masculin ou féminin, singulier ou pluriel.',
        steps: bullesAntecedent(r, 'Choisis'),
      };
    }
    case 2: {
      const r = rng.pick(REPRISES);
      const pronoms = ['Il', 'Elle', 'Ils', 'Elles'] as const;
      const { answer, traps } = choice(
        rng,
        r.pronom,
        pronoms
          .filter((p) => p !== r.pronom)
          .map((p) => ({
            label: p,
            why: `« ${p} » est au ${MARQUES[p]}, alors que « ${r.antecedent} » est au ${MARQUES[r.pronom]}.`,
          })),
        true,
      );
      return {
        prompt: `Choisis le pronom qui reprend « ${r.antecedent} » : « ${r.premiere} … ${r.suite} »`,
        answer,
        traps,
        hint: 'Cherche le genre et le nombre du nom principal du groupe à reprendre.',
        steps: [
          `Repère le groupe à reprendre : « ${r.antecedent} ».`,
          `Observe son genre et son nombre : ${MARQUES[r.pronom]}.`,
          `Choisis le pronom qui porte ces marques : **${r.pronom}**.`,
        ],
      };
    }
    case 3: {
      const r = rng.pick(REPRISES);
      const accepted = [r.antecedent];
      return {
        prompt: `Écris en entier l’antécédent de « ${r.pronom} » : « ${texte(r)} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [r.autre, whyAutre(r)],
          [
            sansDeterminant(r.antecedent),
            `L’antécédent est le groupe nominal entier : n’oublie aucun mot de « ${r.antecedent} ».`,
          ],
          [r.pronom, `« ${r.pronom} » est le pronom : cherche le groupe nominal qu’il reprend.`],
        ]),
        hint: 'Relis la première phrase : quel groupe nominal a le même genre et le même nombre que le pronom ?',
        steps: bullesAntecedent(r, 'Écris'),
      };
    }
    case 4: {
      const d = rng.pick(DOUBLES_REPRISES);
      const { sujet, complement } = d;
      return {
        prompt: `« ${d.premiere} ${d.seconde} » Écris l’antécédent de chaque pronom, en entier.`,
        answer: {
          kind: 'cloze',
          parts: segments([`Antécédent de « ${sujet.pronom} » : `, `Antécédent de « ${complement.pronom} » : `]),
          blanks: saisies([sujet.antecedent, complement.antecedent]),
        },
        hint: 'Demande-toi qui fait l’action, puis qui la reçoit. Vérifie le genre et le nombre.',
        steps: [
          `Cherche qui fait l’action : « ${sujet.pronom} » reprend « ${sujet.antecedent} ».`,
          `Cherche dans la première phrase l’autre groupe : « ${complement.pronom} » le remplace.`,
          'Remplace chaque pronom par son groupe : la phrase garde son sens.',
          `Écris : **${sujet.antecedent}** ; **${complement.antecedent}**.`,
        ],
      };
    }
    default: {
      const r = rng.pick(RECITS);
      const { milieu, sujet, complement } = r;
      return {
        prompt: `Lis le récit « ${r.titre} ». Retrouve les antécédents (groupes nominaux entiers) et la fonction demandée.`,
        figure: document(r.titre, r.lignes),
        answer: {
          kind: 'cloze',
          parts: segments([
            `Ligne 2, antécédent de « ${milieu.pronom} » : `,
            `Ligne 2, fonction de « ${milieu.pronom} » : `,
            `Ligne 4, antécédent de « ${sujet.pronom} » : `,
            `Ligne 4, antécédent de « ${complement.pronom} » : `,
          ]),
          blanks: [
            ...saisies([milieu.antecedent]),
            ...listes(FONCTIONS_PRONOM, [milieu.fonction]),
            ...saisies([sujet.antecedent, complement.antecedent]),
          ],
        },
        hint: 'Remonte dans le texte à partir de chaque pronom, puis remplace-le par le groupe trouvé : la phrase doit garder son sens.',
        steps: [
          'Relis, avant chaque pronom, les groupes nominaux de même genre et de même nombre.',
          `Observe « ${milieu.pronom} » à la ligne 2 : ${milieu.fonction === 'complément d’objet direct' ? 'il complète le verbe sans préposition' : 'il remplace un complément avec « à »'}.`,
          'Cherche à la ligne 4 qui agit. Cherche ensuite sur quoi porte l’action.',
          `Écris : **${milieu.antecedent}** ; **${milieu.fonction}** ; **${sujet.antecedent}** ; **${complement.antecedent}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 3. Le groupe nominal ─────────────────────────

const FONCTIONS_GN: readonly FonctionGn[] = [
  'sujet',
  'complément d’objet direct',
  'attribut du sujet',
  'complément circonstanciel',
];
const PREUVES_GN: Readonly<Record<FonctionGn, string>> = {
  sujet: 'il commande l’accord du verbe',
  'complément d’objet direct': 'il complète le verbe sans préposition et ne se déplace pas',
  'attribut du sujet': 'il suit un verbe attributif et décrit le sujet',
  'complément circonstanciel': 'il précise une circonstance et peut se supprimer',
};
const preuveGn = (g: GroupeNom) => `Observe « ${g.gn} » : ${PREUVES_GN[g.fonction]}.`;
const consigneGn = (f: FonctionGn) => `le groupe nominal ${f}`;

function groupeNominalDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const g = rng.pick(GROUPES_NOMINAUX);
      const { answer, traps } = choice(rng, g.gn, [
        { label: g.verbe, why: `« ${g.verbe} » est un verbe : il ne peut pas être le noyau d’un groupe nominal.` },
        { label: g.coupe, why: `« ${g.coupe} » mélange des mots de deux groupes différents.` },
      ]);
      return {
        prompt: `Choisis le groupe nominal dans : « ${g.phrase} »`,
        answer,
        traps,
        hint: 'Cherche un groupe construit autour d’un nom, qui ne contient pas le verbe conjugué.',
        steps: [
          'Cherche un nom accompagné des mots qui vont avec lui.',
          `Écarte les choix qui contiennent le verbe « ${g.verbe} ».`,
          `Vérifie que le groupe restant a pour noyau le nom « ${g.noyau} ».`,
          `Choisis le groupe nominal : **${g.gn}**.`,
        ],
      };
    }
    case 2: {
      const g = rng.pick(GROUPES_NOMINAUX);
      const { answer, traps } = choice(
        rng,
        g.noyau,
        g.autres.map((mot) => ({
          label: mot,
          why: g.gn.split(/[ ’]/).includes(mot)
            ? `« ${mot} » dépend du nom principal : on ne peut pas réduire le groupe à ce mot.`
            : `« ${mot} » n’appartient pas au groupe « ${g.gn} ».`,
        })),
      );
      return {
        prompt: `Choisis le nom noyau du groupe « ${g.gn} » dans : « ${g.phrase} »`,
        answer,
        traps,
        hint: 'Retire les mots qui ajoutent des précisions : quel nom reste indispensable ?',
        steps: [
          `Lis tout le groupe « ${g.gn} ».`,
          'Cherche le nom dont les autres mots dépendent.',
          'Vérifie que les autres mots le déterminent ou le précisent.',
          `Choisis le nom noyau : **${g.noyau}**.`,
        ],
      };
    }
    case 3: {
      const g = rng.pick(GROUPES_NOMINAUX);
      const accepted = [g.gn];
      return {
        prompt: `Écris en entier ${consigneGn(g.fonction)} : « ${g.phrase} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [g.noyau, `« ${g.noyau} » n’est que le noyau : écris le groupe avec tous les mots qui en dépendent.`],
          [g.verbe, `« ${g.verbe} » est le verbe, pas un groupe nominal.`],
          [g.coupe, `« ${g.coupe} » mélange des mots de deux groupes.`],
        ]),
        hint: 'Repère le verbe, puis le groupe qui a la fonction demandée. N’oublie ni le déterminant ni les expansions.',
        steps: [
          `Repère le verbe « ${g.verbe} » dans la phrase.`,
          preuveGn(g),
          'Prends tous les mots de ce groupe, sans le verbe.',
          `Écris le groupe entier : **${g.gn}**.`,
        ],
      };
    }
    case 4: {
      const g = rng.pick(GROUPES_PREPOSITIONNELS);
      return {
        prompt: `Observe le groupe introduit par la préposition « ${g.prep} » : « ${g.phrase} » Complète son analyse.`,
        answer: {
          kind: 'cloze',
          parts: segments([
            'Groupe nominal placé après la préposition : ',
            'Nom noyau : ',
            'Fonction du groupe prépositionnel : ',
          ]),
          blanks: [
            ...saisies([g.gn, g.noyau]),
            ...listes(['complément d’objet indirect', 'complément circonstanciel'], [g.fonction]),
          ],
        },
        hint: 'Écris le groupe sans la préposition. Demande-toi ensuite si le verbe réclame cette préposition.',
        steps: [
          `Repère la préposition « ${g.prep} » dans la phrase.`,
          `Relève le groupe qui la suit : « ${g.gn} ». Cherche ensuite son nom noyau.`,
          g.fonction === 'complément d’objet indirect'
            ? `Vérifie le verbe : il se construit ici avec « ${g.prep} ». Le groupe complète donc le verbe.`
            : 'Essaie de supprimer le groupe et sa préposition. La phrase reste correcte : c’est une circonstance.',
          `Écris : **${g.gn}** ; **${g.noyau}** ; **${g.fonction}**.`,
        ],
      };
    }
    default: {
      const [a, b, c] = pickN(rng, GROUPES_NOMINAUX, 3);
      if (!a || !b || !c) throw new Error('banque vide');
      return {
        prompt: `Lis le texte. Écris ${consigneGn(a.fonction)} de la ligne 1, donne la fonction de « ${b.gn} » et le noyau de « ${c.gn} ».`,
        figure: document('Phrases à analyser', [a.phrase, b.phrase, c.phrase]),
        answer: {
          kind: 'cloze',
          parts: segments(['Ligne 1, groupe nominal : ', 'Ligne 2, fonction : ', 'Ligne 3, nom noyau : ']),
          blanks: [...saisies([a.gn]), ...listes(FONCTIONS_GN, [b.fonction]), ...saisies([c.noyau])],
        },
        hint: 'Repère chaque verbe. Pour le noyau, cherche le nom dont dépendent les autres mots du groupe.',
        steps: [
          preuveGn(a),
          preuveGn(b),
          `Cherche à la ligne 3 le nom dont les autres mots dépendent : « ${c.noyau} ».`,
          `Réponds : **${a.gn}** ; **${b.fonction}** ; **${c.noyau}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 4. Épithète ou complément du nom ─────────────────────────

const EXPANSIONS: readonly Expansion[] = ['épithète', 'complément du nom'];
const preuveExp = (e: AvecExpansion, f: Expansion) =>
  f === 'épithète'
    ? `Vérifie que « ${e.expansion} » complète le nom « ${e.noyau} » sans préposition et s’accorde avec lui.${e.gn.startsWith('de ') ? ' Ici, « de » est un déterminant devant l’adjectif, pas une préposition.' : ''}`
    : `Observe « ${e.expansion} » : une préposition le relie au nom « ${e.noyau} ».`;
const phraseExp = (e: AvecExpansion) => `${e.avant} ${e.gn}.`;
const banque = (f: Expansion) => (f === 'épithète' ? EPITHETES : COMPLEMENTS_DU_NOM);
const autreFonction = (f: Expansion): Expansion => (f === 'épithète' ? 'complément du nom' : 'épithète');
const designe = (f: Expansion) => (f === 'épithète' ? 'l’épithète' : 'le complément du nom');

/** Les expansions d’une fonction, citées dans l’ordre des lignes. */
const citer = (lignes: readonly (AvecExpansion & { readonly fonction: Expansion })[], f: Expansion): string =>
  lignes
    .filter((l) => l.fonction === f)
    .map((l) => `« ${l.expansion} »`)
    .join(' et ');

/** « de hautes falaises » : ce « de » ne doit pas passer pour une préposition. */
const noteDe = (lignes: readonly AvecExpansion[]): string => {
  const l = lignes.find((x) => x.gn.startsWith('de '));
  return l ? ` Devant « ${l.expansion} », « de » est un déterminant.` : '';
};

function expansionDraft(rng: Rng, level: Level): QuestionDraft {
  const cible = rng.pick(EXPANSIONS);
  switch (level) {
    case 1: {
      const e = rng.pick(banque(cible));
      const { answer, traps } = choice(rng, cible, [
        { label: autreFonction(cible), why: preuveExp(e, cible) },
        {
          label: 'nom noyau',
          why: `Le nom noyau est « ${e.noyau} » : « ${e.expansion} » lui ajoute une précision.`,
        },
      ]);
      return {
        prompt: `Choisis la fonction de « ${e.expansion} » dans « ${e.gn} ».`,
        answer,
        traps,
        hint: 'Regarde comment ces mots sont reliés au nom : directement ou par une préposition ?',
        steps: [
          `Trouve le nom noyau : « ${e.noyau} ».`,
          preuveExp(e, cible),
          `Choisis : « ${e.expansion} » est **${cible}**.`,
        ],
      };
    }
    case 2: {
      const bonne = rng.pick(banque(cible));
      const autres = pickN(
        rng,
        banque(autreFonction(cible)).filter((e) => e.noyau !== bonne.noyau),
        3,
      );
      const { answer, traps } = choice(
        rng,
        bonne.gn,
        autres.map((e) => ({
          label: e.gn,
          why: `Ici, « ${e.expansion} » est ${autreFonction(cible)}. ${preuveExp(e, autreFonction(cible))}`,
        })),
      );
      return {
        prompt: `Choisis le groupe nominal qui contient ${cible === 'épithète' ? 'une épithète' : 'un complément du nom'}.`,
        answer,
        traps,
        hint: 'Dans chaque groupe, trouve le nom noyau puis cherche s’il y a une préposition avant l’expansion.',
        steps: [
          'Trouve le nom noyau dans chaque groupe.',
          'Cherche si une préposition relie les autres mots à ce nom.',
          preuveExp(bonne, cible),
          `Choisis le groupe : **${bonne.gn}**.`,
        ],
      };
    }
    case 3: {
      const e = rng.pick(banque(cible));
      const accepted = [e.expansion];
      return {
        prompt: `Écris en entier ${designe(cible)} qui précise « ${e.noyau} » : « ${phraseExp(e)} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [e.noyau, `« ${e.noyau} » est le nom noyau : écris les mots qui le complètent.`],
          [e.gn, `« ${e.gn} » est le groupe nominal entier : isole seulement l’expansion.`],
          [
            e.expansion.slice(e.expansion.search(/[ ’]/) + 1),
            cible === 'épithète'
              ? `Écris le groupe adjectival entier : « ${e.expansion} ».`
              : `La préposition fait partie du complément du nom : « ${e.expansion} ».`,
          ],
        ]),
        hint: 'Retire du groupe nominal le déterminant et le nom noyau : observe ce qui reste.',
        steps: [
          `Repère le nom « ${e.noyau} » dans la phrase.`,
          preuveExp(e, cible),
          `Écris ${designe(cible)} en entier : **${e.expansion}**.`,
        ],
      };
    }
    case 4: {
      const g = rng.pick(COMPLETS);
      return {
        prompt: `Lis le groupe « ${g.gn} ». Écris son nom noyau et ses deux expansions.`,
        answer: {
          kind: 'cloze',
          parts: segments(['Nom noyau : ', 'Épithète (en entier) : ', 'Complément du nom (en entier) : ']),
          blanks: saisies([g.noyau, g.epithete, g.complement]),
        },
        hint: 'Les deux expansions ne sont pas forcément placées après le nom. Vérifie avec quel nom l’adjectif s’accorde.',
        steps: [
          `Trouve le nom noyau : « ${g.noyau} ».`,
          `Cherche l’expansion reliée à ce nom sans préposition : « ${g.epithete} ».`,
          `Cherche l’expansion qui commence par une préposition : « ${g.complement} ».`,
          `Écris : **${g.noyau}** ; **${g.epithete}** ; **${g.complement}**.`,
        ],
      };
    }
    default: {
      const eps = pickN(rng, EPITHETES, 2).map((e) => ({ ...e, fonction: 'épithète' as const }));
      const cdns = pickN(
        rng,
        COMPLEMENTS_DU_NOM.filter((c) => eps.every((e) => e.noyau !== c.noyau && e.avant !== c.avant)),
        2,
      ).map((c) => ({ ...c, fonction: 'complément du nom' as const }));
      const lignes = rng.shuffle([...eps, ...cdns]);
      const rang = rng.int(0, lignes.length - 1);
      const vise = at(lignes, rang);
      return {
        prompt: `Lis le texte. Donne la fonction de chaque expansion citée, puis écris le nom que complète « ${vise.expansion} ».`,
        figure: document('Extrait à analyser', lignes.map(phraseExp)),
        answer: {
          kind: 'cloze',
          parts: segments([
            ...lignes.map((l, i) => `Ligne ${i + 1}, « ${l.expansion} » : `),
            `Nom complété à la ligne ${rang + 1} : `,
          ]),
          blanks: [
            ...listes(
              EXPANSIONS,
              lignes.map((l) => l.fonction),
            ),
            ...saisies([vise.noyau]),
          ],
        },
        hint: 'Pour chaque ligne, repère le nom complété et la présence ou non d’une préposition.',
        steps: [
          `Cherche les expansions qui commencent par une préposition : ${citer(lignes, 'complément du nom')}.`,
          `Vérifie que ${citer(lignes, 'épithète')} complètent leur nom sans préposition.${noteDe(lignes)}`,
          `Repère à la ligne ${rang + 1} le nom que précise « ${vise.expansion} ».`,
          `Réponds : **${lignes.map((l) => l.fonction).join(' ; ')}** ; **${vise.noyau}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── Notions du chapitre ─────────────────────────

interface Notion {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly string[];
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
    sources: [...new Set([...sourcesPronomsGn6e(n.factId, ...n.faits), n.sens.source])],
  },
  generate: n.generate,
});

export const F6_PRONOMS_GN: readonly Skill[] = [
  skill({
    id: 'f6-pronom-fonction',
    title: 'Le pronom personnel et sa fonction',
    memo: [
      'Un **pronom personnel** change de forme selon sa **fonction** : « il » est sujet dans « il chante ».',
      'Dans « je les vois », « les » est **COD** ; dans « je leur parle », « leur » est **COI**.',
      'Pour « nous » et « vous », construis le verbe avec « quelqu’un » : faut-il « à » ?',
    ],
    factId: 'pronom-fonction-programme',
    sens: SENS_PRONOMS_GN_6E.fonction,
    faits: ['pronom-formes', 'pronoms-sujets', 'nous-vous', 'me-te', 'pronoms-cod', 'pronoms-coi', 'gn-sujet'],
    generate: pronomFonctionDraft,
  }),
  skill({
    id: 'f6-pronom-antecedent',
    title: 'Le pronom et son antécédent',
    memo: [
      'L’**antécédent** est le **groupe nominal** dont le pronom tient lieu.',
      'Exemple : dans « une île apparaît, puis elle disparaît », « elle » reprend « une île ».',
      'Vérifie le genre, le nombre et le sens de la phrase.',
    ],
    factId: 'antecedent-programme',
    sens: SENS_PRONOMS_GN_6E.antecedent,
    faits: ['antecedent', 'tient-lieu', 'pronom-formes', 'pronoms-cod', 'pronoms-coi'],
    generate: antecedentDraft,
  }),
  skill({
    id: 'f6-groupe-nominal',
    title: 'Le groupe nominal et ses fonctions',
    memo: [
      'Le **groupe nominal** a un **nom noyau** ; une **expansion** peut le préciser : « un vieux port ».',
      'Il peut être sujet, **COD**, **attribut du sujet** ou **complément circonstanciel**.',
      'Après une **préposition**, il forme un **groupe nominal prépositionnel** : « à mon voisin ».',
    ],
    factId: 'gn-programme',
    sens: SENS_PRONOMS_GN_6E.groupeNominal,
    faits: ['gn-noyau', 'gn-formule', 'gn-sujet', 'gn-cod', 'gn-attribut', 'gn-circonstanciel', 'gnp'],
    generate: groupeNominalDraft,
  }),
  skill({
    id: 'f6-epithete-complement-nom',
    title: 'Épithète ou complément du nom',
    memo: [
      'L’**épithète** se rattache au nom directement : « un coffre ancien » (adjectif) ou « un très vieux coffre » (**groupe adjectival**).',
      'Le **complément du nom** passe le plus souvent par une préposition : « un coffre en bois ».',
      'Les deux sont des **expansions** du nom.',
    ],
    factId: 'expansions-programme',
    sens: SENS_PRONOMS_GN_6E.expansions,
    faits: ['expansion', 'epithete-directe', 'groupe-adjectival', 'cdn-gp', 'cdn-indirecte', 'adjectif-accord'],
    generate: expansionDraft,
  }),
];
