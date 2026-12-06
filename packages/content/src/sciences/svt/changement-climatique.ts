import type { Rng } from '../../rng.ts';
import type { Skill } from '../../types.ts';
import { ECO_CLIMAT, MF_METEO, PROGRAMME } from './donnees.ts';
import { generer, lierG, mot, ordreG, qcmDoc, qcmG, saisieG, surDoc, trousG, type Modele } from './genetique-kit.ts';

// ——— Le changement climatique (3e) ———

/** Comme un relevé de température : un nombre à une décimale avec la virgule française. */
const virgule = (n: number): string => n.toFixed(1).replace('.', ',');

const NIVEAU1: readonly Modele[] = [
  qcmG(
    'Choisis le gaz dont l’accumulation contribue le plus à l’effet de serre lié aux activités humaines.',
    'Le dioxyde de carbone (CO2)',
    [
      ['Le dioxygène (O2)', 'Le dioxygène sert à respirer : ce n’est pas lui qui s’accumule avec les combustions.'],
      ['L’hélium', 'L’hélium n’est pas rejeté par les activités humaines en quantité notable.'],
    ],
    'Pense à ce que libère la combustion du pétrole, du gaz et du charbon.',
    'Souviens-toi que les combustions libèrent du dioxyde de carbone, principal gaz ajouté par les activités humaines.',
    'Pense à ce que rejette un moteur ou une chaudière.',
  ),
  qcmG(
    'Choisis ce que fait l’effet de serre.',
    'Il retient une partie de la chaleur émise par la Terre',
    [
      ['Il refroidit la surface de la Terre', 'C’est l’inverse : il retient de la chaleur et réchauffe la surface.'],
      [
        'Il arrête toute la lumière du Soleil',
        'Le Soleil chauffe la Terre ; l’effet de serre retient seulement une partie de la chaleur renvoyée.',
      ],
    ],
    'Pense à une serre de jardin qui garde la chaleur.',
    'Souviens-toi que certains gaz absorbent une partie du rayonnement émis par la Terre.',
    'Pense à une vitre qui garde la chaleur dans une serre.',
  ),
  qcmG(
    'Choisis l’activité qui ajoute du dioxyde de carbone dans l’atmosphère.',
    'Brûler du pétrole ou du gaz',
    [
      ['Planter des arbres', 'Les végétaux verts se nourrissent de dioxyde de carbone : ils n’en ajoutent pas.'],
      ['Faire sécher du linge au soleil', 'Le Soleil ne brûle rien : il n’ajoute pas de dioxyde de carbone.'],
    ],
    'Cherche l’activité qui brûle un combustible.',
    'Souviens-toi que la combustion de gaz et de pétrole libère du dioxyde de carbone.',
    'Cherche ce qui brûle.',
  ),
  qcmG(
    'Choisis ce qu’est le climat d’une région.',
    'Une moyenne des conditions météorologiques sur plusieurs décennies',
    [
      ['Le temps qu’il fait aujourd’hui', 'C’est la météo, pas le climat.'],
      ['La température prévue demain', 'Une prévision pour demain relève de la météo.'],
    ],
    'Pense à une durée très longue.',
    'Retiens que le climat se calcule sur plusieurs décennies.',
    'Pense à la durée de la moyenne.',
  ),
  qcmG(
    'Choisis une conséquence du changement climatique.',
    'La montée du niveau de la mer',
    [
      ['Une augmentation du nombre de séismes', 'Les séismes viennent du mouvement des plaques, pas du climat.'],
      [
        'Un refroidissement des océans',
        'Avec le réchauffement, les calottes glaciaires fondent et le niveau de la mer monte.',
      ],
    ],
    'Pense à l’effet de la chaleur sur les glaces.',
    'Souviens-toi que la fonte des calottes glaciaires fait monter le niveau de la mer.',
    'Pense à ce qui arrive aux glaces quand il fait plus chaud.',
  ),
  qcmG(
    'Choisis ce qui explique le réchauffement actuel de la planète.',
    'Une hausse des gaz à effet de serre due aux activités humaines',
    [
      ['Un séisme', 'Un séisme est un phénomène géologique : il ne change pas le climat du globe.'],
      ['Un hiver très froid', 'Un hiver froid est un phénomène de météo, pas une cause du réchauffement.'],
    ],
    'Pense à ce que les activités humaines ajoutent dans l’air.',
    'Souviens-toi que plus de gaz à effet de serre piègent plus de chaleur.',
    'Pense aux gaz ajoutés dans l’air.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  qcmG(
    'Pourquoi la Terre se réchauffe-t-elle depuis le XIXe siècle ?',
    'Les activités humaines ont fait augmenter la quantité de gaz à effet de serre',
    [
      [
        'Le Soleil s’est rapproché de la Terre',
        'La cause principale du réchauffement observé est l’augmentation des gaz à effet de serre liée aux humains.',
      ],
      ['L’effet de serre a disparu', 'L’effet de serre existe toujours : il est même renforcé.'],
      [
        'Les volcans sont les seuls responsables',
        'Les activités humaines, pas seulement les volcans, ont fait monter la quantité de gaz à effet de serre.',
      ],
    ],
    'Cherche ce que les humains ont ajouté dans l’atmosphère.',
    'Souviens-toi que l’augmentation des gaz à effet de serre est la cause principale du réchauffement.',
    'Pense à ce que les humains ont ajouté dans l’air.',
  ),
  qcmG(
    'Quelle phrase distingue le mieux la météo et le climat ?',
    'La météo décrit le temps à un instant donné, le climat est une moyenne sur plusieurs décennies',
    [
      [
        'La météo dure plusieurs décennies, le climat dure une journée',
        'C’est l’inverse : la météo est de court terme, le climat de long terme.',
      ],
      [
        'La météo est la même chose que le climat',
        'Un jour de pluie ne change pas le climat : les deux mots n’ont pas le même sens.',
      ],
      ['Le climat décrit la température de demain', 'Une prévision pour demain relève de la météo.'],
    ],
    'Compare la durée dont parle chaque mot.',
    'Retiens que la météo parle d’un instant et le climat de plusieurs décennies.',
    'Compare les durées.',
  ),
  qcmG(
    'Pourquoi l’effet de serre naturel est-il utile ?',
    'Sans lui, la Terre serait bien plus froide',
    [
      [
        'Il produit le dioxygène que nous respirons',
        'Le dioxygène vient surtout des végétaux, pas de l’effet de serre.',
      ],
      ['Il empêche les séismes', 'Les séismes n’ont aucun rapport avec l’effet de serre.'],
      [
        'Il n’est pas utile : il est toujours dangereux',
        'Sans lui, la température moyenne serait de −18 °C au lieu de +14 °C.',
      ],
    ],
    'Pense à la température moyenne de la Terre sans lui.',
    'Souviens-toi que l’effet de serre naturel garde de la chaleur : sans lui, la température moyenne serait de −18 °C.',
    'Pense à la température sans effet de serre.',
  ),
  qcmG(
    'Parmi ces activités, laquelle fait augmenter les gaz à effet de serre ?',
    'Brûler du charbon dans une centrale',
    [
      ['Installer des panneaux solaires', 'Un panneau solaire utilise la lumière du Soleil sans rien brûler.'],
      ['Planter une forêt', 'Les arbres absorbent du dioxyde de carbone pour pousser.'],
      ['Isoler une maison', 'Isoler une maison diminue la quantité d’énergie à brûler pour la chauffer.'],
    ],
    'Cherche l’activité qui brûle un combustible fossile.',
    'Souviens-toi que brûler du charbon, du gaz ou du pétrole libère du dioxyde de carbone.',
    'Cherche ce qui brûle.',
  ),
  qcmG(
    'Parmi ces conséquences, laquelle est liée aux vagues de chaleur ?',
    'Une hausse de la mortalité, surtout en ville',
    [
      ['Une baisse du niveau de la mer', 'Avec le réchauffement, le niveau de la mer monte.'],
      ['Une éruption volcanique', 'Une éruption vient de l’intérieur de la Terre, pas du climat.'],
      [
        'Un recul de la température des villes',
        'Les villes concentrent la chaleur : les effets du réchauffement y sont amplifiés.',
      ],
    ],
    'Pense à l’effet d’une forte chaleur sur la santé.',
    'Souviens-toi que les vagues de chaleur augmentent la mortalité et que les villes amplifient les effets du réchauffement.',
    'Pense à la santé pendant une canicule.',
  ),
  lierG(
    'Associe chaque mot à ce qu’il désigne',
    [
      ['Météo', 'le temps qu’il fait à un instant donné'],
      ['Climat', 'la moyenne des conditions sur plusieurs décennies'],
      ['Effet de serre', 'une partie de la chaleur de la Terre est retenue par des gaz'],
    ],
    'Commence par le mot que tu connais le mieux.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par le mot le plus familier.',
  ),
];

/** Mots à saisir : gaz et sources. */
const NIVEAU3: readonly Modele[] = [
  saisieG(
    'Écris le nom du gaz dont l’accumulation explique les deux tiers de l’augmentation de l’effet de serre liée aux humains.',
    ['dioxyde de carbone', 'le dioxyde de carbone', 'co2', 'CO2', 'CO₂', 'co₂', 'gaz carbonique', 'le gaz carbonique'],
    [
      ['méthane', 'Le méthane compte aussi, mais moins que le dioxyde de carbone.'],
      ['dioxygène', 'Le dioxygène est le gaz que l’on respire : il n’ajoute pas à l’effet de serre.'],
    ],
    'Pense au gaz libéré par la combustion du pétrole et du gaz.',
    'Retiens que la combustion libère du dioxyde de carbone, formule CO2.',
    'Pense au gaz libéré par les combustions.',
  ),
  saisieG(
    'Écris le mot : moyenne des conditions météorologiques sur plusieurs décennies.',
    mot('climat'),
    [
      ['météo', 'La météo décrit le temps à un instant donné, pas une moyenne sur plusieurs décennies.'],
      ['saison', 'Une saison dure quelques mois : une moyenne sur plusieurs décennies est un climat.'],
    ],
    'Pense à un mot qui désigne le long terme.',
    'Retiens que le climat est une moyenne sur plusieurs décennies.',
    'Pense au long terme.',
  ),
  trousG(
    'Complète la phrase.',
    ['La ', ' décrit le temps qu’il fait à un instant donné ; le ', ' est une moyenne sur plusieurs décennies.'],
    [
      ['météo', 'meteo', 'la météo'],
      ['climat', 'le climat'],
    ],
    'Pense à la durée de chaque mot.',
    'Souviens-toi que la météo parle d’un instant et le climat d’une longue période.',
    'Lis la phrase en entier avant de répondre.',
  ),
  ordreG(
    'Range ces étapes qui expliquent le réchauffement actuel.',
    [
      'On brûle du pétrole, du gaz ou du charbon',
      'Du dioxyde de carbone s’accumule dans l’atmosphère',
      'L’effet de serre augmente',
      'La température moyenne à la surface s’élève',
    ],
    'Commence par l’activité humaine.',
    'Suis le fil : une activité, un gaz, un effet, puis une hausse de température.',
    'Commence par l’activité humaine.',
  ),
  saisieG(
    'Les calottes glaciaires fondent avec le réchauffement. Écris ce qui monte dans les océans à cause de cette fonte.',
    [
      'niveau de la mer',
      'le niveau de la mer',
      'niveau des mers',
      'le niveau des mers',
      'niveau des océans',
      'le niveau des océans',
      'niveau de l’eau',
      'le niveau de l’eau',
    ],
    [
      ['température', 'La fonte des glaces ne fait pas monter la température : elle ajoute de l’eau dans les océans.'],
      ['salinité', 'La fonte des glaces ajoute de l’eau douce : elle ne rend pas l’eau plus salée.'],
    ],
    'Pense à ce qui arrive quand de la glace posée sur un continent fond.',
    'Souviens-toi que la fonte des calottes glaciaires fait monter le niveau de la mer.',
    'Pense à de la glace qui fond et coule vers la mer.',
  ),
];

const NIVEAU4: readonly Modele[] = [
  saisieG(
    'Écris le nom du gaz à effet de serre émis par les élevages de ruminants, les rizières et les décharges.',
    mot('méthane'),
    [
      ['dioxyde de carbone', 'Le dioxyde de carbone vient surtout des combustions et de la déforestation.'],
      ['dioxygène', 'Le dioxygène n’est pas un gaz à effet de serre.'],
    ],
    'Pense au gaz libéré quand des matières se décomposent sans air.',
    'Retiens que les élevages de ruminants, les rizières et les décharges émettent du méthane.',
    'Pense aux élevages, aux rizières et aux décharges.',
  ),
  saisieG(
    'Écris le gaz naturellement présent dans l’air qui contribue le plus à l’effet de serre naturel.',
    ['vapeur d’eau', 'la vapeur d’eau', "vapeur d'eau", 'eau', 'l’eau', 'vapeur'],
    [
      [
        'dioxyde de carbone',
        'Le dioxyde de carbone compte, mais l’eau (vapeur et nuages) contribue le plus à l’effet de serre naturel.',
      ],
      ['méthane', 'Le méthane est surtout ajouté par les activités humaines.'],
    ],
    'Pense à ce que contiennent les nuages.',
    'Retiens que l’eau, sous forme de vapeur et de nuages, contribue le plus à l’effet de serre naturel.',
    'Pense au contenu des nuages.',
  ),
  saisieG(
    'Écris, en années, la durée de la période de référence utilisée par convention par les climatologues.',
    ['30', '30 ans', 'trente', 'trente ans'],
    [
      ['10', 'Dix ans, c’est une décennie : le climat se calcule sur plusieurs décennies.'],
      ['1', 'Un an ne suffit pas : le climat se calcule sur plusieurs décennies.'],
    ],
    'Pense à plusieurs décennies.',
    'Retiens que la période de référence d’un climat est de 30 ans.',
    'Pense à plusieurs décennies.',
  ),
  saisieG(
    'Après un hiver très rigoureux, un élève dit que le climat ne se réchauffe pas. Écris le mot qui désigne ce qu’il a observé : le temps qu’il fait sur une courte période.',
    mot('météo'),
    [
      ['climat', 'Un seul hiver ne suffit pas pour parler de climat : il faut plusieurs décennies.'],
      ['saison', 'Le mot attendu désigne le temps qu’il fait, pas la période de l’année.'],
    ],
    'Pense au court terme.',
    'Souviens-toi qu’un hiver rigoureux ne remet pas en cause la tendance au réchauffement.',
    'Pense au court terme.',
  ),
  lierG(
    'Associe chaque mot à ce qu’il désigne',
    [
      ['Météo', 'le temps qu’il fait à un instant donné'],
      ['Climat', 'la moyenne des conditions sur plusieurs décennies'],
      ['Effet de serre', 'rétention d’une partie de la chaleur de la Terre par des gaz'],
      ['Gaz à effet de serre', 'gaz comme le dioxyde de carbone ou le méthane'],
      ['Réchauffement climatique', 'hausse de la température moyenne, liée aux activités humaines'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par les mots dont tu es sûr.',
  ),
];

/** Situation de relevé fictif : deux moyennes sur 30 ans et un événement météo récent. */
const releve: Modele = (rng: Rng) => {
  const ancienne = 10 + rng.int(0, 15) / 10;
  const ecart = 8 + rng.int(0, 8);
  const recente = ancienne + ecart / 10;
  const [lieu, evenement] = rng.pick([
    ['la station de Valdor', 'Cet hiver, une vague de froid a fait tomber la température à −8 °C pendant une semaine.'],
    ['la station de Brémont', 'Cet été, des pluies fréquentes ont rendu la saison plus fraîche que d’habitude.'],
    ['la station de Lanoray', 'Le mois dernier, une semaine de gel a surpris les habitants.'],
  ] as const);
  return qcmDoc(
    rng,
    `Relevés de ${lieu}`,
    [
      `Moyenne annuelle de 1961 à 1990 : ${virgule(ancienne)} °C.`,
      `Moyenne annuelle de 1991 à 2020 : ${virgule(recente)} °C.`,
      evenement,
    ],
    {
      prompt: 'Choisis la conclusion juste.',
      bonne: 'L’événement récent relève de la météo ; la hausse entre les deux moyennes montre un changement du climat',
      fausses: [
        [
          'L’événement récent prouve que le climat ne se réchauffe pas',
          'Un épisode isolé ne remet pas en cause la tendance sur plusieurs décennies.',
        ],
        [
          'Les deux moyennes sont égales, donc le climat est stable',
          'Les deux moyennes ne sont pas égales : la seconde est plus élevée.',
        ],
        [
          'Seule la moyenne la plus ancienne compte pour le climat',
          'Le climat se compare entre deux périodes : la comparaison des deux moyennes est utile.',
        ],
      ],
      indice: 'Compare ce qui dure quelques jours et ce qui dure trente ans.',
      pourquoi:
        'Compare les deux moyennes : elles montrent la tendance. Remarque que l’événement récent ne dure que peu de temps.',
      regarde: 'Lis les deux moyennes, puis l’événement récent.',
    },
  );
};

/** Quelle activité émet surtout quel gaz ? */
const sourcesGaz: Modele = (rng: Rng) => {
  const [gaz, sources, autres] = rng.pick([
    [
      'du méthane',
      ['Un élevage de vaches', 'Une rizière inondée', 'Une décharge d’ordures'],
      ['Un panneau solaire', 'Une forêt qui pousse'],
    ],
    [
      'du dioxyde de carbone',
      ['Une centrale qui brûle du charbon', 'Un camion qui roule au gazole', 'Une chaudière qui brûle du gaz'],
      ['Un panneau solaire', 'Une éolienne'],
    ],
  ] as const);
  const bonne = rng.pick(sources);
  const [a1, a2] = rng.shuffle(autres);
  return qcmDoc(
    rng,
    'Les activités d’une commune',
    [
      'Une commune recense ses activités pour connaître ses émissions de gaz à effet de serre.',
      `Elle en retient trois : ${bonne.toLowerCase()}, ${String(a1).toLowerCase()} et ${String(a2).toLowerCase()}.`,
    ],
    {
      prompt: `Choisis l’activité qui émet surtout ${gaz}.`,
      bonne,
      fausses: [
        [String(a1), 'Cette activité n’émet pas ce gaz : elle n’en rejette pas ou en absorbe.'],
        [String(a2), 'Cette activité n’émet pas ce gaz : elle n’en rejette pas ou en absorbe.'],
      ],
      indice: 'Pense à ce que rejette chaque activité.',
      pourquoi:
        'Souviens-toi que les combustions libèrent du dioxyde de carbone, les ruminants, les rizières et les décharges du méthane.',
      regarde: 'Lis les trois activités de la commune.',
    },
  );
};

/** Quelle observation est une conséquence du changement climatique ? */
const consequence: Modele = (rng: Rng) => {
  const [bonne, autres] = rng.pick([
    [
      'Un glacier de montagne dont la surface diminue d’année en année',
      ['Une secousse de magnitude 4 ressentie dans la vallée', 'Une éruption qui couvre le village de cendres'],
    ],
    [
      'Une île basse dont les plages sont de plus en plus souvent inondées par la mer',
      ['Un volcan qui s’est réveillé près de l’île', 'Un séisme qui a fendu une route côtière'],
    ],
    [
      'Une ville où le nombre de décès augmente pendant les vagues de chaleur',
      ['Un barrage fermé pour travaux', 'Une usine déplacée à l’autre bout de la ville'],
    ],
  ] as const);
  const [a1, a2] = autres;
  const ordre = rng.shuffle([bonne, a1, a2]);
  return qcmDoc(
    rng,
    'Trois observations sur un territoire',
    ordre.map((t, i) => `${'ABC'[i]} : ${t}.`),
    {
      prompt: 'Choisis l’observation qui est une conséquence du changement climatique.',
      bonne,
      fausses: [
        [a1, 'Cette observation n’a pas de rapport avec le réchauffement de la planète.'],
        [a2, 'Cette observation n’a pas de rapport avec le réchauffement de la planète.'],
      ],
      indice: 'Cherche l’observation liée à la chaleur, à la fonte des glaces ou à la montée de la mer.',
      pourquoi: 'Souviens-toi que fonte des glaces, montée des eaux et vagues de chaleur sont liées au réchauffement.',
      regarde: 'Lis les trois observations une à une.',
    },
  );
};

/** Quel schéma de cause à effet est juste ? (réchauffement) */
const causes: Modele = (rng: Rng) => {
  const [action, gaz] = rng.pick([
    ['brûle du charbon pour produire de l’électricité', 'dioxyde de carbone'],
    ['brûle du pétrole pour faire rouler des camions', 'dioxyde de carbone'],
    ['coupe une grande forêt pour y faire des cultures', 'dioxyde de carbone'],
  ] as const);
  return qcmDoc(
    rng,
    'Un pays augmente ses activités',
    [`Chaque année, un pays ${action}.`, 'Ses habitants s’interrogent sur l’effet sur le climat de la planète.'],
    {
      prompt: 'Choisis la suite d’effets la plus juste.',
      bonne: `Plus de ${gaz} dans l’atmosphère, donc plus d’effet de serre, donc une température qui monte`,
      fausses: [
        [
          'Moins de gaz dans l’atmosphère, donc moins d’effet de serre',
          'Cette activité ajoute du gaz : elle n’en retire pas.',
        ],
        [
          'Plus de gaz dans l’atmosphère, donc un refroidissement',
          'Plus de gaz à effet de serre retient plus de chaleur : la température monte.',
        ],
        [
          'Aucun effet, car un seul pays ne peut rien changer',
          'Les gaz se répartissent dans l’atmosphère de toute la planète.',
        ],
      ],
      indice: 'Cherche la chaîne qui va de l’activité à la température.',
      pourquoi: 'Suis le fil : le gaz ajouté retient la chaleur, donc la température monte.',
      regarde: 'Lis l’activité du pays dans le document.',
    },
  );
};

const NIVEAU5: readonly Modele[] = [
  releve,
  sourcesGaz,
  consequence,
  causes,
  surDoc(
    'Deux élèves discutent',
    [
      'Lina : « Il a neigé trois jours de suite, donc le réchauffement n’existe pas. »',
      'Hugo : « La température moyenne sur 30 ans augmente. »',
    ],
    qcmG(
      'Choisis la réponse juste.',
      'Lina décrit la météo ; Hugo décrit le climat',
      [
        ['Lina et Hugo décrivent tous les deux le climat', 'Trois jours de neige relèvent de la météo, pas du climat.'],
        ['Lina décrit le climat ; Hugo décrit la météo', 'C’est l’inverse : trente ans de moyenne, c’est du climat.'],
        ['Ils décrivent tous les deux la météo', 'Une moyenne sur 30 ans décrit le climat.'],
      ],
      'Compare la durée dont parle chaque élève.',
      'Retiens que la météo décrit quelques jours et le climat trente ans.',
      'Compare la durée dont parle chaque élève.',
    ),
  ),
];

export const changementClimatique: Skill = {
  id: 'v3-changement-climatique',
  title: 'Le changement climatique',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'Sans effet de serre, la température moyenne sur Terre serait de −18 °C au lieu de +14 °C.',
      source: ECO_CLIMAT,
      citation: 'Sans eux, la température moyenne sur Terre serait de -18 °C au lieu de +14 °C',
    },
    {
      type: 'histoire',
      text: 'Depuis 1988, un groupe d’experts du climat, le GIEC, fait le point sur ce que l’on sait.',
      source: ECO_CLIMAT,
      citation:
        'Depuis 1988, le Groupe intergouvernemental sur l’évolution du climat (GIEC) évalue l’état des connaissances sur l’évolution du climat mondial',
    },
  ],
  lesson: {
    memo: [
      'Les **gaz à effet de serre** (vapeur d’eau, dioxyde de carbone, méthane) retiennent une partie de la chaleur émise par la Terre : c’est l’**effet de serre**, utile à la vie.',
      'Depuis le XIXe siècle, brûler du pétrole, du gaz et du charbon a fait monter ces gaz : c’est le **changement climatique**.',
      'Le **climat** est une moyenne sur plusieurs décennies (30 ans par convention) : une vague de froid relève de la **météo**.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Les changements climatiques passés (temps géologiques) et actuels (influence des activités humaines sur le climat notamment par l’émission de gaz à effet de serre) » ; ministère chargé de la transition écologique, « Changement climatique : causes, effets et enjeux » ; Météo-France.`,
    sources: [PROGRAMME, ECO_CLIMAT, MF_METEO],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
