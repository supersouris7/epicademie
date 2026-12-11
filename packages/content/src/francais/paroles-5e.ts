import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Sens, Skill } from '../types.ts';
import { at, document, lowerFirst, pickN } from './outils.ts';
import { capitale, ecrit, ecritures, gras, liste, melangeDroite, qcm, type Piege } from './outils-5e.ts';
import {
  DIALOGUES,
  DOUBLES,
  ECRITES,
  EXTRAITS,
  FAIT_TRAIT,
  MESSAGES_ORAUX,
  MOTS,
  NOM_TRAIT,
  PAIRES_ORALES,
  PIEGEES,
  RECITS_SANS_PAROLES,
  REECRITURES,
  REGISTRES,
  REPLIQUES,
  SENS_PAROLES,
  faitParoles,
  sourcesParoles,
  type Dialogue,
  type Mot,
  type Paire,
  type Registre,
  type Trait,
} from './paroles-5e.donnees.ts';

/**
 * Chapitre « Paroles rapportées et registres » (5e). Programme de français du cycle 4 (arrêté du 18 février 2026),
 * cinquième : paroles rapportées, registres de langue, grammaire de l’oral et de l’écrit.
 */
const programme = (id: string) =>
  `Programme de français du cycle 4 (arrêté du 18 février 2026), 5e — « ${faitParoles(id).citation} »`;

/** Éléments distincts selon une clé, dans l’ordre donné. */
const distincts = <T>(items: readonly T[], key: (x: T) => string): T[] => [
  ...new Map(items.map((x) => [key(x), x])).values(),
];

// ───────────────────────── 1. Discours direct ou indirect ─────────────────────────

const FACONS = ['Discours direct', 'Discours indirect', 'Aucune parole rapportée'] as const;
type Facon = (typeof FACONS)[number];
const FACON_FAUSSE: Record<Facon, string> = {
  'Discours direct': 'Au discours direct, les paroles sont citées telles quelles, souvent entre guillemets.',
  'Discours indirect': 'Au discours indirect, les paroles sont intégrées à la phrase, sans guillemets.',
  'Aucune parole rapportée': 'Cherche si quelqu’un rapporte des paroles : un verbe de parole le montre souvent.',
};
const OBSERVE_FACON: Record<Facon, string> = {
  'Discours direct': 'Observe : des paroles sont citées entre guillemets, dans leur forme de départ.',
  'Discours indirect': 'Observe : les paroles dépendent d’un verbe, sans guillemets.',
  'Aucune parole rapportée': 'Observe : la phrase raconte une action, personne ne parle.',
};

export const ECRITURES_DISCOURS = {
  direct: ecritures('direct', 'discours direct', 'au discours direct', 'le discours direct', 'style direct'),
  indirect: ecritures(
    'indirect',
    'discours indirect',
    'au discours indirect',
    'le discours indirect',
    'style indirect',
  ),
} as const;

const INDICE_DISCOURS = 'Regarde si les mots prononcés sont cités ou intégrés à la phrase.';
const AIDE_VERBE = 'Cherche le verbe qui montre que quelqu’un parle.';

/** Les écritures du verbe, avec le sujet inversé s’il le suit dans la phrase (« précise-t-elle »). */
function ecrituresVerbe(phrase: string, verbes: readonly string[]): string[] {
  const inverses = verbes.flatMap((v) => new RegExp(`${v}(?:-t)?-(?:il|elle)`, 'u').exec(phrase) ?? []);
  const toutes = [...verbes, ...inverses];
  return ecritures(...toutes, ...toutes.map((v) => v.replace(/’/g, "'")));
}

const extraireTrous = (type: 'direct' | 'indirect', phrase: string, verbes: readonly string[]) => [
  ecrit(ECRITURES_DISCOURS[type]),
  ecrit(ecrituresVerbe(phrase, verbes)),
];

function discoursDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const facon = rng.pick(FACONS);
      const x = rng.pick(REPLIQUES);
      const phrase =
        facon === 'Discours direct'
          ? x.direct
          : facon === 'Discours indirect'
            ? x.indirect
            : rng.pick(RECITS_SANS_PAROLES);
      return {
        ...qcm(
          rng,
          'Lis la phrase, puis choisis comment elle rapporte des paroles.',
          [facon, ...FACONS.filter((f) => f !== facon).map((f) => [f, FACON_FAUSSE[f]] as const)],
          INDICE_DISCOURS,
          ['Cherche d’abord si quelqu’un parle dans la phrase.', OBSERVE_FACON[facon]],
        ),
        figure: document('La phrase', [phrase]),
      };
    }
    case 2: {
      const direct = rng.next() < 0.5;
      const trois = pickN(rng, REPLIQUES, 3);
      const x = at(trois, 0);
      const autre = trois.slice(1);
      const recit = rng.pick(RECITS_SANS_PAROLES);
      const nom = direct ? 'direct' : 'indirect';
      const faux = direct
        ? 'Ici, les paroles sont intégrées à la phrase : c’est indirect.'
        : 'Ici, les paroles sont citées : c’est direct.';
      return qcm(
        rng,
        `Choisis la phrase au discours ${nom}.`,
        [
          direct ? x.direct : x.indirect,
          ...autre.map((y) => [direct ? y.indirect : y.direct, faux] as const),
          [recit, 'Dans cette phrase, personne ne parle : aucune parole n’est rapportée.'],
        ],
        INDICE_DISCOURS,
        [
          'Écarte la phrase où personne ne parle.',
          direct
            ? 'Cherche les guillemets autour des paroles citées.'
            : 'Cherche les paroles reliées au verbe, sans guillemets.',
        ],
      );
    }
    case 3: {
      const type = rng.pick(['direct', 'indirect'] as const);
      const x = rng.pick(REPLIQUES);
      return {
        prompt: 'Lis la phrase. Écris le type de discours, puis le verbe qui introduit les paroles.',
        figure: document('La phrase', [type === 'direct' ? x.direct : x.indirect]),
        answer: {
          kind: 'cloze',
          parts: ['Discours ', ' ; verbe : ', '.'],
          blanks: extraireTrous(type, x.direct, [x.verbe]),
        },
        traps: [],
        hint: `${INDICE_DISCOURS} ${AIDE_VERBE}`,
        steps: [
          'Regarde la ponctuation : y a-t-il des guillemets ?',
          AIDE_VERBE,
          `Retiens les deux réponses : ${gras([type, x.verbe])}.`,
        ],
      };
    }
    case 4: {
      const x = rng.pick(PIEGEES);
      return {
        prompt: 'Lis la phrase piège. Écris le type de discours, puis le verbe qui introduit les paroles.',
        figure: document('La phrase', [x.phrase]),
        answer: {
          kind: 'cloze',
          parts: ['Discours ', ' ; verbe : ', '.'],
          blanks: extraireTrous(x.type, x.phrase, x.verbes),
        },
        traps: [],
        hint: 'Le verbe de parole peut suivre les paroles. Une question peut aussi être intégrée.',
        steps: [
          'Regarde d’abord s’il y a des guillemets.',
          'Cherche le verbe de parole, même après les paroles citées.',
          `Retiens les deux réponses : ${gras([x.type, at(x.verbes, 0)])}.`,
        ],
      };
    }
    default: {
      const e = rng.pick(EXTRAITS);
      const passages = rng.shuffle(e.passages);
      const lettres = ['A', 'B', 'C'];
      return {
        prompt: 'Lis le texte. Pour chaque passage, écris le type de discours, puis le verbe de parole.',
        figure: document(
          e.titre,
          passages.map(([t], i) => `(${at(lettres, i)}) ${t}`),
        ),
        answer: {
          kind: 'cloze',
          parts: [
            '(A) discours ',
            ' ; verbe : ',
            '. (B) discours ',
            ' ; verbe : ',
            '. (C) discours ',
            ' ; verbe : ',
            '.',
          ],
          blanks: passages.flatMap(([texte, type, verbe]) => extraireTrous(type, texte, [verbe])),
        },
        traps: [],
        hint: 'Traite un passage à la fois : les guillemets d’abord, le verbe ensuite.',
        steps: [
          'Lis chaque passage seul et cherche les guillemets.',
          'Cherche dans chaque passage le verbe de parole.',
          `Retiens les types : ${gras(passages.map(([, t]) => t))}.`,
          `Retiens les verbes : ${gras(passages.map(([, , v]) => v))}.`,
        ],
      };
    }
  }
}

// ───────────────────────── 2. Ponctuation du dialogue ─────────────────────────

type Signe = ':' | '«' | '»' | '—' | ',';
const NOM_SIGNE: Record<Signe, string> = {
  ':': 'Les deux-points :',
  '«': 'Le guillemet ouvrant «',
  '»': 'Le guillemet fermant »',
  '—': 'Le tiret —',
  ',': 'La virgule ,',
};
const ROLE_SIGNE: Record<Signe, string> = {
  ':': 'Les deux-points annoncent les paroles citées.',
  '«': 'Le guillemet ouvrant marque le début des paroles.',
  '»': 'Le guillemet fermant marque la fin des paroles.',
  '—': 'Le tiret signale qu’une autre personne prend la parole.',
  ',': 'La virgule sert à isoler une incise : ce n’est pas le cas à cet endroit.',
};
const SIGNES: readonly Signe[] = [':', '«', '»', '—', ','];
const trouSigne = (s: Signe) => liste(SIGNES, s);

type Place = 'avant' | 'ouvrant' | 'fermant' | 'tiret';
const PLACES: readonly Place[] = ['avant', 'ouvrant', 'fermant', 'tiret'];
const REPONSE_PLACE: Record<Place, readonly [Signe, Signe, Signe]> = {
  avant: [':', '—', ','],
  ouvrant: ['«', '»', '—'],
  fermant: ['»', '«', ':'],
  tiret: ['—', ':', ','],
};
const phraseTrouee = (x: Dialogue, place: Place): string => {
  const tete = `${x.locuteur} ${x.verbe}`;
  switch (place) {
    case 'avant':
      return `${tete} ▢ « ${x.question} »`;
    case 'ouvrant':
      return `${tete} : ▢ ${x.question} »`;
    case 'fermant':
      return `${tete} : « ${x.question} ▢`;
    case 'tiret':
      return `${tete} : « ${x.question} ▢ ${x.debut}. »`;
  }
};
const CHERCHE_PLACE: Record<Place, string> = {
  avant: 'Regarde : après la case viennent des paroles que la phrase annonce.',
  ouvrant: 'Regarde : les paroles commencent juste après la case.',
  fermant: 'Regarde : les paroles se terminent juste avant la case.',
  tiret: 'Regarde : une autre personne répond après la case.',
};

const DIA_INDICE = 'Demande-toi à quoi sert le signe manquant à cet endroit.';

const repliqueSimple = (x: Dialogue) => `${x.locuteur} ${x.verbe} : « ${x.question} »`;

function dialogueDraft(rng: Rng, level: Level): QuestionDraft {
  const x = rng.pick(DIALOGUES);
  switch (level) {
    case 1: {
      const place = rng.pick(PLACES);
      const [bon, ...autres] = REPONSE_PLACE[place];
      return {
        ...qcm(
          rng,
          'Choisis le signe qui manque à la place de la case ▢.',
          [NOM_SIGNE[bon], ...autres.map((s) => [NOM_SIGNE[s], ROLE_SIGNE[s]] as const)],
          DIA_INDICE,
          [CHERCHE_PLACE[place], 'Rappelle-toi le rôle de chaque signe du dialogue.'],
        ),
        figure: document('Le dialogue', [phraseTrouee(x, place)]),
      };
    }
    case 2: {
      const t = `${x.locuteur} ${x.verbe}`;
      const q = x.question;
      const erreurs: readonly Piege[] = [
        [`${t}, « ${q} »`, 'Avant les paroles citées, on place les deux-points, pas une virgule.'],
        [`${t} : » ${q} «`, 'Les guillemets sont à l’envers : on ouvre avec «, on ferme avec ».'],
        [`« ${t} : ${q} »`, 'Les guillemets entourent les paroles seulement, pas la phrase qui annonce.'],
        [`${t} : « ${q}`, 'Il manque le guillemet fermant à la fin des paroles.'],
      ];
      return qcm(
        rng,
        'Choisis la phrase dont la ponctuation du dialogue est correcte.',
        [repliqueSimple(x), ...pickN(rng, erreurs, 3)],
        'Vérifie le signe avant les paroles, puis les guillemets.',
        [
          'Cherche les deux-points juste avant les paroles.',
          'Vérifie que les guillemets s’ouvrent puis se ferment autour des paroles.',
        ],
      );
    }
    case 3: {
      const [tete, paroles] = rng.pick([
        [`${x.locuteur} ${x.verbe}`, x.question] as const,
        ...REPLIQUES.map((r) => [`${r.sujet} ${r.verbe}`, r.paroles] as const),
      ]);
      return {
        prompt: 'Choisis les trois signes qui manquent pour citer les paroles.',
        answer: {
          kind: 'cloze',
          parts: [`${tete} `, ' ', ` ${paroles} `, ''],
          blanks: [trouSigne(':'), trouSigne('«'), trouSigne('»')],
        },
        traps: [],
        hint: 'Annonce les paroles, ouvre la citation, puis ferme-la.',
        steps: [
          'Place d’abord le signe qui annonce les paroles.',
          'Place un guillemet au début des paroles, puis un autre à la fin.',
          'Retiens les trois signes : **:** ; **«** ; **»**.',
        ],
      };
    }
    case 4: {
      return {
        prompt: 'Choisis les signes de ce dialogue à deux voix avec une incise.',
        answer: {
          kind: 'cloze',
          parts: [`${repliqueSimple(x).slice(0, -2)} `, ` ${x.debut} `, ` répond ${x.autre} `, ` ${x.fin} `, ''],
          blanks: [trouSigne('—'), trouSigne(','), trouSigne(','), trouSigne('»')],
        },
        traps: [],
        hint: 'Repère le changement de personne, puis la petite proposition qui dit qui parle.',
        steps: [
          'Cherche où la deuxième personne commence à parler.',
          'Sépare l’incise avec un signe avant et un signe après.',
          'Retiens les signes : **—** ; **,** ; **,** ; **»**.',
        ],
      };
    }
    default: {
      const question = x.question;
      // La dernière incise reste au milieu des paroles : le guillemet ferme après les derniers mots dits.
      const premier = x.locuteur.replace(/^Un /, 'Le ');
      return {
        prompt: 'Complète ce dialogue au discours direct : choisis chaque signe qui manque.',
        figure: document('Qui parle ?', [
          `1. ${x.locuteur} pose une question.`,
          `2. ${capitale(x.autre)} répond.`,
          `3. ${premier} remercie.`,
        ]),
        answer: {
          kind: 'cloze',
          parts: [
            `${x.locuteur} ${x.verbe} `,
            ' ',
            ` ${question} `,
            ` ${x.debut} `,
            ` répond ${x.autre} `,
            ` ${x.fin} `,
            ' Merci ',
            ` ajoute ${lowerFirst(premier)} `,
            ' c’est noté. ',
            '',
          ],
          blanks: [
            trouSigne(':'),
            trouSigne('«'),
            trouSigne('—'),
            trouSigne(','),
            trouSigne(','),
            trouSigne('—'),
            trouSigne(','),
            trouSigne(','),
            trouSigne('»'),
          ],
        },
        traps: [],
        hint: 'Annonce, ouvre, puis marque chaque changement de personne et chaque incise.',
        steps: [
          'Place au début un signe qui annonce, puis un qui ouvre la citation.',
          'Place un tiret à chaque changement de personne.',
          'Sépare chaque incise, puis ferme la citation à la fin.',
          'Retiens les signes : **:** ; **«** ; **—** ; **,** ; **,** ; **—** ; **,** ; **,** ; **»**.',
        ],
      };
    }
  }
}

// ───────────────────────── 3. Registres de langue ─────────────────────────

const NOM_REGISTRE: Record<Registre, string> = { familier: 'Familier', courant: 'Courant', soutenu: 'Soutenu' };
const REGISTRE_FAUX: Record<Registre, string> = {
  familier: 'Le registre familier s’emploie entre proches, dans un langage relâché.',
  courant: 'Le registre courant est le langage neutre de tous les jours, correct et simple.',
  soutenu: 'Le registre soutenu est élevé et recherché : on le lit surtout dans les textes littéraires.',
};
const INDICE_REGISTRE = 'Demande-toi à qui l’on parlerait avec ce mot : à un ami, à tous, dans un livre ?';

export const ECRITURES_REGISTRE: Record<Registre, readonly string[]> = {
  familier: ecritures('familier', 'registre familier', 'le registre familier', 'familière', 'langage familier'),
  courant: ecritures('courant', 'registre courant', 'le registre courant', 'courante', 'langage courant'),
  soutenu: ecritures('soutenu', 'registre soutenu', 'le registre soutenu', 'soutenue', 'langage soutenu'),
};

interface Usage {
  readonly mot: string;
  readonly registre: Registre;
  readonly phrase: string;
}
const marque = (m: Mot): Usage => ({ mot: m.mot, registre: m.registre, phrase: m.phrase });
const neutre = (m: Mot): Usage => ({ mot: m.courant, registre: 'courant', phrase: m.neutre });
const usages = (r: Registre): Usage[] =>
  r === 'courant' ? distincts(MOTS.map(neutre), (u) => u.phrase) : MOTS.filter((m) => m.registre === r).map(marque);

function registresDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const r = rng.pick(REGISTRES);
      const u = rng.pick(usages(r));
      return {
        ...qcm(
          rng,
          `Choisis le registre du mot « ${u.mot} » dans la phrase.`,
          [
            NOM_REGISTRE[r],
            ...REGISTRES.filter((o) => o !== r).map((o) => [NOM_REGISTRE[o], REGISTRE_FAUX[o]] as const),
          ],
          INDICE_REGISTRE,
          [
            `Lis la phrase et observe le mot « ${u.mot} ».`,
            `Demande-toi s’il est relâché, neutre ou recherché. ${REGISTRE_FAUX[r]}`,
          ],
        ),
        figure: document('La phrase', [u.phrase]),
      };
    }
    case 2: {
      const r = rng.pick(['familier', 'soutenu'] as const);
      const bon = rng.pick(usages(r));
      const autreRegistre: Registre = r === 'familier' ? 'soutenu' : 'familier';
      const courants = pickN(rng, usages('courant'), 2);
      const autre = rng.pick(usages(autreRegistre));
      return qcm(
        rng,
        `Choisis la phrase qui contient un mot du registre ${r}.`,
        [
          bon.phrase,
          ...courants.map((u) => [u.phrase, `Les mots de cette phrase sont courants, aucun n’est ${r}.`] as const),
          [autre.phrase, `« ${autre.mot} » est un mot du registre ${autreRegistre}.`],
        ],
        INDICE_REGISTRE,
        [
          'Écarte les phrases où tous les mots sont neutres.',
          r === 'familier'
            ? 'Cherche un mot qu’on dirait entre amis.'
            : 'Cherche un mot recherché, qu’on lirait dans un récit ou un poème.',
        ],
      );
    }
    case 3: {
      const premier = rng.pick(usages(rng.pick(['familier', 'soutenu'] as const)));
      const second = rng.pick(usages(rng.pick(REGISTRES.filter((r) => r !== premier.registre))));
      const [a, b] = rng.shuffle([premier, second]) as [Usage, Usage];
      return {
        prompt: 'Écris le registre du mot indiqué dans chaque phrase.',
        figure: document('Deux phrases', [`${a.phrase} (mot : ${a.mot})`, `${b.phrase} (mot : ${b.mot})`]),
        answer: {
          kind: 'cloze',
          parts: ['Phrase 1, registre : ', '. Phrase 2, registre : ', '.'],
          blanks: [ecrit(ECRITURES_REGISTRE[a.registre]), ecrit(ECRITURES_REGISTRE[b.registre])],
        },
        traps: [],
        hint: 'Compare chaque mot avec le mot que tu dirais le plus simplement.',
        steps: [
          'Lis chaque phrase seule et repère le mot indiqué.',
          'Demande-toi s’il est relâché, neutre ou recherché.',
          `Retiens les registres : ${gras([a.registre, b.registre])}.`,
        ],
      };
    }
    case 4: {
      // Un seul mot par équivalent courant : la solution est unique.
      const cinq = distincts(rng.shuffle(MOTS), (m) => m.courant).slice(0, 5);
      const droite = melangeDroite(
        rng,
        cinq.map((m) => m.courant),
      );
      return {
        prompt: `Associe à son équivalent courant chaque mot : ${cinq.map((m) => m.mot).join(', ')}.`,
        answer: {
          kind: 'match',
          left: cinq.map((m) => m.mot),
          right: droite,
          pairs: cinq.map((m) => droite.indexOf(m.courant)),
        },
        traps: [],
        hint: 'Commence par les mots que tu connais, puis procède par élimination.',
        steps: [
          'Lis chaque mot et imagine une phrase qui l’emploie.',
          'Associe d’abord les mots sûrs.',
          `Retiens les couples : ${cinq.map((m) => `**${m.mot}** et **${m.courant}**`).join(' ; ')}.`,
        ],
      };
    }
    default: {
      const fam = rng.pick(MOTS.filter((m) => m.registre === 'familier'));
      const sout = rng.pick(MOTS.filter((m) => m.registre === 'soutenu' && m.courant !== fam.courant));
      const [a, b] = rng.shuffle([fam, sout]) as [Mot, Mot];
      const options = (m: Mot) => {
        const faux = pickN(
          rng,
          distincts(
            MOTS.filter((o) => o.courant !== m.courant && o.courant !== a.courant && o.courant !== b.courant),
            (o) => o.courant,
          ),
          2,
        );
        return rng.shuffle([m.courant, ...faux.map((o) => o.courant)]);
      };
      return {
        prompt: 'Tu rédiges un message au registre courant. Écris chaque registre, puis choisis le mot courant.',
        figure: document('Le brouillon', [`(A) ${a.phrase} (mot : ${a.mot})`, `(B) ${b.phrase} (mot : ${b.mot})`]),
        answer: {
          kind: 'cloze',
          parts: ['(A) registre : ', ' ; mot courant : ', '. (B) registre : ', ' ; mot courant : ', '.'],
          blanks: [
            ecrit(ECRITURES_REGISTRE[a.registre]),
            liste(options(a), a.courant),
            ecrit(ECRITURES_REGISTRE[b.registre]),
            liste(options(b), b.courant),
          ],
        },
        traps: [],
        hint: 'Juge chaque mot, puis cherche son équivalent de tous les jours.',
        steps: [
          'Repère le mot indiqué dans chaque phrase.',
          'Demande-toi s’il est relâché ou recherché.',
          `Retiens les registres : ${gras([a.registre, b.registre])}.`,
          `Remplace par les mots courants : ${gras([a.courant, b.courant])}.`,
        ],
      };
    }
  }
}

// ───────────────────────── 4. Grammaire de l’oral et de l’écrit ─────────────────────────

const TRAITS = Object.keys(NOM_TRAIT) as Trait[];
const TRAIT_FAUX: Record<Trait, string> = {
  'sans-ne': 'Ici, la négation n’est pas en cause : cherche si un « ne » manque.',
  question: 'Ici, regarde si la phrase pose une question avec le sujet placé avant le verbe.',
  on: 'Ici, cherche le pronom « on » employé pour dire « nous ».',
  ca: 'Ici, cherche le pronom « ça » employé à la place de « cela ».',
  detachement: 'Ici, cherche un élément placé devant puis repris par un pronom.',
  hesitation: 'Ici, cherche une pause, un « euh » ou des mots redits.',
};
const OBSERVE_TRAIT: Record<Trait, string> = {
  'sans-ne': 'Cherche la négation : un seul de ses deux mots apparaît.',
  question: 'Regarde l’ordre des mots dans la question.',
  on: 'Regarde qui est désigné par le pronom sujet.',
  ca: 'Regarde le pronom qui désigne une chose ou une idée.',
  detachement: 'Cherche un groupe isolé par une virgule, puis repris.',
  hesitation: 'Cherche les pauses et les mots redits.',
};
const INDICE_ORAL = 'Compare la phrase avec la façon dont on l’écrirait avec soin.';

const motSoigne: Partial<Record<Trait, string>> = { 'sans-ne': 'ne', on: 'Nous', ca: 'Cela' };

function oralDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const x = rng.pick(PAIRES_ORALES);
      const [a, b] = pickN(rng, ECRITES, 2) as [string, string];
      const why = 'Cette phrase suit la grammaire de l’écrit soigné.';
      return qcm(rng, 'Choisis la phrase qui ressemble à de l’oral.', [x.oral, [a, why], [b, why]], INDICE_ORAL, [
        'Lis chaque phrase à voix basse.',
        OBSERVE_TRAIT[x.trait],
      ]);
    }
    case 2: {
      const x = rng.pick(PAIRES_ORALES);
      const autres = pickN(
        rng,
        TRAITS.filter((t) => t !== x.trait),
        3,
      );
      return {
        ...qcm(
          rng,
          'Choisis la marque de l’oral présente dans la phrase.',
          [NOM_TRAIT[x.trait], ...autres.map((t) => [NOM_TRAIT[t], TRAIT_FAUX[t]] as const)],
          INDICE_ORAL,
          ['Lis la phrase et compare avec l’écrit soigné.', OBSERVE_TRAIT[x.trait]],
        ),
        figure: document('À l’oral', [x.oral]),
      };
    }
    case 3: {
      const x = rng.pick(REECRITURES);
      const mots = x.reponses.map((a) => at(a, 0));
      return {
        prompt: 'Réécris la phrase dite à l’oral pour un écrit soigné : complète chaque trou.',
        figure: document('À l’oral', [x.oral]),
        answer: { kind: 'cloze', parts: [...x.parts], blanks: x.reponses.map((a) => ecrit(a)) },
        traps: [],
        hint: INDICE_ORAL,
        steps: ['Lis la phrase dite à l’oral.', OBSERVE_TRAIT[x.trait], `Écris : ${gras(mots)}.`],
      };
    }
    case 4: {
      const x = rng.pick(DOUBLES);
      return {
        prompt: 'Transforme la phrase pour un écrit soigné. Deux changements sont nécessaires.',
        figure: document('À l’oral', [x.oral]),
        answer: { kind: 'cloze', parts: [...x.parts], blanks: x.reponses.map((a) => ecrit(a)) },
        traps: [],
        hint: 'Vérifie la négation, puis le pronom ou l’ordre des mots.',
        steps: [
          'Cherche les deux marques de l’oral dans la phrase.',
          'Complète la négation, puis corrige le pronom ou l’ordre.',
          `Écris : ${gras(x.reponses.map((a) => at(a, 0)))}.`,
        ],
      };
    }
    default: {
      const message = rng.pick(MESSAGES_ORAUX);
      const lignes = rng.shuffle(message.lignes);
      // La première ligne qui s’y prête : un même message attend toujours la même réponse.
      const cible = lignes.find((l) => motSoigne[l.trait] !== undefined) ?? at(lignes, 0);
      const cle = motSoigne[cible.trait] ?? '';
      const index = cible.ecrit.indexOf(cle);
      const lettres = ['A', 'B', 'C'];
      const lettre = at(lettres, lignes.indexOf(cible));
      const options = TRAITS.map((t) => NOM_TRAIT[t]);
      return {
        prompt: 'Lis le message dit à l’oral. Choisis la marque de chaque ligne, puis complète l’écrit soigné.',
        figure: document(
          message.titre,
          lignes.map((l: Paire, i) => `(${at(lettres, i)}) ${l.oral}`),
        ),
        answer: {
          kind: 'cloze',
          parts: [
            '(A) ',
            '. (B) ',
            '. (C) ',
            `. Écrit soigné de (${lettre}) : ${cible.ecrit.slice(0, index)}`,
            cible.ecrit.slice(index + cle.length),
          ],
          blanks: [...lignes.map((l) => liste(options, NOM_TRAIT[l.trait])), ecrit([cle])],
        },
        traps: [],
        hint: 'Traite une ligne à la fois, puis relis la phrase à compléter.',
        steps: [
          'Compare chaque ligne avec la façon de l’écrire avec soin.',
          'Cherche négation, question, pronom, reprise ou hésitation.',
          `Retiens les marques : ${lignes.map((l) => `**${NOM_TRAIT[l.trait]}**`).join(' ; ')}.`,
          `Complète la ligne (${lettre}) avec **${cle}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── Notions ─────────────────────────

const sens = (s: Sens): readonly Sens[] => [s];

interface Spec {
  id: string;
  title: string;
  memo: readonly [string, string, string];
  factId: string;
  faits: readonly string[];
  sens: Sens;
  generate: (rng: Rng, level: Level) => QuestionDraft;
}

const skill = (s: Spec): Skill => ({
  id: s.id,
  title: s.title,
  levels: 5,
  lesson: { memo: s.memo, source: programme(s.factId), sources: sourcesParoles([s.factId, ...s.faits]) },
  sens: sens(s.sens),
  generate: s.generate,
});

export const F5_PAROLES: readonly Skill[] = [
  skill({
    id: 'f5-discours-direct-indirect',
    title: 'Discours direct ou indirect',
    memo: [
      'Au **discours direct**, on cite les paroles telles quelles, souvent entre **guillemets**.',
      'Au **discours indirect**, les paroles dépendent d’un verbe : « Il dit que la mer monte ».',
      'Question indirecte : « Il demande si tu viens », sans point d’interrogation ni sujet inversé.',
    ],
    factId: 'p5-identifier',
    faits: ['p5-direct', 'p5-indirect', 'p5-interro-indirecte', 'p5-incise-exemple'],
    sens: SENS_PAROLES.discours,
    generate: discoursDraft,
  }),
  skill({
    id: 'f5-ponctuation-dialogue',
    title: 'La ponctuation du dialogue',
    memo: [
      'Les **deux-points** annoncent les paroles et les **guillemets** les entourent.',
      'Un **tiret** signale qu’une autre personne parle.',
      'Une **incise** dit qui parle, entre virgules : « Oui, répond-il, demain ».',
    ],
    factId: 'p5-inserer',
    faits: ['p5-deux-points', 'p5-mot-guillemet', 'p5-tiret', 'p5-mot-incise', 'p5-incise-exemple'],
    sens: SENS_PAROLES.ponctuation,
    generate: dialogueDraft,
  }),
  skill({
    id: 'f5-registres-langue',
    title: 'Familier, courant, soutenu',
    memo: [
      'On distingue trois **registres de langue** : familier, courant et soutenu.',
      'Pour un cheval : « canasson » est familier, « cheval » courant, « destrier » soutenu.',
      'Choisis ton registre selon la personne à qui tu t’adresses.',
    ],
    factId: 'p5-registres',
    faits: [
      'p5-trois-registres',
      'p5-registre-familier',
      'p5-registre-coursier',
      'p5-soutenu',
      'p5-bagnole',
      'p5-mot-coursier',
      ...MOTS.map((m) => m.fait),
    ],
    sens: SENS_PAROLES.registres,
    generate: registresDraft,
  }),
  skill({
    id: 'f5-oral-ecrit',
    title: 'Grammaire de l’oral et de l’écrit',
    memo: [
      'L’**oral spontané** admet des pauses, des reprises et des tours comme « je sais pas ».',
      'À l’écrit soigné, on garde les deux mots de la négation : « je ne sais pas ».',
      'On écrit plutôt « nous partons », « cela » et « pars-tu ? ».',
    ],
    factId: 'p5-ecrit-oral',
    faits: ['p5-spontane', 'p5-syntaxe-orale', ...Object.values(FAIT_TRAIT)],
    sens: SENS_PAROLES.oral,
    generate: oralDraft,
  }),
];
