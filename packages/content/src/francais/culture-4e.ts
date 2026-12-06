import type { Skill } from '../types.ts';
import { CONFLITS, FICTION, LUMIERES, POESIE_TERRE } from './culture-4e.donnees.ts';
import { acad4, notionLettres4e, prog4, type Notion4eLettres } from './lettres-4e-outils.ts';
import { faitsDe } from './lettres-5e-outils.ts';

/**
 * Chapitre « Culture littéraire » (4e) : les quatre entrées de quatrième du programme de français du cycle 4
 * (arrêté du 18 février 2026), perspective « Rêver, délibérer, développer son jugement : en quête de valeurs et de vérité ».
 */

const guideAssociation = (methode: string) => ({
  consigne: 'Associe chaque description à son nom.',
  methode,
  hint: 'Commence par les mots que tu connais le mieux.',
});

const NOTIONS: readonly Notion4eLettres[] = [
  {
    id: 'f4-fiction-limites',
    title: 'La fiction aux limites de notre monde',
    memo: [
      'Un récit **fantastique** montre un fait étrange qu’on ne sait pas expliquer par les lois naturelles.',
      'Un **récit d’anticipation** imagine l’avenir ; dans le **merveilleux**, le surnaturel est accepté.',
      'Ces récits invitent à garder l’**esprit critique**.',
    ],
    programme: prog4('fiction', 'Où s’arrête le réel ? Où commencent l’imaginaire et le rêve ?'),
    faits: [
      prog4('critique', 'tous invitent le lecteur à user d’esprit critique'),
      prog4(
        'recits',
        'Récits fantastiques ou d’anticipation, enquêtes policières ou paranormales brouillent les frontières de la fiction',
      ),
      acad4(
        'fantastique',
        "Se dit d'une œuvre littéraire ou artistique où interviennent des éléments dont on ne sait s'ils peuvent s'expliquer par des lois naturelles.",
      ),
      acad4('fantastique', 'Le fantastique doit être distingué du merveilleux.', 'fantastique-merveilleux'),
      acad4('anticipation', "Le fait d'imaginer à l'avance le cours des évènements, de présumer l'avenir."),
      acad4('merveilleux', "intervention d'êtres ou d'éléments surnaturels"),
    ],
    sens: {
      type: 'savais-tu',
      text: 'Dans un récit fantastique, on ne sait pas si l’étrange s’explique par les lois naturelles.',
      fait: acad4(
        'fantastique',
        "Se dit d'une œuvre littéraire ou artistique où interviennent des éléments dont on ne sait s'ils peuvent s'expliquer par des lois naturelles.",
        'fantastique-sens',
      ),
    },
    banque: FICTION,
    guide: {
      qcm: {
        methode: 'Cherche le fait étrange, puis demande-toi si on peut l’expliquer.',
        hint: 'Observe la date, l’objet étrange et la réaction des personnages.',
      },
      ecrire: { methode: 'Lis le texte et repère le mot demandé.', hint: 'Relis la phrase qui répond à la question.' },
      piege: {
        methode: 'Distingue ce qui est étrange, ce qui l’explique et ce qui le contredit.',
        hint: 'Relis le texte jusqu’à la fin.',
      },
      paires: guideAssociation('Sépare les genres, les attitudes et les types de récits.'),
      cinq: guideAssociation('Sépare les genres, les attitudes et les types de récits.'),
      longue: {
        methode: 'Lis tout le récit et cherche s’il laisse un doute ou imagine l’avenir.',
        hint: 'Observe la date, le fait étrange et la fin du texte.',
      },
    },
  },
  {
    id: 'f4-poesie-habiter-terre',
    title: 'Poésie : habiter la terre en poète',
    memo: [
      'Le **poète** observe le monde : il le **contemple** et le **célèbre**.',
      'Il peut aussi **dénoncer** une injustice ou s’inquiéter pour la nature fragile.',
      'Son regard veille et s’émerveille.',
    ],
    programme: prog4(
      'poete',
      'habiter le monde en poète est une manière d’observer, de célébrer et de questionner ce qui l’entoure',
    ),
    faits: [
      prog4('regard', 'le poète est un regard qui veille et s’émerveille'),
      prog4(
        'tensions',
        'Observateur attentif des réalités et des émotions humaines, il en saisit à la fois la beauté et les tensions',
      ),
      acad4('contempler', 'Considérer avec attention un être ou une chose.'),
    ],
    sens: {
      type: 'savais-tu',
      text: 'En poésie, le poète est un regard qui veille et s’émerveille.',
      fait: prog4('regard-sens', 'le poète est un regard qui veille et s’émerveille'),
    },
    banque: POESIE_TERRE,
    guide: {
      qcm: {
        methode: 'Relève les verbes et les images : que fait le poète du monde ?',
        hint: 'Observe ce qu’il regarde, ce qu’il remercie ou ce qu’il regrette.',
      },
      ecrire: { methode: 'Relis les vers et repère le mot demandé.', hint: 'Relis le vers qui répond à la question.' },
      piege: {
        methode: 'Distingue celui qui regarde, ceux qui passent et ce qui est regardé.',
        hint: 'Cherche qui s’arrête et qui observe vraiment.',
      },
      paires: guideAssociation('Sépare les gestes du poète : regarder, honorer, alerter.'),
      cinq: guideAssociation('Sépare les gestes du poète : regarder, honorer, alerter.'),
      longue: {
        methode: 'Lis tout le poème et suis le regard du poète.',
        hint: 'Observe les verbes, les images et le dernier vers.',
      },
    },
  },
  {
    id: 'f4-conflits-valeurs-theatre',
    title: 'Conflits de valeurs au théâtre',
    memo: [
      'Un **conflit de valeurs** oppose deux idées de ce qui est bien, comme la **loyauté** et la vérité.',
      'Un **dilemme** oblige à choisir entre deux options qui ont toutes un coût.',
      'Sur scène, on obéit, on désobéit ou on trahit : le spectateur se demande ce qu’il ferait.',
    ],
    programme: prog4('valeurs', 'des systèmes de valeurs s’incarnent, s’opposent et se dépassent'),
    faits: [
      prog4('deliberation', 'la scène est un espace de délibération et de construction de soi'),
      prog4('dilemmes', 'Il perçoit les conflits de loyauté, les dilemmes qui peuvent en résulter'),
      acad4('conflit', 'Antagonisme entre des forces contraires.'),
      acad4(
        'loyaute',
        'Respect de la vérité, fidélité à la parole donnée, aux engagements pris ; droiture, honnêteté.',
      ),
      acad4(
        'justice',
        "exigence morale qui fait que l'on rend à chacun ce qui lui appartient, que l'on respecte les droits d'autrui",
      ),
    ],
    sens: {
      type: 'savais-tu',
      text: 'Au théâtre, la scène est un espace de délibération et de construction de soi.',
      fait: prog4('deliberation-sens', 'la scène est un espace de délibération et de construction de soi'),
    },
    banque: CONFLITS,
    guide: {
      qcm: {
        methode: 'Relève ce que veut chaque personnage et ce que cela coûte.',
        hint: 'Cherche les deux valeurs qui s’opposent dans les répliques.',
      },
      ecrire: { methode: 'Lis les répliques et repère qui parle.', hint: 'Relis les paroles de chaque personnage.' },
      piege: {
        methode: 'Distingue qui promet, qui craint et qui agit.',
        hint: 'Cherche ce que dit chaque personnage, pas ce qu’on dit de lui.',
      },
      paires: guideAssociation('Sépare les valeurs, les attitudes et les choix difficiles.'),
      cinq: guideAssociation('Sépare les valeurs, les attitudes et les choix difficiles.'),
      longue: {
        methode: 'Lis la scène et repère ce qui oppose les personnages.',
        hint: 'Compare les répliques et les gestes entre parenthèses.',
      },
    },
  },
  {
    id: 'f4-lumieres',
    title: 'Les Lumières',
    memo: [
      'Les Lumières défendent l’**esprit critique** : examiner, douter, oser dénoncer.',
      'Elles combattent le **préjugé**, au nom de l’**égalité**, de la justice et du savoir.',
      'Leur héritage est fragile : il faut le défendre.',
    ],
    programme: prog4(
      'lumieres',
      'Examiner, critiquer, douter, oser dénoncer, forger une pensée affranchie de la tutelle des dogmes et des préjugés',
    ),
    faits: [
      prog4('force', 'la force émancipatrice des idées qu’elles ont fait émerger'),
      prog4('combats', 'en faveur de l’égalité, de la justice comme de l’accès au savoir'),
      prog4('fragile', 'l’héritage des Lumières est fragile et qu’il mérite d’être porté et défendu'),
      prog4('interroger', 'une manière d’interroger le monde avec exigence et sensibilité'),
    ],
    sens: {
      type: 'savais-tu',
      text: 'L’héritage des Lumières est fragile : il mérite d’être porté et défendu.',
      fait: prog4('fragile-sens', 'l’héritage des Lumières est fragile et qu’il mérite d’être porté et défendu'),
    },
    banque: LUMIERES,
    guide: {
      qcm: {
        methode: 'Cherche ce que le texte refuse, puis ce qu’il défend.',
        hint: 'Observe les questions posées et les droits réclamés.',
      },
      ecrire: { methode: 'Lis le texte et repère qui agit.', hint: 'Relis les paroles et les gestes.' },
      piege: {
        methode: 'Distingue l’avis combattu et l’avis défendu.',
        hint: 'Cherche les mots qui annoncent la réponse : « pourtant », « je réponds ».',
      },
      paires: guideAssociation('Sépare les attitudes, les idées combattues et les valeurs.'),
      cinq: guideAssociation('Sépare les attitudes, les idées combattues et les valeurs.'),
      longue: {
        methode: 'Lis le texte en entier et relève ce qui est refusé, puis défendu.',
        hint: 'Compare les questions posées et les réponses données.',
      },
    },
  },
];

export const FAITS_CULTURE_4E = faitsDe(NOTIONS);
export const BANQUES_CULTURE_4E = [FICTION, POESIE_TERRE, CONFLITS, LUMIERES] as const;
export const F4_CULTURE: readonly Skill[] = NOTIONS.map(notionLettres4e);
