/**
 * Régénère l'index du catalogue (`packages/content/src/catalog-index.generated.ts`) : identifiants, titres,
 * niveaux et boss de chaque chapitre, de quoi afficher les menus sans télécharger le contenu des matières
 * (ADR 0061). À relancer après tout ajout, retrait ou renommage de chapitre ou de notion (le test
 * `catalog-index.test.ts` échoue sinon).
 *
 * Usage : pnpm catalog:index
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHAPTERS, RETIRED_CHAPTERS } from '../../../packages/content/src/catalog.ts';
import { buildIndex, type IndexChapter } from '../../../packages/content/src/catalog-index.ts';

const OUT = fileURLToPath(new URL('../../../packages/content/src/catalog-index.generated.ts', import.meta.url));

const rows = (list: readonly IndexChapter[]) => list.map((c) => `    ${JSON.stringify(c)}`).join(',\n');
const index = buildIndex(CHAPTERS, RETIRED_CHAPTERS);

writeFileSync(
  OUT,
  `// Fichier généré : ne pas modifier à la main. Régénération : pnpm catalog:index
import type { CatalogIndex } from './catalog-index.ts';

export const CATALOG_INDEX: CatalogIndex = {
  chapters: [
${rows(index.chapters)},
  ],
  retired: [
${rows(index.retired)},
  ],
};
`,
);
console.log(`${index.chapters.length} chapitres, ${index.retired.length} retirés`);
