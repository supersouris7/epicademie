/**
 * Faits du chapitre « Matériaux et objets techniques » (6e, lot st-6e-06). Chaque fait cite son identifiant de source
 * (registre `sources.ts`) et la citation exacte : programme du cycle 3, programme de technologie du cycle 4 (noms des
 * étapes du cycle de vie), TLFi et Dictionnaire de l’Académie française, ministère chargé de la transition écologique
 * et Commission européenne. Les échantillons, objets proposés, masses et durées des exercices sont inventés et annoncés
 * comme tels.
 */
import { PROGRAMME, type Fait } from './donnees.ts';

const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });
const prog = (id: string, citation: string) => fait(id, PROGRAMME, citation);

export const FAITS_OBJETS_6E: readonly Fait[] = [
  // Familles de matériaux.
  prog(
    'tri-proprietes',
    'Réaliser des expériences ou exploiter des documents pour comparer et trier différents matériaux sur la base de leurs propriétés physiques (conductivité thermique ou électrique, capacité à interagir avec un aimant).',
  ),
  prog(
    'materiaux-usuels',
    'Rechercher des informations relatives à la durée de décomposition dans la nature de quelques matériaux usuels (objets métalliques, papiers et cartons, plastiques, verres) pour connaître leurs conséquences éventuelles sur l’environnement.',
  ),
  fait('metal-conducteur', 'cnrtl-metal', 'Corps simple, bon conducteur de la chaleur et de l’électricité'),
  fait(
    'fer',
    'cnrtl-fer',
    'Métal résistant, d’un blanc grisâtre, magnétique, ductile et malléable, très peu utilisé à l’état pur, de numéro atomique 26 et de symbole Fe',
  ),
  fait('cuivre', 'cnrtl-cuivre', 'Métal de couleur rouge-brun, ductile et malléable, bon conducteur de l’électricité'),
  fait('aluminium', 'cnrtl-aluminium', 'Métal blanc, très léger, de symbole Al'),
  fait('aimant', 'cnrtl-aimant', 'la propriété d’attirer le fer'),
  fait(
    'verre',
    'cnrtl-verre',
    'Substance solide, transparente et cassante, obtenue par la fusion d’un sable siliceux avec du carbonate de sodium ou de potassium.',
  ),
  fait(
    'plastique',
    'cnrtl-plastique',
    'Toute matière synthétique basée sur l’emploi des macromolécules et transformables par moulage, formage, coulage, habituellement avec emploi de la chaleur et d’une pression',
  ),
  fait(
    'papier',
    'cnrtl-papier',
    'Matière à base de cellulose, faite de fibres végétales naturelles ou transformées, réduites en une pâte homogène que l’on étend et sèche pour former une feuille mince.',
  ),
  fait(
    'carton',
    'cnrtl-carton',
    'Matière de même nature que le papier se présentant généralement en feuilles épaisses et rigides.',
  ),
  fait(
    'isolant',
    'cnrtl-isolant',
    'Corps, matériau qui s’oppose au passage du courant électrique, de la chaleur ou des vibrations sonores',
  ),
  fait(
    'conducteur',
    'academie-conducteur',
    'Susceptible d’être parcouru par le courant électrique ou de transférer la chaleur.',
  ),
  // Besoin, fonction technique, solution technique.
  prog('distinguer', 'Distinguer besoins, fonctions techniques et solutions technologiques.'),
  prog(
    'lampe',
    'À partir d’exemples simples, comme celui d’une lampe de bureau, l’objet est décomposé en plusieurs sous-ensembles (ampoule, interrupteur, cordon électrique, etc.), chacun jouant un rôle précis (éclairer, allumer/éteindre, transporter l’énergie électrique, etc.).',
  ),
  prog('besoins', 'Identifier des besoins et leur évolution (se déplacer, se chauffer, s’alimenter, etc.).'),
  prog(
    'reponses',
    'Les objets et les systèmes techniques répondent à des besoins auxquels la nature ne fournit pas de solution immédiate ou aisément accessible.',
  ),
  prog('contrainte', 'Prendre en compte une contrainte dans la recherche de solutions.'),
  fait('besoin-def', 'cnrtl-besoin', 'Situation de manque ou prise de conscience d’un manque.'),
  fait(
    'fonction-def',
    'cnrtl-fonction',
    'Activité déterminée dévolue à un élément d’un ensemble ou à l’ensemble lui-même.',
  ),
  // Représenter un objet.
  prog(
    'schema-croquis',
    'Décrire un objet technique par un schéma (représentation du fonctionnement de l’objet) et un croquis (ce que l’on observe).',
  ),
  prog('main-levee', 'Représenter graphiquement à l’aide de croquis à main levée les éléments d’un objet technique.'),
  prog('non-normee', 'la représentation schématique, non obligatoirement normée, soutient la recherche d’idées'),
  prog('maquettes', 'Réaliser des maquettes simples pour matérialiser une solution.'),
  prog('verifier', 'Vérifier que la solution répond au problème posé.'),
  fait('croquis-def', 'cnrtl-croquis', 'Représentation figurative (d’un sujet) réduite à ses éléments essentiels.'),
  fait(
    'schema-def',
    'cnrtl-schema',
    'Représentation graphique réduite à l’essentiel, et souvent symbolique, mais où toutes les informations se trouvent données de façon précise.',
  ),
  fait(
    'maquette-def',
    'cnrtl-maquette',
    'Modèle réduit (d’un appareil, d’un véhicule); reproduction à échelle réduite ou en grandeur naturelle, destinée aux études de prototypes.',
  ),
  // Objets et environnement.
  prog('cycle-programme', 'Identifier les différentes étapes du cycle de vie d’un objet technique.'),
  prog('choix', 'Effectuer des choix raisonnés en fonction des conséquences environnementales.'),
  fait(
    'etapes',
    'techno-c4-2024',
    'Les étapes du cycle de vie d’un OST : extraction, traitement, fabrication, assemblage, utilisation, fin de vie, transport ;',
  ),
  fait(
    'ecoconception',
    'ecologie-economie-circulaire',
    'L’écoconception : prendre en compte des impacts environnementaux sur l’ensemble du cycle de vie d’un produit et les intégrer dès sa conception.',
  ),
  fait(
    'duree-usage',
    'ecologie-economie-circulaire',
    'L’allongement de la durée d’usage des produits par le recours à la réparation, à la vente ou à l’achat d’occasion, par le don, dans le cadre du réemploi et de la réutilisation.',
  ),
  fait(
    'plastique-persiste',
    'ue-plastiques-usage-unique',
    'Unlike natural materials, plastics persist in the environment for hundreds of years, breaking down into micro and nanoplastics',
  ),
  fait(
    'biodegradable',
    'ue-plastiques-biodegradables',
    'Biodegradable plastics biodegrade in certain conditions at their end-of-life.',
  ),
];

/** Source et citations d'une notion, à partir des identifiants de faits. */
export function referencesObjets(...ids: readonly string[]) {
  const faits = ids.map((id) => {
    const f = FAITS_OBJETS_6E.find((x) => x.id === id);
    if (!f) throw new Error(`Fait inconnu : ${id}`);
    return f;
  });
  return {
    source: `Programme du cycle 3, 6e (BOEN n° 31 du 30 juillet 2020 et n° 25 du 22 juin 2023) et textes cités : ${faits.map((f) => `« ${f.citation} »`).join(' ; ')}.`,
    sources: [...new Set([PROGRAMME, ...faits.map((f) => f.source)])],
  };
}
