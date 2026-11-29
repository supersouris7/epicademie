import type { Skill } from '../types.ts';
import { notion, type Notion } from './kit.ts';

/**
 * CM2, thème 3 « Mieux habiter » (lot ge-cm2-03). Chaque fait cite une source du registre avec sa citation exacte :
 * programme du cycle 3, ministère chargé de la transition écologique, INSEE (développement durable), ADEME, CNRTL.
 * Les textes à lire du niveau 5 sont écrits pour l’exercice.
 */

const TRAME = 'ecologie-trame-verte';
const PLAN = 'ecologie-nature-ville';
const QUARTIER = 'ecologie-ecoquartier';
const BIO = 'ecologie-biodechets';
const CIRC = 'ecologie-economie-circulaire';
const INSEE = 'insee-developpement-durable';

// Programme du cycle 3.
const Q_ACTEURS = 'autant d’occasions de réfléchir aux choix des acteurs dans les politiques de développement durable';
const Q_ECHELLES = 'à l’échelle des territoires de proximité (quartier, commune, métropole, région)';

// Ministère chargé de la transition écologique.
const Q_REEMPLOI = 'par le don, dans le cadre du réemploi et de la réutilisation';
const Q_RURAL =
  'opérations dans de grandes agglomérations ou dans des contextes périurbains et ruraux, en France métropolitaine comme outre-mer';
const Q_TVB =
  'La trame verte et bleue (TVB) vise à préserver et à restaurer un réseau de continuités écologiques pour que les espèces animales et végétales puissent circuler, s’alimenter, se reproduire, se reposer';
const Q_BLEUE =
  'La trame bleue fait référence aux réseaux aquatiques et humides : fleuves, rivières, canaux, étangs, zones humides';
const Q_CORRIDORS = 'constitués de réservoirs de biodiversité reliés les uns aux autres par des corridors écologiques';
const Q_CONNECTER =
  'Le milieu urbain dense est également concerné par la trame verte et bleue. Dans ce contexte, travailler sur la trame verte et bleue implique de connecter les espaces verts';
const Q_GESTES =
  'Arrêter les traitements phytosanitaires, faucher tardivement, planter des essences locales…les actions possibles sont diverses';
const Q_FRAIS =
  'La nature améliore la résilience climatique des villes par le rafraichissement et la limitation des impacts des inondations';
const Q_VIVANT =
  'Face au défi de l’érosion de la biodiversité, préserver, restaurer les sols et améliorer les connexions des populations végétales et animales est un enjeu essentiel pour la sauvegarde de la diversité du vivant dans nos villes';
const Q_SANTE =
  'Elle participe aussi à l’amélioration de la santé et du cadre de vie des habitants via la dépollution de l’air, du sol, de l’eau';

const Q_TRI =
  'À compter du 1er janvier 2024, conformément au droit européen et à la loi antigaspillage de 2020, le tri des biodéchets est généralisé et concerne tous les professionnels et les particuliers';
const Q_COMPOSTER =
  'Le compostage domestique consiste à mettre ses déchets de cuisine (épluchures de fruits et légumes, coquilles d’œuf...) ou ses restes de repas (trognons, os, couenne…) dans un composteur';
const Q_TERREAU = 'Le compost se présente comme un terreau qui peut être utilisé sur ses plantes de jardinage';
const Q_VERTS =
  'Les déchets issus de l’entretien des parcs et jardin, aussi appelé « déchets verts », tels que les tontes de pelouse et fauchage, les feuilles mortes';
const Q_LINEAIRE = 'basé sur une économie linéaire (extraire, fabriquer, consommer, jeter)';
const Q_DUREE =
  'L’allongement de la durée d’usage des produits par le recours à la réparation, à la vente ou à l’achat d’occasion, par le don';
const Q_PRIORITE =
  'par ordre de priorité, à la prévention de la production de déchets, notamment par le réemploi des produits, et, suivant la hiérarchie des modes de traitement des déchets, à une réutilisation, à un recyclage ou, à défaut, à une valorisation des déchets';

const Q_FACON =
  'Elle vise à favoriser l’émergence d’une nouvelle façon de concevoir, de construire et de gérer la ville durablement';
const Q_LABEL =
  'Le label ÉcoQuartier distingue et valorise des démarches de conception et de réalisation de quartiers qui respectent les principes du développement durable tout en s’adaptant aux caractéristiques de leurs territoires';
const Q_PORTEURS =
  'tous les types de porteurs de projets : collectivités locales, aménageurs, entreprises privées ou collectifs citoyens';
const Q_PROJETS =
  'Elle accompagne tous les types de projets : neufs ou de renouvellement urbain, rénovations de quartiers prioritaires';
const Q_VOLONTAIRE = 'Chercher à obtenir le label ÉcoQuartier est une démarche volontaire et partenariale';
const Q_MODELE = "il ne propose pas de modèle d'ÉcoQuartier, il n'apporte pas de solution toute faite";

const Q_CIRCULAIRE = 'Il s’agit de passer d’une société du tout jetable à un modèle économique plus circulaire';

// INSEE, ADEME, CNRTL.
const Q_DURABLE =
  'un développement qui répond aux besoins du présent sans compromettre la capacité des générations futures à répondre aux leurs';
const Q_PILIERS = 'un développement économiquement efficace, socialement équitable et écologiquement soutenable';
const Q_NOUVELLES =
  'de nouvelles mobilités se dessinent, notamment avec le développement des pistes cyclables, du covoiturage, de l’autopartage';
const Q_RECYCLER = 'Soumettre au recyclage des déchets naturels ou industriels pour en faire un nouvel usage';
const Q_OFFICIEL =
  'En 1992, le Sommet de la Terre à Rio, tenu sous l’égide des Nations unies, officialise la notion de développement durable';
const Q_PASSAGE = "Fait de passer graduellement d'un état à un autre";

// ——— Notion 1 : la nature en ville ———

const natureVille: Notion = {
  classe: 'CM2',
  id: 'gcm2-nature-ville',
  title: 'La nature en ville',
  hint: 'Pense aux plantes, aux animaux et à l’eau en ville.',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'usage',
      text: 'En ville, la nature aide à rafraîchir et à limiter les effets des inondations.',
      source: PLAN,
      citation: Q_FRAIS,
    },
  ],
  memo: [
    'En ville, les parcs et les arbres aident la **biodiversité**.',
    'La **trame verte** (terre) et la **trame bleue** (eau) relient des milieux naturels.',
    'Exemple : une allée d’arbres, un **corridor écologique**, relie deux parcs.',
  ],
  faits: [
    {
      q: 'À quoi sert la trame verte et bleue pour les animaux et les plantes ?',
      indice: 'Pense à un hérisson bloqué entre deux jardins fermés.',
      bulles: [
        'Imagine un hérisson qui cherche à manger dans un autre jardin.',
        'Cherche ce qu’un réseau de milieux reliés permet aux êtres vivants.',
      ],
      a: 'à leur permettre de circuler et de vivre',
      wrong: [
        { label: 'à les enfermer chacun dans un seul parc', why: 'Au contraire : elle relie les milieux naturels.' },
        {
          label: 'à les remplacer par des routes',
          why: 'Elle préserve et restaure des milieux naturels, elle ne les remplace pas.',
        },
        { label: 'à les séparer par des clôtures', why: 'La trame verte et bleue sert à relier, pas à séparer.' },
      ],
      gap: [
        'La trame verte et bleue aide les espèces animales et végétales à ',
        ' d’un milieu naturel à un autre.',
        ['circuler', 'se déplacer', 'passer', 'aller', 'voyager', 'se rendre', 'migrer', 'bouger', 'se promener'],
      ],
      quote: Q_TVB,
      explain: 'Les espèces doivent pouvoir circuler, s’alimenter, se reproduire et se reposer.',
      src: TRAME,
    },
    {
      q: 'Dans la trame verte et bleue, que désigne la trame bleue ?',
      indice: 'Pense à la couleur : que montre-t-elle souvent sur une carte ?',
      bulles: [
        'Regarde une carte : repère la couleur des fleuves et des lacs.',
        'Relie cette couleur aux milieux où il y a de l’eau.',
      ],
      a: 'les rivières, les étangs et les zones humides',
      wrong: [
        { label: 'les toits des immeubles', why: 'La trame bleue concerne l’eau, pas les toits.' },
        { label: 'les pistes cyclables', why: 'Une piste cyclable sert aux vélos : ce n’est pas un milieu d’eau.' },
        { label: 'les milieux naturels sur la terre ferme', why: 'Ceux-là forment la trame verte.' },
      ],
      gap: ['Les milieux d’eau et les milieux humides forment la trame ', '.', ['bleue', 'bleu']],
      choix: ['bleue', 'verte', 'noire', 'brune'],
      quote: Q_BLEUE,
      explain: 'La trame bleue regroupe les réseaux d’eau et les zones humides.',
      src: TRAME,
    },
    {
      q: 'Que relie un corridor écologique ?',
      indice: 'Pense à un couloir entre deux coins pleins de vie.',
      bulles: [
        'Imagine un couloir : il mène d’un endroit à un autre.',
        'Cherche des endroits où vivent beaucoup d’espèces.',
      ],
      a: 'des réservoirs de biodiversité',
      wrong: [
        { label: 'des parkings', why: 'Un parking accueille des voitures, pas une riche variété d’êtres vivants.' },
        {
          label: 'des grandes routes',
          why: 'Les routes servent aux véhicules et peuvent couper les milieux naturels.',
        },
        { label: 'des zones commerciales', why: 'Un corridor écologique concerne les milieux naturels.' },
      ],
      gap: ['Un corridor écologique relie des réservoirs de ', ' (mot qui commence par « bio »).', ['biodiversité']],
      quote: Q_CORRIDORS,
      explain: 'Les corridors écologiques relient les réservoirs de biodiversité entre eux.',
      src: TRAME,
    },
    {
      q: 'Que peut apporter la nature à une ville quand il fait chaud ?',
      indice: 'Pense à ce que tu ressens sous un grand arbre.',
      bulles: ['Imagine-toi en été sous les arbres d’un parc.', 'Compare avec un parking en plein soleil.'],
      a: 'du rafraîchissement',
      wrong: [
        { label: 'davantage de chaleur', why: 'La nature aide au contraire à rafraîchir la ville.' },
        { label: 'plus de goudron', why: 'Le goudron n’est pas un élément de la nature.' },
        { label: 'plus de bruit de moteurs', why: 'Les moteurs ne viennent pas de la nature.' },
      ],
      gap: ['Quand il fait chaud en ville, la nature aide à faire baisser la ', '.', ['température', 'chaleur']],
      quote: Q_FRAIS,
      explain: 'La nature rafraîchit la ville et limite les effets des inondations.',
      src: PLAN,
    },
    {
      q: 'Quel geste favorise la nature dans les espaces verts ?',
      indice: 'Choisis le geste qui laisse de la place au vivant.',
      bulles: [
        'Demande-toi, pour chaque geste : aide-t-il les êtres vivants ?',
        'Élimine les gestes qui abîment ou retirent les plantes.',
      ],
      a: 'planter des espèces d’arbres de la région',
      wrong: [
        {
          label: 'couvrir toute la pelouse de béton',
          why: 'Le béton retire de la place à la nature.',
        },
        {
          label: 'tondre le plus souvent possible',
          why: 'Le ministère conseille au contraire de faucher (couper l’herbe) plus tard.',
        },
        {
          label: 'ajouter des produits chimiques sur les plantes',
          why: 'Le ministère conseille d’arrêter les traitements chimiques sur les plantes.',
        },
      ],
      gap: [
        'Planter des essences (espèces d’arbres) qui poussent naturellement près de chez nous, c’est choisir des essences ',
        '.',
        [
          'locales',
          'locale',
          'régionales',
          'régionale',
          'de la région',
          'du coin',
          'du pays',
          'indigènes',
          'autochtones',
        ],
      ],
      quote: Q_GESTES,
      explain: 'Les « essences locales » sont les espèces d’arbres et de plantes de la région.',
      src: TRAME,
    },
  ],
  paires3: [
    ['Biodiversité', 'La variété des êtres vivants'],
    ['Trame bleue', 'Les milieux d’eau et humides'],
    ['Corridor écologique', 'Un passage entre des milieux naturels'],
  ],
  paires5: [
    ['Biodiversité', 'La variété des êtres vivants'],
    ['Trame bleue', 'Les milieux d’eau et humides'],
    ['Corridor écologique', 'Un passage entre des milieux naturels'],
    ['Trame verte', 'Les milieux naturels sur la terre'],
    ['Trame verte et bleue', 'Un réseau pour que les espèces circulent'],
  ],
  libres: [
    {
      q: 'Quel mot désigne la variété des êtres vivants ?',
      indice: 'Pense à un parc rempli de plantes et d’animaux différents.',
      bulles: [
        'Pense à toutes les plantes et tous les animaux d’un parc.',
        'Cherche un seul mot qui résume toute cette variété.',
      ],
      accepted: [
        'biodiversité',
        'la biodiversité',
        'diversité biologique',
        'la diversité biologique',
        'diversité du vivant',
        'la diversité du vivant',
      ],
      traps: [
        { text: 'biodéchet', why: 'Un biodéchet est un reste de cuisine ou de jardin.' },
        { text: 'biologie', why: 'La biologie est la science du vivant, pas sa variété.' },
        { text: 'diversité', why: 'Tu y es presque : cherche le mot qui parle aussi du vivant.' },
      ],
      quote: Q_VIVANT,
      explain: 'La biodiversité, c’est la diversité du vivant.',
      src: PLAN,
    },
    {
      q: 'Comment appelle-t-on un passage qui relie des réservoirs de biodiversité ?',
      indice: 'Pense au chemin qu’un animal suit d’un milieu à l’autre.',
      bulles: [
        'Imagine deux coins de nature séparés par une ville.',
        'Rappelle-toi le nom de ce qui permet de passer entre eux.',
      ],
      accepted: [
        'corridor',
        'un corridor',
        'le corridor',
        'corridor écologique',
        'un corridor écologique',
        'le corridor écologique',
        'corridors écologiques',
        'des corridors écologiques',
        'corridors',
        'couloir',
        'un couloir',
        'couloir écologique',
        'un couloir écologique',
      ],
      traps: [
        { text: 'réservoir', why: 'Un réservoir est un des milieux reliés, pas le passage.' },
        { text: 'parc', why: 'Un parc est un lieu. On cherche le nom du passage entre des milieux.' },
      ],
      quote: Q_CORRIDORS,
      explain: 'Les réservoirs de biodiversité sont reliés par des corridors écologiques.',
      src: TRAME,
    },
    {
      q: 'La nature rafraîchit la ville. De quel danger, lié à l’eau, limite-t-elle les effets ?',
      indice: 'Pense à ce qui arrive après de très grosses pluies.',
      bulles: [
        'Imagine une rue pendant un très gros orage.',
        'Cherche le nom de l’eau qui déborde et recouvre le sol.',
      ],
      accepted: [
        'inondations',
        'inondation',
        'les inondations',
        'des inondations',
        'l’inondation',
        'une inondation',
        'crues',
        'les crues',
        'des crues',
        'crue',
        'la crue',
        'une crue',
      ],
      traps: [
        { text: 'sécheresse', why: 'La sécheresse est un manque d’eau. On cherche un trop-plein d’eau.' },
        { text: 'pollution', why: 'La pollution salit. On cherche un danger dû à trop d’eau.' },
      ],
      quote: Q_FRAIS,
      explain: 'La nature limite les effets des inondations.',
      src: PLAN,
    },
  ],
  docs: [
    {
      title: 'Le projet du quartier des Saules',
      lines: [
        'Deux petits parcs sont séparés par de grandes rues.',
        'La commune veut planter une longue allée d’arbres entre les deux parcs.',
        'Les oiseaux et les insectes pourront passer de l’un à l’autre.',
      ],
      qs: [
        {
          q: 'Quel rôle jouera l’allée d’arbres ?',
          indice: 'Relis la dernière ligne : qui pourra passer ?',
          bulles: [
            'Relis la dernière ligne du texte.',
            'Cherche à quoi servira l’allée pour les oiseaux et les insectes.',
          ],
          a: 'un passage entre deux milieux naturels',
          wrong: [
            { label: 'un parking pour les voitures', why: 'Le texte parle d’arbres et d’animaux, pas de voitures.' },
            { label: 'une barrière contre les oiseaux', why: 'Au contraire, les oiseaux pourront passer.' },
          ],
          quote: Q_CONNECTER,
          explain: 'En ville, on relie les espaces verts pour que les espèces circulent.',
          src: TRAME,
        },
      ],
      ecrire: [
        {
          q: 'Complète en un mot, qui commence par « cor » : l’allée d’arbres forme un … écologique.',
          indice: 'Pense au nom d’un passage entre deux milieux naturels.',
          bulles: [
            'Imagine le chemin des oiseaux d’un parc à l’autre.',
            'Rappelle-toi le nom d’un passage entre des milieux naturels.',
          ],
          accepted: ['corridor', 'un corridor', 'corridor écologique', 'un corridor écologique'],
          traps: [
            { text: 'parc', why: 'Les parcs sont aux deux bouts. L’allée est le passage entre eux.' },
            { text: 'réservoir', why: 'Un réservoir de biodiversité est un milieu riche, pas le passage.' },
          ],
          quote: Q_CORRIDORS,
          explain: 'Un corridor écologique relie des milieux naturels.',
          src: TRAME,
        },
      ],
    },
    {
      title: 'Une cour qui change',
      lines: [
        'La cour d’une école est entièrement recouverte de goudron. En été, il y fait très chaud.',
        'On retire une partie du goudron pour planter des arbres et des buissons.',
      ],
      qs: [
        {
          q: 'Quel effet peut-on attendre des plantations ?',
          indice: 'Relis la première ligne : quel est le problème en été ?',
          bulles: ['Repère le problème décrit à la première ligne.', 'Demande-toi ce que les arbres vont changer.'],
          a: 'une cour plus fraîche',
          wrong: [
            { label: 'une cour plus chaude', why: 'La nature aide à rafraîchir la ville.' },
            { label: 'moins d’êtres vivants', why: 'Des plantes en plus offrent de la place au vivant.' },
          ],
          quote: Q_FRAIS,
          explain: 'La nature améliore la résistance des villes à la chaleur en les rafraîchissant.',
          src: PLAN,
        },
        {
          q: 'En plus de la fraîcheur, que peut améliorer cette nature ?',
          indice: 'Pense à la vie des élèves dans cette cour.',
          bulles: [
            'Imagine la cour avec des arbres et des buissons.',
            'Cherche ce qui devient plus agréable pour les élèves.',
          ],
          a: 'le cadre de vie des élèves',
          wrong: [
            { label: 'la vitesse des voitures', why: 'Les plantations ne concernent pas la vitesse des voitures.' },
            { label: 'la quantité de goudron', why: 'On a justement retiré du goudron.' },
          ],
          quote: Q_SANTE,
          explain: 'La nature participe à améliorer la santé et le cadre de vie des habitants.',
          src: PLAN,
        },
      ],
    },
    {
      title: 'La rivière du bourg',
      lines: [
        'Une rivière traverse la commune.',
        'La mairie laisse pousser des plantes sur ses deux bords.',
        'Des insectes et des oiseaux y trouvent de la place.',
      ],
      qs: [
        {
          q: 'De quelle trame la rivière fait-elle partie ?',
          indice: 'Demande-toi si une rivière est un milieu d’eau ou de terre.',
          bulles: [
            'Repère à la première ligne ce qui traverse la commune.',
            'Rappelle-toi la couleur donnée aux milieux d’eau.',
          ],
          a: 'la trame bleue',
          wrong: [
            { label: 'la trame verte', why: 'La trame verte concerne les milieux sur la terre.' },
            { label: 'la trame noire', why: 'La trame noire concerne la nuit et l’éclairage.' },
          ],
          quote: Q_BLEUE,
          explain: 'Les rivières font partie de la trame bleue.',
          src: TRAME,
        },
      ],
      ecrire: [
        {
          q: 'Plantes, insectes et oiseaux : écris le mot qui désigne cette variété d’êtres vivants.',
          indice: 'Cherche dans le mémo ce que les parcs et les arbres aident.',
          bulles: [
            'Relis les deux dernières lignes : repère les êtres vivants.',
            'Cherche un seul mot qui résume toute cette variété.',
          ],
          accepted: [
            'biodiversité',
            'la biodiversité',
            'diversité biologique',
            'la diversité biologique',
            'diversité du vivant',
            'la diversité du vivant',
          ],
          traps: [
            { text: 'biodéchet', why: 'Un biodéchet est un reste de cuisine ou de jardin.' },
            { text: 'trame bleue', why: 'La trame bleue désigne les milieux d’eau, pas la variété du vivant.' },
          ],
          quote: Q_VIVANT,
          explain: 'La biodiversité, c’est la diversité du vivant.',
          src: PLAN,
        },
      ],
    },
  ],
};

// ——— Notion 2 : recycler ———

const recycler: Notion = {
  classe: 'CM2',
  id: 'gcm2-recycler',
  title: 'Recycler',
  hint: 'Demande-toi : l’objet est-il évité, utilisé encore ou transformé ?',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'savais-tu',
      text: 'En France, depuis 2024, particuliers et professionnels sont concernés par le tri des biodéchets.',
      source: BIO,
      citation: Q_TRI,
    },
  ],
  memo: [
    '**Recycler**, c’est traiter des déchets pour en faire un nouvel usage.',
    'Évite un déchet grâce au **réemploi**, pour sortir de l’**économie linéaire**.',
    'Exemple : tes épluchures, des **biodéchets**, deviennent du **compost**.',
  ],
  faits: [
    {
      q: 'Que veut dire recycler un déchet ?',
      indice: 'Pense à du vieux papier qui redevient utile.',
      bulles: [
        'Imagine un vieux journal transformé en carton.',
        'Cherche ce que devient la matière après ce traitement.',
      ],
      a: 'le traiter pour en faire un nouvel usage',
      wrong: [
        { label: 'le laisser par terre', why: 'Un déchet abandonné n’a aucun nouvel usage.' },
        { label: 'le cacher dans un placard', why: 'Le cacher ne le transforme pas.' },
        { label: 'le jeter avec tout le reste', why: 'Un déchet mélangé et jeté n’est pas recyclé.' },
      ],
      gap: ['Recycler des déchets, c’est les traiter pour pouvoir s’en ', ' à nouveau.', ['servir', 'resservir']],
      quote: Q_RECYCLER,
      explain: 'Recycler donne un nouvel usage à la matière des déchets.',
      src: 'cnrtl-recycler',
    },
    {
      q: 'Que peut-on mettre dans un composteur ?',
      indice: 'Pense à ce que tu enlèves avant de cuire une carotte.',
      bulles: [
        'Imagine ce qui reste après avoir préparé des légumes.',
        'Élimine les objets qui ne se décomposent pas dans un jardin.',
      ],
      a: 'des épluchures de légumes',
      wrong: [
        { label: 'une bouteille en verre', why: 'Le verre n’est pas un reste de cuisine qui se décompose.' },
        { label: 'une pile usée', why: 'Une pile n’est pas un déchet de cuisine.' },
        { label: 'un jouet en plastique', why: 'Le plastique du jouet n’est pas un reste de repas.' },
      ],
      gap: [
        'Dans un composteur, on peut mettre des ',
        ' de fruits et de légumes.',
        [
          'épluchures',
          'épluchure',
          'pelures',
          'pelure',
          'peaux',
          'restes',
          'déchets',
          'trognons',
          'morceaux',
          'bouts',
          'fanes',
          'écorces',
          'cosses',
        ],
      ],
      quote: Q_COMPOSTER,
      explain: 'Épluchures, coquilles d’œuf et restes de repas vont au composteur.',
      src: BIO,
    },
    {
      q: 'À quoi peut servir le compost fait à la maison ?',
      indice: 'Pense à ce qui ressemble à de la terre.',
      bulles: [
        'Imagine des restes de cuisine devenus comme de la terre.',
        'Cherche où l’on peut utiliser cette sorte de terre.',
      ],
      a: 'à nourrir les plantes du jardin',
      wrong: [
        { label: 'à fabriquer des vitres', why: 'Le compost ressemble à un terreau, pas à du verre.' },
        { label: 'à construire des routes', why: 'Le compost est utilisé pour le jardinage.' },
        { label: 'à emballer les cadeaux', why: 'Le compost est une sorte de terre, pas un emballage.' },
      ],
      gap: [
        'Le compost se présente comme un ',
        ' que l’on utilise pour ses plantes.',
        ['terreau', 'engrais', 'engrais naturel', 'terreau naturel', 'humus', 'fertilisant'],
      ],
      quote: Q_TERREAU,
      explain: 'Le compost est un terreau utile pour les plantes de jardinage.',
      src: BIO,
    },
    {
      q: 'Depuis le 1er janvier 2024 en France, qui est concerné par le tri des biodéchets ?',
      indice: 'Pense à tous les endroits où l’on prépare des repas.',
      bulles: ['Remarque la date : une nouvelle règle commence en 2024.', 'Retiens que la loi demande ce tri à tous.'],
      a: 'les particuliers comme les professionnels',
      wrong: [
        { label: 'seulement les restaurants', why: 'Les particuliers sont concernés aussi.' },
        { label: 'seulement les jardiniers', why: 'Le tri concerne tout le monde, pas un seul métier.' },
        { label: 'personne', why: 'Le tri des biodéchets est généralisé.' },
      ],
      gap: [
        'Depuis 2024, en France, le tri des biodéchets concerne les professionnels et aussi les ',
        '.',
        ['particuliers', 'ménages', 'familles', 'foyers', 'habitants', 'citoyens', 'personnes', 'gens'],
      ],
      quote: Q_TRI,
      explain: 'Le tri est généralisé : il concerne les professionnels et les particuliers.',
      src: BIO,
    },
    {
      q: 'Quel geste permet à un objet de servir plus longtemps ?',
      indice: 'Pense à un jouet cassé que l’on veut garder.',
      bulles: ['Imagine un vélo dont la chaîne est cassée.', 'Choisis le geste qui le remet en marche.'],
      a: 'le réparer',
      wrong: [
        { label: 'le jeter tout de suite', why: 'Jeter arrête l’usage de l’objet.' },
        { label: 'le brûler', why: 'Un objet brûlé ne sert plus.' },
        { label: 'en acheter un neuf sans raison', why: 'Cela ne prolonge pas la vie de l’ancien objet.' },
      ],
      gap: [
        'Pour qu’un objet cassé serve encore, on peut le ',
        '.',
        [
          'réparer',
          'faire réparer',
          'recoller',
          'raccommoder',
          'arranger',
          'rafistoler',
          'retaper',
          'dépanner',
          'bricoler',
          'restaurer',
          'remettre en état',
        ],
      ],
      quote: Q_DUREE,
      explain: 'La réparation, l’occasion et le don allongent la durée d’usage des produits.',
      src: CIRC,
    },
  ],
  paires3: [
    ['Recycler', 'Traiter des déchets pour un nouvel usage'],
    ['Biodéchet', 'Reste de cuisine ou de jardin'],
    ['Réemploi', 'Utiliser encore un objet'],
  ],
  paires5: [
    ['Recycler', 'Traiter des déchets pour un nouvel usage'],
    ['Biodéchet', 'Reste de cuisine ou de jardin'],
    ['Réemploi', 'Utiliser encore un objet'],
    ['Composteur', 'Bac où des restes se transforment'],
    ['Déchets verts', 'Tontes de pelouse et feuilles mortes'],
  ],
  ordre: ['éviter de produire le déchet', 'réutiliser un déchet', 'recycler', 'valoriser d’une autre façon'],
  consigne: {
    prompt: 'Range ces choix face aux déchets, du premier à préférer au dernier.',
    hint: 'Demande-toi, pour chaque choix : l’objet doit-il être beaucoup transformé ?',
    why: 'La loi donne un ordre de priorité : prévention, réutilisation, recyclage, puis valorisation.',
    fin: 'Retiens le premier choix :',
    bulles: [
      'Cherche d’abord le choix qui ne crée aucun déchet.',
      'Place ensuite réutiliser, puis recycler, et enfin valoriser d’une autre façon.',
    ],
    quote: Q_PRIORITE,
    src: CIRC,
  },
  libres: [
    {
      q: 'Quel verbe veut dire « traiter des déchets pour un nouvel usage » ?',
      indice: 'Ce verbe parle d’une matière qui repart pour un nouveau tour.',
      bulles: [
        'Pense à une bouteille traitée pour redevenir utile.',
        'Cherche le verbe qui contient l’idée d’un nouveau tour.',
      ],
      accepted: ['recycler'],
      traps: [
        { text: 'jeter', why: 'Jeter ne donne pas de nouvel usage.' },
        { text: 'récupérer', why: 'Récupérer, c’est reprendre un objet. Le traitement n’est pas fait.' },
      ],
      quote: Q_RECYCLER,
      explain: 'Le verbe est recycler.',
      src: 'cnrtl-recycler',
    },
    {
      q: 'Écris le nom du terreau que donnent des épluchures décomposées.',
      indice: 'Le nom ressemble à celui du bac qui le fabrique.',
      bulles: [
        'Imagine des épluchures qui se transforment pendant des mois.',
        'Rappelle-toi le nom de la sorte de terre obtenue.',
      ],
      accepted: ['compost', 'le compost', 'du compost', 'un compost'],
      traps: [
        { text: 'composteur', why: 'Le composteur est le bac. On demande ce qu’on obtient.' },
        { text: 'plastique', why: 'Le plastique n’est pas fabriqué avec des restes de cuisine.' },
      ],
      quote: Q_TERREAU,
      explain: 'On obtient du compost.',
      src: BIO,
    },
    {
      q: 'Écris la couleur qui complète : « les tontes de pelouse sont des déchets … ».',
      indice: 'Pense à la couleur de l’herbe fraîche.',
      bulles: [
        'Pense à l’endroit d’où viennent ces déchets : le jardin.',
        'Choisis la couleur liée aux plantes des jardins.',
      ],
      accepted: ['verts', 'vert', 'déchets verts', 'des déchets verts'],
      traps: [
        { text: 'bleus', why: 'On parle de « déchets verts » pour les parcs et les jardins.' },
        { text: 'jaunes', why: 'Même sèches, les feuilles mortes sont classées dans les déchets verts.' },
      ],
      quote: Q_VERTS,
      explain: 'Les déchets des parcs et jardins sont appelés déchets verts.',
      src: BIO,
    },
  ],
  docs: [
    {
      title: 'À la cantine',
      lines: [
        'Après le repas, les élèves mettent les épluchures et les restes dans un bac à part.',
        'Un composteur est installé près du potager de l’école.',
        'Au printemps, les élèves étalent le compost au pied des plantes.',
      ],
      qs: [
        {
          q: 'Que deviennent les restes du repas dans ce texte ?',
          indice: 'Relis la dernière ligne : qu’étalent les élèves ?',
          bulles: [
            'Suis le trajet des restes, ligne après ligne.',
            'Cherche ce que les élèves mettent au pied des plantes.',
          ],
          a: 'un compost utile au potager',
          wrong: [
            { label: 'du verre neuf', why: 'Des restes de repas ne deviennent pas du verre.' },
            { label: 'des déchets mélangés à la poubelle', why: 'Les élèves les mettent dans un bac à part.' },
          ],
          quote: Q_TERREAU,
          explain: 'Triés puis compostés, les restes servent aux plantes.',
          src: BIO,
        },
      ],
      ecrire: [
        {
          q: 'Écris le mot, en « bio », qui désigne les épluchures et les restes triés.',
          indice: 'Cherche dans le mémo le nom donné aux épluchures.',
          bulles: [
            'Relis la première ligne : repère ce que trient les élèves.',
            'Rappelle-toi le nom des déchets de cuisine ou de jardin.',
          ],
          accepted: ['biodéchets', 'des biodéchets', 'les biodéchets', 'biodéchet', 'un biodéchet'],
          traps: [
            { text: 'biodiversité', why: 'La biodiversité est la variété des êtres vivants.' },
            { text: 'compost', why: 'Le compost vient après : on demande le nom des restes.' },
          ],
          quote: Q_TRI,
          explain: 'Les restes de cuisine sont des biodéchets.',
          src: BIO,
        },
      ],
    },
    {
      title: 'Le vélo trop petit',
      lines: [
        'Un enfant a un vélo devenu trop petit. Il roule encore bien.',
        'Sa famille le donne à une voisine plus jeune au lieu de le jeter.',
      ],
      qs: [
        {
          q: 'Pourquoi ce don limite-t-il les déchets ?',
          indice: 'Demande-toi si le vélo roule encore après le don.',
          bulles: [
            'Relis la première ligne : le vélo roule-t-il encore ?',
            'Pense à ce qui arrive au vélo chez la voisine.',
          ],
          a: 'parce que le vélo sert plus longtemps',
          wrong: [
            { label: 'parce que le vélo est fondu', why: 'Le vélo n’est pas transformé : il roule encore.' },
            { label: 'parce que le vélo va au composteur', why: 'Un vélo n’est pas un reste de cuisine.' },
          ],
          quote: Q_DUREE,
          explain: 'Le don allonge la durée d’usage d’un produit.',
          src: CIRC,
        },
        {
          q: 'Comment appeler le modèle « fabriquer, consommer, jeter » que la famille évite ?',
          indice: 'Pense à un chemin tout droit qui finit à la poubelle.',
          bulles: [
            'Imagine le trajet d’un objet fabriqué, utilisé, puis jeté.',
            'Remarque que ce trajet va tout droit, sans revenir.',
          ],
          a: 'une économie linéaire',
          wrong: [
            { label: 'une économie circulaire', why: 'L’économie circulaire cherche justement à moins jeter.' },
            { label: 'un compostage', why: 'Le compostage transforme des restes naturels.' },
          ],
          quote: Q_LINEAIRE,
          explain: 'L’économie linéaire va tout droit : extraire, fabriquer, consommer, jeter.',
          src: CIRC,
        },
      ],
      ecrire: [
        {
          q: 'Écris le mot, en « rée », qui dit que le vélo donné sert encore.',
          indice: 'Pense au mot du mémo qui évite un déchet.',
          bulles: [
            'Remarque que le vélo sert encore, sans être transformé.',
            'Rappelle-toi le nom de ce second service d’un objet.',
          ],
          accepted: ['réemploi', 'le réemploi', 'du réemploi', 'un réemploi', 'réemployer'],
          traps: [
            { text: 'recyclage', why: 'Recycler transforme la matière. Ici, le vélo reste un vélo.' },
            { text: 'compostage', why: 'Le compostage transforme des restes de cuisine ou de jardin.' },
          ],
          quote: Q_REEMPLOI,
          explain: 'Donner un objet encore utile relève du réemploi.',
          src: CIRC,
        },
      ],
    },
    {
      title: 'La lampe en panne',
      lines: [
        'Une lampe ne s’allume plus.',
        'La famille la confie à un atelier au lieu d’en acheter une neuve.',
        'Après une petite réparation, la lampe éclaire de nouveau.',
      ],
      qs: [
        {
          q: 'Quel est l’effet de ce choix sur la lampe ?',
          indice: 'Relis la dernière ligne : que fait la lampe ?',
          bulles: ['Compare la lampe au début et à la fin.', 'Demande-toi si la famille doit la jeter.'],
          a: 'elle sert plus longtemps',
          wrong: [
            {
              label: 'elle devient un déchet tout de suite',
              why: 'La lampe éclaire de nouveau : elle n’est pas jetée.',
            },
            { label: 'elle est transformée en compost', why: 'Une lampe n’est pas un reste de cuisine.' },
          ],
          quote: Q_DUREE,
          explain: 'La réparation allonge la durée d’usage d’un produit.',
          src: CIRC,
        },
      ],
    },
  ],
};

// ——— Notion 3 : l'écoquartier ———

const ecoquartier: Notion = {
  classe: 'CM2',
  id: 'gcm2-ecoquartier',
  title: 'Habiter un écoquartier',
  hint: 'Pense à un quartier : qui le prépare et dans quel but ?',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'metier',
      text: 'Communes, entreprises ou collectifs de citoyens peuvent porter un projet d’écoquartier.',
      source: QUARTIER,
      citation: Q_PORTEURS,
    },
  ],
  memo: [
    'Un **écoquartier** est pensé et géré pour le **développement durable**.',
    'Il peut être neuf ou rénové, sans modèle unique à copier.',
    'Exemple : une commune demande le **label** ÉcoQuartier pour son quartier.',
  ],
  faits: [
    {
      q: 'La démarche ÉcoQuartier veut une nouvelle façon de gérer la ville : laquelle ?',
      indice: 'Pense à une ville faite pour longtemps.',
      bulles: [
        'Pense aux habitants d’aujourd’hui et à ceux de demain.',
        'Choisis la façon de faire qui pense aussi à plus tard.',
      ],
      a: 'durablement',
      wrong: [
        { label: 'le plus vite possible', why: 'La démarche cherche à faire durer, pas à aller vite.' },
        { label: 'pour quelques mois seulement', why: 'La ville est pensée pour longtemps.' },
        { label: 'sans penser à la nature', why: 'Le développement durable tient compte de la nature.' },
      ],
      gap: [
        'La démarche ÉcoQuartier veut gérer la ville de façon ',
        ', pour aujourd’hui et pour demain.',
        ['durable', 'soutenable', 'responsable', 'écoresponsable', 'éco-responsable', 'écologique'],
      ],
      quote: Q_FACON,
      explain: 'La démarche vise à concevoir, construire et gérer la ville durablement.',
      src: QUARTIER,
    },
    {
      q: 'Quels quartiers le label ÉcoQuartier met-il en valeur ?',
      indice: 'Pense à un développement qui tient compte de demain.',
      bulles: [
        'Pense à ce qu’un label récompense : de bons principes.',
        'Cherche les quartiers qui pensent à aujourd’hui et à demain.',
      ],
      a: 'des quartiers qui respectent le développement durable',
      wrong: [
        { label: 'les quartiers les plus grands', why: 'Le label ne mesure pas la taille d’un quartier.' },
        {
          label: 'les quartiers avec le plus de magasins',
          why: 'Le nombre de magasins n’est pas ce que regarde ce label.',
        },
        {
          label: 'les quartiers les plus anciens',
          why: 'L’âge ne suffit pas : le label regarde les principes suivis.',
        },
      ],
      gap: [
        'Le label ÉcoQuartier distingue des quartiers qui respectent les principes du développement ',
        '.',
        ['durable', 'soutenable'],
      ],
      choix: ['durable', 'économique', 'industriel', 'touristique'],
      quote: Q_LABEL,
      explain: 'Le label valorise des quartiers qui respectent le développement durable.',
      src: QUARTIER,
    },
    {
      q: 'Un écoquartier peut-il concerner un quartier déjà construit ?',
      indice: 'Pense à de vieux immeubles que l’on remet en état.',
      bulles: [
        'Imagine un vieux quartier avec des travaux.',
        'Demande-toi si la démarche accepte aussi ce genre de projet.',
      ],
      a: 'oui, il peut être neuf ou rénové',
      wrong: [
        { label: 'non, il doit être entièrement neuf', why: 'La démarche accompagne aussi les rénovations.' },
        { label: 'non, il doit être sans maisons', why: 'Un quartier comprend des lieux où vivre.' },
        {
          label: 'oui, mais seulement à Paris',
          why: 'La démarche concerne la métropole et l’outre-mer, villes et campagnes.',
        },
      ],
      gap: [
        'Un projet d’écoquartier peut être un quartier neuf ou la ',
        ' d’un quartier ancien.',
        [
          'rénovation',
          'réhabilitation',
          'restauration',
          'transformation',
          'réfection',
          'remise en état',
          'remise à neuf',
          'modernisation',
          'réparation',
          'reconstruction',
          'amélioration',
        ],
      ],
      quote: Q_PROJETS,
      explain: 'Projets neufs, renouvellement urbain et rénovations sont accompagnés.',
      src: QUARTIER,
    },
    {
      q: 'Qui peut préparer et mener un projet d’écoquartier ?',
      indice: 'Pense à ceux qui habitent, construisent ou dirigent près de chez toi.',
      bulles: [
        'Pense à tous ceux qui peuvent préparer des travaux près de chez toi.',
        'Cherche qui, avec les communes et les entreprises, peut agir.',
      ],
      a: 'une commune, une entreprise ou un groupe de citoyens',
      wrong: [
        { label: 'seulement le gouvernement', why: 'Des acteurs locaux peuvent aussi mener un projet.' },
        { label: 'seulement les commerçants', why: 'D’autres groupes peuvent agir, comme une commune.' },
        { label: 'seulement un pays étranger', why: 'Des acteurs locaux peuvent porter le projet.' },
      ],
      gap: [
        'Une commune, une entreprise ou un collectif de ',
        ' peut mener un projet.',
        [
          'citoyens',
          'citoyennes',
          'citoyen',
          'habitants',
          'habitantes',
          'personnes',
          'voisins',
          'riverains',
          'résidents',
          'particuliers',
          'gens',
        ],
      ],
      quote: Q_PORTEURS,
      explain: 'Collectivités, aménageurs, entreprises privées ou collectifs citoyens peuvent porter un projet.',
      src: QUARTIER,
    },
    {
      q: 'Existe-t-il un modèle unique d’écoquartier à copier partout ?',
      indice: 'Compare un quartier à la montagne et un autre au bord de la mer.',
      bulles: ['Imagine deux communes très différentes.', 'Demande-toi si un seul dessin peut convenir aux deux.'],
      a: 'non, chaque territoire trouve ses réponses',
      wrong: [
        { label: 'oui, un seul plan pour toute la France', why: 'Le label ne propose pas de modèle tout fait.' },
        { label: 'oui, tous les immeubles sont identiques', why: 'Les projets s’adaptent à leur territoire.' },
        { label: 'oui, celui de la plus grande ville', why: 'Aucune ville ne sert de modèle à copier.' },
      ],
      gap: [
        'Le label ne propose pas de ',
        ' d’écoquartier à copier.',
        ['modèle', 'modèles', 'plan', 'plans', 'type', 'exemple', 'moule', 'patron', 'schéma', 'recette'],
      ],
      quote: Q_MODELE,
      explain: 'La démarche n’apporte pas de solution toute faite.',
      src: QUARTIER,
    },
  ],
  paires3: [
    ['Écoquartier', 'Quartier pensé pour le développement durable'],
    ['Label', 'Marque qui reconnaît un projet'],
    ['Rénovation', 'Remise en bon état'],
  ],
  paires5: [
    ['Écoquartier', 'Quartier pensé pour le développement durable'],
    ['Label', 'Marque qui reconnaît un projet'],
    ['Rénovation', 'Remise en bon état'],
    ['Acteur', 'Personne ou groupe qui agit'],
    ['Projet neuf', 'Quartier qui n’existait pas encore'],
  ],
  libres: [
    {
      q: 'Comment s’appelle un quartier pensé, construit et géré pour le développement durable ?',
      indice: 'Ce mot réunit une idée de nature et un lieu où l’on habite.',
      bulles: ['Pense au mot « quartier ».', 'Ajoute devant lui le début du mot « écologie ».'],
      accepted: [
        'écoquartier',
        'un écoquartier',
        'l’écoquartier',
        'éco-quartier',
        'un éco-quartier',
        'éco quartier',
        'un éco quartier',
        'écoquartiers',
      ],
      traps: [
        { text: 'lotissement', why: 'Un lotissement est un ensemble de terrains : rien n’y dit « durable ».' },
        { text: 'métropole', why: 'Une métropole est bien plus grande qu’un quartier.' },
      ],
      quote: Q_FACON,
      explain: 'La démarche qui vise la ville durable à l’échelle d’un quartier s’appelle ÉcoQuartier.',
      src: QUARTIER,
    },
    {
      q: 'Aucune commune n’est forcée de demander le label. La démarche est donc … ?',
      indice: 'Pense à un élève qui lève la main sans qu’on l’oblige.',
      bulles: [
        'Demande-toi qui décide de demander le label.',
        'Cherche l’adjectif qui dit qu’on agit par son propre choix.',
      ],
      accepted: [
        'volontaire',
        'une démarche volontaire',
        'facultative',
        'facultatif',
        'libre',
        'optionnelle',
        'optionnel',
        'au choix',
      ],
      traps: [
        { text: 'obligatoire', why: 'Obligatoire veut dire forcé. Ici, la commune choisit.' },
        { text: 'interdite', why: 'La commune a le droit de demander le label.' },
      ],
      quote: Q_VOLONTAIRE,
      explain: 'Chercher à obtenir le label est une démarche volontaire.',
      src: QUARTIER,
    },
    {
      q: 'Quel mot de cinq lettres nomme la reconnaissance donnée aux écoquartiers ?',
      indice: 'La première lettre est un « l ».',
      bulles: ['Pense à la marque qu’une commune peut demander.', 'Compte cinq lettres pour vérifier ton mot.'],
      accepted: ['label', 'un label', 'le label'],
      traps: [
        { text: 'titre', why: 'Un titre nomme un livre ou un film. Cherche le mot de la démarche.' },
        { text: 'logo', why: 'Un logo est un dessin. Ici, on cherche le nom de la reconnaissance.' },
      ],
      quote: Q_LABEL,
      explain: 'On parle du label ÉcoQuartier.',
      src: QUARTIER,
    },
  ],
  docs: [
    {
      title: 'Une ancienne usine',
      lines: [
        'Dans une commune, une usine fermée laisse un grand terrain vide près du centre.',
        'La mairie et des habitants préparent ensemble des logements, un jardin et des pistes cyclables.',
        'Ils veulent demander le label ÉcoQuartier.',
      ],
      qs: [
        {
          q: 'Pourquoi ce projet peut-il entrer dans la démarche ?',
          indice: 'Remarque que le terrain était déjà utilisé avant.',
          bulles: [
            'Relis la première ligne : que trouvait-on sur ce terrain ?',
            'Demande-toi si la démarche accepte de transformer la ville déjà là.',
          ],
          a: 'parce qu’elle accompagne aussi la transformation de la ville existante',
          wrong: [
            {
              label: 'parce qu’il faut toujours construire dans les champs',
              why: 'La démarche privilégie les projets qui évitent d’étendre le sol construit.',
            },
            {
              label: 'parce que la demande du label est obligatoire',
              why: 'Demander le label est une démarche volontaire.',
            },
          ],
          quote: Q_PROJETS,
          explain: 'Le renouvellement urbain, c’est refaire la ville sur la ville : il est accompagné.',
          src: QUARTIER,
        },
        {
          q: 'La mairie est-elle obligée de demander le label ?',
          indice: 'Relis la dernière ligne : repère le verbe « vouloir ».',
          bulles: ['Relis la dernière ligne du texte.', 'Demande-toi si la commune choisit ou si elle doit obéir.'],
          a: 'non, c’est un choix volontaire',
          wrong: [
            { label: 'oui, tous les quartiers doivent le demander', why: 'La démarche est volontaire.' },
            { label: 'oui, sinon les habitants doivent partir', why: 'Rien de tel : le label est un choix.' },
          ],
          quote: Q_VOLONTAIRE,
          explain: 'Chercher à obtenir le label est une démarche volontaire et partagée.',
          src: QUARTIER,
        },
      ],
    },
    {
      title: 'Deux communes, deux projets',
      lines: [
        'Une commune de montagne et une commune au bord de la mer préparent chacune un écoquartier.',
        'Leurs plans sont très différents.',
      ],
      qs: [
        {
          q: 'Pourquoi des plans différents sont-ils normaux ?',
          indice: 'Compare la montagne et le bord de la mer.',
          bulles: [
            'Repère les deux lieux cités à la première ligne.',
            'Demande-toi pourquoi un même plan conviendrait mal aux deux.',
          ],
          a: 'parce que chaque quartier s’adapte à son territoire',
          wrong: [
            { label: 'parce qu’une des communes s’est trompée', why: 'Il n’y a pas un seul bon plan.' },
            { label: 'parce qu’il faut copier un modèle unique', why: 'La démarche ne propose pas de modèle.' },
          ],
          quote: Q_LABEL,
          explain: 'Le label valorise des quartiers adaptés aux caractéristiques de leur territoire.',
          src: QUARTIER,
        },
      ],
    },
    {
      title: 'Au village',
      lines: [
        'Un village de campagne veut remettre en bon état une ancienne ferme.',
        'Un collectif de citoyens prépare des logements et un jardin partagé.',
      ],
      qs: [
        {
          q: 'Un projet à la campagne peut-il entrer dans la démarche ?',
          indice: 'Demande-toi si la démarche s’arrête aux grandes villes.',
          bulles: [
            'Repère à la première ligne où se trouve le projet.',
            'Demande-toi si la démarche concerne aussi les villages.',
          ],
          a: 'oui, la campagne est aussi concernée',
          wrong: [
            {
              label: 'non, seules les grandes villes le peuvent',
              why: 'La démarche concerne aussi les villages et les campagnes.',
            },
            { label: 'non, il faut habiter au bord de la mer', why: 'Aucun bord de mer n’est exigé.' },
          ],
          quote: Q_RURAL,
          explain: 'La démarche accompagne aussi des projets à la campagne.',
          src: QUARTIER,
        },
        {
          q: 'Ce projet doit-il copier un modèle tout fait ?',
          indice: 'Pense à deux lieux différents : veulent-ils le même plan ?',
          bulles: [
            'Repère où se trouve le projet et qui le prépare.',
            'Demande-toi si ce village ressemble à tous les autres lieux.',
          ],
          a: 'non, il cherche ses propres réponses',
          wrong: [
            { label: 'oui, celui d’une grande ville', why: 'Aucune ville ne sert de modèle à copier.' },
            { label: 'oui, un plan unique pour la France', why: 'La démarche ne propose pas de modèle tout fait.' },
          ],
          quote: Q_MODELE,
          explain: 'Chaque projet trouve ses propres réponses.',
          src: QUARTIER,
        },
      ],
      ecrire: [
        {
          q: 'Écris le nom, en « rén », de la remise en bon état de la ferme.',
          indice: 'Ce nom finit comme « construction ».',
          bulles: [
            'Relis la première ligne : que veut faire le village ?',
            'Rappelle-toi le nom des travaux qui remettent un lieu à neuf.',
          ],
          accepted: ['rénovation', 'la rénovation', 'une rénovation'],
          traps: [
            { text: 'démolition', why: 'Une démolition détruit. Ici, on remet la ferme en état.' },
            { text: 'réservation', why: 'Une réservation garde une place pour quelqu’un.' },
          ],
          quote: Q_PROJETS,
          explain: 'Remettre un bâtiment en bon état, c’est une rénovation.',
          src: QUARTIER,
        },
      ],
    },
  ],
};

// ——— Notion 4 : la transition ———

const transition: Notion = {
  classe: 'CM2',
  id: 'gcm2-transition',
  title: 'La transition vers un développement durable',
  hint: 'Pense à aujourd’hui et à demain : qui choisit, et pour qui ?',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'histoire',
      text: 'En 1992, au Sommet de la Terre à Rio, le développement durable devient une notion officielle.',
      source: INSEE,
      citation: Q_OFFICIEL,
    },
  ],
  memo: [
    'Une **transition** fait passer, petit à petit, d’un état à un autre.',
    'Le **développement durable** pense à aujourd’hui et aux **générations** futures.',
    'Ses trois **piliers** sont l’économie, le social et l’écologie.',
  ],
  faits: [
    {
      q: 'Qu’est-ce qu’une transition ?',
      indice: 'Pense à un changement qui se fait doucement.',
      bulles: [
        'Imagine l’automne, entre l’été et l’hiver.',
        'Cherche l’idée d’un changement qui avance petit à petit.',
      ],
      a: 'un passage, petit à petit, d’un état à un autre',
      wrong: [
        { label: 'un arrêt définitif', why: 'Une transition est un passage : quelque chose change.' },
        { label: 'un état qui ne change jamais', why: 'Une transition fait justement changer quelque chose.' },
        { label: 'un retour immédiat en arrière', why: 'La transition fait passer vers un autre état, petit à petit.' },
      ],
      gap: ['Une transition fait passer petit à petit d’un état à un ', '.', ['autre', 'nouveau']],
      quote: Q_PASSAGE,
      explain: 'Graduellement veut dire petit à petit.',
      src: 'cnrtl-transition',
    },
    {
      q: 'Le développement durable répond aux besoins du présent en pensant aussi à qui ?',
      indice: 'Pense à ceux qui vivront après toi.',
      bulles: ['Pense au présent, puis regarde vers l’avenir.', 'Cherche qui aura besoin de la planète plus tard.'],
      a: 'aux générations futures',
      wrong: [
        { label: 'à personne d’autre', why: 'Il pense aussi à ceux qui vivront après nous.' },
        { label: 'aux seuls adultes d’aujourd’hui', why: 'La définition parle aussi de l’avenir.' },
        {
          label: 'aux seuls habitants des grandes villes',
          why: 'La définition ne réserve pas cette attention à certaines villes.',
        },
      ],
      gap: [
        'Le développement durable ne doit pas empêcher les générations ',
        ' de répondre à leurs besoins.',
        ['futures', 'future', 'à venir', 'suivantes', 'prochaines', 'de demain', 'qui viendront'],
      ],
      choix: ['futures', 'actuelles', 'passées', 'précédentes'],
      quote: Q_DURABLE,
      explain: 'Répondre à aujourd’hui sans compromettre demain.',
      src: INSEE,
    },
    {
      q: 'Quels sont les trois piliers du développement durable ?',
      indice: 'Pense à l’argent, aux gens et à la nature.',
      bulles: [
        'Imagine un tabouret à trois pieds.',
        'Cherche un pied pour l’argent, un pour les gens, un pour la nature.',
      ],
      a: 'l’économie, l’écologie et le social',
      wrong: [
        { label: 'l’économie, le sport et la publicité', why: 'Le sport et la publicité ne sont pas des piliers.' },
        { label: 'le prix, la vitesse et la taille', why: 'Ces mesures ne parlent ni des gens ni de la nature.' },
        { label: 'la route, le rail et l’avion', why: 'Ce sont des moyens de transport.' },
      ],
      gap: [
        'Les trois piliers du développement durable : l’économie, le social et l’',
        '.',
        ['écologie', 'environnement'],
      ],
      quote: Q_PILIERS,
      explain: 'Un développement efficace, équitable (juste) et soutenable pour la nature.',
      src: INSEE,
    },
    {
      q: 'De quelle société l’économie circulaire veut-elle sortir ?',
      indice: 'Pense aux objets utilisés une seule fois.',
      bulles: [
        'Imagine des objets mis à la poubelle après un seul usage.',
        'Cherche la société que l’on veut quitter pour moins gaspiller.',
      ],
      a: 'la société du tout jetable',
      wrong: [
        { label: 'la société de la réparation', why: 'La réparation fait justement partie de la solution.' },
        { label: 'la société du don', why: 'Le don aide à faire durer les objets.' },
        { label: 'la société du réemploi', why: 'Le réemploi aide au contraire à moins jeter.' },
      ],
      gap: ['L’économie circulaire veut faire quitter la société du tout ', '.', ['jetable']],
      quote: Q_CIRCULAIRE,
      explain: 'On cherche à moins jeter et moins gaspiller.',
      src: CIRC,
    },
    {
      q: 'Quel aménagement fait partie des nouvelles façons de se déplacer ?',
      indice: 'Pense à un chemin réservé à ceux qui pédalent.',
      bulles: ['Imagine un trajet vers l’école sans voiture.', 'Choisis l’aménagement qui aide à bouger autrement.'],
      a: 'des pistes cyclables',
      wrong: [
        {
          label: 'un parking plus grand',
          why: 'Un parking garde les voitures : ce n’est pas une nouvelle façon de bouger.',
        },
        {
          label: 'une voiture pour chaque trajet, toujours seul',
          why: 'Rouler seul en voiture à chaque trajet n’est pas une façon nouvelle.',
        },
        { label: 'une station-service de plus', why: 'Elle sert au carburant des véhicules, pas à bouger autrement.' },
      ],
      gap: [
        'De nouvelles mobilités se développent, avec le covoiturage et les pistes ',
        '.',
        [
          'cyclables',
          'cyclable',
          'à vélos',
          'à vélo',
          'de vélo',
          'de vélos',
          'pour vélos',
          'pour les vélos',
          'vélo',
          'vélos',
          'à bicyclette',
          'cyclistes',
        ],
      ],
      quote: Q_NOUVELLES,
      explain: 'Pistes cyclables, covoiturage et autopartage sont cités par l’ADEME.',
      src: 'ademe-trajets',
    },
  ],
  paires3: [
    ['Transition', 'Passage d’un état à un autre'],
    ['Génération future', 'Les personnes qui viendront après nous'],
    ['Acteur', 'Personne ou groupe qui agit'],
  ],
  paires5: [
    ['Transition', 'Passage d’un état à un autre'],
    ['Génération future', 'Les personnes qui viendront après nous'],
    ['Acteur', 'Personne ou groupe qui agit'],
    ['Développement durable', 'Penser au présent et à l’avenir'],
    ['Covoiturage', 'Partager une voiture pour un trajet'],
  ],
  libres: [
    {
      q: 'Pour quitter le tout jetable, vers quel modèle économique veut-on passer ?',
      indice: 'Pense à la forme d’une boucle.',
      bulles: [
        'Imagine un objet qui sert, puis sert encore.',
        'Cherche l’adjectif qui décrit un trajet formant une boucle.',
      ],
      accepted: [
        'circulaire',
        'économie circulaire',
        'l’économie circulaire',
        'une économie circulaire',
        'modèle circulaire',
        'un modèle circulaire',
        'le modèle circulaire',
      ],
      traps: [
        { text: 'linéaire', why: 'L’économie linéaire va tout droit jusqu’à la poubelle.' },
        { text: 'jetable', why: 'Le tout jetable est justement ce que l’on veut quitter.' },
        { text: 'durable', why: 'Bonne idée, mais cherche le mot précis : il fait penser à une boucle.' },
      ],
      quote: Q_CIRCULAIRE,
      explain: 'On veut passer à un modèle économique plus circulaire.',
      src: CIRC,
    },
    {
      q: 'Écris le mot qui manque : « Penser à aujourd’hui et à demain : le développement … ».',
      indice: 'Pense à quelque chose qui tient longtemps.',
      bulles: [
        'Pense à un développement qui peut continuer longtemps.',
        'Cherche l’adjectif qui parle de ce qui tient dans le temps.',
      ],
      accepted: [
        'durable',
        'soutenable',
        'développement durable',
        'le développement durable',
        'développement soutenable',
      ],
      traps: [
        { text: 'rapide', why: 'La vitesse ne dit rien des générations futures.' },
        { text: 'urbain', why: 'Urbain veut dire « de la ville ».' },
      ],
      quote: Q_DURABLE,
      explain: 'On parle de développement durable.',
      src: INSEE,
    },
    {
      q: 'Habitants, entreprises et mairie font des choix pour un territoire. Quel mot les désigne tous ?',
      indice: 'Ce mot ressemble au verbe « agir ».',
      bulles: ['Pense à la mairie, aux habitants et aux entreprises.', 'Rappelle-toi le nom de ceux qui agissent.'],
      accepted: [
        'acteurs',
        'les acteurs',
        'des acteurs',
        'acteur',
        'un acteur',
        'actrices',
        'les actrices',
        'des actrices',
        'actrice',
        'une actrice',
        'décideurs',
        'les décideurs',
        'des décideurs',
        'participants',
        'les participants',
        'des participants',
      ],
      traps: [
        { text: 'actions', why: 'Une action est ce que l’on fait. On demande qui agit.' },
        { text: 'actualités', why: 'Les actualités sont les nouvelles du moment.' },
      ],
      quote: Q_ACTEURS,
      explain: 'Habitants, communes et entreprises sont des acteurs.',
    },
  ],
  docs: [
    {
      title: 'Le conseil du quartier',
      lines: [
        'La commune veut transformer une rue très passante.',
        'Des habitants demandent des arbres et une piste cyclable.',
        'Des commerçants demandent des places de livraison. La mairie réunit tout le monde.',
      ],
      qs: [
        {
          q: 'Que montre cette réunion ?',
          indice: 'Compte les groupes présents à la réunion.',
          bulles: ['Repère qui parle à chaque ligne.', 'Demande-toi si un seul groupe décide.'],
          a: 'plusieurs acteurs participent aux choix',
          wrong: [
            { label: 'une seule personne a un avis', why: 'Habitants, commerçants et mairie sont présents.' },
            { label: 'la rue ne peut jamais changer', why: 'La commune veut justement la transformer.' },
          ],
          quote: Q_ACTEURS,
          explain: 'Le programme invite à réfléchir aux choix des acteurs.',
        },
        {
          q: 'À quelle échelle ce projet se déroule-t-il ?',
          indice: 'Relis la première ligne : quelle taille a le lieu ?',
          bulles: [
            'Repère le lieu cité à la première ligne.',
            'Demande-toi si ce lieu est proche ou lointain des habitants.',
          ],
          a: 'un territoire de proximité',
          wrong: [
            { label: 'la planète entière', why: 'Il s’agit d’une rue d’une commune.' },
            { label: 'un autre continent', why: 'Le projet est tout près des habitants.' },
          ],
          quote: Q_ECHELLES,
          explain: 'Quartier et commune sont des territoires de proximité.',
        },
      ],
      ecrire: [
        {
          q: 'Écris le mot, en « act », qui réunit les habitants, les commerçants et la mairie.',
          indice: 'Ce mot ressemble au verbe « agir ».',
          bulles: [
            'Relis le texte : repère tous ceux qui donnent un avis.',
            'Rappelle-toi le nom de ceux qui agissent sur un territoire.',
          ],
          accepted: ['acteurs', 'les acteurs', 'des acteurs', 'acteur', 'actrices', 'les actrices', 'des actrices'],
          traps: [
            { text: 'actions', why: 'Une action est ce que l’on fait. On demande qui agit.' },
            { text: 'actualités', why: 'Les actualités sont les nouvelles du moment.' },
          ],
          quote: Q_ACTEURS,
          explain: 'Ceux qui participent aux choix sont des acteurs.',
        },
      ],
    },
    {
      title: 'Choisir pour demain',
      lines: [
        'Une ville garde un espace naturel au lieu de tout construire.',
        'Elle explique : « Les enfants de demain en auront besoin aussi. »',
      ],
      qs: [
        {
          q: 'À quelle idée ce choix correspond-il le mieux ?',
          indice: 'Relis la phrase sur les enfants de demain.',
          bulles: ['Repère à qui pense la ville à la deuxième ligne.', 'Cherche l’idée qui pense aussi à plus tard.'],
          a: 'le développement durable',
          wrong: [
            { label: 'le tout jetable', why: 'Le tout jetable ne garde rien pour demain.' },
            {
              label: 'un développement sans penser à l’avenir',
              why: 'La ville parle justement des enfants de demain.',
            },
          ],
          quote: Q_DURABLE,
          explain: 'La ville pense aux besoins des générations futures.',
          src: INSEE,
        },
      ],
      ecrire: [
        {
          q: 'Les enfants de demain forment une autre … que les adultes. Écris le mot, en « gé ».',
          indice: 'Tes grands-parents et toi n’en partagez pas la même.',
          bulles: [
            'Pense aux personnes nées à peu près à la même époque.',
            'Rappelle-toi le nom de ces groupes d’âge.',
          ],
          accepted: ['générations', 'génération'],
          traps: [
            { text: 'habitations', why: 'Une habitation est un logement, pas un groupe de personnes.' },
            { text: 'élections', why: 'Une élection sert à choisir des élus.' },
          ],
          quote: Q_DURABLE,
          explain: 'Les enfants de demain forment une autre génération.',
          src: INSEE,
        },
      ],
    },
    {
      title: 'La cantine change',
      lines: [
        'Une cantine utilisait des gobelets jetables.',
        'Chaque mois, des gobelets lavables en remplacent une partie.',
        'À la fin de l’année, plus aucun gobelet jetable n’est utilisé.',
      ],
      qs: [
        {
          q: 'Comment appeler ce changement fait petit à petit ?',
          indice: 'Pense au mot pour un passage d’un état à un autre.',
          bulles: ['Compare le début et la fin de l’année.', 'Remarque que le changement avance mois après mois.'],
          a: 'une transition',
          wrong: [
            { label: 'une tradition', why: 'Une tradition se transmet : elle ne décrit pas un changement.' },
            { label: 'un retour en arrière', why: 'La cantine avance vers un nouvel état.' },
          ],
          quote: Q_PASSAGE,
          explain: 'Un passage petit à petit est une transition.',
          src: 'cnrtl-transition',
        },
        {
          q: 'De quelle société la cantine s’éloigne-t-elle ?',
          indice: 'Repère le mot qui décrit les anciens gobelets.',
          bulles: [
            'Relis la première ligne : quels gobelets utilisait-on ?',
            'Demande-toi quelle habitude la cantine abandonne.',
          ],
          a: 'la société du tout jetable',
          wrong: [
            { label: 'la société de la réparation', why: 'Réparer aide à moins jeter : la cantine ne fuit pas cela.' },
            { label: 'la société du don', why: 'Le texte ne parle pas de dons.' },
          ],
          quote: Q_CIRCULAIRE,
          explain: 'La cantine jette moins : elle s’éloigne du tout jetable.',
          src: CIRC,
        },
      ],
    },
  ],
};

export const NOTIONS: readonly Notion[] = [natureVille, recycler, ecoquartier, transition];
export const SKILLS: readonly Skill[] = NOTIONS.map((n) => notion(n));
