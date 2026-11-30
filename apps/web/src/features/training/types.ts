/** Une question à revoir, pour le récapitulatif de fin de partie. */
export interface Missed {
  readonly prompt: string;
  readonly answer: string;
  /** Explication pas à pas (correction détaillée après l'Épreuve du chapitre). */
  readonly steps?: readonly string[];
}
