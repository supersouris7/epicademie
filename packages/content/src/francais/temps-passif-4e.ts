import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import { conditionnels, participeSeul, avecEtre, type SujetC, type VerbeCompose } from './conjugaison-6e.donnees.ts';
import { aEcrire, aTrous, ecritures, qcm, saisie, segment, texte } from './grammaire-5e-outils.ts';
import { notion4e } from './grammaire-4e-outils.ts';
import { at, pickN } from './outils.ts';
import { VERBES_TEMPS, conjugue, type VerbeTemps } from './temps.donnees.ts';
import {
  ACTIONS,
  ETRE4,
  FINS4,
  IRREGULIERS_AVOIR,
  NON_PASSIVES,
  PARTICIPES,
  REGULIERS_AVOIR,
  SENS_TEMPS_4E,
  SUJETS_AVOIR,
  SUJETS_ETRE,
  TEMPS4,
  TEMPS_AUXILIAIRE,
  TEMPS_VOIX,
  TEXTES_PASSIFS,
  actif,
  auxiliaire4,
  compose4,
  etreVoix,
  faitsAuxiliaires,
  faitsTemps4e,
  majuscule,
  participeVoix,
  passeCompose4,
  phraseActive,
  phrasePassive,
  queDevant,
  sourcesVerbes,
  verbePassif,
  type Action,
  type Participe,
  type Temps4,
  type TempsVoix,
} from './temps-passif-4e.donnees.ts';

/**
 * Chapitre « Temps composés et voix passive » (4e). Programme de français du cycle 4 (BO n° 10 de 2026), quatrième :
 * « Approfondir sa maitrise des formes conjuguées du verbe et leur emploi ».
 */

// ───────────────────────── Temps composés ─────────────────────────

/** Début de phrase propre à chaque temps ; `fermeture` : la fin d’une phrase au passé antérieur. */
const OUVERTURES: Readonly<Record<Temps4, readonly [string, string, string]>> = {
  'plus-que-parfait': ['La veille,', 'Avant le départ,', 'À ce moment-là,'],
  'passé antérieur': ['Dès', 'Quand', 'Lorsque'],
  'futur antérieur': ['Demain soir,', 'Avant midi,', 'Dans une semaine,'],
  'conditionnel passé': ['Avec plus de temps,', 'Sans la pluie,', 'Avec un peu de chance,'],
};
const FERMETURES = [', la fête commença', ', le silence revint', ', la porte s’ouvrit'] as const;
/** Verbes rares au niveau 4 (hors passé antérieur) et la fin de phrase qui leur convient. */
const SUITES: Partial<Record<VerbeCompose, string>> = {
  être: 'à l’heure',
  avoir: 'une idée',
  pouvoir: 'dormir',
  vouloir: 'partir',
};

/** Les deux côtés du verbe : « La veille, elle ………… la carte. » */
function cadre(t: Temps4, v: VerbeCompose, s: SujetC, i = 0): { avant: string; apres: string } {
  const ouverture = at(OUVERTURES[t], i);
  const fin = FINS4[v] ?? '';
  if (t === 'passé antérieur') {
    const lien =
      ouverture === 'Dès'
        ? `Dès ${queDevant(s.texte)}`
        : ouverture === 'Lorsque' && /^(?:il|elle)/u.test(s.texte)
          ? `Lorsqu’${s.texte}`
          : `${ouverture} ${s.texte}`;
    return { avant: `${lien} `, apres: ` ${fin}${at(FERMETURES, i)}.` };
  }
  return { avant: `${ouverture} ${s.texte} `, apres: ` ${fin}.` };
}

const sujetsDe = (v: VerbeCompose): readonly SujetC[] => (avecEtre(v) ? SUJETS_ETRE : SUJETS_AVOIR);
/** Au passé antérieur, « nous » et « vous » (eûmes, eûtes) sont gardés pour le niveau 4. */
const sujetsSimples = (t: Temps4, v: VerbeCompose): readonly SujetC[] =>
  t === 'passé antérieur' ? sujetsDe(v).filter((s) => s.personne !== 'nous' && s.personne !== 'vous') : sujetsDe(v);

/** Forme simple voisine, pour le piège : celle du temps de l’auxiliaire, sur le verbe lui-même. */
function formeSimple(t: Temps4, v: VerbeTemps, s: SujetC): string {
  if (t === 'futur antérieur') return conjugue('futur', v, s.personne);
  if (t === 'conditionnel passé') return conditionnels(v, s.personne)[0] ?? '';
  return conjugue('imparfait', v, s.personne);
}
/** Les verbes dont les temps simples sont relevés (les autres n’ont pas de piège au temps simple). */
const aUneTable = (v: VerbeCompose): v is VerbeCompose & VerbeTemps => (VERBES_TEMPS as readonly string[]).includes(v);
const nomSimple = (t: Temps4): string =>
  t === 'futur antérieur' ? 'au futur' : t === 'conditionnel passé' ? 'au conditionnel présent' : 'à l’imparfait';

const WHY_PC = 'Au passé composé, l’auxiliaire est au présent.';
const whySimple = (t: Temps4) => `Cette forme est ${nomSimple(t)} : un temps simple, sans auxiliaire.`;
const whyAutre = (t: Temps4) => `L’auxiliaire est ${TEMPS_AUXILIAIRE[t]} : c’est le ${t}.`;

/** Sujet suivi du verbe, avec l’élision de « que » au passé antérieur. */
const ecrituresForme = (s: SujetC, forme: string): string[] => ecritures(forme, `${s.texte} ${forme}`);

function pieges(t: Temps4, v: VerbeCompose, s: SujetC): [string, string][] {
  const autres = TEMPS4.filter((x) => x !== t).map((x) => [compose4(x, v, s), whyAutre(x)] as [string, string]);
  const extra: [string, string][] = [[passeCompose4(v, s), WHY_PC]];
  if (avecEtre(v)) {
    extra.push(
      [
        `${auxiliaire4(t, 'être', s.personne)} ${participeSeul(v)}`,
        'Le participe s’accorde avec le sujet quand l’auxiliaire est « être ».',
      ],
      [`${auxiliaire4(t, 'avoir', s.personne)} ${participeSeul(v)}`, `« ${v} » se conjugue avec « être ».`],
    );
  }
  if (aUneTable(v)) extra.push([formeSimple(t, v, s), whySimple(t)]);
  return [...extra, ...autres];
}

const etapesCompose = (t: Temps4, v: VerbeCompose): string[] => [
  `Demande-toi si « ${v} » se conjugue avec être ou avoir.`,
  `Mets cet auxiliaire ${TEMPS_AUXILIAIRE[t]}.`,
  avecEtre(v)
    ? 'Ajoute le participe passé et accorde-le avec le sujet.'
    : 'Ajoute ensuite le participe passé du verbe.',
];

const INDICE_COMPOSE: Readonly<Record<Temps4, string>> = {
  'plus-que-parfait': 'Pense à l’imparfait pour la première partie du verbe.',
  'passé antérieur': 'Pense au passé simple pour la première partie du verbe.',
  'futur antérieur': 'Pense au futur pour la première partie du verbe.',
  'conditionnel passé': 'Pense au conditionnel présent pour la première partie du verbe.',
};

function saisieAu(t: Temps4, v: VerbeCompose, s: SujetC, phrase: string): QuestionDraft {
  const forme = compose4(t, v, s);
  return saisie(
    ecrituresForme(s, forme),
    pieges(t, v, s).filter(([x]) => x !== forme),
    {
      prompt: `Écris le verbe « ${v} » au ${t}.`,
      figure: texte([phrase]),
      hint: INDICE_COMPOSE[t],
      etapes: etapesCompose(t, v),
    },
  );
}

function saisieCompose(rng: Rng, t: Temps4, v: VerbeCompose, sujets: readonly SujetC[]): QuestionDraft {
  const s = rng.pick(sujets);
  const { avant, apres } = cadre(t, v, s, rng.int(0, 2));
  return saisieAu(t, v, s, `${avant}…………${apres}`);
}

function composeDraft(t: Temps4) {
  return (rng: Rng, level: Level): QuestionDraft => {
    switch (level) {
      case 1: {
        const v = rng.pick(REGULIERS_AVOIR);
        const s = rng.pick(sujetsSimples(t, v));
        const bon = compose4(t, v, s);
        return qcm(
          rng,
          bon,
          [
            [passeCompose4(v, s), WHY_PC],
            [formeSimple(t, v as VerbeTemps, s), whySimple(t)],
          ],
          {
            prompt: `Choisis la forme de « ${v} » au ${t} avec « ${s.texte} ».`,
            hint: 'Un temps composé a deux mots : regarde le premier.',
            etapes: [
              'Garde seulement les formes écrites en deux mots.',
              `Cherche l’auxiliaire écrit ${TEMPS_AUXILIAIRE[t]}.`,
            ],
          },
        );
      }
      case 2: {
        const verbes = pickN(rng, [...REGULIERS_AVOIR, ...IRREGULIERS_AVOIR, ...ETRE4], 4);
        const temps = rng.shuffle(TEMPS4);
        const lignes = temps.map((x, i) => {
          const v = at(verbes, i);
          const s = rng.pick(sujetsSimples(x, v));
          const { avant, apres } = cadre(x, v, s, rng.int(0, 2));
          return { temps: x, forme: compose4(x, v, s), phrase: `${avant}${compose4(x, v, s)}${apres}` };
        });
        const bonne = at(
          lignes.filter((l) => l.temps === t),
          0,
        );
        return qcm(
          rng,
          bonne.forme,
          lignes.filter((l) => l !== bonne).map((l) => [l.forme, whyAutre(l.temps)] as const),
          {
            prompt: `Lis le texte. Choisis le groupe verbal au ${t}.`,
            figure: texte(lignes.map((l) => l.phrase)),
            hint: 'Observe seulement le premier mot de chaque verbe.',
            etapes: [
              'Repère dans chaque ligne l’auxiliaire, le premier mot du verbe.',
              `Cherche l’auxiliaire conjugué ${TEMPS_AUXILIAIRE[t]}.`,
            ],
          },
        );
      }
      case 3: {
        const v = rng.pick(REGULIERS_AVOIR);
        return saisieCompose(rng, t, v, sujetsSimples(t, v));
      }
      case 4: {
        const rares = t === 'passé antérieur' ? [] : (Object.keys(SUITES) as VerbeCompose[]);
        const v = rng.pick([...ETRE4, ...IRREGULIERS_AVOIR, ...rares]);
        const suite = SUITES[v];
        if (suite === undefined) return saisieCompose(rng, t, v, sujetsDe(v));
        const s = rng.pick(SUJETS_AVOIR);
        return saisieAu(t, v, s, `${rng.pick(OUVERTURES[t])} ${s.texte} ………… ${suite}.`);
      }
      default: {
        const verbes = rng.shuffle([rng.pick(REGULIERS_AVOIR), rng.pick(IRREGULIERS_AVOIR), rng.pick(ETRE4)]);
        const trous = verbes.map((v, i) => {
          const s = rng.pick(sujetsDe(v));
          const { avant, apres } = cadre(t, v, s, i);
          const forme = compose4(t, v, s);
          return {
            ligne: `${avant}………… (${v})${apres}`,
            segment: segment(avant, aEcrire('', forme).blank, ` (${v})${apres}`),
          };
        });
        return aTrous(
          trous.map((x) => x.segment),
          {
            prompt: `Complète le récit : écris chaque verbe entre parenthèses au ${t}.`,
            figure: texte(
              trous.map((x) => x.ligne),
              'Le récit',
            ),
            hint: 'Traite un verbe à la fois, et vérifie son auxiliaire.',
            etapes: [
              'Cherche pour chaque verbe l’auxiliaire : être ou avoir.',
              `Mets chaque auxiliaire ${TEMPS_AUXILIAIRE[t]}.`,
              'Ajoute le participe passé et accorde-le après « être ».',
            ],
          },
        );
      }
    }
  };
}

// ───────────────────────── Participes passés ─────────────────────────

const VOYELLES: readonly Participe[] = PARTICIPES.filter((p) => ['-é', '-i', '-u'].includes(p.fin));
const MUETTES_S: readonly Participe[] = PARTICIPES.filter((p) => p.fin === '-s');
const MUETTES_T: readonly Participe[] = PARTICIPES.filter((p) => p.fin === '-t');
const MUETTES: readonly Participe[] = [...MUETTES_S, ...MUETTES_T];

const whyFin = (p: Participe) =>
  p.fin === '-s' || p.fin === '-t'
    ? `Au féminin on entend « ${p.feminin} » : le participe finit par « ${p.fin.slice(1)} » muet.`
    : `Au féminin, « ${p.feminin} » ne fait entendre aucune consonne.`;
const phraseDe = (p: Participe, milieu: string) => `${p.avant} ${milieu} ${p.apres}`;
const piegesParticipe = (p: Participe) =>
  p.fautes.map(
    (f) =>
      [
        f,
        f === p.verbe
          ? `« ${f} » est l’infinitif : on cherche le participe passé, comme dans « ${p.avant.toLowerCase()} ${p.masculin} ».`
          : whyFin(p),
      ] as [string, string],
  );

const etapesParticipe = (p: Participe): string[] => [
  `Cherche le participe passé de « ${p.verbe} ».`,
  p.fin === '-s' || p.fin === '-t'
    ? 'Mets-le au féminin pour entendre la consonne cachée.'
    : 'Mets-le au féminin pour vérifier qu’aucune consonne ne s’entend.',
];

const INDICE_PARTICIPE = 'Pense à la forme au féminin, puis retire le « e ».';

function saisieParticipe(p: Participe): QuestionDraft {
  return saisie([p.masculin], piegesParticipe(p), {
    prompt: `Écris le participe passé de « ${p.verbe} ».`,
    figure: texte([phraseDe(p, '…………')]),
    hint: INDICE_PARTICIPE,
    etapes: etapesParticipe(p),
  });
}

function participesDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(VOYELLES);
      return qcm(
        rng,
        p.fin,
        ['-é', '-i', '-u']
          .filter((f) => f !== p.fin)
          .map(
            (f) => [f, `Dis le féminin, « ${p.feminin} » : le mot finit par le son « ${p.fin.slice(1)} ».`] as const,
          ),
        {
          prompt: `Choisis la terminaison du participe passé de « ${p.verbe} ».`,
          figure: texte([phraseDe(p, '…………')]),
          hint: 'Lis la phrase à voix haute et écoute la fin du verbe.',
          etapes: ['Lis la phrase avec le participe passé.', 'Écoute le dernier son du mot.'],
        },
      );
    }
    case 2: {
      const p = rng.pick([...VOYELLES, ...MUETTES]);
      return qcm(rng, p.masculin, piegesParticipe(p), {
        prompt: `Choisis le participe passé bien écrit de « ${p.verbe} ».`,
        figure: texte([phraseDe(p, '…………')]),
        hint: INDICE_PARTICIPE,
        etapes: etapesParticipe(p),
      });
    }
    case 3:
      return saisieParticipe(rng.pick(VOYELLES));
    case 4:
      return saisieParticipe(rng.pick(MUETTES));
    default: {
      const trois = rng.shuffle([rng.pick(VOYELLES), rng.pick(MUETTES_S), rng.pick(MUETTES_T)]);
      return aTrous(
        trois.map((p) => segment(`${p.avant} `, aEcrire('', p.masculin).blank, ` (${p.verbe}) ${p.apres}`)),
        {
          prompt: 'Complète le texte : écris le participe passé de chaque verbe entre parenthèses.',
          figure: texte(
            trois.map((p) => `${p.avant} ………… (${p.verbe}) ${p.apres}`),
            'Le texte',
          ),
          hint: 'Les trois verbes ne finissent pas de la même façon.',
          etapes: [
            'Prends un verbe à la fois.',
            'Mets chaque participe au féminin pour entendre sa dernière consonne.',
            'Vérifie enfin les accents et les lettres muettes.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── Voix passive ─────────────────────────

const WHY_ACTIVE = 'Ici le sujet fait l’action : la phrase est à la voix active.';
const WHY_PAS_PASSIVE = '« Être » sert ici à former un temps composé : le sujet fait l’action.';
const ETAPES_PASSIVE = [
  'Cherche le sujet et demande-toi s’il fait ou subit l’action.',
  'Vérifie que le verbe a « être » suivi d’un participe passé.',
];
const tousLesTemps = (rng: Rng) => rng.pick(TEMPS_VOIX);
const autreTemps = (rng: Rng, t: TempsVoix): TempsVoix => rng.pick(TEMPS_VOIX.filter((x) => x !== t));

const inverse = (a: Action, t: TempsVoix): string =>
  `${majuscule(a.agent)} ${etreVoix(a.agentPluriel, t)} ${participeVoix(
    a,
    a.agentPluriel,
    a.agent.startsWith('la ') ? 'f' : 'm',
  )} par ${a.patient}.`;

function passiveDraft(rng: Rng, level: Level): QuestionDraft {
  const a = rng.pick(ACTIONS);
  switch (level) {
    case 1: {
      const t: TempsVoix = rng.pick(['présent', 'imparfait', 'futur'] as const);
      return qcm(
        rng,
        phrasePassive(a, t),
        [
          [phraseActive(a, t), WHY_ACTIVE],
          [rng.pick(NON_PASSIVES), WHY_PAS_PASSIVE],
        ],
        {
          prompt: 'Choisis la phrase à la voix passive.',
          hint: 'Cherche la phrase où le sujet subit l’action.',
          etapes: ETAPES_PASSIVE,
        },
      );
    }
    case 2: {
      const t = tousLesTemps(rng);
      const autre = autreTemps(rng, t);
      const mauvaisAccord = `${majuscule(a.patient)} ${etreVoix(a.pluriel, t)} ${participeVoix(
        a,
        !a.pluriel,
      )} par ${a.agent}.`;
      return qcm(
        rng,
        phrasePassive(a, t),
        [
          [mauvaisAccord, 'Le participe s’accorde avec le nouveau sujet.'],
          [phrasePassive(a, autre), 'Le verbe « être » garde le temps du verbe actif.'],
          [inverse(a, t), 'Le complément d’objet devient sujet, pas l’ancien sujet.'],
        ],
        {
          prompt: 'Choisis la phrase passive qui a le même sens.',
          figure: texte([phraseActive(a, t)]),
          hint: 'Place le complément d’objet en tête, puis garde le même temps.',
          etapes: ['Cherche ce qui subit l’action : il devient sujet.', 'Mets « être » au temps du verbe actif.'],
        },
      );
    }
    case 3: {
      const t: TempsVoix = 'présent';
      return aTrous(
        [
          segment(`${majuscule(a.patient)} `, aEcrire('', etreVoix(a.pluriel, t)).blank, ''),
          segment('', aEcrire('', participeVoix(a)).blank, ` par ${a.agent}.`),
        ],
        {
          prompt: 'Passe à la voix passive : complète la phrase.',
          figure: texte([phraseActive(a, t)]),
          hint: 'Il faut deux mots : une forme de « être », puis le participe accordé.',
          etapes: [
            'Mets « être » au même temps que le verbe actif.',
            'Ajoute le participe passé et accorde-le avec le sujet.',
          ],
        },
      );
    }
    case 4: {
      const t: TempsVoix = rng.pick(['imparfait', 'futur', 'passé composé'] as const);
      const juste = verbePassif(a, t);
      return saisie(
        ecritures(juste, `${a.patient} ${juste}`),
        [
          [actif(a, t), WHY_ACTIVE],
          [`${etreVoix(a.pluriel, t)} ${participeVoix(a, !a.pluriel)}`, 'Le participe s’accorde avec le sujet.'],
          [verbePassif(a, 'présent'), 'Garde le temps du verbe actif.'],
        ],
        {
          prompt: 'Écris le verbe de la phrase passive.',
          figure: texte([phraseActive(a, t), `${majuscule(a.patient)} ………… par ${a.agent}.`]),
          hint: 'Regarde le temps du verbe actif avant de choisir la forme de « être ».',
          etapes: [
            'Identifie le temps du verbe actif.',
            'Mets « être » à ce temps, avec le nombre du nouveau sujet.',
            'Vérifie l’accord du participe passé avec le sujet.',
          ],
        },
      );
    }
    default: {
      const texteChoisi = rng.pick(TEXTES_PASSIFS);
      return aTrous(
        texteChoisi.phrases.map(({ repere, temps, action }) => {
          const juste = `${action.patient} ${verbePassif(action, temps)} par ${action.agent}`;
          // L’orthographe rectifiée de 1990 (« goutés ») est acceptée elle aussi.
          return segment(`${repere}, `, aEcrire('', juste, juste.replace('goût', 'gout')).blank, '.');
        }),
        {
          prompt: 'Mets ce texte à la voix passive. Pour chaque phrase, écris le sujet, le verbe, puis « par … ».',
          figure: texte(
            texteChoisi.phrases.map(
              (p) => `${p.repere}, ${p.action.agent} ${actif(p.action, p.temps)} ${p.action.patient}.`,
            ),
            texteChoisi.titre,
          ),
          hint: 'Le temps change d’une phrase à l’autre : traite une phrase à la fois.',
          etapes: [
            'Transforme chaque complément d’objet en sujet.',
            'Mets « être » au temps de chaque verbe actif, puis accorde le participe.',
            'Ajoute à chaque fois le complément d’agent, introduit par « par ».',
          ],
        },
      );
    }
  }
}

// ───────────────────────── Chapitre ─────────────────────────

const TOUS_VERBES: readonly VerbeCompose[] = [
  ...REGULIERS_AVOIR,
  ...IRREGULIERS_AVOIR,
  ...ETRE4,
  ...(Object.keys(SUITES) as VerbeCompose[]),
];
const faitsCompose = (t: Temps4, ids: readonly string[]) => [
  ...faitsTemps4e('f4-temps-programme', 'f4-identifier-programme', 'f4-formation', ...ids, ...faitsAuxiliaires(t)),
  ...sourcesVerbes(TOUS_VERBES),
];

const memoCompose = (t: Temps4, exemple: string, sens: string): readonly string[] => [
  `Le **${t}** : **auxiliaire** ${TEMPS_AUXILIAIRE[t]}, puis **participe passé**.`,
  `${sens} « ${exemple} »`,
];

export const F4_TEMPS_PASSIF: readonly Skill[] = [
  notion4e({
    id: 'f4-plus-que-parfait',
    title: 'Le plus-que-parfait',
    memo: memoCompose(
      'plus-que-parfait',
      'Elle avait fini quand tu es arrivé.',
      'Il montre une action finie avant une autre action passée :',
    ),
    faits: faitsCompose('plus-que-parfait', [
      'f4-pqp-modele',
      'f4-pqp-formation',
      'f4-pqp-sens',
      'f4-pqp-prononciation',
    ]),
    sens: SENS_TEMPS_4E.pqp,
    generate: composeDraft('plus-que-parfait'),
  }),
  notion4e({
    id: 'f4-passe-anterieur',
    title: 'Le passé antérieur',
    memo: memoCompose(
      'passé antérieur',
      'Dès qu’il eut fini, il sortit.',
      'Il dit qu’une action passée s’est faite avant une autre :',
    ),
    faits: faitsCompose('passé antérieur', ['f4-pa-modele', 'f4-pa-sens', 'f4-pa-latin']),
    sens: SENS_TEMPS_4E.pa,
    generate: composeDraft('passé antérieur'),
  }),
  notion4e({
    id: 'f4-futur-anterieur',
    title: 'Le futur antérieur',
    memo: memoCompose(
      'futur antérieur',
      'Quand tu arriveras, j’aurai fini.',
      'Il dit qu’une action future sera finie avant une autre :',
    ),
    faits: faitsCompose('futur antérieur', ['f4-fa-modele', 'f4-fa-sens', 'f4-fa-conjecture']),
    sens: SENS_TEMPS_4E.fa,
    generate: composeDraft('futur antérieur'),
  }),
  notion4e({
    id: 'f4-conditionnel-passe',
    title: 'Le conditionnel passé',
    memo: memoCompose(
      'conditionnel passé',
      'Si j’avais pu, je serais venu.',
      'Il peut dire la conséquence d’une hypothèse sur le passé :',
    ),
    faits: faitsCompose('conditionnel passé', ['f4-cp-modele', 'f4-cp-hypothese', 'f4-cp-irreel', 'f4-cond-latin']),
    sens: SENS_TEMPS_4E.cp,
    generate: composeDraft('conditionnel passé'),
  }),
  notion4e({
    id: 'f4-participes-passes',
    title: 'Les participes passés en -é, -i, -u et à consonne muette',
    memo: [
      'Un **participe passé** peut finir par -é, -i, -u ou par une **consonne muette** : « pris », « écrit ».',
      'Pour trouver la lettre muette, dis-le au féminin : « prise », « écrite ».',
    ],
    faits: [
      ...faitsTemps4e('f4-participes-programme', 'f4-participe-emploi', 'f4-participe-accompli'),
      ...faitsTemps4e(...PARTICIPES.map((p) => `f4-pp-${p.verbe}`)),
    ],
    sens: SENS_TEMPS_4E.participes,
    generate: participesDraft,
  }),
  notion4e({
    id: 'f4-voix-passive',
    title: 'La voix passive',
    memo: [
      'À la **voix passive**, le sujet subit l’action : **auxiliaire** être, puis **participe passé** accordé.',
      'Celui qui agit devient le **complément d’agent** : « Les roses sont arrosées par le jardinier. »',
    ],
    faits: faitsTemps4e(
      'f4-passive-programme',
      'f4-passive-phrase',
      'f4-passive-transitif',
      'f4-passive-agent',
      'f4-passive-sens',
      'f4-passive-formes',
      'f4-passive-complement',
      'f4-participe-emploi',
      'f4-passive-latin',
    ),
    sens: SENS_TEMPS_4E.passive,
    generate: passiveDraft,
  }),
];
