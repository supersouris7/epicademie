/** Notions 1 et 2 du chapitre « Repères et méthode (brevet) » : les repères du cycle 4 et la frise. */
import type { NotionBrevet, SerieOrdonnee } from './methode-brevet-guide.ts';
import {
  annee,
  duree,
  ecritures,
  fait,
  libre,
  nom,
  questionDuree,
  questionSiecle,
  siecle,
} from './methode-brevet-kit.ts';
import { PREUVES as P } from './methode-brevet-sources.ts';

const CREDIT = 'Texte écrit pour l’exercice, d’après les repères de la leçon.';

type Repere = SerieOrdonnee['reperes'][number];
const r = (preuve: { source: string; quote: string }, label: string, an: number): Repere => ({
  ...preuve,
  label,
  annee: an,
});

const HEGIRE = r(P.hegire, 'L’Hégire, début de l’ère musulmane', 622);
const CHARLEMAGNE = r(P.couronnement, 'Le couronnement impérial de Charlemagne', 800);
const CAPET = r(P.capet, 'Le sacre d’Hugues Capet', 987);
const BOUVINES = r(P.bouvines, 'La bataille de Bouvines', 1214);
const CENT_ANS = r(P.centAns, 'Le début de la guerre de Cent Ans', 1337);
const CONSTANTINOPLE = r(P.constantinople, 'La prise de Constantinople', 1453);
const AMERIQUE = r(P.amerique, 'La découverte de l’Amérique', 1492);
const THESES = r(P.theses, 'La publication des thèses de Luther', 1517);
const NANTES = r(P.nantes, 'L’édit de Nantes', 1598);
const CODE_NOIR = r(P.codeNoir, 'Le Code noir', 1685);
const ENCYCLOPEDIE = r(P.encyclopedie, 'Le début de la parution de l’Encyclopédie', 1751);
const REVOLUTION = r(P.revolution, 'Le début de la Révolution française', 1789);
const NAPOLEON = r(P.napoleon, 'L’arrivée de Napoléon Bonaparte au pouvoir', 1799);
const SUFFRAGE = r(P.suffrage, 'L’adoption du suffrage universel en France', 1848);
const TROISIEME = r(P.republique3, 'La proclamation de la Troisième République', 1870);
const ECOLE = r(P.ecole, 'L’école gratuite, laïque et obligatoire de Jules Ferry', 1882);
const DREYFUS = r(P.dreyfus, 'Le début de l’affaire Dreyfus', 1894);
const SEPARATION = r(P.separation, 'La séparation des Églises et de l’État', 1905);
const GRANDE_GUERRE = r(P.grandeGuerre, 'Le début de la Grande Guerre', 1914);
const RUSSIE = r(P.revolutionRusse, 'La Révolution russe', 1917);
const HITLER = r(P.hitler, 'L’arrivée de Hitler au pouvoir', 1933);
const FRONT = r(P.frontPopulaire, 'La victoire électorale du Front populaire', 1936);
const GUERRE_39 = r(P.guerre1939, 'La déclaration de guerre de la France à l’Allemagne', 1939);
const APPEL = r(P.appel, 'L’appel du général de Gaulle à Londres', 1940);
const SCHUMAN = r(P.schumanDate, 'Le plan présenté par Robert Schuman', 1950);
const ROME = r(P.rome, 'Le traité de Rome', 1957);
const CINQUIEME = r(P.cinquieme, 'La naissance de la Ve République', 1958);
const MUR = r(P.mur, 'La construction du mur de Berlin', 1961);
const ALGERIE = r(P.independanceAlgerie, 'L’indépendance de l’Algérie', 1962);
const FIN_ALGERIE = r(P.guerreAlgerie, 'La dernière année de la guerre d’Algérie', 1962);
const CHUTE = r(P.chuteMur, 'La chute du mur de Berlin', 1989);
const MAASTRICHT = r(P.maastricht, 'Le traité de Maastricht', 1992);

// ——— Notion 1 : les repères chronologiques du cycle 4 ———

const reperes: NotionBrevet = {
  id: 'h3-reperes-cycle4',
  title: 'Les repères chronologiques du cycle 4',
  memo: [
    'Un **repère** est un fait daté à retenir : il sert à situer les autres faits.',
    'Pour le brevet, commence par des appuis : 1453, Constantinople ; 1848, suffrage universel masculin.',
    'Puis place chaque nouveau fait avant ou après ces appuis, de la 5e à la 3e.',
  ],
  sens: {
    type: 'usage',
    text: 'Les repères t’aident à retrouver ce qui caractérise chaque grande période de l’histoire.',
    source: P.retrouver.source,
    citation: P.retrouver.quote,
  },
  faits: [
    fait(
      P.hegire,
      ['Quel repère de 5e date de 622 ?', 'l’Hégire, début de l’ère musulmane'],
      [
        ['le couronnement de Charlemagne', 'Charlemagne est couronné empereur plus tard, en 800.'],
        ['la prise de Constantinople', 'La prise de Constantinople date de 1453.'],
        ['la bataille de Bouvines', 'La bataille de Bouvines date de 1214.'],
      ],
      ['L’Hégire, début de l’ère musulmane, date de l’année ', '.', ['622']],
      [
        'Ce repère appartient au thème sur les chrétientés et l’islam.',
        ['Pense au thème sur les chrétientés et l’islam.', 'Cherche le repère le plus ancien de ce thème.'],
      ],
    ),
    fait(
      P.couronnement,
      ['En quelle année Charlemagne se fait-il couronner empereur ?', 'en 800'],
      [
        ['en 622', '622 est la date de l’Hégire.'],
        ['en 987', '987 est le sacre d’Hugues Capet.'],
        ['en 1214', '1214 est la bataille de Bouvines.'],
      ],
      ['Charlemagne se fait couronner empereur en ', '.', ['800']],
      [
        'C’est une année ronde, avant le sacre d’Hugues Capet.',
        ['Place Charlemagne avant les rois capétiens.', 'Cherche une année qui termine un siècle.'],
      ],
    ),
    fait(
      P.capet,
      ['Qui est couronné et sacré roi en 987 ?', 'Hugues Capet'],
      [
        ['Charlemagne', 'Charlemagne est couronné empereur en 800.'],
        ['Louis XIV', 'Le règne de Louis XIV va de 1661 à 1715.'],
        ['Napoléon Bonaparte', 'Napoléon Bonaparte arrive au pouvoir en 1799.'],
      ],
      ['En 987, Hugues ', ' est couronné et sacré roi.', ['Capet']],
      [
        'Ses descendants règnent ensuite pendant plusieurs siècles.',
        ['Pense au premier roi d’une nouvelle dynastie.', 'Cherche le roi sacré en 987.'],
      ],
    ),
    fait(
      P.bouvines,
      ['Quelle bataille date de 1214 ?', 'la bataille de Bouvines'],
      [
        ['la bataille de Verdun', 'La bataille de Verdun a lieu en 1916.'],
        ['le débarquement de Normandie', 'Le débarquement de Normandie date de 1944.'],
        ['la bataille d’Alger', 'La bataille d’Alger a lieu en 1957.'],
      ],
      ['En 1214 a lieu la bataille de ', '.', ['Bouvines']],
      [
        'C’est une bataille du Moyen Âge, au temps de Philippe Auguste.',
        ['Place 1214 au Moyen Âge.', 'Cherche la bataille liée au roi Philippe Auguste.'],
      ],
    ),
    fait(
      P.constantinople,
      ['Quelle ville est prise en 1453 ?', 'Constantinople'],
      [
        ['Bagdad', 'Bagdad est prise par les Mongols en 1258.'],
        ['Jérusalem', 'La prise de Jérusalem date de 1099.'],
        ['Paris', 'Les troupes allemandes entrent à Paris en 1940.'],
      ],
      ['En 1453, les Turcs prennent la ville de ', '.', ['Constantinople', 'Byzance']],
      [
        'Cette ville se trouve à l’est de la Méditerranée.',
        ['Pense à la fin du Moyen Âge.', 'Cherche la grande ville prise par les Turcs.'],
      ],
    ),
    fait(
      P.amerique,
      ['Quel événement date de 1492 ?', 'la découverte de l’Amérique'],
      [
        ['la publication des thèses de Luther', 'Luther publie ses thèses en 1517.'],
        ['l’édit de Nantes', 'L’édit de Nantes date de 1598.'],
        ['la prise de Bagdad', 'La prise de Bagdad date de 1258.'],
      ],
      ['En 1492 a lieu la découverte de l’', '.', ecritures('Amérique')],
      [
        'Pense aux grandes découvertes des Européens.',
        ['Place 1492 juste après le Moyen Âge.', 'Cherche une découverte faite de l’autre côté de l’océan.'],
      ],
    ),
    fait(
      P.nantes,
      ['En quelle année l’édit de Nantes est-il signé ?', 'en 1598'],
      [
        ['en 1517', '1517 est l’année des thèses de Luther.'],
        ['en 1685', '1685 est l’année de la révocation de cet édit.'],
        ['en 1789', '1789 est le début de la Révolution française.'],
      ],
      ['L’édit de Nantes date de l’année ', '.', ['1598']],
      [
        'Cet édit vient à la fin du XVIe siècle.',
        ['Pense aux guerres de religion.', 'Cherche une année de la toute fin du XVIe siècle.'],
      ],
    ),
    fait(
      P.encyclopedie,
      ['Quel ouvrage paraît de 1751 à 1772 ?', 'l’Encyclopédie'],
      [
        ['le Code civil', 'Le Code civil est promulgué en 1804.'],
        ['le Code noir', 'Le Code noir date de 1685.'],
        ['L’Esprit des Lois', 'L’Esprit des Lois paraît en 1748.'],
      ],
      ['De 1751 à 1772 paraît l’', '.', ecritures('Encyclopédie')],
      [
        'C’est le grand ouvrage des Lumières, en de nombreux volumes.',
        ['Pense au temps des Lumières.', 'Cherche l’ouvrage collectif qui rassemble les savoirs.'],
      ],
    ),
    fait(
      P.revolution,
      ['Quel événement débute en 1789 ?', 'la Révolution française'],
      [
        ['la Grande Guerre', 'La Grande Guerre commence en 1914.'],
        ['l’affaire Dreyfus', 'L’affaire Dreyfus commence en 1894.'],
        ['le pouvoir de Napoléon Bonaparte', 'Napoléon Bonaparte arrive au pouvoir en 1799.'],
      ],
      ['En 1789 commence la ', ' française.', ecritures('Révolution')],
      [
        'Cet événement met fin à l’Ancien Régime.',
        ['Pense à la fin du XVIIIe siècle.', 'Cherche le grand bouleversement politique en France.'],
      ],
    ),
    fait(
      P.republique3,
      ['En quelle année la Troisième République est-elle proclamée ?', 'en 1870'],
      [
        ['en 1848', '1848 est le suffrage universel, sous une autre République.'],
        ['en 1905', '1905 est la séparation des Églises et de l’État.'],
        ['en 1958', '1958 est la naissance de la Ve République.'],
      ],
      ['La Troisième République est proclamée en ', '.', ['1870']],
      [
        'C’est avant les lois sur l’école de Jules Ferry.',
        ['Place ce régime avant les lois scolaires de 1882.', 'Cherche une année du dernier tiers du XIXe siècle.'],
      ],
    ),
    fait(
      P.separation,
      ['Quel repère date de 1905 ?', 'la séparation des Églises et de l’État'],
      [
        ['l’école gratuite, laïque et obligatoire', 'Le repère de l’école de Jules Ferry est 1882.'],
        ['l’adoption du suffrage universel', 'Le suffrage universel est adopté en 1848.'],
        ['la proclamation de la Troisième République', 'Elle est proclamée en 1870.'],
      ],
      ['La séparation des Églises et de l’État date de ', '.', ['1905']],
      [
        'Ce repère est le plus tardif de la France de la fin du XIXe et du début du XXe siècle.',
        ['Regarde le début du XXe siècle.', 'Cherche la loi qui concerne la religion et l’État.'],
      ],
    ),
    fait(
      P.grandeGuerre,
      ['Quelles années encadrent la Grande Guerre ?', '1914-1918'],
      [
        ['1939-1945', 'Ce sont les années de la Seconde Guerre mondiale.'],
        ['1894-1906', 'Ce sont les années de l’affaire Dreyfus.'],
        ['1954-1962', 'Ce sont les années de la guerre d’Algérie.'],
      ],
      ['La Grande Guerre dure de 1914 à ', '.', ['1918']],
      [
        'C’est la Première Guerre mondiale, au début du XXe siècle.',
        ['Pense à la Première Guerre mondiale.', 'Cherche les dates du début du XXe siècle.'],
      ],
    ),
    fait(
      P.appel,
      ['Quel jour le général de Gaulle appelle-t-il depuis Londres à poursuivre le combat ?', 'le 18 juin 1940'],
      [
        ['le 22 juin 1940', 'Le 22 juin 1940 est la signature de l’armistice.'],
        ['le 8 mai 1945', 'Le 8 mai 1945 marque la victoire en Europe.'],
        ['le 6 juin 1944', 'Le 6 juin 1944 est le débarquement en Normandie.'],
      ],
      ['Le général de Gaulle lance son appel de Londres le 18 juin ', '.', ['1940']],
      [
        'L’appel suit de près la défaite française.',
        ['Pense à la défaite de la France.', 'Cherche un jour du mois de juin, avant l’armistice.'],
      ],
    ),
    fait(
      P.cinquieme,
      ['Quel régime naît en 1958 ?', 'la Ve République'],
      [
        ['la Troisième République', 'La Troisième République naît en 1870.'],
        ['la Communauté économique européenne', 'Elle naît en 1957 et n’est pas un régime français.'],
        ['le régime de Vichy', 'Le régime de Vichy date de la Seconde Guerre mondiale.'],
      ],
      ['En 1958 naît la Ve ', '.', ecritures('République')],
      [
        'Le général de Gaulle revient alors au pouvoir.',
        ['Pense au retour au pouvoir du général de Gaulle.', 'Cherche le régime qui naît à ce moment.'],
      ],
    ),
    fait(
      P.chuteMur,
      ['Quel événement date de 1989 ?', 'la chute du mur de Berlin'],
      [
        ['la construction du mur de Berlin', 'Le mur de Berlin est construit en 1961.'],
        ['le traité de Rome', 'Le traité de Rome date de 1957.'],
        ['le traité de Maastricht', 'Le traité de Maastricht date de 1992.'],
      ],
      ['Le 9 novembre 1989 a lieu la chute du mur de ', '.', ['Berlin']],
      [
        'Cet événement annonce la fin de la guerre froide.',
        ['Pense à la fin de la guerre froide.', 'Cherche ce qui tombe dans une ville coupée en deux.'],
      ],
    ),
  ],
  series3: [
    {
      titre: 'des repères du Moyen Âge',
      preuves: [P.couronnement, P.capet, P.bouvines],
      paires: [
        ['800', 'Charlemagne empereur'],
        ['987', 'sacre d’Hugues Capet'],
        ['1214', 'bataille de Bouvines'],
      ],
    },
    {
      titre: 'des repères des Temps modernes',
      preuves: [P.amerique, P.theses, P.nantes],
      paires: [
        ['1492', 'découverte de l’Amérique'],
        ['1517', 'thèses de Luther'],
        ['1598', 'édit de Nantes'],
      ],
    },
    {
      titre: 'des repères de la France de 1848 à 1905',
      preuves: [P.suffrage, P.ecole, P.separation],
      paires: [
        ['1848', 'suffrage universel'],
        ['1882', 'école de Jules Ferry'],
        ['1905', 'séparation des Églises et de l’État'],
      ],
    },
    {
      titre: 'des repères des guerres du XXe siècle',
      preuves: [P.armeniens, P.hitler, P.debarquement],
      paires: [
        ['1915', 'génocide des Arméniens'],
        ['1933', 'Hitler au pouvoir'],
        ['1944', 'débarquement en Normandie'],
      ],
    },
  ],
  series5: [
    {
      titre: 'des repères des trois années',
      preuves: [P.hegire, P.constantinople, P.revolution, P.grandeGuerre, P.cinquieme],
      paires: [
        ['622', 'Hégire'],
        ['1453', 'prise de Constantinople'],
        ['1789', 'début de la Révolution'],
        ['1914', 'début de la Grande Guerre'],
        ['1958', 'Ve République'],
      ],
    },
    {
      titre: 'des repères de la Seconde Guerre mondiale',
      preuves: [P.guerre1939, P.appel, P.armistice1940, P.debarquement, P.victoire1945],
      paires: [
        ['3 septembre 1939', 'la France déclare la guerre'],
        ['18 juin 1940', 'appel de Londres'],
        ['22 juin 1940', 'armistice'],
        ['6 juin 1944', 'débarquement en Normandie'],
        ['8 mai 1945', 'victoire en Europe'],
      ],
    },
    {
      titre: 'des repères du monde depuis 1945',
      preuves: [P.schumanDate, P.rome, P.mur, P.independanceAlgerie, P.chuteMur],
      paires: [
        ['1950', 'plan présenté par Schuman'],
        ['1957', 'traité de Rome'],
        ['1961', 'construction du mur de Berlin'],
        ['1962', 'indépendance de l’Algérie'],
        ['1989', 'chute du mur de Berlin'],
      ],
    },
  ],
  ordres: [
    { titre: 'le Moyen Âge', reperes: [HEGIRE, CHARLEMAGNE, CAPET, BOUVINES] },
    { titre: 'les Temps modernes', reperes: [AMERIQUE, THESES, NANTES, CODE_NOIR] },
    { titre: 'les Lumières et les révolutions', reperes: [ENCYCLOPEDIE, REVOLUTION, NAPOLEON, SUFFRAGE] },
    { titre: 'la Troisième République', reperes: [TROISIEME, ECOLE, DREYFUS, SEPARATION] },
    { titre: 'les guerres et les crises', reperes: [RUSSIE, HITLER, FRONT, APPEL] },
    { titre: 'le monde depuis 1945', reperes: [SCHUMAN, ROME, ALGERIE, CHUTE] },
    { titre: 'les trois années du cycle 4', reperes: [HEGIRE, CONSTANTINOPLE, REVOLUTION, GRANDE_GUERRE] },
  ],
  libres: [
    libre(
      P.couronnement,
      'En quelle année Charlemagne est-il couronné empereur ?',
      annee(800),
      [
        ['987', '987 est le sacre d’Hugues Capet.'],
        ['622', '622 est l’Hégire.'],
      ],
      ['Ce couronnement termine un siècle.', ['Place Charlemagne avant Hugues Capet.', 'Cherche une année ronde.']],
    ),
    libre(
      P.bouvines,
      'En quelle année a lieu la bataille de Bouvines ?',
      annee(1214),
      [
        ['1453', '1453 est la prise de Constantinople.'],
        ['987', '987 est le sacre d’Hugues Capet.'],
      ],
      [
        'Elle a lieu au début du XIIIe siècle.',
        ['Place le règne de Philippe Auguste.', 'Cherche une année du début du XIIIe siècle.'],
      ],
    ),
    libre(
      P.centAns,
      'En quelle année commence la guerre de Cent Ans ?',
      annee(1337),
      [
        ['1453', '1453 est la fin de cette guerre.'],
        ['1347', '1347 est le début de la peste noire.'],
      ],
      [
        'Elle commence avant la peste noire.',
        ['Pense à la fin du Moyen Âge.', 'Cherche la première des deux dates de cette guerre.'],
      ],
    ),
    libre(
      P.constantinople,
      'En quelle année les Turcs prennent-ils Constantinople ?',
      annee(1453),
      [
        ['1492', '1492 est la découverte de l’Amérique.'],
        ['1258', '1258 est la prise de Bagdad.'],
      ],
      [
        'C’est la fin de la guerre de Cent Ans.',
        ['Pense à la fin du Moyen Âge.', 'Cherche une année du milieu du XVe siècle.'],
      ],
    ),
    libre(
      P.nantes,
      'En quelle année est signé l’édit de Nantes ?',
      annee(1598),
      [
        ['1685', '1685 est la révocation de l’édit.'],
        ['1517', '1517 est l’année des thèses de Luther.'],
      ],
      [
        'Cet édit vient à la fin du XVIe siècle.',
        ['Pense aux guerres de religion.', 'Cherche une année de la fin du XVIe siècle.'],
      ],
    ),
    libre(
      P.revolution,
      'En quelle année commence la Révolution française ?',
      annee(1789),
      [
        ['1799', '1799 est l’arrivée de Napoléon Bonaparte au pouvoir.'],
        ['1848', '1848 est le suffrage universel.'],
      ],
      [
        'Elle ouvre l’époque contemporaine.',
        ['Pense à la fin du XVIIIe siècle.', 'Cherche l’année de la rupture avec l’Ancien Régime.'],
      ],
    ),
    libre(
      P.suffrage,
      'En quelle année la France adopte-t-elle le suffrage universel ?',
      annee(1848),
      [
        ['1870', '1870 est la proclamation de la Troisième République.'],
        ['1789', '1789 est le début de la Révolution.'],
      ],
      [
        'C’est aussi l’année du « Printemps des peuples ».',
        ['Pense au milieu du XIXe siècle.', 'Cherche l’année du « Printemps des peuples ».'],
      ],
    ),
    libre(
      P.separation,
      'En quelle année les Églises et l’État sont-ils séparés ?',
      annee(1905),
      [
        ['1882', '1882 est l’école de Jules Ferry.'],
        ['1906', '1906 est la fin de l’affaire Dreyfus.'],
      ],
      [
        'C’est au tout début du XXe siècle.',
        ['Regarde le début du XXe siècle.', 'Cherche la loi votée vers la fin de l’affaire Dreyfus.'],
      ],
    ),
    libre(
      P.hitler,
      'En quelle année Hitler arrive-t-il au pouvoir ?',
      annee(1933),
      [
        ['1939', '1939 est le début de la Seconde Guerre mondiale.'],
        ['1922', '1922 est l’arrivée de Mussolini au pouvoir.'],
      ],
      [
        'C’est entre les deux guerres mondiales.',
        ['Place ce fait entre les deux guerres.', 'Cherche une année du début des années 1930.'],
      ],
    ),
    libre(
      P.victoire1945,
      'En quelle année la Seconde Guerre mondiale se termine-t-elle en Europe ?',
      annee(1945),
      [
        ['1944', '1944 est le débarquement de Normandie.'],
        ['1918', '1918 est la fin de la Première Guerre mondiale.'],
      ],
      [
        'Pense à la fête du 8 mai.',
        ['Pense au 8 mai, jour de la victoire.', 'Cherche la dernière année de la Seconde Guerre mondiale.'],
      ],
    ),
    libre(
      P.schumanDate,
      'En quelle année Robert Schuman présente-t-il son plan pour l’Europe ?',
      annee(1950),
      [
        ['1957', '1957 est le traité de Rome.'],
        ['1945', '1945 est la fin de la guerre en Europe.'],
      ],
      [
        'Ce plan précède le traité de Rome.',
        ['Place ce plan après la guerre.', 'Cherche une année située avant le traité de Rome.'],
      ],
    ),
    libre(
      P.cinquieme,
      'En quelle année naît la Ve République ?',
      annee(1958),
      [
        ['1946', '1946 est la date de la Constitution précédente.'],
        ['1962', '1962 est l’indépendance de l’Algérie.'],
      ],
      [
        'Le général de Gaulle revient alors au pouvoir.',
        ['Pense au retour du général de Gaulle.', 'Cherche une année de la fin des années 1950.'],
      ],
    ),
    libre(
      P.chuteMur,
      'En quelle année le mur de Berlin tombe-t-il ?',
      annee(1989),
      [
        ['1961', '1961 est la construction du mur.'],
        ['1991', '1991 est la disparition de l’URSS.'],
      ],
      [
        'Cette chute est un symbole de la fin d’un monde coupé en deux.',
        ['Pense à la fin de la guerre froide.', 'Cherche une année juste avant la disparition de l’URSS.'],
      ],
    ),
  ],
  docs: [
    {
      title: 'Trois étiquettes sans date',
      lines: [
        'Fait A : Charlemagne se fait couronner empereur.',
        'Fait B : la découverte de l’Amérique.',
        'Fait C : le début de la Révolution française.',
      ],
      credit: CREDIT,
      qs: [
        libre(
          P.amerique,
          'Écris l’année du fait B.',
          annee(1492),
          [
            ['1453', '1453 est la prise de Constantinople.'],
            ['1517', '1517 est l’année des thèses de Luther.'],
          ],
          [
            'Ce fait ouvre le temps des grandes découvertes.',
            ['Relis la ligne du fait B.', 'Cherche une année de la fin du XVe siècle.'],
          ],
        ),
        libre(
          P.revolution,
          'Écris l’année du fait C.',
          annee(1789),
          [
            ['1799', '1799 est l’arrivée de Bonaparte au pouvoir.'],
            ['1848', '1848 est le suffrage universel.'],
          ],
          [
            'Ce fait met fin à l’Ancien Régime.',
            ['Relis la ligne du fait C.', 'Cherche une année de la fin du XVIIIe siècle.'],
          ],
        ),
        libre(
          P.couronnement,
          'Écris l’année du fait A.',
          annee(800),
          [
            ['987', '987 est le sacre d’Hugues Capet.'],
            ['622', '622 est l’Hégire.'],
          ],
          ['Ce fait termine un siècle.', ['Relis la ligne du fait A.', 'Cherche une année ronde du Moyen Âge.']],
        ),
      ],
    },
    {
      title: 'Une vie imaginaire',
      lines: [
        'Une femme imaginaire naît l’année de la séparation des Églises et de l’État.',
        'Elle est enfant quand la Grande Guerre commence.',
        'Bien plus tard, elle voit à la télévision la chute du mur de Berlin.',
      ],
      credit: CREDIT,
      qs: [
        libre(
          P.separation,
          'Écris l’année de sa naissance.',
          annee(1905),
          [
            ['1914', '1914 est le début de la Grande Guerre.'],
            ['1882', '1882 est l’école de Jules Ferry.'],
          ],
          [
            'Utilise le repère cité à la première ligne.',
            ['Relis la première ligne.', 'Retrouve l’année de la séparation des Églises et de l’État.'],
          ],
        ),
        libre(
          P.grandeGuerre,
          'Calcule le nombre d’années entre sa naissance et le début de la Grande Guerre.',
          ['9', '9 ans', 'neuf', 'neuf ans', '9 années'],
          [
            ['13', 'Tu as pris la fin de la guerre : calcule avec son début.'],
            ['14', 'Ce sont les deux derniers chiffres de 1914 : calcule l’écart.'],
          ],
          [
            'Il te faut deux dates : sa naissance et le début de la guerre.',
            ['Retrouve l’année de sa naissance et celle du début de la guerre.', 'Calcule 1914 − 1905.'],
          ],
        ),
        libre(
          P.chuteMur,
          'Calcule le nombre d’années entre sa naissance et la chute du mur de Berlin.',
          ['84', '84 ans', '84 années'],
          [
            ['56', 'Tu as pris la construction du mur, en 1961.'],
            ['75', 'Calcule à partir de sa naissance, pas à partir de 1914.'],
          ],
          [
            'Date la chute du mur, puis fais une soustraction.',
            ['Retrouve l’année de sa naissance et celle de la chute du mur.', 'Calcule 1989 − 1905.'],
          ],
        ),
      ],
    },
    {
      title: 'Une visite au musée',
      lines: [
        'Salle 1 : le régime né avec le retour au pouvoir du général de Gaulle.',
        'Salle 2 : la France déclare la guerre après l’invasion de la Pologne.',
        'Salle 3 : le traité qui établit la Communauté économique européenne.',
      ],
      credit: CREDIT,
      qs: [
        libre(
          P.cinquieme,
          'Écris l’année évoquée dans la salle 1.',
          annee(1958),
          [
            ['1957', '1957 est le traité de la salle 3.'],
            ['1940', '1940 est l’appel de Londres.'],
          ],
          [
            'Pense au régime qui gouverne encore la France.',
            ['Relis la salle 1.', 'Retrouve l’année du retour au pouvoir du général de Gaulle.'],
          ],
        ),
        libre(
          P.guerre1939,
          'Écris l’année évoquée dans la salle 2.',
          annee(1939),
          [
            ['1940', '1940 est la défaite de la France.'],
            ['1914', '1914 est le début de la Grande Guerre.'],
          ],
          [
            'C’est le début de la Seconde Guerre mondiale.',
            ['Relis la salle 2.', 'Retrouve l’année du début de la Seconde Guerre mondiale.'],
          ],
        ),
        libre(
          P.rome,
          'Écris l’année évoquée dans la salle 3.',
          annee(1957),
          [
            ['1950', '1950 est le plan présenté par Schuman.'],
            ['1992', '1992 est le traité de Maastricht.'],
          ],
          ['Ce traité porte le nom d’une ville.', ['Relis la salle 3.', 'Retrouve l’année du traité de Rome.']],
        ),
        libre(
          P.guerre1939,
          'Écris le numéro de la salle au fait le plus ancien.',
          ['2', 'salle 2', 'la salle 2', 'deux', 'la 2'],
          [
            ['1', 'La salle 1 évoque 1958 : ce n’est pas le plus ancien.'],
            ['3', 'La salle 3 évoque 1957 : ce n’est pas le plus ancien.'],
          ],
          [
            'Date chaque salle avant de comparer.',
            ['Écris au brouillon l’année de chaque salle.', 'Compare les trois années.'],
          ],
        ),
      ],
    },
  ],
};

// ——— Notion 2 : la frise ———

const frise: NotionBrevet = {
  id: 'h3-frise',
  title: 'La frise : siècles, périodes, durées et ruptures',
  memo: [
    'Une **frise chronologique** range les faits dans l’ordre : un **siècle** finit par une année en 00.',
    'Le Moyen Âge va de 476 à 1453 ; l’**époque contemporaine** commence en 1789.',
    'Une **rupture** est un grand changement ; une **continuité** est ce qui dure ; une durée se calcule par soustraction.',
  ],
  sens: {
    type: 'usage',
    text: 'Avec une chronologie, tu présentes des faits historiques dans l’ordre de leur succession.',
    source: P.chronologie.source,
    citation: P.chronologie.quote,
  },
  faits: [
    fait(
      P.chronologie,
      ['Que montre une frise chronologique ?', 'des faits placés dans l’ordre du temps'],
      [
        ['des lieux placés sur une carte', 'Une carte montre l’espace, pas le temps.'],
        ['des faits classés par pays', 'Le pays ne dit rien de l’ordre des dates.'],
        ['des faits classés selon leur importance', 'La frise suit les dates, pas l’importance.'],
      ],
      ['Des faits historiques présentés dans l’ordre de leur succession forment une ', '.', ['chronologie']],
      [
        'Pense à ce que les dates permettent de faire.',
        ['Pense au mot qui parle de faits rangés par dates.', 'Observe que chaque date a sa place dans le temps.'],
      ],
    ),
    fait(
      P.siecle,
      ['Combien d’années dure un siècle ?', 'cent ans'],
      [
        ['dix ans', 'Dix ans font une décennie.'],
        ['mille ans', 'Mille ans font un millénaire.'],
        ['cinquante ans', 'Cinquante ans font un demi-siècle.'],
      ],
      ['Un siècle est une durée de ', ' ans.', ['cent', '100']],
      [
        'Pense aux années qui vont de 1801 à 1900.',
        ['Regarde les bornes d’un siècle.', 'Compte les années de 1801 à 1900.'],
      ],
    ),
    fait(
      P.millenaire,
      ['Comment appelle-t-on une période de mille ans ?', 'un millénaire'],
      [
        ['un siècle', 'Un siècle dure cent ans.'],
        ['une décennie', 'Une décennie dure dix ans.'],
        ['une génération', 'Une génération ne compte que quelques dizaines d’années.'],
      ],
      ['Une période de mille ans s’appelle un ', '.', ecritures('millénaire')],
      [
        'Cette durée est dix fois plus longue qu’un siècle.',
        ['Regarde la durée demandée : mille ans.', 'Cherche le nom de cette longue durée.'],
      ],
    ),
    fait(
      P.bornes,
      ['Quelle est la première année du XXIe siècle ?', '2001'],
      [
        ['2000', '2000 est la dernière année du XXe siècle.'],
        ['2100', '2100 est la dernière année du XXIe siècle.'],
        ['1999', '1999 appartient au XXe siècle.'],
      ],
      ['Le siècle qui commence en 2001 finit en ', '.', ['2100']],
      [
        'Un siècle commence par une année en 01.',
        ['Rappelle-toi qu’un siècle commence par une année en 01.', 'Compte cent années à partir du début.'],
      ],
    ),
    fait(
      P.moyenAge,
      ['Quelles dates encadrent le Moyen Âge ?', '476 et 1453'],
      [
        ['476 et 1789', '1789 termine les Temps modernes.'],
        ['800 et 1453', '800 est le couronnement de Charlemagne, déjà au Moyen Âge.'],
        ['1453 et 1789', 'Ce sont les bornes des Temps modernes.'],
      ],
      ['Le Moyen Âge commence en 476 et se termine à la prise de Constantinople, en ', '.', ['1453']],
      [
        'La période commence à la chute de l’Empire romain d’Occident.',
        ['Pense à la chute de l’Empire romain d’Occident.', 'Associe-la à la prise de Constantinople.'],
      ],
    ),
    fait(
      P.modernes,
      ['Quel événement termine les Temps modernes ?', 'la Révolution française'],
      [
        ['la découverte de l’Amérique', 'En 1492, les Temps modernes commencent à peine.'],
        ['la Grande Guerre', 'La Grande Guerre appartient à l’époque contemporaine.'],
        ['la chute de l’Empire romain d’Occident', 'Elle ouvre le Moyen Âge.'],
      ],
      ['Les Temps modernes se terminent à la ', ' française.', ecritures('Révolution')],
      [
        'Cet événement date de la fin du XVIIIe siècle.',
        ['Place les Temps modernes après le Moyen Âge.', 'Cherche le bouleversement de la fin du XVIIIe siècle.'],
      ],
    ),
    fait(
      P.contemporaine,
      ['Quelle période commence en 1789 ?', 'l’époque contemporaine'],
      [
        ['les Temps modernes', 'Les Temps modernes se terminent à la Révolution.'],
        ['le Moyen Âge', 'Le Moyen Âge s’achève au XVe siècle.'],
        ['l’Antiquité', 'L’Antiquité est bien plus ancienne.'],
      ],
      ['L’histoire ', ' va de 1789 à nos jours.', ['contemporaine']],
      [
        'C’est la période dans laquelle tu vis.',
        ['Pense à la période qui va jusqu’à aujourd’hui.', 'Cherche son nom parmi les grandes périodes.'],
      ],
    ),
    fait(
      P.ancienRegime,
      [
        'En 1789, un nouvel ordre politique remplace l’Ancien Régime. Comment nomme-t-on ce changement profond ?',
        'une rupture',
      ],
      [
        ['une continuité', 'Une continuité est ce qui dure sans changer.'],
        ['une durée', 'Une durée est un nombre d’années.'],
        ['un siècle', 'Un siècle est une durée de cent ans.'],
      ],
      ['En histoire, le contraire d’une continuité est une ', '.', ['rupture']],
      [
        'Ce mot évoque quelque chose qui se casse.',
        ['Compare avant et après 1789.', 'Choisis le mot qui dit qu’une chose se casse.'],
      ],
    ),
    fait(
      P.continuiteCommerce,
      ['Au XVIIIe siècle, le commerce suit les circuits du siècle précédent. Que montre ce fait ?', 'une continuité'],
      [
        ['une rupture', 'Les circuits ne changent pas brusquement.'],
        ['une révolution', 'Une révolution est un bouleversement.'],
        ['un millénaire', 'Un millénaire est une durée de mille ans.'],
      ],
      ['Quand les mêmes circuits se prolongent d’un siècle à l’autre, on parle de ', '.', ecritures('continuité')],
      ['Les circuits ne s’arrêtent pas.', ['Compare les deux siècles.', 'Cherche le mot qui dit que cela continue.']],
    ),
    fait(
      P.ruptureVote,
      ['Quel changement de 1848 est une rupture « brusque » ?', 'le passage au suffrage universel'],
      [
        [
          'le maintien du vote réservé à ceux qui paient le cens',
          'Un maintien serait une continuité : en 1848, ce système disparaît.',
        ],
        ['l’arrivée de Hitler au pouvoir', 'Elle date de 1933.'],
        ['l’école de Jules Ferry', 'Elle date de 1882.'],
      ],
      ['En 1848, on passe du suffrage censitaire au suffrage ', '.', ['universel', 'universel masculin']],
      [
        'Ce changement concerne le droit de vote.',
        ['Pense au droit de vote.', 'Cherche ce qui remplace le vote réservé à ceux qui paient le cens.'],
      ],
    ),
  ],
  series3: [
    {
      titre: 'des siècles et leurs bornes',
      paires: [
        ['XVe siècle', 'de 1401 à 1500'],
        ['XVIIIe siècle', 'de 1701 à 1800'],
        ['XXe siècle', 'de 1901 à 2000'],
      ],
    },
    {
      titre: 'des années du Moyen Âge à la Révolution',
      paires: [
        ['622', 'VIIe siècle'],
        ['1214', 'XIIIe siècle'],
        ['1789', 'XVIIIe siècle'],
      ],
    },
    {
      titre: 'des années modernes et contemporaines',
      paires: [
        ['1492', 'XVe siècle'],
        ['1848', 'XIXe siècle'],
        ['1958', 'XXe siècle'],
      ],
    },
    {
      titre: 'des durées',
      paires: [
        ['1914-1918', '4 ans'],
        ['1954-1962', '8 ans'],
        ['1894-1906', '12 ans'],
      ],
    },
    {
      titre: 'des grandes périodes',
      paires: [
        ['Moyen Âge', 'de 476 à 1453'],
        ['Temps modernes', 'de 1453 à 1789'],
        ['époque contemporaine', 'de 1789 à nos jours'],
      ],
    },
  ],
  series5: [
    {
      titre: 'des années et leur siècle',
      paires: [
        ['800', 'VIIIe siècle'],
        ['987', 'Xe siècle'],
        ['1453', 'XVe siècle'],
        ['1598', 'XVIe siècle'],
        ['1905', 'XXe siècle'],
      ],
    },
    {
      titre: 'des guerres et des crises avec leur durée',
      paires: [
        ['1337-1453', '116 ans'],
        ['1894-1906', '12 ans'],
        ['1914-1918', '4 ans'],
        ['1939-1945', '6 ans'],
        ['1954-1962', '8 ans'],
      ],
    },
    {
      titre: 'des siècles et un fait qui s’y place',
      paires: [
        ['VIIe siècle', 'Hégire'],
        ['XVe siècle', 'découverte de l’Amérique'],
        ['XVIIIe siècle', 'début de la Révolution'],
        ['XIXe siècle', 'suffrage universel'],
        ['XXe siècle', 'chute du mur de Berlin'],
      ],
    },
  ],
  ordres: [
    { titre: 'quatre siècles différents', reperes: [HEGIRE, CAPET, AMERIQUE, CHUTE] },
    { titre: 'des repères de la France politique', reperes: [REVOLUTION, NAPOLEON, TROISIEME, CINQUIEME] },
    { titre: 'des guerres', reperes: [CENT_ANS, GRANDE_GUERRE, GUERRE_39, FIN_ALGERIE] },
    { titre: 'des droits et des lois', reperes: [CODE_NOIR, SUFFRAGE, ECOLE, SEPARATION] },
    { titre: 'l’Europe depuis 1950', reperes: [SCHUMAN, MUR, CHUTE, MAASTRICHT] },
  ],
  libres: [
    questionSiecle(P.bornes, 622),
    questionSiecle(P.bornes, 800),
    questionSiecle(P.bornes, 1453),
    questionSiecle(P.bornes, 1598),
    questionSiecle(P.bornes, 1789),
    questionSiecle(P.bornes, 1900),
    questionSiecle(P.bornes, 1915),
    questionDuree(P.grandeGuerre, 'de la Grande Guerre', 1914, 1918),
    questionDuree(P.dreyfus, 'de l’affaire Dreyfus', 1894, 1906),
    questionDuree(P.centAns, 'de la guerre de Cent Ans', 1337, 1453),
    questionDuree(P.encyclopedie, 'de la parution de l’Encyclopédie', 1751, 1772),
    questionDuree(P.louisXIV, 'du règne de Louis XIV', 1661, 1715),
    libre(
      P.moyenAge,
      'Écris le nom de la période comprise entre 476 et 1453.',
      ecritures('Moyen Âge', 'Moyen-Âge', 'le Moyen Âge', 'le Moyen-Âge'),
      [
        ['Antiquité', 'L’Antiquité s’achève en 476.'],
        ['Temps modernes', 'Les Temps modernes viennent après 1453.'],
      ],
      [
        'Cette période est située entre deux autres.',
        ['Pense à la période qui suit l’Antiquité.', 'Cherche son nom, avant les Temps modernes.'],
      ],
    ),
    libre(
      P.contemporaine,
      'Écris le nom de la période qui commence en 1789.',
      ecritures(
        'époque contemporaine',
        'période contemporaine',
        'histoire contemporaine',
        'contemporaine',
        'l’époque contemporaine',
        'la période contemporaine',
        'l’histoire contemporaine',
        'la contemporaine',
      ),
      [
        ['Temps modernes', 'Les Temps modernes se terminent en 1789.'],
        ['Moyen Âge', 'Le Moyen Âge se termine au XVe siècle.'],
      ],
      [
        'C’est la période qui dure encore.',
        ['Pense à la période qui va jusqu’à aujourd’hui.', 'Donne le nom de cette époque.'],
      ],
    ),
  ],
  docs: [
    {
      title: 'La frise de la classe',
      lines: ['Bande A : de 1701 à 1800.', 'Bande B : de 1801 à 1900.', 'Bande C : de 1901 à 2000.'],
      credit: CREDIT,
      qs: [
        libre(
          P.suffrage,
          'Écris la lettre de la bande où placer le suffrage universel de 1848.',
          ['B', 'la bande B', 'bande B'],
          [
            ['A', 'La bande A s’arrête en 1800.'],
            ['C', 'La bande C commence en 1901.'],
          ],
          [
            'Cherche les bornes qui encadrent l’année.',
            ['Lis les bornes de chaque bande.', 'Place 1848 entre deux bornes.'],
          ],
        ),
        libre(
          P.bornes,
          'Écris la lettre de la bande où placer l’année 1800.',
          ['A', 'la bande A', 'bande A'],
          [
            ['B', 'La bande B commence en 1801.'],
            ['C', 'La bande C commence en 1901.'],
          ],
          [
            'Regarde bien la dernière année de chaque bande.',
            ['Lis les bornes de chaque bande.', 'Compare 1800 avec la fin et le début des bandes.'],
          ],
        ),
        libre(
          P.grandeGuerre,
          'Écris la lettre de la bande où placer la Grande Guerre.',
          ['C', 'la bande C', 'bande C'],
          [
            ['A', 'La bande A concerne le XVIIIe siècle.'],
            ['B', 'La bande B s’arrête en 1900, avant 1914.'],
          ],
          [
            'Date d’abord la Grande Guerre.',
            ['Retrouve l’année du début de la Grande Guerre.', 'Place cette année sur les bandes.'],
          ],
        ),
        libre(
          P.bornes,
          'Écris le siècle représenté par la bande B.',
          siecle(19),
          [
            ['XVIIIe siècle', 'C’est le siècle de la bande A.'],
            ['XXe siècle', 'C’est le siècle de la bande C.'],
          ],
          [
            'Observe les centaines de la bande, puis ajoute un.',
            ['Lis la première année de la bande B.', 'Ajoute un à ses centaines.'],
          ],
        ),
      ],
    },
    {
      title: 'Deux guerres sur une frise',
      lines: [
        'La frise commence en 1914 et s’arrête en 1945.',
        'Une zone grise va de 1914 à 1918.',
        'Une zone rayée va de 1939 à 1945.',
      ],
      credit: CREDIT,
      qs: [
        libre(
          P.grandeGuerre,
          'Calcule la durée de la zone grise, en années.',
          duree(4),
          [
            ['5', 'Tu as compté une année de trop : soustrais 1914 de 1918.'],
            ['6', '6 ans est la durée de la zone rayée.'],
          ],
          ['Utilise les deux dates de la zone.', ['Relis les dates de la zone grise.', 'Calcule 1918 − 1914.']],
        ),
        libre(
          P.victoire1945,
          'Calcule la durée de la zone rayée, en années.',
          duree(6),
          [
            ['4', '4 ans est la durée de la zone grise.'],
            ['7', 'Tu as compté une année de trop : soustrais 1939 de 1945.'],
          ],
          ['Utilise les deux dates de la zone.', ['Relis les dates de la zone rayée.', 'Calcule 1945 − 1939.']],
        ),
        libre(
          P.guerre1939,
          'Calcule le nombre d’années entre la fin de la zone grise et le début de la zone rayée.',
          duree(21),
          [
            ['25', 'Tu es parti de 1914 : pars de la fin de la zone grise.'],
            ['27', 'Arrête-toi au début de la zone rayée.'],
          ],
          [
            'Cherche la fin d’une zone et le début de l’autre.',
            ['Repère la fin de la zone grise et le début de la rayée.', 'Calcule 1939 − 1918.'],
          ],
        ),
      ],
    },
    {
      title: 'Ce qui change, ce qui continue',
      lines: [
        'Au XVIIIe siècle, des marchands suivent des routes ouvertes au siècle précédent.',
        'En 1789, un nouvel ordre politique remplace profondément l’ancien.',
      ],
      credit: CREDIT,
      qs: [
        libre(
          P.continuiteCommerce,
          'Écris le mot d’histoire qui décrit ces routes toujours utilisées.',
          nom('f', 'continuité'),
          [
            ['rupture', 'Une rupture est un grand changement : ici, les routes restent.'],
            ['durée', 'Une durée est un nombre d’années.'],
          ],
          [
            'Le mot dit que quelque chose ne s’arrête pas.',
            ['Relis la première ligne.', 'Cherche le contraire d’un grand changement.'],
          ],
        ),
        libre(
          P.ancienRegime,
          'Écris le mot de la leçon, contraire de « continuité », qui décrit le changement de 1789.',
          nom('f', 'rupture'),
          [
            ['continuité', 'Une continuité est ce qui dure.'],
            ['durée', 'Une durée est un nombre d’années.'],
          ],
          [
            'Le mot évoque quelque chose qui se casse.',
            ['Relis la deuxième ligne.', 'Cherche le mot qui désigne un grand changement.'],
          ],
        ),
        libre(
          P.siecle,
          'Écris le siècle où les routes ont été ouvertes.',
          siecle(17),
          [
            ['XVIIIe siècle', 'C’est le siècle où les marchands les suivent.'],
            ['XIXe siècle', 'Ce siècle vient après.'],
          ],
          ['Lis le mot « précédent ».', ['Repère le siècle cité à la première ligne.', 'Recule d’un siècle.']],
        ),
      ],
    },
  ],
};

export const NOTIONS_REPERES: readonly NotionBrevet[] = [reperes, frise];
