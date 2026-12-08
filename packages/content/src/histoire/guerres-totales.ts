import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';
import { PREUVES as P } from './guerres-totales-sources.ts';

/**
 * 3e, « La Première Guerre mondiale et les totalitarismes » (lot hi-3e-01, repassé par rp-hi-3e-01) : premiers
 * sous-thèmes du thème 1 du programme du cycle 4, « L’Europe, un théâtre majeur des guerres totales (1914-1945) ».
 * Les faits sont dans `guerres-totales-sources.ts` avec leur citation exacte ; les textes à lire du niveau 5 sont
 * écrits pour l’exercice.
 */
export const SOURCE = 'cycle4-2020';

const PROGRAMME = 'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020), histoire, classe de troisième';

const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de troisième.';

/** Repère daté de la remise en ordre (niveau 3), du plus ancien au plus récent. */
type Repere = Preuve & { readonly label: string; readonly date: string };

export interface NotionTotale extends NotionGuidee {
  readonly frise: readonly Repere[];
}

const FRISE_GUERRE: readonly Repere[] = [
  { ...P.unionDate, label: 'L’appel à l’Union sacrée', date: '1914' },
  { ...P.verdun, label: 'La bataille de Verdun', date: '1916' },
  { ...P.crise1917, label: 'Une année de crise : mutineries et grèves', date: '1917' },
  { ...P.armistice, label: 'La signature de l’armistice à Rethondes', date: '1918' },
];

const guerre: NotionTotale = {
  id: 'h3-guerre-totale',
  title: 'La Première Guerre mondiale, une guerre totale',
  memo: [
    'De 1914 à 1918, la Grande Guerre mobilise les **civils** comme les militaires : c’est une **guerre totale**.',
    'Au front, la **tranchée** symbolise les combats ; à l’arrière, le **front intérieur** réunit **économie de guerre** et **propagande**.',
    'Au brevet, classe chaque exemple : combattre, produire, convaincre ou subir.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'En 1918, des canons lourds ont bombardé Paris du 23 mars au 9 août.',
    source: P.paris1918.source,
    citation: P.paris1918.quote,
  },
  frise: FRISE_GUERRE,
  faits: [
    {
      ...P.mobilise,
      q: 'Pendant la Grande Guerre, qui est mobilisé dans les pays en guerre ?',
      a: 'les civils aussi bien que les militaires',
      wrong: [
        { label: 'les militaires seuls', why: 'Dans une guerre totale, les civils sont eux aussi mobilisés.' },
        {
          label: 'les volontaires des colonies seulement',
          why: 'La mobilisation ne se limite pas aux colonies : toute la société participe.',
        },
        { label: 'les civils seuls', why: 'Les militaires combattent : la guerre mobilise les deux.' },
      ],
      gap: ['La Grande Guerre mobilise les ', ' aussi bien que les militaires.', ['civils']],
      indice: 'Pense à ceux qui ne portent pas d’uniforme.',
      etapes: [
        'Pense à une ouvrière et à un soldat pendant la guerre.',
        'Demande-toi si un seul des deux participe à l’effort de guerre.',
      ],
    },
    {
      ...P.frontInterieur,
      q: 'Quel nom donne-t-on à ce qui se passe à l’arrière, loin des combats ?',
      a: 'le front intérieur',
      wrong: [
        { label: 'l’armistice', why: 'L’armistice est un arrêt des combats, signé en 1918.' },
        { label: 'la ligne des tranchées', why: 'Les tranchées sont à l’avant, là où l’on combat.' },
        { label: 'le front de l’Est', why: 'Le front de l’Est est une zone de combats entre armées.' },
      ],
      gap: ['On résume ce qui se passe à l’arrière par l’expression « front ', ' ».', ['intérieur', 'interieur']],
      indice: 'L’expression reprend le mot « front », mais pour le pays lui-même.',
      etapes: [
        'Pense aux usines et aux familles, loin des soldats.',
        'Cherche l’expression qui présente l’arrière comme un autre lieu de lutte.',
      ],
    },
    {
      ...P.economie,
      q: 'Quel type d’économie est mis en place dès 1914 ?',
      a: 'une économie de guerre',
      wrong: [
        {
          label: 'une économie sans usines',
          why: 'La Grande Guerre est une guerre industrielle : les usines produisent.',
        },
        {
          label: 'une économie réservée aux soldats',
          why: 'Les femmes et les travailleurs coloniaux produisent à l’arrière.',
        },
        { label: 'une économie de paix', why: 'La production sert au contraire le conflit.' },
      ],
      gap: ['Dès 1914, la production sert les combats : c’est une économie de ', '.', ['guerre']],
      indice: 'Regarde à quoi servent les usines pendant le conflit.',
      etapes: [
        'Imagine une usine qui fabrique maintenant des obus.',
        'Demande-toi au service de quoi travaille alors le pays.',
      ],
    },
    {
      ...P.propagande,
      q: 'Quel moyen sert à mobiliser les esprits pendant la guerre ?',
      a: 'la propagande',
      wrong: [
        { label: 'l’armistice', why: 'L’armistice suspend les combats : il ne cherche pas à convaincre.' },
        { label: 'la démobilisation', why: 'La démobilisation renvoie les soldats chez eux.' },
        { label: 'la collectivisation', why: 'La collectivisation concerne les terres en URSS.' },
      ],
      gap: ['On cherche à convaincre la population par des affiches : c’est la ', '.', ['propagande']],
      indice: 'Pense aux affiches qui appellent à soutenir les soldats.',
      etapes: [
        'Observe le but d’une affiche de guerre : convaincre.',
        'Cherche le mot pour ces messages destinés à mobiliser les esprits.',
      ],
    },
    {
      ...P.economie,
      q: 'Dans l’économie de guerre, qui compense en partie le manque d’hommes à l’arrière ?',
      a: 'les femmes et les travailleurs coloniaux',
      wrong: [
        { label: 'les soldats au front', why: 'Les soldats au front combattent : ils ne sont pas à l’arrière.' },
        { label: 'les généraux', why: 'Les généraux commandent les armées.' },
        { label: 'personne, car les usines ferment', why: 'Au contraire, les usines produisent pour la guerre.' },
      ],
      gap: [
        'Des travailleurs venus des colonies, dits travailleurs ',
        ', remplacent en partie les hommes partis combattre.',
        ['coloniaux'],
      ],
      indice: 'Pense à ceux qui ne sont pas au combat et viennent travailler.',
      etapes: [
        'Cherche qui reste à l’arrière ou arrive de loin pour travailler.',
        'Compare avec les hommes partis au front : d’autres prennent leur place.',
      ],
    },
    {
      ...P.unionSacree,
      q: 'Quelle expression le président Poincaré introduit-il le 4 août 1914 ?',
      a: 'l’Union sacrée',
      wrong: [
        { label: 'le Front populaire', why: 'Le Front populaire est une alliance des années 1930.' },
        { label: 'la Grande Terreur', why: 'La Grande Terreur se déroule en URSS en 1937-1938.' },
        { label: 'le front intérieur', why: 'Cette expression désigne l’arrière, pas l’appel de Poincaré.' },
      ],
      gap: ['Le 4 août 1914, Poincaré introduit le terme d’« Union ', ' ».', ['sacrée', 'sacree']],
      indice: 'L’expression appelle les Français à rester unis.',
      etapes: [
        'Repère le moment : le tout début de la guerre.',
        'Cherche l’appel à la solidarité nationale face à l’ennemi.',
      ],
    },
    {
      ...P.tranchee,
      q: 'Quel lieu des combats est devenu le symbole de la Grande Guerre ?',
      a: 'la tranchée',
      wrong: [
        { label: 'le château fort', why: 'Le château fort appartient au Moyen Âge.' },
        { label: 'le port de commerce', why: 'Un port n’est pas le lieu type des combats de 1914-1918.' },
        { label: 'la barricade', why: 'La barricade évoque les révoltes dans les rues.' },
      ],
      gap: ['Le fossé où s’abritent les soldats, la ', ', est le symbole des combats.', ['tranchée', 'tranchee']],
      indice: 'Pense à un long fossé creusé dans la terre.',
      etapes: [
        'Imagine des soldats qui s’abritent des tirs sur le champ de bataille.',
        'Cherche le nom du fossé creusé où ils vivent.',
      ],
    },
    {
      ...P.mouvementPosition,
      q: 'Après la guerre de mouvement, quelle forme prend le conflit ?',
      a: 'une guerre de position',
      wrong: [
        { label: 'une guerre froide', why: 'La guerre froide oppose les États-Unis et l’URSS après 1945.' },
        { label: 'une guerre de religion', why: 'Les guerres de religion datent du XVIe siècle.' },
        { label: 'une paix armée', why: 'Les combats continuent : ce n’est pas une paix.' },
      ],
      gap: [
        'Quand le front se fige, la guerre de mouvement laisse place à une guerre de ',
        '.',
        ['position', 'positions'],
      ],
      indice: 'Les armées n’avancent presque plus.',
      etapes: [
        'Imagine deux armées face à face qui n’avancent plus.',
        'Compare avec le mouvement : chacune tient maintenant sa place.',
      ],
    },
    {
      ...P.mutineries,
      q: 'Pourquoi l’année 1917 est-elle une année de crise en France ?',
      a: 'des mutineries éclatent dans l’armée',
      wrong: [
        { label: 'la guerre est déjà terminée', why: 'Les combats cessent en novembre 1918.' },
        { label: 'la guerre vient de commencer', why: 'La guerre a commencé en 1914.' },
        { label: 'le Front populaire arrive au pouvoir', why: 'Le Front populaire gagne les élections en 1936.' },
      ],
      gap: [
        'En 1917, après l’offensive du Chemin des Dames, des ',
        ' éclatent dans l’armée.',
        ['mutineries', 'révoltes', 'revoltes'],
      ],
      indice: 'Des soldats refusent d’obéir.',
      etapes: [
        'Repère l’échec de l’offensive au Chemin des Dames.',
        'Demande-toi comment réagissent des soldats épuisés après cet échec.',
      ],
    },
    {
      ...P.executions,
      q: 'Combien de civils belges et français sont exécutés entre août et octobre 1914 ?',
      a: '6 500',
      wrong: [
        { label: '9 millions', why: 'Plus de 9 millions, c’est le total des morts et disparus du conflit.' },
        { label: '1,4 million', why: '1,4 million est le nombre de morts et disparus pour la France.' },
        { label: '650', why: 'Le nombre réel est dix fois plus élevé.' },
      ],
      gap: ['Entre août et octobre 1914, ', ' civils belges et français sont exécutés.', ['6 500', '6500', '6.500']],
      indice: 'Le nombre se compte en milliers.',
      etapes: [
        'Élimine les nombres en millions : ils comptent tous les morts de la guerre.',
        'Pense à plusieurs milliers de victimes en seulement trois mois.',
      ],
    },
    {
      ...P.morts,
      q: 'Quel est l’ordre de grandeur du nombre de morts et disparus de la Grande Guerre ?',
      a: 'plus de 9 millions',
      wrong: [
        { label: 'environ 9 000', why: 'Le bilan se compte en millions.' },
        { label: 'plus de 90 millions', why: 'Ce nombre est dix fois trop grand.' },
        { label: 'environ 100 000', why: 'Le bilan est bien plus lourd.' },
      ],
      gap: ['Le conflit fait plus de ', ' millions de morts et disparus.', ['9', 'neuf']],
      indice: 'Le bilan d’un conflit mondial est immense.',
      etapes: [
        'Pense à un conflit mondial qui dure quatre ans.',
        'Compare : la France seule compte 1,4 million de morts et disparus.',
      ],
    },
  ],
  paires3: [
    ['Front intérieur', 'la vie à l’arrière'],
    ['Propagande', 'convaincre la population'],
    ['Tranchée', 'symbole des combats'],
  ],
  paires5: [
    ['Union sacrée', 'appel de Poincaré'],
    ['Verdun', 'bataille de 1916'],
    ['1917', 'mutineries et grèves'],
    ['11 novembre 1918', 'armistice'],
    ['Économie de guerre', 'production pour le conflit'],
  ],
  ordre: {
    reperes: FRISE_GUERRE.map((r) => r.label),
    reponse: '1914, 1916, 1917, puis 1918',
    indice: 'Commence par le repère du tout début de la guerre.',
    etapes: [
      'Place l’appel au début de la guerre, puis la grande bataille.',
      'Mets ensuite l’année de crise, et l’arrêt des combats en dernier.',
    ],
  },
  libres: [
    {
      ...P.mobilise,
      q: 'Comment appelle-t-on une guerre qui mobilise toute la société, civils comme militaires ?',
      accepted: ['guerre totale', 'une guerre totale', 'la guerre totale', 'totale'],
      traps: [
        { text: 'guerre de position', why: 'La guerre de position décrit un front qui se fige.' },
        { text: 'guerre froide', why: 'La guerre froide est un conflit d’après 1945.' },
      ],
      indice: 'L’adjectif dit que rien n’est laissé de côté.',
      etapes: [
        'Pense aux soldats, aux usines et aux familles, tous concernés.',
        'Cherche l’adjectif qui veut dire « complète ».',
      ],
    },
    {
      ...P.propagande,
      q: 'Écris le mot qui désigne les messages destinés à convaincre la population.',
      accepted: ['propagande', 'la propagande', 'une propagande', 'de la propagande'],
      traps: [
        { text: 'mobilisation', why: 'La mobilisation est l’appel des forces ; ici, on parle des messages.' },
        { text: 'censure', why: 'La censure interdit des informations ; ici, on cherche à convaincre.' },
      ],
      indice: 'Les affiches de guerre en sont un exemple.',
      etapes: ['Pense à une affiche qui demande de soutenir les soldats.', 'Nomme ce moyen de mobiliser les esprits.'],
    },
    {
      ...P.tranchee,
      q: 'Quel fossé creusé, abri des soldats, est le symbole des combats de la Grande Guerre ?',
      accepted: [
        'tranchée',
        'tranchées',
        'tranchee',
        'tranchees',
        'la tranchée',
        'les tranchées',
        'une tranchée',
        'des tranchées',
      ],
      traps: [
        { text: 'bunker', why: 'Un bunker est un abri construit ; on demande le fossé creusé.' },
        { text: 'château', why: 'Le château n’est pas l’abri des combattants de 1914-1918.' },
      ],
      indice: 'C’est un long creux dans le sol.',
      etapes: ['Imagine les soldats enterrés face à l’ennemi.', 'Nomme ce long fossé.'],
    },
    {
      ...P.solidarite,
      q: 'Écris le nom de l’appel à la solidarité nationale lancé en France en août 1914.',
      accepted: ['Union sacrée', 'Union sacree', 'l’Union sacrée', 'l’Union sacree', 'une Union sacrée'],
      traps: [
        { text: 'Front populaire', why: 'Le Front populaire date de 1936.' },
        { text: 'front intérieur', why: 'Le front intérieur désigne l’arrière, pas cet appel.' },
      ],
      indice: 'Deux mots : le premier parle de rester ensemble.',
      etapes: ['Rappelle-toi le message du président Poincaré aux députés.', 'Écris les deux mots de son appel.'],
    },
    {
      ...P.armistice,
      q: 'En quelle année l’armistice met-il fin aux combats de la Grande Guerre ?',
      accepted: ['1918', 'en 1918', 'l’an 1918', 'l’année 1918'],
      traps: [
        { text: '1914', why: '1914 est le début de la guerre.' },
        { text: '1919', why: '1919 est l’année du traité de Versailles.' },
      ],
      indice: 'C’est la dernière année des combats.',
      etapes: ['Pense au jour férié du 11 novembre.', 'Retrouve l’année où les combats cessent.'],
    },
    {
      ...P.reperesGuerre,
      q: 'En quelle année commence la Grande Guerre ?',
      accepted: ['1914', 'en 1914', 'l’an 1914', 'l’année 1914'],
      traps: [
        { text: '1918', why: '1918 est la fin de la guerre.' },
        { text: '1939', why: '1939 est le début de la Seconde Guerre mondiale.' },
      ],
      indice: 'C’est l’été de l’appel à l’Union sacrée.',
      etapes: ['Rappelle-toi l’année de l’appel de Poincaré.', 'Écris l’année du début du conflit.'],
    },
  ],
  docs: [
    {
      title: 'Une ville à l’arrière, 1916',
      lines: [
        'Récit imaginé : des ouvrières fabriquent des obus à la place des hommes partis combattre.',
        'Sur les murs, des affiches appellent chacun à soutenir les soldats.',
        'Les familles attendent des lettres du front.',
      ],
      qs: [
        {
          ...P.mobilise,
          q: 'Écris le nom du type de guerre où ces civils participent aussi à l’effort.',
          accepted: ['guerre totale', 'une guerre totale', 'la guerre totale', 'totale'],
          traps: [
            { text: 'guerre de mouvement', why: 'Elle décrit des armées en marche, pas l’arrière.' },
            { text: 'guerre froide', why: 'La guerre froide débute après 1945.' },
          ],
          indice: 'Toute la société est concernée.',
          etapes: [
            'Relis la ligne 1 : des femmes travaillent pour la guerre.',
            'Nomme la guerre qui mobilise civils et militaires.',
          ],
        },
        {
          ...P.propagande,
          q: 'Écris le nom du moyen illustré par les affiches de la ligne 2.',
          accepted: ['propagande', 'la propagande', 'une propagande', 'de la propagande'],
          traps: [
            { text: 'censure', why: 'La censure cache des informations ; ces affiches en diffusent.' },
            { text: 'armistice', why: 'L’armistice suspend les combats.' },
          ],
          indice: 'Ces affiches veulent convaincre.',
          etapes: ['Relis la ligne 2 et cherche le but des affiches.', 'Nomme ce moyen de mobiliser les esprits.'],
        },
      ],
    },
    {
      title: 'La lettre d’un soldat',
      lines: [
        'Lettre imaginée d’un soldat, en 1916.',
        'Nous vivons dans de longs fossés creusés dans la terre.',
        'Depuis des mois, aucune des deux armées n’avance.',
      ],
      qs: [
        {
          ...P.tranchee,
          q: 'Écris le nom des fossés décrits à la ligne 2.',
          accepted: ['tranchées', 'tranchée', 'tranchees', 'tranchee', 'les tranchées', 'des tranchées', 'la tranchée'],
          traps: [
            { text: 'barricades', why: 'Une barricade est un obstacle dressé, pas un fossé.' },
            { text: 'bunkers', why: 'Un bunker est un abri construit, pas un long fossé.' },
          ],
          indice: 'C’est le symbole de cette guerre.',
          etapes: ['Relis la ligne 2 : les soldats vivent sous le niveau du sol.', 'Nomme ces fossés.'],
        },
        {
          ...P.mouvementPosition,
          q: 'Complète : la ligne 3 décrit une guerre de… Écris le mot manquant.',
          accepted: ['position', 'positions', 'de position', 'guerre de position', 'une guerre de position'],
          traps: [
            { text: 'mouvement', why: 'Ligne 3 : les armées n’avancent pas, il n’y a plus de mouvement.' },
            { text: 'religion', why: 'Rien dans la lettre ne parle de religion.' },
          ],
          indice: 'Chaque armée reste à sa place.',
          etapes: [
            'Relis la ligne 3 : le front ne bouge plus.',
            'Compare avec la guerre de mouvement, qui l’a précédée.',
          ],
        },
      ],
    },
    {
      title: 'Paris, printemps 1918',
      lines: [
        'Récit imaginé d’un Parisien.',
        'Des canons à longue portée bombardent la capitale, loin des combats.',
        'Des habitants sans uniforme sont tués.',
      ],
      qs: [
        {
          ...P.paris1918,
          q: 'Écris le nom qui désigne les habitants non militaires, comme à la ligne 3.',
          accepted: ['civils', 'civil', 'les civils', 'des civils'],
          traps: [
            { text: 'soldats', why: 'Un soldat porte un uniforme.' },
            { text: 'militaires', why: 'La ligne 3 parle de personnes qui ne sont pas militaires.' },
          ],
          indice: 'C’est le contraire de « militaires ».',
          etapes: [
            'Relis la ligne 3 : ces victimes ne combattent pas.',
            'Nomme les personnes qui ne sont pas dans l’armée.',
          ],
        },
        {
          ...P.frontInterieur,
          q: 'Écris l’expression en « front… » qui désigne l’arrière, où se trouve Paris dans ce récit.',
          accepted: ['front intérieur', 'front interieur', 'intérieur', 'le front intérieur', 'le front interieur'],
          traps: [
            { text: 'front de l’Est', why: 'C’est une zone de combats entre armées.' },
            { text: 'front populaire', why: 'Le Front populaire est une alliance de 1936.' },
          ],
          indice: 'L’adjectif désigne le dedans du pays.',
          etapes: ['Repère que Paris est loin des combats.', 'Complète l’expression utilisée pour l’arrière.'],
        },
      ],
    },
  ],
};

const FRISE_ARMENIENS: readonly Repere[] = [
  { ...P.massacres1894, label: 'De grands massacres d’Arméniens', date: '1894-1896' },
  { ...P.rafle, label: 'L’arrestation d’intellectuels arméniens à Constantinople', date: '1915' },
  { ...P.proces1919, label: 'Le procès des unionistes à Constantinople', date: '1919' },
  { ...P.loiDate, label: 'La loi française reconnaissant le génocide', date: '2001' },
  { ...P.commemoration, label: 'Le décret créant la journée du 24 avril', date: '2019' },
];

const armeniens: NotionTotale = {
  id: 'h3-genocide-armeniens',
  title: 'Le génocide des Arméniens',
  memo: [
    'En 1915, pendant la Grande Guerre, les Arméniens de l’**Empire ottoman** sont victimes d’un **génocide**.',
    'Des intellectuels sont arrêtés le 24 avril, puis viennent la **déportation** et les mises à mort : plus d’un million de morts.',
    'La France reconnaît ce génocide par une loi de 2001 ; au brevet, donne le lieu, la date et le contexte.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Depuis un décret de 2019, la France commémore ce génocide chaque année, le 24 avril.',
    source: P.commemoration.source,
    citation: P.commemoration.quote,
  },
  frise: FRISE_ARMENIENS,
  faits: [
    {
      ...P.ottoman,
      q: 'Quelle population est victime d’un génocide dans l’Empire ottoman à partir de 1915 ?',
      a: 'les Arméniens',
      wrong: [
        { label: 'les Britanniques', why: 'Les Britanniques ne sont pas la population visée.' },
        { label: 'les Italiens', why: 'Le génocide de 1915 vise un peuple de l’Empire ottoman.' },
        { label: 'les Belges', why: 'Des civils belges sont frappés en 1914, mais pas dans cet empire.' },
      ],
      gap: ['En 1915 commence le génocide des ', '.', ['Arméniens', 'Armeniens']],
      indice: 'Ce peuple vit dans l’Empire ottoman.',
      etapes: [
        'Repère le lieu et la date : l’Empire ottoman, en 1915.',
        'Retrouve le peuple que la France commémore chaque 24 avril.',
      ],
    },
    {
      ...P.ottoman,
      q: 'Dans quel État le génocide des Arméniens est-il commis ?',
      a: 'l’Empire ottoman',
      wrong: [
        { label: 'le Royaume-Uni', why: 'Le Royaume-Uni combat contre l’État où se produit le génocide.' },
        { label: 'la République française', why: 'La France n’est pas le lieu de ce génocide.' },
        { label: 'l’Italie', why: 'Les victimes ne vivaient pas en Italie.' },
      ],
      gap: ['Le génocide est commis dans l’Empire ', '.', ['ottoman', 'turc']],
      indice: 'Ses autorités agissent à Constantinople.',
      etapes: [
        'Pense à la ville de Constantinople, au cœur de cet État.',
        'Cherche l’empire allié de l’Allemagne autour de cette ville.',
      ],
    },
    {
      ...P.alliance,
      q: 'Aux côtés de quels États l’Empire ottoman se range-t-il en 1914 ?',
      a: 'l’Allemagne et l’Autriche-Hongrie',
      wrong: [
        { label: 'la France et le Royaume-Uni', why: 'La France et le Royaume-Uni sont ses adversaires.' },
        { label: 'aucun, car il reste neutre', why: 'L’Empire ottoman entre dans la guerre en 1914.' },
        { label: 'les États-Unis seuls', why: 'Les États-Unis n’entrent en guerre qu’en 1917.' },
      ],
      gap: [
        'En novembre 1914, l’Empire ottoman se range aux côtés de l’Allemagne et de l’',
        '.',
        ['Autriche-Hongrie', 'Autriche Hongrie'],
      ],
      indice: 'Ces alliés sont les adversaires de la France.',
      etapes: [
        'Sépare les deux camps : la France est dans l’autre.',
        'Cherche les deux empires d’Europe centrale alliés.',
      ],
    },
    {
      ...P.jeunesTurcs,
      q: 'Quel parti exerce une dictature sur l’Empire ottoman à la veille de la guerre ?',
      a: 'le parti Union et Progrès',
      wrong: [
        { label: 'le parti nazi', why: 'Le régime nazi s’impose en Allemagne en 1933.' },
        { label: 'le parti radical', why: 'Le parti radical est un parti français.' },
        { label: 'le parti communiste soviétique', why: 'Il dirige l’URSS, pas l’Empire ottoman.' },
      ],
      gap: [
        'Dans l’Empire ottoman, les principaux ministres appartiennent au parti Union et ',
        '.',
        ['Progrès', 'Progres'],
      ],
      indice: 'Les ministres de ce parti sont appelés Jeunes-Turcs.',
      etapes: ['Pense au parti des Jeunes-Turcs.', 'Élimine les partis allemand, français et soviétique.'],
    },
    {
      ...P.rafle,
      q: 'Que se passe-t-il à Constantinople le 24 avril 1915 ?',
      a: 'l’arrestation de près de 600 intellectuels arméniens',
      wrong: [
        { label: 'la signature de l’armistice', why: 'L’armistice de Rethondes date de novembre 1918.' },
        { label: 'la reconnaissance du génocide par la France', why: 'La loi française date de 2001.' },
        { label: 'le procès des responsables', why: 'Le procès des unionistes se tient en 1919.' },
      ],
      gap: [
        'Le 24 avril 1915, près de 600 intellectuels ',
        ' sont arrêtés à Constantinople.',
        ['arméniens', 'armeniens'],
      ],
      indice: 'Cette date marque le début du génocide.',
      etapes: [
        'Repère l’année : le début du génocide.',
        'Distingue ce premier acte des événements venus bien plus tard.',
      ],
    },
    {
      ...P.bilanGenocide,
      q: 'Quel est l’ordre de grandeur du nombre de morts du génocide des Arméniens ?',
      a: 'plus d’un million',
      wrong: [
        { label: 'quelques centaines', why: 'Près de 600, c’est le nombre d’intellectuels arrêtés le 24 avril.' },
        { label: 'plus de 100 millions', why: 'Ce chiffre dépasse de très loin la population concernée.' },
        { label: 'environ 30 000', why: 'Le bilan est bien plus lourd.' },
      ],
      gap: ['Le génocide provoque la mort de plus d’un ', ' de personnes.', ['million']],
      indice: 'Le bilan est immense, bien au-delà des milliers.',
      etapes: [
        'Compare : les 600 arrêtés ne sont que le début.',
        'Pense à la destruction d’une grande partie d’un peuple.',
      ],
    },
    {
      ...P.deserts,
      q: 'Vers quels lieux les convois d’Arméniens déportés sont-ils envoyés, souvent pour y mourir ?',
      a: 'les déserts de Mésopotamie et de Syrie',
      wrong: [
        { label: 'les ports de la mer du Nord', why: 'Ces lieux sont hors de l’Empire ottoman.' },
        { label: 'les Alpes', why: 'Les Alpes ne font pas partie de l’Empire ottoman.' },
        { label: 'les plaines de Russie', why: 'La Russie n’est pas la destination des convois.' },
      ],
      gap: ['Les déserts de Mésopotamie et de ', ' sont le tombeau de nombreux déportés.', ['Syrie']],
      indice: 'Ce sont des régions très sèches de l’empire.',
      etapes: [
        'Imagine une marche forcée vers des régions sans eau.',
        'Cherche des régions situées à l’intérieur de l’Empire ottoman.',
      ],
    },
    {
      ...P.convois,
      q: 'Comment appelle-t-on le départ forcé des familles arméniennes, organisé en convois ?',
      a: 'la déportation',
      wrong: [
        { label: 'la démobilisation', why: 'La démobilisation renvoie des soldats chez eux, après une guerre.' },
        { label: 'la mobilisation', why: 'La mobilisation appelle à participer à la guerre.' },
        { label: 'l’émigration choisie', why: 'Les familles ne choisissent pas de partir.' },
      ],
      gap: [
        'Le départ forcé des familles arméniennes, organisé en convois, s’appelle la ',
        '.',
        ['déportation', 'deportation'],
      ],
      indice: 'Le mot désigne un transfert imposé par la force.',
      etapes: ['Observe que les familles n’ont aucun choix.', 'Cherche le mot pour un transfert forcé de population.'],
    },
    {
      ...P.secret,
      q: 'D’après un rapport de l’Assemblée nationale, que cache la déportation des Arméniens ?',
      a: 'des ordres de mise à mort donnés en secret',
      wrong: [
        { label: 'un retour volontaire des familles', why: 'Il s’agit d’une déportation forcée.' },
        { label: 'des élections libres', why: 'Le parti au pouvoir exerce une dictature.' },
        { label: 'un simple recensement', why: 'La déportation s’accompagne de morts en masse.' },
      ],
      gap: ['Les ordres de mise à mort sont donnés dans le ', ', la déportation servant de couverture.', ['secret']],
      indice: 'Les responsables ne veulent pas que cela se voie.',
      etapes: [
        'Pense à la différence entre le départ annoncé et le but réel.',
        'Demande-toi ce que les responsables veulent cacher.',
      ],
    },
    {
      ...P.loiDate,
      q: 'En quelle année une loi française reconnaît-elle publiquement le génocide arménien ?',
      a: '2001',
      wrong: [
        { label: '1915', why: '1915 est l’année du début du génocide.' },
        { label: '1919', why: '1919 est l’année du procès des unionistes.' },
        { label: '2019', why: '2019 est l’année du décret sur la journée du 24 avril.' },
      ],
      gap: ['La France reconnaît le génocide arménien par une loi de ', '.', ['2001']],
      indice: 'La loi date du tout début du XXIe siècle.',
      etapes: [
        'Élimine les dates de l’époque des faits.',
        'Distingue la loi de reconnaissance du décret, venu plus tard.',
      ],
    },
  ],
  paires3: [
    ['24 avril 1915', 'arrestations à Constantinople'],
    ['Empire ottoman', 'lieu du génocide'],
    ['2001', 'loi française'],
  ],
  paires5: [
    ['1894-1896', 'grands massacres'],
    ['1915', 'début du génocide'],
    ['1919', 'procès des unionistes'],
    ['2001', 'reconnaissance par la loi'],
    ['2019', 'décret de commémoration'],
  ],
  ordre: {
    reperes: FRISE_ARMENIENS.map((r) => r.label),
    reponse: '1894-1896, 1915, 1919, 2001, puis 2019',
    indice: 'Commence par ce qui précède la Grande Guerre.',
    etapes: [
      'Place les massacres, les arrestations puis le procès.',
      'Mets la loi française avant le décret de commémoration.',
    ],
  },
  libres: [
    {
      ...P.definition,
      q: 'Quel mot désigne l’extermination systématique d’un groupe humain ?',
      accepted: ['génocide', 'genocide', 'un génocide', 'le génocide'],
      traps: [
        { text: 'déportation', why: 'La déportation est le transfert forcé, pas l’extermination elle-même.' },
        { text: 'mutinerie', why: 'Une mutinerie est une révolte de soldats.' },
      ],
      indice: 'La loi de 2001 emploie ce mot.',
      etapes: ['Pense à un crime qui vise à détruire un peuple.', 'Écris le nom précis de ce crime.'],
    },
    {
      ...P.ottoman,
      q: 'Dans quel empire les Arméniens sont-ils victimes d’un génocide ?',
      accepted: [
        'ottoman',
        'Empire ottoman',
        'l’Empire ottoman',
        'dans l’Empire ottoman',
        'l’empire des Ottomans',
        'turc',
        'Empire turc',
        'l’Empire turc',
      ],
      traps: [
        { text: 'russe', why: 'La Russie est voisine ; le génocide a lieu ailleurs.' },
        { text: 'austro-hongrois', why: 'L’Autriche-Hongrie est alliée de cet empire.' },
      ],
      indice: 'Ses autorités agissent à Constantinople.',
      etapes: ['Pense à l’empire dirigé par les Jeunes-Turcs.', 'Écris son nom.'],
    },
    {
      ...P.armeniensProgramme,
      q: 'En quelle année commence le génocide des Arméniens ?',
      accepted: ['1915', 'en 1915', 'l’an 1915', 'l’année 1915'],
      traps: [
        { text: '1914', why: 'En 1914, l’empire entre en guerre ; le génocide commence ensuite.' },
        { text: '2001', why: '2001 est l’année de la loi française.' },
      ],
      indice: 'C’est la deuxième année de la Grande Guerre.',
      etapes: ['Pense à l’année des arrestations du 24 avril.', 'Écris cette année.'],
    },
    {
      ...P.commemoration,
      q: 'Quel jour la France commémore-t-elle le génocide arménien ? Écris le jour et le mois.',
      accepted: ['24 avril', 'le 24 avril', '24/04', '24/4', '24 avr.', '24 avr'],
      traps: [
        { text: '29 janvier', why: 'Le 29 janvier 2001 est la date de la loi de reconnaissance.' },
        { text: '11 novembre', why: 'Le 11 novembre commémore l’armistice de 1918.' },
      ],
      indice: 'C’est le jour des arrestations à Constantinople.',
      etapes: ['Rappelle-toi la date qui marque le début du génocide.', 'Écris le jour puis le mois.'],
    },
    {
      ...P.convois,
      q: 'Comment appelle-t-on le transfert forcé des Arméniens hors de chez eux ?',
      accepted: ['déportation', 'deportation', 'la déportation', 'une déportation'],
      traps: [
        { text: 'émigration', why: 'L’émigration est un départ choisi ; ici le départ est forcé.' },
        { text: 'mobilisation', why: 'La mobilisation est l’appel à participer à la guerre.' },
      ],
      indice: 'Les familles partent en convois, sans choix.',
      etapes: ['Imagine des familles chassées sur les routes.', 'Nomme ce transfert imposé.'],
    },
  ],
  docs: [
    {
      title: 'Le récit d’une classe',
      lines: [
        'Récit écrit par des élèves : au printemps 1915, un empire est en guerre.',
        'Des notables arméniens sont arrêtés.',
        'Puis des familles sont forcées de partir à pied vers des déserts ; beaucoup meurent.',
        'Des ordres de tuer les Arméniens sont donnés en secret.',
      ],
      qs: [
        {
          ...P.armeniensProgramme,
          q: 'Écris le nom du crime décrit par ce texte.',
          accepted: [
            'génocide',
            'genocide',
            'un génocide',
            'le génocide',
            'génocide des Arméniens',
            'un génocide des Arméniens',
            'le génocide des Arméniens',
          ],
          traps: [
            { text: 'bataille', why: 'Les victimes sont des familles, pas une armée au combat.' },
            { text: 'mutinerie', why: 'Une mutinerie est une révolte de soldats.' },
          ],
          indice: 'Le texte montre la volonté de détruire un peuple.',
          etapes: ['Relis la ligne 4 : les ordres visent tout un peuple.', 'Nomme l’extermination d’un groupe humain.'],
        },
        {
          ...P.convois,
          q: 'Écris le nom donné au départ forcé décrit à la ligne 3.',
          accepted: ['déportation', 'deportation', 'la déportation', 'une déportation'],
          traps: [
            { text: 'émigration', why: 'L’émigration est choisie.' },
            { text: 'exode volontaire', why: 'Les familles sont forcées de partir.' },
          ],
          indice: 'Le mot commence par la lettre D.',
          etapes: ['Relis la ligne 3 : les familles sont forcées.', 'Nomme ce transfert imposé.'],
        },
      ],
    },
    {
      title: 'Se souvenir',
      lines: [
        'Texte imaginé : chaque printemps, en France, une cérémonie rappelle des victimes de 1915.',
        'Elles vivaient dans un empire allié de l’Allemagne.',
      ],
      qs: [
        {
          ...P.ottoman,
          q: 'Écris le nom de l’empire dont parle la ligne 2.',
          accepted: ['ottoman', 'Empire ottoman', 'l’Empire ottoman', 'Empire turc', 'l’Empire turc', 'turc'],
          traps: [
            {
              text: 'austro-hongrois',
              why: 'L’Autriche-Hongrie est une autre alliée : les victimes de 1915 vivaient ailleurs.',
            },
            { text: 'russe', why: 'La Russie n’est pas alliée de l’Allemagne.' },
          ],
          indice: 'Ses autorités agissent à Constantinople.',
          etapes: ['Relis les deux lignes : des victimes de 1915.', 'Nomme l’empire où elles vivaient.'],
        },
        {
          ...P.commemoration,
          q: 'Écris le jour et le mois de la cérémonie évoquée à la ligne 1.',
          accepted: ['24 avril', 'le 24 avril', '24/04', '24/4', '24 avr.', '24 avr'],
          traps: [
            { text: '11 novembre', why: 'Cette date rappelle l’armistice de 1918.' },
            { text: '29 janvier', why: 'C’est la date de la loi de 2001, pas celle de la cérémonie.' },
          ],
          indice: 'Cette date renvoie à des arrestations à Constantinople.',
          etapes: ['Repère le printemps et l’année 1915.', 'Écris la date de la journée de commémoration.'],
        },
      ],
    },
    {
      title: 'La fiche d’un exposé',
      lines: [
        'Fiche imaginée d’un élève.',
        'En 2001, le Parlement français vote un texte sur des faits de 1915.',
        'Ces faits se passent sous le gouvernement des Jeunes-Turcs.',
      ],
      qs: [
        {
          ...P.ottoman,
          q: 'Écris le nom du peuple victime des faits dont parle la fiche.',
          accepted: ['Arméniens', 'Armeniens', 'les Arméniens', 'des Arméniens', 'le peuple arménien', 'arménien'],
          traps: [
            { text: 'Turcs', why: 'Les Jeunes-Turcs gouvernent : ils ne sont pas la population visée.' },
            { text: 'Belges', why: 'La fiche parle de l’Empire ottoman.' },
          ],
          indice: 'La loi de 2001 porte le nom de ce peuple.',
          etapes: ['Relis la ligne 3 pour trouver le pays concerné.', 'Nomme le peuple visé en 1915.'],
        },
        {
          ...P.jeunesTurcs,
          q: 'Écris le nom du parti des Jeunes-Turcs, qui exerce alors une dictature.',
          accepted: [
            'Union et Progrès',
            'Union et Progres',
            'le parti Union et Progrès',
            'parti Union et Progrès',
            'le parti Union et Progres',
            'Comité Union et Progrès',
          ],
          traps: [
            { text: 'parti radical', why: 'C’est un parti français.' },
            { text: 'parti nazi', why: 'C’est un parti allemand, au pouvoir en 1933.' },
          ],
          indice: 'Son nom associe deux mots : le rassemblement et l’avancée.',
          etapes: ['Relis la ligne 3 et pense aux ministres de ce gouvernement.', 'Écris le nom de leur parti.'],
        },
      ],
    },
  ],
};

const FRISE_DEMOCRATIES: readonly Repere[] = [
  { ...P.diffusion, label: 'Le début de la crise économique mondiale', date: '1929' },
  { ...P.fevrier1934, label: 'L’émeute du 6 février à Paris', date: '1934' },
  { ...P.victoire, label: 'La victoire du Front populaire', date: '1936' },
  { ...P.munich, label: 'Les accords de Munich', date: '1938' },
];

const democraties: NotionTotale = {
  id: 'h3-democraties-fragilisees',
  title: 'Les démocraties fragilisées dans l’entre-deux-guerres',
  memo: [
    'La **crise** de 1929, partie des États-Unis, provoque un **chômage de masse** et fragilise les **démocraties**.',
    'En France, des **ligues** contestent le Parlement ; le **Front populaire** gagne en 1936 avec Léon Blum.',
    'Au brevet, explique en trois temps : crise, contestation, réponse.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Sous le Front populaire, une loi sur les congés payés a accordé quinze jours de vacances aux salariés.',
    source: P.conges.source,
    citation: P.conges.quote,
  },
  frise: FRISE_DEMOCRATIES,
  faits: [
    {
      ...P.epicentre,
      q: 'Dans quel pays la crise de 1929 commence-t-elle ?',
      a: 'aux États-Unis',
      wrong: [
        { label: 'en URSS', why: 'La crise est partie de la société américaine.' },
        { label: 'en Italie', why: 'L’épicentre de la crise est américain.' },
        { label: 'en France', why: 'En France, les difficultés deviennent très fortes à partir de 1931.' },
      ],
      gap: [
        'La société ',
        ' est l’épicentre de la crise de 1929.',
        ['américaine', 'americaine', 'des États-Unis', 'des Etats-Unis'],
      ],
      indice: 'Ce pays est de l’autre côté de l’Atlantique.',
      etapes: [
        'Distingue le point de départ des pays touchés ensuite.',
        'Cherche la grande puissance située en Amérique.',
      ],
    },
    {
      ...P.chomage,
      q: 'Quelle conséquence sociale très visible la crise entraîne-t-elle ?',
      a: 'un chômage de masse',
      wrong: [
        { label: 'une hausse générale des salaires', why: 'La crise appauvrit de nombreux salariés.' },
        { label: 'un manque de main-d’œuvre', why: 'C’est l’inverse : beaucoup de travailleurs sont sans emploi.' },
        {
          label: 'la fin de toutes les usines',
          why: 'La production baisse, mais les usines ne disparaissent pas toutes.',
        },
      ],
      gap: ['La crise provoque l’émergence d’un ', ' de masse.', ['chômage', 'chomage']],
      indice: 'Pense à des gens qui cherchent du travail.',
      etapes: [
        'Imagine une usine qui produit moins et renvoie des ouvriers.',
        'Nomme la situation de ces personnes sans emploi.',
      ],
    },
    {
      ...P.antiparlementarisme,
      q: 'Quelle vague politique s’étend en France au début des années 1930 ?',
      a: 'l’antiparlementarisme',
      wrong: [
        { label: 'le suffrage censitaire', why: 'Le suffrage censitaire appartient au XIXe siècle.' },
        { label: 'la collectivisation', why: 'La collectivisation concerne l’URSS.' },
        { label: 'la démobilisation', why: 'La démobilisation des soldats suit la Grande Guerre.' },
      ],
      gap: ['Le Parlement est contesté : une vague d’', ' s’étend.', ['antiparlementarisme']],
      indice: 'Le mot signifie « contre le Parlement ».',
      etapes: [
        'Cherche qui est critiqué : les députés.',
        'Construis le mot avec « anti » et le nom de leur assemblée.',
      ],
    },
    {
      ...P.fevrier1934,
      q: 'Que se passe-t-il à Paris le 6 février 1934 ?',
      a: 'une manifestation tourne à l’émeute',
      wrong: [
        { label: 'les accords Matignon sont signés', why: 'Les accords Matignon datent de juin 1936.' },
        { label: 'la guerre est déclarée', why: 'La France entre en guerre en 1939.' },
        { label: 'le Front populaire gagne les élections', why: 'Sa victoire date de 1936.' },
      ],
      gap: ['Le 6 février 1934, une manifestation tourne à l’', '.', ['émeute', 'emeute']],
      indice: 'La violence éclate dans la rue.',
      etapes: ['Repère l’année : une période de crise politique.', 'Élimine les événements de 1936 et de la guerre.'],
    },
    {
      ...P.alliance1936,
      q: 'Quelle alliance électorale remporte les élections de 1936 ?',
      a: 'le Front populaire',
      wrong: [
        { label: 'l’Union sacrée', why: 'L’Union sacrée date de la Grande Guerre.' },
        { label: 'le parti Union et Progrès', why: 'C’est un parti de l’Empire ottoman.' },
        {
          label: 'les ligues antiparlementaires',
          why: 'Les ligues contestent le Parlement : elles ne forment pas cette alliance.',
        },
      ],
      gap: ['En mai 1936, le Front ', ' remporte les élections.', ['populaire', 'Populaire']],
      indice: 'Cette alliance réunit des partis de gauche.',
      etapes: ['Pense aux communistes, aux socialistes et aux radicaux réunis.', 'Cherche le nom de leur alliance.'],
    },
    {
      ...P.blum,
      q: 'Qui dirige le gouvernement du Front populaire en 1936 ?',
      a: 'Léon Blum',
      wrong: [
        { label: 'Napoléon III', why: 'Napoléon III dirige le Second Empire, au XIXe siècle.' },
        { label: 'Jules Ferry', why: 'Jules Ferry agit au XIXe siècle.' },
        { label: 'Raymond Poincaré', why: 'Poincaré est le président qui parle d’Union sacrée en 1914.' },
      ],
      gap: ['En 1936, le gouvernement du Front populaire est présidé par Léon ', '.', ['Blum']],
      indice: 'Son prénom est Léon.',
      etapes: ['Élimine les dirigeants du XIXe siècle et de 1914.', 'Cherche le chef du gouvernement de 1936.'],
    },
    {
      ...P.matignon,
      q: 'Quels accords le patronat et le syndicat CGT signent-ils dans la nuit du 7 au 8 juin 1936 ?',
      a: 'les accords Matignon',
      wrong: [
        { label: 'les accords de Munich', why: 'Les accords de Munich datent de 1938.' },
        { label: 'les lois de Nuremberg', why: 'Ce sont des lois nazies de 1935.' },
        { label: 'les accords de Locarno', why: 'Les accords de Locarno datent des années 1920.' },
      ],
      gap: ['En juin 1936, patronat et CGT signent les accords ', '.', ['Matignon', 'de Matignon']],
      indice: 'Leur nom commence par la lettre M.',
      etapes: ['Pense à la négociation entre patrons et syndicat.', 'Cherche le nom des accords de juin 1936.'],
    },
    {
      ...P.conges,
      q: 'Combien de jours de vacances la loi sur les congés payés accorde-t-elle en 1936 ?',
      a: 'quinze jours',
      wrong: [
        { label: 'aucun jour', why: 'La loi crée justement des vacances payées.' },
        { label: 'quarante jours', why: '40 est le nombre d’heures de travail par semaine.' },
        { label: 'cinq semaines', why: 'La loi de 1936 accorde moins.' },
      ],
      gap: ['La loi de 1936 accorde ', ' jours de congés payés.', ['quinze', '15']],
      indice: 'C’est moins d’un mois.',
      etapes: ['Distingue les jours de vacances des heures de travail.', 'Cherche une durée plus courte qu’un mois.'],
    },
    {
      ...P.quarante,
      q: 'Quelle durée du travail par semaine la loi de 1936 fixe-t-elle ?',
      a: '40 heures',
      wrong: [
        { label: '15 heures', why: 'Le nombre 15 concerne les jours de congés payés.' },
        { label: '60 heures', why: 'La loi réduit au contraire la semaine de travail.' },
        { label: '35 heures', why: 'La loi de 1936 ne descend pas aussi bas.' },
      ],
      gap: ['La loi fixe à ', ' heures la durée du travail par semaine.', ['40', 'quarante']],
      indice: 'La loi réduit le temps de travail.',
      etapes: ['Distingue les heures de travail des jours de congés.', 'Cherche la durée fixée pour une semaine.'],
    },
    {
      ...P.antifascisme,
      q: 'Qu’est-ce qui unit les partis du Front populaire, comme un « ciment » ?',
      a: 'l’antifascisme',
      wrong: [
        { label: 'le retour de la monarchie', why: 'Le Front populaire est une alliance républicaine.' },
        { label: 'l’antiparlementarisme', why: 'Au contraire, il veut défendre la République.' },
        { label: 'la collectivisation des terres', why: 'La collectivisation est une politique soviétique.' },
      ],
      gap: ['Le « ciment » des partis du Front populaire est l’', '.', ['antifascisme']],
      indice: 'Ils s’unissent contre une doctrine venue d’Italie.',
      etapes: [
        'Pense à ce que ces partis refusent ensemble.',
        'Construis le mot avec « anti » et la doctrine de Mussolini.',
      ],
    },
    {
      ...P.centre,
      q: 'Quel pays d’Europe centrale et orientale ne bascule pas vers un régime autoritaire dans les années 1930 ?',
      a: 'la Tchécoslovaquie',
      wrong: [
        { label: 'la Pologne', why: 'Comme ses voisins, elle bascule vers un régime autoritaire.' },
        { label: 'la Hongrie', why: 'Elle bascule vers un régime autoritaire.' },
        { label: 'la Roumanie', why: 'Elle bascule aussi vers un régime autoritaire.' },
      ],
      gap: [
        'Les pays d’Europe centrale et orientale deviennent autoritaires, sauf la ',
        '.',
        ['Tchécoslovaquie', 'Tchecoslovaquie'],
      ],
      indice: 'Son nom commence par la lettre T.',
      etapes: [
        'Cherche l’exception parmi les pays de la région.',
        'Retrouve le seul pays de la région qui fait exception.',
      ],
    },
  ],
  paires3: [
    ['1929', 'début de la crise'],
    ['Congés payés', 'quinze jours de vacances'],
    ['Léon Blum', 'chef du gouvernement en 1936'],
  ],
  paires5: [
    ['Ligues', 'groupes contre le Parlement'],
    ['6 février 1934', 'émeute à Paris'],
    ['Front populaire', 'alliance victorieuse en 1936'],
    ['Accords Matignon', 'hausse des salaires'],
    ['Accords de Munich', 'annexion des Sudètes'],
  ],
  ordre: {
    reperes: FRISE_DEMOCRATIES.map((r) => r.label),
    reponse: '1929, 1934, 1936, puis 1938',
    indice: 'Commence par la crise économique.',
    etapes: ['Place la crise, puis l’émeute à Paris.', 'Mets la victoire de 1936 avant les accords avec Hitler.'],
  },
  libres: [
    {
      ...P.alliance1936,
      q: 'Quelle alliance de gauche gagne les élections de 1936 ?',
      accepted: ['Front populaire', 'le Front populaire'],
      traps: [
        { text: 'front intérieur', why: 'Le front intérieur désigne l’arrière pendant la guerre.' },
        { text: 'Union sacrée', why: 'L’Union sacrée date de 1914.' },
      ],
      indice: 'Son nom compte deux mots et parle du peuple.',
      etapes: ['Pense au gouvernement de Léon Blum.', 'Écris le nom de son alliance.'],
    },
    {
      ...P.blum,
      q: 'Quel homme politique dirige le gouvernement du Front populaire ?',
      accepted: ['Léon Blum', 'Leon Blum', 'Blum'],
      traps: [
        { text: 'Poincaré', why: 'Poincaré préside la République en 1914.' },
        { text: 'Daladier', why: 'Daladier signe les accords de Munich en 1938 ; en 1936, ce n’est pas lui le chef.' },
      ],
      indice: 'Son gouvernement fait voter les congés payés.',
      etapes: ['Pense à celui qui préside le gouvernement en 1936.', 'Écris son nom.'],
    },
    {
      ...P.chomage,
      q: 'Comment appelle-t-on la situation où de très nombreuses personnes n’ont pas d’emploi ?',
      accepted: [
        'chômage de masse',
        'chomage de masse',
        'un chômage de masse',
        'le chômage de masse',
        'chômage',
        'chomage',
        'le chômage',
        'un chômage',
      ],
      traps: [
        { text: 'grève', why: 'La grève est un arrêt volontaire du travail.' },
        { text: 'crise', why: 'La crise est la cause ; on demande le manque d’emplois.' },
      ],
      indice: 'La crise de 1929 le provoque.',
      etapes: ['Pense à des ouvriers renvoyés qui cherchent du travail.', 'Nomme cette situation.'],
    },
    {
      ...P.matignon,
      q: 'Écris le nom des accords signés en juin 1936 entre le patronat et le syndicat CGT.',
      accepted: [
        'Matignon',
        'accords Matignon',
        'les accords Matignon',
        'accords de Matignon',
        'les accords de Matignon',
      ],
      traps: [
        { text: 'Munich', why: 'Les accords de Munich datent de 1938.' },
        { text: 'Versailles', why: 'Le traité de Versailles date de 1919.' },
      ],
      indice: 'Leur nom commence par la lettre M.',
      etapes: ['Rappelle-toi le lieu de la négociation présidée par Blum.', 'Écris le nom des accords.'],
    },
    {
      ...P.victoire,
      q: 'En quelle année le Front populaire arrive-t-il au pouvoir ?',
      accepted: ['1936', 'en 1936', 'l’an 1936', 'l’année 1936'],
      traps: [
        { text: '1934', why: '1934 est l’année de l’émeute du 6 février.' },
        { text: '1929', why: '1929 est le début de la crise économique.' },
      ],
      indice: 'C’est l’année de la loi sur les congés payés.',
      etapes: ['Pense aux accords Matignon et aux congés payés.', 'Écris leur année.'],
    },
    {
      ...P.diffusion,
      q: 'En quelle année la crise économique mondiale débute-t-elle ?',
      accepted: ['1929', 'en 1929', 'l’an 1929', 'l’année 1929'],
      traps: [
        { text: '1936', why: '1936 est l’année du Front populaire.' },
        { text: '1919', why: '1919 est l’année du traité de Versailles.' },
      ],
      indice: 'C’est avant la victoire du Front populaire.',
      etapes: ['Compte dix ans avant 1939.', 'Écris l’année trouvée.'],
    },
  ],
  docs: [
    {
      title: 'Une famille en 1935',
      lines: [
        'Récit imaginé : le père a perdu son emploi depuis plusieurs mois.',
        'La famille juge le gouvernement incapable de sortir le pays de ses difficultés.',
        'Dans la rue, des groupes réclament un autre régime et attaquent les députés.',
      ],
      qs: [
        {
          ...P.ligues,
          q: 'Écris le nom des groupes antiparlementaires décrits à la ligne 3.',
          accepted: [
            'ligues',
            'les ligues',
            'des ligues',
            'ligues antiparlementaires',
            'les ligues antiparlementaires',
            'des ligues antiparlementaires',
          ],
          traps: [
            { text: 'syndicats', why: 'Un syndicat défend des travailleurs, il ne réclame pas ici un autre régime.' },
            { text: 'députés', why: 'Les députés sont au contraire attaqués.' },
          ],
          indice: 'Le mot commence par la lettre L.',
          etapes: ['Relis la ligne 3 : ces groupes sont hostiles au Parlement.', 'Nomme-les.'],
        },
        {
          ...P.chomage,
          q: 'Écris le nom de la situation que vit le père à la ligne 1.',
          accepted: ['chômage', 'chomage', 'le chômage', 'au chômage', 'chômage de masse', 'le chômage de masse'],
          traps: [
            { text: 'grève', why: 'Le père a perdu son emploi : il ne fait pas grève.' },
            { text: 'retraite', why: 'La retraite n’est pas la perte d’un emploi pendant la crise.' },
          ],
          indice: 'La crise rend cette situation très fréquente.',
          etapes: ['Relis la ligne 1 : il n’a plus de travail.', 'Nomme cette situation.'],
        },
      ],
    },
    {
      title: 'Été 1936',
      lines: [
        'Récit imaginé : des grèves occupent de nombreuses usines.',
        'Le patronat et la CGT négocient avec le chef du gouvernement et signent un accord.',
        'Une loi donne aux salariés des vacances payées.',
      ],
      qs: [
        {
          ...P.matignon,
          q: 'Écris le nom des accords évoqués à la ligne 2.',
          accepted: [
            'Matignon',
            'accords Matignon',
            'les accords Matignon',
            'accords de Matignon',
            'les accords de Matignon',
          ],
          traps: [
            { text: 'Munich', why: 'Les accords de Munich, en 1938, concernent les Sudètes.' },
            { text: 'Versailles', why: 'Le traité de Versailles date de 1919.' },
          ],
          indice: 'Leur nom commence par la lettre M.',
          etapes: ['Relis la ligne 2 : patrons et syndicat s’entendent.', 'Nomme l’accord de juin 1936.'],
        },
        {
          ...P.alliance1936,
          q: 'Écris le nom de l’alliance au pouvoir au moment de ce récit.',
          accepted: ['Front populaire', 'le Front populaire'],
          traps: [
            { text: 'Union sacrée', why: 'Elle date de 1914.' },
            { text: 'Union et Progrès', why: 'C’est un parti de l’Empire ottoman.' },
          ],
          indice: 'Son nom compte deux mots.',
          etapes: ['Repère l’année dans le titre : 1936.', 'Nomme l’alliance qui gagne cette année-là.'],
        },
      ],
    },
    {
      title: 'Un cahier de 1938',
      lines: [
        'Récit imaginé d’un élève.',
        'En septembre 1938, quatre dirigeants signent des accords dans une ville allemande.',
        'Les Sudètes pourront être annexées par l’Allemagne.',
      ],
      qs: [
        {
          ...P.munich,
          q: 'Écris le nom de la ville qui donne son nom à ces accords.',
          accepted: ['Munich', 'accords de Munich', 'les accords de Munich'],
          traps: [
            { text: 'Matignon', why: 'Les accords Matignon datent de 1936.' },
            { text: 'Versailles', why: 'Versailles est une ville française.' },
          ],
          indice: 'Son nom commence par la lettre M.',
          etapes: ['Relis les lignes 2 et 3 : la date et les Sudètes.', 'Nomme la ville des accords.'],
        },
        {
          ...P.munich,
          q: 'Écris le nom du dirigeant français qui signe ces accords.',
          accepted: ['Daladier', 'Édouard Daladier', 'Edouard Daladier'],
          traps: [
            { text: 'Chamberlain', why: 'Chamberlain signe aussi, mais il n’est pas français.' },
            { text: 'Blum', why: 'En 1938, le signataire français n’est pas Blum.' },
          ],
          indice: 'Son nom commence par la lettre D.',
          etapes: ['Pense aux quatre signataires : un seul est français.', 'Écris son nom.'],
        },
      ],
    },
  ],
};

const FRISE_TOTALITAIRES: readonly Repere[] = [
  { ...P.revolution1917, label: 'La révolution russe', date: '1917' },
  { ...P.mussolini, label: 'L’arrivée de Mussolini au pouvoir', date: '1922' },
  { ...P.collectivisation, label: 'La collectivisation lancée par Staline', date: '1929' },
  { ...P.hitler1933, label: 'L’arrivée d’Hitler au pouvoir', date: '1933' },
  { ...P.cristal, label: 'La nuit de Cristal', date: '1938' },
];

const totalitaires: NotionTotale = {
  id: 'h3-regimes-totalitaires',
  title: 'Les régimes totalitaires',
  memo: [
    'Un régime **totalitaire** a un **parti unique**, interdit l’opposition et accapare tous les pouvoirs.',
    'Retiens Mussolini (**fascisme**, 1922), Staline (**collectivisation**, 1929) et Hitler (**nazisme**, 1933).',
    'Au brevet, cite le pays, le chef et une méthode : **propagande**, **censure** ou **terreur**.',
  ],
  sens: {
    type: 'histoire',
    text: 'Le fascisme est la doctrine que Mussolini a érigée en système politique en Italie.',
    source: P.fascisme.source,
    citation: P.fascisme.quote,
  },
  frise: FRISE_TOTALITAIRES,
  faits: [
    {
      ...P.totalitaire,
      q: 'Combien de partis un régime totalitaire autorise-t-il à gouverner ?',
      a: 'un seul : le parti unique',
      wrong: [
        { label: 'tous les partis, librement', why: 'Le régime totalitaire interdit toute opposition.' },
        { label: 'deux partis qui alternent', why: 'L’alternance n’existe pas dans un régime totalitaire.' },
        { label: 'ceux choisis par des élections libres', why: 'Il n’y a pas d’élection libre entre partis.' },
      ],
      gap: ['Un régime totalitaire fonctionne avec un parti ', '.', ['unique']],
      indice: 'Aucune opposition n’est permise.',
      etapes: ['Demande-toi si un adversaire a le droit d’exister.', 'Déduis le nombre de partis autorisés.'],
    },
    {
      ...P.terreur,
      q: 'Par quels moyens les régimes totalitaires s’enracinent-ils ?',
      a: 'la violence et la terreur',
      wrong: [
        { label: 'la liberté de la presse', why: 'La liberté de la presse est le contraire du contrôle totalitaire.' },
        { label: 'des élections libres', why: 'Ces régimes interdisent l’opposition.' },
        { label: 'la séparation des pouvoirs', why: 'Le pouvoir y est au contraire concentré.' },
      ],
      gap: ['Ces régimes s’imposent par la violence et la peur extrême, appelée la ', '.', ['terreur']],
      indice: 'Pense aux arrestations des opposants.',
      etapes: ['Imagine un habitant qui n’ose plus critiquer.', 'Cherche ce qui le fait taire.'],
    },
    {
      ...P.mussolini,
      q: 'En quelle année Mussolini parvient-il au pouvoir en Italie ?',
      a: '1922',
      wrong: [
        { label: '1933', why: '1933 est l’arrivée au pouvoir d’Hitler.' },
        { label: '1917', why: '1917 est l’année de la révolution russe.' },
        { label: '1936', why: '1936 est l’année du Front populaire en France.' },
      ],
      gap: ['En ', ', Mussolini parvient au pouvoir en Italie.', ['1922']],
      indice: 'C’est après la Grande Guerre et avant la crise de 1929.',
      etapes: ['Compare avec Hitler : Mussolini arrive au pouvoir avant lui.', 'Compte quatre ans après 1918.'],
    },
    {
      ...P.fascisme,
      q: 'Quelle doctrine Mussolini érige-t-il en système politique ?',
      a: 'le fascisme',
      wrong: [
        { label: 'le bolchevisme', why: 'Le bolchevisme est la doctrine de la révolution russe.' },
        {
          label: 'le parlementarisme',
          why: 'Cette doctrine concentre le pouvoir : elle ne s’appuie pas sur le Parlement.',
        },
        { label: 'le nazisme', why: 'Le nazisme est le régime d’Hitler.' },
      ],
      gap: ['En Italie, la doctrine de Mussolini est le ', '.', ['fascisme']],
      indice: 'Le Front populaire s’unit contre elle.',
      etapes: ['Associe chaque doctrine à son pays.', 'Cherche celle de l’Italie.'],
    },
    {
      ...P.russie,
      q: 'Dans quel pays la guerre totale installe-t-elle les conditions de la révolution bolchevique ?',
      a: 'la Russie',
      wrong: [
        { label: 'l’Italie', why: 'En Italie s’installe le fascisme.' },
        { label: 'le Royaume-Uni', why: 'Le Royaume-Uni garde son régime parlementaire.' },
        { label: 'la France', why: 'La France reste une République après 1918.' },
      ],
      gap: ['Pendant la Grande Guerre, la révolution bolchevique éclate en ', '.', ['Russie']],
      indice: 'Ce pays devient ensuite l’URSS.',
      etapes: ['Pense au pays dirigé plus tard par Staline.', 'Retrouve le nom de ce pays avant l’URSS.'],
    },
    {
      ...P.staline1928,
      q: 'Quel dirigeant s’impose définitivement en URSS en 1928 ?',
      a: 'Staline',
      wrong: [
        { label: 'Mussolini', why: 'Mussolini dirige l’Italie.' },
        { label: 'Hitler', why: 'Hitler dirige l’Allemagne à partir de 1933.' },
        { label: 'Léon Blum', why: 'Léon Blum est un chef de gouvernement français.' },
      ],
      gap: ['En 1928, le dirigeant qui s’impose définitivement en URSS est ', '.', ['Staline', 'Joseph Staline']],
      indice: 'Il lance ensuite la collectivisation.',
      etapes: [
        'Élimine les dirigeants de l’Italie, de l’Allemagne et de la France.',
        'Cherche le dirigeant soviétique.',
      ],
    },
    {
      ...P.collectivisation,
      q: 'Quelle politique Staline lance-t-il en 1929 dans les campagnes ?',
      a: 'la collectivisation des terres',
      wrong: [
        { label: 'les congés payés', why: 'Les congés payés sont une loi française de 1936.' },
        { label: 'l’Union sacrée', why: 'L’Union sacrée date de 1914 en France.' },
        { label: 'les lois de Nuremberg', why: 'Ce sont des lois nazies de 1935.' },
      ],
      gap: ['En 1929, Staline lance la ', ' des terres.', ['collectivisation']],
      indice: 'Les terres sont mises en commun de force.',
      etapes: ['Imagine des paysans obligés de regrouper leurs terres.', 'Nomme cette mise en commun.'],
    },
    {
      ...P.grandeTerreur,
      q: 'Comment appelle-t-on la vague de répression en URSS en 1937-1938 ?',
      a: 'la Grande Terreur',
      wrong: [
        { label: 'la Grande Dépression', why: 'La Grande Dépression est la crise économique née en 1929.' },
        { label: 'la Grande Guerre', why: 'La Grande Guerre dure de 1914 à 1918.' },
        { label: 'la nuit de Cristal', why: 'La nuit de Cristal est un pogrom nazi.' },
      ],
      gap: ['En 1937-1938, l’URSS connaît la Grande ', '.', ['Terreur']],
      indice: 'Son nom évoque une peur extrême.',
      etapes: ['Repère le pays et les années.', 'Distingue la répression de la crise et de la guerre.'],
    },
    {
      ...P.hitler1933,
      q: 'Quand Adolf Hitler arrive-t-il au pouvoir en Allemagne ?',
      a: 'en janvier 1933',
      wrong: [
        { label: 'en octobre 1922', why: 'Octobre 1922 est l’arrivée de Mussolini.' },
        { label: 'en novembre 1918', why: 'En 1918, la guerre s’achève.' },
        { label: 'en juin 1936', why: 'Juin 1936 est la date des accords Matignon.' },
      ],
      gap: ['Hitler arrive au pouvoir en janvier ', '.', ['1933']],
      indice: 'La crise de 1929 a déjà commencé.',
      etapes: ['Place cette arrivée après la crise de 1929.', 'Élimine les dates de 1918 et 1922.'],
    },
    {
      ...P.fuhrer,
      q: 'Quel titre Hitler adopte-t-il à partir de 1934 ?',
      a: 'Führer',
      wrong: [
        { label: 'Duce', why: 'Duce est le titre pris par Mussolini.' },
        { label: 'Tsar', why: 'Le tsar était le souverain russe.' },
        { label: 'Président du Conseil', why: 'Ce titre désigne le chef du gouvernement français.' },
      ],
      gap: ['À partir de 1934, Hitler adopte le titre de « ', ' ».', ['Führer', 'Fuhrer', 'Fuehrer']],
      indice: 'C’est un mot allemand, différent du titre italien.',
      etapes: ['Sépare le titre italien du titre allemand.', 'Cherche le mot allemand.'],
    },
    {
      ...P.nuremberg,
      q: 'Quelle politique les nazis mènent-ils avec les lois de Nuremberg de 1935 ?',
      a: 'une politique antisémite',
      wrong: [
        { label: 'une politique d’égalité des droits', why: 'Ces lois privent au contraire les Juifs de droits.' },
        { label: 'une politique de liberté religieuse', why: 'Les nazis persécutent les Juifs.' },
        { label: 'une politique de congés payés', why: 'Les congés payés sont une loi française.' },
      ],
      gap: [
        'Les lois de Nuremberg font partie de la politique ',
        ' des nazis.',
        ['antisémite', 'antisemite', 'raciste', 'raciale'],
      ],
      indice: 'Ces lois visent les Juifs.',
      etapes: ['Pense à la population que ces lois persécutent.', 'Cherche l’adjectif qui désigne la haine des Juifs.'],
    },
    {
      ...P.pogrom,
      q: 'Comment appelle-t-on le pogrom nazi de novembre 1938 ?',
      a: 'la nuit de Cristal',
      wrong: [
        { label: 'la Grande Terreur', why: 'La Grande Terreur se déroule en URSS.' },
        { label: 'le 6 février', why: 'Le 6 février 1934 est une émeute à Paris.' },
        { label: 'la marche sur Rome', why: 'Cet épisode concerne l’Italie de Mussolini.' },
      ],
      gap: ['Le pogrom de novembre 1938 est appelé la nuit de ', '.', ['Cristal']],
      indice: 'Son nom évoque du verre.',
      etapes: ['Repère le pays : l’Allemagne nazie.', 'Élimine les événements de Russie, d’Italie et de France.'],
    },
    {
      ...P.ressorts,
      q: 'Quels outils les régimes totalitaires utilisent-ils pour diffuser leurs idées et faire taire les critiques ?',
      a: 'la propagande et la censure',
      wrong: [
        { label: 'la presse libre et le débat', why: 'Un régime totalitaire interdit la contradiction.' },
        { label: 'le droit de grève et les élections libres', why: 'Ces libertés sont celles d’une démocratie.' },
        { label: 'l’alternance entre partis', why: 'Le parti unique exclut l’alternance.' },
      ],
      gap: [
        'Pour diffuser ses idées, le régime utilise la ',
        ' ; pour faire taire les critiques, la censure.',
        ['propagande'],
      ],
      indice: 'Il faut un outil pour parler et un pour interdire.',
      etapes: ['Imagine des affiches partout et des journaux surveillés.', 'Nomme l’outil qui diffuse les idées.'],
    },
  ],
  paires3: [
    ['Mussolini', 'Italie fasciste'],
    ['Staline', 'URSS communiste'],
    ['Hitler', 'Allemagne nazie'],
  ],
  paires5: [
    ['1922', 'Mussolini au pouvoir'],
    ['1929', 'collectivisation en URSS'],
    ['1933', 'Hitler au pouvoir'],
    ['1935', 'lois de Nuremberg'],
    ['1937-1938', 'Grande Terreur'],
  ],
  ordre: {
    reperes: FRISE_TOTALITAIRES.map((r) => r.label),
    reponse: '1917, 1922, 1929, 1933, puis 1938',
    indice: 'Commence par la révolution en Russie.',
    etapes: ['Place la révolution, puis Mussolini et la collectivisation.', 'Mets Hitler au pouvoir avant le pogrom.'],
  },
  libres: [
    {
      ...P.totalitaire,
      q: 'Comment qualifie-t-on un régime à parti unique qui veut contrôler toute la société ?',
      accepted: [
        'totalitaire',
        'un régime totalitaire',
        'régime totalitaire',
        'totalitarisme',
        'un totalitarisme',
        'dictature totalitaire',
        'une dictature totalitaire',
      ],
      traps: [
        { text: 'démocratique', why: 'Une démocratie permet l’opposition et plusieurs partis.' },
        { text: 'parlementaire', why: 'Un régime parlementaire donne un rôle central au Parlement.' },
        {
          text: 'dictature',
          why: 'C’est bien une dictature, mais on attend l’adjectif précis du contrôle de toute la société.',
        },
      ],
      indice: 'L’adjectif vient du mot « total ».',
      etapes: ['Pense à un pouvoir qui veut tout contrôler.', 'Écris l’adjectif précis.'],
    },
    {
      ...P.mussolini,
      q: 'Qui dirige l’Italie fasciste à partir de 1922 ?',
      accepted: ['Mussolini', 'Benito Mussolini'],
      traps: [
        { text: 'Hitler', why: 'Hitler dirige l’Allemagne.' },
        { text: 'Staline', why: 'Staline dirige l’URSS.' },
      ],
      indice: 'On l’appelle aussi le Duce.',
      etapes: ['Associe l’Italie à son chef.', 'Écris son nom.'],
    },
    {
      ...P.staline1937,
      q: 'Qui dirige l’URSS quand éclate la Grande Terreur en 1937 ?',
      accepted: ['Staline', 'Joseph Staline', 'Iossif Staline'],
      traps: [
        { text: 'Mussolini', why: 'Mussolini dirige l’Italie.' },
        { text: 'Lénine', why: 'Lénine précède Staline : en 1937, ce n’est plus lui.' },
      ],
      indice: 'Il a lancé la collectivisation.',
      etapes: ['Pense au dirigeant qui s’impose en 1928.', 'Écris son nom.'],
    },
    {
      ...P.hitler1933,
      q: 'En quelle année Hitler arrive-t-il au pouvoir ?',
      accepted: ['1933', 'en 1933', 'l’an 1933', 'l’année 1933'],
      traps: [
        { text: '1922', why: '1922 est l’arrivée de Mussolini.' },
        { text: '1939', why: '1939 est le début de la Seconde Guerre mondiale.' },
      ],
      indice: 'La crise mondiale a déjà commencé.',
      etapes: ['Compte quatre ans après 1929.', 'Écris l’année trouvée.'],
    },
    {
      ...P.fuhrer,
      q: 'Quel titre allemand Hitler porte-t-il à partir de 1934 ?',
      accepted: ['Führer', 'Fuhrer', 'Fuehrer', 'le Führer', 'le Fuhrer'],
      traps: [
        { text: 'Duce', why: 'Duce désigne Mussolini.' },
        { text: 'Kaiser', why: 'Ce n’est pas le titre pris par Hitler en 1934.' },
      ],
      indice: 'Ce n’est pas le titre du chef italien.',
      etapes: ['Distingue ce titre de celui de Mussolini.', 'Écris le mot allemand.'],
    },
    {
      ...P.collectivisation,
      q: 'Quel nom porte la mise en commun forcée des terres lancée par Staline ?',
      accepted: [
        'collectivisation',
        'la collectivisation',
        'collectivisation des terres',
        'la collectivisation des terres',
        'une collectivisation',
      ],
      traps: [
        {
          text: 'industrialisation',
          why: 'L’industrialisation concerne les usines ; on demande ce qui touche les terres.',
        },
        {
          text: 'planification',
          why: 'La planification fixe des objectifs, elle ne désigne pas la mise en commun des terres.',
        },
      ],
      indice: 'Le mot vient de « collectif ».',
      etapes: ['Pense aux paysans obligés de regrouper leurs terres.', 'Écris le nom de cette politique.'],
    },
  ],
  docs: [
    {
      title: 'Une école dans un État à parti unique',
      lines: [
        'Récit imaginé : chaque matin, les élèves saluent le portrait du chef.',
        'Un seul parti existe ; les journaux répètent ses mots d’ordre.',
        'Les voisins qui critiquent le gouvernement sont arrêtés, et chacun a peur.',
      ],
      qs: [
        {
          ...P.totalitaire,
          q: 'Écris l’adjectif qui qualifie ce type de régime.',
          accepted: ['totalitaire', 'un régime totalitaire', 'régime totalitaire'],
          traps: [
            { text: 'démocratique', why: 'La critique est punie et un seul parti existe.' },
            { text: 'parlementaire', why: 'Aucun Parlement libre n’apparaît.' },
          ],
          indice: 'L’adjectif vient du mot « total ».',
          etapes: [
            'Relis la ligne 2 : un seul parti contrôle les journaux.',
            'Nomme ce type de régime avec un adjectif.',
          ],
        },
        {
          ...P.terreur,
          q: 'Écris le nom de la peur extrême que le régime crée à la ligne 3.',
          accepted: ['terreur', 'la terreur', 'une terreur'],
          traps: [
            { text: 'censure', why: 'La censure contrôle les écrits ; la ligne 3 parle de peur.' },
            { text: 'propagande', why: 'La propagande cherche à convaincre ; ici, on arrête.' },
          ],
          indice: 'C’est plus fort qu’une simple crainte.',
          etapes: ['Relis la ligne 3 : arrestations et peur.', 'Nomme ce moyen de domination.'],
        },
      ],
    },
    {
      title: 'Une frise de classe',
      lines: [
        'Récit imaginé d’une élève : pendant la Grande Guerre, la Russie connaît une révolution.',
        'Plus tard, un dirigeant s’impose et regroupe de force les terres.',
        'En Allemagne, la crise de 1929 aide un parti raciste à prendre le pouvoir.',
      ],
      qs: [
        {
          ...P.collectivisation,
          q: 'Écris le nom du dirigeant désigné à la ligne 2.',
          accepted: ['Staline', 'Joseph Staline', 'Iossif Staline'],
          traps: [
            { text: 'Mussolini', why: 'Mussolini dirige l’Italie, pas la Russie.' },
            { text: 'Hitler', why: 'Hitler dirige l’Allemagne, dont parle la ligne 3.' },
          ],
          indice: 'Il s’impose en URSS en 1928.',
          etapes: ['Relis les lignes 1 et 2 : le pays est la Russie.', 'Nomme le dirigeant.'],
        },
        {
          ...P.depression,
          q: 'Écris le nom de la doctrine du régime évoqué à la ligne 3.',
          accepted: [
            'nazisme',
            'le nazisme',
            'nazi',
            'régime nazi',
            'le régime nazi',
            'nazie',
            'national-socialisme',
            'le national-socialisme',
            'national socialisme',
          ],
          traps: [
            { text: 'fascisme', why: 'Le fascisme désigne la doctrine de Mussolini, en Italie.' },
            { text: 'communisme', why: 'Le communisme est la doctrine du régime soviétique.' },
          ],
          indice: 'Son chef est Hitler.',
          etapes: ['Relis la ligne 3 : le pays et la crise.', 'Nomme la doctrine de ce régime.'],
        },
      ],
    },
    {
      title: 'Le carnet d’un voyageur',
      lines: [
        'Récit imaginé d’un voyageur en Italie, en 1930.',
        'Le chef du pays se fait appeler le Duce.',
        'Sa doctrine est devenue un système politique.',
      ],
      qs: [
        {
          ...P.mussolini,
          q: 'Écris le nom du chef dont parle la ligne 2.',
          accepted: ['Mussolini', 'Benito Mussolini'],
          traps: [
            { text: 'Hitler', why: 'Hitler porte un titre allemand et dirige l’Allemagne.' },
            { text: 'Staline', why: 'Staline dirige l’URSS.' },
          ],
          indice: 'Il est au pouvoir depuis 1922.',
          etapes: ['Repère le pays à la ligne 1.', 'Nomme son chef.'],
        },
        {
          ...P.fascisme,
          q: 'Écris le nom de la doctrine évoquée à la ligne 3.',
          accepted: ['fascisme', 'le fascisme'],
          traps: [
            { text: 'nazisme', why: 'Le nazisme est la doctrine du régime d’Hitler.' },
            { text: 'communisme', why: 'Le communisme est la doctrine du régime soviétique.' },
          ],
          indice: 'Le Front populaire s’unit contre elle.',
          etapes: ['Repère le pays du voyage.', 'Nomme la doctrine de son chef.'],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionTotale[] = [guerre, armeniens, democraties, totalitaires];

export const SKILLS: readonly Skill[] = NOTIONS.map((n) => {
  const skill = notionGuidee(n, SOURCE, CREDIT, { source: PROGRAMME, version: 2 });
  // La frise est citée dans la remise en ordre : ses sources font partie de la notion.
  const sources = [...new Set([...(skill.lesson.sources ?? []), ...n.frise.flatMap((r) => r.source ?? [])])];
  return { ...skill, lesson: { ...skill.lesson, sources } };
});
