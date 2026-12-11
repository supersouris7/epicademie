import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import { choisirValeur, faits3e, notion3e } from './grammaire-3e-outils.ts';
import { aChoisir, aEcrire, bullesLignes, completer, ecritures, qcm, saisie, texte } from './grammaire-5e-outils.ts';
import { at, pickN } from './outils.ts';
import {
  ACCEPTES_TROU,
  ARTICULATIONS,
  CIRCONSTANCIELLES,
  COMPLETIVES_CIRC,
  CONNECTEURS,
  CONSTRUCTIONS,
  ECRITURES_VALEUR,
  EMPHASES,
  LIAISONS,
  LISTES,
  MISES,
  NOM_RAPPORT,
  NOM_VALEUR,
  OBSERVER_ROLE,
  ORDINAIRES,
  PLACES,
  POURQUOI_PRONOM,
  POURQUOI_ROLE,
  POURQUOI_VALEUR,
  PONCTUEES,
  RAPPORTS,
  RELATIFS_COMPOSES,
  rapportDe,
  RELATIFS_SIMPLES,
  ROLES_VIRGULE,
  SANS_SIGNE,
  SENS_PHRASE_COMPLEXE_3E,
  SIMPLES,
  VALEURS,
  VIRGULES,
  type Construction,
  type Valeur,
} from './phrase-complexe-3e.donnees.ts';

/**
 * Chapitre « La phrase complexe » (3e). Programme de français du cycle 4 (BO n° 10 de 2026), troisième :
 * « Comprendre ce qu’est une phrase pour mieux lire et mieux écrire ».
 */

const premierMot = (t: string) => at(t.split(' '), 0);
const dernierMot = (t: string) => {
  const mots = t.replace(/[.?!]$/, '').split(' ');
  return at(mots, mots.length - 1);
};

// ───────────────────────── 1. Virgule et point-virgule ─────────────────────────

const VIRGULE = 'la virgule';
const POINT_VIRGULE = 'le point-virgule';
const AUCUN = 'aucun signe';
const SIGNES = [VIRGULE, POINT_VIRGULE, AUCUN];

function ponctuationDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(PONCTUEES);
      return qcm(rng, p.bonne, p.fausses, {
        prompt: 'Choisis la phrase bien ponctuée.',
        hint: 'Cherche une virgule qui coupe deux mots faits pour rester ensemble.',
        etapes: [
          'Lis chaque phrase en t’arrêtant à chaque virgule.',
          'Écarte celles où une virgule coupe deux mots inséparables ou manque à sa place.',
        ],
      });
    }
    case 2: {
      const v = rng.pick(VIRGULES);
      return choisirValeur(
        rng,
        ROLES_VIRGULE[v.role],
        { valeurs: Object.values(ROLES_VIRGULE), pourquoi: POURQUOI_ROLE, nombre: 3 },
        {
          prompt: 'À quoi sert la ponctuation de cette phrase ?',
          figure: texte([v.phrase]),
          hint: 'Regarde ce qui se trouve avant et après chaque virgule.',
          etapes: [OBSERVER_ROLE[v.role], 'Écarte les rôles qui ne correspondent pas à ce que tu as repéré.'],
        },
      );
    }
    case 3: {
      const p = rng.pick(PLACES);
      return saisie(
        ecritures(p.mot, `${p.mot},`),
        [
          [p.suivant, 'La virgule se place avant la principale, pas après son premier mot.'],
          [dernierMot(p.phrase), 'La phrase finit par un point : la virgule sépare la subordonnée de la principale.'],
        ],
        {
          prompt: 'Écris le mot après lequel placer la virgule.',
          figure: texte([p.phrase], 'La phrase sans sa virgule'),
          hint: 'Trouve où finit la subordonnée placée avant la principale.',
          etapes: [
            'Repère le mot subordonnant qui ouvre la phrase : il annonce une subordonnée.',
            'Cherche le verbe de cette subordonnée : la principale commence juste après son dernier mot.',
          ],
        },
      );
    }
    case 4: {
      const l = rng.pick(LISTES);
      return saisie(
        ecritures(l.mot, `${l.mot} ;`, `${l.mot};`),
        [
          [l.virgule, 'Une virgule suit déjà ce mot, à l’intérieur du premier groupe.'],
          [premierMot(l.apres), 'Le point-virgule se place avant ce mot, pas après.'],
        ],
        {
          prompt: 'Écris le mot après lequel placer le point-virgule.',
          figure: texte([`${l.avant} ${l.apres}`], 'La phrase sans son point-virgule'),
          hint: 'Chaque proposition contient déjà des virgules : trouve où la première s’arrête.',
          etapes: [
            'Repère les deux verbes conjugués : il y a deux propositions.',
            `Cherche où commence la seconde : « ${premierMot(l.apres)} ».`,
          ],
        },
      );
    }
    default: {
      const place = rng.pick(PLACES);
      const liste = rng.pick(LISTES);
      const sans = pickN(rng, SANS_SIGNE, 2);
      const lignes = rng.shuffle([
        { texte: place.phrase.replace(`${place.mot} `, `${place.mot} [ ] `), signe: VIRGULE },
        { texte: `${liste.avant} [ ] ${liste.apres}`, signe: POINT_VIRGULE },
        ...sans.map((s) => ({ texte: s, signe: AUCUN })),
      ]);
      const raison: Readonly<Record<string, string>> = {
        [VIRGULE]: 'la subordonnée placée avant la principale se ferme par une virgule',
        [POINT_VIRGULE]: 'deux propositions qui ont déjà des virgules se séparent par un point-virgule',
        [AUCUN]: 'aucun signe ne sépare ces mots qui vont ensemble',
      };
      return completer(
        lignes.map((l, i) => aChoisir(`Ligne ${i + 1} :`, SIGNES, l.signe)),
        {
          prompt: 'Lis le texte. À l’endroit marqué « [ ] » de chaque ligne, choisis le signe qui convient.',
          figure: texte(lignes.map((l) => l.texte)),
          hint: 'Une subordonnée placée avant la principale, des propositions déjà ponctuées… ou rien.',
          etapes: bullesLignes(
            lignes.map((l) => raison[l.signe] ?? ''),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 2. Phrase emphatique ─────────────────────────

const NOMS_CONSTRUCTION = Object.values(CONSTRUCTIONS);
const POURQUOI_CONSTRUCTION: Readonly<Record<string, string>> = {
  [CONSTRUCTIONS.encadrement]: 'Cette phrase n’est pas encadrée par « c’est … qui » ni « c’est … que ».',
  [CONSTRUCTIONS.reprise]: 'Aucun groupe n’est détaché de la phrase puis repris par un pronom.',
  [CONSTRUCTIONS.cequi]: 'La phrase ne s’ouvre pas par « ce qui » ou « ce que ».',
  [CONSTRUCTIONS.aucune]: 'Un groupe est bien mis en relief : la phrase n’a pas l’ordre habituel.',
};
const RAISON_CONSTRUCTION: Readonly<Record<Construction, string>> = {
  encadrement: '« c’est » encadre le groupe mis en relief',
  reprise: 'un pronom reprend le groupe détaché',
  cequi: 'la phrase s’ouvre par « ce qui » ou « ce que »',
  aucune: 'tout suit l’ordre habituel',
};

function emphatiqueDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const e = rng.pick(EMPHASES);
      const autre = rng.pick(ORDINAIRES);
      return qcm(
        rng,
        e.emphatique,
        [
          [e.neutre, 'Cette phrase suit l’ordre habituel : aucun groupe n’est mis en relief.'],
          [autre, 'Cette phrase suit l’ordre habituel : aucun groupe n’est mis en relief.'],
        ],
        {
          prompt: 'Choisis la phrase emphatique.',
          hint: 'Une phrase emphatique met un groupe en valeur par sa construction.',
          etapes: [
            'Compare les phrases : laquelle change l’ordre habituel des mots ?',
            'Cherche le groupe qui est isolé, encadré ou repris pour être mis en valeur.',
          ],
        },
      );
    }
    case 2: {
      const ordinaire = rng.int(0, 4) === 0;
      const e = rng.pick(EMPHASES);
      const phrase = ordinaire ? rng.pick(ORDINAIRES) : e.emphatique;
      const bonne = CONSTRUCTIONS[ordinaire ? 'aucune' : e.construction];
      return choisirValeur(
        rng,
        bonne,
        { valeurs: NOMS_CONSTRUCTION, pourquoi: POURQUOI_CONSTRUCTION, nombre: 3 },
        {
          prompt: 'Comment cette phrase est-elle construite ?',
          figure: texte([phrase]),
          hint: 'Regarde le début de la phrase et cherche un pronom qui reprend un groupe.',
          etapes: [
            'Lis le début de la phrase : « c’est », « ce qui », « ce que » ?',
            'Cherche un groupe détaché par une virgule, puis repris par un pronom.',
          ],
        },
      );
    }
    case 3: {
      const e = rng.pick(EMPHASES);
      return saisie(
        ecritures(e.relief),
        [
          [e.outil, 'Ce mot sert à construire la phrase : cherche le groupe mis en valeur.'],
          [e.autre, 'Ce groupe garde sa place habituelle : il n’est pas mis en relief.'],
        ],
        {
          prompt: 'Écris le groupe mis en relief dans cette phrase.',
          figure: texte([e.emphatique]),
          hint: 'Cherche le groupe que la construction met en valeur.',
          etapes: [
            `Compare avec l’ordre habituel : « ${e.neutre} »`,
            'Repère le groupe que la construction isole, encadre ou annonce.',
          ],
        },
      );
    }
    case 4: {
      const m = rng.pick(MISES);
      return saisie(
        ecritures(m.reponse),
        [
          [m.inverse, 'Le pronom ne convient pas : « qui » remplace un sujet, « que » un complément.'],
          [m.neutre, 'La phrase n’a pas changé : place le groupe indiqué dans « c’est … ».'],
        ],
        {
          prompt: 'Écris la phrase en mettant en relief le groupe indiqué avec « c’est … qui » ou « c’est … que ».',
          figure: texte([m.neutre, `Groupe à mettre en relief : ${m.cible}`], 'La phrase à transformer'),
          hint: 'Place le groupe indiqué entre « c’est » et le pronom.',
          etapes: [
            `Repère le groupe à mettre en relief : « ${m.cible} ».`,
            `Écris « c’est », puis ce groupe, puis « ${m.pronom} ».`,
            'Recopie le reste de la phrase.',
          ],
        },
      );
    }
    default: {
      const enc = rng.pick(EMPHASES.filter((e) => e.construction === 'encadrement'));
      const rep = rng.pick(EMPHASES.filter((e) => e.construction === 'reprise'));
      const cq = rng.pick(EMPHASES.filter((e) => e.construction === 'cequi'));
      const lignes: { texte: string; construction: Construction }[] = rng.shuffle([
        { texte: enc.emphatique, construction: 'encadrement' },
        { texte: rep.emphatique, construction: 'reprise' },
        { texte: cq.emphatique, construction: 'cequi' },
        { texte: rng.pick(ORDINAIRES), construction: 'aucune' },
      ]);
      const numero = lignes.findIndex((l) => l.construction === 'encadrement') + 1;
      return completer(
        [
          ...lignes.map((l, i) => aChoisir(`Ligne ${i + 1} :`, NOMS_CONSTRUCTION, CONSTRUCTIONS[l.construction])),
          aEcrire(`Groupe mis en relief à la ligne ${numero} :`, enc.relief),
        ],
        {
          prompt: 'Lis le texte. Donne la construction de chaque ligne, puis écris le groupe demandé.',
          figure: texte(lignes.map((l) => l.texte)),
          hint: 'Une ligne suit l’ordre habituel des mots.',
          etapes: bullesLignes(
            lignes.map((l) => RAISON_CONSTRUCTION[l.construction]),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 3. Subordonnées circonstancielles ─────────────────────────

const NOMS_VALEUR = VALEURS.map((v) => NOM_VALEUR[v]);
const POURQUOI_NOM: Readonly<Record<string, string>> = Object.fromEntries(
  VALEURS.map((v) => [NOM_VALEUR[v], POURQUOI_VALEUR[v]]),
);
const COMPLETIVE = 'complétive';
const QUESTION_VALEUR: Readonly<Record<Valeur, string>> = {
  temps: 'répond à « quand ? »',
  cause: 'répond à « pourquoi ? »',
  but: 'dit ce qu’on veut obtenir',
  condition: 'pose une condition',
  concession: 'annonce un obstacle qui n’empêche rien',
};

/** Le mot subordonnant ne contient pas le nom de l'idée (« à condition que » donnerait la réponse). */
const sansIndice = (c: { mot: string; valeur: Valeur }) => !c.mot.includes(c.valeur);

function circonstancielleDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const c = rng.pick(CIRCONSTANCIELLES);
      return qcm(
        rng,
        c.sub,
        [
          [c.principale, 'C’est la principale : elle ne dépend d’aucune autre proposition.'],
          [c.sub.slice(c.mot.length).trim(), 'Garde le mot subordonnant : il fait partie de la subordonnée.'],
        ],
        {
          prompt: `Choisis la subordonnée circonstancielle de « ${c.phrase} »`,
          hint: 'Elle commence par un mot subordonnant et complète la principale.',
          etapes: [`Repère le mot subordonnant : « ${c.mot} ».`, 'Prends ce mot et tout ce qui dépend de son verbe.'],
        },
      );
    }
    case 2: {
      const c = rng.pick(CIRCONSTANCIELLES.filter((x) => !x.rare));
      return choisirValeur(
        rng,
        NOM_VALEUR[c.valeur],
        { valeurs: NOMS_VALEUR, pourquoi: POURQUOI_NOM, nombre: 3 },
        {
          prompt: `Quelle idée la subordonnée « ${c.sub} » exprime-t-elle ?`,
          figure: texte([c.phrase]),
          hint: 'Pose une question à la principale : quand ? pourquoi ? pour quoi faire ?',
          etapes: [`Repère le mot subordonnant : « ${c.mot} ».`, 'Cherche à quelle question la subordonnée répond.'],
        },
      );
    }
    case 3: {
      const c = rng.pick(CIRCONSTANCIELLES);
      return saisie(
        ecritures(c.mot),
        [
          [at(c.principale.split(' '), 0), 'Ce mot appartient à la principale.'],
          [c.valeur, 'C’est l’idée exprimée, pas le mot qui introduit la subordonnée.'],
        ],
        {
          prompt: 'Écris le mot, ou le groupe de mots, qui introduit la subordonnée circonstancielle.',
          figure: texte([c.phrase]),
          hint: 'Il ouvre la subordonnée et la relie à la principale.',
          etapes: [
            'Cherche le verbe de la subordonnée, qui a son propre sujet.',
            'Prends le mot qui précède ce sujet et relie les deux propositions.',
          ],
        },
      );
    }
    case 4: {
      const c = rng.pick(CIRCONSTANCIELLES.filter((x) => x.rare && sansIndice(x)));
      const autres = pickN(
        rng,
        VALEURS.filter((v) => v !== c.valeur),
        2,
      );
      return saisie(
        [...ECRITURES_VALEUR[c.valeur]],
        autres.map((v) => [at(ECRITURES_VALEUR[v], 0), POURQUOI_VALEUR[v]] as const),
        {
          prompt: `Écris l’idée exprimée par la subordonnée « ${c.sub} ».`,
          figure: texte([c.phrase]),
          hint: 'Repère le mot subordonnant, puis cherche à quelle question la subordonnée répond.',
          etapes: [
            `Repère le mot subordonnant : « ${c.mot} ».`,
            `Demande-toi ce que la subordonnée apporte à la principale « ${c.principale} ».`,
          ],
        },
      );
    }
    default: {
      const trois = pickN(rng, VALEURS, 3);
      const items = trois.map((v) => rng.pick(CIRCONSTANCIELLES.filter((c) => c.valeur === v && sansIndice(c))));
      const completive = rng.pick(COMPLETIVES_CIRC);
      const lignes = rng.shuffle([
        ...items.map((c) => ({
          texte: c.phrase,
          reponse: c.valeur,
          raison: `« ${c.mot} » : la subordonnée ${QUESTION_VALEUR[c.valeur]}`,
        })),
        {
          texte: completive,
          reponse: COMPLETIVE,
          raison: '« que » complète le verbe : ce n’est pas une circonstancielle',
        },
      ]);
      return completer(
        lignes.map((l, i) => aChoisir(`Ligne ${i + 1} :`, [...VALEURS, COMPLETIVE], l.reponse)),
        {
          prompt: 'Lis le texte. Donne l’idée exprimée par la subordonnée de chaque ligne, ou « complétive ».',
          figure: texte(lignes.map((l) => l.texte)),
          hint: 'Une ligne contient une subordonnée qui n’est pas circonstancielle.',
          etapes: bullesLignes(
            lignes.map((l) => l.raison),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 4. Pronom relatif ─────────────────────────

const etapesRelatif = (antecedent: string, preuve: string) => [
  `Repère le nom que le pronom reprend : « ${antecedent} ».`,
  `Fais le test : ${preuve}`,
];

function pronomRelatifDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const r = rng.pick(RELATIFS_SIMPLES);
      return choisirValeur(
        rng,
        r.pronom,
        { valeurs: SIMPLES, pourquoi: POURQUOI_PRONOM, nombre: level === 1 ? 2 : 3 },
        {
          prompt:
            level === 1
              ? 'Choisis le pronom relatif qui complète la phrase.'
              : 'Quel pronom relatif faut-il écrire à la place de « … » ?',
          figure: texte([r.trou]),
          hint: 'Regarde si le verbe qui suit a déjà son sujet, et cherche une préposition.',
          etapes: etapesRelatif(r.antecedent, r.preuve),
        },
      );
    }
    case 3: {
      const r = rng.pick(RELATIFS_SIMPLES);
      const autres = pickN(
        rng,
        SIMPLES.filter((p) => p !== r.pronom),
        2,
      );
      return saisie(
        [r.pronom],
        autres.map((p) => [p, POURQUOI_PRONOM[p]] as const),
        {
          prompt: 'Écris le pronom relatif qui complète la phrase.',
          figure: texte([r.trou]),
          hint: 'Regarde si le verbe qui suit a déjà son sujet, et cherche une préposition.',
          etapes: etapesRelatif(r.antecedent, r.preuve),
        },
      );
    }
    case 4: {
      const r = rng.pick(RELATIFS_COMPOSES);
      return saisie(
        [r.pronom],
        [
          ['qui', 'Le nom repris est une chose : « qui » après une préposition ne désigne qu’une personne.'],
          ['dont', '« dont » remplace « de » + nom : ici, la préposition est une autre.'],
          ['que', '« que » ne s’emploie jamais après une préposition.'],
        ],
        {
          prompt: 'Écris le pronom relatif composé qui complète la phrase.',
          figure: texte([r.trou]),
          hint: 'Cherche le genre et le nombre du nom repris, puis la préposition.',
          etapes: etapesRelatif(r.antecedent, r.preuve),
        },
      );
    }
    default: {
      const s1 = rng.pick(RELATIFS_SIMPLES);
      const s2 = rng.pick(RELATIFS_SIMPLES.filter((r) => r.pronom !== s1.pronom));
      const simples = [s1, s2];
      const composes = pickN(rng, RELATIFS_COMPOSES, 2);
      const lignes = rng.shuffle([...simples, ...composes]);
      return completer(
        lignes.map((r, i) => aEcrire(`Ligne ${i + 1}, pronom relatif :`, r.pronom)),
        {
          prompt: 'Lis le texte. Écris le pronom relatif qui convient à la place de « … » dans chaque ligne.',
          figure: texte(lignes.map((r) => r.trou)),
          hint: 'Pour chaque ligne, cherche le nom repris et ce que le pronom est dans sa proposition.',
          etapes: bullesLignes(
            lignes.map((r) => `le pronom reprend « ${r.antecedent} »`),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 5. Connecteurs logiques ─────────────────────────

const NOMS_RAPPORT = RAPPORTS.map((r) => NOM_RAPPORT[r]);
const POURQUOI_RAPPORT: Readonly<Record<string, string>> = {
  [NOM_RAPPORT.cause]: 'Ce n’est pas le bon rapport : la cause donne la raison d’un fait.',
  [NOM_RAPPORT.conséquence]: 'Ce n’est pas le bon rapport : la conséquence donne le résultat d’un fait.',
  [NOM_RAPPORT.opposition]: 'Ce n’est pas le bon rapport : l’opposition montre deux idées qui s’opposent.',
  [NOM_RAPPORT.addition]: 'Ce n’est pas le bon rapport : l’addition ajoute une idée de plus.',
  [NOM_RAPPORT.illustration]: 'Ce n’est pas le bon rapport : l’exemple illustre une idée.',
};
const TROUS = ['cause', 'conséquence', 'opposition', 'addition'] as const;

function connecteurDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const rapport = rng.pick(RAPPORTS);
      const autres = pickN(
        rng,
        RAPPORTS.filter((r) => r !== rapport),
        2,
      );
      return qcm(
        rng,
        rng.pick(CONNECTEURS[rapport]),
        autres.map((r) => {
          const mot = rng.pick(CONNECTEURS[r]);
          return [mot, `« ${mot} » exprime ${NOM_RAPPORT[rapportDe(mot)]}.`] as const;
        }),
        {
          prompt: `Choisis le connecteur logique qui exprime ${NOM_RAPPORT[rapport]}.`,
          hint: 'Cherche le mot qui relie deux idées de cette façon.',
          etapes: [
            `Retiens le rapport demandé : ${NOM_RAPPORT[rapport]}.`,
            'Écarte les mots qui expriment un autre rapport.',
          ],
        },
      );
    }
    case 2: {
      const l = rng.pick(LIAISONS);
      return choisirValeur(
        rng,
        NOM_RAPPORT[l.rapport],
        { valeurs: NOMS_RAPPORT, pourquoi: POURQUOI_RAPPORT, nombre: 3 },
        {
          prompt: 'Quel rapport logique le connecteur de cette phrase exprime-t-il ?',
          figure: texte([l.phrase]),
          hint: 'Compare la première idée et la seconde : l’une explique-t-elle, oppose-t-elle, ajoute-t-elle ?',
          etapes: [
            `Repère le connecteur logique : « ${l.mot} ».`,
            'Lis les deux idées qu’il relie et cherche leur lien.',
          ],
        },
      );
    }
    case 3: {
      const l = rng.pick(LIAISONS);
      return saisie(
        ecritures(l.mot),
        [
          [l.rapport, 'C’est le rapport logique, pas le mot qui l’exprime.'],
          [
            premierMot(l.phrase).toLowerCase(),
            'Ce mot n’exprime aucun rapport logique : cherche celui qui relie deux idées.',
          ],
        ],
        {
          prompt: 'Écris le connecteur logique de cette phrase.',
          figure: texte([l.phrase]),
          hint: 'Cherche le mot ou le groupe de mots qui relie les deux idées.',
          etapes: ['Repère les deux idées de la phrase.', 'Cherche le mot ou le groupe de mots placé entre elles.'],
        },
      );
    }
    case 4: {
      const r = rng.pick(TROUS);
      const a = rng.pick(ARTICULATIONS[r]);
      const autres = pickN(
        rng,
        RAPPORTS.filter((x) => x !== r),
        2,
      ).map((x) => at(CONNECTEURS[x], 0));
      return saisie(
        [...ACCEPTES_TROU[r]],
        autres.map(
          (m) => [m, `« ${m} » exprime ${NOM_RAPPORT[rapportDe(m)]} : ce n’est pas le rapport demandé.`] as const,
        ),
        {
          prompt: `Écris un connecteur logique qui exprime ${NOM_RAPPORT[r]}.`,
          figure: texte([`${a.avant} … ${a.apres}`]),
          hint: 'Lis les deux idées : que fait la seconde par rapport à la première ?',
          etapes: [
            `Retiens le rapport demandé : ${NOM_RAPPORT[r]}.`,
            'Choisis un connecteur qui relie les deux idées de cette façon.',
          ],
        },
      );
    }
    default: {
      const rapports = pickN(rng, TROUS, 3);
      const choisis = rapports.map((r) => rng.pick(ARTICULATIONS[r]));
      // Les connecteurs dépendent du texte seul : un même texte pose toujours la même question.
      const rang = choisis.reduce((somme, a, i) => somme + ARTICULATIONS[at(rapports, i)].indexOf(a), 0);
      const connecteurs = TROUS.map((r) => {
        const liste = ACCEPTES_TROU[r].filter((c) => CONNECTEURS[r].includes(c));
        return at(liste, rang % liste.length);
      });
      return completer(
        rapports.map((r, i) => aChoisir(`Trou ${i + 1} :`, connecteurs, at(connecteurs, TROUS.indexOf(r)))),
        {
          prompt: 'Lis le texte. Pour chaque trou, choisis le connecteur logique qui convient.',
          figure: texte(choisis.map((a, i) => `${i + 1}. ${a.avant} … ${a.apres}`)),
          hint: 'Chaque connecteur ne sert qu’à un seul rapport entre les deux idées.',
          etapes: [
            'Lis chaque phrase en entier, avant et après le trou.',
            'Demande-toi si la seconde idée explique, oppose, ajoute ou entraîne la première.',
          ],
        },
      );
    }
  }
}

export const F3_PHRASE_COMPLEXE: readonly Skill[] = [
  notion3e({
    id: 'f3-virgule-point-virgule',
    title: 'La virgule et le point-virgule',
    memo: [
      'La **virgule** sépare les éléments d’une liste, ferme la subordonnée placée avant la principale et encadre une précision.',
      'Le **point-virgule** sépare des propositions liées par une idée, surtout si elles contiennent déjà des virgules.',
      'Une virgule seule ne sépare pas le sujet de son verbe.',
    ],
    faits: faits3e('ponctuation-programme', 'point-virgule', 'apposition-virgules', 'rel-virgules', 'juxtaposition'),
    sens: SENS_PHRASE_COMPLEXE_3E.ponctuation,
    generate: ponctuationDraft,
  }),
  notion3e({
    id: 'f3-phrase-emphatique',
    title: 'La phrase emphatique',
    memo: [
      'Une **phrase emphatique** met un groupe en relief en changeant la construction de la phrase.',
      'Elle encadre le groupe (extraction : « C’est Léa qui chante ») ou le détache et le reprend (détachement : « Cette histoire, je la connais »).',
      'Les deux se combinent : « Ce qui compte, c’est la réussite ».',
    ],
    faits: faits3e('emphatique-programme', 'emphatique-moyens', 'emphatique-latin'),
    sens: SENS_PHRASE_COMPLEXE_3E.emphatique,
    generate: emphatiqueDraft,
  }),
  notion3e({
    id: 'f3-subordonnees-circonstancielles',
    title: 'Les subordonnées circonstancielles',
    memo: [
      'La **subordonnée circonstancielle** a la fonction de complément circonstanciel : elle dit quand, pourquoi, pour quoi faire…',
      'Cinq idées à retenir : le temps, la cause, le but, la condition et la **concession** (ou opposition).',
      'Exemple : « Je sors quand il fait beau » exprime le temps.',
    ],
    faits: faits3e(
      'sub-programme',
      'circ-fonction',
      'conjonction-sens',
      'conjonction-temps',
      'conjonction-cause',
      'conjonction-but',
      'hypothese-mots',
      'condition',
      'concession-mots',
      'concession',
    ),
    sens: SENS_PHRASE_COMPLEXE_3E.circonstancielles,
    generate: circonstancielleDraft,
  }),
  notion3e({
    id: 'f3-pronom-relatif',
    title: 'Le pronom relatif',
    memo: [
      'Le **pronom relatif** reprend un nom, son antécédent, et introduit une relative : qui, que, quoi, dont, où.',
      'Pour choisir, regarde sa fonction : sujet (qui), complément d’objet (que), complément introduit par « de » (dont), lieu ou temps (où).',
      'Après une préposition, on emploie « lequel » et ses formes : « la table sur laquelle ».',
    ],
    faits: faits3e(
      'relatif-programme',
      'pronom-relatif',
      'formes-simples',
      'formes-composees',
      'antecedent',
      'lequel-histoire',
    ),
    sens: SENS_PHRASE_COMPLEXE_3E.pronomRelatif,
    generate: pronomRelatifDraft,
  }),
  notion3e({
    id: 'f3-connecteurs-logiques',
    title: 'Les connecteurs logiques',
    memo: [
      'Un **connecteur logique** relie deux idées et montre leur rapport : cause, conséquence, opposition, addition ou exemple.',
      'Exemples : « car » (cause), « donc » (conséquence), « pourtant » (opposition), « de plus » (addition).',
    ],
    faits: faits3e('connecteurs-programme', 'mais', 'car'),
    sens: SENS_PHRASE_COMPLEXE_3E.connecteurs,
    generate: connecteurDraft,
  }),
];
