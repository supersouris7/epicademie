/** Une question de chantier : une bonne réponse, deux leurres, une explication courte (jamais envoyées au client avant la réponse). */
export interface Question {
  readonly prompt: string;
  readonly right: string;
  readonly wrong: readonly [string, string];
  readonly why: string;
}

export const q = (prompt: string, right: string, wrong1: string, wrong2: string, why: string): Question => ({
  prompt,
  right,
  wrong: [wrong1, wrong2],
  why,
});
