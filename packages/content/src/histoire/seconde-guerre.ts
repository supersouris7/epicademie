import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';
import { PREUVES as P } from './seconde-guerre-sources.ts';

/**
 * 3e, « La Seconde Guerre mondiale » (lot hi-3e-02, repassé par rp-hi-3e-02) : suite du thème 1 du programme du
 * cycle 4, « L’Europe, un théâtre majeur des guerres totales (1914-1945) ». Sujet sensible : énoncés sobres, sans
 * détail inutile. Les faits sont dans `seconde-guerre-sources.ts` avec leur citation exacte ; les textes à lire du
 * niveau 5 sont écrits pour l’exercice.
 */
export const SOURCE = 'cycle4-2020';

const PROGRAMME = 'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020), histoire, classe de troisième';

const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de troisième.';

/** Repère daté de la remise en ordre (niveau 3), du plus ancien au plus récent. */
type Repere = Preuve & { readonly label: string; readonly date: string };

export interface NotionGuerre extends NotionGuidee {
  readonly frise: readonly Repere[];
}

/** Une année seule ou précédée de « en ». */
const annee = (a: string) => [a, `en ${a}`, `l’an ${a}`, `l’année ${a}`];

/** Un mot ou un groupe nominal, avec ou sans article. */
const mot = (word: string, ...articles: string[]) => [word, ...articles.map((a) => `${a}${word}`)];

const FRISE_ANEANTISSEMENT: readonly Repere[] = [
  { ...P.pologne, label: 'L’invasion de la Pologne par l’Allemagne', date: '1939' },
  { ...P.frontEst, label: 'L’attaque de l’URSS par Hitler', date: '1941' },
  { ...P.debarquement, label: 'Le débarquement allié en Normandie', date: '1944' },
  { ...P.japon, label: 'La capitulation du Japon', date: '1945' },
];

const aneantissement: NotionGuerre = {
  id: 'h3-guerre-aneantissement',
  title: 'La Seconde Guerre mondiale, une guerre d’anéantissement',
  memo: [
    'De 1939 à 1945, la guerre est **planétaire**, avec une violence de masse contre les soldats et les **civils**.',
    'En 1941, Hitler attaque l’**URSS** : à l’Est commence une **guerre d’anéantissement**, pour conquérir un **espace vital**.',
    'En août 1945, deux **bombes atomiques** frappent Hiroshima puis Nagasaki.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'La Seconde Guerre mondiale est la seule guerre de l’histoire où l’arme atomique a servi.',
    source: P.atomique.source,
    citation: P.atomique.quote,
  },
  frise: FRISE_ANEANTISSEMENT,
  faits: [
    {
      ...P.programmeAneantissement,
      q: 'Qu’est-ce qui caractérise la Seconde Guerre mondiale ?',
      a: 'la violence de masse et l’anéantissement',
      wrong: [
        { label: 'des combats limités à une seule frontière', why: 'Le conflit a des dimensions planétaires.' },
        { label: 'une longue paix armée, sans combats', why: 'Les combats sont au contraire d’une grande violence.' },
        { label: 'des combats qui épargnent les civils', why: 'Les civils sont eux aussi au cœur du conflit.' },
      ],
      gap: [
        'Une guerre qui vise la destruction complète de l’adversaire s’appelle une guerre d’',
        '.',
        ['anéantissement', 'aneantissement', 'extermination'],
      ],
      indice: 'Pense à une violence qui veut détruire entièrement.',
      etapes: [
        'Pense aux soldats et aux civils tués en très grand nombre.',
        'Cherche l’idée d’une destruction voulue jusqu’au bout.',
      ],
    },
    {
      ...P.programmeAneantissement,
      q: 'Quelle est l’étendue de la Seconde Guerre mondiale ?',
      a: 'il touche la planète entière',
      wrong: [
        { label: 'il reste limité à la France', why: 'La guerre touche bien d’autres pays.' },
        { label: 'il ne concerne que l’Europe de l’Ouest', why: 'On combat aussi à l’Est et face au Japon.' },
        { label: 'il oppose seulement deux pays voisins', why: 'De nombreux pays sont engagés.' },
      ],
      gap: [
        'La Seconde Guerre mondiale est un conflit aux dimensions ',
        '.',
        ['planétaires', 'planetaires', 'mondiales', 'internationales'],
      ],
      indice: 'Pense à l’URSS et au Japon, très loin de la France.',
      etapes: [
        'Pense aux lieux des combats : Europe, URSS, Japon.',
        'Demande-toi quelle étendue réunit tous ces lieux.',
      ],
    },
    {
      ...P.declaree,
      q: 'Après quelle agression la France entre-t-elle en guerre en septembre 1939 ?',
      a: 'l’attaque allemande contre la Pologne',
      wrong: [
        { label: 'l’attaque allemande contre l’URSS', why: 'L’URSS n’est attaquée qu’en 1941.' },
        { label: 'la bombe lancée sur Hiroshima', why: 'Hiroshima est bombardée en 1945.' },
        { label: 'le débarquement en Normandie', why: 'Le débarquement a lieu en 1944.' },
      ],
      gap: ['Le 3 septembre 1939, la guerre est déclarée après l’agression allemande contre la ', '.', ['Pologne']],
      indice: 'Le pays attaqué se situe à l’est de l’Allemagne.',
      etapes: [
        'Place-toi au tout début de la guerre, en 1939.',
        'Cherche le voisin de l’Allemagne envahi à ce moment.',
      ],
    },
    {
      ...P.frontEst,
      q: 'Sur quel front se déroule la « guerre d’anéantissement » à partir de 1941 ?',
      a: 'le front de l’Est',
      wrong: [
        { label: 'le front de l’Ouest', why: 'Cette expression vise la guerre contre l’URSS.' },
        { label: 'le front intérieur français', why: 'Le front intérieur désigne l’arrière, loin des combats.' },
        { label: 'le front du Pacifique', why: 'Dans le Pacifique, on combat le Japon, pas l’URSS.' },
      ],
      gap: ['Face à l’URSS, l’Allemagne combat sur le front de l’', '.', ['Est']],
      indice: 'Situe l’URSS par rapport à l’Allemagne.',
      etapes: ['Imagine une carte de l’Europe centrée sur l’Allemagne.', 'Repère de quel côté se trouve l’URSS.'],
    },
    {
      ...P.frontEst,
      q: 'Quel pays Hitler attaque-t-il le 22 juin 1941 ?',
      a: 'l’URSS',
      wrong: [
        { label: 'le Japon', why: 'Le Japon n’est pas attaqué par l’Allemagne.' },
        { label: 'la Suisse', why: 'La Suisse n’est pas la cible de cette attaque.' },
        { label: 'la Pologne', why: 'La Pologne est envahie dès 1939.' },
      ],
      gap: [
        'Le 22 juin 1941, Hitler attaque l’',
        '.',
        ['URSS', 'U.R.S.S.', 'U.R.S.S', 'Union soviétique', 'Union sovietique'],
      ],
      indice: 'C’est l’immense État communiste dirigé par Staline.',
      etapes: ['Pense à l’année où s’ouvre la guerre à l’Est.', 'Cherche le grand État communiste de cette époque.'],
    },
    {
      ...P.barbarossa,
      q: 'Quel nom porte l’opération allemande lancée en juin 1941 ?',
      a: 'l’opération Barbarossa',
      wrong: [
        { label: 'le pacte germano-soviétique', why: 'Le pacte de 1939 est un accord, pas une attaque.' },
        { label: 'l’Union sacrée', why: 'L’Union sacrée date de 1914.' },
        { label: 'le débarquement de Normandie', why: 'Ce débarquement allié a lieu en 1944.' },
      ],
      gap: ['L’attaque allemande de juin 1941 porte le nom d’opération ', '.', ['Barbarossa', 'Barbarosse']],
      indice: 'Le nom commence par la lettre B.',
      etapes: [
        'Rappelle-toi l’attaque qui ouvre la guerre à l’Est.',
        'Retrouve le nom de code donné à cette opération.',
      ],
    },
    {
      ...P.espaceVital,
      q: 'Comment les nazis nomment-ils les territoires qu’ils veulent prendre à l’Est ?',
      a: 'l’espace vital',
      wrong: [
        { label: 'la zone libre', why: 'La zone libre est une partie de la France.' },
        { label: 'l’empire colonial', why: 'Un empire colonial regroupe des territoires lointains.' },
        { label: 'le front intérieur', why: 'Le front intérieur désigne l’arrière d’un pays en guerre.' },
      ],
      gap: ['Les nazis veulent aménager à l’Est un « espace ', ' » aux dépens des habitants.', ['vital']],
      indice: 'L’adjectif évoque ce qui serait nécessaire pour vivre.',
      etapes: [
        'Pense au projet nazi de conquête à l’Est.',
        'Cherche l’expression qui présente ces terres comme indispensables.',
      ],
    },
    {
      ...P.causeGenocides,
      q: 'La radicalisation de la guerre à l’Est est une des causes de quels crimes ?',
      a: 'les génocides des Juifs et des Tsiganes',
      wrong: [
        { label: 'la crise de 1929', why: 'La crise de 1929 précède la guerre.' },
        { label: 'la révolution russe', why: 'La révolution russe date de 1917.' },
        { label: 'les mutineries de 1917', why: 'Elles appartiennent à la Première Guerre mondiale.' },
      ],
      gap: [
        'La radicalisation de la guerre à l’Est est une des causes des ',
        ' des Juifs et des Tsiganes.',
        ['génocides', 'genocides', 'massacres', 'exterminations'],
      ],
      indice: 'Il s’agit de la destruction voulue de groupes humains.',
      etapes: [
        'Observe : à l’Est, la violence devient extrême.',
        'Cherche les crimes qui visent à détruire des peuples.',
      ],
    },
    {
      ...P.civils,
      q: 'Dans la Seconde Guerre mondiale, qui est au cœur du conflit, comme acteurs et victimes ?',
      a: 'les civils',
      wrong: [
        { label: 'les seuls généraux', why: 'Le conflit frappe toute la population.' },
        { label: 'les seuls soldats', why: 'Les non-militaires agissent et souffrent aussi.' },
        { label: 'les seuls diplomates', why: 'La guerre touche bien au-delà des diplomates.' },
      ],
      gap: ['Les personnes non militaires, les ', ', sont actrices et victimes du conflit.', ['civils']],
      indice: 'Pense à ceux qui ne portent pas d’uniforme.',
      etapes: [
        'Imagine une ville bombardée pendant la guerre.',
        'Demande-toi comment on appelle ses habitants non soldats.',
      ],
    },
    {
      ...P.hiroshima,
      q: 'Quelle ville reçoit la première bombe atomique, le 6 août 1945 ?',
      a: 'Hiroshima',
      wrong: [
        { label: 'Nagasaki', why: 'Nagasaki est bombardée trois jours après, le 9 août.' },
        { label: 'Rethondes', why: 'Rethondes est un lieu d’armistice, en France.' },
        { label: 'Vichy', why: 'Vichy est le siège du gouvernement français.' },
      ],
      gap: ['Le 6 août 1945, la première bombe atomique est larguée sur ', '.', ['Hiroshima']],
      indice: 'C’est une ville japonaise, frappée avant Nagasaki.',
      etapes: ['Place-toi à la fin de la guerre contre le Japon.', 'Retrouve la première des deux villes bombardées.'],
    },
    {
      ...P.croisade,
      q: 'Quels objectifs la guerre contre l’URSS mêle-t-elle ?',
      a: 'militaires, politiques, économiques et raciaux',
      wrong: [
        {
          label: 'la seule défense des frontières allemandes',
          why: 'C’est l’Allemagne qui attaque pour prendre des terres.',
        },
        { label: 'la seule libération de la France', why: 'Cette guerre ne vise pas à libérer la France.' },
        { label: 'la recherche d’un accord de paix', why: 'Le but est de détruire, non de négocier.' },
      ],
      gap: [
        'La guerre contre l’URSS mêle des objectifs militaires, politiques, économiques et ',
        '.',
        ['raciaux', 'racistes', 'idéologiques', 'ideologiques'],
      ],
      indice: 'Pense à l’idéologie nazie qui classe les êtres humains.',
      etapes: [
        'Rappelle-toi que les nazis prétendent classer les peuples.',
        'Cherche l’adjectif formé à partir de cette idée de « race ».',
      ],
    },
    {
      ...P.pacte,
      q: 'Quel accord l’Allemagne et l’URSS signent-elles le 23 août 1939 ?',
      a: 'le pacte germano-soviétique',
      wrong: [
        { label: 'le traité de Versailles', why: 'Le traité de Versailles date de 1919.' },
        { label: 'l’armistice de Rethondes', why: 'En 1940, il concerne la France et l’Allemagne.' },
        { label: 'l’opération Barbarossa', why: 'C’est une attaque, lancée en 1941.' },
      ],
      gap: ['Le 23 août 1939, l’Allemagne et l’URSS signent le pacte germano-', '.', ['soviétique', 'sovietique']],
      indice: 'Le nom réunit les deux pays signataires.',
      etapes: [
        'Repère la date : juste avant le début de la guerre.',
        'Construis le nom à partir des deux pays qui signent.',
      ],
    },
    {
      ...P.japon,
      q: 'Quel événement met fin à la Seconde Guerre mondiale le 2 septembre 1945 ?',
      a: 'la capitulation du Japon',
      wrong: [
        { label: 'la victoire en Europe', why: 'La victoire en Europe date du 8 mai.' },
        { label: 'le débarquement en Normandie', why: 'Il a lieu en juin 1944.' },
        { label: 'l’armistice de Rethondes', why: 'Il est signé en juin 1940.' },
      ],
      gap: ['Le 2 septembre 1945, le Japon signe sa ', '.', ['capitulation', 'reddition']],
      indice: 'C’est le fait de reconnaître sa défaite et d’arrêter le combat.',
      etapes: ['Observe la date : après les deux bombes d’août.', 'Cherche le mot pour un pays qui se rend.'],
    },
  ],
  paires3: [
    ['Opération Barbarossa', 'attaque contre l’URSS'],
    ['Espace vital', 'terres convoitées à l’Est'],
    ['Hiroshima', 'ville bombardée le 6 août'],
  ],
  paires5: [
    ['23 août 1939', 'pacte germano-soviétique'],
    ['3 septembre 1939', 'entrée en guerre de la France'],
    ['22 juin 1941', 'attaque de l’URSS'],
    ['8 mai 1945', 'victoire en Europe'],
    ['2 septembre 1945', 'capitulation du Japon'],
  ],
  ordre: {
    reperes: FRISE_ANEANTISSEMENT.map((r) => r.label),
    reponse: '1939, 1941, 1944, puis 1945',
    indice: 'Commence par l’événement qui déclenche la guerre.',
    etapes: [
      'Place d’abord le début de la guerre, puis l’attaque à l’Est.',
      'Mets ensuite le débarquement, et la fin face au Japon.',
    ],
  },
  libres: [
    {
      ...P.frontEst,
      q: 'Comment appelle-t-on la guerre menée à l’Est, qui vise à détruire complètement l’ennemi ?',
      accepted: [
        'guerre d’anéantissement',
        'une guerre d’anéantissement',
        'la guerre d’anéantissement',
        'guerre d’aneantissement',
        'anéantissement',
        'd’anéantissement',
        'guerre d’extermination',
        'une guerre d’extermination',
      ],
      traps: [
        { text: 'guerre de position', why: 'La guerre de position décrit un front figé.' },
        { text: 'guerre totale', why: 'La guerre totale mobilise la société ; ici, on veut détruire.' },
        { text: 'guerre froide', why: 'La guerre froide commence après 1945.' },
      ],
      indice: 'Le mot attendu signifie « destruction complète ».',
      etapes: ['Pense à la violence sur le front de l’Est.', 'Nomme cette guerre d’après son but de destruction.'],
    },
    {
      ...P.frontEst,
      q: 'Quel pays Hitler attaque-t-il le 22 juin 1941 ?',
      accepted: [
        ...mot('URSS', 'l’', 'en ', 'avec l’'),
        'U.R.S.S.',
        'U.R.S.S',
        ...mot('Union soviétique', 'l’'),
        'Union sovietique',
      ],
      traps: [
        { text: 'Pologne', why: 'La Pologne est envahie en 1939.' },
        { text: 'Royaume-Uni', why: 'Le Royaume-Uni est déjà en guerre depuis 1939.' },
        { text: 'Russie', why: 'En 1941, la Russie fait partie d’un État plus grand : écris son nom.' },
      ],
      indice: 'C’est l’État communiste dirigé par Staline.',
      etapes: ['Pense au début de la guerre à l’Est.', 'Écris le nom de ce grand État.'],
    },
    {
      ...P.hiroshima,
      q: 'Quelle ville est bombardée le 9 août 1945, après Hiroshima ?',
      accepted: mot('Nagasaki', 'à '),
      traps: [
        { text: 'Hiroshima', why: 'Hiroshima est bombardée le 6 août.' },
        { text: 'Tokyo', why: 'La seconde bombe atomique vise une autre ville.' },
      ],
      indice: 'C’est la seconde ville japonaise frappée.',
      etapes: ['Rappelle-toi les deux bombes d’août 1945.', 'Écris le nom de la deuxième ville.'],
    },
    {
      ...P.japon,
      q: 'En quelle année le Japon capitule-t-il, ce qui termine la guerre ?',
      accepted: annee('1945'),
      traps: [
        { text: '1944', why: '1944 est l’année du débarquement en Normandie.' },
        { text: '1941', why: 'En 1941, la guerre s’étend au lieu de finir.' },
      ],
      indice: 'C’est l’année des bombes atomiques.',
      etapes: ['Pense à la dernière année du conflit.', 'Écris cette année en chiffres.'],
    },
    {
      ...P.barbarossa,
      q: 'Quel nom porte l’opération allemande lancée contre l’URSS ?',
      accepted: [...mot('Barbarossa', 'opération ', 'l’opération '), 'Barbarosse', 'opération Barbarosse'],
      traps: [
        { text: 'Union sacrée', why: 'L’Union sacrée est un appel de 1914.' },
        { text: 'Blitz', why: 'Ce mot ne nomme pas l’attaque de 1941.' },
      ],
      indice: 'Le nom commence par la lettre B.',
      etapes: ['Pense à l’attaque du 22 juin 1941.', 'Écris son nom de code.'],
    },
    {
      ...P.bombardements,
      q: 'Comment appelle-t-on les personnes non militaires, touchées par les bombardements de masse ?',
      accepted: [...mot('civils', 'les ', 'des '), 'civil', 'un civil', 'les populations civiles', 'population civile'],
      traps: [
        { text: 'soldats', why: 'Les soldats sont des militaires.' },
        { text: 'généraux', why: 'Les généraux sont des militaires.' },
      ],
      indice: 'Ces personnes ne portent pas d’uniforme.',
      etapes: ['Imagine les habitants d’une ville bombardée.', 'Nomme ceux qui ne sont pas soldats.'],
    },
  ],
  docs: [
    {
      title: 'À l’Est, été 1941',
      lines: [
        'Texte imaginé : en juin 1941, l’armée allemande envahit le territoire soviétique.',
        'Les chefs nazis veulent prendre ces terres aux dépens de leurs habitants.',
        'Leur but dépasse la victoire : il faut détruire complètement l’adversaire.',
      ],
      qs: [
        {
          ...P.barbarossa,
          q: 'Écris le nom de l’opération décrite à la ligne 1.',
          accepted: [...mot('Barbarossa', 'opération ', 'l’opération '), 'Barbarosse', 'opération Barbarosse'],
          traps: [
            { text: 'Union sacrée', why: 'Elle date de 1914.' },
            { text: 'Blitz', why: 'Ce mot ne nomme pas cette attaque.' },
          ],
          indice: 'Son nom commence par un B.',
          etapes: ['Relis la ligne 1 et note la date.', 'Rappelle-toi le nom de code de cette attaque.'],
        },
        {
          ...P.espaceVital,
          q: 'Quelle expression de ton cours désigne les terres convoitées à la ligne 2 ?',
          accepted: ['espace vital', 'l’espace vital', 'un espace vital'],
          traps: [
            { text: 'zone libre', why: 'La zone libre est en France.' },
            { text: 'empire colonial', why: 'Le texte parle de terres à l’Est, pas de colonies.' },
          ],
          indice: 'Deux mots : le second évoque la vie.',
          etapes: [
            'Relis la ligne 2 : il s’agit de prendre des terres.',
            'Retrouve l’expression employée par les nazis.',
          ],
        },
        {
          ...P.frontEst,
          q: 'Quel type de guerre la ligne 3 décrit-elle ?',
          accepted: [
            'guerre d’anéantissement',
            'une guerre d’anéantissement',
            'la guerre d’anéantissement',
            'guerre d’aneantissement',
            'anéantissement',
            'd’anéantissement',
            'guerre d’extermination',
            'une guerre d’extermination',
          ],
          traps: [
            { text: 'guerre de position', why: 'Rien ne dit que le front reste figé.' },
            { text: 'guerre froide', why: 'La guerre froide vient après 1945.' },
          ],
          indice: 'Pense à la destruction complète.',
          etapes: ['Relis la ligne 3 : le but est la destruction.', 'Nomme ce type de guerre.'],
        },
      ],
    },
    {
      title: 'Août 1945',
      lines: [
        'Texte imaginé : un matin d’août, un avion lâche une seule bombe sur une ville du Japon.',
        'La ville est dévastée et de très nombreux civils sont touchés.',
        'Trois jours plus tard, la ville de Nagasaki est frappée à son tour.',
      ],
      qs: [
        {
          ...P.hiroshima,
          q: 'Quel est le nom de la ville évoquée aux lignes 1 et 2 ?',
          accepted: ['Hiroshima', 'à Hiroshima'],
          traps: [
            { text: 'Nagasaki', why: 'La ligne 3 la cite comme la seconde ville.' },
            { text: 'Tokyo', why: 'Ce n’est pas la ville de la première bombe.' },
          ],
          indice: 'La bombe y tombe le 6 août.',
          etapes: [
            'Relis la ligne 3 pour trouver la seconde ville.',
            'Rappelle-toi la ville frappée trois jours avant.',
          ],
        },
        {
          ...P.atomique,
          q: 'Quel adjectif qualifie la nouvelle sorte de bombe décrite dans ce texte ?',
          accepted: ['atomique', 'nucléaire', 'nucleaire', 'bombe atomique', 'la bombe atomique', 'une bombe atomique'],
          traps: [
            { text: 'incendiaire', why: 'Une seule bombe détruit la ville : c’est une arme nouvelle.' },
            { text: 'chimique', why: 'Il ne s’agit pas d’un gaz.' },
          ],
          indice: 'Cette arme utilise l’énergie des atomes.',
          etapes: ['Observe les lignes 1 et 2 : une seule bombe dévaste une ville.', 'Nomme le type de cette arme.'],
        },
      ],
    },
    {
      title: 'Septembre 1939',
      lines: [
        'Texte imaginé : début septembre 1939, l’armée allemande envahit son voisin de l’est.',
        'Quelques jours avant, Hitler s’était entendu avec Staline.',
        'La France et le Royaume-Uni entrent alors en guerre.',
      ],
      qs: [
        {
          ...P.pologne,
          q: 'Quel pays est envahi à la ligne 1 ?',
          accepted: ['Pologne', 'la Pologne'],
          traps: [
            { text: 'URSS', why: 'L’URSS est attaquée en 1941.' },
            { text: 'Autriche', why: 'En septembre 1939, un autre pays est envahi.' },
          ],
          indice: 'La France entre en guerre pour ce pays.',
          etapes: ['Relis la ligne 1 et repère la date.', 'Cherche le voisin de l’Allemagne attaqué en 1939.'],
        },
        {
          ...P.pacte,
          q: 'Avec quel État Hitler s’est-il entendu, d’après la ligne 2 et ton cours ?',
          accepted: [
            ...mot('URSS', 'l’', 'en ', 'avec l’'),
            'U.R.S.S.',
            'U.R.S.S',
            ...mot('Union soviétique', 'l’'),
            'Union sovietique',
          ],
          traps: [
            { text: 'Royaume-Uni', why: 'La ligne 3 dit qu’il entre en guerre contre l’Allemagne.' },
            { text: 'France', why: 'La France entre en guerre contre l’Allemagne.' },
            { text: 'Russie', why: 'En 1939, la Russie fait partie d’un État plus grand : écris son nom.' },
          ],
          indice: 'Staline dirige cet État.',
          etapes: ['Relis la ligne 2 : un nom de dirigeant apparaît.', 'Nomme l’État que ce dirigeant gouverne.'],
        },
      ],
    },
  ],
};

const FRISE_GENOCIDE: readonly Repere[] = [
  { ...P.hitler1933, label: 'L’arrivée d’Hitler au pouvoir', date: '1933' },
  { ...P.nuremberg, label: 'Les lois de Nuremberg', date: '1935' },
  { ...P.cristal, label: 'La nuit de Cristal', date: '1938' },
  { ...P.einsatz, label: 'Les premiers massacres collectifs à l’Est', date: '1941' },
  { ...P.rafle, label: 'La rafle du Vél’ d’Hiv’', date: '1942' },
  { ...P.auschwitz, label: 'La découverte du camp d’Auschwitz', date: '1945' },
];

const genocide: NotionGuerre = {
  id: 'h3-genocide-juifs-tsiganes',
  title: 'Le génocide des Juifs et des Tsiganes',
  memo: [
    'Un **génocide** est l’**extermination** organisée d’un groupe humain : les nazis en commettent un contre les Juifs et les **Tsiganes**.',
    'La violence monte : **ségrégation** (lois de Nuremberg), **ghettos**, massacres des **Einsatzgruppen**, puis **centres de mise à mort**.',
    'La **Shoah**, génocide des Juifs, fait environ 6 millions de victimes.',
  ],
  sens: {
    type: 'usage',
    text: 'Chaque 27 janvier, une journée rappelle les génocides et la prévention des crimes contre l’humanité.',
    source: P.journeeGenocides.source,
    citation: P.journeeGenocides.quote,
  },
  frise: FRISE_GENOCIDE,
  faits: [
    {
      ...P.definition,
      q: 'Qu’est-ce qu’un génocide ?',
      a: 'l’extermination systématique d’un groupe humain',
      wrong: [
        { label: 'un combat entre deux armées', why: 'Un combat oppose des soldats.' },
        { label: 'une crise économique mondiale', why: 'Une crise économique n’est pas une extermination.' },
        { label: 'un accord pour arrêter les combats', why: 'Cet accord s’appelle un armistice.' },
      ],
      gap: [
        'Un génocide est une entreprise d’',
        ' systématique d’un groupe humain.',
        ['extermination', 'anéantissement', 'aneantissement', 'destruction', 'élimination'],
      ],
      indice: 'Pense au fait de vouloir faire disparaître tout un groupe.',
      etapes: [
        'Pense à des personnes tuées pour ce qu’elles sont.',
        'Cherche l’idée d’une destruction organisée de tout un groupe.',
      ],
    },
    {
      ...P.victimes,
      q: 'Contre quelles populations le régime nazi commet-il un génocide ?',
      a: 'les Juifs et les Tsiganes',
      wrong: [
        { label: 'les seuls soldats ennemis', why: 'Le génocide vise des civils pour ce qu’ils sont.' },
        {
          label: 'les seuls habitants des villes bombardées',
          why: 'Les bombardements ne définissent pas un génocide.',
        },
        { label: 'les seuls prisonniers de guerre', why: 'Ce génocide vise des populations entières.' },
      ],
      gap: ['Le régime nazi commet un génocide contre les populations juive et ', '.', ['tsigane', 'tzigane', 'rom']],
      indice: 'Ton cours le cite toujours à côté des Juifs.',
      etapes: [
        'Rappelle-toi les deux populations citées dans ton cours.',
        'Cherche celle qui accompagne la population juive.',
      ],
    },
    {
      ...P.motShoah,
      q: 'Quel mot l’Éducation nationale préfère-t-elle pour le génocide des Juifs ?',
      a: 'la Shoah',
      wrong: [
        { label: 'l’Holocauste', why: 'Ce mot est déconseillé au profit d’un autre.' },
        { label: 'le pogrom', why: 'Un pogrom est une attaque violente, pas ce génocide.' },
        { label: 'la déportation', why: 'La déportation est un transfert forcé vers un camp.' },
      ],
      gap: ['Au mot « Holocauste », on préfère le mot « ', ' » pour le génocide des Juifs.', ['Shoah']],
      indice: 'Le mot commence par la lettre S.',
      etapes: ['Écarte les mots qui désignent une seule violence.', 'Retrouve le nom propre donné à ce génocide.'],
    },
    {
      ...P.shoah,
      q: 'Combien de Juifs sont tués au cours de la Shoah ?',
      a: 'environ 6 millions',
      wrong: [
        { label: 'environ 6 000', why: 'Le bilan se compte en millions.' },
        { label: 'environ 60 000', why: 'Le bilan est bien plus lourd.' },
        { label: 'environ 600 000', why: 'Le bilan est dix fois plus élevé.' },
      ],
      gap: ['Au cours de la Shoah, environ ', ' millions de Juifs sont tués.', ['6', 'six']],
      indice: 'Le bilan se compte en millions.',
      etapes: [
        'Rappelle-toi le chiffre accepté par la plupart des spécialistes.',
        'Écarte les nombres qui se comptent seulement en milliers.',
      ],
    },
    {
      ...P.roms,
      q: 'Selon une estimation citée par le Parlement européen, combien de Roms sont exterminés ?',
      a: 'plus de 500 000',
      wrong: [
        { label: 'environ 500', why: 'Les victimes se comptent en centaines de milliers.' },
        { label: 'environ 5 000', why: 'Le bilan est bien plus lourd.' },
        { label: 'plus de 50 millions', why: 'Ce nombre est cent fois trop grand.' },
      ],
      gap: [
        'Selon une estimation citée par le Parlement européen, plus de ',
        ' Roms sont exterminés.',
        ['500 000', '500000', '500.000', 'cinq cent mille'],
      ],
      indice: 'Le bilan se compte en centaines de milliers.',
      etapes: [
        'Pense à un bilan en centaines de milliers.',
        'Compare avec les chiffres en milliers : ils sont trop petits.',
      ],
    },
    {
      ...P.nuremberg,
      q: 'Quelles lois de 1935 organisent la ségrégation des Juifs en Allemagne ?',
      a: 'les lois de Nuremberg',
      wrong: [
        { label: 'les lois Ferry', why: 'Les lois Ferry concernent l’école en France.' },
        { label: 'les accords Matignon', why: 'Ces accords sont signés en France en 1936.' },
        { label: 'le traité de Versailles', why: 'Ce traité de 1919 suit la Première Guerre mondiale.' },
      ],
      gap: ['En 1935, les lois de ', ' organisent la ségrégation des Juifs.', ['Nuremberg', 'Nurembourg', 'Nürnberg']],
      indice: 'Ces lois portent le nom d’une ville allemande.',
      etapes: [
        'Repère la date : deux ans après l’arrivée d’Hitler.',
        'Retrouve la ville allemande qui donne son nom aux lois.',
      ],
    },
    {
      ...P.einsatz,
      q: 'Quels groupes commettent les premiers massacres collectifs à l’Est en 1941 ?',
      a: 'les Einsatzgruppen',
      wrong: [
        { label: 'les poilus', why: 'Les poilus sont les soldats français de 1914-1918.' },
        { label: 'les Alliés', why: 'Les Alliés combattent l’Allemagne nazie.' },
        { label: 'les maquis', why: 'Les maquis réunissent des résistants.' },
      ],
      gap: [
        'Dès l’été 1941, les premiers massacres collectifs sont commis par les ',
        '.',
        ['Einsatzgruppen', 'Einsatzgruppe', 'Einsatz Gruppen'],
      ],
      indice: 'C’est un mot allemand qui commence par E.',
      etapes: ['Pense à la guerre à l’Est à l’été 1941.', 'Cherche le nom allemand de ces groupes de tueurs.'],
    },
    {
      ...P.centres,
      q: 'Sur quel territoire les nazis installent-ils les centres de mise à mort ?',
      a: 'le territoire polonais',
      wrong: [
        { label: 'le territoire britannique', why: 'Le Royaume-Uni n’est pas envahi.' },
        { label: 'le territoire des États-Unis', why: 'Les États-Unis combattent l’Allemagne.' },
        { label: 'le territoire japonais', why: 'Ces centres sont installés en Europe.' },
      ],
      gap: ['Les centres de mise à mort sont installés sur le territoire ', '.', ['polonais', 'de la Pologne']],
      indice: 'C’est le pays envahi en septembre 1939.',
      etapes: ['Cherche un pays occupé par l’Allemagne à l’Est.', 'Rappelle-toi le premier pays envahi en 1939.'],
    },
    {
      ...P.etapes,
      q: 'Après identifier, exproprier et concentrer, quelle est l’étape ultime du processus ?',
      a: 'l’extermination',
      wrong: [
        { label: 'l’armistice', why: 'Un armistice arrête des combats.' },
        { label: 'la propagande', why: 'La propagande ne figure pas parmi ces étapes.' },
        { label: 'la libération', why: 'La libération met fin à l’occupation.' },
      ],
      gap: ['Identification, expropriation, concentration, puis ', ' : ce sont les quatre étapes.', ['extermination']],
      indice: 'La dernière étape consiste à mettre à mort.',
      etapes: [
        'Suis l’ordre : identifier, prendre les biens, enfermer.',
        'Cherche ce qui vient après, la pire des étapes.',
      ],
    },
    {
      ...P.deportation,
      q: 'Que désigne la « déportation » sous le nazisme ?',
      a: 'le transfert forcé vers un camp',
      wrong: [
        { label: 'un retour volontaire au pays', why: 'La déportation est imposée.' },
        { label: 'le vote d’une loi', why: 'Il s’agit d’un transfert de personnes.' },
        { label: 'un départ à l’armée', why: 'L’appel des soldats se nomme la mobilisation.' },
      ],
      gap: ['Le transfert forcé puis l’enfermement dans un camp s’appelle la ', '.', ['déportation', 'deportation']],
      indice: 'Le mot commence par « dé- ».',
      etapes: [
        'Imagine des personnes emmenées de force loin de chez elles.',
        'Cherche le nom de ce transfert vers un camp.',
      ],
    },
    {
      ...P.ghetto,
      q: 'Comment appelle-t-on un quartier où des Juifs sont obligés de résider ?',
      a: 'un ghetto',
      wrong: [
        { label: 'un maquis', why: 'Un maquis abrite des résistants.' },
        { label: 'une zone libre', why: 'La zone libre est une partie de la France.' },
        { label: 'un centre de mise à mort', why: 'Ce centre est un lieu d’assassinat, pas un quartier.' },
      ],
      gap: ['Un quartier où des Juifs sont tenus de résider est un ', '.', ['ghetto']],
      indice: 'Le mot commence par la lettre G.',
      etapes: ['Pense à un quartier fermé, à part du reste de la ville.', 'Retrouve le nom donné à ce quartier.'],
    },
    {
      ...P.processusTsigane,
      q: 'Quelle suite d’actions mène au génocide des Tsiganes ?',
      a: 'recensement, stérilisations, massacres, déportations',
      wrong: [
        { label: 'mobilisation, combats, armistice', why: 'Ces mots décrivent une guerre entre armées.' },
        { label: 'armistice, paix, reconstruction', why: 'Ces mots désignent la fin d’une guerre.' },
        { label: 'départ volontaire, retour, indemnisation', why: 'Les victimes subissent des violences imposées.' },
      ],
      gap: [
        'Compter et ficher une population, c’est en faire le ',
        '.',
        ['recensement', 'dénombrement', 'denombrement', 'fichage'],
      ],
      indice: 'Les actions commencent par des listes et finissent dans des camps.',
      etapes: [
        'Pense à la façon dont les nazis repèrent d’abord les personnes visées.',
        'Suis ensuite les violences, de plus en plus graves.',
      ],
    },
  ],
  paires3: [
    ['Shoah', 'génocide des Juifs'],
    ['Einsatzgruppen', 'massacres collectifs à l’Est'],
    ['Lois de Nuremberg', 'ségrégation en 1935'],
  ],
  paires5: [
    ['Antisémitisme', 'racisme contre les Juifs'],
    ['Ghetto', 'quartier imposé aux Juifs'],
    ['Nuit de Cristal', 'pogrom de 1938'],
    ['Rafle du Vél’ d’Hiv’', 'arrestations à Paris en 1942'],
    ['27 janvier 1945', 'découverte d’Auschwitz'],
  ],
  ordre: {
    reperes: FRISE_GENOCIDE.map((r) => r.label),
    reponse: '1933, 1935, 1938, 1941, 1942, puis 1945',
    indice: 'Commence par l’arrivée au pouvoir des nazis.',
    etapes: [
      'Place d’abord le pouvoir nazi, puis les lois et le pogrom.',
      'Mets ensuite les massacres, la rafle et la découverte du camp.',
    ],
  },
  libres: [
    {
      ...P.definition,
      q: 'Comment appelle-t-on l’extermination systématique d’un groupe humain ?',
      accepted: mot('génocide', 'un ', 'le '),
      traps: [
        { text: 'pogrom', why: 'Un pogrom est une attaque violente, plus limitée.' },
        { text: 'ségrégation', why: 'La ségrégation sépare des personnes sans les exterminer.' },
      ],
      indice: 'Le mot commence par « géno- ».',
      etapes: ['Pense à la destruction voulue de tout un groupe.', 'Écris le nom de ce crime.'],
    },
    {
      ...P.motShoah,
      q: 'Quel mot, préféré à « Holocauste », désigne le génocide des Juifs ?',
      accepted: mot('Shoah', 'la '),
      traps: [
        { text: 'Holocauste', why: 'C’est le mot déconseillé.' },
        { text: 'Torah', why: 'La Torah est un texte religieux juif.' },
      ],
      indice: 'Il commence par la lettre S.',
      etapes: ['Rappelle-toi le mot employé en cours pour ce génocide.', 'Écris ce nom propre.'],
    },
    {
      ...P.victimes,
      q: 'Avec les Juifs, quel autre peuple subit un génocide commis par les nazis ?',
      accepted: [
        ...mot('Tsiganes', 'les ', 'des '),
        ...mot('Tziganes', 'les ', 'des '),
        'tsigane',
        'tzigane',
        ...mot('Roms', 'les ', 'des '),
      ],
      traps: [
        { text: 'Arméniens', why: 'Leur génocide date de 1915, dans l’Empire ottoman.' },
        { text: 'Polonais', why: 'Le génocide nazi vise les Juifs et un autre peuple.' },
      ],
      indice: 'Ce peuple a deux noms dans ton cours.',
      etapes: ['Pense à la seconde population visée par ce génocide.', 'Écris son nom.'],
    },
    {
      ...P.auschwitz,
      q: 'Quel camp est découvert le 27 janvier 1945 ?',
      accepted: [
        ...mot('Auschwitz', 'le camp d’', 'camp d’', 'à '),
        ...mot('Auschwitz-Birkenau', 'le camp d’', 'camp d’', 'à '),
      ],
      traps: [
        { text: 'Drancy', why: 'Ce n’est pas le camp découvert ce jour-là.' },
        { text: 'Rethondes', why: 'Rethondes est un lieu d’armistice.' },
      ],
      indice: 'Sa découverte a donné sa date à une journée de mémoire.',
      etapes: ['Pense à la date de la journée de mémoire.', 'Écris le nom du camp.'],
    },
    {
      ...P.antisemitisme,
      q: 'Comment appelle-t-on le racisme dirigé contre les Juifs ?',
      accepted: [...mot('antisémitisme', 'l’'), 'antisemitisme'],
      traps: [
        { text: 'antifascisme', why: 'L’antifascisme s’oppose au fascisme.' },
        { text: 'antiparlementarisme', why: 'C’est le rejet du Parlement.' },
      ],
      indice: 'Le mot commence par « anti- ».',
      etapes: ['Pense à la haine qui vise les Juifs.', 'Écris le nom précis de ce racisme.'],
    },
    {
      ...P.rafle,
      q: 'En quelle année a lieu la rafle du Vél’ d’Hiv’, à Paris ?',
      accepted: annee('1942'),
      traps: [
        { text: '1938', why: '1938 est l’année de la nuit de Cristal.' },
        { text: '1945', why: '1945 est l’année de la découverte d’Auschwitz.' },
      ],
      indice: 'La France est alors occupée, avant le STO.',
      etapes: ['Place l’événement pendant l’Occupation, en été.', 'Écris l’année en chiffres.'],
    },
  ],
  docs: [
    {
      title: 'Des violences qui s’aggravent',
      lines: [
        'Texte écrit pour l’exercice : en 1935, des lois allemandes mettent les Juifs à part.',
        'En novembre 1938, un vaste pogrom les vise pendant une nuit.',
        'À l’été 1941, à l’Est, des groupes allemands massacrent des civils juifs.',
      ],
      qs: [
        {
          ...P.nuremberg,
          q: 'De quelle ville les lois de la ligne 1 portent-elles le nom ?',
          accepted: [
            'Nuremberg',
            'Nurembourg',
            'Nürnberg',
            'de Nuremberg',
            'les lois de Nuremberg',
            'lois de Nuremberg',
          ],
          traps: [
            { text: 'Berlin', why: 'Les lois portent le nom d’une autre ville.' },
            { text: 'Vichy', why: 'Vichy est une ville française.' },
          ],
          indice: 'C’est une ville allemande qui commence par N.',
          etapes: ['Relis la ligne 1 et note la date.', 'Rappelle-toi le nom de ces lois.'],
        },
        {
          ...P.cristal,
          q: 'Quel nom donne-t-on à la nuit décrite à la ligne 2 ?',
          accepted: ['nuit de Cristal', 'la nuit de Cristal', 'Nuit de cristal', 'de Cristal', 'Cristal'],
          traps: [
            { text: 'nuit du 4 août', why: 'Elle date de la Révolution française.' },
            { text: 'rafle', why: 'Une rafle est une arrestation en masse.' },
          ],
          indice: 'Cette nuit a lieu en Allemagne, avant la guerre.',
          etapes: ['Relis la ligne 2 : repère le mois et l’année.', 'Retrouve le nom donné à cette nuit.'],
        },
        {
          ...P.einsatz,
          q: 'Quel est le nom allemand des groupes de la ligne 3 ?',
          accepted: ['Einsatzgruppen', 'les Einsatzgruppen', 'Einsatzgruppe', 'Einsatz Gruppen'],
          traps: [
            { text: 'Wehrmacht', why: 'La Wehrmacht est l’armée allemande dans son ensemble.' },
            { text: 'Milice', why: 'La Milice est une organisation de Vichy.' },
          ],
          indice: 'Le mot commence par la lettre E.',
          etapes: ['Relis la ligne 3 et repère la date et le lieu.', 'Écris le nom de ces groupes.'],
        },
      ],
    },
    {
      title: 'Paris, juillet 1942',
      lines: [
        'Texte écrit pour l’exercice : en juillet 1942, la police parisienne arrête des milliers de Juifs.',
        'Parmi eux se trouvent environ 4 000 enfants.',
        'Le gouvernement français accepte de livrer des Juifs à l’occupant.',
      ],
      qs: [
        {
          ...P.rafle,
          q: 'Quel nom porte la grande arrestation décrite aux lignes 1 et 2 ?',
          accepted: [
            'rafle du Vél’ d’Hiv’',
            'la rafle du Vél’ d’Hiv’',
            'rafle du Vél d’Hiv',
            'la rafle du Vél d’Hiv',
            'rafle du Vel d’Hiv',
            'Vél’ d’Hiv’',
            'Vél d’Hiv',
            'Vel d’Hiv',
            'rafle du Vélodrome d’Hiver',
            'Vélodrome d’Hiver',
          ],
          traps: [
            { text: 'exode', why: 'L’exode est la fuite de 1940.' },
            { text: 'nuit de Cristal', why: 'Elle a lieu en Allemagne en 1938.' },
          ],
          indice: 'La rafle porte le nom d’un lieu de sport parisien.',
          etapes: ['Relis la ligne 1 : repère la date et la ville.', 'Rappelle-toi le nom de cette rafle.'],
        },
        {
          ...P.livrer,
          q: 'Quel est le nom de la ville où siège le gouvernement de la ligne 3 ?',
          accepted: ['Vichy', 'à Vichy', 'de Vichy'],
          traps: [
            { text: 'Londres', why: 'À Londres se trouve la France libre.' },
            { text: 'Paris', why: 'Paris est occupée ; le gouvernement siège ailleurs.' },
          ],
          indice: 'Le régime porte le nom de cette ville.',
          etapes: [
            'Relis la ligne 3 : ce gouvernement aide l’occupant.',
            'Cherche la ville qui donne son nom à ce régime.',
          ],
        },
      ],
    },
    {
      title: 'Une date de mémoire',
      lines: [
        'Texte écrit pour l’exercice : le 27 janvier 1945, un camp d’extermination nazi est découvert.',
        'Aujourd’hui, des élèves se recueillent chaque 27 janvier.',
        'Ils pensent à des peuples que les nazis ont voulu faire disparaître.',
      ],
      qs: [
        {
          ...P.auschwitz,
          q: 'Quel est le nom du camp évoqué à la ligne 1 ?',
          accepted: [
            ...mot('Auschwitz', 'le camp d’', 'camp d’', 'à '),
            ...mot('Auschwitz-Birkenau', 'le camp d’', 'camp d’', 'à '),
          ],
          traps: [
            { text: 'Drancy', why: 'Ce n’est pas le camp découvert ce jour-là.' },
            { text: 'Rethondes', why: 'C’est un lieu d’armistice.' },
          ],
          indice: 'Sa découverte a donné sa date à une journée de mémoire.',
          etapes: ['Relis la ligne 1 et retiens la date.', 'Rappelle-toi le camp découvert ce jour-là.'],
        },
        {
          ...P.journeeGenocides,
          q: 'La journée du 27 janvier est la « Journée de la mémoire des… » : quel mot manque ?',
          accepted: ['génocides', 'genocides', 'des génocides', 'génocide'],
          traps: [
            { text: 'armistices', why: 'Les armistices arrêtent des combats.' },
            { text: 'résistants', why: 'La journée de la Résistance est le 27 mai.' },
          ],
          indice: 'Ce mot désigne la destruction voulue de peuples.',
          etapes: ['Relis la ligne 3 : des peuples sont visés.', 'Nomme ce type de crime, au pluriel.'],
        },
      ],
    },
  ],
};

const FRISE_OCCUPATION: readonly Repere[] = [
  { ...P.guerre1939, label: 'La déclaration de guerre à l’Allemagne', date: '1939' },
  { ...P.armistice, label: 'La signature de l’armistice à Rethondes', date: '1940' },
  { ...P.sto, label: 'Des requis du travail obligatoire prennent le maquis', date: '1943' },
  { ...P.parisLibere, label: 'Les combats de la Libération de Paris', date: '1944' },
  { ...P.victoire, label: 'La victoire des Alliés en Europe', date: '1945' },
];

const occupation: NotionGuerre = {
  id: 'h3-france-occupee',
  title: 'La France défaite et occupée',
  memo: [
    'En 1940, la défaite provoque l’**exode**, puis l’**armistice** signé le 22 juin.',
    'La France est coupée en **zone occupée** et **zone libre**, et le gouvernement s’installe à Vichy.',
    'L’**Occupation** dure jusqu’en 1944, avec le **rationnement** puis le Service du travail obligatoire.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'De 1940 à 1944, la France a d’abord été occupée en partie, puis en entier.',
    source: P.occupationDef.source,
    citation: P.occupationDef.quote,
  },
  frise: FRISE_OCCUPATION,
  faits: [
    {
      ...P.offensive,
      q: 'Quand la bataille de France commence-t-elle ?',
      a: 'le 10 mai 1940',
      wrong: [
        { label: 'le 3 septembre 1939', why: 'Ce jour-là, la France déclare la guerre.' },
        { label: 'le 22 juin 1940', why: 'Ce jour-là, l’armistice est signé.' },
        { label: 'le 6 juin 1944', why: 'C’est le débarquement en Normandie.' },
      ],
      gap: ['La bataille de France commence le 10 mai ', '.', ['1940']],
      indice: 'C’est l’année de la défaite.',
      etapes: [
        'Rappelle-toi la grande offensive allemande contre la France.',
        'Place-la quelques semaines avant l’armistice.',
      ],
    },
    {
      ...P.exode,
      q: 'Comment appelle-t-on la fuite d’habitants vers le sud en 1940 ?',
      a: 'l’exode',
      wrong: [
        { label: 'la Libération', why: 'La Libération met fin à l’Occupation.' },
        { label: 'la déportation', why: 'La déportation est un transfert forcé vers des camps.' },
        { label: 'la mobilisation', why: 'La mobilisation appelle les soldats.' },
      ],
      gap: ['La grande fuite des habitants vers le sud s’appelle l’', '.', ['exode']],
      indice: 'Le mot commence par « ex- », comme sortir.',
      etapes: ['Imagine des routes pleines de familles qui fuient.', 'Cherche le nom de cette fuite en masse.'],
    },
    {
      ...P.paris,
      q: 'Quel jour les troupes allemandes entrent-elles à Paris ?',
      a: 'le 14 juin 1940',
      wrong: [
        { label: 'le 25 août 1944', why: 'En août 1944, Paris se libère.' },
        { label: 'le 11 novembre 1918', why: 'C’est l’armistice de la Première Guerre mondiale.' },
        { label: 'le 18 juin 1940', why: 'C’est le jour de l’appel du général de Gaulle.' },
      ],
      gap: ['Les troupes allemandes entrent à Paris le ', ' juin 1940.', ['14', 'quatorze']],
      indice: 'Cette entrée précède l’appel du 18 juin.',
      etapes: [
        'Place l’événement avant la demande d’arrêt des combats.',
        'Retrouve le jour, au milieu du mois de juin.',
      ],
    },
    {
      ...P.petain17,
      q: 'Qui annonce à la radio, le 17 juin 1940, la fin des combats ?',
      a: 'le maréchal Pétain',
      wrong: [
        { label: 'le général de Gaulle', why: 'De Gaulle appelle au contraire à poursuivre le combat.' },
        { label: 'Jean Moulin', why: 'Jean Moulin est un résistant.' },
        { label: 'Adolf Hitler', why: 'Le discours vient d’un dirigeant français.' },
      ],
      gap: ['Le 17 juin 1940, le maréchal ', ' annonce la fin des combats.', ['Pétain', 'Petain', 'Philippe Pétain']],
      indice: 'Il dirige ensuite le régime de Vichy.',
      etapes: ['Cherche un chef français qui renonce à combattre.', 'Distingue-le de celui qui parle depuis Londres.'],
    },
    {
      ...P.armistice,
      q: 'Que signe la France à Rethondes le 22 juin 1940 ?',
      a: 'un armistice',
      wrong: [
        { label: 'un traité de paix', why: 'Les combats sont suspendus, la paix n’est pas signée.' },
        { label: 'une déclaration de guerre', why: 'La guerre est déclarée depuis septembre 1939.' },
        { label: 'une constitution', why: 'Une constitution ne se signe pas avec l’ennemi.' },
      ],
      gap: ['Le 22 juin 1940, un ', ' est signé à Rethondes.', ['armistice']],
      indice: 'C’est un arrêt provisoire des combats.',
      etapes: [
        'Pense à ce qui arrête les combats sans faire la paix.',
        'Cherche le mot déjà utilisé pour le 11 novembre.',
      ],
    },
    {
      ...P.zoneLibre,
      q: 'Comment appelle-t-on la partie de la France non occupée en 1940 ?',
      a: 'la zone libre',
      wrong: [
        { label: 'la zone occupée', why: 'Celle-ci est tenue par les troupes allemandes.' },
        { label: 'l’espace vital', why: 'C’est un projet nazi à l’Est.' },
        { label: 'l’empire colonial', why: 'L’empire colonial est outre-mer.' },
      ],
      gap: [
        'Après l’armistice, le gouvernement veut siéger hors de la zone occupée, en zone ',
        '.',
        ['libre', 'sud', 'non occupée', 'non occupee'],
      ],
      indice: 'Les troupes allemandes n’y sont pas encore.',
      etapes: ['Imagine la carte de France coupée en deux.', 'Nomme la partie sans soldats allemands.'],
    },
    {
      ...P.zoneOccupee,
      q: 'Comment appelle-t-on la partie de la France tenue par les troupes allemandes ?',
      a: 'la zone occupée',
      wrong: [
        { label: 'la zone libre', why: 'La zone libre n’est pas occupée en 1940.' },
        { label: 'la France libre', why: 'C’est l’organisation du général de Gaulle.' },
        { label: 'le front intérieur', why: 'Il désigne l’arrière d’un pays en guerre.' },
      ],
      gap: [
        'Après l’armistice, Bordeaux, tenue par les Allemands, se trouve en zone ',
        '.',
        ['occupée', 'occupee', 'nord'],
      ],
      indice: 'Des soldats allemands y sont installés.',
      etapes: ['Imagine la carte de France coupée en deux.', 'Nomme la partie où sont les soldats allemands.'],
    },
    {
      ...P.vichySiege,
      q: 'Dans quelle ville le gouvernement s’installe-t-il en juillet 1940 ?',
      a: 'Vichy',
      wrong: [
        { label: 'Londres', why: 'À Londres, de Gaulle continue le combat.' },
        { label: 'Bordeaux', why: 'Le gouvernement quitte Bordeaux, située en zone occupée.' },
        { label: 'Berlin', why: 'Berlin est la capitale de l’Allemagne.' },
      ],
      gap: ['Début juillet 1940, le gouvernement décide de transférer son siège à ', '.', ['Vichy']],
      indice: 'Le régime de Pétain porte le nom de cette ville.',
      etapes: ['Cherche une ville de la zone libre.', 'Rappelle-toi le nom donné au régime de Pétain.'],
    },
    {
      ...P.occupationDef,
      q: 'De 1940 à 1944, comment la France est-elle occupée ?',
      a: 'd’abord en partie, puis entièrement',
      wrong: [
        { label: 'jamais : aucune troupe étrangère n’entre', why: 'Les Allemands entrent à Paris dès 1940.' },
        { label: 'entièrement dès 1940, puis plus du tout', why: 'En 1940, une zone reste libre.' },
        { label: 'seulement à partir de 1945', why: 'En 1945, la France est libérée.' },
      ],
      gap: [
        'De 1940 à 1944, la France fut partiellement, puis ',
        ' occupée.',
        ['entièrement', 'entierement', 'totalement', 'complètement', 'completement', 'intégralement'],
      ],
      indice: 'La zone libre finit par disparaître.',
      etapes: [
        'Observe la situation de 1940 : une zone reste libre.',
        'Demande-toi ce que devient cette zone ensuite.',
      ],
    },
    {
      ...P.rationnement,
      q: 'Comment appelle-t-on la limitation des produits que chacun peut obtenir ?',
      a: 'le rationnement',
      wrong: [
        { label: 'l’exode', why: 'L’exode est une fuite de population.' },
        { label: 'la mobilisation', why: 'La mobilisation appelle les soldats.' },
        { label: 'la censure', why: 'La censure interdit des informations.' },
      ],
      gap: ['Quand les produits manquent, on limite la part de chacun : c’est le ', '.', ['rationnement']],
      indice: 'Chacun reçoit seulement une petite part.',
      etapes: ['Imagine une longue file devant une boulangerie.', 'Nomme la mesure qui limite la part de chacun.'],
    },
    {
      ...P.sto,
      q: 'Pour quel service des hommes sont-ils requis à partir de février 1943 ?',
      a: 'le Service du travail obligatoire',
      wrong: [
        { label: 'le service militaire dans la France libre', why: 'La France libre réunit des volontaires.' },
        { label: 'les Forces françaises libres', why: 'On s’y engage librement.' },
        { label: 'la défense passive des villes', why: 'Les hommes requis doivent aller travailler.' },
      ],
      gap: ['En 1943, des hommes sont requis pour le Service du travail ', '.', ['obligatoire']],
      indice: 'Les hommes requis n’ont pas le choix.',
      etapes: ['Repère le sigle STO dans ton cours.', 'Retrouve le dernier mot : il dit qu’on ne peut pas refuser.'],
    },
    {
      ...P.parisLibere,
      q: 'Quand ont lieu les combats de la Libération de Paris ?',
      a: 'en août 1944',
      wrong: [
        { label: 'en juin 1940', why: 'En juin 1940, les Allemands entrent à Paris.' },
        { label: 'en mai 1945', why: 'Le 8 mai 1945 marque la victoire en Europe.' },
        { label: 'en novembre 1918', why: 'C’est la Première Guerre mondiale.' },
      ],
      gap: ['Les combats de la Libération de Paris ont lieu en août ', '.', ['1944']],
      indice: 'C’est l’année du débarquement en Normandie.',
      etapes: ['Place la Libération après le débarquement allié.', 'Retrouve le mois d’été et l’année.'],
    },
  ],
  paires3: [
    ['Exode', 'fuite vers le sud'],
    ['Armistice', 'arrêt provisoire des combats'],
    ['Rationnement', 'parts de produits limitées'],
  ],
  paires5: [
    ['10 mai 1940', 'début de la bataille de France'],
    ['14 juin 1940', 'Allemands à Paris'],
    ['22 juin 1940', 'signature de l’armistice'],
    ['Février 1943', 'travail obligatoire'],
    ['Août 1944', 'libération de Paris'],
  ],
  ordre: {
    reperes: FRISE_OCCUPATION.map((r) => r.label),
    reponse: '1939, 1940, 1943, 1944, puis 1945',
    indice: 'Commence par l’entrée en guerre.',
    etapes: [
      'Place la déclaration de guerre, puis l’armistice.',
      'Mets ensuite le travail obligatoire, Paris libéré et la victoire.',
    ],
  },
  libres: [
    {
      ...P.armisticeDef,
      q: 'Quel mot désigne l’arrêt provisoire des combats signé le 22 juin 1940 ?',
      accepted: [...mot('armistice', 'l’', 'un '), 'l’armistice de 1940'],
      traps: [
        { text: 'capitulation', why: 'Le texte signé le 22 juin n’est pas appelé ainsi.' },
        { text: 'paix', why: 'Un arrêt des combats n’est pas encore la paix.' },
      ],
      indice: 'Ce mot sert aussi pour le 11 novembre 1918.',
      etapes: ['Pense à des combats suspendus, sans traité.', 'Écris le nom de cet accord.'],
    },
    {
      ...P.exode,
      q: 'Comment appelle-t-on la fuite massive d’habitants vers le sud en 1940 ?',
      accepted: mot('exode', 'l’', 'un '),
      traps: [
        { text: 'exil', why: 'L’exil consiste à vivre hors de son pays.' },
        { text: 'déportation', why: 'La déportation est un transfert forcé vers des camps.' },
      ],
      indice: 'Le mot commence par « ex- ».',
      etapes: ['Imagine les routes encombrées de familles.', 'Écris le nom de cette fuite.'],
    },
    {
      ...P.armistice,
      q: 'Dans quelle localité l’armistice de juin 1940 est-il signé ?',
      accepted: mot('Rethondes', 'à '),
      traps: [
        { text: 'Vichy', why: 'Vichy devient le siège du gouvernement.' },
        { text: 'Londres', why: 'De Londres part l’appel du 18 juin.' },
      ],
      indice: 'Le nom commence par la lettre R.',
      etapes: ['Rappelle-toi le lieu de la signature.', 'Écris le nom de cette localité.'],
    },
    {
      ...P.vichySiege,
      q: 'Dans quelle ville le gouvernement français s’installe-t-il en juillet 1940 ?',
      accepted: mot('Vichy', 'à '),
      traps: [
        { text: 'Bordeaux', why: 'Le gouvernement quitte Bordeaux, en zone occupée.' },
        { text: 'Paris', why: 'Paris est occupée.' },
      ],
      indice: 'C’est une ville de la zone libre.',
      etapes: ['Pense au nom du régime de Pétain.', 'Écris cette ville.'],
    },
    {
      ...P.zoneLibre,
      q: 'Comment appelle-t-on la partie de la France non occupée en 1940 ?',
      accepted: [
        ...mot('zone libre', 'la ', 'une '),
        ...mot('zone sud', 'la '),
        ...mot('zone non occupée', 'la '),
        'libre',
      ],
      traps: [
        { text: 'zone occupée', why: 'C’est la partie tenue par les Allemands.' },
        { text: 'France libre', why: 'C’est l’organisation du général de Gaulle.' },
      ],
      indice: 'Deux mots, dont le premier est « zone ».',
      etapes: ['Imagine la France coupée en deux.', 'Écris le nom de la partie sans soldats allemands.'],
    },
    {
      ...P.rationnement,
      q: 'Quel mot désigne la limitation des produits disponibles pour la population ?',
      accepted: mot('rationnement', 'le ', 'un '),
      traps: [
        { text: 'collaboration', why: 'La collaboration sert l’occupant.' },
        { text: 'exode', why: 'L’exode est une fuite.' },
      ],
      indice: 'Chacun reçoit seulement une petite part.',
      etapes: ['Pense aux parts limitées de nourriture.', 'Écris le nom de cette mesure.'],
    },
  ],
  docs: [
    {
      title: 'Le printemps 1940',
      lines: [
        'Texte écrit pour l’exercice : en mai 1940, les troupes allemandes attaquent la France.',
        'Des familles chargent leurs affaires et fuient en foule vers le sud.',
        'En juin, le nouveau chef du gouvernement demande l’arrêt des combats.',
      ],
      qs: [
        {
          ...P.exode,
          q: 'Quel nom ton cours donne-t-il à la fuite de la ligne 2 ?',
          accepted: ['exode', 'l’exode', 'un exode'],
          traps: [
            { text: 'déportation', why: 'La déportation est imposée et mène à des camps.' },
            { text: 'exil', why: 'L’exil consiste à vivre hors de son pays.' },
          ],
          indice: 'Le mot commence par « ex- ».',
          etapes: ['Relis la ligne 2 : toute une population se déplace.', 'Nomme ce mouvement.'],
        },
        {
          ...P.petain17,
          q: 'Quel est le nom du chef évoqué à la ligne 3 ?',
          accepted: ['Pétain', 'Petain', 'le maréchal Pétain', 'maréchal Pétain', 'Philippe Pétain'],
          traps: [
            { text: 'de Gaulle', why: 'De Gaulle veut poursuivre le combat.' },
            { text: 'Moulin', why: 'Jean Moulin est un résistant.' },
          ],
          indice: 'C’est un maréchal.',
          etapes: ['Relis la ligne 3 : il renonce à combattre.', 'Rappelle-toi qui parle à la radio le 17 juin.'],
        },
      ],
    },
    {
      title: 'Vivre sous l’Occupation',
      lines: [
        'Texte écrit pour l’exercice : avec des tickets, une mère achète une petite part de pain.',
        'Son fils aîné doit, en 1943, partir travailler de force.',
        'Il refuse et rejoint un groupe de résistants caché dans la montagne.',
      ],
      qs: [
        {
          ...P.rationnement,
          q: 'Quel mot désigne le système décrit à la ligne 1 ?',
          accepted: ['rationnement', 'le rationnement', 'un rationnement'],
          traps: [
            { text: 'marché noir', why: 'Le marché noir vend en cachette, sans tickets.' },
            { text: 'censure', why: 'La censure concerne l’information.' },
          ],
          indice: 'Chacun n’a droit qu’à une petite part.',
          etapes: ['Relis la ligne 1 : les quantités sont limitées.', 'Nomme ce système.'],
        },
        {
          ...P.sto,
          q: 'Écris le nom complet ou le sigle du service évoqué à la ligne 2.',
          accepted: [
            'STO',
            'le STO',
            'S.T.O.',
            'S.T.O',
            'Service du travail obligatoire',
            'le Service du travail obligatoire',
          ],
          traps: [
            { text: 'service militaire', why: 'Il s’agit d’aller travailler, pas de servir dans l’armée.' },
            { text: 'Milice', why: 'La Milice combat la Résistance.' },
          ],
          indice: 'Son sigle compte trois lettres.',
          etapes: ['Relis la ligne 2 : le travail est imposé.', 'Nomme ce service.'],
        },
      ],
    },
    {
      title: 'Une France coupée en deux',
      lines: [
        'Texte écrit pour l’exercice : fin juin 1940, un fonctionnaire quitte Bordeaux avec les ministres.',
        'Il franchit la ligne qui sépare les deux parties du pays.',
        'Début juillet, le gouvernement s’installe dans une ville connue pour ses hôtels.',
      ],
      qs: [
        {
          ...P.vichySiege,
          q: 'Quelle est la ville de la ligne 3 ?',
          accepted: ['Vichy', 'à Vichy'],
          traps: [
            { text: 'Paris', why: 'Paris est occupée.' },
            { text: 'Londres', why: 'Londres est en Angleterre.' },
          ],
          indice: 'Le régime porte son nom.',
          etapes: ['Relis la ligne 1 et note la date.', 'Cherche où siège alors le gouvernement.'],
        },
        {
          ...P.zoneOccupee,
          q: 'D’après la ligne 1 et ton cours, dans quelle zone se trouve alors Bordeaux ?',
          accepted: ['zone occupée', 'la zone occupée', 'occupée', 'occupee', 'zone nord', 'la zone nord', 'nord'],
          traps: [
            { text: 'zone libre', why: 'Le gouvernement quitte justement Bordeaux pour la zone libre.' },
            { text: 'empire colonial', why: 'Bordeaux se trouve en métropole.' },
          ],
          indice: 'Des soldats allemands tiennent cette partie.',
          etapes: ['Observe : le gouvernement doit quitter la ville.', 'Nomme la partie tenue par les Allemands.'],
        },
      ],
    },
  ],
};

const FRISE_VICHY: readonly Repere[] = [
  { ...P.pleinsPouvoirs, label: 'Le vote des pleins pouvoirs à Pétain', date: '1940' },
  { ...P.combattante, label: 'La France libre devient la France combattante', date: '1942' },
  { ...P.cnr, label: 'La première réunion du Conseil de la Résistance', date: '1943' },
  { ...P.programmeCnr, label: 'L’adoption du programme du CNR', date: '1944' },
];

const vichy: NotionGuerre = {
  id: 'h3-vichy-resistance',
  title: 'Vichy, la collaboration et la Résistance',
  memo: [
    'En juillet 1940, Pétain reçoit les **pleins pouvoirs** : son **État français** rejette les valeurs républicaines.',
    'Vichy choisit la **collaboration** et crée la **Milice** contre la **Résistance**.',
    'Autour de de Gaulle et de Jean Moulin, des résistants combattent, dans des **maquis** ou avec des journaux **clandestins**.',
  ],
  sens: {
    type: 'histoire',
    text: 'Le Conseil de la Résistance s’est réuni pour la première fois en secret, le 27 mai 1943.',
    source: P.cnr.source,
    citation: P.cnr.quote,
  },
  frise: FRISE_VICHY,
  faits: [
    {
      ...P.pouvoirs,
      q: 'En juillet 1940, qui reçoit les pleins pouvoirs ?',
      a: 'le gouvernement du maréchal Pétain',
      wrong: [
        { label: 'le général de Gaulle', why: 'De Gaulle est parti à Londres continuer le combat.' },
        { label: 'Jean Moulin', why: 'Jean Moulin est un résistant.' },
        { label: 'le Front populaire', why: 'C’est une alliance politique de 1936.' },
      ],
      gap: [
        'Le 10 juillet 1940, les pleins pouvoirs vont au gouvernement du maréchal ',
        '.',
        ['Pétain', 'Petain', 'Philippe Pétain'],
      ],
      indice: 'Ce chef annonce la fin des combats en juin 1940.',
      etapes: ['Rappelle-toi qui a demandé l’arrêt des combats.', 'Distingue-le de celui qui parle depuis Londres.'],
    },
    {
      ...P.pleinsPouvoirs,
      q: 'Combien de parlementaires votent contre les pleins pouvoirs en juillet 1940 ?',
      a: '80',
      wrong: [
        { label: '569', why: '569 est le nombre de voix pour.' },
        { label: '0', why: 'Une partie des parlementaires s’y oppose.' },
        { label: '17', why: '17 est le nombre d’abstentions.' },
      ],
      gap: [
        'Le 10 juillet 1940, ',
        ' parlementaires votent contre les pleins pouvoirs.',
        ['80', 'quatre-vingts', 'quatre vingts', 'quatre-vingt'],
      ],
      indice: 'Ils sont une petite minorité face à 569 voix.',
      etapes: [
        'Compare : 569 parlementaires votent pour.',
        'Cherche le nombre, bien plus petit, de ceux qui refusent.',
      ],
    },
    {
      ...P.etatFrancais,
      q: 'Quel nom porte le régime fondé à Vichy en juillet 1940 ?',
      a: 'l’État français',
      wrong: [
        { label: 'la Ve République', why: 'La Ve République naît après la guerre.' },
        { label: 'la France libre', why: 'C’est l’organisation du général de Gaulle.' },
        { label: 'le Second Empire', why: 'Le Second Empire date du XIXe siècle.' },
      ],
      gap: ['Le régime de Vichy n’est plus une République : il s’appelle l’État ', '.', ['français', 'francais']],
      indice: 'L’adjectif désigne le pays lui-même.',
      etapes: ['Observe : le mot « République » disparaît.', 'Retrouve le nom officiel donné au nouveau régime.'],
    },
    {
      ...P.devise,
      q: 'D’après le texte voté en juillet 1940, quels droits la Constitution doit-elle garantir ?',
      a: 'Travail, Famille, Patrie',
      wrong: [
        {
          label: 'Liberté, Égalité, Fraternité',
          why: 'C’est la devise de la République, que ce texte ne reprend pas.',
        },
        { label: 'Union, Paix, Progrès', why: 'Le texte cite d’autres mots.' },
        { label: 'partis, syndicats, presse', why: 'Le régime qui naît est autoritaire.' },
      ],
      gap: ['La nouvelle Constitution doit garantir les droits du Travail, de la Famille et de la ', '.', ['Patrie']],
      indice: 'Le troisième mot désigne le pays des pères.',
      etapes: ['Écarte la devise de la République.', 'Rappelle-toi les trois mots mis en avant par Vichy.'],
    },
    {
      ...P.autoritaire,
      q: 'Comment peut-on décrire le régime de Vichy ?',
      a: 'autoritaire, hostile aux valeurs républicaines',
      wrong: [
        { label: 'démocratique, attaché à la République', why: 'Vichy rejette les valeurs républicaines.' },
        { label: 'élu librement, favorable aux libertés', why: 'Ce régime n’est pas une démocratie.' },
        { label: 'communiste et révolutionnaire', why: 'Vichy n’est pas communiste.' },
      ],
      gap: [
        'Vichy concentre les pouvoirs et refuse les libertés : c’est un régime ',
        '.',
        ['autoritaire', 'dictatorial', 'antidémocratique', 'anti-démocratique', 'non démocratique'],
      ],
      indice: 'Le pouvoir y impose ses décisions.',
      etapes: [
        'Pense à un pouvoir qui ne laisse pas voter librement.',
        'Cherche l’adjectif qui qualifie un tel régime.',
      ],
    },
    {
      ...P.collaboration,
      q: 'Comment appelle-t-on le fait de se mettre au service de l’occupant ?',
      a: 'la collaboration',
      wrong: [
        { label: 'la Résistance', why: 'La Résistance s’oppose à l’occupant.' },
        { label: 'la mobilisation', why: 'La mobilisation rassemble les forces d’un pays.' },
        { label: 'le rationnement', why: 'Le rationnement limite les produits.' },
      ],
      gap: ['Pendant l’Occupation, se mettre au service de l’occupant se nomme la ', '.', ['collaboration']],
      indice: 'Le mot évoque un travail fait ensemble.',
      etapes: ['Pense à ceux qui aident l’ennemi installé en France.', 'Cherche le mot pour cette politique d’aide.'],
    },
    {
      ...P.milice,
      q: 'Quelle organisation Vichy crée-t-il en 1943 contre la Résistance ?',
      a: 'la Milice',
      wrong: [
        { label: 'la France libre', why: 'La France libre combat l’occupant.' },
        { label: 'le Conseil de la Résistance', why: 'Il rassemble les résistants.' },
        { label: 'les Forces françaises libres', why: 'Elles combattent avec de Gaulle.' },
      ],
      gap: [
        'En 1943, Vichy crée la ',
        ', formée de volontaires, pour combattre la Résistance.',
        ['Milice', 'Milice française', 'Milice francaise'],
      ],
      indice: 'Le mot commence par la lettre M.',
      etapes: ['Cherche une organisation armée du côté de Vichy.', 'Écarte celles qui combattent l’occupant.'],
    },
    {
      ...P.appel,
      q: 'Que fait le général de Gaulle le 18 juin 1940 à la radio de Londres ?',
      a: 'il appelle à poursuivre le combat',
      wrong: [
        { label: 'il annonce la fin des combats', why: 'C’est Pétain qui l’annonce le 17 juin.' },
        { label: 'il signe l’armistice', why: 'L’armistice est signé le 22 juin, sans lui.' },
        { label: 'il reçoit les pleins pouvoirs', why: 'Les pleins pouvoirs vont à Pétain en juillet.' },
      ],
      gap: ['Le 18 juin 1940, le général de Gaulle parle à la BBC depuis la ville de ', '.', ['Londres']],
      indice: 'De Gaulle a quitté la France pour l’Angleterre.',
      etapes: [
        'Observe : de Gaulle quitte la France pour ne pas cesser de combattre.',
        'Distingue son message de celui de Pétain, la veille.',
      ],
    },
    {
      ...P.combattante,
      q: 'Quel nom prend la France libre en juillet 1942 ?',
      a: 'la France combattante',
      wrong: [
        { label: 'l’État français', why: 'L’État français est le régime de Vichy.' },
        { label: 'la Milice', why: 'La Milice combat la Résistance.' },
        { label: 'le Front populaire', why: 'Le Front populaire date de 1936.' },
      ],
      gap: ['En juillet 1942, la France libre devient la France ', '.', ['combattante']],
      indice: 'Ce nouveau nom montre que la lutte armée continue.',
      etapes: [
        'Observe : de Gaulle veut montrer que la lutte continue.',
        'Cherche l’adjectif formé à partir de « combat ».',
      ],
    },
    {
      ...P.moulin,
      q: 'Quelle mission Jean Moulin reçoit-il en 1943 ?',
      a: 'rassembler toute la Résistance',
      wrong: [
        { label: 'organiser la collaboration', why: 'Jean Moulin combat l’occupant.' },
        { label: 'négocier l’armistice', why: 'L’armistice date de 1940.' },
        { label: 'diriger la Milice', why: 'La Milice traque les résistants.' },
      ],
      gap: ['En 1943, la mission de rassembler la Résistance est confiée à Jean ', '.', ['Moulin']],
      indice: 'Pense au résistant chargé d’unir les mouvements.',
      etapes: [
        'Rappelle-toi le résistant envoyé par la France libre en 1943.',
        'Associe cet envoyé à sa tâche auprès des résistants.',
      ],
    },
    {
      ...P.programmeCnr,
      q: 'Quand le programme du Conseil national de la Résistance est-il adopté ?',
      a: 'le 15 mars 1944',
      wrong: [
        { label: 'le 18 juin 1940', why: 'C’est le jour de l’appel du général de Gaulle.' },
        { label: 'le 10 juillet 1940', why: 'C’est le vote des pleins pouvoirs.' },
        { label: 'le 8 mai 1945', why: 'C’est la victoire en Europe.' },
      ],
      gap: ['Le programme du CNR est adopté le 15 mars ', '.', ['1944']],
      indice: 'C’est après la réunion de 1943 et avant la victoire.',
      etapes: ['Place la date après la première réunion du Conseil.', 'Choisis l’année qui précède la victoire.'],
    },
    {
      ...P.resistanceDef,
      q: 'Comment appelle-t-on les actions d’opposition à l’occupant nazi en Europe ?',
      a: 'la Résistance',
      wrong: [
        { label: 'la collaboration', why: 'La collaboration sert l’occupant.' },
        { label: 'la mobilisation', why: 'La mobilisation rassemble les forces d’un pays.' },
        { label: 'l’exode', why: 'L’exode est une fuite de population.' },
      ],
      gap: ['Les actions menées contre l’occupant forment la ', '.', ['Résistance', 'Resistance']],
      indice: 'Ce mot désigne le refus de se soumettre et la lutte.',
      etapes: ['Pense à ceux qui refusent d’obéir à l’occupant.', 'Nomme l’ensemble de leurs actions.'],
    },
    {
      ...P.franceLibre,
      q: 'Quelle armée de Gaulle forme-t-il à l’été 1940 ?',
      a: 'les Forces françaises libres',
      wrong: [
        { label: 'la Milice', why: 'La Milice est créée par Vichy.' },
        { label: 'la Wehrmacht', why: 'C’est l’armée allemande.' },
        { label: 'les Einsatzgruppen', why: 'Ce sont des groupes nazis auteurs de massacres.' },
      ],
      gap: ['À l’été 1940, de Gaulle forme les Forces françaises ', '.', ['libres']],
      indice: 'Ces soldats refusent la défaite.',
      etapes: ['Rappelle-toi le sigle FFL.', 'Retrouve les mots que cachent ses trois lettres.'],
    },
  ],
  paires3: [
    ['Collaboration', 'servir l’occupant'],
    ['Résistance', 'combattre l’occupant'],
    ['Maquis', 'cachette de résistants armés'],
  ],
  paires5: [
    ['Maréchal Pétain', 'chef du régime de Vichy'],
    ['Général de Gaulle', 'appel du 18 juin'],
    ['Jean Moulin', 'union de la Résistance'],
    ['Milice', 'créée par Vichy'],
    ['Tracts clandestins', 'convaincre en secret'],
  ],
  ordre: {
    reperes: FRISE_VICHY.map((r) => r.label),
    reponse: '1940, 1942, 1943, puis 1944',
    indice: 'Commence par la naissance du régime de Vichy.',
    etapes: [
      'Place le vote de Vichy, puis le nouveau nom de la France libre.',
      'Mets ensuite la réunion du Conseil, et son programme en dernier.',
    ],
  },
  libres: [
    {
      ...P.pouvoirs,
      q: 'Quel maréchal dirige le régime de Vichy ?',
      accepted: ['Pétain', 'Petain', 'le maréchal Pétain', 'maréchal Pétain', 'Philippe Pétain'],
      traps: [
        { text: 'de Gaulle', why: 'De Gaulle dirige la France libre.' },
        { text: 'Moulin', why: 'Jean Moulin est un résistant.' },
      ],
      indice: 'Il annonce la fin des combats en juin 1940.',
      etapes: ['Pense à celui qui reçoit les pleins pouvoirs.', 'Écris son nom.'],
    },
    {
      ...P.appel,
      q: 'Quel général lance l’appel du 18 juin 1940 depuis Londres ?',
      accepted: [...mot('de Gaulle', 'le général ', 'général ', 'Charles '), 'Gaulle'],
      traps: [
        { text: 'Pétain', why: 'Pétain annonce la fin des combats.' },
        { text: 'Moulin', why: 'Jean Moulin n’est pas général.' },
      ],
      indice: 'Il dirige la France libre.',
      etapes: ['Pense à la voix entendue à la radio de Londres.', 'Écris son nom.'],
    },
    {
      ...P.moulin,
      q: 'Quel résistant reçoit en 1943 la mission de rassembler la Résistance ?',
      accepted: ['Jean Moulin', 'Moulin'],
      traps: [
        { text: 'Pétain', why: 'Pétain dirige le régime de Vichy.' },
        { text: 'de Gaulle', why: 'De Gaulle dirige la France libre, il ne reçoit pas cette mission.' },
      ],
      indice: 'Son prénom est Jean.',
      etapes: ['Rappelle-toi le résistant lié au Conseil de 1943.', 'Écris son nom.'],
    },
    {
      ...P.collaborationPolitique,
      q: 'Comment appelle-t-on la politique de Vichy qui se met au service de l’occupant ?',
      accepted: mot('collaboration', 'la ', 'une '),
      traps: [
        { text: 'Résistance', why: 'La Résistance combat l’occupant.' },
        { text: 'neutralité', why: 'Une politique neutre ne sert personne.' },
      ],
      indice: 'Le mot évoque un travail en commun.',
      etapes: ['Pense à un gouvernement qui aide l’occupant.', 'Écris le nom de cette politique.'],
    },
    {
      ...P.milice,
      q: 'Quelle organisation Vichy crée-t-il en 1943 contre la Résistance ?',
      accepted: [...mot('Milice', 'la '), 'Milice française', 'la Milice française'],
      traps: [
        { text: 'Wehrmacht', why: 'La Wehrmacht est l’armée allemande.' },
        { text: 'FFL', why: 'Les FFL combattent avec de Gaulle.' },
      ],
      indice: 'Le mot commence par la lettre M.',
      etapes: ['Cherche une organisation de volontaires fidèle à Vichy.', 'Écris son nom.'],
    },
    {
      ...P.maquis,
      q: 'Comment appelle-t-on les régions isolées où se cachent des résistants armés ?',
      accepted: [...mot('maquis', 'le ', 'les ', 'des ', 'un ')],
      traps: [
        { text: 'zone libre', why: 'La zone libre est une partie de la France.' },
        { text: 'ghetto', why: 'Un ghetto est un quartier imposé à des Juifs.' },
      ],
      indice: 'On dit que des résistants le « prennent ».',
      etapes: ['Imagine des résistants cachés dans la montagne.', 'Écris le nom de ces refuges.'],
    },
  ],
  docs: [
    {
      title: 'Deux voix en juin 1940',
      lines: [
        'Texte écrit pour l’exercice : le 17 juin, à la radio, un vieux maréchal dit d’arrêter de combattre.',
        'Le 18 juin, depuis Londres, un officier français appelle à continuer la lutte.',
        'Quelques semaines plus tard, un vote permet au maréchal de tout décider seul.',
      ],
      qs: [
        {
          ...P.appel,
          q: 'Quel est le nom de l’officier de la ligne 2 ?',
          accepted: [...mot('de Gaulle', 'le général ', 'général ', 'Charles '), 'Gaulle'],
          traps: [
            { text: 'Pétain', why: 'Pétain est le maréchal de la ligne 1.' },
            { text: 'Moulin', why: 'Jean Moulin est un civil résistant.' },
          ],
          indice: 'Il est général.',
          etapes: ['Relis la ligne 2 : note la date et la ville.', 'Rappelle-toi qui parle ce jour-là.'],
        },
        {
          ...P.pouvoirs,
          q: 'Quelle expression de deux mots désigne ce que reçoit le maréchal à la ligne 3 ?',
          accepted: [
            'pleins pouvoirs',
            'les pleins pouvoirs',
            'des pleins pouvoirs',
            'tous pouvoirs',
            'tous les pouvoirs',
          ],
          traps: [
            { text: 'suffrage universel', why: 'C’est le droit de vote.' },
            { text: 'union sacrée', why: 'C’est un appel de 1914.' },
          ],
          indice: 'Le premier mot veut dire « entiers, complets ».',
          etapes: ['Relis la ligne 3 : le maréchal peut tout décider.', 'Complète l’expression apprise en cours.'],
        },
      ],
    },
    {
      title: 'Lutter dans l’ombre',
      lines: [
        'Texte écrit pour l’exercice : la nuit, une étudiante distribue un journal interdit, imprimé en secret.',
        'En 1943, un envoyé du chef de la France libre réunit les mouvements opposés à l’occupant.',
        'En mars 1944, leur conseil adopte un programme.',
      ],
      qs: [
        {
          ...P.clandestins,
          q: 'Quel adjectif de ton cours résume « interdit et imprimé en secret » ?',
          accepted: ['clandestin', 'clandestins', 'un journal clandestin'],
          traps: [
            { text: 'officiel', why: 'Un journal officiel est autorisé.' },
            { text: 'libre', why: 'Cet adjectif ne dit pas que le journal se fait en secret.' },
          ],
          indice: 'Il commence par la lettre C.',
          etapes: ['Relis la ligne 1 : le journal est interdit.', 'Cherche l’adjectif de ton cours.'],
        },
        {
          ...P.moulin,
          q: 'Quel est le nom de l’envoyé de la ligne 2 ?',
          accepted: ['Jean Moulin', 'Moulin'],
          traps: [
            { text: 'Pétain', why: 'Pétain dirige le régime de Vichy.' },
            { text: 'de Gaulle', why: 'De Gaulle est le chef qui l’envoie.' },
          ],
          indice: 'Son prénom est Jean.',
          etapes: ['Relis la ligne 2 : sa mission est d’unir.', 'Rappelle-toi le résistant chargé de cette mission.'],
        },
      ],
    },
    {
      title: 'Un village en 1943',
      lines: [
        'Texte écrit pour l’exercice : de jeunes hommes armés se cachent dans les bois pour lutter contre l’occupant.',
        'Des volontaires d’une organisation armée, créée cette année par Vichy, les recherchent.',
        'Au café, un voisin dit qu’il vaut mieux aider les Allemands.',
      ],
      qs: [
        {
          ...P.milice,
          q: 'À quelle organisation appartiennent les hommes de la ligne 2 ?',
          accepted: ['Milice', 'la Milice', 'Milice française', 'la Milice française'],
          traps: [
            { text: 'Wehrmacht', why: 'La Wehrmacht est l’armée allemande.' },
            { text: 'France libre', why: 'La France libre combat l’occupant.' },
          ],
          indice: 'Vichy la crée cette année-là.',
          etapes: ['Relis la ligne 2 : ces volontaires servent Vichy.', 'Nomme cette organisation.'],
        },
        {
          ...P.collaboration,
          q: 'Quel nom porte le choix défendu par le voisin à la ligne 3 ?',
          accepted: ['collaboration', 'la collaboration'],
          traps: [
            { text: 'Résistance', why: 'Résister, c’est combattre l’occupant.' },
            { text: 'neutralité', why: 'Le voisin veut aider un camp.' },
          ],
          indice: 'C’est la politique choisie par Vichy.',
          etapes: ['Relis la ligne 3 : il veut aider l’occupant.', 'Nomme ce choix.'],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionGuerre[] = [aneantissement, genocide, occupation, vichy];

export const SKILLS: readonly Skill[] = NOTIONS.map((n) => {
  const skill = notionGuidee(n, SOURCE, CREDIT, { source: PROGRAMME, version: 2 });
  // La frise est citée dans la remise en ordre : ses sources font partie de la notion.
  const sources = [...new Set([...(skill.lesson.sources ?? []), ...n.frise.flatMap((r) => r.source ?? [])])];
  return { ...skill, lesson: { ...skill.lesson, sources } };
});
