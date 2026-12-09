import { choice, distinct, fraction, num, traps } from '../../build.ts';
import { dec, fmt, r, rawFrac } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { big, NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { aRanger, associer, cinqNiveaux, parNiveau, signes } from './niveaux.ts';

/**
 * « Les nombres décimaux » au CM2, 5 niveaux (lot ma-cm2-n02). Programme du cycle 3 (17 avril 2025) : au CM2,
 * l'étude des nombres décimaux s'étend aux millièmes (dénominateurs 10, 100 et 1 000).
 */

/** Écriture d'un nombre donné en `k` décimales : (3407, 3) → « 3,407 ». */
const d = (n: number, k: number) => fmt(dec(n, k));
/** Même nombre avec toujours `k` chiffres après la virgule : (350, 2) → « 3,50 ». */
const fixe = (n: number, k: number) => (n / 10 ** k).toFixed(k).replace('.', ',');
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
/** `count` chiffres de 1 à 9, tous différents. */
const chiffres = (rng: Rng, count: number) => rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, count);
const RANGS = ['dixièmes', 'centièmes', 'millièmes'] as const;
/** Réponses écrites acceptées pour un nombre donné en `k` décimales (virgule ou point, zéros inutiles). */
const ecritures = (n: number, k: number) => {
  const formes = new Set([d(n, k), fixe(n, k)]);
  for (let j = 1; j < k; j++) if (n % 10 ** (k - j) === 0) formes.add(fixe(n / 10 ** (k - j), j));
  return { mode: 'text' as const, accepted: [...formes].flatMap((f) => [f, f.replace(',', '.')]) };
};
/** Nombre de zéros du bas d'une fraction décimale : 1 000 → 3. */
const zerosDe = (den: number) => String(den).length - 1;
const pgcd = (a: number, b: number): number => (b === 0 ? a : pgcd(b, a % b));
const chiffresApres = (k: number) => `${k} chiffre${k > 1 ? 's' : ''}`;

// ——— Fractions décimales et virgule ———

const fractionNiveau1 = (rng: Rng): QuestionDraft => {
  const k = rng.int(1, 3);
  const n = rng.int(2, 9);
  const den = 10 ** k;
  const autres = [1, 2, 3].filter((x) => x !== k);
  return {
    prompt: `Quel nombre à virgule est égal à ${rawFrac(n, den)} ?`,
    ...choice(
      rng,
      d(n, k),
      autres.map((x) => ({
        label: d(n, x),
        why: `Là, le ${n} est au rang des ${RANGS[x - 1]}. Ici, ${big(den)} a ${zerosDe(den)} zéro${k > 1 ? 's' : ''} : ${RANGS[k - 1]}.`,
      })),
    ),
    hint: 'Compte les zéros du nombre du bas.',
    steps: [
      `Compte les zéros du nombre du bas : il y en a ${zerosDe(den)}.`,
      `Écris ${chiffresApres(k)} après la virgule, le dernier est ${n}.`,
      `${k > 1 ? 'Complète avec des 0 devant' : 'Écris le nombre'} : ${rawFrac(n, den)} = **${d(n, k)}**.`,
    ],
    targetSeconds: 15,
  };
};

const fractionNiveau2 = (rng: Rng): QuestionDraft => {
  const [a = 3, b = 7] = chiffres(rng, 2);
  const paires = [
    [rawFrac(a, 10), d(a, 1)],
    [rawFrac(a, 100), d(a, 2)],
    [rawFrac(a, 1000), d(a, 3)],
    [rawFrac(a * 10 + b, 100), d(a * 10 + b, 2)],
  ] as const;
  return {
    prompt: `Associe chaque fraction à son écriture à virgule : ${paires.map((p) => p[0]).join(' ; ')}.`,
    answer: associer(rng, paires),
    traps: [],
    hint: 'Regarde le nombre du bas : 10, 100 ou 1 000.',
    steps: [
      'Regarde le nombre du bas : 10, 100 ou 1 000.',
      'Compte ses zéros : cela donne le nombre de chiffres après la virgule.',
      'Écris le nombre du haut, son dernier chiffre au dernier rang. Complète avec des 0 devant si besoin.',
      `Relie : **${paires.map(([f, v]) => `${f} = ${v}`).join(' ; ')}**.`,
    ],
    targetSeconds: 45,
  };
};

const fractionNiveau3 = (rng: Rng): QuestionDraft => {
  const k = rng.int(1, 3);
  const den = 10 ** k;
  let n = rng.int(11, 9999);
  if (n % 10 === 0) n += 1;
  const bon = dec(n, k);
  return {
    prompt: `Écris ${rawFrac(n, den)} avec une virgule.`,
    answer: num(bon),
    traps: traps(
      bon,
      [0, 1, 2, 3]
        .filter((x) => x !== k)
        .map((x) => [
          dec(n, x),
          `Le bas a ${zerosDe(den)} zéro${k > 1 ? 's' : ''} : il faut ${chiffresApres(k)} après la virgule, pas ${x}.`,
        ]),
    ),
    hint: 'Écris le nombre du haut. Recule la virgule d’un rang par zéro.',
    steps: [
      `Écris le nombre du haut : ${n}.`,
      `Compte les zéros du bas : ${zerosDe(den)}.`,
      `Place la virgule ${zerosDe(den)} rang${k > 1 ? 's' : ''} avant la fin : **${d(n, k)}**.`,
    ],
    targetSeconds: 20,
  };
};

const fractionNiveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const k = rng.int(1, 3);
    const den = 10 ** k;
    const q = rng.int(1, 9);
    let reste = rng.int(1, den - 1);
    while (pgcd(reste, den) !== 1) reste = rng.int(1, den - 1);
    const n = q * den + reste;
    return {
      prompt: `Complète : ${rawFrac(n, den)} = ${q} + … Écris la fraction qui manque.`,
      answer: fraction(r(reste, den)),
      traps: traps(r(reste, den), [
        [r(reste, den * 10), `Garde le même nombre du bas : ${den}.`],
        [r(n, den), `Retire ${q} unités entières (${q * den} sur ${den}) du nombre du haut.`],
      ]),
      hint: `Une unité entière, c’est ${den} sur ${den}. Combien d’unités entières y a-t-il ici ?`,
      steps: [
        `Cherche les unités entières : ${den} sur ${den} font 1.`,
        `Compte les paquets de ${den} dans ${n} : il y en a ${q}.`,
        `Calcule le reste : ${n} − ${q * den} = ${reste}.`,
        `Réponds : la fraction qui manque est **${rawFrac(reste, den)}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const u = rng.int(1, 40);
  const [a = 3, m = 7] = chiffres(rng, 2);
  const dixiemesVides = rng.int(0, 1) === 0;
  const valeur = dixiemesVides ? u * 1000 + a * 10 + m : u * 1000 + a * 100 + m;
  const fractions = [rawFrac(a, dixiemesVides ? 100 : 10), rawFrac(m, 1000)];
  const colle = u * 1000 + a * 100 + m * 10;
  const echange = dixiemesVides ? u * 1000 + m * 10 + a : u * 1000 + m * 100 + a;
  const vide = dixiemesVides ? 'dixième' : 'centième';
  return {
    prompt: `Écris avec une virgule : ${u} + ${fractions.join(' + ')}.`,
    answer: num(dec(valeur, 3)),
    traps: traps(dec(valeur, 3), [
      [dec(colle, 3), `Il n’y a pas de ${vide} : mets 0 à sa place, puis les chiffres suivants.`],
      [dec(echange, 3), 'Chaque fraction a son rang : les millièmes sont au 3e rang.'],
    ]),
    hint: 'Place chaque fraction à son rang. Mets un 0 quand un rang est vide.',
    steps: [
      `Écris ${u} avant la virgule : ce sont les unités.`,
      'Regarde chaque fraction : 10, 100 ou 1 000 donne son rang.',
      `Mets 0 au rang des ${vide}s, car il est vide.`,
      `Lis le nombre obtenu : **${d(valeur, 3)}**.`,
    ],
    targetSeconds: 40,
  };
};

const fractionNiveau5 = (rng: Rng): QuestionDraft => {
  const who = rng.pick(NAMES);
  const u = rng.int(1, 9);
  const t = rng.int(1, 8);
  const h = rng.int(1, 9);
  const k = rng.int(11, 59);
  const x = u * 1000 + t * 100 + h * 10 + k;
  return {
    prompt: `${who} verse dans un bidon ${u} L, puis ${rawFrac(t, 10)} L, puis ${rawFrac(h, 100)} L, puis ${rawFrac(k, 1000)} L d’huile. Quelle quantité d’huile y a-t-il, en litres, avec une virgule ?`,
    answer: num(dec(x, 3), 'L'),
    traps: traps(dec(x, 3), [
      [
        dec(u * 10000 + t * 1000 + h * 100 + k, 4),
        `${k} millièmes, c’est plus de 10 millièmes : on ne les écrit pas à la suite.`,
      ],
      [dec(u * 1000 + t * 10 + h + k, 3), `${rawFrac(t, 10)} vaut ${t * 100} millièmes, pas ${t}.`],
    ]),
    hint: '10 millièmes font 1 centième. Fais les échanges avant d’écrire.',
    steps: [
      `Écris chaque quantité avec une virgule : ${u} ; ${d(t, 1)} ; ${d(h, 2)} ; ${d(k, 3)}.`,
      `Convertis les millièmes : ${k} millièmes = ${d(k, 3)}.`,
      `Additionne le tout : ${u} + ${d(t, 1)} + ${d(h, 2)} + ${d(k, 3)}.`,
      `Réponds : il y a **${d(x, 3)} L** d’huile.`,
    ],
    targetSeconds: 70,
  };
};

// ——— Dixièmes, centièmes, millièmes ———

const rangNiveau1 = (rng: Rng): QuestionDraft => {
  const [u = 1, t = 2, h = 3, k = 4] = chiffres(rng, 4);
  const pos = rng.int(0, 2);
  const bon = [t, h, k][pos] ?? t;
  const autre = [t, h, k][(pos + 1) % 3] ?? h;
  const x = u * 1000 + t * 100 + h * 10 + k;
  return {
    prompt: `Dans ${d(x, 3)}, quel est le chiffre des **${RANGS[pos]}** ?`,
    ...choice(rng, String(bon), [
      { label: String(u), why: `${u} est avant la virgule : c’est le chiffre des unités.` },
      { label: String(autre), why: `Ça, c’est le chiffre des ${RANGS[(pos + 1) % 3]}.` },
    ]),
    hint: 'Après la virgule : dixièmes, centièmes, puis millièmes.',
    steps: [
      `Repère la virgule dans ${d(x, 3)}.`,
      'Compte les rangs après elle : dixièmes, centièmes, millièmes.',
      `Lis le chiffre au rang n° ${pos + 1} : **${bon}**.`,
    ],
    targetSeconds: 12,
  };
};

const rangNiveau2 = (rng: Rng): QuestionDraft => {
  const k = rng.int(2, 9);
  const cas = rng.int(0, 2);
  const [de, vers] = [
    ['unités', 'dixièmes'],
    ['dixièmes', 'centièmes'],
    ['centièmes', 'millièmes'],
  ][cas] as [string, string];
  const bon = k * 10;
  return {
    prompt: `${k} ${de}, c’est combien de ${vers} ?`,
    ...choice(rng, String(bon), [
      { label: String(k), why: `Les ${vers} sont 10 fois plus petits : il en faut plus.` },
      { label: String(k * 100), why: 'Entre deux rangs voisins, on multiplie par 10, pas par 100.' },
      { label: String(k + 10), why: 'On ne rajoute pas 10 : chaque part en donne 10 plus petites.' },
    ]),
    hint: `Cherche d’abord combien de ${vers} il y a dans 1 ${de.slice(0, -1)}.`,
    steps: [
      `Partage 1 ${de.slice(0, -1)} en 10 : tu obtiens 10 ${vers}.`,
      `Compte ${k} paquets de 10 ${vers}.`,
      `Calcule : ${k} × 10 = **${bon}** ${vers}.`,
    ],
    targetSeconds: 20,
  };
};

const rangNiveau3 = (rng: Rng): QuestionDraft => {
  const [u = 1, t = 2, h = 3, k = 4] = chiffres(rng, 4);
  const rang = rng.int(1, 3);
  const x = u * 1000 + t * 100 + h * 10 + k;
  const bon = Math.floor(x / 10 ** (3 - rang));
  const seul = [t, h, k][rang - 1] ?? t;
  const sansUnites = bon - u * 10 ** rang;
  const nom = RANGS[rang - 1];
  return {
    prompt: `Combien y a-t-il de ${nom} **en tout** dans ${d(x, 3)} ?`,
    answer: num(bon),
    traps: traps(r(bon), [
      [seul, `Ça, c’est seulement le chiffre des ${nom}. Compte aussi ceux des unités.`],
      [
        rang === 1 ? u * 100 + t : sansUnites,
        rang === 1
          ? 'Une unité contient 10 dixièmes, pas 100.'
          : `Compte aussi les unités : chacune contient ${10 ** rang} ${nom}.`,
      ],
    ]),
    hint: `Compte d’abord les ${nom} contenus dans les unités.`,
    steps: [
      `Compte les ${nom} des unités : ${u} × ${10 ** rang} = ${u * 10 ** rang}.`,
      `Ajoute les ${nom} des autres rangs : ${sansUnites}.`,
      `Réponds : il y a **${bon}** ${nom} en tout.`,
    ],
    targetSeconds: 35,
  };
};

const rangNiveau4 = (rng: Rng): QuestionDraft => {
  const rang = rng.int(2, 3);
  const nom = RANGS[rang - 1];
  let n = rng.int(10 ** rang + 1, 9999);
  if (n % 10 === 0) n += 1;
  const bon = dec(n, rang);
  return {
    prompt: `Quel nombre est égal à ${n} ${nom} ? Écris-le avec une virgule.`,
    answer: num(bon),
    traps: traps(bon, [
      [dec(n, rang + 1), `Il faut ${10 ** rang} ${nom} pour faire 1 unité : la virgule est mal placée.`],
      [dec(n, rang - 1), `Ton nombre est 10 fois trop grand. Il faut ${10 ** rang} ${nom} pour faire 1.`],
    ]),
    hint: `Combien de paquets de ${10 ** rang} ${nom} peux-tu faire ?`,
    steps: [
      `Rappelle-toi : ${10 ** rang} ${nom} font 1 unité.`,
      `Fais des paquets de ${10 ** rang} : ${pluriel(Math.floor(n / 10 ** rang), 'unité')}, reste ${n % 10 ** rang} ${nom}.`,
      `Écris le reste avec ${chiffresApres(rang)} après la virgule.`,
      `Réponds : le nombre est **${d(n, rang)}**.`,
    ],
    targetSeconds: 40,
  };
};

const rangNiveau5 = (rng: Rng): QuestionDraft => {
  const [u = 1, t = 2, h = 3, k = 4] = chiffres(rng, 4);
  const x = u * 1000 + t * 100 + h * 10 + k;
  const bon = u * 100 + t * 10 + h;
  const cas = rng.int(0, 1);
  const [objet, unite, petit] =
    cas === 0 ? ['fil', 'm', 'un centième de mètre'] : ['sirop', 'L', 'un centième de litre'];
  const phrase =
    cas === 0
      ? `${rng.pick(NAMES)} a un fil de ${d(x, 3)} m. Chaque perle utilise ${petit}. Combien de perles complètes peut-on enfiler ?`
      : `${rng.pick(NAMES)} a ${d(x, 3)} L de sirop. Chaque verre en reçoit ${petit}. Combien de verres complets peut-on remplir ?`;
  return {
    prompt: phrase,
    answer: num(r(bon)),
    traps: traps(r(bon), [
      [
        x,
        `Ça, ce sont les millièmes de ${unite === 'm' ? 'mètre' : 'litre'}. Chaque ${objet === 'fil' ? 'perle' : 'verre'} utilise un centième.`,
      ],
      [t * 10 + h, 'N’oublie pas les unités entières : chacune contient 100 centièmes.'],
      [bon + 1, `Le reste (${pluriel(k, 'millième')}) est trop petit pour un dernier élément complet.`],
    ]),
    hint: 'Cherche combien de centièmes entiers il y a dans la quantité.',
    steps: [
      `Compte les centièmes des unités : ${u} × 100 = ${u * 100}.`,
      `Ajoute ceux des dixièmes (${t} × 10 = ${t * 10}) et des centièmes (${h}).`,
      `Écarte les ${pluriel(k, 'millième')} qui restent : c’est trop court.`,
      `Réponds : il y a **${bon}** ${objet === 'fil' ? 'perles complètes' : 'verres complets'}.`,
    ],
    targetSeconds: 70,
  };
};

// ——— Comparer des nombres décimaux ———

const WHY_ENTIERE = 'Compare d’abord les nombres avant la virgule.';

const comparerNiveau1 = (rng: Rng): QuestionDraft => {
  const [u = 1, v = 2] = distinct(rng, 2, () => rng.int(0, 30));
  const a = u * 1000 + rng.int(1, 9) * 100;
  const b = v * 1000 + rng.pick([rng.int(1, 9) * 100, rng.int(101, 999)]);
  const bb = b % 10 === 0 ? b + 1 : b;
  const sign = a < bb ? '<' : '>';
  return {
    prompt: `Quel signe faut-il ? ${d(a, 3)} … ${d(bb, 3)}`,
    ...signes(sign, WHY_ENTIERE, 'Les nombres avant la virgule sont différents : ils ne sont pas égaux.'),
    hint: 'Regarde d’abord ce qui est avant la virgule.',
    steps: [
      `Regarde les nombres avant la virgule : ${u} et ${v}.`,
      `Compare-les : ${u} est plus ${a < bb ? 'petit' : 'grand'} que ${v}.`,
      `Choisis le signe qui pointe vers le plus petit : ${d(a, 3)} **${sign}** ${d(bb, 3)}.`,
    ],
    targetSeconds: 15,
  };
};

const comparerNiveau2 = (rng: Rng): QuestionDraft => {
  const u = rng.int(1, 20);
  const t = rng.int(3, 9);
  const h = rng.int(1, 9);
  const k = rng.int(1, 9);
  const best = u * 1000 + t * 100;
  const autres = [u * 1000 + (t - 1) * 100 + h * 10 + k, u * 1000 + t, u * 1000 + (t - 2) * 100 + h * 10];
  return {
    prompt: `Choisis le plus grand nombre : ${rng
      .shuffle([best, ...autres])
      .map((v) => d(v, 3))
      .join(' ; ')}.`,
    ...choice(
      rng,
      d(best, 3),
      autres.map((v) => ({
        label: d(v, 3),
        why: `${d(best, 3)} a ${t} dixièmes ; ${d(v, 3)} en a ${Math.floor(v / 100) % 10}. Le nombre de chiffres ne décide pas.`,
      })),
    ),
    hint: 'Les unités sont égales : compare les dixièmes.',
    steps: [
      `Regarde avant la virgule : tous les nombres ont ${pluriel(u, 'unité')}.`,
      `Compare les dixièmes : ${d(best, 3)} en a ${t}, les autres moins.`,
      `Choisis le plus grand : **${d(best, 3)}**.`,
    ],
    targetSeconds: 30,
  };
};

const comparerNiveau3 = (rng: Rng): QuestionDraft => {
  const u = rng.int(0, 20);
  const [s = 2, t = 5] = chiffres(rng, 2).sort((a, b) => a - b);
  const values = [u * 1000 + s, u * 1000 + s * 100 + t, u * 1000 + t * 100, (u + 1) * 1000 + s * 10];
  const { items, correct } = aRanger(rng, values, (v) => v);
  return {
    prompt: `Range du plus petit au plus grand : ${items.map((v) => d(v, 3)).join(' ; ')}.`,
    answer: { kind: 'order', items: items.map((v) => d(v, 3)), correct },
    hint: 'Écris tous les nombres avec trois chiffres après la virgule.',
    steps: [
      `Écris trois chiffres après la virgule : ${items.map((v) => fixe(v, 3)).join(' ; ')}.`,
      'Compare d’abord les nombres avant la virgule.',
      'Compare ensuite les dixièmes, les centièmes, puis les millièmes.',
      `Range ainsi : **${[...values]
        .sort((a, b) => a - b)
        .map((v) => d(v, 3))
        .join(' < ')}**.`,
    ],
    targetSeconds: 50,
  };
};

const comparerNiveau4 = (rng: Rng): QuestionDraft => {
  const u = rng.int(0, 30);
  const t = rng.pick([0, 9, rng.int(1, 8)]);
  const h = rng.pick([0, 9, rng.int(1, 8)]);
  const x = u * 1000 + t * 100 + h * 10 + rng.int(1, 9);
  const bas = Math.floor(x / 10);
  const haut = bas + 1;
  return {
    prompt: `Encadre ${d(x, 3)} entre les deux nombres les plus proches qui ont au plus deux chiffres après la virgule.`,
    answer: {
      kind: 'cloze',
      parts: ['', ` < ${d(x, 3)} < `, ''],
      blanks: [ecritures(bas, 2), ecritures(haut, 2)],
    },
    hint: 'Garde les centièmes et efface les millièmes. Puis ajoute un centième.',
    steps: [
      `Garde les centièmes de ${d(x, 3)} et efface les millièmes : ${d(bas, 2)}.`,
      `Ajoute un centième : ${d(bas, 2)} + 0,01 = ${d(haut, 2)}.`,
      `Écris la réponse : **${d(bas, 2)} < ${d(x, 3)} < ${d(haut, 2)}**.`,
    ],
    targetSeconds: 55,
  };
};

const comparerNiveau5 = (rng: Rng): QuestionDraft => {
  const u = rng.int(1, 9);
  const [s = 2, t = 5] = chiffres(rng, 2).sort((a, b) => a - b);
  const valeurs = rng.shuffle([
    u * 1000 + s * 100,
    u * 1000 + s * 100 + t * 10,
    u * 1000 + s * 100 + t,
    u * 1000 + t * 10,
  ]);
  const colis = ['A', 'B', 'C', 'D'].map((nom, i) => ({ nom: `colis ${nom}`, v: valeurs[i] ?? 0 }));
  const { items, correct } = aRanger(rng, colis, (x) => x.v);
  return {
    prompt: `Un livreur pèse quatre colis : ${colis.map((x) => `${x.nom} ${d(x.v, 3)} kg`).join(', ')}. Range les colis, du plus léger au plus lourd.`,
    figure: { kind: 'table', header: false, rows: colis.map((x) => [x.nom, `${d(x.v, 3)} kg`]) },
    answer: { kind: 'order', items: items.map((x) => x.nom), correct },
    hint: 'Le plus léger a le nombre de kilos le plus petit.',
    steps: [
      'Rappelle-toi : le plus léger a le plus petit nombre de kilos.',
      'Compare les unités, puis les dixièmes, les centièmes et les millièmes.',
      `Range les colis : **${correct.map((i) => `${items[i]?.nom} (${d(items[i]?.v ?? 0, 3)} kg)`).join(', puis ')}**.`,
    ],
    targetSeconds: 80,
  };
};

// ——— Partie entière et arrondi à l’unité ———

const entiereNiveau1 = (rng: Rng): QuestionDraft => {
  const [u = 1, t = 2, h = 3, k = 4] = chiffres(rng, 4);
  const x = u * 1000 + t * 100 + h * 10 + k;
  return {
    prompt: `Quelle est la **partie entière** de ${d(x, 3)} ?`,
    ...choice(rng, String(u), [
      { label: String(t), why: `${t} est après la virgule : ce sont les dixièmes.` },
      { label: `${u}${t}`, why: 'Tu as enlevé la virgule : le nombre a changé.' },
    ]),
    hint: 'Regarde ce qui est avant la virgule.',
    steps: [
      `Repère la virgule dans ${d(x, 3)}.`,
      'Lis le nombre écrit avant elle : c’est la partie entière.',
      `Réponds : la partie entière est **${u}**.`,
    ],
    targetSeconds: 10,
  };
};

/** Correction d’un arrondi à l’unité ; `x` en millièmes. */
const etapesArrondi = (x: number, fin: string) => {
  const lo = Math.floor(x / 1000);
  const t = Math.floor((x % 1000) / 100);
  return [
    `Trouve les deux entiers voisins de ${d(x, 3)} : ${lo} et ${lo + 1}.`,
    `Regarde le chiffre des dixièmes : c’est ${t}.`,
    t >= 5 ? 'Monte à l’entier du dessus : 5 dixièmes ou plus.' : 'Garde l’entier du dessous : moins de 5 dixièmes.',
    fin,
  ];
};

const entiereNiveau2 = (rng: Rng): QuestionDraft => {
  const lo = rng.int(10, 98);
  const t = rng.pick([1, 2, 3, 4, 6, 7, 8, 9]);
  const reste = rng.int(1, 99);
  const x = lo * 1000 + t * 100 + reste;
  const monte = t >= 5;
  const bon = monte ? lo + 1 : lo;
  return {
    prompt: `Choisis l’**arrondi** à l’unité de ${d(x, 3)}.`,
    ...choice(rng, String(bon), [
      { label: String(monte ? lo : lo + 1), why: `Il y a ${pluriel(t, 'dixième')} : l’autre entier est plus proche.` },
      { label: String(monte ? lo + 2 : lo - 1), why: 'Cet entier n’est pas un voisin direct du nombre.' },
      { label: String(lo * 10 + t), why: 'Tu as enlevé la virgule : arrondir donne un nombre proche.' },
    ]),
    hint: 'Entre les deux entiers voisins, lequel est le plus près ?',
    steps: etapesArrondi(x, `Réponds : l’arrondi est **${bon}**.`),
    targetSeconds: 20,
  };
};

const entiereNiveau3 = (rng: Rng): QuestionDraft => {
  const lo = rng.int(1, 99);
  const t = rng.int(1, 9);
  const x = lo * 1000 + t * 100 + rng.int(1, 99);
  const bon = t >= 5 ? lo + 1 : lo;
  return {
    prompt: `Arrondis ${d(x, 3)} à l’unité.`,
    answer: num(bon),
    traps: traps(r(bon), [
      [
        t >= 5 ? lo : lo + 1,
        `Regarde les dixièmes : ${t}. ${t >= 5 ? 'À partir de 5, on monte.' : 'Sous 5, on garde.'}`,
      ],
      [lo * 10 + t, 'Ne supprime pas la virgule : l’arrondi reste proche du nombre.'],
    ]),
    hint: 'Regarde le chiffre des dixièmes : moins de 5, ou 5 et plus ?',
    steps: etapesArrondi(x, `Réponds : l’arrondi est **${bon}**.`),
    targetSeconds: 25,
  };
};

const entiereNiveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    // Piège de l'arrondi « en cascade » : 4,457 → 4,46 → 4,5 → 5.
    const lo = rng.int(1, 80);
    const h = rng.int(5, 9);
    const x = lo * 1000 + 400 + h * 10 + rng.int(1, 9);
    return {
      prompt: `Quel entier est le plus proche de ${d(x, 3)} ?`,
      answer: num(lo),
      traps: traps(r(lo), [
        [lo + 1, `Seuls les dixièmes comptent : ${d(x, 3)} a 4 dixièmes. N’arrondis pas en plusieurs fois.`],
        [lo * 10 + 4, 'Ne supprime pas la virgule : l’entier le plus proche est tout près du nombre.'],
      ]),
      hint: 'Regarde seulement le chiffre des dixièmes.',
      steps: etapesArrondi(x, `Réponds : l’entier le plus proche est **${lo}**.`),
      targetSeconds: 40,
    };
  }
  const lo = rng.pick([9, 19, 29, 99, 199, 999]);
  const t = rng.int(5, 9);
  const x = lo * 1000 + t * 100 + rng.int(1, 99);
  return {
    prompt: `Quel entier est le plus proche de ${d(x, 3)} ?`,
    answer: num(lo + 1),
    traps: traps(r(lo + 1), [
      [lo, `Les dixièmes valent ${t} : on monte à l’entier du dessus.`],
      [lo * 10 + t, 'Ne supprime pas la virgule : l’entier le plus proche est tout près du nombre.'],
    ]),
    hint: 'Les dixièmes décident. Pense à ce qui suit un nombre qui finit par 9.',
    steps: etapesArrondi(x, `Réponds : l’entier le plus proche est **${lo + 1}**.`),
    targetSeconds: 40,
  };
};

type Etape = { lo: number; t: number; v: number };
const entiereNiveau5 = (rng: Rng): QuestionDraft => {
  const who = rng.pick(NAMES);
  const [x, y, z] = [
    { lo: rng.int(2, 9), t: rng.int(5, 9) },
    { lo: rng.int(2, 9), t: rng.int(1, 4) },
    { lo: rng.int(2, 9), t: rng.int(1, 9) },
  ].map((e) => ({ ...e, v: e.lo * 1000 + e.t * 100 + rng.int(1, 99) })) as [Etape, Etape, Etape];
  const rond = (e: Etape) => (e.t >= 5 ? e.lo + 1 : e.lo);
  const bon = rond(x) + rond(y) + rond(z);
  const bas = x.lo + y.lo + z.lo;
  return {
    prompt: `${who} marche en trois étapes : ${d(x.v, 3)} km, ${d(y.v, 3)} km et ${d(z.v, 3)} km. Arrondis chaque étape au km, puis additionne. Quel total trouves-tu, en km ?`,
    answer: num(bon, 'km'),
    traps: traps(r(bon), [
      [bas, 'Tu as gardé les parties entières : arrondis chaque étape au km le plus proche.'],
      [x.lo + 1 + y.lo + 1 + z.lo + 1, 'On ne monte pas toujours : regarde les dixièmes de chaque étape.'],
    ]),
    hint: 'Pour chaque étape, cherche le km entier le plus proche.',
    steps: [
      'Regarde les dixièmes de chaque étape : à partir de 5, monte au km du dessus.',
      `Arrondis les deux premières : ${d(x.v, 3)} → ${rond(x)} ; ${d(y.v, 3)} → ${rond(y)}.`,
      `Arrondis la dernière : ${d(z.v, 3)} → ${rond(z)}.`,
      `Additionne : ${rond(x)} + ${rond(y)} + ${rond(z)} = **${bon} km**.`,
    ],
    targetSeconds: 70,
  };
};

// ——— Décimaux sur une demi-droite graduée ———

/** Droite de `min` à `max` ; `parUnite` intervalles par unité. */
const droite = (
  min: number,
  max: number,
  parUnite: number,
  labels: number[],
  points: { name: string; at: number }[],
) => ({ kind: 'numberLine' as const, min, max, subdivisions: parUnite, labels, points });

/**
 * Début `s` (en 1/`den`) d'un zoom de 1/`den` à 1/(10 × `den`) : le calcul en machine doit donner
 * exactement 10 intervalles.
 */
const zoom = (rng: Rng, den: number, from: number, to: number) => {
  let s = rng.int(from, to);
  while (Math.floor(((s + 1) / den - s / den) * den * 10) !== 10) s = rng.int(from, to);
  return s;
};

const droiteNiveau1 = (rng: Rng): QuestionDraft => {
  const u = rng.int(1, 8);
  const k = rng.int(2, 9);
  const at = u * 10 + k;
  return {
    prompt: 'Chaque petit trait avance d’un dixième. Quel nombre est au point A ?',
    figure: droite(u, u + 1, 10, [u, u + 1], [{ name: 'A', at: at / 10 }]),
    ...choice(rng, d(at, 1), [
      { label: String(u + k), why: 'Un petit trait vaut un dixième, pas 1.' },
      { label: d(u * 100 + k, 2), why: 'Un petit trait vaut un dixième, pas un centième.' },
    ]),
    hint: `Pars de ${u} et compte les petits intervalles.`,
    steps: [
      `Pars de ${u} sur la droite.`,
      `Compte les intervalles jusqu’à A : il y en a ${k}.`,
      `Avance d’un dixième à chaque intervalle : A est au nombre **${d(at, 1)}**.`,
    ],
    targetSeconds: 20,
  };
};

const droiteNiveau2 = (rng: Rng): QuestionDraft => {
  const s = zoom(rng, 10, 11, 98);
  const k = rng.int(2, 9);
  const at = s * 10 + k;
  return {
    prompt: `Zoom ! Entre ${d(s, 1)} et ${d(s + 1, 1)}, il y a 10 intervalles égaux. Quel nombre est au point A ?`,
    figure: droite(s / 10, (s + 1) / 10, 100, [s / 10, (s + 1) / 10], [{ name: 'A', at: at / 100 }]),
    ...choice(rng, d(at, 2), [
      { label: d(s * 10 + k * 10, 2), why: 'Un intervalle vaut un centième, pas un dixième.' },
      { label: d(k, 2), why: `La droite ne commence pas à 0 : pars de ${d(s, 1)}.` },
      { label: d(at - 1, 2), why: 'Compte les intervalles, pas les traits.' },
    ]),
    hint: `Chaque intervalle vaut un dixième partagé en 10. Pars de ${d(s, 1)}.`,
    steps: [
      `Calcule l’écart entre ${d(s, 1)} et ${d(s + 1, 1)} : un dixième.`,
      'Partage-le en 10 : chaque intervalle vaut un centième.',
      `Compte ${k} intervalles depuis ${d(s, 1)} : A est au nombre **${d(at, 2)}**.`,
    ],
    targetSeconds: 35,
  };
};

const droiteNiveau3 = (rng: Rng): QuestionDraft => {
  const s = zoom(rng, 10, 11, 98);
  const k = rng.int(1, 9);
  const at = s * 10 + k;
  return {
    prompt: 'Les 10 intervalles sont égaux. Écris avec une virgule le nombre du point A.',
    figure: droite(s / 10, (s + 1) / 10, 100, [s / 10, (s + 1) / 10], [{ name: 'A', at: at / 100 }]),
    answer: num(dec(at, 2)),
    traps: traps(dec(at, 2), [
      [dec(s + k, 1), 'Un intervalle vaut un centième : ce n’est pas un dixième.'],
      [dec(k, 2), `La droite ne commence pas à 0 : pars de ${d(s, 1)}.`],
    ]),
    hint: 'Trouve d’abord combien vaut un intervalle.',
    steps: [
      `Calcule un intervalle : un dixième partagé en 10, cela fait 0,01.`,
      `Compte les intervalles de ${d(s, 1)} jusqu’à A : il y en a ${k}.`,
      `Écris le nombre du point A : **${d(at, 2)}**.`,
    ],
    targetSeconds: 30,
  };
};

const droiteNiveau4 = (rng: Rng): QuestionDraft => {
  const s = zoom(rng, 100, 101, 998);
  const k = rng.int(1, 9);
  const at = s * 10 + k;
  return {
    prompt: 'Gros zoom ! Les 10 intervalles sont égaux. Écris avec une virgule le nombre du point A.',
    figure: droite(s / 100, (s + 1) / 100, 1000, [s / 100, (s + 1) / 100], [{ name: 'A', at: at / 1000 }]),
    answer: num(dec(at, 3)),
    traps: traps(dec(at, 3), [
      [dec(s * 10 + k * 10, 3), 'Un intervalle vaut un millième, pas un centième.'],
      [dec(k, 3), `La droite ne commence pas à 0 : pars de ${d(s, 2)}.`],
    ]),
    hint: 'Calcule l’écart entre les deux nombres écrits, puis partage-le en 10.',
    steps: [
      `Calcule l’écart entre ${d(s, 2)} et ${d(s + 1, 2)} : un centième.`,
      'Partage ce centième en 10 : chaque intervalle vaut 0,001.',
      `Compte les intervalles de ${d(s, 2)} jusqu’à A : il y en a ${k}.`,
      `Écris le nombre du point A : **${d(at, 3)}**.`,
    ],
    targetSeconds: 50,
  };
};

const droiteNiveau5 = (rng: Rng): QuestionDraft => {
  const s = zoom(rng, 10, 11, 98);
  const a = rng.int(1, 4);
  const b = rng.int(6, 9);
  const good = b - a;
  return {
    prompt: `La droite montre la hauteur d’eau d’un puits, en mètres. A est la mesure du matin, B celle du soir. De combien l’eau est-elle montée, en m ?`,
    figure: droite(
      s / 10,
      (s + 1) / 10,
      100,
      [s / 10, (s + 1) / 10],
      [
        { name: 'A', at: (s * 10 + a) / 100 },
        { name: 'B', at: (s * 10 + b) / 100 },
      ],
    ),
    answer: num(dec(good, 2), 'm'),
    traps: traps(dec(good, 2), [
      [good, 'Tu as compté les intervalles : chacun vaut un centième de mètre.'],
      [dec(s * 10 + b, 2), 'C’est la hauteur lue en B. Retire la hauteur de A.'],
    ]),
    hint: 'Lis la position de A et celle de B, puis cherche l’écart.',
    steps: [
      `Lis la hauteur de A : ${d(s * 10 + a, 2)} m.`,
      `Lis la hauteur de B : ${d(s * 10 + b, 2)} m.`,
      `Compte les intervalles de A à B : ${good}, donc ${good} centièmes de mètre.`,
      `Réponds : l’eau est montée de **${d(good, 2)} m**.`,
    ],
    targetSeconds: 65,
  };
};

/** Les cinq notions du chapitre, avec les identifiants d'origine. */
export function decimauxCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('fraction-decimale'),
      'Fractions décimales et virgule',
      'Passer d’une écriture sous forme d’une fraction décimale ou de la somme de fractions décimales à une écriture à virgule et réciproquement',
      [
        'Une **fraction décimale** a 10, 100 ou 1 000 en bas : {1/10} = 0,1 ; {1/100} = 0,01 ; {1/1000} = 0,001.',
        'La virgule est un code : 35,78 veut dire 35 + {7/10} + {8/100}.',
      ],
      parNiveau([fractionNiveau1, fractionNiveau2, fractionNiveau3, fractionNiveau4, fractionNiveau5]),
      { mental: true },
    ),
    N(
      id('chiffres-decimaux'),
      'Dixièmes, centièmes, millièmes',
      'Connaître et utiliser les relations entre unités simples, dixièmes, centièmes et millièmes',
      [
        'Juste après la virgule : les **dixièmes**, les **centièmes**, puis les **millièmes**.',
        '1 unité = 10 dixièmes = 100 centièmes = 1 000 millièmes. Dans 3,5, il y a 35 dixièmes.',
      ],
      parNiveau([rangNiveau1, rangNiveau2, rangNiveau3, rangNiveau4, rangNiveau5]),
      { mental: true },
    ),
    N(
      id('comparer-decimaux'),
      'Comparer des nombres décimaux',
      'Comparer, encadrer, intercaler, ordonner, par ordre croissant ou décroissant, des nombres décimaux donnés par leur écriture à virgule en utilisant les symboles =, < et >',
      [
        'Compare d’abord la **partie entière**, puis les dixièmes, les centièmes, les millièmes.',
        '2,5 > 2,15 car 5 dixièmes, c’est plus que 1 dixième. Plus de chiffres ne veut pas dire plus grand !',
      ],
      parNiveau([comparerNiveau1, comparerNiveau2, comparerNiveau3, comparerNiveau4, comparerNiveau5]),
      { mental: true },
    ),
    N(
      id('arrondi'),
      'Partie entière et arrondi à l’unité',
      'Savoir donner la partie entière et l’arrondi à l’entier d’un nombre décimal',
      [
        'La **partie entière** de 7,8 est 7 : c’est ce qui est avant la virgule.',
        'L’**arrondi** à l’unité est l’entier le plus proche : pour 7,8, c’est 8. Seul le chiffre des dixièmes décide.',
      ],
      parNiveau([entiereNiveau1, entiereNiveau2, entiereNiveau3, entiereNiveau4, entiereNiveau5]),
      { mental: true },
    ),
    N(
      id('droite-decimale'),
      'Décimaux sur une demi-droite graduée',
      'Placer un nombre décimal en écriture à virgule sur une demi-droite graduée et repérer un point d’une demi-droite graduée par un nombre en écriture à virgule',
      [
        'Sur une **demi-droite graduée**, trouve d’abord combien vaut un **intervalle**.',
        'De 2 à 3 avec 10 intervalles : chacun vaut un dixième (0,1). Un zoom donne des centièmes, puis des millièmes.',
      ],
      parNiveau([droiteNiveau1, droiteNiveau2, droiteNiveau3, droiteNiveau4, droiteNiveau5]),
    ),
  ];
}
