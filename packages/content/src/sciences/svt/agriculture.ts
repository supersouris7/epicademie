import type { Skill } from '../../types.ts';
import { guide } from './action-kit.ts';
import { PROGRAMME } from './donnees.ts';
import {
  associer,
  choisir,
  completer,
  ecart,
  ecrire,
  generer,
  ranger,
  surDocument,
  type Modele,
} from './nutrition-kit.ts';
import { variantes } from './terre-kit.ts';

// ——— Agriculture : des pratiques qui modifient les écosystèmes, avec des bénéfices et des nuisances ———

const NIVEAU1: readonly Modele[] = [
  guide(
    choisir(
      'Choisis l’activité agricole.',
      'Cultiver du blé',
      [
        ['Réparer une voiture', 'Réparer une voiture ne produit ni plantes ni animaux.'],
        ['Construire un pont', 'Un pont est un aménagement, pas une culture.'],
      ],
      'Cherche une activité qui produit de la nourriture à partir de la terre.',
      'Retiens que l’agriculture cultive la terre et élève des animaux.',
    ),
    'Cherche ce qui pousse.',
  ),
  guide(
    choisir(
      'Un agriculteur veut fertiliser sa terre. Choisis ce qu’il ajoute.',
      'De l’engrais',
      [
        ['Un insecticide', 'Un insecticide détruit des insectes, il ne fertilise pas.'],
        ['Du béton', 'Le béton recouvre le sol et empêche la culture.'],
      ],
      'Cherche une matière qui nourrit le sol.',
      'Retiens qu’une matière mêlée à la terre la fertilise.',
    ),
    'Repère le mot « fertiliser » : rendre plus productif.',
  ),
  guide(
    choisir(
      'Choisis le produit qui sert à détruire des insectes.',
      'Un insecticide',
      [
        ['Un engrais', 'L’engrais fertilise la terre.'],
        ['Une graine', 'La graine donne une nouvelle plante.'],
      ],
      'Regarde le début du mot qui parle de la cible.',
      'Retiens que la fin « -cide » veut dire tuer.',
    ),
    'Cherche le nom qui contient la cible.',
  ),
  guide(
    choisir(
      'Choisis le nom d’une rangée d’arbres et d’arbustes qui borde un champ.',
      'Une haie',
      [
        ['Une mare', 'Une mare est une petite étendue d’eau.'],
        ['Une jachère', 'Une jachère est une terre laissée au repos.'],
      ],
      'Imagine la bordure d’un champ vert.',
      'Retiens que cette bordure d’arbres protège aussi le sol.',
    ),
    'Imagine la limite d’une parcelle.',
  ),
  guide(
    choisir(
      'Choisis l’action d’irriguer.',
      'Apporter de l’eau à un champ',
      [
        ['Retirer toutes les plantes', 'Retirer les plantes n’apporte pas d’eau.'],
        ['Peser la récolte', 'Peser sert à mesurer, pas à arroser.'],
      ],
      'Pense à ce que fait un arrosage.',
      'Retiens qu’irriguer, c’est apporter de l’eau aux cultures.',
    ),
    'Cherche une action liée à l’eau.',
  ),
  guide(
    choisir(
      'Choisis la monoculture.',
      'Un vaste domaine planté uniquement de maïs',
      [
        ['Un potager avec douze légumes', 'Il contient beaucoup d’espèces différentes.'],
        ['Une prairie aux fleurs variées', 'Elle compte plusieurs espèces de plantes.'],
      ],
      'Le début du mot veut dire « un seul ».',
      'Retiens qu’une monoculture n’a qu’une espèce cultivée.',
    ),
    'Compte les espèces dans chaque proposition.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  guide(
    choisir(
      'En agriculture, que désigne un intrant ?',
      'Un apport à une parcelle pour augmenter ses rendements',
      [
        ['Un animal qui entre dans un champ', 'Le mot désigne un apport de l’agriculteur, pas un animal.'],
        ['La récolte vendue au marché', 'La récolte sort de la parcelle, elle n’y entre pas.'],
        ['Une haie qui borde un champ', 'La haie est un élément du paysage.'],
      ],
      'Le mot vient d’« entrer » : quelque chose arrive sur la parcelle.',
      'Retiens que les intrants sont ce qu’on apporte au champ.',
    ),
    'Cherche ce qui est ajouté.',
  ),
  guide(
    choisir(
      'Que désigne le rendement agricole ?',
      'La productivité de l’agriculture',
      [
        ['La quantité d’eau d’un cours d’eau', 'C’est une mesure d’eau, pas de récolte.'],
        ['Le prix d’un tracteur', 'Un prix ne mesure pas la production.'],
        ['La hauteur d’une haie', 'La hauteur d’une haie ne mesure pas la production.'],
      ],
      'Pense à la récolte obtenue pour une surface.',
      'Retiens que le rendement se mesure souvent en tonnes par hectare.',
    ),
    'Demande-toi ce que le champ fournit.',
  ),
  guide(
    associer(
      'Associe chaque produit à son rôle',
      [
        ['Un engrais', 'fertiliser la terre'],
        ['Un herbicide', 'détruire les mauvaises herbes'],
        ['Un insecticide', 'détruire des insectes'],
      ],
      'Cherche la cible cachée dans chaque nom.',
      'Compare les trois noms : la terre, l’herbe ou l’insecte.',
    ),
    'Lis le début de chaque mot.',
  ),
  guide(
    choisir(
      'Une terre est laissée au repos entre deux cultures. Choisis son nom.',
      'Une jachère',
      [
        ['Une monoculture', 'La monoculture désigne une culture d’une seule espèce.'],
        ['Une irrigation', 'L’irrigation est un apport d’eau.'],
        ['Une haie', 'La haie borde un champ.'],
      ],
      'Pense à une pause pour le sol.',
      'Retiens que ce repos aide le sol à retrouver ses qualités.',
    ),
    'Repère l’idée de repos.',
  ),
  guide(
    choisir(
      'Choisis un bénéfice d’une haie pour un champ.',
      'Elle retient l’eau et aide à conserver le sol',
      [
        ['Elle remplace tous les engrais', 'Une haie ne remplace pas à elle seule la fertilisation.'],
        ['Elle détruit toutes les espèces voisines', 'La haie aide au contraire la biodiversité.'],
        ['Elle imperméabilise le sol', 'Une haie ne recouvre pas le sol de béton.'],
      ],
      'Pense aux racines des arbres.',
      'Retiens que la haie protège le sol, l’eau et la biodiversité.',
    ),
    'Imagine les racines après une grosse pluie.',
  ),
  guide(
    associer(
      'Associe chaque élément à sa description',
      [
        ['Une haie', 'une bordure d’arbres et d’arbustes'],
        ['Une jachère', 'une terre au repos'],
        ['Une monoculture', 'une seule espèce cultivée'],
      ],
      'Sépare la bordure, le repos et la culture unique.',
      'Cherche l’indice : arbres, repos ou nombre d’espèces.',
    ),
    'Commence par le mot le plus facile.',
  ),
  guide(
    choisir(
      'Choisis la pratique qui interdit les intrants d’origine chimique ou industrielle.',
      'L’agriculture biologique',
      [
        ['La monoculture', 'Une seule espèce cultivée peut recevoir des produits chimiques.'],
        ['L’irrigation', 'L’irrigation concerne l’eau, pas les produits.'],
        ['L’usage d’herbicides', 'Un herbicide chimique est justement un intrant.'],
      ],
      'Cherche une agriculture certifiée.',
      'Retiens que ce mode de culture est certifié et refuse ces produits.',
    ),
    'Repère l’idée d’un cahier de règles.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  guide(
    ecrire(
      'Écris le nom du système agricole qui cultive une seule espèce végétale.',
      variantes('monoculture', 'la', 'une'),
      [
        ['polyculture', 'La polyculture associe au contraire plusieurs cultures.'],
        ['jachère', 'La jachère est une terre laissée au repos.'],
      ],
      'Le mot commence par le préfixe qui signifie « un seul ».',
      'Associe le préfixe « un seul » au mot « culture ».',
    ),
    'Cherche un mot avec « culture ».',
  ),
  guide(
    ecrire(
      'Écris le nom d’une terre cultivable laissée temporairement au repos.',
      variantes('jachère', 'la', 'une'),
      [
        ['friche', 'Une friche correspond à un arrêt durable ou définitif de la culture.'],
        ['haie', 'Une haie est une bordure d’arbres.'],
      ],
      'Ce repos est provisoire et prépare la culture suivante.',
      'Rappelle-toi le mot utilisé dans la rotation des cultures.',
    ),
    'Pense au repos du sol.',
  ),
  guide(
    ecrire(
      'Écris le nom de l’apport d’eau à une parcelle agricole.',
      [...variantes('irrigation', 'l’', 'une'), ...variantes('arrosage', 'l’', 'un')],
      [
        ['drainage', 'Le drainage retire l’eau en trop.'],
        ['engrais', 'L’engrais fertilise la terre.'],
      ],
      'Des canaux ou des tuyaux le permettent.',
      'Cherche le nom qui désigne le fait de donner de l’eau aux cultures.',
    ),
    'Imagine des tuyaux dans un champ.',
  ),
  guide(
    completer(
      'Complète avec le nom précis de chaque produit.',
      ['Un ', ' détruit les mauvaises herbes ; un ', ' détruit les insectes.'],
      [['herbicide', 'désherbant', 'desherbant'], ['insecticide']],
      'Les deux noms indiquent la cible.',
      'Ajoute à chaque cible la fin « -cide » qui veut dire tuer.',
    ),
    'Lis chaque phrase et repère la cible.',
  ),
  guide(
    ranger(
      'Un champ vient d’être récolté. Range les étapes suivantes.',
      ['La parcelle est mise en jachère', 'Le sol reconstitue ses qualités', 'La parcelle est remise en culture'],
      'Le repos vient avant le retour des cultures.',
      'Suis le temps : repos, récupération du sol, nouvelle culture.',
    ),
    'Cherche ce qui commence tout de suite après la récolte.',
  ),
  guide(
    ranger(
      'Range les effets possibles d’un insecticide sur une chaîne alimentaire.',
      [
        'L’insecticide est pulvérisé sur un champ',
        'Des insectes meurent',
        'Les oiseaux qui les mangent trouvent moins de proies',
      ],
      'Le produit touche d’abord les insectes.',
      'Suis la chaîne : le produit, les insectes, puis les oiseaux.',
    ),
    'Commence par l’action de l’agriculteur.',
  ),
  guide(
    ranger(
      'Range le trajet d’un excès d’engrais.',
      [
        'L’engrais est répandu sur un champ',
        'La pluie en entraîne une partie',
        'Cette partie rejoint une rivière',
        'La rivière contient plus de nitrates',
      ],
      'Suis l’eau de pluie.',
      'Pars du champ, puis suis le chemin de l’eau.',
    ),
    'Commence sur le champ.',
  ),
];

const NIVEAU4: readonly Modele[] = [
  guide(
    ecrire(
      'Écris le nom général des produits qui éliminent des organismes jugés indésirables, comme des herbes ou des insectes.',
      [
        ...variantes('pesticides', 'les', 'des'),
        'pesticide',
        'produits phytosanitaires',
        'les produits phytosanitaires',
      ],
      [
        ['engrais', 'Les engrais fertilisent la terre.'],
        ['herbicides', 'Les herbicides visent seulement les mauvaises herbes.'],
      ],
      'Le mot regroupe herbicides, fongicides et insecticides.',
      'Cherche le nom de famille qui contient tous ces produits.',
    ),
    'Pense au nom commun à plusieurs produits.',
  ),
  guide(
    ecrire(
      'Écris le mot qui désigne tous les apports à une parcelle destinés à augmenter ses rendements.',
      [...variantes('intrants', 'les', 'des'), 'intrant'],
      [
        ['pesticides', 'Les pesticides ne sont qu’une partie de ces apports.'],
        ['récoltes', 'La récolte sort du champ au lieu d’y entrer.'],
      ],
      'Engrais et produits de protection en font partie.',
      'Pense à ce qui « entre » dans la parcelle.',
    ),
    'Cherche le mot le plus général.',
  ),
  guide(
    completer(
      'Un oiseau d’un champ inventé mange les chenilles qui abîment les choux. Complète.',
      ['Cet oiseau est un ', ' des cultures.'],
      [['auxiliaire', 'allié', 'allie', 'ami', 'protecteur']],
      'Le mot désigne aussi une personne qui apporte son aide.',
      'Pense à un être vivant qui aide l’agriculteur contre les ravageurs.',
    ),
    'Observe ce que fait l’oiseau pour la culture.',
  ),
  guide(
    ecrire(
      'Des apports d’eau trop forts augmentent la teneur en sels d’un sol. Écris le nom de cette teneur.',
      [...variantes('salinité', 'la'), ...variantes('salinisation', 'la'), 'salure', 'la salure'],
      [
        ['acidité', 'L’acidité mesure autre chose que les sels.'],
        ['humidité', 'L’humidité mesure l’eau, pas les sels.'],
      ],
      'Le mot vient de « sel ».',
      'Pars de l’adjectif « salin » pour former un nom.',
    ),
    'Repère ce qui s’accumule : des sels.',
  ),
  guide(
    associer(
      'Associe chaque mot à sa définition',
      [
        ['Intrant', 'apport à une parcelle pour augmenter les rendements'],
        ['Engrais', 'matière qui fertilise la terre'],
        ['Pesticide', 'produit contre des organismes indésirables'],
        ['Irrigation', 'apport d’eau aux cultures'],
        ['Jachère', 'terre temporairement au repos'],
      ],
      'Repère d’abord l’eau et le repos.',
      'Compare l’eau, le repos, la fertilité, la protection et le sens général.',
    ),
    'Garde le mot général pour la fin.',
  ),
  guide(
    associer(
      'Associe chaque pratique à son effet',
      [
        ['Haies arrachées', 'moins de protection pour le sol et la biodiversité'],
        ['Excès d’engrais', 'nitrates dans les eaux'],
        ['Insecticides', 'chaîne alimentaire touchée'],
        ['Irrigation excessive', 'sol plus salé'],
        ['Jachère', 'sol qui retrouve ses qualités'],
      ],
      'Suis chaque pratique jusqu’à sa conséquence.',
      'Pour chaque pratique, imagine ce que devient le sol, l’eau ou le vivant.',
    ),
    'Lis d’abord les cinq effets.',
  ),
  guide(
    ranger(
      'Des haies sont arrachées autour d’un champ. Range une suite d’effets lors d’une forte pluie.',
      [
        'Les haies disparaissent',
        'Rien ne retient plus aussi bien l’eau',
        'L’eau ruisselle et emporte de la terre',
        'La couche de terre du champ s’amincit',
      ],
      'La disparition précède le ruissellement.',
      'Suis l’enchaînement : haie, eau, terre, puis épaisseur du sol.',
    ),
    'Pense à ce que faisaient les racines.',
  ),
];

const fermes = (nord: number, sud: number) => [
  'Deux fermes (inventées).',
  `Ferme du Nord : seulement du blé, engrais, pesticides, haies arrachées. Récolte : ${nord} quintaux par hectare.`,
  `Ferme du Sud : cultures variées, haies, peu de pesticides. Récolte de blé : ${sud} quintaux par hectare.`,
];

const mesuresFermes = (rng: Parameters<Modele>[0]) => {
  const sud = rng.pick([50, 55, 60]);
  return { sud, nord: sud + rng.pick([10, 15, 20]) };
};

const CHOUX = [
  'Champ de choux (inventé).',
  'Des mésanges mangent les chenilles qui abîment les choux.',
  'On pulvérise un insecticide sur tout le champ.',
  'Les chenilles diminuent, puis les mésanges viennent moins souvent.',
];

const ROTATION = [
  'Carnet d’une parcelle (inventé).',
  'Année 1 : du blé est cultivé.',
  'Année 2 : la parcelle est laissée au repos, sans culture à récolter.',
  'Année 3 : des betteraves sont cultivées.',
];

const NIVEAU5: readonly Modele[] = [
  (rng) => {
    const m = mesuresFermes(rng);
    return surDocument(
      'Deux fermes',
      fermes(m.nord, m.sud),
      guide(
        () =>
          ecart(
            'Calcule l’écart de rendement entre les deux fermes, en quintaux par hectare.',
            m.nord,
            m.sud,
            'Relève les deux récoltes de blé.',
            'Retiens qu’un écart se calcule en soustrayant la plus petite valeur.',
          ),
        'Lis les deux rendements dans le document.',
      )(rng),
    );
  },
  (rng) => {
    const m = mesuresFermes(rng);
    return surDocument(
      'Deux fermes',
      fermes(m.nord, m.sud),
      guide(
        choisir(
          'Compare les deux fermes. Choisis le bilan qui compte les bénéfices et les nuisances.',
          'Le Nord récolte plus, mais ses pratiques menacent davantage eaux et biodiversité',
          [
            ['Le Nord est meilleur sur tous les points', 'Un rendement élevé ne dit rien des effets sur le milieu.'],
            [
              'Le Sud n’a aucun intérêt car il récolte moins',
              'Haies et cultures variées apportent d’autres bénéfices.',
            ],
            ['Les deux fermes agissent pareil sur le milieu', 'Leurs pratiques sont différentes.'],
          ],
          'Regarde la récolte, puis les pratiques.',
          'Compare à la fois ce qui est produit et ce qui touche le milieu.',
        ),
        'Examine chaque ferme sur deux critères.',
      )(rng),
    );
  },
  (rng) => {
    const m = mesuresFermes(rng);
    return surDocument(
      'Deux fermes',
      fermes(m.nord, m.sud),
      guide(
        choisir(
          'La ferme du Nord veut mieux protéger sol et biodiversité. Choisis le changement adapté.',
          'Replanter des haies et varier les cultures',
          [
            ['Arracher les dernières haies voisines', 'Les haies protègent le sol et la biodiversité.'],
            ['Ajouter davantage de pesticides', 'Ces produits peuvent toucher des êtres vivants du milieu.'],
            ['Arroser sans aucune limite', 'Un excès d’eau peut saler le sol.'],
          ],
          'Cherche des pratiques vues à la ferme du Sud.',
          'Compare chaque changement à ses effets sur le sol et le vivant.',
        ),
        'Relève les différences entre les deux fermes.',
      )(rng),
    );
  },
  (rng) =>
    surDocument(
      'Les choux',
      CHOUX,
      guide(
        ranger(
          'Range la suite des événements du champ de choux.',
          [
            'L’insecticide est pulvérisé',
            'Le nombre de chenilles diminue',
            'Les mésanges trouvent moins de nourriture',
            'Les mésanges viennent moins souvent',
          ],
          'Pars de l’action humaine.',
          'Suis la chaîne alimentaire : produit, proies, puis mangeurs.',
        ),
        'Repère l’ordre des phrases du document.',
      )(rng),
    ),
  (rng) =>
    surDocument(
      'Les choux',
      CHOUX,
      guide(
        completer(
          'Étudie le champ et complète avec les mots du chapitre.',
          [
            'Les mésanges sont des alliées appelées ',
            ' des cultures. Un insecticide fait partie des ',
            ', produits destinés à éliminer des organismes indésirables.',
          ],
          [
            ['auxiliaires', 'auxiliaire'],
            ['pesticides', 'pesticide', 'produits phytosanitaires'],
          ],
          'Le premier mot désigne une aide ; le second regroupe des produits.',
          'Relie le rôle des oiseaux, puis la famille du produit.',
        ),
        'Lis le rôle de chacun dans le document.',
      )(rng),
    ),
  (rng) =>
    surDocument(
      'La parcelle',
      ROTATION,
      guide(
        choisir(
          'Étudie le carnet. Choisis l’interprétation juste de ces trois années.',
          'Le sol se repose une année, entre deux cultures différentes',
          [
            ['Le champ est abandonné pour toujours', 'Des betteraves sont cultivées dès l’année suivante.'],
            ['La parcelle reste en monoculture', 'Le carnet montre du blé, puis des betteraves.'],
            ['Le sol est recouvert de béton en année 2', 'La parcelle est au repos, pas bétonnée.'],
          ],
          'Compare ce qui se passe chaque année.',
          'Relie le repos provisoire à ses effets sur les qualités du sol.',
        ),
        'Lis les trois années dans l’ordre.',
      )(rng),
    ),
];

export const agriculture: Skill = {
  id: 'v4-agriculture',
  title: 'Agriculture et écosystèmes',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'Plus de 70 % des cultures dépendent de la pollinisation par des animaux.',
      source: 'ecologie-biodiversite',
      citation:
        "+ de 70% des cultures, soit 35 % du tonnage de ce que nous consommons, dépendent d'une pollinisation animale",
    },
    {
      type: 'metier',
      text: 'Des agriculteurs profitent d’alliés vivants qui limitent les ravageurs de leurs cultures.',
      source: 'ecologie-trame-verte',
      citation:
        'Les bénéfices sont nombreux pour l’agriculteur : protection contre les aléas climatiques, préservation de la ressource en eau, amélioration de la stabilité des sols et de leur fertilité, augmentation de la production de fourrage, pollinisation, ou encore contrôle des ravageurs par les auxiliaires des cultures.',
    },
  ],
  lesson: {
    memo: [
      'Les **intrants**, comme les **engrais** ou les **pesticides**, augmentent les récoltes mais peuvent atteindre les eaux.',
      'Une **monoculture** n’a qu’une espèce ; une **jachère** laisse le sol se reposer.',
      'Une **haie** protège le sol, retient l’eau et abrite la biodiversité : juge chaque pratique sur ses effets.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Analyser les impacts engendrés par […] la nature (bénéfices/nuisances) […] des actions de l’être humain sur l’environnement ».`,
    sources: [
      PROGRAMME,
      'cnrtl-agriculture',
      'geoconfluences-intrants',
      'academie-engrais',
      'academie-pesticide',
      'cnrtl-herbicide',
      'academie-insecticide',
      'academie-monoculture',
      'geoconfluences-rendement',
      'geoconfluences-irrigation',
      'geoconfluences-jachere',
      'geoconfluences-haie',
      'geoconfluences-agriculture-biologique',
      'ecologie-trame-verte',
      'ecologie-biodiversite',
    ],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
