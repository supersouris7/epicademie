import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import { aEcrire, completer, ecritures, qcm, saisie, texte } from './grammaire-5e-outils.ts';
import { notion4e } from './grammaire-4e-outils.ts';
import { at, pickN } from './outils.ts';
import {
  ANTECEDENTS,
  ANTECEDENTS_DIFFICILES,
  DETERMINANTS,
  GROUPES,
  PARTICIPES_PRON,
  PERSONNE_PRONOM,
  PRONOMINALES,
  SENS_ACCORDS_4E,
  SUJETS,
  VERBES_ACCORD,
  VERBES_RELATIF,
  adjAu,
  detAu,
  faitsAccords4e,
  groupeAccorde,
  nomAu,
  participeAttendu,
  type Antecedent,
  type Groupe,
  type NomDeterminant,
  type Pronom,
  type Pronominale,
  type Rang,
  type Regle,
  type Sujet,
  type VerbeAccord,
} from './accords-4e.donnees.ts';

/**
 * Chapitre « Les accords » (4e). Programme de français du cycle 4 (BO n° 10 de 2026), quatrième :
 * « Savoir accorder les mots dans la phrase et expliquer ses choix ».
 */

// ───────────────────────── 1. Groupe nominal avec déterminant indéfini ─────────────────────────

const NOMS_DET = Object.keys(DETERMINANTS) as NomDeterminant[];
const SINGULIERS: readonly NomDeterminant[] = ['chaque', 'aucun'];
const PLURIELS: readonly NomDeterminant[] = ['plusieurs', 'certains', 'quelques'];

const autreNombre = (n: 'sg' | 'pl') => (n === 'sg' ? 'pl' : 'sg');
const autreGenre = (g: 'm' | 'f') => (g === 'm' ? 'f' : 'm');

const REGLE_NOMBRE = {
  sg: '« chaque » et « aucun » demandent un groupe au singulier.',
  pl: '« plusieurs », « certains » et « quelques » demandent un groupe au pluriel.',
} as const;

/** Groupes mal accordés : mauvais genre ou mauvais nombre d'un seul mot. */
function fauxGroupes(d: NomDeterminant, g: Groupe): (readonly [string, string])[] {
  const n = DETERMINANTS[d].nombre;
  const det = detAu(d, g.genre);
  const nom = nomAu(g, n);
  const adj = adjAu(g, g.genre, n);
  const bon = `${det} ${nom} ${adj}`;
  const out: (readonly [string, string])[] = [
    [`${det} ${nomAu(g, autreNombre(n))} ${adj}`, REGLE_NOMBRE[n]],
    [`${det} ${nom} ${adjAu(g, g.genre, autreNombre(n))}`, 'L’adjectif prend le même nombre que le nom.'],
    [`${det} ${nom} ${adjAu(g, autreGenre(g.genre), n)}`, 'L’adjectif prend le même genre que le nom.'],
    [`${detAu(d, autreGenre(g.genre))} ${nom} ${adj}`, 'Le déterminant prend le genre du nom.'],
  ];
  return [...new Map(out.filter(([t]) => t !== bon).map((f) => [f[0], f])).values()];
}

const NOM_NOMBRE = { sg: 'singulier', pl: 'pluriel' } as const;

const etapesGroupe = (d: NomDeterminant, g: Groupe) => [
  `Repère « ${detAu(d, g.genre)} » : ce déterminant demande le ${NOM_NOMBRE[DETERMINANTS[d].nombre]}.`,
  `Cherche le genre du nom « ${g.nom[0]} » : ${g.genre === 'm' ? 'masculin' : 'féminin'}.`,
  'Mets le nom puis l’adjectif à ce genre et ce nombre.',
];

function qcmGroupe(rng: Rng, d: NomDeterminant, g: Groupe, nombre: number): QuestionDraft {
  const faux = fauxGroupes(d, g);
  return qcm(rng, groupeAccorde(d, g), pickN(rng, faux, nombre - 1), {
    prompt: `Choisis le groupe bien accordé avec « ${DETERMINANTS[d].m} » et « ${g.nom[0]} ».`,
    hint: 'Vérifie le déterminant, puis le nom, puis l’adjectif.',
    etapes: etapesGroupe(d, g),
  });
}

function indefiniDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return qcmGroupe(rng, rng.pick(['chaque', 'plusieurs'] as const), rng.pick(GROUPES), 3);
    case 2: {
      const d = rng.pick(['certains', 'aucun', 'quelques'] as const);
      // Seuls les noms qui offrent trois erreurs différentes donnent quatre propositions.
      return qcmGroupe(rng, d, rng.pick(GROUPES.filter((x) => fauxGroupes(d, x).length >= 3)), 4);
    }
    case 3: {
      const d = rng.pick(NOMS_DET);
      // L'adjectif à écrire diffère toujours de la forme donnée dans la consigne.
      const g = rng.pick(GROUPES.filter((x) => adjAu(x, x.genre, DETERMINANTS[d].nombre) !== x.adj[0]));
      const n = DETERMINANTS[d].nombre;
      const bon = adjAu(g, g.genre, n);
      const debut = `${detAu(d, g.genre)} ${nomAu(g, n)}`;
      return saisie(
        ecritures(bon),
        [
          [adjAu(g, g.genre, autreNombre(n)), 'L’adjectif prend le même nombre que le nom.'],
          [adjAu(g, autreGenre(g.genre), n), 'L’adjectif prend le même genre que le nom.'],
          [adjAu(g, autreGenre(g.genre), autreNombre(n)), 'Vérifie à la fois le genre et le nombre.'],
        ],
        {
          prompt: `Écris l’adjectif « ${g.adj[0]} » accordé : « ${debut} … »`,
          hint: 'Regarde le nom : masculin ou féminin, un ou plusieurs ?',
          etapes: etapesGroupe(d, g),
        },
      );
    }
    case 4: {
      const g = rng.pick(GROUPES);
      const depart = rng.pick(NOMS_DET);
      const n = DETERMINANTS[depart].nombre;
      const arrivee = rng.pick(n === 'sg' ? PLURIELS : SINGULIERS);
      const nArrivee = DETERMINANTS[arrivee].nombre;
      const det = detAu(arrivee, g.genre);
      return saisie(
        ecritures(groupeAccorde(arrivee, g)),
        [
          [`${det} ${nomAu(g, n)} ${adjAu(g, g.genre, nArrivee)}`, 'Le nom change de nombre avec le déterminant.'],
          [`${det} ${nomAu(g, nArrivee)} ${adjAu(g, g.genre, n)}`, 'L’adjectif change aussi de nombre.'],
          [`${det} ${nomAu(g, n)} ${adjAu(g, g.genre, n)}`, REGLE_NOMBRE[nArrivee]],
        ],
        {
          prompt: `Écris le groupe en remplaçant « ${detAu(depart, g.genre)} » par « ${det} ».`,
          figure: texte([groupeAccorde(depart, g)], 'Le groupe de départ'),
          hint: 'Change le nombre de tous les mots du groupe, sans changer le genre.',
          etapes: [
            `Regarde si « ${det} » demande le singulier ou le pluriel.`,
            `Mets le nom « ${g.nom[0]} » à ce nombre.`,
            'Regarde enfin ce nom pour accorder l’adjectif.',
          ],
        },
      );
    }
    default: {
      const [a, b] = pickN(rng, GROUPES, 2) as [Groupe, Groupe];
      const d1 = rng.pick(PLURIELS);
      const d2 = rng.pick(SINGULIERS);
      const phrase2 = d2 === 'aucun' ? 'On n’oublie ' : 'On observe ';
      const lignes = [
        { d: d1, g: a, debut: 'On remarque ' },
        { d: d2, g: b, debut: phrase2 },
      ];
      return completer(
        lignes.flatMap(({ d, g }, i) => {
          const n = DETERMINANTS[d].nombre;
          return [
            aEcrire(`Ligne ${i + 1}, nom :`, nomAu(g, n)),
            aEcrire(`Ligne ${i + 1}, adjectif :`, adjAu(g, g.genre, n)),
          ];
        }),
        {
          prompt: 'Lis le texte. Écris le nom puis l’adjectif de chaque ligne, bien accordés.',
          figure: texte(
            lignes.map(({ d, g, debut }) => `${debut}${detAu(d, g.genre)} … (${g.nom[0]}) … (${g.adj[0]}).`),
          ),
          hint: 'Chaque déterminant annonce le nombre de son groupe.',
          etapes: [
            `Cherche le nombre voulu par « ${detAu(d1, a.genre)} » : accorde les deux mots.`,
            `Cherche le nombre voulu par « ${detAu(d2, b.genre)} » : accorde les deux mots.`,
          ],
        },
      );
    }
  }
}

// ───────────────────────── 2. Sujet de plusieurs personnes ─────────────────────────

const PRONOMS: readonly Pronom[] = ['nous', 'vous', 'ils', 'elles'];
const WHY_PRONOM: Readonly<Record<Pronom, string>> = {
  nous: '« nous » contient la personne qui parle : cherche « moi ».',
  vous: '« vous » contient la personne à qui l’on parle, sans « moi ».',
  ils: '« ils » remplace des personnes dont on parle, avec au moins un masculin.',
  elles: '« elles » remplace uniquement des personnes au féminin.',
};
const CHERCHE_PRONOM: Readonly<Record<Pronom, string>> = {
  nous: 'Cherche « moi » : le sujet contient la personne qui parle.',
  vous: 'Cherche « toi » ou « vous », sans « moi ».',
  ils: 'Vérifie que le sujet ne contient ni « moi », ni « toi », ni « vous ».',
  elles: 'Vérifie que le sujet ne contient que des féminins.',
};
const etapesSujet = (s: Sujet) => [`Repère toutes les personnes du sujet « ${s.texte} ».`, CHERCHE_PRONOM[s.pronom]];
const formeVerbe = (v: VerbeAccord, temps: 'present' | 'futur', personne: number) => at(v[temps], personne);

const NOM_FORME = ['je', 'tu', 'il', 'nous', 'vous', 'ils'] as const;
function fauxAccords(v: VerbeAccord, temps: 'present' | 'futur', bonne: number): (readonly [string, string])[] {
  const forme = formeVerbe(v, temps, bonne);
  const autre = temps === 'present' ? 'futur' : 'present';
  const out: (readonly [string, string])[] = [3, 4, 5, 2]
    .filter((i) => i !== bonne)
    .map((i) => [formeVerbe(v, temps, i), `C’est la forme qui va avec « ${at(NOM_FORME, i)} ».`] as const);
  out.push([formeVerbe(v, autre, bonne), 'Le temps demandé n’est pas respecté.']);
  return out.filter(([f]) => f !== forme);
}

const resumeSujet = (s: Sujet) => `« ${s.texte} » = « ${s.pronom} »`;

function saisieSujet(s: Sujet, v: VerbeAccord, temps: 'present' | 'futur'): QuestionDraft {
  const personne = PERSONNE_PRONOM[s.pronom];
  return saisie(ecritures(formeVerbe(v, temps, personne)), fauxAccords(v, temps, personne), {
    prompt: `Écris « ${v.inf} » au ${temps === 'present' ? 'présent' : 'futur simple'} : « ${s.texte} … ${v.suite}. »`,
    hint: 'Remplace tout le sujet par un seul pronom.',
    etapes: [
      CHERCHE_PRONOM[s.pronom],
      `Remplace le sujet : ${resumeSujet(s)}.`,
      'Mets le verbe à la forme qui suit ce pronom.',
    ],
  });
}

function personnesDraft(rng: Rng, level: Level): QuestionDraft {
  const courts = SUJETS.filter((s) => !s.long);
  const longs = SUJETS.filter((s) => s.long);
  switch (level) {
    case 1: {
      const s = rng.pick(courts.filter((x) => x.pronom !== 'elles'));
      return qcm(
        rng,
        s.pronom,
        PRONOMS.filter((p) => p !== s.pronom && p !== 'elles').map((p) => [p, WHY_PRONOM[p]] as const),
        {
          prompt: `Choisis le pronom qui remplace « ${s.texte} ».`,
          hint: 'Cherche si la personne qui parle est dans le sujet.',
          etapes: etapesSujet(s),
        },
      );
    }
    case 2: {
      const s = rng.pick(courts);
      const v = rng.pick(VERBES_ACCORD);
      const personne = PERSONNE_PRONOM[s.pronom];
      const faux = fauxAccords(v, 'present', personne).slice(0, 3);
      return qcm(rng, formeVerbe(v, 'present', personne), faux, {
        prompt: `Choisis le verbe : « ${s.texte} … ${v.suite}. »`,
        hint: 'Trouve d’abord le pronom qui résume le sujet.',
        etapes: [CHERCHE_PRONOM[s.pronom], `Remplace le sujet : ${resumeSujet(s)}.`],
      });
    }
    case 3:
      return saisieSujet(rng.pick(courts), rng.pick(VERBES_ACCORD), 'present');
    case 4:
      return saisieSujet(rng.pick(longs), rng.pick(VERBES_ACCORD), 'futur');
    default: {
      const choisis = [
        rng.pick(longs.filter((s) => s.pronom === 'nous')),
        rng.pick(longs.filter((s) => s.pronom === 'vous')),
        rng.pick(longs.filter((s) => s.pronom === 'ils' || s.pronom === 'elles')),
      ];
      const verbes = pickN(rng, VERBES_ACCORD, 3);
      const lignes = rng.shuffle(choisis).map((s, i) => ({ s, v: at(verbes, i) }));
      return completer(
        lignes.map(({ s, v }, i) =>
          aEcrire(`Ligne ${i + 1}, « ${v.inf} » :`, formeVerbe(v, 'futur', PERSONNE_PRONOM[s.pronom])),
        ),
        {
          prompt: 'Lis le texte. Écris le verbe de chaque ligne au futur simple.',
          figure: texte(lignes.map(({ s, v }) => `${s.texte}, dès demain, … (${v.inf}) ${v.suite}.`)),
          hint: 'Un complément sépare le sujet du verbe : ne te laisse pas distraire.',
          etapes: lignes.map(({ s }) => `Remplace le sujet : ${resumeSujet(s)}.`),
        },
      );
    }
  }
}

// ───────────────────────── 3. Pronom relatif sujet ─────────────────────────

type VerbeRel = (typeof VERBES_RELATIF)[number];
const PERSONNES_DITES = [
  'la 1re personne du singulier',
  'la 2e personne du singulier',
  'la 3e personne du singulier',
  'la 1re personne du pluriel',
  'la 2e personne du pluriel',
  'la 3e personne du pluriel',
] as const;

const NOM_TEMPS_REL = { present: 'présent', futur: 'futur simple' } as const;

const etapesRelatif = (a: Antecedent) => [
  `Cherche le mot que « qui » remplace : « ${a.mot} ».`,
  `Donne au verbe la même personne : ${at(PERSONNES_DITES, a.personne)}.`,
];

function fauxRelatif(v: VerbeRel, temps: 'present' | 'futur', bonne: number): (readonly [string, string])[] {
  const forme = at(v[temps], bonne);
  const autre = temps === 'present' ? 'futur' : 'present';
  const out: (readonly [string, string])[] = [2, 0, 1, 3, 4, 5].map((i) => {
    const f = at(v[temps], i);
    const personnes = PERSONNES_DITES.filter((_, j) => v[temps][j] === f);
    return [f, `C’est la forme de ${personnes.join(' et de ')}.`] as const;
  });
  out.splice(2, 0, [at(v[autre], bonne), 'Le temps demandé n’est pas respecté.']);
  return out.filter(([f], i) => f !== forme && out.findIndex(([g]) => g === f) === i);
}

/** Les verbes dont la forme attendue n'est pas déjà écrite au début de la phrase (« Ce sont eux qui »). */
const verbesPour = (antecedents: readonly Antecedent[]) =>
  VERBES_RELATIF.filter((v) => antecedents.every((a) => !a.debut.split(' ').includes(at(v.present, a.personne))));

function saisieRelatif(a: Antecedent, v: VerbeRel, temps: 'present' | 'futur'): QuestionDraft {
  return saisie(ecritures(at(v[temps], a.personne)), fauxRelatif(v, temps, a.personne), {
    prompt: `Écris « ${v.inf} » au ${temps === 'present' ? 'présent' : 'futur simple'} : « ${a.debut} … ${v.suite}. »`,
    hint: 'Le verbe suit le mot que remplace « qui ».',
    etapes: etapesRelatif(a),
  });
}

function relatifDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const a = rng.pick(level === 1 ? ANTECEDENTS.filter((x) => [0, 3, 4].includes(x.personne)) : ANTECEDENTS);
      const v = rng.pick(verbesPour([a]));
      const faux = fauxRelatif(v, 'present', a.personne);
      return qcm(rng, at(v.present, a.personne), level === 1 ? faux.slice(0, 2) : faux.slice(0, 3), {
        prompt: `Choisis le verbe au présent : « ${a.debut} … ${v.suite}. »`,
        hint: 'Regarde le mot placé juste avant « qui ».',
        etapes: etapesRelatif(a),
      });
    }
    case 3: {
      const a = rng.pick(ANTECEDENTS);
      return saisieRelatif(a, rng.pick(verbesPour([a])), 'present');
    }
    case 4:
      return saisieRelatif(rng.pick(ANTECEDENTS_DIFFICILES), rng.pick(VERBES_RELATIF), 'futur');
    default: {
      const choisis: Antecedent[] = [];
      for (const a of rng.shuffle(ANTECEDENTS_DIFFICILES)) {
        if (choisis.length < 3 && !choisis.some((c) => c.personne === a.personne)) choisis.push(a);
      }
      const verbes = pickN(rng, verbesPour(choisis), 3);
      // Les deux temps sont toujours présents dans le texte.
      const temps = rng.shuffle(['present', 'futur', rng.pick(['present', 'futur'] as const)] as const);
      const lignes = choisis.map((a, i) => ({ a, v: at(verbes, i), t: at(temps, i) }));
      return completer(
        lignes.map(({ a, v, t }, i) => aEcrire(`Ligne ${i + 1}, « ${v.inf} » :`, at(v[t], a.personne))),
        {
          prompt: 'Lis le texte. Écris le verbe de chaque ligne au temps indiqué.',
          figure: texte(lignes.map(({ a, v, t }) => `${a.debut} … (${v.inf}, ${NOM_TEMPS_REL[t]}) ${v.suite}.`)),
          hint: 'Pour chaque « qui », trouve le mot remplacé avant d’accorder.',
          etapes: lignes.map(
            ({ a, t }) => `Cherche la personne de « ${a.mot} », puis conjugue au ${NOM_TEMPS_REL[t]}.`,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 4. Participe passé des verbes pronominaux ─────────────────────────

const WHY_REGLE: Readonly<Record<Regle, string>> = {
  essentiel: 'Ce verbe n’existe qu’avec « se » : le participe suit le sujet.',
  passif: 'Ici, la chose subit l’action : le participe suit le sujet.',
  cod: '« se » est COD et précède le participe : celui-ci s’accorde.',
  'cod-apres': 'Le COD suit le verbe : le participe ne change pas.',
  coi: '« se » est COI (on dit « à quelqu’un ») : le participe ne change pas.',
};
const CHERCHE_REGLE: Readonly<Record<Regle, string>> = {
  essentiel: 'Remarque que le verbe n’existe qu’avec « se » ici.',
  passif: 'Remarque que le sujet subit l’action : il ne la fait pas.',
  cod: 'Demande-toi « qui ou quoi ? » : « se » est le COD placé avant.',
  'cod-apres': 'Cherche le COD : il est placé après le verbe.',
  coi: 'Demande-toi « à qui ? » : « se » est un COI.',
};
const NOM_RANG = ['masculin singulier', 'féminin singulier', 'masculin pluriel', 'féminin pluriel'] as const;

const pronominal = (verbe: string) => (/^[aeéèêhiîoôu]/.test(verbe) ? `s’${verbe}` : `se ${verbe}`);

const etapesParticipe = (x: Pronominale) => [
  `Repère le verbe « ${pronominal(x.verbe)} » et son sujet.`,
  CHERCHE_REGLE[x.regle],
  x.regle === 'cod-apres' || x.regle === 'coi'
    ? 'Écris le participe sans accord : n’ajoute rien pour le genre ou le nombre.'
    : `Mets donc le participe au ${at(NOM_RANG, x.sujet)}.`,
];

function fauxParticipes(x: Pronominale): (readonly [string, string])[] {
  const bon = participeAttendu(x);
  return ([0, 1, 2, 3] as const)
    .map(
      (r: Rang) =>
        [at(PARTICIPES_PRON[x.verbe], r), `${WHY_REGLE[x.regle]} Ici, tu as choisi le ${at(NOM_RANG, r)}.`] as const,
    )
    .filter(([f]) => f !== bon);
}

const deRegle = (...regles: readonly Regle[]) => PRONOMINALES.filter((x) => regles.includes(x.regle));
const phraseTrou = (x: Pronominale) => `${x.debut} … (${x.verbe})${x.suite}`;

function saisieParticipe(x: Pronominale): QuestionDraft {
  return saisie(ecritures(participeAttendu(x)), fauxParticipes(x), {
    prompt: `Écris le participe passé : « ${phraseTrou(x)} »`,
    hint: 'Trouve le sujet, puis vérifie s’il y a un autre complément d’objet.',
    etapes: etapesParticipe(x),
  });
}

function pronominauxDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const x = rng.pick(deRegle('essentiel').filter((p) => p.sujet !== 0));
      const bon = participeAttendu(x);
      return qcm(rng, bon, pickN(rng, fauxParticipes(x), 2), {
        prompt: `Choisis le participe passé : « ${phraseTrou(x)} »`,
        hint: 'Cherche le genre et le nombre du sujet.',
        etapes: etapesParticipe(x),
      });
    }
    case 2: {
      const x = rng.pick(deRegle('essentiel', 'passif', 'cod'));
      return qcm(rng, participeAttendu(x), fauxParticipes(x), {
        prompt: `Choisis la bonne forme : « ${phraseTrou(x)} »`,
        hint: 'Regarde le sujet : masculin ou féminin, un ou plusieurs ?',
        etapes: etapesParticipe(x),
      });
    }
    case 3:
      return saisieParticipe(rng.pick(deRegle('essentiel', 'passif')));
    case 4:
      return saisieParticipe(rng.pick(deRegle('cod', 'cod-apres', 'coi')));
    default: {
      const lignes = rng.shuffle([
        rng.pick(deRegle('essentiel', 'passif')),
        rng.pick(deRegle('cod')),
        rng.pick(deRegle('cod-apres')),
        rng.pick(deRegle('coi')),
      ]);
      return completer(
        lignes.map((x, i) => aEcrire(`Ligne ${i + 1}, « ${x.verbe} » :`, participeAttendu(x))),
        {
          prompt: 'Lis le texte. Écris le participe passé du verbe de chaque ligne.',
          figure: texte(lignes.map((x) => phraseTrou(x))),
          hint: 'Vérifie pour chaque phrase la place du complément d’objet.',
          etapes: [
            'Cherche d’abord le sujet de chaque phrase.',
            'Cherche ensuite un complément d’objet après le verbe.',
            'Demande-toi enfin si l’on dit « à quelqu’un » pour ce verbe.',
          ],
        },
      );
    }
  }
}

export const F4_ACCORDS: readonly Skill[] = [
  notion4e({
    id: 'f4-accord-determinant-indefini',
    title: 'Le groupe nominal avec un déterminant indéfini',
    memo: [
      'Un **déterminant indéfini** annonce le nombre : « chaque » et « aucun » vont au singulier.',
      '« Plusieurs » va au pluriel. Le nom et l’adjectif suivent la **chaîne d’accord** : « chaque porte close ».',
    ],
    faits: faitsAccords4e(
      'gn-programme-indefini',
      'indefini-definition',
      'indefini-accord',
      'indefini-nulle',
      'indefini-vague',
      'indefini-total',
      'indefini-latin',
    ),
    sens: SENS_ACCORDS_4E.indefini,
    generate: indefiniDraft,
  }),
  notion4e({
    id: 'f4-accord-sujet-personnes',
    title: 'Le sujet de plusieurs personnes',
    memo: [
      'Si le sujet contient « moi », le verbe suit « nous » : « Lui et moi partons. »',
      'S’il contient « toi » ou « vous » sans « moi », il suit « vous ». Sinon, il se met à la 3e **personne** du pluriel.',
    ],
    faits: faitsAccords4e('sujet-programme', 'moi-coordonne', 'moi-lui', 'vous-troisieme', 'toi-avez', 'vous-histoire'),
    sens: SENS_ACCORDS_4E.personnes,
    generate: personnesDraft,
  }),
  notion4e({
    id: 'f4-accord-relatif-sujet',
    title: 'Le pronom relatif « qui » sujet',
    memo: [
      'Le **pronom relatif** « qui » sujet reprend son **antécédent**.',
      'Le verbe prend la personne et le nombre de ce mot : « C’est moi qui ouvre. »',
    ],
    faits: faitsAccords4e(
      'sujet-programme',
      'relatif-sujet',
      'qui-personne',
      'moi-qui',
      'c-est-moi-qui',
      'qui-histoire',
    ),
    sens: SENS_ACCORDS_4E.relatif,
    generate: relatifDraft,
  }),
  notion4e({
    id: 'f4-participe-pronominaux',
    title: 'Le participe passé des verbes pronominaux',
    memo: [
      'Avec un **verbe pronominal**, le participe passé suit souvent le sujet : « Elle s’est enfuie. »',
      'Il reste invariable si le **COD** suit le verbe ou si « se » est un **COI**.',
      'Si « se » est COD, le participe s’accorde.',
    ],
    faits: faitsAccords4e(
      'pp-programme',
      'pp-sujet',
      'pp-essentiels',
      'pp-passif',
      'pp-cod',
      'pp-invariable',
      'pp-parler',
      'pp-essentiel-definition',
    ),
    sens: SENS_ACCORDS_4E.pronominaux,
    generate: pronominauxDraft,
  }),
];
