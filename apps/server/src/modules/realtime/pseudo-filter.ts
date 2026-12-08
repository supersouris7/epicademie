/**
 * Filtre des pseudos du Quiz TV (docs/adr/0066-quiz-tv.md). Le pseudo s'affiche sur la télévision du salon :
 * mots grossiers ou haineux refusés après normalisation (accents, « l33t », lettres répétées, espaces et
 * séparateurs). La liste reste côté serveur : le client ne la voit pas. Filtre de bonne foi, pas une garantie :
 * l'hôte peut aussi retirer un joueur.
 */

/** Minuscules, sans accents, chiffres et symboles courants ramenés à leur lettre, lettres répétées réduites. */
export function normalizePseudo(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/0/g, 'o')
    .replace(/[@4]/g, 'a')
    .replace(/[1!|]/g, 'i')
    .replace(/3/g, 'e')
    .replace(/[5$]/g, 's')
    .replace(/7/g, 't')
    .replace(/(.)\1+/g, '$1');
}

/** Mots reconnus même au milieu d'un autre (assez longs pour ne pas surprendre un prénom ou un mot courant). */
const ANYWHERE = [
  'merde',
  'putain',
  'salope',
  'salaud',
  'encule',
  'connard',
  'connasse',
  'batard',
  'branleur',
  'pedophile',
  'negre',
  'bougnoule',
  'youpin',
  'sodomi',
  'pornographi',
  'fuck',
  'shit',
  'bitch',
  'nigger',
  'nigga',
  'asshole',
  'bastard',
  'whore',
  'hitler',
];

/** Mots courts : refusés seulement comme mots entiers (ou lettres espacées), pas dans « Constance » ou « Monique ». */
const WHOLE = [
  'con',
  'cons',
  'conne',
  'cul',
  'culs',
  'pd',
  'pute',
  'putes',
  'bite',
  'bites',
  'couille',
  'couilles',
  'nique',
  'niquer',
  'ntm',
  'fdp',
  'tg',
  'zob',
  'sexe',
  'sex',
  'porno',
  'porn',
  'dick',
  'cock',
  'nazi',
  'nazis',
  'pedo',
  'sida',
  'enculer',
  'merdeux',
  'chiasse',
  'chier',
  'gay',
  'tapette',
  'pede',
  'foutre',
];

const anywhere = ANYWHERE.map(normalizePseudo);
const whole = new Set(WHOLE.map(normalizePseudo));

/** Le pseudo contient-il un mot interdit ? */
export function isOffensive(raw: string): boolean {
  const text = normalizePseudo(raw);
  const joined = text.replace(/[^a-z]/g, '');
  const tokens = text.split(/[^a-z]+/).filter(Boolean);
  // Lettres espacées (« m e r d e ») : les mots d'une lettre se recollent.
  const spelled = tokens.length > 2 && tokens.every((t) => t.length <= 2) ? joined : '';
  return (
    anywhere.some((w) => joined.includes(w)) ||
    tokens.some((t) => whole.has(t)) ||
    whole.has(joined) ||
    (spelled !== '' && whole.has(spelled))
  );
}

/** Clé de comparaison de deux pseudos : « Léo », « leo » et « L E O » désignent le même joueur. */
export const pseudoKey = (raw: string): string => normalizePseudo(raw).replace(/[^a-z0-9]/g, '');
