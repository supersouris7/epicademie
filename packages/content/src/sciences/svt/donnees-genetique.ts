/**
 * Faits du chapitre « Génétique » (3e, lot sv-3e-01). Chaque fait cite son identifiant de source (registre
 * `sources.ts`) et la citation exacte du texte consulté (programme du cycle 4, dictionnaire de l’Académie française
 * publié par le CNRTL, dossier de l’Inserm sur la drépanocytose). Les espèces, les familles, les relevés et les
 * schémas des exercices sont inventés : ils illustrent ces faits, ils ne sont pas des faits.
 */
import { PROGRAMME, type Fait } from './donnees.ts';

const f = (id: string, source: string, citation: string): Fait => ({ id, source, citation });

export const CELLULE = 'academie-cellule';
export const CHROMOSOME = 'academie-chromosome';
export const CARYOTYPE = 'academie-caryotype';
export const DREPANO = 'inserm-drepanocytose';

export const FAITS_GENETIQUE: readonly Fait[] = [
  // Programme.
  f(
    'programme-cellules',
    PROGRAMME,
    'Nutrition et organisation fonctionnelle à l’échelle de l’organisme, des organes, des tissus et des cellules.',
  ),
  f(
    'programme-diversite',
    PROGRAMME,
    'Expliquer sur quoi reposent la diversité et la stabilité génétique des individus.',
  ),
  f(
    'programme-phenotypes',
    PROGRAMME,
    'Expliquer comment les phénotypes sont déterminés par les génotypes et par l’action de l’environnement.',
  ),
  f('programme-adn-gene', PROGRAMME, 'ADN, mutations, brassage, gène, méiose et fécondation.'),
  // Cellules.
  f('cellule-unite', CELLULE, 'Unité de structure fondamentale de la plupart des organismes vivants.'),
  f('cellule-parties', CELLULE, 'Les cellules sont constituées d’un noyau, d’un cytoplasme et d’une membrane.'),
  f('cellule-types', CELLULE, 'Une cellule nerveuse, osseuse, épithéliale, sanguine.'),
  // Chromosomes, ADN, gènes.
  f(
    'chromosome-noyau-adn',
    CHROMOSOME,
    'Élément présent dans le noyau des cellules, formé d’acide désoxyribonucléique.',
  ),
  f('chromosome-genes', CHROMOSOME, 'Les chromosomes renferment les gènes, support essentiel de l’hérédité.'),
  f('chromosome-paires', CHROMOSOME, 'L’être humain a vingt-trois paires de chromosomes.'),
  f('gene-adn', DREPANO, 'une mutation unique et ponctuelle dans l’ADN du gène codant pour la bêta-globine'),
  f('gene-chromosome', DREPANO, 'situé sur le chromosome 11'),
  f('gene-heredite', DREPANO, 'La drépanocytose est une maladie génétique héréditaire'),
  f('gene-proteines', DREPANO, 'L’hémoglobine est un complexe protéique constitué de quatre protéines'),
  f('mutation-structure', DREPANO, 'Elle lui confère une structure modifiée'),
  f(
    'mutation-parents',
    DREPANO,
    'chacun des parents doit transmettre le gène muté à l’enfant pour que la maladie se déclare chez ce dernier',
  ),
  f(
    'genetique-medecin',
    DREPANO,
    'praticien hospitalier dans le département de génétique de l’hôpital Robert Debré (Paris) et chercheur',
  ),
  // Allèles.
  f(
    'allele-def',
    DREPANO,
    'Version possible d’un gène, qui se distingue par des variations de la séquence nucléotidique.',
  ),
  f('allele-copies', DREPANO, 'la présence de deux copies du gène codant pour l’hémoglobine S'),
  f(
    'allele-une-copie',
    DREPANO,
    'les patients ne sont porteurs que d’une seule copie du gène codant pour l’hémoglobine S',
  ),
  f('allele-porteur-sain', DREPANO, 'Lorsqu’on a reçu un seul allèle'),
  f('allele-porteur-sain-suite', DREPANO, 'on est porteur sain.'),
  f(
    'allele-risque',
    DREPANO,
    'lorsque les deux parents sont porteurs sains, leur risque de concevoir un enfant souffrant de la maladie est de un sur quatre.',
  ),
  f(
    'allele-risque-moitie',
    DREPANO,
    'Lorsqu’un couple comporte un porteur sain et un malade, le risque est de un sur deux.',
  ),
  // Caryotype.
  f(
    'caryotype-def',
    CARYOTYPE,
    'Représentation des chromosomes d’une cellule après classement des paires de chromosomes homologues.',
  ),
  f('caryotype-espece', CARYOTYPE, 'Le caryotype d’une espèce, d’un organisme.'),
];
