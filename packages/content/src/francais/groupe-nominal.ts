import { choice, num, traps as numTraps } from '../build.ts';
import { r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import {
  EPITHETES,
  GROUPES_LONGS,
  GROUPES_PAR_CONSTRUCTION,
  GROUPES_RECIT,
  LIGNES_CONSTRUCTIONS,
  NOM_CONSTRUCTION,
  OBJETS_PRONOMS,
  OBJETS_SIMPLES,
  PAIRES_EPITHETES,
  PRONOMS_OBJETS_GN,
  PRONOMS_SUJETS,
  REPRISES,
  SENS_GN,
  SUJETS_DOUBLES,
  SUJETS_PRONOMS,
  SUJETS_SIMPLES,
  faitGn,
  groupeSujet,
  phraseAvecGroupe,
  phraseAvecPronom,
  sourcesGn,
  texteDe,
  texteGn,
  type Construction,
  type Ligne,
  type ObjetPronom,
  type PhraseGn,
  type PronomObjetGn,
  type PronomSujet,
} from './groupe-nominal.donnees.ts';
import { tolerer } from './lecture-outils.ts';
import { at, avecOuSansPoint, document, pickN, textTraps } from './outils.ts';

/**
 * Chapitre « Le groupe nominal » (CM1). Programme de français du cycle 3 (BO du 17 avril 2025),
 * enseignement de la langue : « Analyser le groupe nominal ».
 */
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), CM1 — « ${faitGn(id).citation} »`;

const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const DEF_DET = 'Le déterminant est le petit mot placé au début du groupe : le, une, ce, mon…';
const DEF_NOM = 'Le nom désigne une personne, un animal ou une chose.';
const DEF_ADJ = 'L’adjectif dit comment est le nom. Il change avec lui en genre et en nombre.';

const WHY_DET_NOM = 'Le déterminant ne fait pas partie du nom noyau : écris le nom seul.';

const whyDet = (det: string) => `« ${det} » est le déterminant : il accompagne le nom.`;
const whyAdj = (adj: string) => `« ${adj} » est un adjectif : il dit comment est le nom.`;
const whyNom = (nom: string) => `« ${nom} » est le nom : il désigne la personne, l’animal ou la chose.`;

const adjectifDe = (p: PhraseGn): string => p.avant ?? p.apres ?? '';

// ───────────────────────── 1. Groupe nominal et nom noyau ─────────────────────────

const adjectifsDe = (p: PhraseGn): string =>
  [p.avant, p.apres]
    .filter(Boolean)
    .map((a) => `« ${a} »`)
    .join(' et ');

function noyauDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick([...SUJETS_SIMPLES, ...OBJETS_SIMPLES]);
      const adj = adjectifDe(p);
      const { answer, traps } = choice(rng, p.nom, [
        { label: p.det, why: whyDet(p.det) },
        { label: adj, why: whyAdj(adj) },
      ]);
      return {
        prompt: `Choisis le nom noyau du groupe « ${texteGn(p)} ».`,
        answer,
        traps,
        hint: 'Cherche le mot qui dit de qui ou de quoi on parle.',
        steps: [
          `Lis le groupe « ${texteGn(p)} ».`,
          'Cherche le mot qui dit de qui ou de quoi on parle.',
          `Écarte « ${p.det} », le déterminant, et « ${adj} », l’adjectif.`,
          `Choisis le nom noyau : **${p.nom}**.`,
        ],
      };
    }
    case 2: {
      const p = rng.pick(SUJETS_SIMPLES);
      const groupe = maj(texteGn(p));
      const sansDet = [p.avant, p.nom, p.apres].filter(Boolean).join(' ');
      const verbe = p.fin.split(' ')[0] ?? p.fin;
      const court = p.avant ? `${maj(p.det)} ${p.avant}` : `${maj(p.det)} ${p.nom}`;
      const { answer, traps } = choice(rng, groupe, [
        { label: sansDet, why: `Il manque le déterminant « ${p.det} » : il fait partie du groupe.` },
        {
          label: court,
          why: p.avant
            ? `Il manque le nom « ${p.nom} » : sans nom, pas de groupe nominal.`
            : `Il manque « ${p.apres} », qui dit comment est le nom.`,
        },
        { label: `${sansDet} ${verbe}`, why: `« ${verbe} » est le verbe : il n’entre pas dans le groupe nominal.` },
      ]);
      return {
        prompt: `Choisis le groupe nominal en entier dans « ${texteDe(p)} »`,
        answer,
        traps,
        hint: 'Trouve le nom, puis prends tous les mots qui vont avec lui.',
        steps: [
          `Cherche le nom noyau : « ${p.nom} ».`,
          `Prends tous les mots qui vont avec lui : « ${p.det} » et ${adjectifsDe(p)}.`,
          `Écarte « ${verbe} » : ce verbe reste hors du groupe.`,
          `Choisis le groupe nominal : **${groupe}**.`,
        ],
      };
    }
    case 3: {
      const p = rng.pick(OBJETS_SIMPLES);
      const adj = adjectifDe(p);
      const accepted = tolerer([p.nom]);
      const verbe = p.debut.split(' ')[1] ?? '';
      return {
        prompt: `Écris le nom noyau du groupe nominal dans : « ${texteDe(p)} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [adj, whyAdj(adj)],
          [p.det, whyDet(p.det)],
          [verbe, `« ${verbe} » est le verbe : il dit ce qu’on fait.`],
          [`${p.det} ${p.nom}`, WHY_DET_NOM],
          [texteGn(p), 'Tu as écrit tout le groupe. Garde seulement le nom principal.'],
        ]),
        hint: 'Repère le groupe après le verbe. De quoi parle-t-il ?',
        steps: [
          `Repère le groupe nominal : « ${texteGn(p)} ».`,
          `Écarte « ${p.det} », le déterminant, et « ${adj} », l’adjectif.`,
          'Vérifie que le mot restant dit de quoi on parle.',
          `Écris le nom noyau : **${p.nom}**.`,
        ],
      };
    }
    case 4: {
      const p = rng.pick(GROUPES_LONGS);
      const accepted = tolerer([p.nom]);
      const autre: (readonly [string, Rich])[] = p.autre
        ? [p.autre.nom, `${p.autre.det} ${p.autre.nom}`].map((t) => [
            t,
            `« ${p.autre?.det} ${p.autre?.nom} » est un autre groupe nominal, sans adjectif : cherche celui qui en a deux.`,
          ])
        : [];
      return {
        prompt: `Écris le nom noyau du groupe nominal qui a deux adjectifs : « ${texteDe(p)} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [p.avant ?? '', whyAdj(p.avant ?? '')],
          [p.apres ?? '', whyAdj(p.apres ?? '')],
          [p.det, whyDet(p.det)],
          [`${p.det} ${p.nom}`, WHY_DET_NOM],
          ...autre,
        ]),
        hint: 'Trouve les deux mots qui disent comment c’est. Quel nom décrivent-ils ?',
        steps: [
          `Cherche les deux adjectifs : ${adjectifsDe(p)}.`,
          `Repère leur groupe : « ${texteGn(p)} ».`,
          `Enlève « ${p.det} » et les deux adjectifs.`,
          `Écris le nom noyau : **${p.nom}**.`,
        ],
      };
    }
    default: {
      const lignes = pickN(rng, GROUPES_RECIT, 3);
      return {
        prompt: 'Lis les phrases. Sur chaque ligne, écris le nom noyau du groupe avec adjectif.',
        figure: document('Trois phrases', lignes.map(texteDe)),
        answer: {
          kind: 'cloze',
          parts: ['Ligne 1 : ', '. Ligne 2 : ', '. Ligne 3 : ', '.'],
          blanks: lignes.map((p) => ({ mode: 'text' as const, accepted: tolerer([p.nom]) })),
        },
        hint: 'Chaque ligne a deux groupes. Cherche d’abord l’adjectif.',
        steps: [
          'Cherche sur chaque ligne le mot qui dit comment est un nom.',
          `Relève ces groupes : ${lignes.map((p) => `« ${texteGn(p)} »`).join(', ')}.`,
          'Garde dans chaque groupe le nom, sans déterminant ni adjectif.',
          `Écris les noms noyaux : **${lignes.map((p) => p.nom).join(', ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 2. Déterminant + nom + adjectif ─────────────────────────

type Place = 'déterminant' | 'nom' | 'adjectif';
const DEF_PLACE: Record<Place, string> = { déterminant: DEF_DET, nom: DEF_NOM, adjectif: DEF_ADJ };
const AVEC_ARTICLE: Record<Place, string> = {
  déterminant: 'le déterminant',
  nom: 'le nom',
  adjectif: 'l’adjectif',
};
const PLACES: readonly Place[] = ['déterminant', 'nom', 'adjectif'];

/** Comment trouver chaque mot du groupe. */
const CHERCHE: Record<Place, string> = {
  déterminant: 'Repère le petit mot placé au début du groupe.',
  nom: 'Cherche le mot qui désigne la chose, l’animal ou la personne.',
  adjectif: 'Cherche le mot qui dit comment est le nom.',
};

/** Vérification sur l’exemple. */
const verifie = (p: PhraseGn, place: Place): string =>
  ({
    déterminant: `Vérifie que « ${p.det} » ouvre le groupe, avant « ${p.nom} ».`,
    nom: `Vérifie qu’on peut dire « ${p.det} ${p.nom} ».`,
    adjectif: `Vérifie que « ${adjectifDe(p)} » décrit « ${p.nom} ».`,
  })[place];

/** « un » : déterminant, « cahier » : nom… pour un groupe d’une construction donnée. */
const natures = (groupe: string, c: Construction): string => {
  const places = NOM_CONSTRUCTION[c].split(' + ');
  return `${groupe
    .split(' ')
    .map((mot, i) => `« ${mot} » : ${at(places, i)}`)
    .join(', ')}.`;
};

const motDe = (p: PhraseGn, place: Place): string =>
  place === 'déterminant' ? p.det : place === 'nom' ? p.nom : adjectifDe(p);

function compositionDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick([...SUJETS_SIMPLES, ...OBJETS_SIMPLES]);
      const place = rng.pick(PLACES);
      const mot = motDe(p, place);
      const { answer, traps } = choice(
        rng,
        place,
        PLACES.filter((x) => x !== place).map((x) => ({
          label: x,
          why: `${DEF_PLACE[x]} Ce n’est pas le cas de « ${mot} ».`,
        })),
      );
      return {
        prompt: `Choisis la nature du mot « ${mot} » dans « ${texteGn(p)} ».`,
        answer,
        traps,
        hint: 'Ce mot annonce le nom, désigne la chose ou dit comment elle est ?',
        steps: [
          `Regarde le mot « ${mot} » dans « ${texteGn(p)} ».`,
          CHERCHE[place],
          verifie(p, place),
          `Choisis sa nature : **${place}**.`,
        ],
      };
    }
    case 2: {
      const toutes: readonly Construction[] = ['dn', 'dan', 'dna', 'dana'];
      const voulue = rng.pick(toutes);
      const bon = rng.pick(GROUPES_PAR_CONSTRUCTION[voulue]);
      const { answer, traps } = choice(
        rng,
        bon,
        toutes
          .filter((c) => c !== voulue)
          .map((c) => ({
            label: rng.pick(GROUPES_PAR_CONSTRUCTION[c]),
            why: `Ce groupe est construit ainsi : ${NOM_CONSTRUCTION[c]}.`,
          })),
      );
      return {
        prompt: `Choisis le groupe construit ainsi : ${NOM_CONSTRUCTION[voulue]}.`,
        answer,
        traps,
        hint: 'Compte les mots, puis regarde où se place l’adjectif.',
        steps: [
          `Compte les mots demandés : ${NOM_CONSTRUCTION[voulue]}.`,
          `Observe « ${bon} » et nomme chaque mot.`,
          `Vérifie l’ordre : ${natures(bon, voulue)}`,
          `Choisis le groupe **${bon}**.`,
        ],
      };
    }
    case 3: {
      const p = rng.pick([...OBJETS_SIMPLES, ...SUJETS_SIMPLES]);
      const place = rng.pick(PLACES);
      const mot = motDe(p, place);
      const accepted = tolerer([mot]);
      return {
        prompt: `Écris ${AVEC_ARTICLE[place]} du groupe nominal dans : « ${texteDe(p)} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(
          accepted,
          PLACES.filter((x) => x !== place).map((x) => [motDe(p, x), `${DEF_PLACE[x]} On te demande autre chose.`]),
        ),
        hint: 'Trouve d’abord le groupe nominal, puis regarde chaque mot.',
        steps: [
          `Repère le groupe nominal : « ${texteGn(p)} ».`,
          CHERCHE[place],
          verifie(p, place),
          `Écris ce mot : **${mot}**.`,
        ],
      };
    }
    case 4: {
      const p = rng.pick(GROUPES_LONGS);
      const adj1 = p.avant ?? '';
      const adj2 = p.apres ?? '';
      return {
        prompt: `Lis : « ${texteDe(p)} » Trouve le groupe qui a deux adjectifs. Écris chacun de ses mots.`,
        answer: {
          kind: 'cloze',
          parts: ['Déterminant : ', '. Nom : ', '. Adjectif avant le nom : ', '. Adjectif après le nom : ', '.'],
          blanks: [p.det, p.nom, adj1, adj2].map((mot) => ({ mode: 'text' as const, accepted: tolerer([mot]) })),
        },
        hint: 'Commence par le nom : quel mot désigne la chose ou l’animal ?',
        steps: [
          `Repère le groupe à deux adjectifs : « ${texteGn(p)} ».`,
          `Cherche d’abord le nom : « ${p.nom} ».`,
          `Place « ${p.det} » comme déterminant : il ouvre le groupe.`,
          `Écris dans l’ordre des trous : **${p.det}**, **${p.nom}**, **${adj1}**, **${adj2}**.`,
        ],
      };
    }
    default: {
      const voulue = rng.pick<Construction>(['dn', 'dan', 'dna']);
      const avec = (l: Ligne) => l[1].some(([, c]) => c === voulue);
      const premiere = rng.pick(LIGNES_CONSTRUCTIONS.filter(avec));
      const lignes = rng.shuffle([
        premiere,
        ...pickN(
          rng,
          LIGNES_CONSTRUCTIONS.filter((l) => l !== premiere),
          4,
        ),
      ]);
      const groupes = lignes.flatMap(([, g]) => g);
      const bons = groupes.filter(([, c]) => c === voulue);
      const k = bons.length;
      return {
        prompt: `Lis le texte. Compte les groupes nominaux construits ainsi : ${NOM_CONSTRUCTION[voulue]}.`,
        figure: document(
          'Cinq phrases',
          lignes.map(([t]) => t),
        ),
        answer: num(k),
        traps: numTraps(r(k), [
          [groupes.length, 'Tu as compté tous les groupes nominaux. Garde seulement la construction demandée.'],
          [groupes.length - k, 'Tu as compté les autres groupes. Relis la construction demandée.'],
          [k + 1, 'Tu en as un de trop : vérifie la place de chaque adjectif.'],
        ]),
        hint: 'Une phrase peut avoir deux groupes nominaux. Vérifie chaque groupe.',
        steps: [
          'Repère tous les groupes nominaux, ligne par ligne.',
          `Garde seulement la construction : ${NOM_CONSTRUCTION[voulue]}.`,
          `Relève les groupes gardés : ${bons.map(([g]) => `« ${g} »`).join(', ')}.`,
          `Compte ces groupes : **${k}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 3. L'adjectif épithète ─────────────────────────

function epitheteDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const e = rng.pick(EPITHETES);
      const { answer, traps } = choice(rng, e.adjectif, [
        { label: e.nom, why: whyNom(e.nom) },
        { label: e.verbe, why: `« ${e.verbe} » est le verbe : il change avec le temps.` },
      ]);
      return {
        prompt: `Choisis l’adjectif épithète dans : « ${e.texte} »`,
        answer,
        traps,
        hint: 'Cherche le mot qui dit comment est un nom, juste à côté de lui.',
        steps: [
          `Repère le nom « ${e.nom} » dans la phrase.`,
          'Cherche à côté de lui le mot qui dit comment il est.',
          'Vérifie qu’aucun verbe ne les sépare.',
          `Choisis l’adjectif épithète : **${e.adjectif}**.`,
        ],
      };
    }
    case 2: {
      const e = rng.pick(PAIRES_EPITHETES);
      const i = rng.int(0, 1);
      const nom = at(e.noms, i);
      const adjectif = at(e.adjectifs, i);
      const autreNom = at(e.noms, 1 - i);
      const autre = at(e.adjectifs, 1 - i);
      const { answer, traps } = choice(rng, adjectif, [
        { label: autre, why: `« ${autre} » est l’épithète du nom « ${autreNom} », pas du nom « ${nom} ».` },
        { label: nom, why: whyNom(nom) },
        { label: e.verbe, why: `« ${e.verbe} » est le verbe : il change avec le temps.` },
      ]);
      return {
        prompt: `Choisis l’adjectif épithète du nom « ${nom} » dans : « ${e.texte} »`,
        answer,
        traps,
        hint: `Il y a deux adjectifs. Lequel est placé près de « ${nom} » ?`,
        steps: [
          `Repère le nom « ${nom} » dans la phrase.`,
          'Cherche juste à côté de lui le mot qui dit comment il est.',
          `Écarte « ${autre} » : il décrit « ${autreNom} ».`,
          `Choisis l’adjectif épithète : **${adjectif}**.`,
        ],
      };
    }
    case 3: {
      const e = rng.pick(EPITHETES);
      const accepted = tolerer([e.adjectif]);
      return {
        prompt: `Écris l’adjectif épithète du nom « ${e.nom} » dans : « ${e.texte} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [e.nom, whyNom(e.nom)],
          [e.verbe, `« ${e.verbe} » est le verbe : il change avec le temps.`],
          [`${e.adjectif} ${e.nom}`, 'Écris seulement l’adjectif, sans le nom.'],
          [`${e.nom} ${e.adjectif}`, 'Écris seulement l’adjectif, sans le nom.'],
        ]),
        hint: `Quel mot décrit le nom « ${e.nom} » ?`,
        steps: [
          `Repère le nom « ${e.nom} ».`,
          'Cherche près de lui le mot qui dit comment il est.',
          `Écris l’adjectif épithète : **${e.adjectif}**.`,
        ],
      };
    }
    case 4: {
      const p = rng.pick(GROUPES_LONGS);
      const adj1 = p.avant ?? '';
      const adj2 = p.apres ?? '';
      return {
        prompt: `Lis : « ${texteDe(p)} » Écris les deux adjectifs épithètes du nom « ${p.nom} ».`,
        answer: {
          kind: 'cloze',
          parts: ['Avant le nom : ', '. Après le nom : ', '.'],
          blanks: [adj1, adj2].map((mot) => ({ mode: 'text' as const, accepted: tolerer([mot]) })),
        },
        hint: 'Un nom peut avoir deux épithètes. Regarde de chaque côté du nom.',
        steps: [
          `Repère le groupe du nom : « ${texteGn(p)} ».`,
          `Cherche avant « ${p.nom} » un mot qui décrit ce nom.`,
          `Cherche après « ${p.nom} » un second mot qui décrit ce nom.`,
          `Écris les deux adjectifs épithètes : **${adj1}**, **${adj2}**.`,
        ],
      };
    }
    default: {
      const lignes = pickN(rng, PAIRES_EPITHETES, 3);
      return {
        prompt: 'Lis le texte. Sur chaque ligne, écris les deux adjectifs épithètes, dans l’ordre de lecture.',
        figure: document(
          'Trois phrases',
          lignes.map((e) => e.texte),
        ),
        answer: {
          kind: 'cloze',
          parts: ['Ligne 1 : ', ' et ', '. Ligne 2 : ', ' et ', '. Ligne 3 : ', ' et ', '.'],
          blanks: lignes.flatMap((e) =>
            e.adjectifs.map((mot) => ({ mode: 'text' as const, accepted: tolerer([mot]) })),
          ),
        },
        hint: 'Chaque ligne a deux noms. Chacun a son épithète.',
        steps: [
          `Repère les noms : ${lignes
            .flatMap((e) => e.noms)
            .map((n) => `« ${n} »`)
            .join(', ')}.`,
          'Cherche près de chaque nom le mot qui dit comment il est.',
          `Écris les adjectifs épithètes : **${lignes.map((e) => e.adjectifs.join(' et ')).join(', puis ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 4. Remplacer un groupe nominal par un pronom ─────────────────────────

const ACCORD_SUJET: Record<PronomSujet, string> = {
  il: 'masculin singulier',
  elle: 'féminin singulier',
  ils: 'masculin pluriel',
  elles: 'féminin pluriel',
};

/** Genre et nombre du groupe repris par « le », « la » ou « les » (niveau 5). */
const ACCORD_REPRISE = { le: 'masculin singulier', la: 'féminin singulier', les: 'pluriel' } as const;

/** La bulle qui fait choisir le pronom complément. */
const CHOIX_OBJET: Record<PronomObjetGn, string> = {
  le: 'Choisis « le » : aucun « à », nom masculin singulier.',
  la: 'Choisis « la » : aucun « à », nom féminin singulier.',
  les: 'Choisis « les » : aucun « à », nom pluriel.',
  lui: 'Choisis « lui » : « à » ou « au », puis une seule personne.',
  leur: 'Choisis « leur » : « à » ou « aux », puis plusieurs personnes.',
};

const whyObjet = (o: Pick<ObjetPronom, 'groupe'>) =>
  /^(à|au|aux) /.test(o.groupe)
    ? `« ${o.groupe} » désigne des personnes et commence par « à », « au » ou « aux » : on le remplace par « lui » (une seule personne) ou « leur » (plusieurs).`
    : `« ${o.groupe} » complète le verbe sans « à » : on le remplace par « le », « la » ou « les ».`;

/** Bonne famille (« le, la, les ») mais mauvais genre ou nombre : on le dit ; sinon, on rappelle la règle. */
const whyMauvaisObjet = (o: ObjetPronom, p: string): string => {
  const directs = ['le', 'la', 'les'];
  return directs.includes(o.pronom) && directs.includes(p)
    ? `« ${p} » n’a pas le bon genre ou le bon nombre : regarde le nom dans « ${o.groupe} ».`
    : whyObjet(o);
};

/** Chaque piège écrit vaut avec et sans point final. */
const pieges = (list: readonly (readonly [string, Rich])[]): (readonly [string, Rich])[] =>
  list.flatMap(([text, why]) => avecOuSansPoint(text).map((t) => [t, why] as const));

/** Une phrase écrite avec ou sans point final, avec ou sans accents. */
const phraseSaisie = (phrase: string): string[] => tolerer(avecOuSansPoint(phrase));

function pronomDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const s = rng.pick(SUJETS_PRONOMS);
      const groupe = groupeSujet(s);
      const { answer, traps } = choice(
        rng,
        s.pronom,
        pickN(
          rng,
          PRONOMS_SUJETS.filter((x) => x !== s.pronom),
          2,
        ).map((x) => ({ label: x, why: `« ${x} » n’a pas le même genre ou le même nombre que « ${groupe} ».` })),
      );
      return {
        prompt: `Choisis le pronom qui remplace « ${groupe} » dans : « ${groupe} ${s.suite}. »`,
        answer,
        traps,
        hint: 'Le groupe est-il masculin ou féminin ? Y en a-t-il un ou plusieurs ?',
        steps: [
          `Repère le nom noyau : « ${s.nom} ».`,
          `Donne son genre et son nombre : ${ACCORD_SUJET[s.pronom]}.`,
          `Remplace tout le groupe « ${groupe} ».`,
          `Choisis le pronom : **${s.pronom}**.`,
        ],
      };
    }
    case 2: {
      const s = rng.pick(SUJETS_PRONOMS);
      const groupe = groupeSujet(s);
      const bon = `${maj(s.pronom)} ${s.suite}.`;
      const autreGenre = ({ il: 'elle', elle: 'il', ils: 'elles', elles: 'ils' } as const)[s.pronom];
      const autreNombre = ({ il: 'ils', ils: 'il', elle: 'elles', elles: 'elle' } as const)[s.pronom];
      const { answer, traps } = choice(rng, bon, [
        {
          label: `${s.debut} ${s.pronom} ${s.suite}.`,
          why: 'Le pronom remplace tout le groupe : le déterminant et l’adjectif partent aussi.',
        },
        { label: `${maj(autreGenre)} ${s.suite}.`, why: `Regarde le genre du nom « ${s.nom} ».` },
        { label: `${maj(autreNombre)} ${s.autreNombre}.`, why: `Regarde le nombre du nom « ${s.nom} ».` },
      ]);
      return {
        prompt: `Choisis la phrase où un pronom remplace bien « ${groupe} » : « ${groupe} ${s.suite}. »`,
        answer,
        traps,
        hint: 'Le pronom prend la place du groupe entier. Garde le même genre et le même nombre.',
        steps: [
          `Repère le nom « ${s.nom} » : ${ACCORD_SUJET[s.pronom]}.`,
          `Enlève tout le groupe « ${groupe} ».`,
          `Mets « ${s.pronom} » à sa place.`,
          `Choisis la phrase : **${bon}**`,
        ],
      };
    }
    case 3: {
      const double = rng.int(0, 3) === 0;
      const s = rng.pick(SUJETS_PRONOMS);
      const d = rng.pick(SUJETS_DOUBLES);
      const { groupe, suite, pronom } = double ? d : { groupe: groupeSujet(s), suite: s.suite, pronom: s.pronom };
      const bon = `${maj(pronom)} ${suite}.`;
      const accepted = phraseSaisie(bon);
      const faux = PRONOMS_SUJETS.map(
        (x) => [`${maj(x)} ${suite}.`, `« ${x} » n’a pas le bon genre ou le bon nombre.`] as const,
      );
      return {
        prompt: `Écris à nouveau la phrase en remplaçant « ${groupe} » par un pronom : « ${groupe} ${suite}. »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(
          accepted,
          pieges([
            ...faux,
            [`${groupe} ${pronom} ${suite}.`, 'Tu as gardé le groupe et ajouté un pronom. Le pronom prend sa place.'],
          ]),
        ),
        hint: 'Compte les personnes ou les choses, regarde leur genre, puis remplace tout le groupe.',
        steps: double
          ? [
              'Compte les noms réunis par « et » : deux, donc un pluriel.',
              pronom === 'ils'
                ? 'Regarde leur genre : un nom masculin suffit pour « ils ».'
                : 'Regarde leur genre : deux noms féminins donnent « elles ».',
              `Remplace tout le groupe « ${groupe} ».`,
              `Écris la phrase : **${bon}**`,
            ]
          : [
              `Repère le nom « ${s.nom} » : ${ACCORD_SUJET[s.pronom]}.`,
              `Remplace tout le groupe « ${groupe} » par « ${pronom} ».`,
              `Écris la phrase : **${bon}**`,
            ],
      };
    }
    case 4: {
      const o = rng.pick(OBJETS_PRONOMS);
      const bon = phraseAvecPronom(o);
      const accepted = phraseSaisie(bon);
      return {
        prompt: `Écris à nouveau la phrase en remplaçant « ${o.groupe} » par un pronom : « ${phraseAvecGroupe(o)} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(
          accepted,
          pieges([
            [`${o.sujet} ${o.verbe} ${o.pronom}.`, 'Ici, le pronom complément se place avant le verbe.'],
            ...PRONOMS_OBJETS_GN.map((p) => [phraseAvecPronom(o, p), whyMauvaisObjet(o, p)] as const),
          ]),
        ),
        hint: 'Regarde si le groupe commence par « à », « au » ou « aux ».',
        steps: [
          `Repère le groupe après le verbe : « ${o.groupe} ».`,
          CHOIX_OBJET[o.pronom],
          `Place ce pronom juste avant le verbe « ${o.verbe} ».`,
          `Écris la phrase : **${bon}**`,
        ],
      };
    }
    default: {
      const x = rng.pick(REPRISES);
      const ligne1 = `${x.sujet} ${x.premier} ${x.groupe}.`;
      const ligne2 = `${x.sujet} ${x.verbe} ${x.reprise}.`;
      const bon = `${maj(x.pronomSujet)} ${x.pronom} ${x.verbe}.`;
      const accepted = phraseSaisie(bon);
      return {
        prompt: 'Lis ce récit qui se répète. Réécris la ligne 2 avec deux pronoms.',
        figure: document('Un petit récit', [ligne1, ligne2]),
        answer: { kind: 'text', accepted },
        traps: textTraps(
          accepted,
          pieges([
            [`${maj(x.pronomSujet)} ${x.verbe} ${x.reprise}.`, 'Le groupe sujet est remplacé, mais pas le complément.'],
            [`${x.sujet} ${x.pronom} ${x.verbe}.`, 'Le complément est remplacé, mais pas le groupe sujet.'],
            [`${maj(x.pronomSujet)} ${x.verbe} ${x.pronom}.`, 'Le pronom complément se place avant le verbe.'],
          ]),
        ),
        hint: 'Remplace d’abord le groupe du début, puis le groupe après le verbe.',
        steps: [
          `Remplace « ${x.sujet} », ${ACCORD_SUJET[x.pronomSujet]}, par « ${x.pronomSujet} ».`,
          `Remplace « ${x.reprise} », ${ACCORD_REPRISE[x.pronom]}, par « ${x.pronom} ».`,
          `Place « ${x.pronom} » devant le verbe « ${x.verbe} ».`,
          `Écris la ligne 2 : **${bon}**`,
        ],
      };
    }
  }
}

// ───────────────────────── Notions du chapitre ─────────────────────────

interface Notion {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly string[];
  readonly factId: string;
  readonly faits: readonly string[];
  readonly sens: Sens;
  readonly generate: Skill['generate'];
}

const skill = (n: Notion): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 2,
  sens: [n.sens],
  lesson: {
    memo: n.memo,
    source: programme(n.factId),
    sources: [...new Set([...sourcesGn(n.factId, ...n.faits), n.sens.source])],
  },
  generate: n.generate,
});

export const FCM1_GROUPE_NOMINAL: readonly Skill[] = [
  skill({
    id: 'fcm1-gn-noyau',
    title: 'Le groupe nominal et son nom noyau',
    memo: [
      'Un **groupe nominal** réunit un nom et les mots qui l’accompagnent.',
      'Cherche le **nom noyau** : il dit de qui ou de quoi on parle.',
      'Exemple : dans « le petit chien », le noyau est « chien ».',
    ],
    factId: 'noyau',
    faits: ['elements', 'groupe-nominal'],
    sens: SENS_GN.noyau,
    generate: noyauDraft,
  }),
  skill({
    id: 'fcm1-gn-composition',
    title: 'Déterminant, nom et adjectif',
    memo: [
      'Repère le **déterminant** au début : « un » dans « un chat noir ».',
      'Trouve le **nom** « chat » et l’**adjectif** « noir », qui dit comment il est.',
      'L’adjectif se place avant ou après le nom : « un petit chat noir ».',
    ],
    factId: 'elements',
    faits: ['groupe-nominal', 'determinant', 'adjectif'],
    sens: SENS_GN.composition,
    generate: compositionDraft,
  }),
  skill({
    id: 'fcm1-adjectif-epithete',
    title: 'L’adjectif épithète',
    memo: [
      'L’**adjectif épithète** est placé près du nom, dans son groupe : « un chien noir ».',
      'Il se met avant ou après le nom : « un petit chien noir » a deux épithètes.',
      'Aucun verbe ne le sépare de son nom.',
    ],
    factId: 'epithete',
    faits: ['joint', 'adjectif'],
    sens: SENS_GN.epithete,
    generate: epitheteDraft,
  }),
  skill({
    id: 'fcm1-gn-pronom',
    title: 'Remplacer un groupe nominal par un pronom',
    memo: [
      'Un **pronom** remplace tout un groupe nominal : « La fille chante » devient « Elle chante ».',
      'Sujet : choisis il, elle, ils, elles ; masculin et féminin ensemble donnent « ils ».',
      'Complément : devant le verbe, mets le, la, les ; lui, leur pour « à quelqu’un ».',
    ],
    factId: 'remplacer-sujet',
    faits: ['remplacer-objet', 'pronom', 'ils', 'le', 'lui'],
    sens: SENS_GN.pronom,
    generate: pronomDraft,
  }),
];
