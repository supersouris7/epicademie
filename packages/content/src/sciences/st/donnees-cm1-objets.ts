/**
 * Faits du chapitre « Matériaux et objets techniques » (CM1, lot st-cm1-04). Chaque fait cite son identifiant de
 * source (registre `sources.ts`) et la citation exacte : programme du cycle 3 (BOEN n° 31 du 30 juillet 2020 et
 * BOEN n° 25 du 22 juin 2023), Trésor de la langue française informatisé (CNRTL) et Dictionnaire de l’Académie
 * française. Les objets, essais et montages des exercices sont inventés et annoncés comme tels.
 */
import { PROGRAMME, type Fait } from './donnees.ts';

const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });
const prog = (id: string, citation: string) => fait(id, PROGRAMME, citation);

export const FAITS_OBJETS_CM1: readonly Fait[] = [
  // Familles de matériaux.
  prog(
    'classer-materiaux',
    'Utiliser les propriétés physiques des matériaux pour les classer, notamment à des fins de tri.',
  ),
  prog(
    'naturel-fabrique',
    'Distinguer les matériaux fabriqués ou transformés par l’être humain des matériaux directement disponibles dans la nature.',
  ),
  fait('materiau-def', 'cnrtl-materiau', 'Type de matière qui entre dans la construction d’un objet fabriqué.'),
  fait('metal-conducteur', 'cnrtl-metal', 'Corps simple, bon conducteur de la chaleur et de l’électricité'),
  fait(
    'fer-def',
    'cnrtl-fer',
    'Métal résistant, d’un blanc grisâtre, magnétique, ductile et malléable, très peu utilisé à l’état pur, de numéro atomique 26 et de symbole Fe',
  ),
  fait(
    'cuivre-def',
    'cnrtl-cuivre',
    'Métal de couleur rouge-brun, ductile et malléable, bon conducteur de l’électricité',
  ),
  fait('aluminium-def', 'cnrtl-aluminium', 'Métal blanc, très léger, de symbole Al'),
  fait(
    'verre-def',
    'cnrtl-verre',
    'Substance solide, transparente et cassante, obtenue par la fusion d’un sable siliceux avec du carbonate de sodium ou de potassium.',
  ),
  fait(
    'bois-def',
    'cnrtl-bois',
    'Matière (racines, tronc, branches) qui constitue l’arbre (à l’exception du feuillage)',
  ),
  fait(
    'plastique-def',
    'cnrtl-plastique',
    'Toute matière synthétique basée sur l’emploi des macromolécules et transformables par moulage, formage, coulage, habituellement avec emploi de la chaleur et d’une pression',
  ),
  fait(
    'papier-def',
    'cnrtl-papier',
    'Matière à base de cellulose, faite de fibres végétales naturelles ou transformées, réduites en une pâte homogène que l’on étend et sèche pour former une feuille mince.',
  ),
  fait(
    'carton-def',
    'cnrtl-carton',
    'Matière de même nature que le papier se présentant généralement en feuilles épaisses et rigides.',
  ),
  fait('aimant-fer', 'cnrtl-aimant', 'la propriété d’attirer le fer'),
  // Besoin et fonction d’un objet.
  prog(
    'identifier-besoin',
    'Identifier un besoin exprimé par la société et lui associer des objets techniques permettant d’y répondre.',
  ),
  prog('objet-naturel', 'Distinguer un objet technique d’un objet naturel.'),
  prog('objet-materiel', 'Les objets techniques abordés au cycle 3 sont des objets matériels'),
  prog('besoins-evolution', 'Identifier des besoins et leur évolution (se déplacer, se chauffer, s’alimenter, etc.).'),
  prog(
    'lien-besoin-reponse',
    'Identifier le lien entre des besoins et des réponses apportées par les objets techniques.',
  ),
  prog('distinguer-bf', 'Distinguer un besoin et les fonctions techniques réalisées par un objet technique.'),
  prog('fonctions-assurees', 'Identifier les fonctions assurées par un objet technique.'),
  prog(
    'lampe-exemple',
    'À partir d’exemples simples, comme celui d’une lampe de bureau, l’objet est décomposé en plusieurs sous-ensembles (ampoule, interrupteur, cordon électrique, etc.), chacun jouant un rôle précis (éclairer, allumer/éteindre, transporter l’énergie électrique, etc.).',
  ),
  fait('besoin-def', 'cnrtl-besoin', 'Situation de manque ou prise de conscience d’un manque.'),
  fait(
    'fonction-def',
    'cnrtl-fonction',
    'Activité déterminée dévolue à un élément d’un ensemble ou à l’ensemble lui-même.',
  ),
  // Évolution d’un objet.
  prog(
    'evolutions-contexte',
    'Repérer les évolutions des objets techniques en fonction de leur contexte d’utilisation.',
  ),
  prog(
    'evolutions-contextes',
    'Repérer les évolutions d’un objet dans différents contextes (historique, géographique, économique, culturel, technologique) ; par exemple l’évolution du transport ferroviaire (matériel et usages) depuis son apparition jusqu’à aujourd’hui.',
  ),
  prog(
    'comparer-reponses',
    'Comparer des réponses à des besoins dans différents contextes ; par exemple se déplacer en milieu urbain ou rural.',
  ),
  prog(
    'detournement',
    'Citer quelques exemples d’objets techniques conçus pour répondre à un besoin spécifique et ayant été détournés de leur usage initial.',
  ),
  prog('innovation', 'Évolution technologique (innovation, invention, principe technique, approche environnementale)'),
  // Circuit électrique simple.
  prog(
    'realiser-boucle',
    'Réaliser un circuit électrique à une boucle associant un générateur (pile), un interrupteur, un ou deux récepteurs (lampes à incandescence) pour mettre en évidence la circulation du courant électrique.',
  ),
  prog(
    'securite-elec',
    'Rechercher des informations sur les règles de sécurité électrique et les prendre en compte dans son activité.',
  ),
  prog(
    'mettre-en-oeuvre',
    'Mettre en œuvre des circuits électriques à une boucle en respectant des consignes de sécurité.',
  ),
  fait(
    'pile-def',
    'academie-pile',
    'Appareil, dispositif qui fournit de l’énergie électrique à partir de l’énergie chimique.',
  ),
  fait('lampe-def', 'academie-lampe', 'Lampe électrique, où la lumière est produite par l’électricité'),
  fait(
    'recepteur-def',
    'academie-recepteur',
    'Appareil, installation qui convertissent l’énergie électrique fournie par un générateur en une autre forme d’énergie, lumineuse, thermique, mécanique ou chimique. Les ampoules, les résistances, les moteurs électriques, les électrolyseurs sont des récepteurs.',
  ),
  fait(
    'interrupteur-def',
    'cnrtl-interrupteur',
    'Dispositif servant à couper ou à rétablir le passage du courant électrique dans un circuit.',
  ),
];

/** Source et citations d'une notion, à partir des identifiants de faits. */
export function referencesObjetsCm1(...ids: readonly string[]) {
  const faits = ids.map((id) => {
    const f = FAITS_OBJETS_CM1.find((x) => x.id === id);
    if (!f) throw new Error(`Fait inconnu : ${id}`);
    return f;
  });
  return {
    source: `Programme du cycle 3, CM1 (BOEN n° 31 du 30 juillet 2020 et n° 25 du 22 juin 2023) et textes cités : ${faits.map((f) => `« ${f.citation} »`).join(' ; ')}.`,
    sources: [...new Set([PROGRAMME, ...faits.map((f) => f.source)])],
  };
}
