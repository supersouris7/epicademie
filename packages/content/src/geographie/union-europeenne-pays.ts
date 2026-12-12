/**
 * Les 27 États membres (lot ge-3e-03), d’après les fiches « Pays de l’UE » (registre `ue-pays-<zone>`, relevé le
 * 2026-11-29). Les citations reproduisent les lignes « Capitale » et « Monnaie » des fiches ;
 * `union-europeenne.test.ts` compare capitales et zone euro aux données générées.
 */
export interface Pays3e {
  /** Code à trois lettres des cartes : identifiant de la source `ue-pays-<zone>`. */
  readonly zone: string;
  /** Nom seul, comme dans les données générées. */
  readonly nom: string;
  /** Nom avec article : « la Pologne ». */
  readonly article: string;
  /** « de la Pologne ». */
  readonly de: string;
  readonly capitale: string;
  /** Écritures acceptées en saisie. */
  readonly ecritures: readonly string[];
  /** Monnaie sans article, et son article. */
  readonly monnaie: string;
  readonly determinant: 'le' | 'la' | 'l’';
  /** Écritures acceptées pour la monnaie. */
  readonly monnaies: readonly string[];
  readonly citationCapitale: string;
  readonly citationMonnaie: string;
}

interface Monnaie {
  readonly noms: readonly [string, ...string[]];
  readonly determinant: 'le' | 'la';
  readonly citation: string;
}

type Options = { readonly variantes?: readonly string[]; readonly monnaie?: Monnaie; readonly citation?: string };

function pays(
  zone: string,
  nom: string,
  [article, de]: readonly [string, string],
  capitale: string,
  o: Options = {},
): Pays3e {
  return {
    zone,
    nom,
    article,
    de,
    capitale,
    ecritures: [capitale, ...(o.variantes ?? [])],
    monnaie: o.monnaie?.noms[0] ?? 'euro',
    determinant: o.monnaie?.determinant ?? 'l’',
    monnaies: o.monnaie?.noms ?? ['euro'],
    citationCapitale: o.citation ?? `Capitale: ${capitale}`,
    citationMonnaie: o.monnaie?.citation ?? 'Monnaie: euro (€)',
  };
}

const monnaie = (determinant: 'le' | 'la', citation: string, ...noms: [string, ...string[]]): Monnaie => ({
  noms,
  determinant,
  citation,
});

export const PAYS_3E: readonly Pays3e[] = [
  pays('aut', 'Autriche', ['l’Autriche', 'de l’Autriche'], 'Vienne'),
  pays('bel', 'Belgique', ['la Belgique', 'de la Belgique'], 'Bruxelles'),
  pays('bgr', 'Bulgarie', ['la Bulgarie', 'de la Bulgarie'], 'Sofia'),
  pays('hrv', 'Croatie', ['la Croatie', 'de la Croatie'], 'Zagreb'),
  pays('cyp', 'Chypre', ['Chypre', 'de Chypre'], 'Nicosie'),
  pays('cze', 'Tchéquie', ['la Tchéquie', 'de la Tchéquie'], 'Prague', {
    monnaie: monnaie(
      'la',
      'Monnaie: couronne tchèque (CZK). La Tchéquie se prépare à adopter l’euro.',
      'couronne tchèque',
      'couronne tcheque',
      'couronne',
      'CZK',
    ),
  }),
  pays('dnk', 'Danemark', ['le Danemark', 'du Danemark'], 'Copenhague', {
    monnaie: monnaie(
      'la',
      "Monnaie: couronne danoise (DKK). Le Danemark a négocié une clause d’exemption de l'euro, en vertu de laquelle il n’est pas obligé de l’adopter.",
      'couronne danoise',
      'couronne',
      'DKK',
    ),
  }),
  pays('est', 'Estonie', ['l’Estonie', 'de l’Estonie'], 'Tallinn', { variantes: ['Tallin'] }),
  pays('fin', 'Finlande', ['la Finlande', 'de la Finlande'], 'Helsinki'),
  pays('fra', 'France', ['la France', 'de la France'], 'Paris'),
  pays('deu', 'Allemagne', ['l’Allemagne', 'de l’Allemagne'], 'Berlin'),
  pays('grc', 'Grèce', ['la Grèce', 'de la Grèce'], 'Athènes', { variantes: ['Athenes'] }),
  pays('hun', 'Hongrie', ['la Hongrie', 'de la Hongrie'], 'Budapest', {
    monnaie: monnaie(
      'le',
      'Monnaie: forint hongrois (HUF). La Hongrie se prépare à adopter l’euro.',
      'forint',
      'forint hongrois',
      'HUF',
    ),
  }),
  pays('irl', 'Irlande', ['l’Irlande', 'de l’Irlande'], 'Dublin'),
  pays('ita', 'Italie', ['l’Italie', 'de l’Italie'], 'Rome'),
  pays('lva', 'Lettonie', ['la Lettonie', 'de la Lettonie'], 'Riga'),
  pays('ltu', 'Lituanie', ['la Lituanie', 'de la Lituanie'], 'Vilnius'),
  pays('lux', 'Luxembourg', ['le Luxembourg', 'du Luxembourg'], 'Luxembourg'),
  pays('mlt', 'Malte', ['Malte', 'de Malte'], 'La Valette', { variantes: ['Valette'] }),
  pays('nld', 'Pays-Bas', ['les Pays-Bas', 'des Pays-Bas'], 'Amsterdam', {
    citation: 'Capitale: Amsterdam; le Parlement et le gouvernement ont leur siège à La Haye.',
  }),
  pays('pol', 'Pologne', ['la Pologne', 'de la Pologne'], 'Varsovie', {
    monnaie: monnaie(
      'le',
      'Monnaie: zloty polonais (PLN). La Pologne s’apprête à adopter l’euro.',
      'zloty',
      'złoty',
      'zloty polonais',
      'złoty polonais',
      'PLN',
    ),
  }),
  pays('prt', 'Portugal', ['le Portugal', 'du Portugal'], 'Lisbonne'),
  pays('rou', 'Roumanie', ['la Roumanie', 'de la Roumanie'], 'Bucarest', {
    monnaie: monnaie(
      'le',
      'Monnaie: leu roumain (RON). La Roumanie s’est engagée à adopter l’euro dès qu’elle remplira les conditions nécessaires.',
      'leu',
      'leu roumain',
      'RON',
    ),
  }),
  pays('svk', 'Slovaquie', ['la Slovaquie', 'de la Slovaquie'], 'Bratislava'),
  pays('svn', 'Slovénie', ['la Slovénie', 'de la Slovénie'], 'Ljubljana'),
  pays('esp', 'Espagne', ['l’Espagne', 'de l’Espagne'], 'Madrid'),
  pays('swe', 'Suède', ['la Suède', 'de la Suède'], 'Stockholm', {
    monnaie: monnaie(
      'la',
      'Monnaie: couronne suédoise (SEK). La Suède s’est engagée à adopter l’euro dès qu’elle remplira les conditions nécessaires.',
      'couronne suédoise',
      'couronne suedoise',
      'couronne',
      'SEK',
    ),
  }),
];
