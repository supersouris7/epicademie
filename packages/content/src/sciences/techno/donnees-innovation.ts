import { PROGRAMME, type Fait } from './donnees.ts';

/**
 * Faits du chapitre « Innovation et cycle de vie » (technologie 3e). Chaque fait cite son identifiant de source
 * (registre `sources.ts`) et la citation exacte. Les objets, modèles, dates et mesures des exercices sont des
 * situations inventées pour l'exercice : ils ne sont pas des faits.
 */
const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });

export const FAITS_INNOVATION: readonly Fait[] = [
  // ——— Programme : repères et connaissances de la classe de 3e ———
  fait(
    'evolution-besoins',
    PROGRAMME,
    'Les éléments qui participent à l’évolution des besoins (invention, innovation, développement durable)',
  ),
  fait('fonction-principe', PROGRAMME, 'La fonction technique, le principe technique'),
  fait('famille-lignee', PROGRAMME, 'La famille et la lignée d’OST'),
  fait('contraintes-societales', PROGRAMME, 'Les contraintes sociétales'),
  fait('comparer-principes', PROGRAMME, 'Comparer des principes techniques pour une même fonction technique'),
  fait('justifier-evolution', PROGRAMME, 'Justifier l’évolution d’un OST pour répondre à l’évolution des besoins'),
  fait(
    'decouverte-developpements',
    PROGRAMME,
    'Mettre en relation une découverte scientifique avec ses développements technologiques et leurs effets sur la société',
  ),
  fait('argumentaire-societe', PROGRAMME, 'Exprimer dans un argumentaire court l’incidence d’un OST sur la société'),
  fait(
    'argumentaire-contraintes',
    PROGRAMME,
    'Exprimer dans un argumentaire court l’incidence des contraintes sociétales sur les OST',
  ),
  fait(
    'choisir-argumenter',
    PROGRAMME,
    'Choisir un OST et argumenter ce choix en prenant en compte son cycle de vie et les trois piliers du développement durable',
  ),
  fait(
    'evaluer-criteres',
    PROGRAMME,
    'Évaluer les OST selon des exigences ou des critères identifiés (caractéristiques, performances, coût, indice de réparabilité)',
  ),
  fait(
    'comparer-incidences',
    PROGRAMME,
    'Comparer qualitativement et/ou quantitativement (incidences environnementales, bilan carbone, efficacité énergétique) plusieurs OST répondant au même besoin et arrêter un choix',
  ),
  fait('indices', PROGRAMME, 'L’indice énergétique et l’indice de réparabilité'),
  fait('indicateurs-impacts', PROGRAMME, 'Les impacts environnementaux (indicateurs : air, eau, sol et santé)'),
  fait(
    'piliers-etapes',
    PROGRAMME,
    'Les piliers du développement durable et les différentes étapes du cycle de vie d’un OST',
  ),
  fait(
    'criteres-choix',
    PROGRAMME,
    'Les critères de choix : la qualité, l’efficacité énergétique, la durabilité, la recyclabilité',
  ),
  fait(
    'etapes-cycle',
    PROGRAMME,
    'Les étapes du cycle de vie d’un OST : extraction, traitement, fabrication, assemblage, utilisation, fin de vie, transport',
  ),
  fait(
    'incidences-usage',
    PROGRAMME,
    'consommation d’énergie, disponibilité et consommation de ressources, rejets et déchets, échanges de données',
  ),
  // ——— Définitions ———
  fait('invention-def', 'academie-invention', "Action de concevoir, d'imaginer, de créer quelque chose de nouveau."),
  fait('invention-exemples', 'academie-invention', "L'invention de la boussole, du baromètre, de la machine à vapeur."),
  fait('innovation-def', 'academie-innovation', "Action d'innover ; résultat de cette action."),
  fait('innovation-origine', 'academie-innovation', 'Emprunté du bas latin innovatio, « renouvellement ».'),
  fait(
    'decouverte-def',
    'academie-decouverte',
    'Action de découvrir, de trouver ce qui était inconnu, ignoré, dissimulé',
  ),
  fait('lignee-generations', 'academie-lignee', "générations successives issues d'un même ancêtre"),
  fait(
    'obsolescence-def',
    'academie-obsolescence',
    "Dépréciation d'un bien d'équipement, d'un procédé, etc., due à l'apparition de nouveaux produits, de techniques nouvelles.",
  ),
  fait('incidence-def', 'academie-incidence', "Conséquence, suite, répercussion d'un fait, d'une action."),
  fait(
    'recyclage-def',
    'academie-recyclage',
    'Action de traiter une substance, un produit qui a déjà servi, afin de permettre sa réutilisation.',
  ),
  fait(
    'durabilite-def',
    'academie-durabilite',
    "Qualité de ce qui résiste aux agents d'altération ou de destruction ; temps pendant lequel cette qualité se maintient.",
  ),
  fait(
    'developpement-durable',
    'insee-developpement-durable',
    'un développement qui répond aux besoins du présent sans compromettre la capacité des générations futures à répondre aux leurs',
  ),
  fait(
    'trois-piliers',
    'insee-developpement-durable',
    'celle des trois piliers (économie/écologie/social) : un développement économiquement efficace, socialement équitable et écologiquement soutenable',
  ),
  fait(
    'reparabilite-note',
    'ecologie-indice-reparabilite',
    'En affichant une note de 0 à 10, cet indice informe les consommateurs sur le caractère plus ou moins réparable des produits concernés.',
  ),
  fait(
    'reparabilite-objectif',
    'ecologie-indice-reparabilite',
    'Il constitue un outil de lutte contre l’obsolescence – programmée ou non - pour éviter la mise au rebut trop précoce des produits et préserver les ressources naturelles nécessaires à leur production.',
  ),
  fait(
    'reparabilite-criteres',
    'ecologie-indice-reparabilite',
    'Disponibilité des pièces détachées : score déterminé par l’engagement du producteur sur la durée de disponibilité des pièces détachées et sur le délai de leur livraison.',
  ),
];
