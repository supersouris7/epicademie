import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { associationNumerotee, notion, qcm, saisie } from './outils.ts';

// ——— Usages responsables : cyberviolence, vie privée, propriété intellectuelle, accès frauduleux ———

interface Categorie {
  readonly label: string;
  readonly scenes: readonly [string, string];
  /** Ce qui définit la catégorie (pour expliquer une erreur). */
  readonly regle: string;
}

const USURPATION: Categorie = {
  label: 'une usurpation d’identité',
  scenes: [
    'Un élève crée un faux profil avec le nom et la photo d’un camarade, puis écrit des messages en son nom.',
    'Quelqu’un utilise le nom et la photo d’une élève pour s’inscrire à un jeu et tromper les autres joueurs.',
  ],
  regle: 'se faire passer pour quelqu’un d’autre avec ses données',
};
const HARCELEMENT: Categorie = {
  label: 'du cyberharcèlement',
  scenes: [
    'Pendant des semaines, plusieurs élèves envoient chaque soir des messages méchants à la même camarade.',
    'Un groupe de messagerie se moque chaque jour du même élève, qui ne peut pas se défendre seul.',
  ],
  regle: 'répéter des attaques en ligne contre quelqu’un qui ne peut pas se défendre seul',
};
const VIE_PRIVEE: Categorie = {
  label: 'une atteinte à la vie privée',
  scenes: [
    'Un élève publie sur un réseau social une photo d’un camarade prise chez lui, sans lui demander son accord.',
    'Un élève diffuse dans un groupe une conversation privée d’un ami, sans son accord.',
  ],
  regle: 'montrer la vie privée de quelqu’un à d’autres sans son accord',
};
const REPRODUCTION: Categorie = {
  label: 'une reproduction illicite d’une œuvre',
  scenes: [
    'Un élève copie sur son site la photo d’un paysage prise par un photographe, sans l’accord de celui-ci.',
    'Un élève met en ligne sur son blog la chanson d’un artiste, sans l’autorisation de l’auteur.',
  ],
  regle: 'copier une œuvre sans le consentement de son auteur',
};
const ACCES: Categorie = {
  label: 'un accès frauduleux à un compte',
  scenes: [
    'Un élève trouve le mot de passe d’un camarade et ouvre son compte sans permission, pour lire ses messages.',
    'Un élève fouille les fichiers de la session d’un camarade, restée ouverte, sans permission.',
  ],
  regle: 'entrer dans le compte d’un autre sans en avoir le droit',
};

const QUATRE: readonly Categorie[] = [USURPATION, HARCELEMENT, VIE_PRIVEE, REPRODUCTION];
const CINQ: readonly Categorie[] = [...QUATRE, ACCES];

const maj1 = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const pourquoi = (c: Categorie) => `${maj1(c.regle)}, c’est ${c.label} : ce n’est pas la situation décrite.`;

const niveau1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(QUATRE);
  const scene = rng.pick(c.scenes);
  return {
    prompt: `${scene} Comment appelle-t-on ce comportement ?`,
    ...qcm(
      rng,
      c.label,
      rng
        .shuffle(QUATRE.filter((x) => x !== c))
        .slice(0, 2)
        .map((x) => ({ label: x.label, why: pourquoi(x) })),
    ),
    hint: 'Cherche ce que fait l’élève : se faire passer pour un autre, harceler, montrer sa vie privée ou copier une œuvre.',
    steps: [
      'Lis la situation et repère ce que fait l’élève.',
      'Compare avec chaque proposition : laquelle décrit exactement cette action ?',
      `Choisis **${c.label}**.`,
    ],
    targetSeconds: 30,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const trois = rng.shuffle(CINQ).slice(0, 3);
    return {
      prompt: 'Lis les situations du document, puis associe chacune à ce qu’elle représente.',
      ...associationNumerotee(
        rng,
        'Situation',
        trois.map((c) => [rng.pick(c.scenes), c.label] as const),
      ),
      hint: 'Pour chaque situation, demande-toi : que fait l’élève, et envers qui ?',
      steps: [
        'Lis les trois situations une par une.',
        'Commence par celle que tu reconnais le mieux, puis écarte-la.',
        `Associe les trois situations à leur nom : ${trois.map((c) => `**${c.label}**`).join(', ')}.`,
      ],
      targetSeconds: 55,
    };
  }
  const c = rng.pick(CINQ);
  return {
    prompt: `${rng.pick(c.scenes)} De quoi s’agit-il ?`,
    ...qcm(
      rng,
      c.label,
      rng
        .shuffle(CINQ.filter((x) => x !== c))
        .slice(0, 3)
        .map((x) => ({ label: x.label, why: pourquoi(x) })),
    ),
    hint: 'Compare ce que fait l’élève avec la définition de chaque proposition.',
    steps: [
      'Repère l’action : qui fait quoi, et sans l’accord de qui ?',
      `Retiens ceci : ${c.regle}, c’est ${c.label}.`,
      `Choisis **${c.label}**.`,
    ],
    targetSeconds: 40,
  };
};

interface Trou {
  readonly theme: string;
  readonly parts: readonly [string, string];
  readonly options: readonly string[];
  readonly bonne: string;
  readonly regle: string;
}

const TROUS: readonly Trou[] = [
  {
    theme: 'une photo publiée',
    parts: ['Publier la photo d’un camarade sans son accord porte atteinte à sa ', '.'],
    options: ['vie privée', 'identification', 'sauvegarde', 'connexion'],
    bonne: 'vie privée',
    regle: 'Chacun a droit au respect de sa vie privée, y compris pour sa photo.',
  },
  {
    theme: 'la copie d’une œuvre',
    parts: ['Copier l’œuvre d’un auteur sans son consentement est ', '.'],
    options: ['illicite', 'autorisé', 'gratuit', 'anonyme'],
    bonne: 'illicite',
    regle: 'Toute reproduction faite sans le consentement de l’auteur est illicite.',
  },
  {
    theme: 'un faux profil',
    parts: ['Utiliser le nom et la photo d’une autre personne pour se faire passer pour elle est une ', '.'],
    options: ['usurpation d’identité', 'authentification', 'géolocalisation', 'sauvegarde'],
    bonne: 'usurpation d’identité',
    regle: 'Faire usage des données d’une personne pour troubler sa tranquillité est une usurpation d’identité.',
  },
  {
    theme: 'des attaques répétées en ligne',
    parts: ['Un acte agressif répété sur Internet contre une victime qui ne peut se défendre seule est du ', '.'],
    options: ['cyberharcèlement', 'hameçonnage', 'téléchargement', 'routage'],
    bonne: 'cyberharcèlement',
    regle: 'C’est la définition du cyberharcèlement : un acte agressif, répété, par des moyens électroniques.',
  },
  {
    theme: 'le compte d’un camarade',
    parts: ['Entrer dans le compte d’un camarade sans permission est un accès ', '.'],
    options: ['frauduleux', 'autorisé', 'gratuit', 'anonyme'],
    bonne: 'frauduleux',
    regle: 'Accéder frauduleusement à un système de données est puni par la loi.',
  },
  {
    theme: 'le droit d’auteur',
    parts: ['Sans le ', ' de l’auteur, copier son œuvre est illicite.'],
    options: ['consentement', 'nom', 'prix', 'numéro'],
    bonne: 'consentement',
    regle: 'Toute reproduction faite sans le consentement de l’auteur est illicite.',
  },
  {
    theme: 'une conversation privée',
    parts: ['Chacun a droit au respect de sa ', ', même sur Internet.'],
    options: ['vie privée', 'connexion', 'sauvegarde', 'adresse'],
    bonne: 'vie privée',
    regle: 'Chacun a droit au respect de sa vie privée.',
  },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.pick(TROUS);
  const options = rng.shuffle(t.options);
  return {
    prompt: `Complète la phrase sur ${t.theme}.`,
    answer: {
      kind: 'cloze',
      parts: [...t.parts],
      blanks: [{ mode: 'list', options, correct: options.indexOf(t.bonne) }],
    },
    hint: 'Relis la phrase et cherche le mot qui décrit exactement ce comportement.',
    steps: [
      'Lis le début de la phrase : quel comportement est décrit ?',
      `Retiens ceci : ${t.regle.charAt(0).toLowerCase()}${t.regle.slice(1)}`,
      `Choisis **${t.bonne}**.`,
    ],
    targetSeconds: 40,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 3) === 0) {
    const type = rng.int(0, 1) === 0;
    return {
      prompt: type
        ? 'Un élève reçoit chaque jour des moqueries répétées dans un groupe de messagerie. Écris le numéro national unique d’alerte.'
        : 'Une élève est harcelée en ligne par plusieurs personnes. Écris le numéro national d’alerte qu’elle peut appeler.',
      ...saisie(
        ['3018'],
        [
          ['17', 'Le 17 est le numéro de la police ; pour le cyberharcèlement, le numéro national est le 3018.'],
          ['3117', 'Ce numéro n’est pas celui du cyberharcèlement : le numéro national unique est le 3018.'],
        ],
      ),
      hint: 'Le numéro est géré par l’association e-Enfance.',
      steps: [
        'Repère la situation : des moqueries répétées sur Internet, c’est du cyberharcèlement.',
        'Retiens ceci : un numéro national unique permet d’alerter dans ce cas.',
        'Écris **3018**.',
      ],
      targetSeconds: 35,
    };
  }
  const paires = CINQ.map((c) => [rng.pick(c.scenes), c.label] as const);
  return {
    prompt: 'Lis les situations du document, puis associe chacune à ce qu’elle représente.',
    ...associationNumerotee(rng, 'Situation', paires),
    hint: 'Une situation peut ressembler à une autre : cherche ce qui est fait et envers qui.',
    steps: [
      'Lis les cinq situations, puis les cinq noms.',
      'Associe d’abord les situations les plus faciles, puis écarte-les.',
      'Associe chaque situation à **son nom exact**, sans utiliser deux fois le même.',
    ],
    targetSeconds: 85,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const faits = rng.shuffle(CINQ).slice(0, 4);
  const cible = rng.pick(faits);
  const lignes = faits.map((c, i) => `Fait ${i + 1} : ${rng.pick(c.scenes)}`);
  const numero = faits.indexOf(cible) + 1;
  return {
    prompt: `Un élève délégué relève quatre faits dans le journal de la vie scolaire. Lis-les, puis écris le numéro du fait qui représente ${cible.label}.`,
    figure: { kind: 'document', title: 'Journal de la vie scolaire', lines: lignes },
    answer: num(numero),
    traps: traps(
      r(numero),
      faits
        .map((c, i) => [i + 1, `Le fait ${i + 1} représente ${c.label}, pas ${cible.label}.`] as const)
        .filter((_, i) => i + 1 !== numero),
    ),
    hint: 'Lis chaque fait, nomme-le, puis cherche celui qui correspond à la demande.',
    steps: [
      'Lis les quatre faits un par un.',
      'Donne un nom à chaque fait : usurpation, harcèlement, vie privée, reproduction, accès à un compte.',
      `Repère celui qui représente ${cible.label} : **le fait ${numero}**.`,
    ],
    targetSeconds: 90,
  };
};

export const usages3e = notion(
  {
    id: 't3-usages-responsables',
    title: 'Usages responsables du numérique',
    memo: [
      'Chacun est responsable de ses actes en ligne : **usurpation d’identité**, **cyberharcèlement**, atteinte à la vie privée, copie d’une œuvre sans accord ou entrée dans le compte d’un autre.',
      'Respecte la **propriété intellectuelle** : sans le consentement de l’auteur, la reproduction est illicite. En cas de cyberharcèlement, le 3018 alerte.',
    ],
    classe: '3e',
    attendu:
      'Appréhender la responsabilité de chacun dans les dérives (cyberviolence, atteinte à la vie privée, aux données personnelles, usurpation d’identité)',
    sources: [
      'code-penal-226-4-1',
      'code-penal-323-1',
      'code-civil-9',
      'cpi-l111-1',
      'cpi-l122-4',
      'education-cyberharcelement',
      'education-politique-harcelement',
    ],
    sens: [
      {
        type: 'usage',
        text: 'Le 3018 est le numéro national unique pour alerter en cas de cyberharcèlement.',
        source: 'education-politique-harcelement',
        citation:
          'Le numéro d’alerte 3018, opéré par l’association e-Enfance, est le numéro national unique pour alerter en cas de situation de harcèlement et de cyberharcèlement.',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
