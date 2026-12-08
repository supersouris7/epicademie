import type { Skill } from '../types.ts';
import { notionGuidee, type FaitGuide, type LibreGuide, type NotionGuidee } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';
import { PREUVES as P } from './monde-1945-sources.ts';

/**
 * 3e, « Le monde depuis 1945 » (lot hi-3e-03, repassé par rp-hi-3e-03) : thème 2 du programme du cycle 4. La guerre
 * d’Algérie est l’exemple d’accès à l’indépendance. Sujets sensibles (guerre, terrorisme) : énoncés sobres, sans
 * détail inutile. Les faits sont dans `monde-1945-sources.ts` ; les textes du niveau 5 sont écrits pour l’exercice.
 */
export const SOURCE = 'cycle4-2020';

const PROGRAMME = 'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020), histoire, classe de troisième';

const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de troisième.';

/** Repère daté de la remise en ordre (niveau 3), du plus ancien au plus récent. */
type Repere = Preuve & { readonly label: string; readonly date: string };

export interface NotionMonde extends NotionGuidee {
  readonly frise: readonly Repere[];
}

/** Erreur typique : proposition (ou saisie) et son explication. */
type Erreur = readonly [string, string];

/** Indice, puis les deux bulles d’explication. */
type Aide = readonly [string, string, string];

const aide = ([indice, ...etapes]: Aide) => ({ indice, etapes: [etapes[0], etapes[1]] as const });

const fait = (
  preuve: Preuve,
  [q, a]: readonly [string, string],
  wrong: readonly [Erreur, Erreur, Erreur],
  gap: FaitGuide['gap'],
  guide: Aide,
): FaitGuide => ({ ...preuve, q, a, wrong: wrong.map(([label, why]) => ({ label, why })), gap, ...aide(guide) });

const ecrit = (
  preuve: Preuve,
  q: string,
  accepted: readonly string[],
  traps: readonly [Erreur, Erreur],
  guide: Aide,
): LibreGuide => ({ ...preuve, q, accepted, traps: traps.map(([text, why]) => ({ text, why })), ...aide(guide) });

/** Une année seule ou précédée de « en ». */
const annee = (a: string) => [a, `en ${a}`, `l’an ${a}`, `l’année ${a}`];

/** Un mot ou un groupe nominal, avec ou sans article. */
const mot = (word: string, ...articles: string[]) => [word, ...articles.map((a) => `${a}${word}`)];

const URSS = [
  ...mot('URSS', 'l’'),
  'U.R.S.S.',
  'U.R.S.S',
  ...mot('Union soviétique', 'l’'),
  'Union sovietique',
  'Union des républiques socialistes soviétiques',
];

// ——— Notion 1 ———

const FRISE_INDEPENDANCES: readonly Repere[] = [
  { ...P.charte, label: 'La signature de la Charte des Nations unies', date: '1945' },
  { ...P.bandung, label: 'La conférence de Bandung', date: '1955' },
  { ...P.resolution1514, label: 'La déclaration de l’ONU sur les peuples coloniaux', date: '1960' },
  { ...P.independance, label: 'La proclamation de l’indépendance de l’Algérie', date: '1962' },
  { ...P.nationalisation, label: 'La nationalisation du pétrole et du gaz algériens', date: '1971' },
];

const independances: NotionMonde = {
  id: 'h3-decolonisation',
  title: 'Indépendances et construction de nouveaux États',
  memo: [
    'Après 1945, la **décolonisation** fait naître de nouveaux États : par exemple, l’Algérie obtient son **indépendance** en 1962.',
    'En 1955, à Bandung, des pays du **Tiers-Monde** défendent le **non-alignement** : ne choisir aucun des deux blocs.',
    'Au brevet, cite toujours une date, un acteur et un lieu.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'En 1945, près d’un tiers de l’humanité vivait dans des territoires dépendant de puissances coloniales.',
    source: P.tiersPopulation.source,
    citation: P.tiersPopulation.quote,
  },
  frise: FRISE_INDEPENDANCES,
  faits: [
    fait(
      P.programmeEmpires,
      ['Qu’arrive-t-il aux empires coloniaux après 1945 ?', 'ils s’effondrent rapidement'],
      [
        ['ils conservent toutes leurs colonies', 'Au contraire, les colonies accèdent à l’indépendance.'],
        ['ils fusionnent en un seul empire', 'Au contraire, de nombreux nouveaux États apparaissent.'],
        ['ils apparaissent pour la première fois', 'L’Algérie, par exemple, est colonisée dès 1830.'],
      ],
      [
        'Après 1945, les empires coloniaux s’',
        ' rapidement.',
        [
          'effondrent',
          'écroulent',
          'ecroulent',
          'disloquent',
          'désagrègent',
          'effondrèrent',
          'affaiblissent',
          'éteignent',
        ],
      ],
      [
        'Pense à ce que deviennent leurs colonies.',
        'Pense à l’Algérie avant puis après 1962.',
        'Demande-toi ce que deviennent alors les grands empires.',
      ],
    ),
    fait(
      P.decolonisation,
      ['Comment appelle-t-on l’accès des colonies à l’indépendance après 1945 ?', 'la décolonisation'],
      [
        ['la colonisation', 'La colonisation est le mouvement inverse : prendre le contrôle d’un territoire.'],
        ['la mondialisation', 'La mondialisation désigne la multiplication des échanges dans le monde.'],
        ['la réunification', 'La réunification rassemble un pays divisé.'],
      ],
      [
        'Après la Seconde Guerre mondiale, la ',
        ' fait naître de nouveaux États.',
        ['décolonisation', 'decolonisation'],
      ],
      [
        'Le mot dit que l’on défait la domination coloniale.',
        'Repère le changement : une colonie devient un État.',
        'Cherche le nom donné à ce mouvement.',
      ],
    ),
    fait(
      P.charte,
      [
        'Quel droit la Charte des Nations unies de 1945 reconnaît-elle aux peuples ?',
        'le droit de disposer d’eux-mêmes',
      ],
      [
        ['le droit de veto au Conseil de sécurité', 'Le veto appartient à cinq États, pas aux peuples.'],
        ['le droit de conquérir des territoires', 'La Charte reconnaît au contraire l’égalité des peuples.'],
        ['le devoir de rester sous domination', 'La Charte affirme exactement l’inverse.'],
      ],
      ['La Charte de l’ONU reconnaît le droit des peuples à disposer d’', '.', ['eux-mêmes', 'eux mêmes']],
      [
        'Ce sont les peuples qui décident pour qui ?',
        'Pense à un peuple qui veut choisir son gouvernement.',
        'Retrouve la formule de la Charte sur ce choix.',
      ],
    ),
    fait(
      P.tiersPopulation,
      ['En 1945, quelle part de la population mondiale dépend de puissances coloniales ?', 'près d’un tiers'],
      [
        ['presque la totalité', 'Environ 750 millions de personnes sont concernées, pas toute l’humanité.'],
        ['moins d’un centième', 'C’est beaucoup trop peu : 750 millions de personnes sont concernées.'],
        ['les trois quarts', 'C’est trop élevé.'],
      ],
      ['En 1945, près d’un ', ' de la population mondiale dépend de puissances coloniales.', ['tiers']],
      [
        'La part est grande, mais reste inférieure à la moitié.',
        'Rappelle-toi le chiffre : 750 millions de personnes.',
        'Compare ce nombre à toute l’humanité de l’époque.',
      ],
    ),
    fait(
      P.resolution1514,
      ['En quelle année l’ONU adopte-t-elle sa déclaration sur l’indépendance des peuples coloniaux ?', '1960'],
      [
        ['1945', '1945 est l’année de la Charte des Nations unies.'],
        ['1989', '1989 est l’année de la chute du mur de Berlin.'],
        ['1955', '1955 est l’année de la conférence de Bandung.'],
      ],
      ['L’ONU adopte la résolution 1514, sur l’indépendance des peuples coloniaux, en ', '.', annee('1960')],
      [
        'Elle vient après Bandung et avant l’indépendance de l’Algérie.',
        'Place d’abord Bandung sur ta frise.',
        'Cherche la date entre Bandung et l’indépendance algérienne.',
      ],
    ),
    fait(
      P.bandung,
      ['Quelle conférence de 1955 est la première conférence afro-asiatique ?', 'la conférence de Bandung'],
      [
        ['la conférence de Rio', 'Rio porte sur l’environnement, en 1992.'],
        ['la COP21 de Paris', 'La COP21 porte sur le climat, en 2015.'],
        ['la conférence d’Évian', 'Évian est le lieu d’accords sur l’Algérie, en 1962.'],
      ],
      ['En 1955, la première conférence afro-asiatique se tient à ', '.', ['Bandung', 'Bandoeng']],
      [
        'La ville commence par la lettre B.',
        'Pense à une réunion de pays d’Afrique et d’Asie.',
        'Retrouve la ville qui les accueille en 1955.',
      ],
    ),
    fait(
      P.tiersMonde,
      ['Quel terme, forgé par Alfred Sauvy, désigne les pays qui émergent à Bandung ?', 'le Tiers-Monde'],
      [
        ['le bloc de l’Est', 'Le bloc de l’Est désigne les pays liés à l’URSS.'],
        ['le Nouveau Monde', 'Le Nouveau Monde désigne traditionnellement l’Amérique.'],
        ['le monde libre', 'Cette expression désigne le camp des États-Unis.'],
      ],
      ['Alfred Sauvy forge en 1952 l’expression « ', ' ».', ['Tiers-Monde', 'Tiers Monde']],
      [
        'L’expression évoque un troisième ensemble, à côté des deux blocs.',
        'Compte les deux blocs de la guerre froide.',
        'Cherche comment on nomme le troisième ensemble de pays.',
      ],
    ),
    fait(
      P.nonAlignement,
      ['Comment appelle-t-on le refus de se ranger dans l’un des deux blocs ?', 'le non-alignement'],
      [
        ['l’endiguement', 'L’endiguement est la politique américaine contre l’expansion soviétique.'],
        ['la dissuasion', 'La dissuasion repose sur la menace des armes nucléaires.'],
        ['l’élargissement', 'L’élargissement désigne l’entrée de pays dans l’Union européenne.'],
      ],
      ['Refuser de choisir entre les deux blocs, c’est le non-', '.', ['alignement']],
      [
        'Pense à des pays qui ne se mettent dans aucune des deux files.',
        'Imagine un pays qui dit non aux deux camps.',
        'Nomme cette attitude vis-à-vis des blocs.',
      ],
    ),
    fait(
      P.algerie1830,
      ['En quelle année commence la colonisation française de l’Algérie ?', '1830'],
      [
        ['1945', '1945 est la fin de la Seconde Guerre mondiale : la colonie est bien plus ancienne.'],
        ['1914', '1914 est le début de la Première Guerre mondiale.'],
        ['1789', '1789 est le début de la Révolution française.'],
      ],
      ['L’Algérie est une colonie française depuis ', '.', annee('1830')],
      [
        'La conquête commence dans la première moitié du XIXe siècle.',
        'Pense à une date bien avant les deux guerres mondiales.',
        'Cherche la date située au XIXe siècle.',
      ],
    ),
    fait(
      P.fln,
      [
        'Quel mouvement lance en 1954 des attentats contre la présence française en Algérie ?',
        'le Front de libération nationale (FLN)',
      ],
      [
        ['l’Organisation des Nations unies (ONU)', 'L’ONU est une organisation internationale.'],
        ['l’Organisation du traité de l’Atlantique Nord (OTAN)', 'L’OTAN est une alliance militaire.'],
        ['l’Organisation de l’armée secrète (OAS)', 'L’OAS ne lutte pas pour l’indépendance de l’Algérie.'],
      ],
      ['En 1954, le Front de libération ', ' lance des attentats en Algérie.', ['nationale']],
      [
        'Son nom parle de libérer un pays.',
        'Pense au mouvement algérien qui veut l’indépendance.',
        'Retrouve son nom complet derrière le sigle.',
      ],
    ),
    fait(
      P.accords,
      ['Quels accords, signés le 18 mars 1962, préparent la fin de la guerre d’Algérie ?', 'les accords d’Évian'],
      [
        ['les traités de Rome', 'Les traités de Rome concernent la construction européenne.'],
        ['les accords de Schengen', 'Schengen concerne la circulation entre pays européens.'],
        ['l’accord de Paris', 'L’accord de Paris de 2015 concerne le climat.'],
      ],
      ['Le 18 mars 1962, la France et les Algériens signent les accords d’', '.', ['Évian', 'Evian']],
      [
        'Le nom de la ville commence par la lettre E.',
        'Repère le mois : quelques mois avant l’indépendance.',
        'Retrouve la ville qui donne son nom aux accords.',
      ],
    ),
    fait(
      P.independance,
      ['Quand l’indépendance de l’Algérie est-elle proclamée ?', 'le 5 juillet 1962'],
      [
        ['le 8 mai 1945', 'C’est la victoire sur l’Allemagne nazie en Europe.'],
        ['le 24 février 1971', 'C’est la nationalisation du pétrole et du gaz algériens.'],
        ['le 18 mars 1962', 'C’est la signature des accords d’Évian, avant la proclamation.'],
      ],
      ['L’indépendance de l’Algérie est proclamée le 5 juillet ', '.', annee('1962')],
      [
        'C’est l’année des accords d’Évian.',
        'Rappelle-toi la fin de la guerre d’Algérie.',
        'Cherche la date juste après les accords d’Évian.',
      ],
    ),
    fait(
      P.referendum,
      ['Comment les Algériens votent-ils au référendum de juillet 1962 ?', 'à plus de 90 % pour l’indépendance'],
      [
        ['à plus de 90 % contre l’indépendance', 'C’est l’inverse du résultat.'],
        ['à égalité entre les deux choix', 'Le résultat est très net.'],
        ['ils ne sont pas consultés', 'Un référendum est organisé en juillet 1962.'],
      ],
      ['En juillet 1962, les Algériens votent à plus de 90 % pour l’', '.', ['indépendance', 'independance']],
      [
        'Pense au statut que prend l’Algérie ce mois-là.',
        'Regarde ce qui arrive à l’Algérie en juillet 1962.',
        'Déduis le choix massif des électeurs.',
      ],
    ),
    fait(
      P.nationalisation,
      ['Quelle mesure l’Algérie indépendante prend-elle en 1971 ?', 'la nationalisation du pétrole et du gaz'],
      [
        ['l’adoption de l’euro', 'L’euro est la monnaie de pays de l’Union européenne.'],
        ['l’adhésion à la CEE', 'La CEE est une organisation européenne.'],
        ['la vente du pétrole à la France', 'L’Algérie reprend au contraire le contrôle de ses ressources.'],
      ],
      ['En 1971, le pétrole et le gaz deviennent propriété de l’État algérien : c’est une ', '.', ['nationalisation']],
      [
        'Le mot contient l’idée de nation.',
        'Pense à un État qui reprend le contrôle de ses richesses.',
        'Nomme cette mesure économique.',
      ],
    ),
  ],
  paires3: [
    ['Décolonisation', 'colonies devenues indépendantes'],
    ['Bandung', 'réunion afro-asiatique'],
    ['FLN', 'mouvement algérien'],
  ],
  paires5: [
    ['1830', 'colonisation de l’Algérie'],
    ['1955', 'conférence de Bandung'],
    ['1960', 'résolution 1514 de l’ONU'],
    ['18 mars 1962', 'accords d’Évian'],
    ['1971', 'pétrole nationalisé'],
  ],
  ordre: {
    reperes: FRISE_INDEPENDANCES.map((r) => r.label),
    reponse: '1945, 1955, 1960, 1962, puis 1971',
    indice: 'Commence par le texte qui date de la fin de la Seconde Guerre mondiale.',
    etapes: [
      'Place d’abord la Charte, puis la réunion des pays d’Afrique et d’Asie.',
      'Range ensuite la déclaration de l’ONU, l’indépendance, puis la mesure sur le pétrole.',
    ],
  },
  libres: [
    ecrit(
      P.decolonisation,
      'Écris le nom du mouvement qui fait accéder des colonies à l’indépendance.',
      [...mot('décolonisation', 'la ', 'une '), 'decolonisation', 'la decolonisation'],
      [
        ['colonisation', 'La colonisation est la prise de contrôle d’un territoire.'],
        ['mondialisation', 'La mondialisation concerne les échanges à l’échelle du monde.'],
      ],
      [
        'Le mot commence par un préfixe qui veut dire « défaire ».',
        'Pense au passage de colonie à État.',
        'Écris le nom de ce mouvement.',
      ],
    ),
    ecrit(
      P.bandung,
      'Dans quelle ville se tient la conférence afro-asiatique de 1955 ?',
      ['Bandung', 'à Bandung', 'Bandoeng', 'à Bandoeng'],
      [
        ['Évian', 'Évian est la ville des accords de 1962.'],
        ['Rio', 'Rio accueille le sommet de 1992.'],
      ],
      [
        'Cette ville commence par la lettre B.',
        'Rappelle-toi la naissance du Tiers-Monde sur la scène mondiale.',
        'Écris le nom de la ville.',
      ],
    ),
    ecrit(
      P.fln,
      'Écris le sigle du mouvement algérien qui lance des attentats en 1954.',
      [...mot('FLN', 'le '), 'F.L.N.', 'F.L.N', ...mot('Front de libération nationale', 'le ')],
      [
        ['OAS', 'L’OAS ne lutte pas pour l’indépendance de l’Algérie.'],
        ['ONU', 'L’ONU est une organisation internationale.'],
      ],
      [
        'Trois lettres : la première désigne un « front ».',
        'Pense au mouvement qui veut l’indépendance de l’Algérie.',
        'Écris ses initiales.',
      ],
    ),
    ecrit(
      P.accords,
      'Dans quelle ville sont signés, en mars 1962, les accords sur la guerre d’Algérie ?',
      ['Évian', 'Evian', 'à Évian', 'à Evian', 'Évian-les-Bains'],
      [
        ['Bandung', 'Bandung accueille la conférence de 1955.'],
        ['Alger', 'Les accords de 1962 ne sont pas signés à Alger.'],
      ],
      ['Son nom commence par la lettre E.', 'Rappelle-toi le nom donné aux accords de 1962.', 'Écris la ville.'],
    ),
    ecrit(
      P.independance,
      'En quelle année l’Algérie devient-elle indépendante ?',
      annee('1962'),
      [
        ['1954', '1954 est le début de la guerre d’Algérie.'],
        ['1960', '1960 est l’année de la déclaration de l’ONU sur les peuples coloniaux.'],
      ],
      [
        'La guerre d’Algérie se termine cette année-là.',
        'Pense aux accords signés au mois de mars.',
        'Écris l’année de cette signature et de l’indépendance.',
      ],
    ),
    ecrit(
      P.tiersMonde,
      'Écris l’expression d’Alfred Sauvy pour les pays qui émergent à Bandung.',
      [...mot('Tiers-Monde', 'le ', 'un '), 'Tiers Monde', 'le Tiers Monde'],
      [
        ['bloc de l’Est', 'Le bloc de l’Est est lié à l’URSS.'],
        ['Union européenne', 'L’Union européenne rassemble des pays d’Europe.'],
      ],
      [
        'Deux mots : un troisième ensemble de pays.',
        'Pense aux pays placés hors des deux blocs.',
        'Écris l’expression en deux mots.',
      ],
    ),
  ],
  docs: [
    {
      title: 'Une réunion en 1955',
      lines: [
        'Récit imaginé d’un journaliste.',
        'Des représentants de pays d’Afrique et d’Asie sont réunis.',
        'Ils condamnent la domination des empires et refusent de choisir un bloc.',
      ],
      qs: [
        ecrit(
          P.bandung,
          'Écris le nom de la ville où a lieu cette réunion de 1955.',
          ['Bandung', 'Bandoeng', 'à Bandung'],
          [
            ['Évian', 'Évian accueille des accords en 1962.'],
            ['Paris', 'La réunion décrite ne se tient pas en France.'],
          ],
          [
            'Relie l’année et les deux continents cités.',
            'Relis la ligne 2 : deux continents se réunissent.',
            'Nomme la ville de cette première conférence.',
          ],
        ),
        ecrit(
          P.nonAlignement,
          'Comment appelle-t-on l’attitude décrite à la fin de la ligne 3 ?',
          [...mot('non-alignement', 'le '), 'non alignement', 'le non alignement'],
          [
            ['endiguement', 'L’endiguement vise à freiner l’URSS : c’est le choix d’un camp.'],
            ['décolonisation', 'La fin de la ligne 3 parle des blocs, pas des colonies.'],
          ],
          [
            'Le mot commence par « non ».',
            'Relis la fin de la ligne 3.',
            'Nomme le refus de se ranger derrière un bloc.',
          ],
        ),
      ],
    },
    {
      title: 'L’Algérie vers l’indépendance',
      lines: [
        'Récit imaginé d’une habitante d’Alger.',
        'Depuis 1954, attentats et répression de l’armée française se succèdent.',
        'En mars 1962, des accords sont enfin signés ; en juillet, le pays vote.',
      ],
      qs: [
        ecrit(
          P.fln,
          'Écris le sigle du mouvement qui lance les attentats de 1954.',
          [...mot('FLN', 'le '), 'F.L.N.', 'F.L.N', ...mot('Front de libération nationale', 'le ')],
          [
            ['OTAN', 'L’OTAN est une alliance militaire.'],
            ['CECA', 'La CECA est une communauté européenne.'],
          ],
          [
            'Ce mouvement veut libérer la nation algérienne.',
            'Relis la ligne 2 et repère l’année.',
            'Écris les initiales du mouvement indépendantiste.',
          ],
        ),
        ecrit(
          P.accords,
          'Écris le nom de la ville des accords de la ligne 3.',
          ['Évian', 'Evian', 'à Évian', 'à Evian', 'Évian-les-Bains'],
          [
            ['Rome', 'Rome accueille les traités européens de 1957.'],
            ['Alger', 'Les accords ne sont pas signés à Alger.'],
          ],
          [
            'Son nom commence par la lettre E.',
            'Relis la ligne 3 et repère le mois.',
            'Nomme les accords signés ce mois-là.',
          ],
        ),
      ],
    },
    {
      title: 'Des soldats auxiliaires',
      lines: [
        'Fiche écrite pour l’exercice.',
        'Pendant la guerre d’Algérie, l’armée française recrute des supplétifs d’origine algérienne.',
        'Certains sont engagés par contrat journalier.',
      ],
      qs: [
        ecrit(
          P.harkis,
          'Écris le nom donné aux supplétifs de la ligne 3.',
          [...mot('harkis', 'les ', 'des '), 'harki'],
          [
            ['poilus', 'Les poilus sont les soldats français de 1914-1918.'],
            ['Casques bleus', 'Les Casques bleus servent l’ONU.'],
          ],
          [
            'Le nom commence par la lettre h.',
            'Relis les lignes 2 et 3.',
            'Nomme ces auxiliaires de l’armée française.',
          ],
        ),
        ecrit(
          P.programmeEmpires,
          'Écris le nom du grand mouvement mondial dont cette guerre est un exemple.',
          [...mot('décolonisation', 'la '), 'decolonisation', 'la decolonisation'],
          [
            ['guerre froide', 'La guerre froide oppose les États-Unis et l’URSS.'],
            ['colonisation', 'Ici, la colonie cherche à sortir de la domination.'],
          ],
          [
            'Les empires perdent alors leurs colonies.',
            'Pense au sort de l’Algérie après cette guerre.',
            'Nomme le mouvement qui touche les empires.',
          ],
        ),
      ],
    },
  ],
};

// ——— Notion 2 ———

const FRISE_GUERRE_FROIDE: readonly Repere[] = [
  { ...P.truman, label: 'L’annonce de la doctrine Truman', date: '1947' },
  { ...P.otan, label: 'La création de l’OTAN', date: '1949' },
  { ...P.murDate, label: 'La construction du mur de Berlin', date: '1961' },
  { ...P.cuba, label: 'La crise de Cuba', date: '1962' },
  { ...P.chuteMur, label: 'La chute du mur de Berlin', date: '1989' },
];

const guerreFroide: NotionMonde = {
  id: 'h3-guerre-froide',
  title: 'Un monde bipolaire au temps de la guerre froide',
  memo: [
    'La **guerre froide** oppose deux **superpuissances**, les États-Unis et l’URSS, sans combat direct entre elles.',
    'Un **rideau de fer** coupe l’Europe et la **dissuasion** nucléaire retient les deux camps, avant la **détente**.',
    'Au brevet, pour une crise, donne la date, les deux camps et l’enjeu.',
  ],
  sens: {
    type: 'histoire',
    text: 'L’expression « rideau de fer » a été rendue célèbre par Churchill en 1946.',
    source: P.fulton.source,
    citation: P.fulton.quote,
  },
  frise: FRISE_GUERRE_FROIDE,
  faits: [
    fait(
      P.superpuissances,
      ['Quelles sont les deux superpuissances de la guerre froide ?', 'les États-Unis et l’URSS'],
      [
        ['la France et le Royaume-Uni', 'Ces deux pays sortent affaiblis de la guerre mondiale.'],
        ['l’Allemagne et le Japon', 'Ces deux pays sont vaincus en 1945.'],
        ['la Chine et l’Inde', 'La guerre froide oppose d’abord Américains et Soviétiques.'],
      ],
      ['Les deux superpuissances sont les États-Unis et l’', '.', URSS],
      [
        'Pense au grand État communiste de l’époque.',
        'Cherche le chef de file de chaque bloc.',
        'Associe un pays à l’Ouest et un à l’Est.',
      ],
    ),
    fait(
      P.indirect,
      [
        'Pourquoi dit-on que cette guerre est « froide » ?',
        'les deux superpuissances ne se combattent pas directement',
      ],
      [
        ['elle se déroule dans les régions polaires', 'Le mot « froide » ne désigne pas le climat.'],
        ['elle ne provoque aucune crise', 'Elle provoque au contraire de nombreuses crises.'],
        ['les deux camps sont alliés', 'Les deux camps sont au contraire rivaux.'],
      ],
      [
        'Il n’y a pas de conflit ',
        ' entre les États-Unis et l’URSS.',
        ['direct', 'armé', 'militaire', 'militaire direct', 'armé direct', 'frontal', 'ouvert'],
      ],
      [
        'Les affrontements passent par d’autres territoires.',
        'Compare avec une guerre « chaude », où deux armées se battent.',
        'Observe ce qui manque entre les deux Grands.',
      ],
    ),
    fait(
      P.rideau,
      ['Qu’est-ce que le « rideau de fer » ?', 'la frontière symbolique qui divise l’Europe en deux camps'],
      [
        ['une arme secrète des États-Unis', 'C’est une image pour parler d’une frontière.'],
        ['un traité de paix entre les deux Grands', 'Il symbolise au contraire la séparation.'],
        ['le mur qui entoure Moscou', 'Il traverse l’Europe, il n’entoure pas une ville.'],
      ],
      ['La frontière symbolique qui divise l’Europe est le rideau de ', '.', ['fer']],
      [
        'Le mot désigne un métal très solide.',
        'Imagine une Europe coupée en deux.',
        'Retrouve l’image employée pour cette coupure.',
      ],
    ),
    fait(
      P.truman,
      ['Quelle doctrine, énoncée le 12 mars 1947, définit deux mondes incompatibles ?', 'la doctrine Truman'],
      [
        ['la doctrine de Bandung', 'À Bandung, en 1955, se réunissent des pays d’Afrique et d’Asie.'],
        ['la déclaration Schuman', 'La déclaration Schuman de 1950 concerne l’Europe.'],
        ['la résolution 1514', 'La résolution 1514 concerne les peuples coloniaux.'],
      ],
      ['Le 12 mars 1947 est énoncée la doctrine ', ', du nom du président des États-Unis.', ['Truman']],
      [
        'C’est le nom du président américain en fonction en 1947.',
        'Pense au président des États-Unis après 1945.',
        'Retrouve la doctrine qui porte son nom.',
      ],
    ),
    fait(
      P.endiguement,
      ['Quelle politique américaine aide les pays menacés par l’expansion soviétique ?', 'l’endiguement (containment)'],
      [
        ['le non-alignement', 'Le non-alignement refuse de choisir un camp.'],
        ['la détente', 'La détente est une période d’apaisement.'],
        ['l’élargissement', 'L’élargissement concerne l’Union européenne.'],
      ],
      ['La politique américaine contre l’expansion soviétique est l’', '.', ['endiguement', 'containment']],
      [
        'Pense à une digue qui retient l’eau.',
        'Imagine que l’on veut arrêter une avancée.',
        'Cherche le nom de cette politique de barrage.',
      ],
    ),
    fait(
      P.endiguement,
      ['Quel plan d’aide américain à l’Europe illustre cette politique à partir de 1948 ?', 'le plan Marshall'],
      [
        ['le plan Schuman', 'Le plan Schuman est une proposition française de coopération européenne.'],
        ['la politique agricole commune', 'C’est une politique européenne, pas une aide américaine.'],
        ['l’accord de Paris', 'L’accord de Paris concerne le climat.'],
      ],
      ['De 1948 à 1952, les États-Unis aident l’Europe avec le plan ', '.', ['Marshall']],
      [
        'Le plan porte un nom américain qui commence par M.',
        'Repère les dates : juste après la guerre.',
        'Retrouve le plan américain d’aide à l’Europe.',
      ],
    ),
    fait(
      P.otan,
      ['Quelle alliance militaire occidentale est créée le 4 avril 1949 ?', 'l’OTAN'],
      [
        ['la CECA', 'La CECA est une communauté économique européenne.'],
        ['l’ONU', 'L’ONU réunit des États du monde entier.'],
        ['la CEE', 'La CEE est une communauté économique créée en 1957.'],
      ],
      ['Le 4 avril 1949 est créée une alliance militaire occidentale : l’', '.', ['OTAN', 'O.T.A.N.', 'O.T.A.N']],
      [
        'Son nom évoque un océan.',
        'Pense à une alliance entre l’Amérique et l’Europe de l’Ouest.',
        'Repère l’océan qui les sépare.',
      ],
    ),
    fait(
      P.mur,
      ['Quel événement d’août 1961 symbolise la séparation de l’Europe en deux ?', 'la construction du mur de Berlin'],
      [
        ['la chute du mur de Berlin', 'La chute du mur date de 1989.'],
        ['la crise de Cuba', 'La crise de Cuba date de 1962.'],
        ['la création de l’OTAN', 'L’OTAN est créée en 1949.'],
      ],
      ['En août 1961, l’Allemagne de l’Est construit un mur à ', '.', ['Berlin']],
      [
        'C’est une grande ville allemande coupée en deux.',
        'Pense à la ville qui symbolise la coupure.',
        'Retrouve l’endroit où le mur est bâti.',
      ],
    ),
    fait(
      P.cuba,
      ['Quelle crise de 1962 marque l’apogée de la guerre froide ?', 'la crise de Cuba'],
      [
        ['la crise de Berlin de 1989', 'En 1989, le mur tombe : la guerre froide s’achève.'],
        ['la guerre du Golfe', 'La guerre du Golfe a lieu en 1991.'],
        ['la guerre d’Algérie', 'La guerre d’Algérie relève de la décolonisation.'],
      ],
      ['En 1962, la crise de ', ' marque l’apogée de la guerre froide.', ['Cuba']],
      [
        'C’est une île proche des États-Unis.',
        'Pense au moment le plus tendu entre les deux Grands.',
        'Retrouve l’île qui donne son nom à la crise.',
      ],
    ),
    fait(
      P.dissuasion,
      [
        'Comment appelle-t-on la retenue imposée par la peur des armes nucléaires de l’autre ?',
        'la dissuasion nucléaire',
      ],
      [
        ['la détente', 'La détente désigne une période d’apaisement politique.'],
        ['la décolonisation', 'La décolonisation concerne l’indépendance des colonies.'],
        ['le désarmement total', 'Les deux camps gardent leurs armes.'],
      ],
      ['Chaque camp peut détruire l’autre et hésite à attaquer : c’est la ', ' nucléaire.', ['dissuasion']],
      [
        'Le mot vient du verbe qui signifie « faire renoncer ».',
        'Imagine deux adversaires qui ont peur l’un de l’autre.',
        'Nomme ce qui les fait renoncer à attaquer.',
      ],
    ),
    fait(
      P.detente,
      ['Comment appelle-t-on l’apaisement entre les deux blocs dans les années 1970 ?', 'la Détente'],
      [
        ['la guerre totale', 'La guerre totale mobilise toute la société.'],
        ['l’endiguement', 'L’endiguement est la politique américaine contre l’expansion soviétique.'],
        ['l’Union sacrée', 'L’Union sacrée date de 1914.'],
      ],
      ['Dans les années 1970, la période d’apaisement est appelée la ', '.', ['Détente', 'detente']],
      [
        'Le mot est le contraire de « tension ».',
        'Compare avec la tension de la crise de Cuba.',
        'Cherche le mot qui dit que la pression baisse.',
      ],
    ),
    fait(
      P.finGuerreFroide,
      [
        'Quels deux événements marquent la fin de la guerre froide ?',
        'la chute du mur de Berlin puis la disparition de l’URSS',
      ],
      [
        ['la crise de Cuba puis la guerre du Golfe', 'La crise de Cuba a lieu en pleine guerre froide.'],
        ['la création de l’OTAN puis la construction du mur', 'Ces faits renforcent l’opposition des blocs.'],
        ['la conférence de Bandung puis les accords d’Évian', 'Ce sont des moments de la décolonisation.'],
      ],
      [
        'Après l’ouverture du mur de Berlin, la guerre froide s’achève avec la ',
        ' de l’URSS.',
        ['disparition', 'dislocation', 'chute', 'fin', 'dissolution', 'désintégration'],
      ],
      [
        'Pense à une ville coupée et à la superpuissance de l’Est.',
        'Cherche d’abord ce qui rouvre une ville coupée en deux.',
        'Demande-toi ensuite ce que devient la superpuissance de l’Est.',
      ],
    ),
    fait(
      P.programmeOpinion,
      [
        'Au-delà des armes, quelle guerre les États-Unis et l’URSS se livrent-ils ?',
        'une guerre d’idées, de culture et d’information',
      ],
      [
        ['une guerre limitée au commerce', 'La rivalité porte aussi sur les idées et la culture.'],
        ['une guerre sans aucune propagande', 'La guerre d’opinion en fait partie.'],
        ['une guerre seulement sportive', 'La rivalité oppose des modèles de société.'],
      ],
      [
        'Les deux Grands opposent leurs idées : le programme parle d’une guerre ',
        ' et culturelle.',
        ['idéologique', 'ideologique'],
      ],
      [
        'L’adjectif est formé sur un mot proche de « idée ».',
        'Pense à deux visions opposées de la société.',
        'Cherche l’adjectif qui concerne les idées politiques.',
      ],
    ),
    fait(
      P.vetoBlocage,
      [
        'Pourquoi le Conseil de sécurité de l’ONU est-il souvent bloqué pendant la guerre froide ?',
        'les deux Grands y utilisent leur droit de veto',
      ],
      [
        ['il n’existe pas encore', 'L’ONU est créée en 1945.'],
        ['les pays du Tiers-Monde en sont les seuls membres', 'Les grandes puissances y siègent.'],
        ['il ne vote jamais', 'Le blocage vient du veto sur les questions stratégiques.'],
      ],
      ['Le Conseil de sécurité est bloqué par le droit de ', '.', ['veto', 'véto']],
      [
        'Le mot commence par la lettre v.',
        'Imagine un seul vote qui arrête une décision.',
        'Nomme ce droit de blocage.',
      ],
    ),
  ],
  paires3: [
    ['Rideau de fer', 'Europe coupée'],
    ['Plan Marshall', 'aide américaine'],
    ['OTAN', 'alliance militaire'],
  ],
  paires5: [
    ['1947', 'doctrine Truman'],
    ['1949', 'création de l’OTAN'],
    ['1961', 'mur construit'],
    ['1962', 'crise de Cuba'],
    ['1991', 'fin de l’URSS'],
  ],
  ordre: {
    reperes: FRISE_GUERRE_FROIDE.map((r) => r.label),
    reponse: '1947, 1949, 1961, 1962, puis 1989',
    indice: 'Commence par la doctrine énoncée juste après la guerre mondiale.',
    etapes: [
      'Place d’abord la doctrine américaine, puis l’alliance militaire.',
      'Range ensuite le mur, la crise de l’île, puis la chute du mur.',
    ],
  },
  libres: [
    ecrit(
      P.bipolarite,
      'Quel adjectif décrit un monde organisé autour de deux pôles de puissance ?',
      ['bipolaire', 'un monde bipolaire', 'monde bipolaire'],
      [
        ['unipolaire', 'Un monde unipolaire n’a qu’un pôle dominant.'],
        ['multipolaire', 'Un monde multipolaire a plusieurs pôles.'],
      ],
      [
        'Le préfixe signifie « deux ».',
        'Compte les pôles de puissance.',
        'Ajoute au mot « polaire » le préfixe qui convient.',
      ],
    ),
    ecrit(
      P.rideau,
      'Écris l’expression qui désigne la frontière symbolique coupant l’Europe en deux.',
      mot('rideau de fer', 'le ', 'un '),
      [
        ['mur de Berlin', 'Le mur de Berlin ne coupe qu’une ville ; il en est le symbole.'],
        ['ligne Maginot', 'La ligne Maginot est une ligne de fortifications.'],
      ],
      [
        'L’image associe un tissu et un métal.',
        'Imagine une séparation qu’on ne peut pas franchir.',
        'Écris l’expression en trois mots.',
      ],
    ),
    ecrit(
      P.mur,
      'Dans quelle ville l’Allemagne de l’Est construit-elle un mur en 1961 ?',
      ['Berlin', 'à Berlin'],
      [
        ['Bonn', 'Le mur de 1961 n’est pas construit à Bonn.'],
        ['Moscou', 'Moscou est la capitale de l’URSS.'],
      ],
      [
        'Cette ville est coupée en deux.',
        'Pense au symbole le plus connu de la guerre froide.',
        'Écris le nom de la ville.',
      ],
    ),
    ecrit(
      P.cuba,
      'Quel pays donne son nom à la crise de 1962, apogée de la guerre froide ?',
      ['Cuba', 'la crise de Cuba', 'l’île de Cuba'],
      [
        ['Corée', 'La crise de 1962 ne porte pas le nom de la Corée.'],
        ['Algérie', 'En 1962, l’Algérie devient indépendante : c’est la décolonisation.'],
      ],
      [
        'C’est une île des Antilles.',
        'Pense à la crise la plus dangereuse entre les deux Grands.',
        'Écris le nom de l’île.',
      ],
    ),
    ecrit(
      P.chuteMur,
      'En quelle année le mur de Berlin tombe-t-il ?',
      annee('1989'),
      [
        ['1961', '1961 est l’année de sa construction.'],
        ['1991', '1991 est l’année de la disparition de l’URSS.'],
      ],
      ['C’est avant la disparition de l’URSS.', 'Pars de la fin de l’URSS, en 1991.', 'Recule de deux ans.'],
    ),
    ecrit(
      P.otanAlliance,
      'Écris le sigle de l’alliance militaire occidentale créée en 1949.',
      [...mot('OTAN', 'l’'), 'O.T.A.N.', 'O.T.A.N', 'Organisation du traité de l’Atlantique Nord'],
      [
        ['ONU', 'L’ONU est une organisation mondiale.'],
        ['CECA', 'La CECA est une communauté économique européenne.'],
      ],
      [
        'Le sigle contient l’initiale d’un océan.',
        'Pense à l’alliance des États-Unis avec l’Europe de l’Ouest.',
        'Écris ses initiales.',
      ],
    ),
  ],
  docs: [
    {
      title: 'Deux camps après la guerre',
      lines: [
        'Récit imaginé d’un diplomate, en 1949.',
        'Washington et Moscou veulent chacun étendre leur influence.',
        'Mon pays rejoint l’alliance militaire créée en avril autour des États-Unis.',
      ],
      qs: [
        ecrit(
          P.otan,
          'Écris le sigle de l’alliance de la ligne 3.',
          [...mot('OTAN', 'l’'), 'O.T.A.N.', 'O.T.A.N'],
          [
            ['ONU', 'L’ONU n’est pas une alliance autour des seuls États-Unis.'],
            ['CEE', 'La CEE est une communauté économique.'],
          ],
          [
            'Elle porte le nom d’un océan.',
            'Repère l’année et le mois dans le texte.',
            'Nomme l’alliance créée à cette date.',
          ],
        ),
        ecrit(
          P.bipolarite,
          'Quel adjectif qualifie le monde décrit à la ligne 2 ?',
          ['bipolaire', 'un monde bipolaire'],
          [
            ['unipolaire', 'Deux capitales s’opposent, pas une seule.'],
            ['multipolaire', 'Le texte ne montre que deux pôles.'],
          ],
          [
            'Compte les capitales rivales.',
            'Relis la ligne 2 et compte les puissances.',
            'Écris l’adjectif qui dit ce nombre de pôles.',
          ],
        ),
      ],
    },
    {
      title: 'Une ville coupée',
      lines: [
        'Lettre imaginée, écrite à Berlin en août 1961.',
        'Un mur sépare brusquement notre quartier de celui de nos cousins.',
        'Toute l’Europe est ainsi divisée par une frontière symbolique.',
      ],
      qs: [
        ecrit(
          P.rideau,
          'Écris l’expression imagée qui désigne la frontière de la ligne 3.',
          mot('rideau de fer', 'le ', 'un '),
          [
            ['mur de Berlin', 'Le mur est dans une ville ; la ligne 3 parle de toute l’Europe.'],
            ['ligne de front', 'Les deux Grands ne se combattent pas directement.'],
          ],
          [
            'Pense à un tissu qui serait en métal.',
            'Relis la ligne 3 : la coupure traverse le continent.',
            'Nomme l’image utilisée pour la désigner.',
          ],
        ),
        ecrit(
          P.programmeGuerreFroide,
          'Écris le nom du conflit dont ce mur est un symbole.',
          mot('guerre froide', 'la ', 'une '),
          [
            ['Seconde Guerre mondiale', 'Elle est terminée depuis 1945.'],
            ['guerre du Golfe', 'La guerre du Golfe a lieu en 1991.'],
          ],
          [
            'Les deux Grands ne s’y combattent pas directement.',
            'Repère l’année de la lettre.',
            'Nomme l’affrontement entre l’Est et l’Ouest.',
          ],
        ),
      ],
    },
    {
      title: 'Les années 1970',
      lines: [
        'Récit imaginé d’une journaliste.',
        'Après des crises graves, les deux Grands se parlent davantage.',
        'La peur de leurs armes atomiques les retient aussi de se combattre.',
      ],
      qs: [
        ecrit(
          P.detente,
          'Écris le nom de la période d’apaisement décrite à la ligne 2.',
          [...mot('détente', 'la '), 'detente', 'la detente'],
          [
            ['dissuasion', 'La dissuasion est une stratégie, pas la période d’apaisement.'],
            ['endiguement', 'L’endiguement s’oppose à l’expansion soviétique.'],
          ],
          [
            'C’est le contraire d’une période de tension.',
            'Relis la ligne 2 : la tension baisse.',
            'Nomme cette période.',
          ],
        ),
        ecrit(
          P.dissuasion,
          'Écris le nom de la stratégie évoquée à la ligne 3.',
          [...mot('dissuasion', 'la '), 'dissuasion nucléaire', 'la dissuasion nucléaire', 'dissuasion atomique'],
          [
            ['détente', 'La détente est la période de la ligne 2.'],
            ['non-alignement', 'Le non-alignement concerne les pays hors des blocs.'],
          ],
          [
            'Elle fait renoncer l’adversaire par la peur.',
            'Relis la ligne 3 : la peur empêche le combat.',
            'Nomme cette stratégie.',
          ],
        ),
      ],
    },
  ],
};

// ——— Notion 3 ———

const FRISE_EUROPE: readonly Repere[] = [
  { ...P.ceca, label: 'La signature du traité de la CECA', date: '1951' },
  { ...P.rome, label: 'La création de la CEE par le traité de Rome', date: '1957' },
  { ...P.suffrageDate, label: 'La première élection directe du Parlement européen', date: '1979' },
  { ...P.maastricht, label: 'La signature du traité de Maastricht', date: '1992' },
  { ...P.billets, label: 'L’arrivée des billets et des pièces en euros', date: '2002' },
];

const projetEuropeen: NotionMonde = {
  id: 'h3-projet-europeen',
  title: 'Affirmation et mise en œuvre du projet européen',
  memo: [
    'Pour la paix, six pays créent la **CECA** en 1951, puis la **CEE** en 1957.',
    'Le traité de Maastricht (1992) fonde l’**Union européenne** ; l’**euro** et l’**élargissement** suivent.',
    'Au brevet, cite une réalisation concrète et sa date.',
  ],
  sens: {
    type: 'usage',
    text: 'Erasmus aide financièrement des étudiants à étudier dans un autre pays européen.',
    source: P.erasmus.source,
    citation: P.erasmus.quote,
  },
  frise: FRISE_EUROPE,
  faits: [
    fait(
      P.schuman9mai,
      ['Quel ministre français présente, le 9 mai 1950, un plan de coopération européenne ?', 'Robert Schuman'],
      [
        ['Alfred Sauvy', 'Alfred Sauvy forge l’expression « Tiers-Monde ».'],
        ['Harry Truman', 'Truman est un président des États-Unis.'],
        ['Winston Churchill', 'Churchill est britannique, pas ministre français.'],
      ],
      ['Le 9 mai 1950, le ministre Robert ', ' présente un plan de coopération européenne.', ['Schuman']],
      [
        'Son nom est resté attaché à la déclaration du 9 mai.',
        'Pense à la Journée de l’Europe, le 9 mai.',
        'Retrouve le ministre qui parle ce jour-là.',
      ],
    ),
    fait(
      P.monnet,
      ['Qui conçoit le projet de la CECA et le propose à Robert Schuman ?', 'Jean Monnet'],
      [
        ['Harry Truman', 'Truman est un président des États-Unis.'],
        ['Alfred Sauvy', 'Alfred Sauvy forge l’expression « Tiers-Monde ».'],
        ['Winston Churchill', 'Churchill rend célèbre l’expression « rideau de fer ».'],
      ],
      ['Le projet de la CECA est conçu par Jean ', '.', ['Monnet']],
      [
        'Il prépare le projet ; un ministre le défend ensuite.',
        'Distingue celui qui conçoit et celui qui annonce.',
        'Retrouve l’auteur du projet.',
      ],
    ),
    fait(
      P.guerreImpossible,
      [
        'Pourquoi mettre en commun le charbon et l’acier selon la déclaration Schuman ?',
        'pour rendre la guerre impossible',
      ],
      [
        ['pour préparer une guerre contre les voisins', 'Le but est au contraire la paix.'],
        ['pour supprimer les usines d’Europe', 'Il s’agit de produire en commun.'],
        ['pour quitter l’ONU', 'La CECA ne retire personne de l’ONU.'],
      ],
      ['La guerre doit devenir « non seulement impensable, mais matériellement ', ' ».', ['impossible']],
      [
        'La guerre ne doit plus pouvoir avoir lieu.',
        'Pense aux armes fabriquées avec l’acier.',
        'Demande-toi ce que devient la guerre si on les contrôle ensemble.',
      ],
    ),
    fait(
      P.realisations,
      ['Selon la déclaration Schuman, comment l’Europe se fera-t-elle ?', 'par des réalisations concrètes'],
      [
        ['d’un coup, par une construction d’ensemble', 'La déclaration dit exactement le contraire.'],
        ['par une guerre de conquête', 'Le projet vise la paix.'],
        ['par la victoire d’un seul pays', 'Il s’agit d’une coopération.'],
      ],
      ['L’Europe se fera par des réalisations ', ' créant d’abord une solidarité de fait.', ['concrètes', 'concretes']],
      [
        'L’adjectif s’oppose à « abstraites ».',
        'Pense à des actions que l’on peut voir : charbon, acier.',
        'Cherche l’adjectif qui qualifie ces actions.',
      ],
    ),
    fait(
      P.fondateurs,
      ['Combien de pays fondent la CECA ?', 'six'],
      [
        ['douze', 'C’est le nombre de pays qui reçoivent les billets en euros en 2002.'],
        ['vingt-sept', 'C’est le nombre de membres après 2020.'],
        ['neuf', 'Neuf est le nombre de membres à partir de 1973.'],
      ],
      ['La CECA réunit ', ' pays fondateurs.', ['six', '6']],
      [
        'La France et l’Allemagne ont quatre partenaires.',
        'Compte la France et l’Allemagne.',
        'Ajoute l’Italie, les Pays-Bas, la Belgique et le Luxembourg.',
      ],
    ),
    fait(
      P.rome,
      ['Quel traité de 1957 établit la Communauté économique européenne (CEE) ?', 'le traité de Rome'],
      [
        ['le traité de Maastricht', 'Maastricht, en 1992, crée l’Union européenne.'],
        ['le traité de Versailles', 'Le traité de Versailles date de 1919.'],
        ['le traité de la CECA', 'Le traité de 1951 porte sur le charbon et l’acier.'],
      ],
      ['En 1957, la CEE est établie par le traité de ', '.', ['Rome']],
      [
        'Le traité porte le nom d’une capitale.',
        'Repère l’année 1957.',
        'Retrouve la ville qui donne son nom au traité.',
      ],
    ),
    fait(
      P.pac,
      [
        'Quelle politique européenne de 1962 organise en commun la production alimentaire ?',
        'la politique agricole commune',
      ],
      [
        ['la politique spatiale commune', 'La politique de 1962 concerne l’alimentation.'],
        ['la monnaie commune', 'La monnaie commune naît en 1999.'],
        ['le programme Erasmus', 'Erasmus aide des étudiants.'],
      ],
      ['En 1962 est lancée la politique ', ' commune.', ['agricole']],
      [
        'L’adjectif concerne les champs et les fermes.',
        'Pense à ceux qui produisent la nourriture.',
        'Trouve l’adjectif lié à leur activité.',
      ],
    ),
    fait(
      P.suffrageDate,
      [
        'Qu’élisent les citoyens européens au suffrage direct pour la première fois en 1979 ?',
        'les députés du Parlement européen',
      ],
      [
        ['le secrétaire général de l’ONU', 'L’ONU n’est pas une institution européenne.'],
        ['le président des États-Unis', 'Il s’agit d’une élection européenne.'],
        ['les députés de l’Assemblée nationale française', 'L’Assemblée nationale ne représente que la France.'],
      ],
      ['En 1979, les citoyens élisent au suffrage direct le ', ' européen.', ['Parlement']],
      ['C’est l’assemblée où siègent des députés.', 'Pense à l’assemblée de l’Europe.', 'Retrouve son nom.'],
    ),
    fait(
      P.erasmus,
      ['Quel programme de 1987 aide des étudiants à étudier dans un autre pays européen ?', 'Erasmus'],
      [
        ['Euratom', 'Euratom concerne l’énergie atomique.'],
        ['le plan Marshall', 'Le plan Marshall est une aide américaine d’après-guerre.'],
        ['la politique agricole commune', 'Elle concerne la production alimentaire.'],
      ],
      ['Le programme ', ' soutient les étudiants qui partent dans un autre pays européen.', ['Erasmus']],
      [
        'Son nom commence par la lettre E.',
        'Pense à un étudiant qui part un temps à l’étranger.',
        'Retrouve le nom du programme qui l’aide.',
      ],
    ),
    fait(
      P.union,
      ['Quel traité, signé en 1992, crée officiellement l’« Union européenne » ?', 'le traité de Maastricht'],
      [
        ['le traité de Rome', 'Le traité de Rome, en 1957, crée la CEE.'],
        ['l’accord de Paris', 'L’accord de Paris porte sur le climat.'],
        ['l’accord de Schengen', 'Schengen concerne les contrôles aux frontières.'],
      ],
      ['L’Union européenne est créée par le traité de ', '.', ['Maastricht']],
      ['Son nom commence par la lettre M.', 'Repère l’année 1992.', 'Retrouve la ville qui donne son nom au traité.'],
    ),
    fait(
      P.schengen,
      ['Quel accord permet de voyager sans contrôle des passeports entre des pays européens ?', 'l’accord de Schengen'],
      [
        ['l’accord de Paris', 'L’accord de Paris porte sur le climat.'],
        ['les accords d’Évian', 'Les accords d’Évian concernent l’Algérie.'],
        ['le traité de Versailles', 'Le traité de Versailles date de 1919.'],
      ],
      ['L’accord de ', ' permet de circuler sans contrôle des passeports.', ['Schengen']],
      [
        'Son nom commence par la lettre S.',
        'Pense à une frontière que l’on passe sans s’arrêter.',
        'Retrouve le nom de l’accord qui le permet.',
      ],
    ),
    fait(
      P.euro,
      ['Quelle monnaie commune naît le 1er janvier 1999 ?', 'l’euro'],
      [
        ['le franc', 'Le franc est l’ancienne monnaie française.'],
        ['le dollar', 'Le dollar est la monnaie des États-Unis.'],
        ['le mark', 'Le mark est une ancienne monnaie allemande.'],
      ],
      ['Le 1er janvier 1999 naît la monnaie commune : l’', '.', ['euro']],
      [
        'Tu la trouves dans un porte-monnaie en France.',
        'Pense aux pièces utilisées aujourd’hui.',
        'Nomme cette monnaie partagée.',
      ],
    ),
    fait(
      P.contexte,
      ['Dans quel contexte international débute la construction européenne ?', 'au début de la guerre froide'],
      [
        ['après la chute du mur de Berlin', 'La chute du mur date de 1989.'],
        ['avant la Première Guerre mondiale', 'La construction commence après 1945.'],
        ['après la disparition de l’URSS', 'L’URSS disparaît en 1991, bien après la CECA.'],
      ],
      ['La construction européenne débute au temps de la guerre ', '.', ['froide']],
      [
        'Le continent est alors divisé en deux camps.',
        'Repère les années 1950.',
        'Nomme l’affrontement qui divise alors l’Europe.',
      ],
    ),
    fait(
      P.brexit,
      ['Quel pays quitte l’Union européenne le 31 janvier 2020 ?', 'le Royaume-Uni'],
      [
        ['la France', 'La France est un pays fondateur toujours membre.'],
        ['l’Allemagne', 'L’Allemagne est un pays fondateur toujours membre.'],
        ['l’Italie', 'L’Italie est un pays fondateur toujours membre.'],
      ],
      ['Le 31 janvier 2020, le ', ' quitte l’Union européenne.', ['Royaume-Uni', 'Royaume Uni']],
      ['Ce pays était entré en 1973.', 'Écarte les six pays fondateurs.', 'Retrouve le pays entré en 1973 puis sorti.'],
    ),
    fait(
      P.vingtSept,
      ['Combien d’États membres compte l’Union européenne après le départ du Royaume-Uni ?', '27'],
      [
        ['6', 'Six est le nombre de pays fondateurs.'],
        ['12', 'C’est le nombre de pays qui reçoivent les billets en euros en 2002.'],
        ['28', 'C’est le nombre d’États avant le départ du Royaume-Uni.'],
      ],
      [
        'Depuis le départ du Royaume-Uni, l’Union européenne compte ',
        ' États membres.',
        ['27', 'vingt-sept', 'vingt sept'],
      ],
      [
        'Il y en avait un de plus avant 2020.',
        'Pars du nombre d’avant le départ : vingt-huit.',
        'Enlève le pays qui sort.',
      ],
    ),
    fait(
      P.dixPays,
      ['En 2004, d’où viennent la plupart des dix nouveaux pays de l’Union ?', 'd’Europe centrale et orientale'],
      [
        ['d’Afrique du Nord', 'L’Union européenne est une union d’États d’Europe.'],
        ['d’Amérique du Sud', 'L’Union européenne est une union d’États d’Europe.'],
        ['des six pays fondateurs', 'Les fondateurs sont membres depuis l’origine.'],
      ],
      ['En 2004, huit des nouveaux membres sont des pays d’Europe centrale et ', '.', ['orientale']],
      [
        'L’adjectif désigne le côté où le soleil se lève.',
        'Regarde de quel côté se trouvait le bloc soviétique.',
        'Cherche l’adjectif qui veut dire « de l’Est ».',
      ],
    ),
  ],
  paires3: [
    ['CECA', 'charbon et acier'],
    ['Traité de Rome', 'naissance de la CEE'],
    ['Maastricht', 'Union européenne'],
  ],
  paires5: [
    ['1950', 'déclaration Schuman'],
    ['1962', 'politique agricole commune'],
    ['1987', 'Erasmus'],
    ['1995', 'Schengen prend effet'],
    ['2020', 'départ britannique'],
  ],
  ordre: {
    reperes: FRISE_EUROPE.map((r) => r.label),
    reponse: '1951, 1957, 1979, 1992, puis 2002',
    indice: 'Commence par la communauté du charbon et de l’acier.',
    etapes: [
      'Place d’abord les deux traités des années 1950.',
      'Range ensuite l’élection, le traité de l’Union, puis les billets.',
    ],
  },
  libres: [
    ecrit(
      P.ceca,
      'Écris le sigle de la communauté européenne créée par le traité de 1951.',
      [...mot('CECA', 'la '), 'C.E.C.A.', 'C.E.C.A'],
      [
        ['CEE', 'La CEE est établie en 1957.'],
        ['OTAN', 'L’OTAN est une alliance militaire.'],
      ],
      ['Le sigle rappelle le charbon et l’acier.', 'Prends les initiales de la communauté de 1951.', 'Écris le sigle.'],
    ),
    ecrit(
      P.rome,
      'Dans quelle ville est signé le traité qui établit la CEE en 1957 ?',
      ['Rome', 'à Rome'],
      [
        ['Maastricht', 'Maastricht est le traité de 1992.'],
        ['Paris', 'Le traité de 1957 porte le nom d’une autre capitale.'],
      ],
      ['C’est une capitale du sud de l’Europe.', 'Rappelle-toi le nom du traité de 1957.', 'Écris la ville.'],
    ),
    ecrit(
      P.schuman9mai,
      'Quel ministre présente le plan du 9 mai 1950 ?',
      ['Schuman', 'Robert Schuman', 'R. Schuman'],
      [
        ['Monnet', 'Jean Monnet conçoit le projet de la CECA, mais n’est pas ce ministre.'],
        ['Truman', 'Truman est un président des États-Unis.'],
      ],
      [
        'Il est ministre français des Affaires étrangères.',
        'Pense à la déclaration célébrée le 9 mai.',
        'Écris le nom du ministre.',
      ],
    ),
    ecrit(
      P.maastricht,
      'Dans quelle ville est signé le traité de 1992 qui crée l’Union européenne ?',
      ['Maastricht', 'à Maastricht'],
      [
        ['Rome', 'Rome correspond au traité de 1957.'],
        ['Schengen', 'Schengen concerne la circulation aux frontières.'],
      ],
      ['Son nom commence par la lettre M.', 'Rappelle-toi le nom du traité de 1992.', 'Écris la ville.'],
    ),
    ecrit(
      P.euro,
      'Écris le nom de la monnaie commune née en 1999.',
      [...mot('euro', 'l’', 'un ', 'les '), 'euros'],
      [
        ['franc', 'Le franc est une ancienne monnaie.'],
        ['dollar', 'Le dollar est la monnaie des États-Unis.'],
      ],
      ['Son nom rappelle celui du continent.', 'Pense à la monnaie utilisée en France aujourd’hui.', 'Écris son nom.'],
    ),
    ecrit(
      P.fondateurs,
      'Combien de pays fondent la CECA ?',
      ['6', 'six'],
      [
        ['12', 'C’est le nombre de pays qui reçoivent les billets en euros en 2002.'],
        ['27', 'C’est le nombre de membres après 2020.'],
      ],
      [
        'On les compte sur les doigts de deux mains.',
        'Pense à la France, à l’Allemagne et à leurs partenaires.',
        'Compte-les.',
      ],
    ),
  ],
  docs: [
    {
      title: 'Un projet pour la paix',
      lines: [
        'Récit imaginé d’un mineur, en 1951.',
        'Des pays voisins vont gérer ensemble leurs mines et leurs aciéries.',
        'Un ministre français avait proposé ce projet l’année précédente.',
      ],
      qs: [
        ecrit(
          P.ceca,
          'Écris le sigle de la communauté annoncée à la ligne 2.',
          [...mot('CECA', 'la '), 'C.E.C.A.', 'C.E.C.A'],
          [
            ['CEE', 'La CEE est établie en 1957, après ce récit.'],
            ['ONU', 'L’ONU est une organisation mondiale.'],
          ],
          [
            'Pense aux deux produits des mines et des aciéries.',
            'Relis la ligne 2 et repère les deux productions.',
            'Écris le sigle de leur communauté.',
          ],
        ),
        ecrit(
          P.schuman9mai,
          'Écris le nom du ministre évoqué à la ligne 3.',
          ['Schuman', 'Robert Schuman', 'R. Schuman'],
          [
            ['Monnet', 'Jean Monnet conçoit le projet, mais n’est pas ce ministre.'],
            ['Churchill', 'Churchill est britannique.'],
          ],
          [
            'Sa déclaration date du 9 mai 1950.',
            'Calcule l’année précédant le récit.',
            'Nomme le ministre qui présente alors son plan.',
          ],
        ),
      ],
    },
    {
      title: 'Les vacances d’une famille en 2002',
      lines: [
        'Récit imaginé.',
        'La famille passe de France en Belgique sans montrer ses passeports.',
        'Elle paie avec les mêmes billets dans les deux pays.',
      ],
      qs: [
        ecrit(
          P.schengen,
          'Écris le nom de l’accord qui permet le passage de la ligne 2.',
          [...mot('Schengen', 'accord de ', 'l’accord de ')],
          [
            ['Maastricht', 'Maastricht est le traité qui crée l’Union européenne.'],
            ['Évian', 'Les accords d’Évian concernent l’Algérie.'],
          ],
          [
            'Son nom commence par la lettre S.',
            'Relis la ligne 2 : aucun contrôle à la frontière.',
            'Nomme l’accord qui le permet.',
          ],
        ),
        ecrit(
          P.billets,
          'Écris le nom de la monnaie utilisée à la ligne 3.',
          [...mot('euro', 'l’', 'les ', 'des '), 'euros'],
          [
            ['franc', 'En 2002, les billets communs remplacent les anciens.'],
            ['dollar', 'Le dollar est la monnaie des États-Unis.'],
          ],
          [
            'Elle est née en 1999.',
            'Repère l’année du récit.',
            'Nomme la monnaie commune dont les billets arrivent alors.',
          ],
        ),
      ],
    },
    {
      title: 'Une Europe qui s’agrandit',
      lines: [
        'Fiche écrite pour l’exercice.',
        'En 1973, trois nouveaux pays rejoignent les six fondateurs.',
        'En 2004, dix pays adhèrent d’un coup.',
      ],
      qs: [
        ecrit(
          P.neuf,
          'Combien de pays membres compte la Communauté après l’entrée de la ligne 2 ?',
          ['9', 'neuf', '9 pays', 'neuf pays'],
          [
            ['3', 'Trois est le nombre des seuls nouveaux membres.'],
            ['6', 'Six est le nombre avant leur entrée.'],
          ],
          [
            'Fais une addition avec les deux nombres de la ligne.',
            'Relis la ligne 2.',
            'Ajoute les nouveaux membres aux fondateurs.',
          ],
        ),
        ecrit(
          P.elargissement2004,
          'Comment appelle-t-on l’entrée de nouveaux pays, comme aux lignes 2 et 3 ?',
          [...mot('élargissement', 'l’', 'un '), 'elargissement', 'l’elargissement'],
          [
            ['décolonisation', 'La décolonisation concerne l’indépendance des colonies.'],
            ['endiguement', 'L’endiguement est une politique de la guerre froide.'],
          ],
          [
            'Le mot dit que l’ensemble devient plus large.',
            'Observe que le nombre de membres augmente.',
            'Nomme ce mouvement.',
          ],
        ),
      ],
    },
  ],
};

// ——— Notion 4 ———

const FRISE_APRES_1989: readonly Repere[] = [
  { ...P.urss1991, label: 'La disparition de l’URSS', date: '1991' },
  { ...P.rio, label: 'Le Sommet de la Terre à Rio', date: '1992' },
  { ...P.attaquesDate, label: 'Les attentats du 11 septembre aux États-Unis', date: '2001' },
  { ...P.soudan, label: 'L’indépendance du Soudan du Sud', date: '2011' },
  { ...P.accordParis, label: 'L’adoption de l’accord de Paris sur le climat', date: '2015' },
];

const apres1989: NotionMonde = {
  id: 'h3-apres-1989',
  title: 'Enjeux et conflits dans le monde après 1989',
  memo: [
    'Après 1991, de nouveaux conflits éclatent, comme en Yougoslavie, et le **terrorisme** frappe les États-Unis en 2001.',
    'L’**ONU** envoie des **Casques bleus**, mais le **droit de veto** peut bloquer son Conseil de sécurité.',
    'Pour le **développement durable** et le climat, les États se réunissent à Rio (1992) puis à Paris (2015).',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Les Casques bleus de l’ONU peuvent être des militaires, des policiers ou des civils.',
    source: P.casquesBleus.source,
    citation: P.casquesBleus.quote,
  },
  frise: FRISE_APRES_1989,
  faits: [
    fait(
      P.urss1991,
      ['Quel État disparaît en 1991, laissant place à de nouvelles républiques ?', 'l’URSS'],
      [
        ['les États-Unis', 'Les États-Unis restent une grande puissance.'],
        ['la France', 'La France ne disparaît pas.'],
        ['le Royaume-Uni', 'Le Royaume-Uni existe toujours.'],
      ],
      ['En 1991, la disparition de l’', ' fait naître de nouvelles républiques.', URSS],
      [
        'C’était la superpuissance du bloc de l’Est.',
        'Pense à la fin de la guerre froide.',
        'Nomme la superpuissance qui disparaît.',
      ],
    ),
    fait(
      P.yougoslavie,
      ['Quel pays des Balkans se disloque dans les années 1990, avec des guerres meurtrières ?', 'la Yougoslavie'],
      [
        ['la Suisse', 'La Suisse ne se disloque pas.'],
        ['le Danemark', 'Le Danemark n’est pas dans les Balkans.'],
        ['le Portugal', 'Le Portugal n’est pas dans les Balkans.'],
      ],
      ['Dans les années 1990, des guerres suivent la dislocation de la ', '.', ['Yougoslavie']],
      [
        'Son nom commence par la lettre Y.',
        'Repère la région : les Balkans, au sud-est de l’Europe.',
        'Retrouve l’État qui éclate.',
      ],
    ),
    fait(
      P.attaques,
      [
        'Que se passe-t-il aux États-Unis le 11 septembre 2001 ?',
        'des avions détournés frappent le World Trade Center et le Pentagone',
      ],
      [
        ['une bombe atomique détruit une ville', 'Aucune bombe atomique n’est utilisée ce jour-là.'],
        ['une armée débarque sur les côtes', 'Il s’agit d’attentats, pas d’un débarquement.'],
        ['le mur de Berlin est construit', 'Le mur est construit en 1961, en Allemagne.'],
      ],
      [
        'Le 11 septembre 2001, des avions de ligne ',
        ' percutent des tours à New York.',
        ['détournés', 'detournes', 'piratés', 'pirates'],
      ],
      [
        'Les pilotes n’en ont plus le contrôle.',
        'Rappelle-toi ce qui frappe New York ce jour-là.',
        'Demande-toi ce que des terroristes ont fait à ces avions.',
      ],
    ),
    fait(
      P.terrorismeDef,
      ['Comment appelle-t-on des violences organisées pour désorganiser la société et faire peur ?', 'le terrorisme'],
      [
        ['la diplomatie', 'La diplomatie cherche des solutions par la négociation.'],
        ['le référendum', 'Un référendum est un vote des citoyens.'],
        ['le développement durable', 'Il concerne l’avenir de la planète et des sociétés.'],
      ],
      ['Des violences organisées pour créer l’insécurité dans la société : c’est le ', '.', ['terrorisme']],
      [
        'Le mot est de la même famille que « terreur ».',
        'Pense à des attentats contre des habitants.',
        'Nomme cette forme de violence.',
      ],
    ),
    fait(
      P.golfe,
      ['Quelle guerre de 1991 montre la puissance américaine à la fin de la guerre froide ?', 'la guerre du Golfe'],
      [
        ['la guerre d’Algérie', 'La guerre d’Algérie dure de 1954 à 1962.'],
        ['la Grande Guerre', 'La Grande Guerre dure de 1914 à 1918.'],
        ['la Seconde Guerre mondiale', 'Elle est terminée depuis 1945.'],
      ],
      ['En 1991, la guerre du ', ' montre la puissance des États-Unis.', ['Golfe']],
      [
        'Le mot désigne aussi une grande avancée de la mer dans les terres.',
        'Repère l’année : 1991.',
        'Retrouve le nom géographique de ce conflit.',
      ],
    ),
    fait(
      P.postBipolaire,
      ['Comment un spécialiste décrit-il le monde après la guerre froide ?', 'un système « post-bipolaire »'],
      [
        ['un système « bipolaire »', 'La bipolarité est celle de la guerre froide.'],
        ['un système « colonial »', 'Les empires coloniaux se sont effondrés.'],
        ['un système « féodal »', 'La féodalité appartient au Moyen Âge.'],
      ],
      ['Après la guerre froide, on parle d’un système « post-', ' ».', ['bipolaire']],
      [
        '« Post » veut dire après : après quel type de monde ?',
        'Rappelle-toi le monde à deux blocs.',
        'Ajoute l’idée qu’il est terminé.',
      ],
    ),
    fait(
      P.onuMission,
      ['Dans quel but principal l’ONU est-elle créée en 1945 ?', 'maintenir la paix et la sécurité internationales'],
      [
        ['créer une monnaie commune', 'La monnaie commune est une réalisation européenne.'],
        ['diriger les colonies', 'L’ONU soutient au contraire l’indépendance des peuples.'],
        ['organiser les compétitions sportives', 'Son rôle est politique et mondial.'],
      ],
      ['L’ONU doit assurer le maintien de la ', ' et de la sécurité internationales.', ['paix']],
      [
        'C’est le contraire de la guerre.',
        'Pense à la date : la guerre mondiale se termine.',
        'Cherche ce que les États veulent protéger.',
      ],
    ),
    fait(
      P.vetoRejet,
      [
        'Que permet le droit de veto à un membre permanent du Conseil de sécurité ?',
        'faire rejeter une décision par son vote négatif',
      ],
      [
        ['adopter seul toutes les décisions', 'Le veto sert à bloquer, pas à décider seul.'],
        ['supprimer l’ONU', 'Le veto porte sur une décision, pas sur l’organisation.'],
        ['élire le Parlement européen', 'Le Parlement européen est élu par les citoyens.'],
      ],
      ['Un membre permanent peut bloquer une décision grâce à son droit de ', '.', ['veto', 'véto']],
      ['Le mot commence par la lettre v.', 'Imagine un seul « non » qui arrête tout.', 'Nomme ce droit.'],
    ),
    fait(
      P.membresPermanents,
      [
        'Quels sont les cinq membres permanents du Conseil de sécurité ?',
        'Chine, États-Unis, Russie, France, Royaume-Uni',
      ],
      [
        ['Allemagne, Japon, Brésil, Inde, Italie', 'Aucun de ces pays n’est membre permanent.'],
        ['France, Allemagne, Italie, Belgique, Pays-Bas', 'Ce sont des fondateurs de la CECA.'],
        ['Chine, États-Unis, Russie, France, Allemagne', 'L’Allemagne n’a pas de siège permanent.'],
      ],
      ['Le Conseil de sécurité de l’ONU compte ', ' membres permanents.', ['cinq', '5']],
      [
        'La France en fait partie.',
        'Cherche la France et les autres grandes puissances du Conseil.',
        'Compte ces pays un par un.',
      ],
    ),
    fait(
      P.casquesBleus,
      ['Comment appelle-t-on les personnes déployées par l’ONU pour maintenir la paix ?', 'les Casques bleus'],
      [
        ['les poilus', 'Les poilus sont les soldats français de 1914-1918.'],
        ['les harkis', 'Les harkis sont des supplétifs de l’armée française en Algérie.'],
        ['les Casques verts', 'La couleur de leur casque n’est pas le vert.'],
      ],
      ['Les personnes déployées par l’ONU pour la paix sont les Casques ', '.', ['bleus']],
      [
        'Leur nom vient de la couleur d’une coiffure.',
        'Pense au nom de ces forces, tiré de leur casque.',
        'Complète le nom avec la bonne couleur.',
      ],
    ),
    fait(
      P.hausseMissions,
      ['Après la guerre froide, comment évolue le nombre de missions de paix de l’ONU ?', 'il augmente rapidement'],
      [
        ['il tombe à zéro', 'L’ONU lance au contraire de nouvelles missions.'],
        ['il reste le même', 'Le contexte change et le nombre de missions monte.'],
        ['il diminue sans arrêt', 'La tendance est à la hausse.'],
      ],
      [
        'Avec la fin de la guerre froide, le nombre de missions de paix a rapidement ',
        '.',
        ['augmenté', 'augmente', 'progressé', 'progresse', 'grandi', 'monté', 'crû', 'grimpé'],
      ],
      [
        'Les blocages entre les deux Grands disparaissent.',
        'Demande-toi si l’ONU peut agir plus ou moins.',
        'Trouve comment évolue le nombre de missions.',
      ],
    ),
    fait(
      P.durable,
      ['Quelle conférence de 1992 proclame le développement durable comme objectif ?', 'la conférence de Rio'],
      [
        ['la conférence de Bandung', 'Bandung, en 1955, réunit des pays d’Afrique et d’Asie.'],
        ['la COP21', 'La COP21 a lieu en 2015.'],
        ['la conférence d’Évian', 'Évian concerne l’Algérie, en 1962.'],
      ],
      ['En 1992, le Sommet de la Terre se tient à ', ' de Janeiro.', ['Rio']],
      ['C’est une grande ville du Brésil.', 'Repère l’année du Sommet de la Terre.', 'Retrouve la ville brésilienne.'],
    ),
    fait(
      P.accordParis,
      ['En quelle année l’accord de Paris sur le climat est-il adopté ?', '2015'],
      [
        ['1992', '1992 est l’année du Sommet de la Terre à Rio.'],
        ['2001', '2001 est l’année des attentats aux États-Unis.'],
        ['1989', '1989 est l’année de la chute du mur de Berlin.'],
      ],
      ['L’accord de Paris sur le climat est adopté le 12 décembre ', '.', annee('2015')],
      [
        'C’est l’année de la COP21.',
        'Place d’abord le Sommet de Rio sur ta frise.',
        'Cherche la conférence climat bien plus tard, à Paris.',
      ],
    ),
    fait(
      P.limites,
      ['Quelle limite de l’accord de Paris montre la difficulté de coopérer ?', 'il ne prévoit pas de sanction'],
      [
        ['il n’a aucun objectif', 'Il fixe au contraire un objectif de température.'],
        ['il ne concerne que la France', 'C’est un accord international.'],
        ['il interdit la coopération', 'Il organise au contraire la coopération.'],
      ],
      [
        'L’accord de Paris n’a ni mécanisme coercitif ni ',
        ' pour les États.',
        ['sanction', 'sanctions', 'punition', 'pénalité', 'penalite'],
      ],
      [
        'Pense à ce qu’on reçoit quand on ne respecte pas une règle.',
        'Demande-toi ce qui arrive à un État qui ne tient pas parole.',
        'Nomme ce qui manque dans l’accord.',
      ],
    ),
  ],
  paires3: [
    ['Casques bleus', 'missions de paix'],
    ['Droit de veto', 'pouvoir de blocage'],
    ['COP21', 'conférence sur le climat'],
  ],
  paires5: [
    ['1991', 'fin de l’URSS'],
    ['1992', 'sommet de Rio'],
    ['2001', 'attentats aux États-Unis'],
    ['2011', 'Soudan du Sud indépendant'],
    ['2015', 'accord de Paris'],
  ],
  ordre: {
    reperes: FRISE_APRES_1989.map((r) => r.label),
    reponse: '1991, 1992, 2001, 2011, puis 2015',
    indice: 'Commence par la fin de la superpuissance de l’Est.',
    etapes: [
      'Place d’abord la fin de l’URSS, puis le sommet brésilien.',
      'Range ensuite les attentats, le nouvel État africain, puis l’accord sur le climat.',
    ],
  },
  libres: [
    ecrit(
      P.casquesBleus,
      'Quel nom portent les personnes que l’ONU déploie pour maintenir la paix ?',
      [...mot('Casques bleus', 'les ', 'des '), 'Casque bleu'],
      [
        ['poilus', 'Les poilus sont les soldats français de 1914-1918.'],
        ['harkis', 'Les harkis servent l’armée française en Algérie.'],
      ],
      [
        'Leur nom vient de la couleur de leur coiffure.',
        'Pense à leur casque et à sa couleur.',
        'Écris le nom en deux mots.',
      ],
    ),
    ecrit(
      P.vetoRejet,
      'Écris le mot qui désigne le pouvoir de bloquer une décision du Conseil de sécurité.',
      [...mot('veto', 'le ', 'un ', 'droit de ', 'le droit de '), 'véto', 'droit de véto'],
      [
        ['vote', 'Un vote ordinaire ne bloque pas à lui seul.'],
        ['référendum', 'Un référendum consulte les citoyens.'],
      ],
      ['Le mot commence par la lettre v.', 'Pense au pouvoir des membres permanents.', 'Écris le mot.'],
    ),
    ecrit(
      P.rio,
      'Dans quelle ville brésilienne se tient le Sommet de la Terre en 1992 ?',
      ['Rio', 'Rio de Janeiro', 'à Rio', 'à Rio de Janeiro'],
      [
        ['Paris', 'Paris accueille la COP21 en 2015.'],
        ['Bandung', 'Bandung accueille la conférence de 1955.'],
      ],
      ['Son nom court a trois lettres.', 'Rappelle-toi le sommet sur l’environnement.', 'Écris la ville.'],
    ),
    ecrit(
      P.accordParis,
      'Dans quelle ville est adopté l’accord sur le climat de la COP21 ?',
      ['Paris', 'à Paris'],
      [
        ['Rio', 'Rio accueille le sommet de 1992.'],
        ['New York', 'L’accord porte le nom d’une autre ville.'],
      ],
      ['C’est une capitale européenne.', 'Pense au nom donné à cet accord de 2015.', 'Écris la ville.'],
    ),
    ecrit(
      P.terrorismeDef,
      'Quel mot désigne des violences organisées pour désorganiser la société et faire peur ?',
      mot('terrorisme', 'le ', 'un ', 'du '),
      [
        ['diplomatie', 'La diplomatie négocie.'],
        ['élargissement', 'L’élargissement concerne l’Union européenne.'],
      ],
      ['Pense au mot « terreur ».', 'Repère le but : créer l’insécurité.', 'Écris le mot.'],
    ),
    ecrit(
      P.yougoslavie,
      'Quel pays des Balkans se disloque dans les années 1990, au prix de guerres ?',
      mot('Yougoslavie', 'la ', 'ex-', 'l’ex-'),
      [
        ['Grèce', 'La Grèce ne se disloque pas.'],
        ['URSS', 'L’URSS n’est pas un pays des Balkans.'],
      ],
      [
        'Son nom commence par la lettre Y.',
        'Pense aux Balkans après la guerre froide.',
        'Écris le nom du pays qui éclate.',
      ],
    ),
  ],
  docs: [
    {
      title: 'Une mission de paix',
      lines: [
        'Récit imaginé.',
        'Après une guerre, des soldats et des policiers arrivent au nom de l’ONU.',
        'Le Conseil de sécurité a pu voter cette mission, car aucun membre permanent ne s’y est opposé.',
      ],
      qs: [
        ecrit(
          P.casquesBleus,
          'Écris le nom donné aux personnes de la ligne 2.',
          [...mot('Casques bleus', 'les ', 'des '), 'Casque bleu'],
          [
            ['poilus', 'Les poilus combattent en 1914-1918.'],
            ['supplétifs', 'Un supplétif renforce une armée nationale, pas une mission de l’ONU.'],
          ],
          [
            'On les reconnaît à la couleur de leur casque.',
            'Relis la ligne 2 : ils agissent pour l’ONU.',
            'Nomme ces forces de paix.',
          ],
        ),
        ecrit(
          P.vetoRejet,
          'Quel droit aurait permis à un membre permanent de bloquer le vote de la ligne 3 ?',
          [...mot('veto', 'le ', 'un ', 'droit de ', 'le droit de '), 'véto', 'droit de véto'],
          [
            ['droit de vote', 'Tous les membres votent ; un autre droit permet de bloquer.'],
            ['référendum', 'Un référendum consulte les citoyens.'],
          ],
          [
            'Le mot commence par la lettre v.',
            'Relis la ligne 3 : personne ne s’est opposé.',
            'Nomme le droit qui permet de s’opposer.',
          ],
        ),
      ],
    },
    {
      title: 'Un jour de septembre',
      lines: [
        'Témoignage imaginé d’une habitante de New York, en 2001.',
        'Des avions détournés frappent deux tours de la ville.',
        'Ces violences organisées veulent installer la peur dans la société.',
      ],
      qs: [
        ecrit(
          P.terrorismeDef,
          'Écris le nom de la forme de violence décrite à la ligne 3.',
          mot('terrorisme', 'le ', 'du '),
          [
            ['guerre froide', 'La guerre froide est terminée en 1991.'],
            ['dissuasion', 'La dissuasion sert à empêcher une attaque.'],
          ],
          ['Pense à un mot proche de « terreur ».', 'Relis la ligne 3 : le but est la peur.', 'Nomme cette violence.'],
        ),
        ecrit(
          P.attaquesDate,
          'Quel jour de septembre ont lieu ces attentats ? Écris le nombre.',
          ['11', 'le 11', '11 septembre', 'le 11 septembre', '11 septembre 2001', 'le 11 septembre 2001'],
          [
            ['9', 'Le 9 mai est la date de la déclaration Schuman.'],
            ['12', 'Ces attentats ne datent pas du 12.'],
          ],
          [
            'On désigne souvent ces attentats par leur date.',
            'Relis la ligne 1 pour l’année.',
            'Retrouve le jour de ces attentats.',
          ],
        ),
      ],
    },
    {
      title: 'Négocier pour le climat',
      lines: [
        'Récit imaginé d’un délégué, en décembre 2015.',
        'Des États du monde entier adoptent un accord pour limiter le réchauffement.',
        'Rien n’est prévu pour punir un État qui ne tiendrait pas ses engagements.',
      ],
      qs: [
        ecrit(
          P.accordParis,
          'Dans quelle ville se trouve ce délégué ?',
          ['Paris', 'à Paris'],
          [
            ['Rio', 'La conférence de Rio date de 1992.'],
            ['Bandung', 'La conférence de Bandung date de 1955.'],
          ],
          ['L’accord porte le nom de cette ville.', 'Repère le mois et l’année.', 'Nomme la ville de la COP21.'],
        ),
        ecrit(
          P.limites,
          'Complète en un mot : d’après la ligne 3, l’accord ne prévoit aucune…',
          ['sanction', 'punition', 'pénalité', 'penalite', 'sanctions'],
          [
            ['conférence', 'L’accord est justement adopté lors d’une conférence.'],
            ['limite', 'L’accord fixe une limite au réchauffement.'],
          ],
          [
            'C’est ce qui suit une règle non respectée.',
            'Relis la ligne 3 : rien pour punir.',
            'Trouve le nom qui correspond.',
          ],
        ),
      ],
    },
  ],
};

export const NOTIONS: readonly NotionMonde[] = [independances, guerreFroide, projetEuropeen, apres1989];

export const SKILLS: readonly Skill[] = NOTIONS.map((n) => {
  const skill = notionGuidee(n, SOURCE, CREDIT, { source: PROGRAMME, version: 2 });
  // La frise est citée dans la remise en ordre : ses sources font partie de la notion.
  const sources = [...new Set([...(skill.lesson.sources ?? []), ...n.frise.flatMap((r) => r.source ?? [])])];
  return { ...skill, lesson: { ...skill.lesson, sources } };
});
