/**
 * Budget de poids du front (`pnpm budget`, après `pnpm build` de production) : échoue si le JavaScript chargé
 * au premier affichage ou un morceau de code dépasse son plafond. Tailles brotli (ce que le serveur envoie).
 *
 *  - démarrage : le script d'entrée et les morceaux préchargés par `index.html` (le jeu), `admin.html` et
 *    `rejoindre.html` (page des invités du Quiz TV) ;
 *  - morceau : le plus gros fichier JavaScript du build (le contenu d'une matière : un morceau par matière, ADR 0062) ;
 *  - total : tout le JavaScript du build (tous écrans et toutes matières).
 *
 * Plafonds = mesure du jour + environ 15 % de marge : une hausse volontaire se décide en relevant la valeur ici,
 * dans la même PR que le code, avec sa justification.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';

const KB = 1024;
const BUDGETS = {
  /** JavaScript du premier affichage du jeu (entrée + préchargés). */
  startGame: 290 * KB,
  /** JavaScript du premier affichage de la console d'administration. */
  startAdmin: 125 * KB,
  /** JavaScript du premier affichage de la page des invités du Quiz TV (téléphones, réseau mobile). */
  startJoin: 130 * KB,
  /** Plus gros morceau de code, toutes matières comprises (français : contenu 3e, lot fr-3e-06 : 520 → 560 Ko ;
   * lot fr-3e-10 « Culture littéraire » : mesure 570 Ko → 660 Ko). */
  biggestChunk: 660 * KB,
  /** Total du JavaScript du build (contenu des matières ajouté lot après lot, chargé à la demande : 2800 → 3200 Ko ;
   * lot ma-5e-n05 « maths 5e niveaux 4-5 » : mesure 3216 Ko → 3700 Ko). */
  totalJs: 3700 * KB,
};

const dist = new URL('../dist/', import.meta.url).pathname;
const assets = join(dist, 'assets');

const brotli = (file) => {
  try {
    return statSync(`${file}.br`).size;
  } catch {
    const body = readFileSync(file);
    return brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } }).length;
  }
};

/** Fichiers JavaScript du démarrage d'une page : son script et les morceaux préchargés. */
function startFiles(page) {
  const html = readFileSync(join(dist, page), 'utf8');
  const files = new Set();
  for (const match of html.matchAll(/<(?:script|link)[^>]*(?:src|href)="(\/assets\/[^"]+\.js)"/g)) {
    files.add(join(dist, match[1]));
  }
  return [...files];
}

const sum = (files) => files.reduce((total, f) => total + brotli(f), 0);
const allJs = readdirSync(assets)
  .filter((f) => f.endsWith('.js'))
  .map((f) => join(assets, f));

const biggest = allJs.map((f) => [brotli(f), basename(f)]).sort((a, b) => b[0] - a[0])[0];
const kb = (n) => `${(n / KB).toFixed(0)} Ko`;

const results = [
  ['démarrage du jeu', sum(startFiles('index.html')), BUDGETS.startGame],
  ['démarrage de la console', sum(startFiles('admin.html')), BUDGETS.startAdmin],
  ['démarrage de la page des invités', sum(startFiles('rejoindre.html')), BUDGETS.startJoin],
  [`plus gros morceau (${biggest?.[1]})`, biggest?.[0] ?? 0, BUDGETS.biggestChunk],
  ['total du JavaScript', sum(allJs), BUDGETS.totalJs],
];

let failed = false;
for (const [name, size, max] of results) {
  const ok = size <= max;
  failed ||= !ok;
  console.log(`${ok ? 'ok     ' : 'TROP LOURD'}  ${name} : ${kb(size)} (plafond ${kb(max)})`);
}
if (failed) {
  console.error(
    'Budget de poids dépassé : alléger (chargement à la demande) ou relever le plafond dans scripts/budget.mjs.',
  );
  process.exit(1);
}
