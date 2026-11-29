import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';
import { PREUVES as P } from './temps-republique-sources.ts';

/**
 * CM2, thème 1 « Le temps de la République » (lot hi-cm2-01, repassé par rp-hi-cm2-01). Chaque fait cite sa source et la
 * citation exacte (`temps-republique-sources.ts`) ; les textes à lire du niveau 5 sont écrits pour l’exercice.
 */
export const SOURCE = 'cycle3-2020';

const PROGRAMME = 'Programme du cycle 3 (BOEN n° 31 du 30 juillet 2020, version 2023), histoire, classe de CM2';

const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de CM2.';

/** Repère daté de la frise (niveau 3) : la citation porte la date. */
type Repere = Preuve & { readonly label: string; readonly date: string };

export interface NotionCm2 extends NotionGuidee {
  /** Du plus ancien au plus récent. */
  readonly frise: readonly Repere[];
}

/** Écritures acceptées d'un mot, avec ou sans article. */
const avec = (articles: readonly string[], ...mots: string[]) => [
  ...mots,
  ...articles.flatMap((a) => mots.map((m) => a + m)),
];

/** Écritures acceptées d'une année. */
const an = (annee: string) => avec(['en ', 'l’an ', 'l’année '], annee);

const MARSEILLAISE = avec(['la '], 'Marseillaise');
const DEVISE = avec(['la ', 'une ', 'sa '], 'devise');
const CENTENAIRE = avec(['le ', 'un ', 'son '], 'centenaire');
const EGALITE = avec(['l’'], 'Égalité', 'Egalité');
const JUILLET = avec(['le '], '14 juillet', 'quatorze juillet', '14/07');
const AGE_13 = avec(['à ', 'jusqu’à '], '13', '13 ans', 'treize', 'treize ans');
const NORMALE = [
  ...avec(['l’', 'une '], 'école normale', 'ecole normale', 'école normale primaire', 'ecole normale primaire'),
  ...avec(['les ', 'des '], 'écoles normales', 'ecoles normales'),
];
const INSTITUTEUR = ['instituteur', 'institutrice', 'un instituteur', 'une institutrice'];
const LAIQUE = ['laïque', 'laique', 'une école laïque', 'elle est laïque', 'elle est laique'];
const EXPRESSION = avec(['l’', 'la liberté d’', 'liberté d’'], 'expression');
const CONSCIENCE = avec(['la ', 'la liberté de ', 'liberté de '], 'conscience');
const DEVOIR = avec(['un ', 'le '], 'devoir');
const IMPOT = [...avec(['l’', 'un '], 'impôt', 'impot'), ...avec(['les ', 'des '], 'impôts', 'impots')];
const ELIGIBLE = ['éligible', 'eligible', 'éligibles', 'eligibles'];
const AUCLERT = ['Auclert', 'Hubertine Auclert'];
const SENAT = avec(['le '], 'Sénat', 'Senat');

// ——— Notion 1 : 1892, la République fête ses cent ans ———

const FRISE_1892: readonly Repere[] = [
  { ...P.revolution, label: 'La Révolution commence', date: '1789' },
  { ...P.juillet1830, label: 'Le régime du roi Charles X prend fin', date: '1830' },
  { ...P.republique1848, label: 'La République est rétablie', date: '1848' },
  { ...P.septembre1870, label: 'Un gouvernement provisoire est créé', date: '1870' },
  { ...P.cent, label: 'La République fête ses cent ans', date: '1892' },
];

const centenaire: NotionCm2 = {
  id: 'hcm2-1892',
  title: '1892 : la République fête ses cent ans',
  memo: [
    'En 1892, la République née en 1792 fête son **centenaire** : elle montre ses **symboles**.',
    'Retiens l’**hymne** (la Marseillaise), la fête nationale (14 juillet) ; la **devise** « Liberté, Égalité, Fraternité ».',
    'Les **régimes** changent, parfois dans la violence (1830, 1848, 1870) ; une nouvelle **colonisation** commence aussi.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'La Marseillaise et la fête du 14 juillet ont aidé à consolider la République.',
    source: P.hymne.source,
    citation:
      'consolident le régime par quelques mesures spectaculaires : adoption de la Marseillaise comme hymne national, fixation de la fête nationale au 14 juillet',
  },
  frise: FRISE_1892,
  faits: [
    {
      ...P.cent,
      q: 'En quelle année la République fête-t-elle ses cent ans ?',
      a: '1892',
      wrong: [
        { label: '1789', why: '1789 est l’année où commence la Révolution.' },
        { label: '1944', why: '1944 est l’année où les femmes obtiennent le droit de vote.' },
        { label: '1848', why: '1848 est une année agitée, avant la grande fête.' },
      ],
      gap: ['La République fête ses cent ans en ', ' (écris l’année).', ['1892']],
      indice: 'La fête a lieu à la fin du XIXe siècle.',
      etapes: ['Pense à la grande fête de la République.', 'Élimine les années liées à d’autres événements.'],
    },
    {
      ...P.ceremonies,
      q: 'Que mettent en scène les cérémonies républicaines ?',
      a: 'les symboles de la République',
      wrong: [
        { label: 'les pouvoirs du roi', why: 'La fête célèbre la République, pas un roi.' },
        {
          label: 'les nouvelles lois sur l’école',
          why: 'Ces lois comptent, mais les cérémonies montrent les signes du pays.',
        },
        { label: 'les victoires de Napoléon', why: 'La fête met la République à l’honneur, pas un empereur.' },
      ],
      gap: ['Les cérémonies mettent en scène les ', ' de la République (mot en s).', ['symboles']],
      indice: 'Pense aux signes qui représentent un pays.',
      etapes: ['Imagine la fête : drapeaux, chant, mots peints.', 'Cherche le nom commun à ces signes.'],
    },
    {
      ...P.symboles,
      q: 'Lequel est un symbole de la République ?',
      a: 'le drapeau tricolore',
      wrong: [
        { label: 'la couronne', why: 'La couronne est le signe d’un roi.' },
        { label: 'le blason d’un seigneur', why: 'Un blason représente un seigneur ou une famille.' },
        { label: 'le trône', why: 'Le trône est le siège d’un roi.' },
      ],
      gap: ['Le ', ' tricolore est un symbole de la République.', ['drapeau']],
      indice: 'Pense à ce qui flotte sur la mairie.',
      etapes: [
        'Pense aux signes affichés sur les bâtiments publics.',
        'Enlève tous les objets qui appartiennent à un roi ou un seigneur.',
      ],
    },
    {
      ...P.devise,
      q: 'Quelle est la devise de la République ?',
      a: 'Liberté, Égalité, Fraternité',
      wrong: [
        { label: 'Un roi, une loi, une foi', why: 'Cette formule parle d’un roi.' },
        { label: 'Gratuité, Obligation, Laïcité', why: 'Ces trois mots décrivent les lois sur l’école.' },
        { label: 'Liberté, Égalité, Propriété', why: 'Regarde le dernier mot : il ne convient pas.' },
      ],
      gap: ['Liberté, Égalité, ', '.', ['Fraternité', 'Fraternite']],
      indice: 'Elle tient en trois mots.',
      etapes: ['Repère la formule qui tient en trois mots.', 'Vérifie chaque mot, surtout le dernier.'],
    },
    {
      ...P.hymne,
      q: 'Quel chant devient l’hymne national ?',
      a: 'la Marseillaise',
      wrong: [
        { label: 'le Chant du départ', why: 'C’est un autre chant : ce n’est pas l’hymne national.' },
        { label: 'la Parisienne', why: 'La République a choisi un autre chant comme hymne national.' },
        { label: 'Marianne', why: 'Marianne est un symbole de la République, pas un chant.' },
      ],
      gap: ['L’hymne national de la France est la ', '.', ['Marseillaise']],
      indice: 'Pense au chant joué lors des cérémonies.',
      etapes: ['Repère le symbole de la République qui se chante.', 'Cherche le chant devenu l’hymne national.'],
    },
    {
      ...P.hymne,
      q: 'Quel jour est choisi pour la fête nationale ?',
      a: 'le 14 juillet',
      wrong: [
        { label: 'le 11 novembre', why: 'Le 11 novembre est une autre commémoration.' },
        { label: 'le 1er janvier', why: 'Le 1er janvier est le jour de l’an.' },
        { label: 'le 8 mai', why: 'Le 8 mai est une autre commémoration.' },
      ],
      gap: ['La fête nationale est le 14 ', '.', ['juillet']],
      indice: 'Cette fête a lieu en été.',
      etapes: ['Pense au jour des feux d’artifice, en été.', 'Élimine les dates d’automne, d’hiver ou de printemps.'],
    },
    {
      ...P.experiences,
      q: 'Depuis quel événement les Français essaient-ils différents régimes ?',
      a: 'la Révolution',
      wrong: [
        { label: 'la Renaissance', why: 'La Renaissance est le temps de François Ier, bien avant.' },
        { label: 'le sacre de Charlemagne', why: 'Charlemagne vit au Moyen Âge, bien avant.' },
        { label: 'la Seconde Guerre mondiale', why: 'Cette guerre vient bien après 1892.' },
      ],
      gap: ['Les Français essaient différents régimes depuis la ', ' de 1789.', ['Révolution']],
      indice: 'Cet événement commence en 1789.',
      etapes: ['Pense au moment où le pouvoir du roi est remis en cause.', 'Cherche l’événement qui commence en 1789.'],
    },
    {
      ...P.colonisation,
      q: 'À l’époque de 1892, quel nouveau processus commence ?',
      a: 'une colonisation',
      wrong: [
        { label: 'le retour de la royauté', why: 'La France reste une République à cette période.' },
        { label: 'une révolution contre le roi', why: 'La Révolution commence en 1789, bien avant.' },
        { label: 'la construction européenne', why: 'L’Union européenne se construit bien plus tard.' },
      ],
      gap: [
        'La France prend le contrôle d’autres territoires : c’est la ',
        ' (mot en c).',
        ['colonisation', 'Colonisation'],
      ],
      indice: 'Il concerne des territoires lointains.',
      etapes: [
        'Pense à la France qui prend le contrôle d’autres territoires.',
        'Cherche le mot qui nomme cette prise de contrôle.',
      ],
    },
  ],
  paires3: [
    ['La Marseillaise', 'l’hymne'],
    ['14 juillet', 'la fête nationale'],
    ['1892', 'les cent ans'],
  ],
  paires5: [
    ['1830', 'Charles X perd le pouvoir'],
    ['1848', 'la République est rétablie'],
    ['1870', 'gouvernement provisoire en septembre'],
    ['1892', 'les cent ans'],
    ['La Marseillaise', 'l’hymne'],
  ],
  ordre: {
    reperes: FRISE_1892.map((r) => r.label),
    reponse: '1789, 1830, 1848, 1870, puis 1892',
    indice: 'La fête des cent ans vient à la fin.',
    etapes: ['Place d’abord le début de la Révolution.', 'Termine par la fête : range les autres entre les deux.'],
  },
  libres: [
    {
      ...P.cent,
      q: 'Écris l’année où la République fête son centenaire.',
      accepted: an('1892'),
      traps: [
        { text: '1789', why: '1789 est le début de la Révolution.' },
        { text: '1992', why: 'Tu as un siècle de trop.' },
      ],
      indice: 'C’est à la fin du XIXe siècle.',
      etapes: ['Pense à la grande fête de la République.', 'Cherche une année qui commence par 18.'],
    },
    {
      ...P.hymne,
      q: 'Écris le nom de l’hymne national français.',
      accepted: MARSEILLAISE,
      traps: [
        { text: 'la Parisienne', why: 'La République a choisi un autre chant comme hymne national.' },
        { text: 'Marianne', why: 'Marianne est un autre symbole, pas un chant.' },
      ],
      indice: 'Pense au chant joué lors des cérémonies.',
      etapes: ['Repère le symbole de la République qui se chante.', 'Écris le titre du chant devenu l’hymne national.'],
    },
    {
      ...P.hymne,
      q: 'Écris la date de la fête nationale (jour et mois).',
      accepted: JUILLET,
      traps: [
        { text: '11 novembre', why: 'Le 11 novembre est une autre commémoration.' },
        { text: '1er janvier', why: 'Le 1er janvier est le jour de l’an.' },
      ],
      indice: 'Elle a lieu en été.',
      etapes: ['Pense aux feux d’artifice et aux défilés.', 'Écris le jour en chiffres, puis le mois.'],
    },
    {
      ...P.symboles,
      q: 'Écris le nom de la courte formule « Liberté, Égalité, Fraternité ».',
      accepted: DEVISE,
      traps: [
        { text: 'hymne', why: 'Un hymne se chante : ici, ce sont trois mots écrits.' },
        { text: 'drapeau', why: 'Le drapeau est un tissu, pas une formule.' },
      ],
      indice: 'On la lit sur le fronton des mairies.',
      etapes: ['Pense aux mots gravés sur les mairies.', 'Cherche le nom d’une courte phrase qui résume des valeurs.'],
    },
    {
      ...P.cent,
      q: 'Écris le mot qui nomme un anniversaire de cent ans.',
      accepted: CENTENAIRE,
      traps: [
        { text: 'siècle', why: 'Un siècle dure cent ans, mais ce n’est pas l’anniversaire.' },
        { text: 'millénaire', why: 'Un millénaire compte mille ans.' },
      ],
      indice: 'Ce mot commence comme « cent ».',
      etapes: ['Pense au nombre cent.', 'Cherche un mot de la même famille que ce nombre.'],
    },
  ],
  docs: [
    {
      title: 'Une fête à la mairie',
      lines: [
        'Nous sommes en 1892, dans une petite ville.',
        'La fanfare joue l’hymne national devant la mairie.',
        'Le maire dit : « Notre République a un siècle ! »',
      ],
      qs: [
        {
          ...P.hymne,
          q: 'Écris le nom du chant joué par la fanfare.',
          accepted: MARSEILLAISE,
          traps: [
            { text: 'la Parisienne', why: 'La République a choisi un autre chant comme hymne national.' },
            { text: 'Marianne', why: 'Marianne est un autre symbole, pas un chant.' },
          ],
          indice: 'Relis la ligne 2.',
          etapes: ['Relis la ligne 2 : on joue l’hymne.', 'Rappelle-toi le nom de ce chant en France.'],
        },
        {
          ...P.republique1792,
          q: 'Calcule : en quelle année cette République est-elle née ?',
          accepted: an('1792'),
          traps: [
            { text: '1789', why: '1789 est le début de la Révolution, pas la naissance de cette République.' },
            { text: '1992', why: 'Tu as ajouté cent ans : il faut les enlever.' },
          ],
          indice: 'Sers-toi des lignes 1 et 3.',
          etapes: ['Relis les lignes 1 et 3 : année et âge.', 'Soustrais un siècle à l’année de la fête.'],
        },
      ],
    },
    {
      title: 'Les souvenirs d’un grand-père',
      lines: [
        'En 1892, un grand-père raconte les secousses du siècle.',
        'Il parle de juillet, quand le roi Charles X a perdu le pouvoir.',
        'Puis il évoque le retour de la République, avant le second Empire.',
      ],
      qs: [
        {
          ...P.juillet1830,
          q: 'Écris l’année de l’événement de la ligne 2.',
          accepted: an('1830'),
          traps: [
            { text: '1848', why: '1848 est l’année où la République est rétablie.' },
            { text: '1789', why: 'En 1789, Charles X n’est pas encore roi.' },
          ],
          indice: 'C’est la première des trois dates agitées.',
          etapes: ['Relis la ligne 2 : repère le nom du roi.', 'Rappelle-toi la première date agitée du mémo.'],
        },
        {
          ...P.republique1848,
          q: 'Écris l’année de l’événement de la ligne 3.',
          accepted: an('1848'),
          traps: [
            { text: '1830', why: 'En 1830, un autre roi prend la place de Charles X.' },
            { text: '1870', why: '1870 vient après le second Empire.' },
          ],
          indice: 'C’est entre 1830 et 1870.',
          etapes: ['Relis la ligne 3 : la République revient.', 'Choisis la date agitée placée au milieu.'],
        },
      ],
    },
    {
      title: 'Sur la place',
      lines: [
        'Sur la mairie, trois mots sont gravés sous le drapeau.',
        'Le premier est « Liberté », le dernier est « Fraternité ».',
        'Demain, c’est la fête nationale : on prépare les lampions.',
      ],
      qs: [
        {
          ...P.devise,
          q: 'Écris le mot gravé au milieu.',
          accepted: EGALITE,
          traps: [
            { text: 'Propriété', why: 'Ce mot ne fait pas partie de la formule républicaine.' },
            { text: 'Laïcité', why: 'La laïcité est un principe, pas un mot de cette formule.' },
          ],
          indice: 'Il dit que chacun a les mêmes droits.',
          etapes: ['Lis la ligne 2 : deux mots sont donnés.', 'Retrouve le mot qui manque entre les deux.'],
        },
        {
          ...P.hymne,
          q: 'Écris la date de la fête de demain (jour et mois).',
          accepted: JUILLET,
          traps: [
            { text: '11 novembre', why: 'Ce n’est pas la fête nationale.' },
            { text: '13 juillet', why: 'Le 13 juillet est la veille : demain, c’est le 14.' },
          ],
          indice: 'Pense à la fête de l’été.',
          etapes: [
            'Relis la ligne 3 : c’est la fête nationale.',
            'Écris le jour, puis le mois choisi par la République.',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 2 : l'école au temps de Jules Ferry ———

const FRISE_ECOLE: readonly Repere[] = [
  { ...P.normales1879, label: 'Une loi crée des écoles normales', date: '1879' },
  { ...P.gratuite, label: 'L’école publique devient gratuite', date: '1881' },
  { ...P.gratuite, label: 'L’instruction devient obligatoire', date: '1882' },
  { ...P.personnel, label: 'Les écoles publiques écartent peu à peu les religieux', date: '1886' },
];

const ecole: NotionCm2 = {
  id: 'hcm2-ecole-ferry',
  title: 'L’école primaire au temps de Jules Ferry',
  memo: [
    'Avec Jules Ferry, l’école publique devient **gratuite** (1881), puis **laïque** (1882).',
    'L’instruction est **obligatoire** de 6 à 13 ans (1882) : filles et enfants des campagnes en profitent.',
    'Les **écoles normales** (1879) forment des **instituteurs** ; dès 1886, les religieux des écoles publiques partent peu à peu.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Les lois de Jules Ferry ont surtout aidé les filles et les enfants des campagnes à aller à l’école.',
    source: P.filles.source,
    citation: P.filles.quote,
  },
  frise: FRISE_ECOLE,
  faits: [
    {
      ...P.ecole,
      q: 'Au temps de Jules Ferry, comment devient l’école publique ?',
      a: 'gratuite, laïque et obligatoire',
      wrong: [
        { label: 'payante, religieuse et au choix', why: 'C’est l’inverse de ce que demandent les lois.' },
        { label: 'gratuite, religieuse et au choix', why: 'Gratuite est juste, mais la religion et le choix, non.' },
        { label: 'payante, laïque et obligatoire', why: 'Les parents ne paient plus l’école publique.' },
      ],
      gap: ['L’école devient gratuite, laïque et ', ' (mot en o).', ['obligatoire']],
      indice: 'Pense à trois grands mots.',
      etapes: ['Pense au prix, à la religion et à la règle.', 'Vérifie les trois mots un par un.'],
    },
    {
      ...P.obligation,
      q: 'De quel âge à quel âge faut-il s’instruire ?',
      a: 'de 6 à 13 ans',
      wrong: [
        { label: 'de 3 à 16 ans', why: 'Les deux âges sont faux : pense au début du CP.' },
        { label: 'de 13 à 18 ans', why: 'La règle commence bien plus tôt.' },
        { label: 'de 6 à 16 ans', why: 'La loi de 1882 s’arrête plus tôt.' },
      ],
      gap: ['L’instruction est obligatoire de 6 à ', ' ans.', ['13', 'treize']],
      indice: 'La règle commence à l’âge du CP.',
      etapes: ['Pense à l’âge où l’on apprend à lire.', 'Cherche l’âge de fin fixé en 1882.'],
    },
    {
      ...P.obligation,
      q: 'Quels enfants doivent s’instruire ?',
      a: 'les filles et les garçons',
      wrong: [
        { label: 'les garçons seulement', why: 'La loi vise les enfants des deux sexes.' },
        { label: 'les filles seulement', why: 'La loi vise les enfants des deux sexes.' },
        { label: 'les enfants des villes seulement', why: 'Les enfants des campagnes sont aussi concernés.' },
      ],
      gap: ['La règle concerne les garçons et les ', ' (mot en f).', ['filles']],
      indice: 'La loi n’oublie aucun groupe d’enfants.',
      etapes: ['Pense à tous les enfants de la classe.', 'Élimine les choix qui oublient une partie des enfants.'],
    },
    {
      ...P.gratuite,
      q: 'En quelle année est votée la gratuité de l’école ?',
      a: '1881',
      wrong: [
        { label: '1789', why: '1789 est le début de la Révolution.' },
        { label: '1905', why: 'La loi de 1905 concerne les cultes.' },
        { label: '1882', why: '1882 est l’année de l’obligation et de la laïcité.' },
      ],
      gap: ['La gratuité de l’école est votée en ', ' (écris l’année).', ['1881']],
      indice: 'Elle précède d’un an l’obligation.',
      etapes: ['Pense aux années 1880.', 'Choisis l’année qui vient juste avant 1882.'],
    },
    {
      ...P.gratuite,
      q: 'En quelle année sont votées l’obligation et la laïcité ?',
      a: '1882',
      wrong: [
        { label: '1848', why: '1848 est une année agitée, avant Jules Ferry.' },
        { label: '1944', why: '1944 est l’année du droit de vote des femmes.' },
        { label: '1881', why: '1881 est l’année de la gratuité.' },
      ],
      gap: ['L’obligation et la laïcité sont votées en ', ' (écris l’année).', ['1882']],
      indice: 'La gratuité date de l’année d’avant.',
      etapes: ['Rappelle-toi : la gratuité vient d’abord.', 'Cherche l’année qui suit la gratuité.'],
    },
    {
      ...P.normales,
      q: 'Dans quelles écoles forme-t-on les nouveaux instituteurs ?',
      a: 'les écoles normales',
      wrong: [
        { label: 'les écoles militaires', why: 'Les écoles militaires forment des soldats.' },
        { label: 'les écoles religieuses', why: 'La République veut au contraire des maîtres laïques.' },
        { label: 'les écoles primaires', why: 'Les enfants y apprennent : les maîtres se forment ailleurs.' },
      ],
      gap: ['Les instituteurs se forment à l’école ', ' (mot en n).', ['normale']],
      indice: 'La République en crée dans chaque département.',
      etapes: ['Pense à une école créée pour les futurs maîtres.', 'Cherche une école créée dans chaque département.'],
    },
    {
      ...P.filles,
      q: 'Quels enfants profitent surtout de ces lois ?',
      a: 'les filles et les enfants des campagnes',
      wrong: [
        { label: 'les garçons des grandes villes', why: 'La loi a surtout changé la vie d’autres enfants.' },
        { label: 'les fils de familles riches', why: 'La loi a surtout aidé d’autres enfants.' },
        { label: 'les jeunes de plus de 13 ans', why: 'L’obligation s’arrête à 13 ans.' },
      ],
      gap: ['Les lois aident surtout les filles et les enfants des ', ' (mot en c).', ['campagnes']],
      indice: 'Certains aidaient aux travaux des champs.',
      etapes: [
        'Pense à ceux qui restaient souvent à la maison.',
        'Pense aussi aux enfants qui travaillaient aux champs.',
      ],
    },
  ],
  paires3: [
    ['Gratuite', 'on ne paie pas'],
    ['Obligatoire', 'on doit s’instruire'],
    ['Laïque', 'sans religion imposée'],
  ],
  paires5: [
    ['1879', 'loi sur les écoles normales'],
    ['1881', 'gratuité'],
    ['1882', 'obligation et laïcité'],
    ['Instituteur', 'il fait la classe'],
    ['École normale', 'on y forme les maîtres'],
  ],
  ordre: {
    reperes: FRISE_ECOLE.map((r) => r.label),
    reponse: '1879, 1881, 1882, puis 1886',
    indice: 'Il faut d’abord des écoles pour former les maîtres.',
    etapes: ['Place en premier la loi sur la formation des maîtres.', 'Range ensuite la gratuité avant l’obligation.'],
  },
  libres: [
    {
      ...P.ecole,
      q: 'Écris le mot manquant : « école gratuite, … et obligatoire ».',
      accepted: ['laïque', 'laique'],
      traps: [
        { text: 'payante', why: 'Une école gratuite ne peut pas être payante.' },
        { text: 'religieuse', why: 'C’est le contraire de ce que veulent les républicains.' },
      ],
      indice: 'Ce mot parle de la religion.',
      etapes: ['Pense à la place de la religion à l’école.', 'Écris le mot qui dit qu’aucune religion n’est imposée.'],
    },
    {
      ...P.obligation,
      q: 'Écris l’âge où s’arrête l’obligation en 1882.',
      accepted: AGE_13,
      traps: [
        { text: '6', why: '6 ans est l’âge où la règle commence.' },
        { text: '16', why: 'La loi de 1882 s’arrête plus tôt.' },
      ],
      indice: 'Relis le mémo : c’est le deuxième âge.',
      etapes: ['Pense à l’âge de départ : 6 ans.', 'Cherche l’âge de fin fixé par la loi.'],
    },
    {
      ...P.normales,
      q: 'Écris le nom des écoles qui forment les instituteurs.',
      accepted: NORMALE,
      traps: [
        { text: 'école militaire', why: 'On y forme des soldats.' },
        { text: 'école primaire', why: 'Les enfants y apprennent : les maîtres se forment ailleurs.' },
      ],
      indice: 'Le nom compte deux mots.',
      etapes: ['Pense à l’école des futurs maîtres.', 'Écris « école », puis son adjectif en n.'],
    },
    {
      ...P.normales,
      q: 'Écris le nom du métier de la personne qui fait la classe (mot en i).',
      accepted: INSTITUTEUR,
      traps: [
        { text: 'inspecteur', why: 'L’inspecteur contrôle le travail.' },
        { text: 'élève', why: 'L’élève apprend : cherche celui qui enseigne.' },
      ],
      indice: 'Au temps de Jules Ferry, son nom commence par « i ».',
      etapes: ['Pense à la personne devant le tableau.', 'Choisis le mot ancien qui commence par « i ».'],
    },
    {
      ...P.gratuite,
      q: 'Écris l’année du vote de la gratuité.',
      accepted: an('1881'),
      traps: [
        { text: '1882', why: '1882 est l’année de l’obligation.' },
        { text: '1892', why: '1892 est le centenaire de la République.' },
      ],
      indice: 'Elle vient avant l’obligation.',
      etapes: ['Pense au début des années 1880.', 'Cherche l’année placée juste avant 1882.'],
    },
  ],
  docs: [
    {
      title: 'Le journal de Louise',
      lines: [
        'Nous sommes en 1883. Louise a huit ans et vit à la campagne.',
        'Ses parents ne paient rien pour l’école publique.',
        'Son instruction n’est plus un choix.',
      ],
      qs: [
        {
          ...P.gratuite,
          q: 'Ligne 2 : écris l’adjectif pour une école qu’on ne paie pas.',
          accepted: ['gratuite'],
          traps: [
            { text: 'obligatoire', why: 'Obligatoire parle d’une règle, pas du prix.' },
            { text: 'laïque', why: 'Laïque parle de la religion.' },
          ],
          indice: 'La ligne 2 parle d’argent.',
          etapes: ['Relis la ligne 2 : on ne paie rien.', 'Écris l’adjectif qui correspond à ce prix.'],
        },
        {
          ...P.obligation,
          q: 'Calcule : combien d’années Louise a-t-elle encore avant la fin de l’obligation ?',
          accepted: ['5', '5 ans', 'cinq', 'cinq ans'],
          traps: [
            { text: '13', why: '13 est l’âge de fin : enlève l’âge de Louise.' },
            { text: '8', why: '8 est l’âge de Louise.' },
          ],
          indice: 'Trouve d’abord l’âge de fin.',
          etapes: ['Rappelle-toi l’âge où l’obligation s’arrête.', 'Soustrais l’âge de Louise à cet âge.'],
        },
      ],
    },
    {
      title: 'Le projet de Paul',
      lines: [
        'En 1880, Paul veut apprendre à lire aux enfants.',
        'Il étudie dans une école de son département, créée pour les futurs maîtres.',
        'Bientôt, il aura sa propre classe au primaire.',
      ],
      qs: [
        {
          ...P.normales,
          q: 'Écris le nom du type d’école où Paul étudie.',
          accepted: NORMALE,
          traps: [
            { text: 'école militaire', why: 'Paul ne veut pas être soldat.' },
            { text: 'école primaire', why: 'Paul y travaillera plus tard.' },
          ],
          indice: 'Relis la ligne 2.',
          etapes: ['Relis la ligne 2 : une école pour les maîtres.', 'Écris ses deux mots.'],
        },
        {
          ...P.normales,
          q: 'Écris le nom du métier que Paul exercera (mot en i).',
          accepted: INSTITUTEUR,
          traps: [
            { text: 'inspecteur', why: 'L’inspecteur ne tient pas de classe.' },
            { text: 'élève', why: 'Paul sera celui qui enseigne.' },
          ],
          indice: 'Relis la ligne 3.',
          etapes: ['Lis la ligne 3 : il aura une classe.', 'Cherche le nom du maître d’école primaire.'],
        },
      ],
    },
    {
      title: 'Dans la salle de classe',
      lines: [
        'En 1890, des familles de religions différentes choisissent l’école publique.',
        'Les leçons n’imposent aucune religion aux élèves.',
        'Une loi, votée huit ans plus tôt, a posé ce principe.',
      ],
      qs: [
        {
          ...P.ecole,
          q: 'Écris l’adjectif pour une école qui n’impose aucune religion.',
          accepted: LAIQUE,
          traps: [
            { text: 'gratuite', why: 'La ligne 2 parle de religion, pas de prix.' },
            { text: 'religieuse', why: 'La ligne 2 dit le contraire.' },
          ],
          indice: 'Relis la ligne 2.',
          etapes: ['Relis la ligne 2 : aucune religion imposée.', 'Trouve l’adjectif qui dit cela.'],
        },
        {
          ...P.gratuite,
          q: 'Calcule : écris l’année de la loi dont parle la ligne 3.',
          accepted: an('1882'),
          traps: [
            { text: '1898', why: 'La loi est plus ancienne : il faut soustraire.' },
            { text: '1881', why: 'Refais le calcul avec la ligne 1.' },
          ],
          indice: 'Sers-toi des lignes 1 et 3.',
          etapes: ['Relis l’année de la ligne 1.', 'Soustrais le nombre d’années de la ligne 3.'],
        },
      ],
    },
  ],
};

// ——— Notion 3 : des républiques, une démocratie ———

const FRISE_DROITS: readonly Repere[] = [
  { ...P.declaration, label: 'La Déclaration des droits de l’homme et du citoyen', date: '1789' },
  { ...P.presse, label: 'Une loi sur la liberté de la presse', date: '1881' },
  { ...P.cultes, label: 'Une loi sur le libre exercice des cultes', date: '1905' },
  { ...P.femmes1944, label: 'Le droit de vote des femmes', date: '1944' },
];

const democratie: NotionCm2 = {
  id: 'hcm2-democratie',
  title: 'Des républiques, une démocratie : libertés, droits et devoirs',
  memo: [
    'Sous la Ve République, nos **libertés** sont une **conquête** de la **démocratie**.',
    'Liberté d’expression : dire son avis ; liberté de conscience : croire ou non, sans gêner les autres.',
    'Devoirs : les lois, l’**impôt**, le vote (aussi un droit) ; repères : 1789, 1881 (presse), 1905 (**cultes**), 1944 (femmes).',
  ],
  sens: {
    type: 'usage',
    text: 'En débat, cela t’aide : ta liberté ne doit pas gêner celle des autres.',
    source: P.limites.source,
    citation: P.limites.quote,
  },
  frise: FRISE_DROITS,
  faits: [
    {
      ...P.libertes,
      q: 'Sous quelle République vivons-nous aujourd’hui ?',
      a: 'la Ve République',
      wrong: [
        { label: 'la Ire République', why: 'La première République date de la Révolution.' },
        { label: 'la IIIe République', why: 'Elle a pris fin avant la République actuelle.' },
        { label: 'la IVe République', why: 'Elle vient juste avant la nôtre.' },
      ],
      gap: [
        'Aujourd’hui, nous vivons sous la ',
        ' République (en chiffres ou en lettres).',
        ['Ve', 'V', '5e', '5ème', '5eme', 'cinquième', 'cinquieme'],
      ],
      indice: 'Son numéro est le plus grand.',
      etapes: ['Pense aux Républiques, numérotées dans l’ordre.', 'Choisis la plus récente.'],
    },
    {
      ...P.expression,
      q: 'Quelle action est une liberté ?',
      a: 'dire son avis',
      wrong: [
        { label: 'payer l’impôt', why: 'Payer l’impôt est un devoir.' },
        { label: 'respecter la loi', why: 'Respecter la loi est un devoir.' },
        { label: 'participer aux dépenses publiques', why: 'C’est un devoir.' },
      ],
      gap: ['Pouvoir dire son avis, c’est la liberté d’', ' (mot en e).', ['expression']],
      indice: 'Une liberté, tu peux l’utiliser ou non.',
      etapes: ['Compare chaque action : est-elle obligatoire ?', 'Garde celle que tu peux choisir.'],
    },
    {
      ...P.conscience,
      q: 'Que permet la liberté de conscience ?',
      a: 'croire, ne pas croire ou changer de croyance',
      wrong: [
        { label: 'imposer sa croyance aux autres', why: 'Chacun choisit seulement pour lui-même.' },
        { label: 'ne plus respecter les lois', why: 'Cette liberté ne supprime pas les lois.' },
        { label: 'choisir la religion de ses voisins', why: 'Chacun choisit sa propre croyance.' },
      ],
      gap: ['La liberté de ', ' permet de croire ou de ne pas croire (mot en con).', ['conscience']],
      indice: 'Chacun décide pour lui-même.',
      etapes: ['Pense à ce que chacun décide dans sa tête.', 'Élimine les choix qui forcent les autres.'],
    },
    {
      ...P.impot,
      q: 'Quel devoir aide à payer les dépenses de l’État ?',
      a: 'payer l’impôt',
      wrong: [
        { label: 'donner son avis dans un journal', why: 'Donner son avis est une liberté.' },
        { label: 'pratiquer un culte', why: 'Pratiquer un culte est une liberté.' },
        { label: 'aller voir un spectacle', why: 'C’est un loisir, pas un devoir de citoyen.' },
      ],
      gap: ['Les citoyens participent aux dépenses en payant l’', '.', ['impôt', 'impot']],
      indice: 'Ce devoir concerne l’argent.',
      etapes: ['Pense à l’argent des écoles et des routes.', 'Cherche le versement demandé aux citoyens.'],
    },
    {
      ...P.limites,
      q: 'Les libertés ont-elles des limites ?',
      a: 'oui, pour respecter la liberté des autres',
      wrong: [
        { label: 'non, on peut tout faire', why: 'Ta liberté ne doit pas gêner celle des autres.' },
        { label: 'oui, selon l’envie d’un roi', why: 'La France est une République.' },
        { label: 'oui, mais seulement pour les enfants', why: 'Les limites concernent tout le monde.' },
      ],
      gap: ['La liberté des uns ne doit pas gêner celle des ', '.', ['autres']],
      indice: 'Pense à une classe où tous veulent parler.',
      etapes: ['Imagine un élève qui parle sans arrêt.', 'Demande-toi qui il empêche de parler.'],
    },
    {
      ...P.libertes,
      q: 'Comment les libertés d’aujourd’hui ont-elles été obtenues ?',
      a: 'par une conquête et une évolution',
      wrong: [
        { label: 'elles ont toujours existé', why: 'Elles ont été gagnées peu à peu.' },
        { label: 'par un tirage au sort', why: 'Le hasard n’y est pour rien.' },
        { label: 'par la décision d’un seul roi', why: 'La démocratie ne vient pas d’une seule personne.' },
      ],
      gap: ['Les droits sont le fruit d’une ', ' et d’une évolution (mot en con).', ['conquête', 'conquete']],
      indice: 'Il a fallu du temps et des efforts.',
      etapes: ['Pense au droit de vote, obtenu tard.', 'Cherche le choix qui parle d’efforts dans le temps.'],
    },
    {
      ...P.civique,
      q: 'Pour un citoyen ou une citoyenne, qu’est-ce que voter ?',
      a: 'un droit et un devoir civique',
      wrong: [
        { label: 'un droit réservé aux hommes', why: 'Les femmes votent aussi depuis 1944.' },
        { label: 'seulement un droit, sans aucun devoir', why: 'Voter est un droit, mais pas seulement.' },
        { label: 'un droit réservé au maire', why: 'Les citoyennes et les citoyens votent.' },
      ],
      gap: ['Voter est un droit, c’est aussi un ', ' civique (mot en d).', ['devoir']],
      indice: 'La phrase associe deux idées.',
      etapes: [
        'Pense à la carte qu’on montre pour voter.',
        'Cherche le choix qui dit « pouvoir voter » et « devoir le faire ».',
      ],
    },
  ],
  paires3: [
    ['Impôt', 'argent pour les dépenses'],
    ['Vote', 'choisir des représentants'],
    ['Culte', 'pratique d’une religion'],
  ],
  paires5: [
    ['1789', 'Déclaration des droits'],
    ['1881', 'liberté de la presse'],
    ['1905', 'libre exercice des cultes'],
    ['1944', 'vote des femmes'],
    ['Impôt', 'argent pour les dépenses'],
  ],
  ordre: {
    reperes: FRISE_DROITS.map((r) => r.label),
    reponse: '1789, 1881, 1905, puis 1944',
    indice: 'La Déclaration date de la Révolution.',
    etapes: [
      'Place en premier le texte de la Révolution.',
      'Termine par le vote des femmes, puis range les deux lois.',
    ],
  },
  libres: [
    {
      ...P.lois,
      q: 'Écris le mot manquant (en d) : respecter les lois est un …',
      accepted: DEVOIR,
      traps: [
        { text: 'droit', why: 'Un droit, tu peux l’utiliser. Ici, c’est obligatoire.' },
        { text: 'choix', why: 'Un choix, tu peux le faire ou non. Les lois s’imposent à tous.' },
      ],
      indice: 'Demande-toi si on a le choix.',
      etapes: ['Demande-toi : peut-on refuser une loi ?', 'Choisis le mot qui dit une obligation.'],
    },
    {
      ...P.expression,
      q: 'Dire son avis : écris le nom de cette liberté (mot en e).',
      accepted: EXPRESSION,
      traps: [
        { text: 'opinion', why: 'L’opinion est l’avis qu’on a. Ici, on veut un mot en e.' },
        { text: 'culte', why: 'Le culte concerne la religion.' },
      ],
      indice: 'Elle permet de s’exprimer.',
      etapes: ['Pense au verbe « s’exprimer ».', 'Écris le nom formé sur ce verbe.'],
    },
    {
      ...P.impot,
      q: 'Écris le nom de l’argent versé pour les dépenses publiques (mot en i).',
      accepted: IMPOT,
      traps: [
        { text: 'salaire', why: 'Le salaire est gagné en travaillant.' },
        { text: 'amende', why: 'Une amende punit une faute.' },
      ],
      indice: 'Les citoyens le versent à l’État.',
      etapes: ['Pense à ce qui paie les écoles publiques.', 'Écris le nom de ce versement.'],
    },
    {
      ...P.declaration,
      q: 'Écris l’année de la Déclaration des droits de l’homme et du citoyen.',
      accepted: an('1789'),
      traps: [
        { text: '1892', why: '1892 est le centenaire de la République.' },
        { text: '1944', why: '1944 est l’année du vote des femmes.' },
      ],
      indice: 'C’est l’année où commence la Révolution.',
      etapes: ['Pense au début de la Révolution.', 'Écris cette année en chiffres.'],
    },
    {
      ...P.cultes,
      q: 'Écris l’année de la loi sur le libre exercice des cultes.',
      accepted: an('1905'),
      traps: [
        { text: '1881', why: '1881 concerne la liberté de la presse.' },
        { text: '1944', why: '1944 concerne le vote des femmes.' },
      ],
      indice: 'Elle date du début du XXe siècle.',
      etapes: ['Pense au repère placé après 1881.', 'Cherche une année qui commence par 19.'],
    },
  ],
  docs: [
    {
      title: 'Le débat de la classe',
      lines: [
        'Pendant un débat, Sami dit qu’il n’est pas d’accord avec Jade.',
        'Il l’écrit aussi sur un panneau de la classe.',
        'Personne ne lui coupe la parole.',
      ],
      qs: [
        {
          ...P.expression,
          q: 'Écris le nom de la liberté que Sami utilise (mot en e).',
          accepted: EXPRESSION,
          traps: [
            { text: 'culte', why: 'Sami ne parle pas de religion.' },
            { text: 'opinion', why: 'Sami montre son avis aux autres : ici, on veut un mot en e.' },
          ],
          indice: 'Relis les lignes 1 et 2.',
          etapes: ['Lis ce que Sami fait : il parle et écrit.', 'Cherche la liberté liée à ces actions.'],
        },
        {
          ...P.limites,
          q: 'Sami doit laisser parler Jade. Complète : « la liberté des uns ne doit pas gêner celle des … ».',
          accepted: ['autres', 'les autres', 'des autres'],
          traps: [
            { text: 'maîtres', why: 'La règle vaut pour tout le monde.' },
            { text: 'adultes', why: 'Les enfants aussi doivent être respectés.' },
          ],
          indice: 'Pense à tous ceux qui ne sont pas Sami.',
          etapes: ['Imagine que Jade veut répondre.', 'Cherche le mot qui va avec « les uns ».'],
        },
      ],
    },
    {
      title: 'Le courrier de la mairie',
      lines: [
        'Un adulte reçoit sa carte pour voter dimanche.',
        'Il lit que voter est un droit, mais pas seulement.',
        'Il règle aussi la somme qui finance les dépenses publiques.',
      ],
      qs: [
        {
          ...P.civique,
          q: 'Écris le mot manquant (en d) : voter est aussi un … civique.',
          accepted: DEVOIR,
          traps: [
            { text: 'jeu', why: 'La carte parle d’une chose sérieuse.' },
            { text: 'métier', why: 'On n’est pas payé pour voter.' },
          ],
          indice: 'Il dit une chose qu’un citoyen doit faire.',
          etapes: ['Relis la ligne 2 : un droit et autre chose.', 'Cherche le mot qui dit une obligation.'],
        },
        {
          ...P.impot,
          q: 'Écris le nom de la somme dont parle la ligne 3 (mot en i).',
          accepted: IMPOT,
          traps: [
            { text: 'amende', why: 'Il n’est pas puni.' },
            { text: 'salaire', why: 'Il verse cette somme : il ne la gagne pas.' },
          ],
          indice: 'Relis la ligne 3.',
          etapes: ['Lis la ligne 3 : une somme pour les dépenses.', 'Donne le nom de ce devoir en argent.'],
        },
      ],
    },
    {
      title: 'Dans le même immeuble',
      lines: [
        'Une famille prie chaque semaine, sa voisine ne croit en aucun dieu.',
        'Toutes les deux en ont le droit.',
        'Une loi du début du XXe siècle assure le libre exercice des religions.',
      ],
      qs: [
        {
          ...P.conscience,
          q: 'Croire ou ne pas croire : écris le nom de cette liberté (mot en con).',
          accepted: CONSCIENCE,
          traps: [
            { text: 'expression', why: 'Il s’agit ici de croire, pas de publier un avis.' },
            { text: 'connaissance', why: 'La connaissance est un savoir, pas cette liberté.' },
          ],
          indice: 'Elle se passe dans l’esprit de chacun.',
          etapes: ['Relis la ligne 1 : deux choix différents.', 'Cherche la liberté de choisir sa croyance.'],
        },
        {
          ...P.cultes,
          q: 'Écris l’année de la loi dont parle la ligne 3.',
          accepted: an('1905'),
          traps: [
            { text: '1881', why: '1881 appartient au XIXe siècle.' },
            { text: '1789', why: '1789 est le début de la Révolution.' },
          ],
          indice: 'Relis la ligne 3 : repère le siècle.',
          etapes: ['Cherche un repère du début du XXe siècle.', 'Souviens-toi de la loi sur les cultes.'],
        },
      ],
    },
  ],
};

// ——— Notion 4 : le droit de vote des femmes ———

const FRISE_VOTE: readonly Repere[] = [
  { ...P.hommes1848, label: 'Les hommes obtiennent le suffrage universel', date: '1848' },
  { ...P.auclert, label: 'Hubertine Auclert lance La Citoyenne', date: '1881' },
  { ...P.chambre1919, label: 'Les députés disent oui pour la première fois', date: '1919' },
  { ...P.senat1922, label: 'Le Sénat refuse d’examiner le texte', date: '1922' },
  { ...P.ordonnance, label: 'Les femmes deviennent électrices', date: '1944' },
];

const vote: NotionCm2 = {
  id: 'hcm2-vote-femmes',
  title: 'Le droit de vote des femmes',
  memo: [
    'En 1848, le **suffrage universel** est instauré, mais pour les hommes seulement.',
    'Hubertine Auclert (**pétitions**, articles) lance La Citoyenne en 1881 ; les **députés** disent oui en 1919.',
    'Le Sénat bloque le texte (1922) ; en 1944, les femmes deviennent **électrices**, **éligibles**, puis votent en 1945.',
  ],
  sens: {
    type: 'histoire',
    text: 'Pour réclamer le vote des femmes, Hubertine Auclert a utilisé des pétitions et des articles.',
    source: P.campagnes.source,
    citation: P.campagnes.quote,
  },
  frise: FRISE_VOTE,
  faits: [
    {
      ...P.ordonnance,
      q: 'En quelle année les femmes obtiennent-elles le droit de vote ?',
      a: '1944',
      wrong: [
        { label: '1789', why: '1789 est le début de la Révolution : ce droit vient bien plus tard.' },
        { label: '1848', why: '1848 donne le suffrage aux hommes seulement.' },
        { label: '1919', why: 'En 1919, les députés disent oui, mais la loi n’est pas adoptée.' },
      ],
      gap: ['Les femmes obtiennent le droit de vote en ', ' (écris l’année).', ['1944']],
      indice: 'C’est au XXe siècle, pendant une guerre.',
      etapes: [
        'Pense à la Libération de la France, pendant la Seconde Guerre mondiale.',
        'Élimine les dates où le droit est refusé.',
      ],
    },
    {
      ...P.ordonnance,
      q: 'En 1944, les femmes deviennent électrices et … ?',
      a: 'éligibles',
      wrong: [
        { label: 'automatiquement députées', why: 'Pour être députée, il faut d’abord gagner une élection.' },
        { label: 'dispensées d’impôt', why: 'Le texte parle de vote et d’élection.' },
        {
          label: 'électrices seulement si elles sont mariées',
          why: 'Elles votent dans les mêmes conditions que les hommes.',
        },
      ],
      gap: ['Les femmes deviennent électrices et ', ' (mot en é).', ['éligibles', 'eligibles']],
      indice: 'Le mot veut dire « qui peut être élu ».',
      etapes: ['Pense à l’autre droit : se présenter à une élection.', 'Cherche le mot qui nomme ce droit.'],
    },
    {
      ...P.hommes1848,
      q: 'En 1848, qui obtient le suffrage universel ?',
      a: 'les hommes',
      wrong: [
        { label: 'les femmes', why: 'Les femmes doivent attendre encore longtemps.' },
        { label: 'les femmes et les enfants', why: 'Ni les femmes ni les enfants ne votent alors.' },
        { label: 'les seuls députés', why: 'Le suffrage est donné à un très grand nombre de citoyens.' },
      ],
      gap: ['En 1848, le suffrage universel est réservé aux ', ' (mot en h).', ['hommes']],
      indice: 'Tout le monde ne vote pas encore.',
      etapes: ['Rappelle-toi que ce suffrage est dit « masculin ».', 'Cherche qui ce mot désigne.'],
    },
    {
      ...P.municipales1945,
      q: 'En quelle année les femmes votent-elles pour la première fois ?',
      a: '1945',
      wrong: [
        { label: '1848', why: 'En 1848, seuls les hommes votent.' },
        { label: '1881', why: 'En 1881, une militante lance un journal : le combat continue.' },
        { label: '1965', why: 'Le premier vote a lieu bien avant.' },
      ],
      gap: ['Le premier vote des femmes a lieu en ', ' (écris l’année).', ['1945']],
      indice: 'Il vient juste après la décision.',
      etapes: ['Rappelle-toi l’année où le droit est donné.', 'Cherche l’année des premières élections qui suivent.'],
    },
    {
      ...P.auclert,
      q: 'Qui lance le journal La Citoyenne en 1881 ?',
      a: 'Hubertine Auclert',
      wrong: [
        { label: 'Anne de Bretagne', why: 'Elle vit au temps des rois, bien avant.' },
        { label: 'Louise Weiss', why: 'Louise Weiss agit plus tard, au XXe siècle.' },
        { label: 'Jules Ferry', why: 'Jules Ferry est connu pour l’école.' },
      ],
      gap: ['En 1881, Hubertine ', ' lance La Citoyenne.', ['Auclert']],
      indice: 'C’est une femme qui agit au XIXe siècle.',
      etapes: ['Pense à une femme qui se bat pour voter.', 'Cherche celle qui agit en 1881.'],
    },
    {
      ...P.senat1922,
      q: 'En 1922, qui refuse d’examiner le texte sur le vote des femmes ?',
      a: 'le Sénat',
      wrong: [
        { label: 'la Chambre des députés', why: 'Les députés ont dit oui en 1919.' },
        { label: 'le conseil municipal', why: 'Le texte est examiné au Parlement.' },
        { label: 'la préfecture', why: 'La préfecture ne vote pas les lois.' },
      ],
      gap: ['En 1922, le ', ' refuse d’examiner le texte (mot en S).', ['Sénat', 'Senat']],
      indice: 'C’est une assemblée du Parlement.',
      etapes: ['Pense aux deux assemblées qui font les lois.', 'Élimine celle qui a dit oui en 1919.'],
    },
    {
      ...P.campagnes,
      q: 'Comment Hubertine Auclert mène-t-elle campagne ?',
      a: 'avec des pétitions et des articles',
      wrong: [
        { label: 'en votant elle-même les lois', why: 'Elle n’est pas députée : elle ne vote pas les lois.' },
        { label: 'en attendant que les députés agissent seuls', why: 'Elle n’attend pas : elle réclame le vote.' },
        { label: 'en devenant sénatrice', why: 'Les femmes ne peuvent pas encore siéger au Sénat.' },
      ],
      gap: ['Elle utilise des articles et des ', ' (mot en pé).', ['pétitions', 'petitions']],
      indice: 'Pense à des moyens écrits.',
      etapes: ['Pense à une femme qui écrit et fait signer.', 'Élimine les moyens impossibles à son époque.'],
    },
  ],
  paires3: [
    ['1848', 'vote des hommes'],
    ['1944', 'droit de vote des femmes'],
    ['1945', 'premier vote des femmes'],
  ],
  paires5: [
    ['1848', 'vote des hommes'],
    ['1881', 'journal La Citoyenne'],
    ['1919', 'les députés disent oui'],
    ['1922', 'le Sénat refuse'],
    ['1944', 'les femmes deviennent électrices'],
  ],
  ordre: {
    reperes: FRISE_VOTE.map((r) => r.label),
    reponse: '1848, 1881, 1919, 1922, puis 1944',
    indice: 'Les hommes votent bien avant les femmes.',
    etapes: [
      'Place en premier le vote donné aux hommes.',
      'Termine par la victoire des femmes ; garde le refus après le oui.',
    ],
  },
  libres: [
    {
      ...P.ordonnance,
      q: 'Écris l’année où les femmes obtiennent le droit de vote.',
      accepted: an('1944'),
      traps: [
        { text: '1848', why: 'En 1848, seuls les hommes l’obtiennent.' },
        { text: '1945', why: '1945 est le premier vote : le droit vient avant.' },
      ],
      indice: 'Il vient avant le premier vote.',
      etapes: ['Distingue le droit et le premier vote.', 'Cherche la date de la décision.'],
    },
    {
      ...P.ordonnance,
      q: 'Écris le mot qui veut dire « qui a le droit d’être élu ».',
      accepted: ELIGIBLE,
      traps: [
        { text: 'électrice', why: 'Une électrice vote. Ici, on parle d’être élu.' },
        { text: 'élue', why: 'Une élue a déjà gagné l’élection.' },
      ],
      indice: 'Le mot commence par « é ».',
      etapes: ['Pense à une personne qui peut se présenter.', 'Cherche un mot proche de « élire », fini par « ible ».'],
    },
    {
      ...P.municipales1945,
      q: 'Écris l’année du premier vote des femmes.',
      accepted: an('1945'),
      traps: [
        { text: '1944', why: '1944 donne le droit : le vote vient après.' },
        { text: '1919', why: 'En 1919, la loi n’aboutit pas.' },
      ],
      indice: 'C’est juste après la décision.',
      etapes: ['Pense à l’année du droit de vote.', 'Cherche l’année suivante.'],
    },
    {
      ...P.auclert,
      q: 'Écris le nom de famille d’Hubertine, qui lance La Citoyenne.',
      accepted: AUCLERT,
      traps: [
        { text: 'Weiss', why: 'Louise Weiss agit plus tard.' },
        { text: 'Ferry', why: 'Jules Ferry est connu pour l’école.' },
      ],
      indice: 'Son nom commence par « Au ».',
      etapes: ['Pense à la militante de 1881.', 'Écris son nom de famille.'],
    },
    {
      ...P.hommes1848,
      q: 'Écris l’année du suffrage universel réservé aux hommes.',
      accepted: an('1848'),
      traps: [
        { text: '1789', why: '1789 est le début de la Révolution.' },
        { text: '1944', why: '1944 concerne les femmes.' },
      ],
      indice: 'C’est au milieu du XIXe siècle.',
      etapes: ['Pense à l’année où la République est rétablie.', 'Cherche une année qui commence par 18.'],
    },
  ],
  docs: [
    {
      title: 'Les souvenirs de Jeanne',
      lines: [
        'Avant la Libération, Jeanne ne pouvait pas voter.',
        'Son livre dit que les hommes avaient le suffrage universel depuis longtemps.',
        'Un an après la grande décision, elle a glissé son premier bulletin.',
      ],
      qs: [
        {
          ...P.hommes1848,
          q: 'Souviens-toi du mémo : écris l’année du suffrage dont parle la ligne 2.',
          accepted: an('1848'),
          traps: [
            { text: '1944', why: 'La ligne 2 parle des hommes.' },
            { text: '1945', why: '1945 concerne les femmes.' },
          ],
          indice: 'Ce suffrage est masculin.',
          etapes: ['Relis la ligne 2 : le suffrage des hommes.', 'Rappelle-toi la date du milieu du XIXe siècle.'],
        },
        {
          ...P.municipales1945,
          q: 'Calcule : écris l’année du premier bulletin de Jeanne.',
          accepted: an('1945'),
          traps: [
            { text: '1944', why: 'Ajoute un an à la date de la décision.' },
            { text: '1943', why: 'La ligne 3 dit « après », pas « avant ».' },
          ],
          indice: 'Sers-toi de la ligne 3.',
          etapes: ['Trouve l’année de la grande décision.', 'Ajoute le temps indiqué par la ligne 3.'],
        },
      ],
    },
    {
      title: 'Un journal pour les femmes',
      lines: [
        'Hubertine, une militante, crée La Citoyenne.',
        'Elle écrit des articles pour réclamer le vote.',
        'Nous sommes un an avant la loi scolaire de 1882.',
      ],
      qs: [
        {
          ...P.auclert,
          q: 'Souviens-toi du mémo : écris le nom de famille de cette militante.',
          accepted: AUCLERT,
          traps: [
            { text: 'Weiss', why: 'Ce n’est pas la même militante.' },
            { text: 'Ferry', why: 'Jules Ferry n’a pas créé ce journal.' },
          ],
          indice: 'Dans le mémo, son nom commence par « Au ».',
          etapes: ['Relis la ligne 1 : prénom et journal.', 'Retrouve dans le mémo qui lance ce journal.'],
        },
        {
          ...P.auclert,
          q: 'Calcule : écris l’année où le journal est lancé.',
          accepted: an('1881'),
          traps: [
            { text: '1882', why: 'La ligne 3 dit un an avant.' },
            { text: '1883', why: 'Il faut enlever un an, pas en ajouter.' },
          ],
          indice: 'Sers-toi de la ligne 3.',
          etapes: ['Lis l’année de la ligne 3.', 'Enlève le temps indiqué.'],
        },
      ],
    },
    {
      title: 'Deux assemblées en désaccord',
      lines: [
        'Les députés adoptent en 1919 un texte pour le vote des femmes.',
        'Trois ans plus tard, l’autre assemblée refuse de l’examiner.',
        'Les femmes doivent encore attendre.',
      ],
      qs: [
        {
          ...P.senat1922,
          q: 'Écris le nom de l’assemblée qui refuse.',
          accepted: SENAT,
          traps: [
            { text: 'Chambre des députés', why: 'La ligne 1 montre que les députés disent oui.' },
            { text: 'mairie', why: 'La mairie ne vote pas les lois.' },
          ],
          indice: 'Son nom commence par « S ».',
          etapes: [
            'Relis la ligne 2 : « l’autre assemblée ».',
            'Pense à l’assemblée qui fait les lois avec les députés.',
          ],
        },
        {
          ...P.senat1922,
          q: 'Calcule : écris l’année de ce refus.',
          accepted: an('1922'),
          traps: [
            { text: '1916', why: 'Il faut ajouter les années, pas les enlever.' },
            { text: '1944', why: '1944 est l’année où les femmes obtiennent le droit de vote.' },
          ],
          indice: 'Sers-toi des lignes 1 et 2.',
          etapes: ['Lis l’année de la ligne 1.', 'Ajoute le temps indiqué par la ligne 2.'],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionCm2[] = [centenaire, ecole, democratie, vote];

/** Notion guidée du CM2 : mention de la classe et sources de la frise ajoutées au modèle commun. */
function skill(n: NotionCm2): Skill {
  const base = notionGuidee(n, SOURCE, CREDIT);
  const frise = n.frise.flatMap((r) => (r.source ? [r.source] : []));
  return {
    ...base,
    lesson: { ...base.lesson, source: PROGRAMME, sources: [...new Set([...(base.lesson.sources ?? []), ...frise])] },
  };
}

export const SKILLS: readonly Skill[] = NOTIONS.map(skill);
