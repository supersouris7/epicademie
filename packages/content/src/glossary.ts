import type { Demo, Rich } from './types.ts';

/**
 * Glossaire : les mots qui bloquent les enfants (retour terrain du 20/11/2026 : « quotient »,
 * « reste », « décimales », « cm² »…). Chaque mot a une définition courte, un exemple et, quand
 * c'est utile, un schéma. Les mots sont rendus touchables partout où ils apparaissent (énoncés,
 * explications, leçons) et regroupés dans « Mon dictionnaire ».
 *
 * Définitions conformes au vocabulaire des programmes de mathématiques des cycles 3 et 4
 * (Éduscol) ; chaque exemple est un calcul vérifié par les tests (glossary.test.ts).
 */
export interface GlossaryEntry {
  readonly id: string;
  /** Mot affiché en titre. */
  readonly word: string;
  /** Formes reconnues dans les textes (minuscules ; pluriels compris). */
  readonly forms: readonly string[];
  readonly definition: Rich;
  readonly example: Rich;
  readonly visual?: Demo;
  /** Famille de mots (regroupement du dictionnaire). */
  readonly family: GlossaryFamily;
}

export const GLOSSARY_FAMILIES = {
  operations: 'Les opérations',
  division: 'La division',
  decimaux: 'Les nombres décimaux',
  fractions: 'Les fractions',
  mesures: 'Longueurs, aires et volumes',
  relatifs: 'Les nombres relatifs',
  algebre: 'Les équations',
  donnees: 'Les statistiques',
  geometrie: 'La géométrie',
} as const;
export type GlossaryFamily = keyof typeof GLOSSARY_FAMILIES;

const DIVISION: Demo = { kind: 'division', dividend: 23, divisor: 5 };

export const GLOSSARY: readonly GlossaryEntry[] = [
  // ——— La division ———
  {
    id: 'division-euclidienne',
    word: 'division euclidienne',
    forms: ['division euclidienne', 'divisions euclidiennes'],
    definition:
      'La division « avec un reste », entre nombres entiers : on cherche combien de paquets entiers on peut faire (le **quotient**) et ce qui reste (le **reste**, toujours plus petit que le diviseur).',
    example: '23 ÷ 5 : on fait 4 paquets de 5 et il reste 3, car 23 = 5 × 4 + 3.',
    visual: DIVISION,
    family: 'division',
  },
  {
    id: 'dividende',
    word: 'dividende',
    forms: ['dividende', 'dividendes'],
    definition: 'Le nombre que l’on partage : celui qu’on divise. Il s’écrit en premier.',
    example: 'Dans 23 ÷ 5, le dividende est **23**.',
    visual: DIVISION,
    family: 'division',
  },
  {
    id: 'diviseur',
    word: 'diviseur',
    forms: ['diviseur', 'diviseurs'],
    definition:
      'Le nombre par lequel on divise : la taille des paquets (ou le nombre de parts). On dit aussi que 5 est **un diviseur de 20** quand la division de 20 par 5 tombe juste (reste 0).',
    example: 'Dans 23 ÷ 5, le diviseur est **5**.',
    visual: DIVISION,
    family: 'division',
  },
  {
    id: 'quotient',
    word: 'quotient',
    forms: ['quotient', 'quotients'],
    definition: 'Le résultat de la division : le nombre de paquets entiers qu’on peut faire.',
    example: 'Dans 23 ÷ 5, le quotient est **4** : on fait 4 paquets de 5.',
    visual: DIVISION,
    family: 'division',
  },
  {
    id: 'reste',
    word: 'reste',
    forms: ['reste', 'restes'],
    definition:
      'Ce qui reste quand on ne peut plus faire de paquet entier. Il est **toujours plus petit que le diviseur** (sinon, on pourrait encore faire un paquet).',
    example: 'Dans 23 ÷ 5, le reste est **3** : 23 = 5 × 4 + 3.',
    visual: DIVISION,
    family: 'division',
  },
  {
    id: 'multiple',
    word: 'multiple',
    forms: ['multiple', 'multiples'],
    definition: 'Un multiple de 5 est un nombre qu’on obtient en multipliant 5 par un nombre entier.',
    example: 'Les multiples de 5 : 0, 5, 10, 15, 20… 20 est un multiple de 5 car 20 = 5 × 4.',
    family: 'division',
  },
  // ——— Les opérations ———
  {
    id: 'ordre-croissant',
    word: 'ordre croissant',
    forms: ['ordre croissant', 'ordre décroissant'],
    definition: 'Ranger du **plus petit au plus grand**. L’ordre décroissant va dans l’autre sens.',
    example: '3 < 8 < 12 : ces nombres sont rangés dans l’ordre croissant.',
    family: 'operations',
  },
  {
    id: 'demi-droite-graduee',
    word: 'demi-droite graduée',
    forms: ['demi-droite graduée', 'demi-droites graduées'],
    definition:
      'Une ligne qui part d’un point et porte des traits régulièrement espacés. Chaque trait correspond à un nombre.',
    example: 'Entre 0 et 100, avec 10 intervalles égaux, les traits indiquent 10, 20, 30…',
    family: 'operations',
  },
  {
    id: 'graduation',
    word: 'graduation',
    forms: ['graduation', 'graduations'],
    definition: 'Chacun des petits traits d’une droite ou d’une règle. Ils sont espacés régulièrement.',
    example: 'Sur une règle, il y a 10 graduations de 1 mm dans 1 cm.',
    family: 'operations',
  },
  {
    id: 'abscisse',
    word: 'abscisse',
    forms: ['abscisse', 'abscisses'],
    definition: 'Le nombre qui dit où est un point sur une droite graduée.',
    example: 'Le point placé 3 unités à droite de zéro a pour abscisse 3.',
    visual: { kind: 'droite', values: [3] },
    family: 'operations',
  },
  {
    id: 'ordre-de-grandeur',
    word: 'ordre de grandeur',
    forms: ['ordre de grandeur', 'ordres de grandeur'],
    definition: 'Un nombre simple, proche du vrai résultat. On le trouve de tête pour vérifier un calcul.',
    example: '49 × 21 est proche de 50 × 20 = 1 000 : l’ordre de grandeur est 1 000.',
    family: 'operations',
  },
  {
    id: 'intervalle',
    word: 'intervalle',
    forms: ['intervalle', 'intervalles'],
    definition: 'L’espace entre deux traits (ou deux nombres) qui se suivent.',
    example: 'De 0 à 30 avec 3 intervalles égaux, chaque intervalle vaut 10.',
    family: 'operations',
  },
  {
    id: 'encadrer',
    word: 'encadrer',
    forms: ['encadrer', 'encadre'],
    definition: 'Placer un nombre **entre deux autres** : un plus petit et un plus grand.',
    example: 'On encadre 47 entre deux dizaines : 40 < 47 < 50.',
    family: 'operations',
  },
  {
    id: 'entiers-consecutifs',
    word: 'entiers consécutifs',
    forms: ['entiers consécutifs', 'nombres entiers consécutifs'],
    definition: 'Des nombres entiers qui se **suivent** : on passe de l’un à l’autre en ajoutant 1.',
    example: '3 et 4 sont deux entiers consécutifs.',
    family: 'operations',
  },
  {
    id: 'distributivite',
    word: 'distributivité',
    forms: ['distributivité'],
    definition:
      'Pour multiplier une addition par un nombre, on multiplie **chaque** morceau, puis on ajoute les résultats.',
    example: '7 × 13 = 7 × 10 + 7 × 3 = 70 + 21 = 91.',
    family: 'operations',
  },
  {
    id: 'somme',
    word: 'somme',
    forms: ['somme', 'sommes'],
    definition: 'Le résultat d’une addition.',
    example: 'La somme de 8 et 5 est 13 : 8 + 5 = 13.',
    family: 'operations',
  },
  {
    id: 'difference',
    word: 'différence',
    forms: ['différence', 'différences'],
    definition: 'Le résultat d’une soustraction : l’écart entre deux nombres.',
    example: 'La différence entre 12 et 7 est 5 : 12 − 7 = 5.',
    family: 'operations',
  },
  {
    id: 'produit',
    word: 'produit',
    forms: ['produit', 'produits'],
    definition: 'Le résultat d’une multiplication.',
    example: 'Le produit de 4 par 6 est 24 : 4 × 6 = 24.',
    family: 'operations',
  },
  {
    id: 'facteur',
    word: 'facteur',
    forms: ['facteur', 'facteurs'],
    definition: 'Chacun des nombres que l’on multiplie.',
    example: 'Dans 4 × 6 = 24, les facteurs sont 4 et 6.',
    family: 'operations',
  },
  {
    id: 'terme',
    word: 'terme',
    forms: ['terme', 'termes'],
    definition: 'Chacun des nombres que l’on additionne ou que l’on soustrait.',
    example: 'Dans 8 + 5 = 13, les termes sont 8 et 5.',
    family: 'operations',
  },
  {
    id: 'chiffre',
    word: 'chiffre',
    forms: ['chiffre', 'chiffres'],
    definition:
      'Un des dix signes 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 qui servent à écrire les nombres (comme les lettres servent à écrire les mots).',
    example: 'Le nombre 305 s’écrit avec 3 chiffres : 3, 0 et 5.',
    family: 'operations',
  },
  {
    id: 'rang',
    word: 'rang',
    forms: ['rang', 'rangs'],
    definition: 'La place d’un chiffre dans un nombre : unités, dizaines, centaines, milliers…',
    example: 'Dans 352, le 5 est au rang des dizaines.',
    family: 'operations',
  },
  // ——— Les nombres décimaux ———
  {
    id: 'nombre-decimal',
    word: 'nombre décimal',
    forms: ['nombre décimal', 'nombres décimaux'],
    definition: 'Un nombre qui peut s’écrire avec une virgule et un nombre fini de chiffres après la virgule.',
    example: '12,75 est un nombre décimal ; 12 aussi (12 = 12,0).',
    visual: { kind: 'rangs', value: '12,75' },
    family: 'decimaux',
  },
  {
    id: 'fraction-decimale',
    word: 'fraction décimale',
    forms: ['fraction décimale', 'fractions décimales'],
    definition: 'Une fraction qui a 10, 100 ou 1 000 en bas : elle peut s’écrire avec une virgule.',
    example: '{7/10} = 0,7 et {8/100} = 0,08.',
    family: 'decimaux',
  },
  {
    id: 'partie-entiere',
    word: 'partie entière',
    forms: ['partie entière', 'parties entières'],
    definition: 'Le nombre écrit **avant** la virgule.',
    example: 'Dans 12,75, la partie entière est **12**.',
    visual: { kind: 'rangs', value: '12,75' },
    family: 'decimaux',
  },
  {
    id: 'decimale',
    word: 'décimales',
    forms: ['décimale', 'décimales', 'partie décimale', 'parties décimales'],
    definition:
      'Les chiffres écrits **après** la virgule s’appellent les décimales ; ensemble, ils forment la partie décimale.',
    example: '12,75 a deux décimales : **7** (les dixièmes) et **5** (les centièmes).',
    visual: { kind: 'rangs', value: '12,75' },
    family: 'decimaux',
  },
  {
    id: 'dixieme',
    word: 'dixième',
    forms: ['dixième', 'dixièmes'],
    definition: 'Une unité partagée en 10 parts égales : chaque part est un dixième. Un dixième = 0,1.',
    example: 'Dans 12,75, le chiffre des dixièmes est 7 : 7 dixièmes = 0,7.',
    visual: { kind: 'rangs', value: '12,75' },
    family: 'decimaux',
  },
  {
    id: 'centieme',
    word: 'centième',
    forms: ['centième', 'centièmes'],
    definition: 'Une unité partagée en 100 parts égales : chaque part est un centième. Un centième = 0,01.',
    example: 'Dans 12,75, le chiffre des centièmes est 5 : 5 centièmes = 0,05.',
    visual: { kind: 'rangs', value: '12,75' },
    family: 'decimaux',
  },
  {
    id: 'millieme',
    word: 'millième',
    forms: ['millième', 'millièmes'],
    definition: 'Une unité partagée en 1 000 parts égales : chaque part est un millième. Un millième = 0,001.',
    example: 'Dans 3,148, le chiffre des millièmes est 8.',
    visual: { kind: 'rangs', value: '3,148' },
    family: 'decimaux',
  },
  {
    id: 'arrondi',
    word: 'arrondi',
    forms: ['arrondi', 'arrondie', 'arrondis', 'arrondir'],
    definition: 'La valeur « ronde » la plus proche, plus simple à utiliser, à un rang choisi (unité, dixième…).',
    example: '12,7 arrondi à l’unité : 13 (12,7 est plus près de 13 que de 12).',
    family: 'decimaux',
  },
  // ——— Les fractions ———
  {
    id: 'numerateur',
    word: 'numérateur',
    forms: ['numérateur', 'numérateurs'],
    definition: 'Le nombre du **haut** d’une fraction : combien de parts on prend.',
    example: 'Dans {3/4}, le numérateur est 3 : on prend 3 parts.',
    family: 'fractions',
  },
  {
    id: 'denominateur',
    word: 'dénominateur',
    forms: ['dénominateur', 'dénominateurs'],
    definition: 'Le nombre du **bas** d’une fraction : en combien de parts égales on a partagé.',
    example: 'Dans {3/4}, le dénominateur est 4 : on a partagé en 4 parts égales.',
    family: 'fractions',
  },
  // ——— Fractions (suite) ———
  {
    id: 'fraction',
    word: 'fraction',
    forms: ['fraction', 'fractions'],
    definition:
      'Un nombre écrit avec deux nombres séparés par un trait : en haut le **numérateur** (les parts prises), en bas le **dénominateur** (le nombre de parts égales).',
    example: '{3/4} : on partage en 4 parts égales et on en prend 3.',
    visual: { kind: 'fraction', parts: [{ num: 3, den: 4 }] },
    family: 'fractions',
  },
  // ——— Les nombres relatifs ———
  {
    id: 'relatif',
    word: 'nombre relatif',
    forms: ['nombre relatif', 'nombres relatifs'],
    definition:
      'Un nombre avec un signe : **positif** (plus grand que zéro) ou **négatif** (plus petit que zéro, écrit avec −).',
    example: '−3 est négatif, 5 est positif ; sur la droite graduée, −3 est à gauche de zéro.',
    visual: { kind: 'droite', values: [-3, 5] },
    family: 'relatifs',
  },
  {
    id: 'oppose',
    word: 'opposé',
    forms: ['opposé', 'opposés', 'opposée'],
    definition: 'Deux nombres opposés sont à la même distance de zéro, de part et d’autre : seul le signe change.',
    example: 'L’opposé de 4 est −4 ; l’opposé de −7 est 7.',
    visual: { kind: 'droite', values: [-4, 4] },
    family: 'relatifs',
  },
  // ——— Les équations ———
  {
    id: 'valeur-absolue',
    word: 'valeur absolue',
    forms: ['valeur absolue', 'valeurs absolues'],
    definition: 'La distance entre un nombre et zéro. Elle n’est jamais négative.',
    example: 'La valeur absolue de −3 est 3 : le nombre −3 est à 3 unités de zéro.',
    family: 'relatifs',
  },
  {
    id: 'equation',
    word: 'équation',
    forms: ['équation', 'équations'],
    definition:
      'Une égalité avec une **inconnue** (une lettre, souvent x). La résoudre, c’est trouver la valeur qui rend l’égalité vraie.',
    example: 'x + 3 = 7 : la solution est 4, car 4 + 3 = 7.',
    family: 'algebre',
  },
  {
    id: 'inconnue',
    word: 'inconnue',
    forms: ['inconnue', 'inconnues'],
    definition: 'Le nombre que l’on cherche dans une équation. On le note avec une lettre.',
    example: 'Dans 2 × x = 10, l’inconnue est x ; elle vaut 5.',
    family: 'algebre',
  },
  // ——— Les statistiques ———
  {
    id: 'moyenne',
    word: 'moyenne',
    forms: ['moyenne', 'moyennes'],
    definition: 'On additionne toutes les valeurs, puis on divise par le nombre de valeurs.',
    example: 'Notes 12, 14 et 16 : (12 + 14 + 16) ÷ 3 = 42 ÷ 3 = 14.',
    family: 'donnees',
  },
  {
    id: 'mediane',
    word: 'médiane',
    forms: ['médiane', 'médianes'],
    definition:
      'La valeur du milieu quand les valeurs sont rangées dans l’ordre : autant de valeurs en dessous qu’au-dessus.',
    example: '3 ; 5 ; 9 : la médiane est 5.',
    family: 'donnees',
  },
  // ——— La géométrie ———
  {
    id: 'parallele',
    word: 'parallèles',
    forms: ['parallèle', 'parallèles'],
    definition: 'Deux droites parallèles ne se croisent jamais : l’écart entre elles reste toujours le même.',
    example: 'Les deux bords d’une règle sont parallèles.',
    family: 'geometrie',
  },
  {
    id: 'perpendiculaire',
    word: 'perpendiculaires',
    forms: ['perpendiculaire', 'perpendiculaires'],
    definition: 'Deux droites perpendiculaires se coupent en formant un **angle droit**.',
    example: 'Les deux côtés qui partent d’un coin d’une feuille sont perpendiculaires.',
    family: 'geometrie',
  },
  {
    id: 'angle-droit',
    word: 'angle droit',
    forms: ['angle droit', 'angles droits'],
    definition: 'Un angle de 90°, comme le coin d’une feuille. On le vérifie avec l’équerre.',
    example: 'Un carré a 4 angles droits.',
    family: 'geometrie',
  },
  {
    id: 'rayon',
    word: 'rayon',
    forms: ['rayon', 'rayons'],
    definition: 'La distance entre le centre d’un cercle et n’importe quel point du cercle.',
    example: 'Un cercle de rayon 3 cm : chaque point du cercle est à 3 cm du centre.',
    family: 'geometrie',
  },
  {
    id: 'diametre',
    word: 'diamètre',
    forms: ['diamètre', 'diamètres'],
    definition: 'Un segment qui traverse le cercle en passant par son centre ; il mesure deux rayons.',
    example: 'Rayon 3 cm → diamètre 2 × 3 = 6 cm.',
    family: 'geometrie',
  },
  // ——— Longueurs, aires et volumes ———
  {
    id: 'longueur',
    word: 'longueur',
    forms: ['longueur', 'longueurs'],
    definition: 'La mesure d’un trait, d’un côté, d’une distance. Elle s’exprime en mm, cm, m, km…',
    example: 'Un côté de 3 cm : c’est 3 traits de 1 cm mis bout à bout.',
    visual: { kind: 'unites', focus: 'longueur' },
    family: 'mesures',
  },
  {
    id: 'contenance',
    word: 'contenance',
    forms: ['contenance', 'contenances'],
    definition: 'La quantité qu’un récipient peut contenir. On la mesure souvent en litres.',
    example: 'Une grande bouteille a une contenance de 1,5 L.',
    family: 'mesures',
  },
  {
    id: 'pourcentage',
    word: 'pourcentage',
    forms: ['pourcentage', 'pourcentages'],
    definition: 'Un nombre « sur 100 », noté avec le signe %.',
    example: '25 % veut dire 25 sur 100.',
    family: 'fractions',
  },
  {
    id: 'motif',
    word: 'motif',
    forms: ['motif', 'motifs'],
    definition: 'Un dessin qui grandit d’une étape à la suivante, toujours de la même façon.',
    example: '1 carreau, puis 3, puis 5 : on ajoute 2 carreaux à chaque étape.',
    family: 'operations',
  },
  {
    id: 'schema-en-barres',
    word: 'schéma en barres',
    forms: ['schéma en barres', 'schémas en barres'],
    definition: 'Un dessin où chaque quantité est une barre ; deux quantités égales ont des barres égales.',
    example: '3 barres égales qui font 12 : chaque barre vaut 4.',
    family: 'operations',
  },
  {
    id: 'pi',
    word: 'π',
    forms: ['π'],
    definition: 'Le nombre « pi » : le périmètre d’un cercle divisé par son diamètre. Il vaut environ 3,14.',
    example: 'Un cercle de 10 cm de diamètre mesure environ 31,4 cm de tour.',
    family: 'mesures',
  },
  {
    id: 'perimetre',
    word: 'périmètre',
    forms: ['périmètre', 'périmètres'],
    definition: 'La **longueur du tour** d’une figure. C’est une longueur : elle s’exprime en cm, m… (sans petit 2).',
    example: 'Un carré de 3 cm de côté : périmètre = 3 + 3 + 3 + 3 = 12 cm.',
    visual: { kind: 'unites', focus: 'longueur' },
    family: 'mesures',
  },
  {
    id: 'aire',
    word: 'aire',
    forms: ['aire', 'aires'],
    definition:
      'La place occupée par une surface, à plat. On compte combien de **carrés de 1 cm sur 1 cm** la recouvrent : l’aire s’exprime en **cm²**.',
    example: 'Un rectangle de 3 cm sur 2 cm est recouvert par 3 × 2 = 6 carrés de 1 cm² : aire = 6 cm².',
    visual: { kind: 'unites', focus: 'aire' },
    family: 'mesures',
  },
  {
    id: 'volume',
    word: 'volume',
    forms: ['volume', 'volumes'],
    definition:
      'La place occupée par un objet dans l’espace. On compte combien de **cubes de 1 cm d’arête** le remplissent : le volume s’exprime en **cm³**.',
    example: 'Une boîte de 3 cm × 2 cm × 2 cm contient 3 × 2 × 2 = 12 cubes de 1 cm³ : volume = 12 cm³.',
    visual: { kind: 'unites', focus: 'volume' },
    family: 'mesures',
  },
  {
    id: 'arete',
    word: 'arête',
    forms: ['arête', 'arêtes'],
    definition: 'Un bord d’un solide : le segment où deux faces se rejoignent.',
    example: 'Un cube a 12 arêtes, toutes de la même longueur.',
    family: 'geometrie',
  },
  {
    id: 'horaire',
    word: 'horaire',
    forms: ['horaire', 'horaires'],
    definition: 'Le moment précis où une chose a lieu, lu sur l’horloge.',
    example: '« 14 h 05 » est un horaire ; « 25 min » est une durée.',
    family: 'mesures',
  },
  {
    id: 'duree',
    word: 'durée',
    forms: ['durée', 'durées'],
    definition: 'Le temps qui passe entre un début et une fin.',
    example: 'De 9 h à 9 h 30, la durée est de 30 min.',
    family: 'mesures',
  },
  {
    id: 'bissextile',
    word: 'année bissextile',
    forms: ['bissextile', 'bissextiles'],
    definition: 'Une année qui compte 366 jours au lieu de 365.',
    example: 'Une année bissextile a 365 + 1 = 366 jours.',
    family: 'mesures',
  },
  {
    id: 'siecle',
    word: 'siècle',
    forms: ['siècle', 'siècles'],
    definition: 'Une durée de 100 ans.',
    example: '3 siècles = 3 × 100 = 300 ans.',
    family: 'mesures',
  },
  {
    id: 'millenaire',
    word: 'millénaire',
    forms: ['millénaire', 'millénaires'],
    definition: 'Une durée de 1 000 ans.',
    example: '1 millénaire = 10 siècles = 1 000 ans.',
    family: 'mesures',
  },
  {
    id: 'cm2',
    word: 'cm² (centimètre carré)',
    forms: ['cm²', 'centimètre carré', 'centimètres carrés'],
    definition:
      'L’unité d’**aire** : l’aire d’un carré de 1 cm de côté. Le petit 2 rappelle les 2 dimensions (longueur et largeur).',
    example: '6 cm², c’est la place de 6 petits carrés de 1 cm sur 1 cm.',
    visual: { kind: 'unites', focus: 'aire' },
    family: 'mesures',
  },
  {
    id: 'cm3',
    word: 'cm³ (centimètre cube)',
    forms: ['cm³', 'centimètre cube', 'centimètres cubes'],
    definition:
      'L’unité de **volume** : le volume d’un cube de 1 cm d’arête. Le petit 3 rappelle les 3 dimensions (longueur, largeur, hauteur).',
    example: '12 cm³, c’est la place de 12 petits cubes de 1 cm d’arête. 1 cm³ = 1 mL.',
    visual: { kind: 'unites', focus: 'volume' },
    family: 'mesures',
  },
  // ——— Fondamentaux du CE2 (programme du cycle 2) ———
  {
    id: 'double',
    word: 'double',
    forms: ['double', 'doubles'],
    definition: 'Deux fois le nombre : on l’ajoute à lui-même.',
    example: 'Le double de 35 est 70 : 35 + 35 = 70.',
    family: 'operations',
  },
  {
    id: 'moitie',
    word: 'moitié',
    forms: ['moitié', 'moitiés'],
    definition: 'Une des deux parts égales quand on partage en 2. C’est la fraction {1/2}.',
    example: 'La moitié de 20 est 10, car 10 + 10 = 20.',
    visual: { kind: 'fraction', parts: [{ num: 1, den: 2 }] },
    family: 'fractions',
  },
  {
    id: 'tiers',
    word: 'tiers',
    forms: ['tiers'],
    definition: 'Une des trois parts égales quand on partage en 3. C’est la fraction {1/3}.',
    example: 'Le tiers de 12 est 4, car 3 × 4 = 12.',
    visual: { kind: 'fraction', parts: [{ num: 1, den: 3 }] },
    family: 'fractions',
  },
  {
    id: 'quart',
    word: 'quart',
    forms: ['quart', 'quarts'],
    definition: 'Une des quatre parts égales quand on partage en 4. C’est la fraction {1/4}.',
    example: 'Le quart de 20 est 5, car 4 × 5 = 20.',
    visual: { kind: 'fraction', parts: [{ num: 1, den: 4 }] },
    family: 'fractions',
  },
  {
    id: 'axe-symetrie',
    word: 'axe de symétrie',
    forms: ['axe de symétrie', 'axes de symétrie'],
    definition: 'Une droite de pliage qui superpose les deux moitiés d’une figure.',
    example: 'Un carré a 4 axes de symétrie.',
    family: 'geometrie',
  },
  {
    id: 'face',
    word: 'face',
    forms: ['face', 'faces'],
    definition: 'Une surface qui limite un solide.',
    example: 'Un cube a 6 faces carrées.',
    family: 'geometrie',
  },
  {
    id: 'sommet',
    word: 'sommet',
    forms: ['sommet', 'sommets'],
    definition: 'Une pointe d’une figure ou d’un solide, là où des côtés ou des arêtes se rejoignent.',
    example: 'Un cube a 8 sommets.',
    family: 'geometrie',
  },
  {
    id: 'cube',
    word: 'cube',
    forms: ['cube', 'cubes'],
    definition: 'Un solide à 6 faces carrées identiques.',
    example: 'Un dé à six faces.',
    family: 'geometrie',
  },
  {
    id: 'pave-droit',
    word: 'pavé droit',
    forms: ['pavé droit', 'pavés droits', 'pavé', 'pavés'],
    definition: 'Un solide à 6 faces rectangulaires.',
    example: 'Une brique.',
    family: 'geometrie',
  },
  {
    id: 'prisme-droit',
    word: 'prisme droit',
    forms: ['prisme droit', 'prismes droits'],
    definition: 'Un solide avec deux bases identiques en face, reliées par des rectangles.',
    example: 'Une boîte à bouts triangulaires.',
    family: 'geometrie',
  },
  {
    id: 'pyramide',
    word: 'pyramide',
    forms: ['pyramide', 'pyramides'],
    definition: 'Un solide avec une base et des faces triangulaires réunies en un sommet.',
    example: 'Une base carrée et 4 triangles.',
    family: 'geometrie',
  },
  {
    id: 'cylindre',
    word: 'cylindre',
    forms: ['cylindre', 'cylindres'],
    definition: 'Un solide avec deux disques égaux reliés par une surface courbe.',
    example: 'Une boîte de conserve.',
    family: 'geometrie',
  },
  {
    id: 'cone',
    word: 'cône',
    forms: ['cône', 'cônes'],
    definition: 'Un solide avec une base en disque et une pointe.',
    example: 'Un chapeau de fête pointu.',
    family: 'geometrie',
  },
  {
    id: 'boule',
    word: 'boule',
    forms: ['boule', 'boules'],
    definition: 'Un solide rond dans tous les sens.',
    example: 'Une bille.',
    family: 'geometrie',
  },
  {
    id: 'tableau-double-entree',
    word: 'tableau à double entrée',
    forms: ['tableau à double entrée', 'tableaux à double entrée'],
    definition: 'Un tableau qu’on lit en croisant une ligne et une colonne.',
    example: 'Ligne « 6e A », colonne « Judo ».',
    family: 'donnees',
  },
  {
    id: 'critere',
    word: 'critère',
    forms: ['critère', 'critères'],
    definition: 'La condition qui dit quoi garder.',
    example: '« Moins de 10 € » est un critère.',
    family: 'donnees',
  },
  {
    id: 'filtrer',
    word: 'filtrer',
    forms: ['filtrer', 'filtre'],
    definition: 'Garder seulement les données qui respectent un critère.',
    example: 'Filtrer les sorties à moins de 10 €.',
    family: 'donnees',
  },
  {
    id: 'symetrique',
    word: 'symétrique',
    forms: ['symétrique', 'symétriques', 'symétrie'],
    definition:
      'Deux points sont symétriques par rapport à une droite (l’**axe**) s’ils sont à la même distance de l’axe, de part et d’autre.',
    example: 'Si A est à 3 carreaux à gauche de l’axe, son symétrique est à 3 carreaux à droite.',
    family: 'geometrie',
  },
  {
    id: 'angle-aigu',
    word: 'angle aigu',
    forms: ['angle aigu', 'angles aigus', 'aigu', 'aigus', 'aiguë', 'aiguës'],
    definition: 'Un angle plus fermé qu’un **angle droit** : il est plus petit que le coin d’une feuille.',
    example: 'À 2 h, les aiguilles d’une horloge forment un angle aigu.',
    family: 'geometrie',
  },
  {
    id: 'angle-obtus',
    word: 'angle obtus',
    forms: ['angle obtus', 'angles obtus', 'obtus', 'obtuse', 'obtuses'],
    definition: 'Un angle plus ouvert qu’un **angle droit** : il est plus grand que le coin d’une feuille.',
    example: 'À 4 h, les aiguilles d’une horloge forment un angle obtus.',
    family: 'geometrie',
  },
  {
    id: 'diagramme-barres',
    word: 'diagramme en barres',
    forms: ['diagramme en barres', 'diagrammes en barres', 'diagramme', 'diagrammes'],
    definition: 'Un dessin avec des barres : plus la barre est haute, plus le nombre est grand.',
    example: 'Une barre qui monte jusqu’à 8 montre 8 élèves.',
    family: 'donnees',
  },
  {
    id: 'degre',
    word: 'degrés',
    forms: ['degré', 'degrés'],
    definition: 'Une unité pour mesurer l’ouverture d’un angle, notée °.',
    example: 'Un angle droit mesure 90 degrés, notés 90°.',
    family: 'geometrie',
  },
  {
    id: 'diagramme-circulaire',
    word: 'diagramme circulaire',
    forms: ['diagramme circulaire', 'diagrammes circulaires'],
    definition: 'Un disque partagé en parts : plus la part est grande, plus le nombre est grand.',
    example: 'Si la moitié du disque est « Vélo », la moitié des élèves viennent à vélo.',
    family: 'donnees',
  },
  {
    id: 'courbe',
    word: 'courbe',
    forms: ['courbe', 'courbes'],
    definition: 'Une ligne qui relie des points pour montrer comment un nombre change.',
    example: 'Une courbe de température montre le chaud et le froid au fil de la journée.',
    family: 'donnees',
  },
  {
    id: 'issue',
    word: 'issue',
    forms: ['issue', 'issues'],
    definition: 'Un résultat possible d’une expérience faite au hasard : celui que l’on note à la fin.',
    example: 'Quand on lance une pièce, il y a deux issues : pile ou face.',
    family: 'donnees',
  },
  {
    id: 'valeur-arrondie',
    word: 'valeur arrondie',
    forms: ['valeur arrondie', 'valeurs arrondies'],
    definition: 'Le nombre simple le plus proche, au rang demandé.',
    example: 'Au dixième, la valeur arrondie de 2,37 est 2,4.',
    family: 'decimaux',
  },
  {
    id: 'proportion',
    word: 'proportion',
    forms: ['proportion', 'proportions'],
    definition: 'La comparaison d’une partie au tout, écrite avec une fraction.',
    example: '3 élèves sur 4 : la proportion est {3/4}.',
    family: 'fractions',
  },
  {
    id: 'angles-supplementaires',
    word: 'angles supplémentaires',
    forms: ['angles supplémentaires'],
    definition: 'Deux angles dont les mesures font 180° ensemble.',
    example: '50° et 130° : 50 + 130 = 180.',
    family: 'geometrie',
  },
  {
    id: 'angles-adjacents',
    word: 'angles adjacents',
    forms: ['angles adjacents'],
    definition: 'Deux angles côte à côte : même sommet, un côté commun, sans se recouvrir.',
    example: 'Deux parts de tarte voisines forment des angles adjacents.',
    family: 'geometrie',
  },
  {
    id: 'angles-opposes-sommet',
    word: 'angles opposés par le sommet',
    forms: ['angles opposés par le sommet'],
    definition: 'Deux angles face à face, formés par deux droites qui se coupent.',
    example: 'Les deux ouvertures d’une paire de ciseaux.',
    family: 'geometrie',
  },
  {
    id: 'rapporteur',
    word: 'rapporteur',
    forms: ['rapporteur', 'rapporteurs'],
    definition: 'L’instrument gradué en degrés qui sert à mesurer les angles.',
    example: 'Le coin d’une feuille mesure 90° au rapporteur.',
    family: 'geometrie',
  },
  {
    id: 'compas',
    word: 'compas',
    forms: ['compas'],
    definition: 'L’instrument qui trace des cercles et reporte des longueurs.',
    example: 'Écarte le compas de 3 cm pour un cercle de rayon 3 cm.',
    family: 'geometrie',
  },
  {
    id: 'distance',
    word: 'distance',
    forms: ['distance', 'distances'],
    definition: 'La longueur du segment qui relie deux points.',
    example: 'Mesure à la règle, le long du segment [AB].',
    family: 'geometrie',
  },
  {
    id: 'milieu',
    word: 'milieu',
    forms: ['milieu', 'milieux'],
    definition: 'Le point d’un segment à égale distance de ses deux bouts.',
    example: 'Sur un segment de 6 cm, il est à 3 cm de chaque bout.',
    family: 'geometrie',
  },
  {
    id: 'cercle',
    word: 'cercle',
    forms: ['cercle', 'cercles'],
    definition: 'La ligne formée de tous les points à la même distance d’un centre.',
    example: 'Le trait dessiné par un compas.',
    family: 'geometrie',
  },
  {
    id: 'disque',
    word: 'disque',
    forms: ['disque', 'disques'],
    definition: 'La surface faite d’un cercle et de tout son intérieur.',
    example: 'Une pièce de monnaie a la forme d’un disque.',
    family: 'geometrie',
  },
  {
    id: 'corde-cercle',
    word: 'corde',
    forms: ['corde', 'cordes'],
    definition: 'En géométrie, un segment qui joint deux points d’un cercle.',
    example: 'Celle qui passe par le centre s’appelle un diamètre.',
    family: 'geometrie',
  },
  {
    id: 'angle-plat',
    word: 'angle plat',
    forms: ['angle plat', 'angles plats'],
    definition: 'Un angle de 180° : ses deux côtés forment une ligne droite.',
    example: 'Un livre ouvert bien à plat.',
    family: 'geometrie',
  },
  {
    id: 'angle-nul',
    word: 'angle nul',
    forms: ['angle nul', 'angles nuls'],
    definition: 'Un angle de 0° : ses deux côtés sont l’un sur l’autre.',
    example: 'À midi, les deux aiguilles sont superposées.',
    family: 'geometrie',
  },
  {
    id: 'angle-plein',
    word: 'angle plein',
    forms: ['angle plein', 'angles pleins'],
    definition: 'Un angle de 360° : un tour complet.',
    example: 'Une aiguille qui fait tout le tour du cadran.',
    family: 'geometrie',
  },
  {
    id: 'angle-saillant',
    word: 'angle saillant',
    forms: ['angle saillant', 'angles saillants'],
    definition: 'L’angle « ordinaire » entre deux côtés : il ne dépasse pas 180°.',
    example: 'Les angles d’un triangle sont saillants.',
    family: 'geometrie',
  },
  {
    id: 'bissectrice',
    word: 'bissectrice',
    forms: ['bissectrice', 'bissectrices'],
    definition: 'La demi-droite qui partage un angle en deux angles égaux.',
    example: 'En pliant un angle côté sur côté, le pli la montre.',
    family: 'geometrie',
  },
  {
    id: 'isocele',
    word: 'isocèle',
    forms: ['isocèle', 'isocèles'],
    definition: 'Un triangle qui a deux côtés de même longueur.',
    example: 'Isocèle en A : les côtés [AB] et [AC] sont égaux.',
    family: 'geometrie',
  },
  {
    id: 'equilateral',
    word: 'équilatéral',
    forms: ['équilatéral', 'équilatéraux', 'équilatérale'],
    definition: 'Un triangle dont les trois côtés ont la même longueur.',
    example: 'Trois côtés de 5 cm.',
    family: 'geometrie',
  },
  {
    id: 'triangle-rectangle',
    word: 'triangle rectangle',
    forms: ['triangle rectangle', 'triangles rectangles'],
    definition: 'Un triangle qui a un angle droit.',
    example: 'Une équerre a la forme d’un triangle rectangle.',
    family: 'geometrie',
  },
  {
    id: 'mediatrice',
    word: 'médiatrice',
    forms: ['médiatrice', 'médiatrices'],
    definition: 'La droite qui coupe un segment en son milieu, à angle droit.',
    example: 'Chacun de ses points est à égale distance des deux bouts du segment.',
    family: 'geometrie',
  },
  {
    id: 'concourantes',
    word: 'concourantes',
    forms: ['concourantes', 'concourants'],
    definition: 'Des droites qui passent toutes par un même point.',
    example: 'Les trois médiatrices d’un triangle sont concourantes.',
    family: 'geometrie',
  },
  {
    id: 'cercle-circonscrit',
    word: 'cercle circonscrit',
    forms: ['cercle circonscrit', 'cercles circonscrits'],
    definition: 'Le cercle qui passe par les trois sommets d’un triangle.',
    example: 'Son centre est le point commun des médiatrices.',
    family: 'geometrie',
  },
  {
    id: 'effectif',
    word: 'effectif',
    forms: ['effectif', 'effectifs'],
    definition: 'Le nombre de fois où une réponse apparaît dans une enquête.',
    example: 'Si 5 élèves répondent « vélo », l’effectif de « vélo » est 5.',
    family: 'donnees',
  },
  {
    id: 'proportionnel',
    word: 'proportionnelles',
    forms: ['proportionnel', 'proportionnelle', 'proportionnels', 'proportionnelles'],
    definition: 'Deux grandeurs sont proportionnelles si, quand l’une double, l’autre double aussi.',
    example: '2 baguettes coûtent 2 €, 4 baguettes coûtent 4 € : le prix est proportionnel au nombre.',
    family: 'operations',
  },
];

export const glossaryEntry = (id: string) => GLOSSARY.find((g) => g.id === id);

/** Morceau de texte : simple texte, ou mot du glossaire. */
export type TermPart = { readonly text: string; readonly term?: string };

const LETTER = '\\p{L}\\p{N}';
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const FORMS = GLOSSARY.flatMap((g) => g.forms.map((f) => ({ form: f, id: g.id }))).sort(
  (a, b) => b.form.length - a.form.length,
);
const TERM_RE = new RegExp(`(?<![${LETTER}])(${FORMS.map((f) => escape(f.form)).join('|')})(?![${LETTER}])`, 'giu');
const ID_OF = new Map(FORMS.map((f) => [f.form, f.id]));

/** Découpe un texte simple en morceaux, en repérant les mots du glossaire (le plus long d'abord). */
export function splitTerms(text: string): TermPart[] {
  const out: TermPart[] = [];
  let last = 0;
  for (const m of text.matchAll(TERM_RE)) {
    const id = ID_OF.get(m[0].toLowerCase());
    if (!id) continue;
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[0], term: id });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

/** Mots du glossaire présents dans des textes (sans doublon, dans l'ordre d'apparition). */
export function termsIn(texts: readonly string[]): string[] {
  const seen = new Set<string>();
  for (const t of texts) for (const p of splitTerms(normalizeUnits(t))) if (p.term) seen.add(p.term);
  return [...seen];
}

/** « cm^2 » (balisage des contenus) → « cm² » : les unités d'aire et de volume sont des mots. */
export const normalizeUnits = (text: string) =>
  text.replace(
    /(?<![\p{L}])(mm|cm|dm|m|dam|hm|km)\^([23])/gu,
    (_, u: string, n: string) => `${u}${n === '2' ? '²' : '³'}`,
  );
