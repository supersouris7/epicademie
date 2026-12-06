import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import { notion3e } from './grammaire-3e-outils.ts';
import { aChoisir, completer, qcm, saisie, texte } from './grammaire-5e-outils.ts';
import { at, avecOuSansAccents, lowerFirst } from './outils.ts';
import { MOTS } from './paroles-5e.donnees.ts';
import {
  AUTRES_EFFETS,
  CADRES_REPLIQUE,
  ECRITURES_FORME,
  ECRITURES_REGISTRE,
  ERREUR_REGISTRE,
  EFFETS_DIRECT,
  EFFETS_REGISTRE,
  FAITS_MOTS,
  faitsParoles3e,
  FORMES,
  LIENS_ACCEPTES,
  NOM_FORME,
  PAROLES,
  POURQUOI_FORME,
  POURQUOI_LIGNE,
  SCENES,
  SCENES_REGISTRE,
  SENS_PAROLES_3E,
  type Forme,
  type Ligne,
  type Scene,
} from './paroles-3e.donnees.ts';

/**
 * Chapitre « Paroles rapportées et registres » (3e). Programme de français du cycle 4 (BO n° 10 de 2026), troisième :
 * « Analyser et employer des paroles rapportées » et « Observer et distinguer les registres de langue ».
 */

const numero = (s: Scene, forme: Ligne) => s.lignes.findIndex((l) => l.forme === forme) + 1;
const lignesDe = (s: Scene) => s.lignes.map((l) => l.texte);

// ───────────────────────── 1. Discours indirect libre ─────────────────────────

const PREUVES: Readonly<Record<Forme, string>> = {
  direct: 'des guillemets entourent les paroles',
  indirect: 'un verbe de parole est suivi de « que » ou de « si »',
  libre: 'ni guillemets, ni verbe de parole, ni « que » : le ton du personnage est gardé',
};

const EFFETS_LIGNE: readonly string[] = [
  'elle garde le ton du personnage tout en restant dans le récit',
  'elle rapporte les paroles mot pour mot, comme dans un dialogue',
  'elle résume les paroles en les rattachant à un verbe de parole',
];

const verbeAvant = (phrase: string) => /(\S+) (?:que|qu’|si)\b/.exec(phrase)?.[1] ?? '';

function libreDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(PAROLES);
      return qcm(
        rng,
        p.libre,
        [
          [p.direct, POURQUOI_FORME.direct],
          [p.indirect, POURQUOI_FORME.indirect],
        ],
        {
          prompt: 'Choisis la phrase qui rapporte les paroles au discours indirect libre.',
          figure: texte([p.debut], 'Le début du récit'),
          hint: 'Compare les trois phrases : lesquelles ont des guillemets ou un verbe suivi de « que » ou de « si » ?',
          etapes: [
            'Repère la phrase entre guillemets : c’est le discours direct. Écarte-la.',
            'Repère la phrase où un verbe de parole est suivi de « que » ou de « si » : c’est le discours indirect. Écarte-la.',
          ],
        },
      );
    }
    case 2: {
      const p = rng.pick(PAROLES);
      return qcm(
        rng,
        p.libre,
        [
          [p.direct, POURQUOI_FORME.direct],
          [p.indirect, POURQUOI_FORME.indirect],
          [p.narre, POURQUOI_LIGNE.narration],
        ],
        {
          prompt: 'Choisis la phrase qui rapporte les paroles ou les pensées au discours indirect libre.',
          figure: texte([p.debut], 'Le début du récit'),
          hint: 'Une des phrases ne rapporte aucune parole : écarte-la d’abord, puis regarde les marques des autres.',
          etapes: [
            'Écarte la phrase qui raconte seulement un geste ou le décor.',
            'Écarte la phrase entre guillemets et celle où un verbe de parole est suivi de « que » ou de « si ».',
          ],
        },
      );
    }
    case 3: {
      const p = rng.pick(PAROLES);
      const autre = p.lien === 'que' ? 'si' : 'que';
      return saisie(
        [...LIENS_ACCEPTES[p.lien]],
        [
          [verbeAvant(p.indirect), 'C’est le verbe introducteur. La question porte sur le petit mot qui le suit.'],
          [
            autre,
            `La phrase ${p.lien === 'si' ? 'pose une question' : 'rapporte une affirmation'} : le mot de liaison est « ${p.lien} ».`,
          ],
        ],
        {
          prompt:
            'Compare les deux phrases. Écris le petit mot de liaison qui suit le verbe au discours indirect et qui disparaît au discours indirect libre.',
          figure: texte([p.indirect, p.libre], 'Les deux phrases'),
          hint: 'Lis la phrase 1 : un petit mot relie le verbe aux paroles. Cherche-le, puis vérifie qu’il manque dans la phrase 2.',
          etapes: [
            'Repère le verbe de parole de la phrase 1.',
            'Regarde le mot qui le suit : il rattache les paroles au verbe.',
            'Vérifie qu’il n’est plus dans la phrase 2.',
          ],
        },
      );
    }
    case 4: {
      const p = rng.pick(PAROLES);
      const f = rng.pick(FORMES);
      return saisie(
        [...ECRITURES_FORME[f]],
        FORMES.filter((x) => x !== f).map((x) => [at(ECRITURES_FORME[x], 0), POURQUOI_FORME[f]] as const),
        {
          prompt: 'Écris la forme de paroles rapportées de la dernière ligne.',
          figure: texte([p.debut, p[f]], 'Le passage'),
          hint: 'Cherche d’abord des guillemets, puis un verbe suivi de « que » ou de « si ».',
          etapes: [
            'Regarde la dernière ligne : y a-t-il des guillemets ?',
            'Cherche un verbe de parole suivi de « que » ou de « si ».',
            'Pense au ton du personnage si tu ne trouves ni l’un ni l’autre.',
          ],
        },
      );
    }
    default: {
      const s = rng.pick(SCENES);
      const k = numero(s, 'libre');
      const preuves = FORMES.map((f) => PREUVES[f]);
      return completer(
        [
          aChoisir('Ligne au discours indirect libre :', ['1', '2', '3', '4', '5'], String(k)),
          aChoisir('Ce qui le montre :', preuves, PREUVES.libre),
          aChoisir('Effet de cette ligne :', EFFETS_LIGNE, at(EFFETS_LIGNE, 0)),
        ],
        {
          prompt: 'Lis le passage. Pour chaque trou, choisis la bonne réponse.',
          figure: texte(lignesDe(s), 'Le passage'),
          hint: 'Écarte les lignes de récit, puis celles qui ont des guillemets ou un verbe suivi de « que » ou de « si ».',
          etapes: [
            'Lis chaque ligne : repère celles qui ont des guillemets ou un verbe de parole suivi de « que » ou de « si ».',
            'Cherche la ligne de paroles qui reste : elle n’a aucune de ces marques.',
            'Demande-toi quel ton elle garde, puis choisis l’effet.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 2. Alternance des paroles rapportées ─────────────────────────

const AUCUNE = 'aucune parole rapportée';

function alternanceDraft(rng: Rng, level: Level): QuestionDraft {
  const s = rng.pick(SCENES);
  const figure = texte(lignesDe(s), 'Le passage');
  const parole = s.lignes.filter((l) => l.forme !== 'narration');
  switch (level) {
    case 1: {
      const premiere = at(parole, 0).forme as Forme;
      return qcm(
        rng,
        NOM_FORME[premiere],
        FORMES.filter((f) => f !== premiere).map(
          (f) =>
            [
              NOM_FORME[f],
              `Ce n’est pas la première : le ${NOM_FORME[f]} se trouve à la ligne ${numero(s, f)}, après un autre passage de paroles.`,
            ] as const,
        ),
        {
          prompt: 'Lis le passage. Choisis la première forme de paroles rapportées qu’on y trouve.',
          figure,
          hint: 'Lis les lignes dans l’ordre et arrête-toi à la première qui rapporte des paroles.',
          etapes: [
            'Lis la ligne 1, puis la suivante, dans l’ordre.',
            'Écarte les lignes de récit : elles ne rapportent aucune parole.',
          ],
        },
      );
    }
    case 2: {
      const k = rng.int(1, 5);
      const ligne = at(s.lignes, k - 1);
      const noms = [...FORMES.map((f) => NOM_FORME[f]), AUCUNE];
      const bonne = ligne.forme === 'narration' ? AUCUNE : NOM_FORME[ligne.forme];
      return qcm(
        rng,
        bonne,
        noms
          .filter((x) => x !== bonne)
          .map((x) => [x, `Pas « ${x} » : ${lowerFirst(POURQUOI_LIGNE[ligne.forme])}`] as const),
        {
          prompt: `Lis le passage. Choisis la forme de paroles rapportées de la ligne ${k}.`,
          figure,
          hint: `Regarde seulement la ligne ${k} : guillemets, verbe suivi de « que » ou de « si », ou ni l’un ni l’autre.`,
          etapes: [
            `Repère la ligne ${k}.`,
            'Cherche des guillemets, puis un verbe de parole suivi de « que » ou de « si ».',
          ],
        },
      );
    }
    case 3: {
      const f = rng.pick(FORMES);
      const k = numero(s, f);
      return saisie(
        [String(k)],
        s.lignes
          .map((l, j) => [String(j + 1), POURQUOI_LIGNE[l.forme]] as const)
          .filter(([num]) => num !== String(k))
          .filter((_, j) => j < 3),
        {
          prompt: `Lis le passage. Écris le numéro de la ligne au ${NOM_FORME[f]}.`,
          figure,
          hint: 'Lis les lignes une à une : note ce que chacune rapporte, puis garde celle qui convient.',
          etapes: [
            'Lis chaque ligne en cherchant des guillemets ou un verbe de parole suivi de « que » ou de « si ».',
            `Associe chaque ligne à sa forme, puis cherche le ${NOM_FORME[f]}.`,
          ],
        },
      );
    }
    case 4: {
      const k = numero(s, 'libre');
      return saisie(
        [String(k)],
        s.lignes
          .map((l, j) => [String(j + 1), POURQUOI_LIGNE[l.forme]] as const)
          .filter(([num]) => num !== String(k))
          .filter((_, j) => j < 3),
        {
          prompt:
            'Lis le passage. Une seule ligne donne au récit de la rapidité et de la légèreté, en gardant le ton du personnage. Écris son numéro.',
          figure,
          hint: 'Cherche la ligne de paroles qui n’a ni guillemets ni verbe de parole.',
          etapes: [
            'Écarte les lignes de récit.',
            'Écarte la ligne entre guillemets, puis celle où un verbe de parole est suivi de « que » ou de « si ».',
          ],
        },
      );
    }
    default: {
      // Le texte seul décide des trous : un même passage pose toujours la même question.
      const numerotees = s.lignes.map((l, j) => ({ ...l, k: j + 1 })).filter((l) => l.forme !== 'narration');
      const a = at(numerotees, 0);
      const b = at(numerotees, numerotees.length - 1);
      const noms = FORMES.map((f) => NOM_FORME[f]);
      const effets = Object.values(EFFETS_DIRECT);
      return completer(
        [
          aChoisir(`Forme de la ligne ${a.k} :`, noms, NOM_FORME[a.forme as Forme]),
          aChoisir(`Forme de la ligne ${b.k} :`, noms, NOM_FORME[b.forme as Forme]),
          aChoisir('Flaubert conseille de réserver le discours direct pour :', effets, EFFETS_DIRECT.bonne),
        ],
        {
          prompt: 'Lis le passage. Pour chaque trou, choisis la bonne réponse.',
          figure,
          hint: 'Pour les formes, cherche des guillemets, puis un verbe suivi de « que » ou de « si ». Pour le conseil de Flaubert, pense aux scènes principales du récit.',
          etapes: [
            'Regarde les deux lignes demandées : guillemets, verbe de parole suivi de « que » ou de « si », ou ni l’un ni l’autre.',
            'Pour le dernier trou, souviens-toi : Flaubert réserve le discours direct aux scènes principales.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 3. Registres et effets chez les écrivains ─────────────────────────

function registreDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const m = rng.pick(MOTS);
      const registre = rng.pick(['courant', m.registre] as const);
      const phrase = registre === 'courant' ? m.neutre : m.phrase;
      return qcm(
        rng,
        registre,
        (['familier', 'courant', 'soutenu'] as const)
          .filter((r) => r !== registre)
          .map((r) => [r, ERREUR_REGISTRE[registre][r]] as const),
        {
          prompt: 'Choisis le registre de langue de cette phrase.',
          figure: texte([phrase], 'La phrase'),
          hint: 'Cherche un mot qui sonne comme à l’oral, ou un mot très recherché : y en a-t-il un ?',
          etapes: [
            'Lis la phrase en cherchant un mot qui sonne comme à l’oral, ou au contraire très recherché.',
            'Choisis le registre courant si tous les mots sont de tous les jours.',
          ],
        },
      );
    }
    case 2: {
      const cible = rng.pick(['familier', 'soutenu'] as const);
      const m = rng.pick(MOTS.filter((x) => x.registre === cible));
      const autre = rng.pick(MOTS.filter((x) => x.registre !== cible));
      const neutre = rng.pick(MOTS.filter((x) => x.neutre !== m.neutre && x.neutre !== autre.neutre));
      return qcm(
        rng,
        m.phrase,
        [
          [m.neutre, 'Cette phrase est au registre courant : aucun mot n’est familier ni soutenu.'],
          [autre.phrase, `Cette phrase emploie un mot ${autre.registre}, pas un mot ${cible}.`],
          [neutre.neutre, 'Cette phrase est au registre courant : aucun mot n’est familier ni soutenu.'],
        ],
        {
          prompt: `Choisis la phrase qui emploie un mot du registre ${cible}.`,
          hint: 'Écarte d’abord les phrases où tous les mots sont de tous les jours.',
          etapes: [
            'Lis chaque phrase en cherchant le mot qui change de ton.',
            `Garde la phrase dont le mot est ${cible}, pas celle dont le mot est de l’autre registre.`,
          ],
        },
      );
    }
    case 3: {
      const m = rng.pick(MOTS);
      const autres = m.phrase
        .replace(/[.!?]$/, '')
        .split(' ')
        .filter((w) => w.length > 3 && w.toLowerCase() !== m.mot.toLowerCase())
        .slice(0, 2);
      return saisie(
        [...new Set([m.mot, ...avecOuSansAccents(m.mot), ...(m.mot === 'godasses' ? ['godasse'] : [])])],
        [
          ...autres.map((w) => [w, 'Ce mot est du registre courant : cherche le mot qui change de ton.'] as const),
          [m.courant, 'Ce mot n’est pas dans la phrase : c’est son équivalent courant.'] as const,
        ],
        {
          prompt: `Écris le mot du registre ${m.registre} de cette phrase.`,
          figure: texte([m.phrase], 'La phrase'),
          hint: 'Compare avec la phrase que tu dirais tous les jours : quel mot changerait ?',
          etapes: ['Lis la phrase mot après mot.', 'Repère le mot qu’on remplacerait par un mot de tous les jours.'],
        },
      );
    }
    case 4: {
      const m = rng.pick(MOTS);
      const registre = rng.pick(['courant', m.registre] as const);
      const replique = registre === 'courant' ? m.neutre : m.phrase;
      const cadre = rng.pick(CADRES_REPLIQUE);
      const justes = ECRITURES_REGISTRE[registre];
      const faux = (['familier', 'courant', 'soutenu'] as const).filter((r) => r !== registre);
      return saisie(
        justes.flatMap((j) => avecOuSansAccents(j)),
        faux.map((r) => [at(ECRITURES_REGISTRE[r], 0), ERREUR_REGISTRE[registre][r]] as const),
        {
          prompt: 'Écris le registre de langue des paroles du personnage, pas celui du récit.',
          figure: texte([cadre, `« ${replique} »`], 'Le passage'),
          hint: 'Le récit est écrit en langue courante : compare-le avec les paroles du personnage.',
          etapes: [
            'Lis d’abord la ligne de récit : elle est en langue courante.',
            'Lis les paroles du personnage et cherche un mot qui change de ton.',
            'Choisis le registre courant si rien ne change de ton dans les paroles.',
          ],
        },
      );
    }
    default: {
      const s = rng.pick(SCENES_REGISTRE);
      const registre = s.registre;
      const bonne = EFFETS_REGISTRE[registre];
      return qcm(
        rng,
        bonne,
        AUTRES_EFFETS[registre].map(([label, why]) => [label, why] as const),
        {
          prompt: 'Lis le passage. Choisis l’effet que produit le registre de langue de cette réplique.',
          figure: texte(s.lignes, 'Le passage'),
          hint: 'Cherche d’abord le mot qui n’est pas courant, puis demande-toi quel personnage on imagine.',
          etapes: [
            'Repère dans la réplique un mot familier ou soutenu.',
            'Demande-toi : à l’oral de tous les jours, ou dans une langue élevée ?',
            'Choisis l’effet sur le lecteur qui correspond à ce registre.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── Notions ─────────────────────────

export const F3_PAROLES: readonly Skill[] = [
  notion3e({
    id: 'f3-discours-indirect-libre',
    title: 'Le discours indirect libre',
    memo: [
      'Le **discours indirect libre** rapporte des paroles ou des pensées sans guillemets, sans verbe de parole et sans « que ».',
      'Il garde les formes du discours indirect (troisième personne, temps du récit) et le ton du personnage.',
      'Exemple : Quelle fatigue, elle dormirait vite !',
    ],
    faits: faitsParoles3e('p3-dil-programme', 'p3-dil', 'f4-direct', 'f4-indirect'),
    sens: SENS_PAROLES_3E.libre,
    generate: libreDraft,
  }),
  notion3e({
    id: 'f3-alternance-paroles',
    title: 'L’alternance des paroles rapportées',
    memo: [
      'Dans un récit, l’écrivain fait souvent l’**alternance** du discours direct, du discours indirect et du discours indirect libre.',
      'Chaque forme a son effet : Flaubert conseillait de réserver le direct aux scènes principales, et l’indirect libre apporte rapidité et légèreté.',
      'Pour les reconnaître, cherche guillemets, verbe de parole et « que ».',
    ],
    faits: faitsParoles3e('p3-alternance-programme', 'f4-flaubert', 'p3-dil-rapidite', 'f4-direct', 'f4-indirect'),
    sens: SENS_PAROLES_3E.alternance,
    generate: alternanceDraft,
  }),
  notion3e({
    id: 'f3-registres-ecrivains',
    title: 'Registres et effets chez les écrivains',
    memo: [
      'Un écrivain peut employer tous les **registres de langue** : familier, courant ou soutenu.',
      'Le familier colle à l’oral de tous les jours ; le soutenu appartient à la langue élevée, surtout à l’écrit et à la poésie.',
      'L’écrivain choisit le registre d’une réplique pour l’effet qu’il veut produire sur le lecteur.',
    ],
    faits: [...faitsParoles3e('p3-registres-programme', 'f4-registre-definition', 'f4-trois-registres'), ...FAITS_MOTS],
    sens: SENS_PAROLES_3E.registres,
    generate: registreDraft,
  }),
];
