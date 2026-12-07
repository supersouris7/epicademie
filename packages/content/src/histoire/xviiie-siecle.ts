import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';
import { PREUVES as P } from './xviiie-siecle-sources.ts';

/**
 * 4e, thème 1 « Le XVIIIe siècle : expansions, Lumières et révolutions » (lot hi-4e-01, repassé par rp-hi-4e-01). Les
 * faits sont dans `xviiie-siecle-sources.ts` avec leur citation exacte ; les textes à lire du niveau 5 sont écrits pour
 * l'exercice.
 */

export const SOURCE_PROGRAMME = 'cycle4-2020';
const SOURCE_RESSOURCE = 'eduscol-4e-xviiie';

const PROGRAMME = 'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020), histoire, classe de quatrième';

const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de quatrième.';

/** Repère daté de la remise en ordre (niveau 3), du plus ancien au plus récent. */
type Repere = Preuve & { readonly label: string; readonly date: string };

export interface NotionXviii extends NotionGuidee {
  readonly frise: readonly Repere[];
}

/** Remise en ordre : les repères de la frise et leurs dates, données dans la bulle réponse. */
const ordre = (frise: readonly Repere[], indice: string, etapes: readonly [string, string]) => ({
  reperes: frise.map((r) => r.label),
  reponse: frise.map((r) => r.date).join(' → '),
  indice,
  etapes,
});

// ——— Notion 1 : bourgeoisies marchandes, négoces, traites négrières et esclavage ———

const FRISE_NEGOCES: readonly Repere[] = [
  { ...P.colbert, label: 'Colbert crée la Compagnie des Indes orientales', date: '1664' },
  { ...P.codeDate, label: 'Le Code noir s’applique aux Antilles', date: '1685' },
  { ...P.montesquieuEsclavage, label: 'Montesquieu critique l’esclavage', date: '1748' },
  { ...P.traiteParis, label: 'Au traité de Paris, la France abandonne le Canada', date: '1763' },
  { ...P.societe, label: 'Une société pour l’abolition est créée en France', date: '1788' },
  { ...P.saintDomingue, label: 'Révolte des esclaves de Saint-Domingue', date: '1791' },
];

const negoces: NotionXviii = {
  id: 'h4-negoces-traites',
  title: 'Négoces, traites négrières et esclavage au XVIIIe siècle',
  memo: [
    'Au XVIIIe siècle, une **bourgeoisie** de **négociants** et d’**armateurs** s’enrichit dans les ports, comme Nantes ou Bordeaux.',
    'La **traite négrière** déporte des **captifs** africains vers les **plantations** : c’est un maillon du **commerce triangulaire**, distinct du commerce **en droiture** ; la **traite orientale** est plus ancienne.',
    'Le **Code noir** (1685) traite l’**esclave** comme un bien ; des voix le contestent et Saint-Domingue se révolte en 1791.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'En 1791, à Saint-Domingue, les esclaves se sont révoltés.',
    source: P.saintDomingue.source,
    citation: P.saintDomingue.quote,
  },
  frise: FRISE_NEGOCES,
  ordre: ordre(FRISE_NEGOCES, 'Commence par le ministre de Louis XIV, termine par la révolte.', [
    'Place d’abord les deux décisions liées à Colbert, au XVIIe siècle.',
    'Range ensuite la critique, le traité, la société, puis la révolte.',
  ]),
  faits: [
    {
      ...P.bourgeoisie,
      q: 'Sous l’Ancien Régime, qu’est-ce que la bourgeoisie ?',
      a: 'un groupe hors noblesse et clergé, qui ne travaille pas de ses mains',
      wrong: [
        {
          label: 'l’ensemble des paysans qui cultivent la terre',
          why: 'Les paysans vivent du travail de leurs mains.',
        },
        { label: 'les membres du clergé', why: 'La bourgeoisie est justement différente du clergé.' },
        { label: 'les familles nobles de la cour', why: 'La bourgeoisie est différente de la noblesse.' },
      ],
      gap: ['Sous l’Ancien Régime, la bourgeoisie est différente de la noblesse et du ', '.', ['clergé', 'clerge']],
      indice: 'Pense aux groupes qui composent la société.',
      etapes: [
        'Écarte d’abord ceux qui prient et ceux qui sont nobles.',
        'Rappelle-toi que le bourgeois n’est ni paysan ni artisan travaillant de ses mains.',
      ],
    },
    {
      ...P.negociant,
      q: 'Qu’est-ce qu’un négociant ?',
      a: 'une personne qui fait du commerce en gros',
      wrong: [
        { label: 'une personne qui cultive la terre d’un seigneur', why: 'C’est un paysan, pas un marchand.' },
        {
          label: 'un officier qui commande un navire de guerre',
          why: 'Un officier sert le roi : il ne fait pas le commerce.',
        },
        {
          label: 'un artisan qui vend ses seuls objets au détail',
          why: 'Le négociant vend en gros, à grande échelle.',
        },
      ],
      gap: [
        'Le grand marchand qui achète et vend en gros est un ',
        '.',
        ['négociant', 'negociant', 'grossiste', 'négociant en gros'],
      ],
      indice: 'Le mot ressemble à « négoce ».',
      etapes: [
        'Cherche le métier lié au commerce en grandes quantités.',
        'Retiens que ce marchand vend en gros, souvent loin de chez lui.',
      ],
    },
    {
      ...P.armateur,
      q: 'Que fait un armateur ?',
      a: 'il équipe un ou plusieurs navires',
      wrong: [
        {
          label: 'il fabrique des armes pour l’armée',
          why: 'Le mot ne désigne pas un fabricant d’armes : il s’agit de navires.',
        },
        { label: 'il juge les marins en mer', why: 'Juger les marins n’est pas son rôle.' },
        {
          label: 'il cultive la canne à sucre',
          why: 'La canne se cultive dans les plantations, pas à bord des navires.',
        },
      ],
      gap: ['Celui qui équipe un ou plusieurs navires est un ', '.', ['armateur']],
      indice: 'Son activité se prépare dans un port.',
      etapes: [
        'Imagine un port : cherche qui prépare le départ des bateaux.',
        'Pense à celui qui fournit au navire ce qu’il faut pour partir.',
      ],
    },
    {
      ...P.ports,
      q: 'Quelles villes sont des ports enrichis par le commerce maritime au XVIIIe siècle ?',
      a: 'Nantes et Bordeaux',
      wrong: [
        { label: 'Lyon et Dijon', why: 'Ces villes sont à l’intérieur des terres, loin de l’océan.' },
        { label: 'Strasbourg et Reims', why: 'Ce sont des villes de l’est, éloignées de l’océan.' },
        { label: 'Toulouse et Clermont', why: 'Ces villes ne sont pas des ports de mer.' },
      ],
      gap: ['Sur la façade atlantique, Nantes, La Rochelle, Rouen et ', ' s’enrichissent.', ['Bordeaux']],
      indice: 'Pense aux villes tournées vers l’océan Atlantique.',
      etapes: [
        'Regarde une carte dans ta tête : cherche les villes liées à l’océan.',
        'Écarte les villes de l’intérieur : un grand port reçoit des navires.',
      ],
    },
    {
      ...P.triangle,
      q: 'Comment appelle-t-on le commerce qui relie l’Europe, l’Afrique de l’Ouest et l’Amérique ?',
      a: 'le commerce triangulaire',
      wrong: [
        {
          label: 'le commerce « en droiture »',
          why: 'En droiture, on va directement entre la France et la colonie, sans traite.',
        },
        { label: 'la route de la soie', why: 'La route de la soie relie l’Europe et l’Asie.' },
        { label: 'le cabotage', why: 'Le cabotage longe les côtes, de port en port.' },
      ],
      gap: ['Le commerce reliant l’Europe, l’Afrique de l’Ouest et l’Amérique est dit ', '.', ['triangulaire']],
      indice: 'Trace les trois étapes sur une carte.',
      etapes: [
        'Relie sur une carte l’Europe, l’Afrique de l’Ouest et l’Amérique.',
        'Observe la forme dessinée par ces trois côtés : elle donne son nom.',
      ],
    },
    {
      ...P.droiture,
      q: 'Comment se fait la majorité des échanges entre la France et ses colonies ?',
      a: 'par le commerce « en droiture », sans traite',
      wrong: [
        {
          label: 'par le commerce triangulaire seulement',
          why: 'La traite existe, mais la majorité des échanges se fait en droiture.',
        },
        {
          label: 'par des caravanes à travers l’Asie',
          why: 'Les colonies sont outre-mer : on les rejoint par la mer.',
        },
        { label: 'par des convois terrestres en Europe', why: 'Aucune route terrestre ne mène aux Antilles.' },
      ],
      gap: ['La majorité des échanges avec les colonies se fait en ', ', sans traite.', ['droiture']],
      indice: 'Pense à un trajet direct.',
      etapes: [
        'Cherche le trajet le plus direct entre la France et une colonie.',
        'Souviens-toi que son nom évoque la ligne droite.',
      ],
    },
    {
      ...P.plantation,
      q: 'Quels produits font grandir l’économie de plantation ?',
      a: 'le sucre, le cacao, le café et le tabac',
      wrong: [
        { label: 'le blé, l’orge et le seigle', why: 'Ce sont des céréales cultivées en Europe.' },
        { label: 'le charbon, le fer et l’acier', why: 'Ils viennent des mines et des forges, pas des plantations.' },
        {
          label: 'la soie, la porcelaine et le thé',
          why: 'Ces produits sont liés à l’Asie, pas aux plantations étudiées ici.',
        },
      ],
      gap: ['Dans les Caraïbes, la culture de la canne à ', ' réclame beaucoup de main-d’œuvre.', ['sucre']],
      indice: 'Pense aux denrées venues des îles.',
      etapes: [
        'Cherche des cultures de pays chauds, vendues ensuite en Europe.',
        'Écarte les céréales et les produits des mines.',
      ],
    },
    {
      ...P.codeNoir,
      q: 'Comment le Code noir considère-t-il la personne mise en esclavage ?',
      a: 'comme un bien qu’un maître peut acquérir',
      wrong: [
        {
          label: 'comme un citoyen égal en droits',
          why: 'L’égalité en droits est contraire à ce que fait le Code noir.',
        },
        { label: 'comme un ouvrier salarié libre', why: 'Un salarié est payé et peut partir : pas un esclave.' },
        {
          label: 'comme un apprenti libre après sa formation',
          why: 'L’esclave appartient à un maître : rien ne lui promet la liberté.',
        },
      ],
      gap: [
        'Le Code noir traite l’esclave comme un ',
        ' qu’un maître peut acquérir.',
        ['bien', 'bien meuble', 'meuble', 'objet'],
      ],
      indice: 'Pense à ce qu’un maître peut acheter.',
      etapes: [
        'Rappelle-toi que ce texte organise l’esclavage dans les colonies.',
        'Repère qu’il range la personne parmi les choses que l’on possède.',
      ],
    },
    {
      ...P.orientale,
      q: 'Quelle traite, plus ancienne que la traite occidentale, commence au VIIe siècle ?',
      a: 'la traite orientale',
      wrong: [
        { label: 'la traite atlantique', why: 'La traite atlantique est liée aux Européens et commence plus tard.' },
        { label: 'le commerce en droiture', why: 'Le commerce en droiture ne comporte pas de traite.' },
        { label: 'le commerce triangulaire', why: 'Il est lié à la traite occidentale, la plus récente des deux.' },
      ],
      gap: [
        'La traite ',
        ', plus ancienne, commence au VIIe siècle.',
        ['orientale', 'arabo-musulmane', 'arabe', 'musulmane'],
      ],
      indice: 'Pense au contraire de « occidentale ».',
      etapes: [
        'Compare les deux traites : l’une est occidentale, l’autre plus ancienne.',
        'Cherche le point cardinal opposé à l’ouest, sous forme d’adjectif.',
      ],
    },
  ],
  paires3: [
    ['Négociant', 'marchand qui vend en gros'],
    ['Armateur', 'équipe des navires'],
    ['Plantation', 'grand domaine agricole des colonies'],
  ],
  paires5: [
    ['Commerce triangulaire', 'Europe, Afrique, Amérique'],
    ['Commerce « en droiture »', 'trajet direct, sans traite'],
    ['Code noir', 'l’esclave traité en bien'],
    ['Montesquieu', 'critique de l’esclavage en 1748'],
    ['Saint-Domingue', 'révolte de 1791'],
  ],
  libres: [
    {
      ...P.colbert,
      q: 'Écris le nom du ministre qui crée la Compagnie des Indes orientales en 1664.',
      accepted: ['Colbert', 'Jean-Baptiste Colbert'],
      traps: [
        { text: 'Turgot', why: 'Turgot est un ministre bien plus tardif.' },
        { text: 'Richelieu', why: 'Richelieu est un ministre plus ancien que cette compagnie.' },
      ],
      indice: 'Il sert Louis XIV.',
      etapes: [
        'Repère la date : 1664 est sous le règne de Louis XIV.',
        'Cherche le grand ministre de ce roi, lié aussi au Code noir.',
      ],
    },
    {
      ...P.triangle,
      q: 'Écris l’adjectif qui désigne le commerce entre l’Europe, l’Afrique de l’Ouest et l’Amérique.',
      accepted: ['triangulaire', 'commerce triangulaire', 'le commerce triangulaire'],
      traps: [
        { text: 'en droiture', why: 'Le commerce en droiture ne passe pas par l’Afrique.' },
        { text: 'oriental', why: 'La traite orientale est une autre traite, plus ancienne.' },
      ],
      indice: 'Compte les étapes du voyage.',
      etapes: ['Compte les régions reliées : il y en a trois.', 'Associe ces trois points à une figure de géométrie.'],
    },
    {
      ...P.negoce,
      q: 'Écris le nom, de la famille de « négociant », qui désigne un commerce important, surtout en gros.',
      accepted: ['négoce', 'negoce', 'le négoce', 'le negoce', 'du négoce', 'du negoce', 'un négoce', 'un negoce'],
      traps: [
        { text: 'cabotage', why: 'Le cabotage est une navigation le long des côtes.' },
        { text: 'artisanat', why: 'L’artisanat fabrique des objets : ce n’est pas le commerce de gros.' },
      ],
      indice: 'Raccourcis le mot « négociant ».',
      etapes: ['Pars du mot « négociant », qui désigne la personne.', 'Cherche le nom de son activité, plus court.'],
    },
    {
      ...P.saintDomingue,
      q: 'Écris le nom de la colonie où les esclaves se révoltent en 1791.',
      accepted: ['Saint-Domingue', 'Saint Domingue', 'à Saint-Domingue'],
      traps: [
        { text: 'Canada', why: 'La France abandonne le Canada au traité de Paris de 1763.' },
        { text: 'Louisiane', why: 'La révolte de 1791 n’a pas lieu en Louisiane.' },
      ],
      indice: 'C’est une colonie des Antilles.',
      etapes: ['Cherche une île des Antilles dirigée par la France.', 'Repère que son nom commence par « Saint ».'],
    },
  ],
  docs: [
    {
      title: 'Le registre d’un armateur',
      lines: [
        'Un registre fictif d’un port de l’Atlantique note le départ d’un navire.',
        '« Nous embarquons des tissus et des outils pour la côte d’Afrique. »',
        '« Là, nous les échangerons contre des captifs, conduits de force aux Antilles. »',
        '« Au retour, la cale sera chargée de sucre et de café. »',
      ],
      qs: [
        {
          ...P.triangle,
          q: 'Écris le nom du commerce que ce navire pratique.',
          accepted: ['commerce triangulaire', 'le commerce triangulaire', 'triangulaire', 'un commerce triangulaire'],
          traps: [
            { text: 'commerce en droiture', why: 'Le navire passe par l’Afrique et y prend des captifs.' },
            { text: 'route de la soie', why: 'Le navire va en Afrique puis aux Antilles, pas en Asie.' },
          ],
          indice: 'Compte les étapes du voyage.',
          etapes: [
            'Relis les lignes 2 à 4 et note chaque région visitée.',
            'Relie ces trois régions : pense à la figure obtenue.',
          ],
        },
        {
          ...P.negociant,
          q: 'La cargaison est ensuite vendue en gros. Écris le nom du marchand qui fait ce commerce.',
          accepted: [
            'négociant',
            'negociant',
            'grossiste',
            'un négociant',
            'un negociant',
            'un grossiste',
            'le négociant',
            'le negociant',
            'le grossiste',
            'marchand en gros',
            'un marchand en gros',
            'commerçant en gros',
            'un commerçant en gros',
          ],
          traps: [
            { text: 'armateur', why: 'L’armateur équipe le navire : ici, on demande qui vend en gros.' },
            { text: 'artisan', why: 'L’artisan fabrique des objets : il ne vend pas en gros.' },
          ],
          indice: 'Le mot ressemble à « négoce ».',
          etapes: [
            'Distingue celui qui équipe le navire de celui qui vend.',
            'Cherche le mot qui désigne un marchand en gros.',
          ],
        },
      ],
    },
    {
      title: 'Une discussion dans un salon',
      lines: [
        'Dans un salon fictif, deux invités débattent du commerce des colonies.',
        'Le premier dit : « Sans la traite, les ports seraient ruinés ! »',
        'La seconde répond : « Une personne ne peut pas être un bien que l’on achète. »',
        'Elle cite un auteur qui, dans L’Esprit des lois, critique l’esclavage.',
      ],
      qs: [
        {
          ...P.montesquieuEsclavage,
          q: 'Écris le nom de l’auteur que la seconde invitée cite.',
          accepted: ['Montesquieu'],
          traps: [
            { text: 'Colbert', why: 'Colbert est un ministre : il n’a pas écrit L’Esprit des lois.' },
            { text: 'Voltaire', why: 'Voltaire est un auteur des Lumières, mais pas de ce livre.' },
          ],
          indice: 'Regarde le titre du livre cité.',
          etapes: ['Relis la ligne 4 et repère le titre du livre.', 'Rappelle-toi l’auteur de ce livre paru en 1748.'],
        },
        {
          ...P.codeNoir,
          q: 'La seconde invitée s’oppose à un texte de 1685. Écris son nom.',
          accepted: ['Code noir', 'le Code noir'],
          traps: [
            { text: 'Code civil', why: 'Le Code civil date de 1804.' },
            { text: 'traité de Paris', why: 'Le traité de Paris date de 1763 et partage des territoires.' },
          ],
          indice: 'Ce texte organise l’esclavage.',
          etapes: [
            'Relis la ligne 3 : une personne y est refusée comme « bien ».',
            'Cherche le texte royal qui fait de l’esclave un bien.',
          ],
        },
      ],
    },
    {
      title: 'Le bilan d’un siècle',
      lines: [
        'Un cours fictif résume l’essor du grand commerce.',
        'Les ports se développent grâce aux échanges avec les colonies.',
        'Aux Antilles, des domaines agricoles produisent du sucre par le travail forcé.',
        'D’autres captifs avaient été emmenés, bien avant, vers le monde musulman.',
      ],
      qs: [
        {
          ...P.plantation,
          q: 'Écris le nom des grands domaines agricoles décrits à la ligne 3.',
          accepted: [
            'plantations',
            'plantation',
            'les plantations',
            'des plantations',
            'une plantation',
            'la plantation',
          ],
          traps: [
            { text: 'comptoirs', why: 'Un comptoir sert au commerce : ce n’est pas un domaine agricole.' },
            { text: 'manufactures', why: 'Une manufacture fabrique des objets, elle ne cultive pas.' },
          ],
          indice: 'On y cultive la canne à sucre.',
          etapes: ['Relis la ligne 3 : on y cultive la canne.', 'Cherche le mot de la famille de « planter ».'],
        },
        {
          ...P.orientale,
          q: 'Écris le nom de la traite évoquée à la dernière ligne.',
          accepted: [
            'traite orientale',
            'la traite orientale',
            'orientale',
            'traite arabo-musulmane',
            'la traite arabo-musulmane',
            'arabo-musulmane',
            'traite arabe',
            'la traite arabe',
          ],
          traps: [
            { text: 'traite atlantique', why: 'La traite atlantique mène des captifs vers les Amériques.' },
            { text: 'commerce en droiture', why: 'Le commerce en droiture ne comporte pas de traite.' },
          ],
          indice: 'Elle commence au VIIe siècle.',
          etapes: [
            'Repère la destination : le monde musulman, et non l’Amérique.',
            'Rappelle-toi la traite la plus ancienne, nommée d’après une direction.',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 2 : l’Europe des Lumières ———

const FRISE_LUMIERES: readonly Repere[] = [
  { ...P.montesquieuEsclavage, label: 'Parution de L’Esprit des lois', date: '1748' },
  { ...P.premierVolume, label: 'Premier volume de l’Encyclopédie', date: '1751' },
  { ...P.tolerance, label: 'Traité sur la tolérance de Voltaire', date: '1763' },
  { ...P.planches, label: 'Derniers volumes d’images de l’Encyclopédie', date: '1772' },
  { ...P.kant, label: 'Article de Kant sur les Lumières', date: '1784' },
];

const lumieres: NotionXviii = {
  id: 'h4-europe-lumieres',
  title: 'L’Europe des Lumières',
  memo: [
    'Les **Lumières** sont un mouvement européen : au nom de la **raison**, des **philosophes** critiquent les idées reçues et l’intolérance.',
    'Leurs idées circulent par les livres, les **académies**, les **salons** et l’**Encyclopédie**, malgré la **censure**.',
    'Certains souverains pratiquent le **despotisme éclairé** ; d’autres auteurs contestent l’**absolutisme** et veulent limiter le pouvoir ou le confier au peuple ; Montesquieu, Voltaire et Kant sont célèbres.',
  ],
  sens: {
    type: 'histoire',
    text: 'En 1784, Kant explique que la raison doit permettre à chacun de critiquer les idées reçues.',
    source: P.critique.source,
    citation: P.critique.quote,
  },
  frise: FRISE_LUMIERES,
  ordre: ordre(FRISE_LUMIERES, 'Commence par le livre de Montesquieu.', [
    'Place d’abord Montesquieu, puis le début de l’Encyclopédie.',
    'Range ensuite Voltaire, la fin de l’Encyclopédie et enfin Kant.',
  ]),
  faits: [
    {
      ...P.raison,
      q: 'Au temps des Lumières, à quoi veut-on désormais que tout soit conforme ?',
      a: 'à la raison',
      wrong: [
        { label: 'à la tradition', why: 'Les Lumières interrogent justement la tradition.' },
        { label: 'à la seule volonté du roi', why: 'Les Lumières critiquent le pouvoir sans limite.' },
        { label: 'à la coutume des ancêtres', why: 'La coutume est ce que les philosophes examinent.' },
      ],
      gap: ['Au temps des Lumières, on cherche ce qui est conforme à la ', '.', ['raison']],
      indice: 'Pense à l’outil qui permet de réfléchir.',
      etapes: ['Cherche ce qui permet à chacun de juger par lui-même.', 'Écarte ce qui oblige à obéir sans réfléchir.'],
    },
    {
      ...P.europe,
      q: 'Où les Lumières se développent-elles ?',
      a: 'dans toute l’Europe',
      wrong: [
        { label: 'seulement en France', why: 'Le mouvement dépasse largement la France.' },
        { label: 'seulement à la cour de Versailles', why: 'Les idées circulent bien au-delà de la cour.' },
        { label: 'seulement dans les colonies', why: 'Les idées circulent d’abord entre pays européens.' },
      ],
      gap: [
        'Les Lumières ne sont pas seulement françaises : c’est un mouvement ',
        '.',
        ['européen', 'europeen', 'de toute l’Europe'],
      ],
      indice: 'Pense aux pays voisins de la France.',
      etapes: [
        'Rappelle-toi les pays de Kant et de Frédéric II.',
        'Compare : le mouvement s’arrête-t-il aux frontières françaises ?',
      ],
    },
    {
      ...P.encyclopedie,
      q: 'Quel grand ouvrage, dirigé par Diderot et d’Alembert, diffuse les idées nouvelles ?',
      a: 'l’Encyclopédie',
      wrong: [
        { label: 'L’Esprit des lois', why: 'L’Esprit des lois est l’œuvre de Montesquieu.' },
        { label: 'le Code civil', why: 'Le Code civil date de 1804, après la Révolution.' },
        { label: 'le Traité sur la tolérance', why: 'Le Traité sur la tolérance est de Voltaire.' },
      ],
      gap: [
        'Diderot et d’Alembert dirigent l’',
        ', qui diffuse les idées nouvelles.',
        ['Encyclopédie', 'Encyclopedie'],
      ],
      indice: 'C’est un ouvrage en nombreux volumes.',
      etapes: [
        'Cherche un ouvrage en plusieurs volumes qui rassemble les savoirs.',
        'Écarte les livres écrits par un seul auteur.',
      ],
    },
    {
      ...P.interdiction,
      q: 'Que se passe-t-il pour les deux premiers volumes de l’Encyclopédie en 1752 ?',
      a: 'le Conseil du roi en interdit la diffusion',
      wrong: [
        { label: 'le roi les achète tous', why: 'Le pouvoir les interdit au lieu de les soutenir.' },
        { label: 'l’Église les traduit en latin', why: 'Rien de tel : le pouvoir s’oppose à leur diffusion.' },
        { label: 'ils sont perdus en mer', why: 'Le pouvoir en a interdit la diffusion.' },
      ],
      gap: [
        'En 1752, le Conseil du roi ',
        ' la diffusion des deux premiers volumes.',
        ['interdit', 'bloque', 'suspend', 'empêche', 'empeche', 'censure', 'arrête', 'arrete'],
      ],
      indice: 'Pense au rôle de la censure.',
      etapes: [
        'Demande-toi comment le pouvoir réagit à des idées qui le dérangent.',
        'Rappelle-toi le sens du mot « censure ».',
      ],
    },
    {
      ...P.lieux,
      q: 'Où les idées des Lumières sont-elles discutées ?',
      a: 'dans les salons et les académies',
      wrong: [
        {
          label: 'dans les seules campagnes isolées',
          why: 'Les idées passent surtout par les villes et les sociétés de pensée.',
        },
        {
          label: 'dans les plantations des colonies',
          why: 'Les plantations sont des domaines agricoles, pas des lieux de débat.',
        },
        {
          label: 'dans les seuls ateliers des métiers',
          why: 'Les ateliers servent à fabriquer, pas à débattre des idées.',
        },
      ],
      gap: ['Les réunions chez une personne, où l’on discute des idées, sont des ', '.', ['salons', 'salon']],
      indice: 'Pense aux lieux de conversation.',
      etapes: [
        'Cherche des lieux où des gens instruits se réunissent pour débattre.',
        'Écarte les lieux où l’on cultive ou fabrique.',
      ],
    },
    {
      ...P.despote,
      q: 'Quel roi de Prusse est un exemple de despote éclairé ?',
      a: 'Frédéric II',
      wrong: [
        { label: 'Louis XIV', why: 'Louis XIV est un roi de France.' },
        { label: 'Charles Quint', why: 'Charles Quint vit au XVIe siècle.' },
        { label: 'Soliman le Magnifique', why: 'Soliman dirige l’empire ottoman au XVIe siècle.' },
      ],
      gap: ['En Prusse, le roi ', ' II est un exemple de despote éclairé.', ['Frédéric', 'Frederic']],
      indice: 'Il règne à Berlin.',
      etapes: [
        'Repère le pays : on cherche un roi de Prusse.',
        'Écarte les rois de France et les princes du XVIe siècle.',
      ],
    },
    {
      ...P.montesquieuPouvoir,
      q: 'Que propose Montesquieu pour éviter un pouvoir sans frein ?',
      a: 'des pouvoirs qui se limitent entre eux',
      wrong: [
        { label: 'un roi qui décide de tout', why: 'Un pouvoir sans partage est ce qu’il veut éviter.' },
        { label: 'une armée qui gouverne le pays', why: 'Il ne propose pas la force des armes.' },
        { label: 'des négociants qui achètent les lois', why: 'L’argent n’est pas le remède qu’il propose.' },
      ],
      gap: [
        'Pour Montesquieu, il faut que le pouvoir ',
        ' le pouvoir.',
        ['arrête', 'arrete', 'limite', 'freine', 'contrôle', 'controle', 'modère', 'modere'],
      ],
      indice: 'Pense à l’équilibre entre les pouvoirs.',
      etapes: [
        'Rappelle-toi sa phrase : le pouvoir doit arrêter le pouvoir.',
        'Cherche la réponse qui partage le pouvoir pour le freiner.',
      ],
    },
    {
      ...P.calas,
      q: 'Jean Calas, un protestant, a été condamné à mort. Voltaire le croit innocent : que fait-il ?',
      a: 'il alerte l’opinion pour faire réviser le procès',
      wrong: [
        { label: 'il réclame une peine plus lourde', why: 'Voltaire défend au contraire l’innocence de Calas.' },
        { label: 'il juge lui-même le procès', why: 'Voltaire n’est pas juge : il s’adresse à l’opinion.' },
        { label: 'il demande qu’on oublie le jugement', why: 'Il veut au contraire que le procès soit revu.' },
      ],
      gap: [
        'Voltaire porte l’affaire Calas devant l’',
        ' pour obtenir la révision du procès.',
        ['opinion', 'opinion publique'],
      ],
      indice: 'Voltaire est un écrivain, pas un juge.',
      etapes: [
        'Demande-toi quelle arme possède un écrivain célèbre.',
        'Cherche à qui il s’adresse pour que le procès soit revu.',
      ],
    },
    {
      ...P.souverainete,
      q: 'Pour des auteurs des Lumières, où se trouve la source de tout pouvoir ?',
      a: 'dans le peuple',
      wrong: [
        { label: 'dans le roi seul', why: 'Un pouvoir réuni dans le seul roi est celui de la monarchie absolue.' },
        { label: 'dans les chefs religieux', why: 'Cette idée ne place pas le pouvoir dans la religion.' },
        { label: 'dans les grands négociants', why: 'La richesse n’est pas la source du pouvoir dans cette idée.' },
      ],
      gap: ['Selon cette idée de la souveraineté, la source de tout pouvoir est dans le ', '.', ['peuple']],
      indice: 'Pense à ceux qui sont gouvernés.',
      etapes: [
        'Rappelle-toi que cette idée conteste le pouvoir du roi seul.',
        'Cherche qui devient alors le véritable maître du pouvoir.',
      ],
    },
  ],
  paires3: [
    ['Montesquieu', 'limiter le pouvoir par le pouvoir'],
    ['Diderot', 'l’Encyclopédie'],
    ['Frédéric II', 'roi de Prusse'],
  ],
  paires5: [
    ['Voltaire', 'défense de Calas'],
    ['Kant', 'article de 1784 sur les Lumières'],
    ['Catherine II', 'Saint-Pétersbourg'],
    ['Joseph II', 'Vienne'],
    ['Censure', 'contrôle de ce qui est publié'],
  ],
  libres: [
    {
      ...P.despotisme,
      q: 'Écris l’expression, en deux mots, pour le pouvoir de souverains inspirés par les Lumières.',
      accepted: [
        'despotisme éclairé',
        'despotisme eclaire',
        'le despotisme éclairé',
        'le despotisme eclaire',
        'un despotisme éclairé',
        'un despotisme eclaire',
        'absolutisme éclairé',
        'absolutisme eclaire',
        'l’absolutisme éclairé',
        'l’absolutisme eclaire',
      ],
      traps: [
        { text: 'monarchie absolue', why: 'Cette expression ne dit pas que le souverain s’inspire des Lumières.' },
        { text: 'démocratie', why: 'En démocratie, le peuple gouverne : ici, le souverain garde le pouvoir.' },
      ],
      indice: 'Le souverain garde tout son pouvoir.',
      etapes: ['Cherche un premier mot de la famille de « despote ».', 'Ajoute un adjectif lié à la lumière.'],
    },
    {
      ...P.tolerance,
      q: 'Écris le nom de l’écrivain qui publie le Traité sur la tolérance en 1763.',
      accepted: ['Voltaire'],
      traps: [
        { text: 'Montesquieu', why: 'Montesquieu publie L’Esprit des lois en 1748.' },
        { text: 'Diderot', why: 'Diderot dirige l’Encyclopédie.' },
      ],
      indice: 'Il a défendu Calas.',
      etapes: ['Rappelle-toi l’affaire Calas.', 'Cherche l’écrivain qui a défendu ce protestant.'],
    },
    {
      ...P.encyclopedie,
      q: 'Écris le nom du savant qui dirige l’Encyclopédie avec Diderot.',
      accepted: [
        'd’Alembert',
        "d'Alembert",
        'Alembert',
        'Jean le Rond d’Alembert',
        "Jean le Rond d'Alembert",
        'Jean d’Alembert',
      ],
      traps: [
        { text: 'Voltaire', why: 'Voltaire est un auteur des Lumières, mais il ne dirige pas cet ouvrage.' },
        { text: 'Kant', why: 'Kant est un philosophe allemand.' },
      ],
      indice: 'Ce savant partage la direction de l’ouvrage.',
      etapes: [
        'Pense au duo qui dirige l’ouvrage.',
        'Cherche le second nom, qui commence par la lettre A après « d’ ».',
      ],
    },
    {
      ...P.montesquieuEsclavage,
      q: 'Écris le nom de l’auteur de L’Esprit des lois, paru en 1748.',
      accepted: ['Montesquieu'],
      traps: [
        { text: 'Rousseau', why: 'Rousseau est un autre auteur des Lumières.' },
        { text: 'Voltaire', why: 'Voltaire écrit notamment le Traité sur la tolérance.' },
      ],
      indice: 'Il veut que le pouvoir arrête le pouvoir.',
      etapes: [
        'Rappelle-toi qui veut limiter le pouvoir par le pouvoir.',
        'Cherche l’auteur qui critique aussi l’esclavage dans ce livre.',
      ],
    },
  ],
  docs: [
    {
      title: 'La lettre d’une lectrice',
      lines: [
        'Dans une lettre fictive, une lectrice écrit à une amie.',
        '« Nous nous réunissons chez une hôtesse qui reçoit des savants et des écrivains. »',
        '« On y lit les volumes de Diderot, que le Conseil du roi a voulu arrêter. »',
        '« Chacun discute, et aucun argument n’est accepté sans examen. »',
      ],
      qs: [
        {
          ...P.salons,
          q: 'Écris le nom donné à ce type de réunion.',
          accepted: ['salon', 'salons', 'un salon', 'le salon', 'des salons', 'les salons'],
          traps: [
            { text: 'académie', why: 'Une académie est une société officielle, pas une réunion chez une hôtesse.' },
            { text: 'loge', why: 'Une loge est celle des francs-maçons, pas une réunion chez une hôtesse.' },
          ],
          indice: 'La réunion se tient chez quelqu’un.',
          etapes: [
            'Relis la ligne 2 et repère le lieu de la réunion.',
            'Cherche le nom qui désigne aussi une pièce où l’on reçoit.',
          ],
        },
        {
          ...P.interdiction,
          q: 'Écris le nom du contrôle par lequel le pouvoir arrête un livre.',
          accepted: ['censure', 'la censure', 'une censure'],
          traps: [
            { text: 'tolérance', why: 'La tolérance accepte les idées différentes : ici, on les bloque.' },
            { text: 'critique', why: 'La critique discute une idée, elle ne l’interdit pas.' },
          ],
          indice: 'Ce mot désigne une interdiction de publier.',
          etapes: [
            'Relis la ligne 3 : le pouvoir veut arrêter l’ouvrage.',
            'Cherche le nom du contrôle qui interdit des textes.',
          ],
        },
      ],
    },
    {
      title: 'Deux manières de gouverner',
      lines: [
        'Un résumé fictif compare deux avis.',
        'A : « Un roi instruit par les philosophes doit réformer son pays, sans partager son pouvoir. »',
        'B : « Il faut répartir les pouvoirs, pour que chacun puisse arrêter les autres. »',
        'Les deux discutent de la bonne manière de gouverner.',
      ],
      qs: [
        {
          ...P.limite,
          q: 'Écris l’expression qui correspond à l’avis A.',
          accepted: [
            'despotisme éclairé',
            'despotisme eclaire',
            'le despotisme éclairé',
            'le despotisme eclaire',
            'au despotisme éclairé',
            'au despotisme eclaire',
            'un despotisme éclairé',
            'un despotisme eclaire',
            'absolutisme éclairé',
            'absolutisme eclaire',
            'l’absolutisme éclairé',
            'l’absolutisme eclaire',
          ],
          traps: [
            { text: 'souveraineté du peuple', why: 'Dans l’avis A, le roi garde le pouvoir.' },
            { text: 'séparation des pouvoirs', why: 'La répartition des pouvoirs est l’avis B.' },
          ],
          indice: 'Le roi garde tout, mais il s’inspire des philosophes.',
          etapes: [
            'Relis la ligne 2 : qui garde le pouvoir ?',
            'Associe ce roi instruit à une expression en deux mots.',
          ],
        },
        {
          ...P.montesquieuPouvoir,
          q: 'Écris le nom de l’auteur qui défend l’idée de l’avis B.',
          accepted: ['Montesquieu'],
          traps: [
            { text: 'Frédéric II', why: 'Frédéric II est un souverain qui garde le pouvoir.' },
            { text: 'Voltaire', why: 'Voltaire est surtout connu ici pour sa défense de la tolérance.' },
          ],
          indice: 'Il a écrit L’Esprit des lois.',
          etapes: [
            'Relis la ligne 3 : les pouvoirs se freinent.',
            'Rappelle-toi l’auteur de cette idée dans L’Esprit des lois.',
          ],
        },
      ],
    },
    {
      title: 'Un philosophe allemand',
      lines: [
        'Une fiche fictive présente un article paru en 1784.',
        'Son auteur est un philosophe allemand.',
        'Selon lui, chacun doit pouvoir critiquer les idées reçues.',
        'Il fait confiance à la capacité de réfléchir de chaque personne.',
      ],
      qs: [
        {
          ...P.critique,
          q: 'Écris le nom de cet auteur.',
          accepted: ['Kant', 'Emmanuel Kant', 'Immanuel Kant'],
          traps: [
            { text: 'Voltaire', why: 'Voltaire est un auteur français.' },
            { text: 'Montesquieu', why: 'Montesquieu est un auteur français.' },
          ],
          indice: 'Il répond à la question « Qu’est-ce que les Lumières ? ».',
          etapes: [
            'Repère les indices : un Allemand, un article, 1784.',
            'Rappelle-toi qui répond alors à « Qu’est-ce que les Lumières ? ».',
          ],
        },
        {
          ...P.raison,
          q: 'Écris le mot qui désigne la capacité évoquée à la dernière ligne.',
          accepted: ['raison', 'la raison'],
          traps: [
            { text: 'tradition', why: 'La tradition est ce que l’on reçoit, pas la faculté de réfléchir.' },
            { text: 'foi', why: 'La foi est une croyance : le texte parle de réfléchir.' },
          ],
          indice: 'Les Lumières en font leur outil principal.',
          etapes: [
            'Relis la ligne 4 : il s’agit de réfléchir.',
            'Cherche le mot que les Lumières opposent aux idées reçues.',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 3 : la Révolution française et l’Empire ———

const FRISE_REVOLUTION: readonly Repere[] = [
  { ...P.bastille, label: 'Révolte du peuple parisien', date: '14 juillet 1789' },
  { ...P.republique, label: 'Mise en place de la Première République', date: 'septembre 1792' },
  { ...P.execution, label: 'Exécution de Louis XVI', date: '1793' },
  { ...P.brumaire, label: 'Coup d’État de Bonaparte', date: '1799' },
  { ...P.empire, label: 'Établissement de l’Empire', date: '1804' },
  { ...P.domination, label: 'Fin de la domination de Napoléon sur l’Europe', date: '1814-1815' },
];

const revolution: NotionXviii = {
  id: 'h4-revolution-empire',
  title: 'La Révolution française et l’Empire',
  memo: [
    'En 1789, la **Révolution** abolit les **privilèges** ; elle proclame l’égalité devant la loi, les libertés et la **souveraineté nationale**.',
    'La **République** naît en 1792, le roi est exécuté en 1793 ; puis viennent la **Terreur** et le **coup d’État** de Bonaparte (1799).',
    'Empereur en 1804, Napoléon réforme la France (**Code civil**, **préfets**) et marque l’Europe, mais limite les libertés ; l’esclavage, aboli en 1794, est rétabli en 1802.',
  ],
  sens: {
    type: 'histoire',
    text: 'En 1804, le Code civil unifie le droit français selon l’égalité des citoyens devant la loi.',
    source: P.codeCivil.source,
    citation: P.codeCivil.quote,
  },
  frise: FRISE_REVOLUTION,
  ordre: ordre(FRISE_REVOLUTION, 'Commence par la révolte de 1789.', [
    'Place d’abord la révolte, puis la République et la mort du roi.',
    'Range ensuite le coup d’État, l’Empire, puis sa chute.',
  ]),
  faits: [
    {
      ...P.privileges,
      q: 'Qu’est-ce qui est aboli lors de la nuit du 4 août 1789 ?',
      a: 'les privilèges',
      wrong: [
        { label: 'la République', why: 'La République n’existe pas encore en 1789.' },
        { label: 'les préfets', why: 'Les préfets sont créés plus tard, sous Bonaparte.' },
        { label: 'le Code civil', why: 'Le Code civil date de 1804.' },
      ],
      gap: ['La nuit du 4 août 1789, on abolit les ', '.', ['privilèges', 'privileges']],
      indice: 'Pense aux avantages réservés à certains.',
      etapes: [
        'Rappelle-toi que cette nuit établit l’égalité devant la loi.',
        'Cherche ce qui donnait des avantages à certains groupes.',
      ],
    },
    {
      ...P.declaration,
      q: 'Quel texte est adopté le 26 août 1789 ?',
      a: 'la Déclaration des droits de l’homme et du citoyen',
      wrong: [
        { label: 'le Code civil', why: 'Le Code civil est promulgué en 1804.' },
        { label: 'le Code noir', why: 'Le Code noir date de 1685.' },
        {
          label: 'la Déclaration des droits de la femme et de la citoyenne',
          why: 'Olympe de Gouges la publie en 1791.',
        },
      ],
      gap: ['La Déclaration des droits de l’homme et du ', ' est adoptée le 26 août 1789.', ['citoyen']],
      indice: 'Ce texte affirme des droits.',
      etapes: ['Repère la date : août 1789, au début de la Révolution.', 'Écarte les textes de 1685, 1791 et 1804.'],
    },
    {
      ...P.principes,
      q: 'Lequel de ces principes est proclamé en 1789 ?',
      a: 'la souveraineté nationale',
      wrong: [
        { label: 'le droit divin du roi', why: 'La monarchie de droit divin appartient à l’Ancien Régime.' },
        { label: 'les privilèges de naissance', why: 'Ils sont justement abolis.' },
        { label: 'le pouvoir sans limites du roi', why: 'La Révolution rompt avec ce pouvoir.' },
      ],
      gap: ['En 1789 est proclamée la souveraineté ', ' : le pouvoir vient de la Nation.', ['nationale']],
      indice: 'Pense à qui détient le pouvoir après 1789.',
      etapes: [
        'Écarte tout ce qui appartient à l’Ancien Régime.',
        'Cherche le principe qui donne le pouvoir à la Nation.',
      ],
    },
    {
      ...P.execution,
      q: 'Quand Louis XVI est-il exécuté ?',
      a: 'le 21 janvier 1793',
      wrong: [
        { label: 'le 14 juillet 1789', why: 'C’est la révolte du peuple parisien.' },
        { label: 'le 9 novembre 1799', why: 'C’est le coup d’État de Bonaparte.' },
        { label: 'le 26 août 1789', why: 'C’est la date de la Déclaration des droits.' },
      ],
      gap: ['Louis XVI est exécuté le 21 janvier ', '.', ['1793']],
      indice: 'La République existe déjà.',
      etapes: [
        'Rappelle-toi que le roi est jugé après la naissance de la République.',
        'Cherche une date juste après septembre 1792.',
      ],
    },
    {
      ...P.terreur,
      q: 'Comment appelle-t-on le régime de Robespierre, marqué par de nombreuses condamnations à mort ?',
      a: 'la Terreur',
      wrong: [
        { label: 'le Consulat', why: 'Le Consulat commence après le coup d’État de 1799.' },
        { label: 'la Fronde', why: 'La Fronde est une révolte du XVIIe siècle.' },
        { label: 'l’Ancien Régime', why: 'L’Ancien Régime précède la Révolution.' },
      ],
      gap: ['Le régime de répression de Robespierre est appelé la ', '.', ['Terreur']],
      indice: 'Le nom évoque une très grande peur.',
      etapes: ['Pense à une période où la peur domine.', 'Écarte les noms qui désignent une autre époque.'],
    },
    {
      ...P.brumaire,
      q: 'Comment Bonaparte prend-il le pouvoir le 9 novembre 1799 ?',
      a: 'par un coup d’État',
      wrong: [
        { label: 'par une élection au suffrage universel', why: 'Il ne prend pas le pouvoir par une élection.' },
        { label: 'par un héritage royal', why: 'Bonaparte n’hérite pas d’un trône.' },
        { label: 'par un vote des états généraux', why: 'Les états généraux appartiennent à 1789.' },
      ],
      gap: ['Le 9 novembre 1799, Bonaparte prend le pouvoir par un coup d’', '.', ['État', 'Etat']],
      indice: 'Il ne respecte pas les règles prévues.',
      etapes: [
        'Demande-toi s’il suit les règles pour prendre le pouvoir.',
        'Cherche l’expression qui désigne une prise du pouvoir par la force.',
      ],
    },
    {
      ...P.codeCivil,
      q: 'Quel texte de 1804 unifie le droit français selon l’égalité devant la loi ?',
      a: 'le Code civil',
      wrong: [
        { label: 'le Code noir', why: 'Le Code noir date de 1685 et concerne l’esclavage.' },
        { label: 'la Constitution civile du clergé', why: 'Ce texte organise l’Église pendant la Révolution.' },
        { label: 'l’édit de Nantes', why: 'L’édit de Nantes date de 1598.' },
      ],
      gap: ['En 1804, le Code ', ' unifie le droit français.', ['civil', 'Napoléon', 'Napoleon']],
      indice: 'Ce texte rassemble les règles du droit.',
      etapes: ['Repère la date : 1804, sous Napoléon.', 'Écarte les textes plus anciens que la Révolution.'],
    },
    {
      ...P.rayonnement,
      q: 'Quel effet les réformes de la Révolution puis de Napoléon ont-elles hors de France ?',
      a: 'elles influencent d’autres pays d’Europe',
      wrong: [
        { label: 'elles restent inconnues hors de France', why: 'Les réformes circulent en Europe.' },
        { label: 'elles rétablissent partout les privilèges', why: 'Elles les remettent au contraire en cause.' },
        { label: 'elles ne concernent que l’Asie', why: 'Elles touchent l’Europe.' },
      ],
      gap: ['Les réformes de la Révolution puis de Napoléon influencent une grande partie de l’', '.', ['Europe']],
      indice: 'Pense aux pays voisins et aux guerres.',
      etapes: [
        'Rappelle-toi que les armées françaises traversent de nombreux pays.',
        'Demande-toi si les idées s’arrêtent aux frontières.',
      ],
    },
    {
      ...P.esclavage,
      q: 'Que devient l’esclavage dans les colonies françaises en 1794 puis en 1802 ?',
      a: 'aboli en 1794, puis rétabli en 1802',
      wrong: [
        { label: 'rétabli en 1794, puis aboli en 1802', why: 'C’est l’inverse : la Convention l’abolit d’abord.' },
        {
          label: 'aboli en 1794 pour toujours',
          why: 'Il est rétabli en 1802 : l’abolition définitive vient plus tard.',
        },
        { label: 'jamais remis en cause', why: 'La Convention l’abolit en 1794.' },
      ],
      gap: [
        'La Convention abolit l’esclavage en 1794 ; sous Napoléon, il est ',
        ' en 1802.',
        ['rétabli', 'retabli', 'restauré', 'restaure', 'réinstauré', 'reinstaure'],
      ],
      indice: 'L’histoire de l’abolition fait un retour en arrière.',
      etapes: ['Sépare les deux dates et les deux pouvoirs.', 'Souviens-toi que la décision de 1794 ne dure pas.'],
    },
  ],
  paires3: [
    ['4 août 1789', 'fin des privilèges'],
    ['26 août 1789', 'Déclaration des droits'],
    ['1804', 'début de l’Empire'],
  ],
  paires5: [
    ['14 juillet 1789', 'révolte du peuple parisien'],
    ['21 janvier 1793', 'exécution de Louis XVI'],
    ['9 novembre 1799', 'coup d’État de Bonaparte'],
    ['Code civil', 'unification du droit'],
    ['Préfets', 'l’État dans les départements'],
  ],
  libres: [
    {
      ...P.privileges,
      q: 'Écris ce que l’on abolit dans la nuit du 4 août 1789.',
      accepted: ['privilèges', 'privileges', 'les privilèges', 'les privileges', 'des privilèges', 'des privileges'],
      traps: [
        { text: 'préfets', why: 'Les préfets sont créés sous Bonaparte.' },
        { text: 'impôts', why: 'On demande les avantages réservés à certains, pas les impôts.' },
      ],
      indice: 'Ce sont des avantages réservés à certains.',
      etapes: [
        'Rappelle-toi que cette nuit établit l’égalité devant la loi.',
        'Cherche le mot qui désigne des avantages réservés.',
      ],
    },
    {
      ...P.consul,
      q: 'Écris le titre que Bonaparte obtient à vie en 1802.',
      accepted: ['consul', 'consul à vie', 'consul a vie', 'Premier consul', 'Premier consul à vie'],
      traps: [
        { text: 'empereur', why: 'L’Empire est établi en 1804.' },
        { text: 'roi', why: 'Bonaparte ne prend pas le titre de roi.' },
      ],
      indice: 'Il n’est pas encore empereur.',
      etapes: ['Repère la date : 1802 est avant l’Empire.', 'Cherche le titre des dirigeants après le coup d’État.'],
    },
    {
      ...P.codeCivil,
      q: 'Écris le nom du code de 1804 qui unifie le droit français.',
      accepted: ['Code civil', 'le Code civil', 'civil', 'Code Napoléon', 'Code Napoleon', 'le Code Napoléon'],
      traps: [
        { text: 'Code noir', why: 'Le Code noir date de 1685.' },
        { text: 'Code pénal', why: 'Le code demandé est celui du droit des personnes et des biens.' },
      ],
      indice: 'Il concerne la vie des citoyens.',
      etapes: [
        'Pense au recueil de règles voulu par Napoléon.',
        'Cherche l’adjectif de la même famille que « citoyen ».',
      ],
    },
    {
      ...P.prefets,
      q: 'Écris le nom des représentants de l’État placés dans les départements sous Bonaparte.',
      accepted: [
        'préfets',
        'prefets',
        'préfet',
        'prefet',
        'les préfets',
        'les prefets',
        'des préfets',
        'des prefets',
        'un préfet',
        'un prefet',
        'le préfet',
        'le prefet',
      ],
      traps: [
        { text: 'intendants', why: 'Les intendants sont des agents du roi sous l’Ancien Régime.' },
        { text: 'consuls', why: 'Les consuls dirigent l’État, pas un département.' },
      ],
      indice: 'Il y en a toujours aujourd’hui.',
      etapes: ['Pense au chef de l’administration d’un département.', 'Cherche un mot qui commence par « pré ».'],
    },
  ],
  docs: [
    {
      title: 'Journal d’un témoin de 1789',
      lines: [
        'Un journal fictif d’habitant de Paris commence en août 1789.',
        '« Cette nuit, les députés ont supprimé les avantages réservés à certains. »',
        '« Quelques semaines plus tard, un texte déclare les citoyens égaux devant la loi. »',
        '« Il ajoute que le pouvoir vient de la Nation. »',
      ],
      qs: [
        {
          ...P.privileges,
          q: 'Écris le nom des avantages supprimés à la ligne 2.',
          accepted: [
            'privilèges',
            'privileges',
            'les privilèges',
            'les privileges',
            'des privilèges',
            'des privileges',
          ],
          traps: [
            { text: 'impôts', why: 'Le journal parle d’avantages, pas d’impôts.' },
            { text: 'libertés', why: 'Les libertés sont proclamées, pas supprimées.' },
          ],
          indice: 'Cette décision date du 4 août.',
          etapes: [
            'Relis la ligne 2 et repère les mots « réservés à certains ».',
            'Remplace cette expression par un seul mot.',
          ],
        },
        {
          ...P.principes,
          q: 'Écris l’expression, en deux mots, qui désigne le principe de la dernière ligne.',
          accepted: [
            'souveraineté nationale',
            'souverainete nationale',
            'la souveraineté nationale',
            'la souverainete nationale',
          ],
          traps: [
            { text: 'droit divin', why: 'Le droit divin fait venir le pouvoir de Dieu.' },
            { text: 'monarchie absolue', why: 'La monarchie absolue donne le pouvoir au roi seul.' },
          ],
          indice: 'Le second adjectif vient du mot « Nation ».',
          etapes: [
            'Relis la dernière ligne : le pouvoir vient de la Nation.',
            'Associe « souveraineté » à un adjectif de la famille de « Nation ».',
          ],
        },
      ],
    },
    {
      title: 'Une voix pour les femmes',
      lines: [
        'Un texte fictif présente une femme de lettres de la Révolution.',
        'En 1791, elle publie une déclaration qui réclame les mêmes droits pour les femmes.',
        'Elle l’adresse à la reine, en écho à la Déclaration de 1789.',
        'Elle lutte aussi contre l’esclavage.',
      ],
      qs: [
        {
          ...P.gouges,
          q: 'Écris le nom de cette femme.',
          accepted: ['Olympe de Gouges', 'de Gouges', 'Gouges'],
          traps: [
            {
              text: 'Marie-Antoinette',
              why: 'C’est la reine : le texte lui est adressé, elle n’en est pas l’autrice.',
            },
            { text: 'Catherine II', why: 'Catherine II dirige la Russie.' },
          ],
          indice: 'Elle écrit pour les droits des femmes pendant la Révolution.',
          etapes: [
            'Relis la ligne 2 : cherche l’autrice de la déclaration de 1791.',
            'Rappelle-toi la Déclaration des droits de la femme et de la citoyenne.',
          ],
        },
        {
          ...P.declaration,
          q: 'Écris le titre complet du texte de 1789 cité à la ligne 3.',
          accepted: [
            'Déclaration des droits de l’homme et du citoyen',
            "Declaration des droits de l'homme et du citoyen",
            'la Déclaration des droits de l’homme et du citoyen',
          ],
          traps: [
            {
              text: 'Déclaration des droits de la femme et de la citoyenne',
              why: 'C’est le texte de 1791, qui répond à celui de 1789.',
            },
            { text: 'Code civil', why: 'Le Code civil date de 1804.' },
          ],
          indice: 'Le titre nomme les droits de deux personnes.',
          etapes: [
            'Distingue le texte de 1789 de celui de 1791.',
            'Complète « Déclaration des droits » avec les deux personnes visées.',
          ],
        },
      ],
    },
    {
      title: 'L’Europe sous Napoléon',
      lines: [
        'Un résumé fictif décrit la période de l’Empire.',
        'Des agents placés dans chaque département représentent l’État.',
        'Les réformes se répandent en Europe avec les guerres.',
        'La domination, contestée, finit par s’effondrer.',
      ],
      qs: [
        {
          ...P.prefets,
          q: 'Écris le nom des agents décrits à la ligne 2.',
          accepted: [
            'préfets',
            'prefets',
            'préfet',
            'prefet',
            'les préfets',
            'les prefets',
            'des préfets',
            'des prefets',
          ],
          traps: [
            { text: 'intendants', why: 'Les intendants appartiennent à l’Ancien Régime.' },
            { text: 'députés', why: 'Les députés siègent dans une assemblée.' },
          ],
          indice: 'Ils dirigent encore les départements aujourd’hui.',
          etapes: ['Relis la ligne 2 : un agent par département.', 'Cherche le mot qui commence par « pré ».'],
        },
        {
          ...P.domination,
          q: 'Cette domination tombe pour de bon en 1815, après une première chute. Écris l’année de cette première chute.',
          accepted: ['1814', 'en 1814'],
          traps: [
            { text: '1804', why: 'En 1804, l’Empire est établi : il commence à peine.' },
            { text: '1799', why: '1799 est l’année du coup d’État.' },
          ],
          indice: 'La chute vient après 1810.',
          etapes: [
            'Relis la dernière ligne : la domination s’arrête.',
            'Rappelle-toi les deux années de la chute et garde la première.',
          ],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionXviii[] = [negoces, lumieres, revolution];

export const SKILLS: readonly Skill[] = NOTIONS.map((n) => {
  const skill = notionGuidee(n, SOURCE_PROGRAMME, CREDIT, { source: PROGRAMME, version: 2 });
  const reperes = n.frise.flatMap((r) => (r.source ? [r.source] : []));
  const sources = [...new Set([...(skill.lesson.sources ?? []), ...reperes, SOURCE_RESSOURCE])];
  return { ...skill, lesson: { ...skill.lesson, sources } };
});
