import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { notion, qcm, saisie } from './outils.ts';

// ——— Adresse IP : identifier un terminal, reconnaître une adresse valable, choisir une adresse fixe libre ———

const OBJETS = [
  { indef: 'une imprimante', a: 'à l’imprimante', de: 'de l’imprimante' },
  { indef: 'une caméra de surveillance', a: 'à la caméra de surveillance', de: 'de la caméra de surveillance' },
  { indef: 'une station météo', a: 'à la station météo', de: 'de la station météo' },
  { indef: 'un robot de la salle', a: 'au robot de la salle', de: 'du robot de la salle' },
  { indef: 'une tablette', a: 'à la tablette', de: 'de la tablette' },
  { indef: 'un serveur de fichiers', a: 'au serveur de fichiers', de: 'du serveur de fichiers' },
] as const;

const niveau1 = (rng: Rng): QuestionDraft => {
  const objet = rng.pick(OBJETS);
  const bon = `l’adresse IP ${objet.de}`;
  return {
    prompt: `Un ordinateur du réseau local veut envoyer des données ${objet.a}. Choisis ce dont il a besoin pour que les données arrivent au bon appareil.`,
    ...qcm(rng, bon, [
      {
        label: 'la couleur de l’appareil',
        why: 'La couleur ne dit pas où envoyer les données : seule l’adresse identifie l’appareil sur le réseau.',
      },
      {
        label: 'le nombre de câbles du réseau',
        why: 'Le nombre de câbles ne désigne aucun appareil : il faut une adresse pour identifier le destinataire.',
      },
    ]),
    hint: 'Pense à une lettre : sans l’adresse du destinataire, elle ne peut pas arriver.',
    steps: [
      'Imagine une lettre : le facteur lit l’adresse pour trouver la maison.',
      'Retiens que chaque terminal d’un réseau est identifié par son adresse IP.',
      `Choisis **${bon}**.`,
    ],
    targetSeconds: 25,
  };
};

/** Quatre nombres de 0 à 255 séparés par des points. */
const adresse = (reseau: string, fin: number) => `${reseau}.${fin}`;
const RESEAUX = ['192.168.1', '192.168.0', '10.0.0', '172.16.5'] as const;

const niveau2 = (rng: Rng): QuestionDraft => {
  const reseau = rng.pick(RESEAUX);
  const fin = rng.int(10, 200);
  const bonne = adresse(reseau, fin);
  return {
    prompt: `Une adresse IP s’écrit avec quatre nombres de 0 à 255, séparés par des points. Choisis l’adresse écrite correctement.`,
    ...qcm(rng, bonne, [
      {
        label: reseau,
        why: `${reseau} ne compte que ${reseau.split('.').length} nombres : il en faut quatre.`,
      },
      {
        label: `${reseau}.${rng.int(256, 400)}`,
        why: 'Un des nombres dépasse 255 : une adresse IP ne contient que des nombres de 0 à 255.',
      },
      {
        label: `${reseau}.${fin}.${rng.int(1, 9)}`,
        why: 'Cette adresse a cinq nombres : il en faut exactement quatre.',
      },
    ]),
    hint: 'Compte les nombres séparés par des points, puis vérifie qu’aucun ne dépasse 255.',
    steps: [
      'Compte les nombres de chaque proposition : il en faut quatre.',
      'Regarde ensuite chaque nombre : il doit rester entre 0 et 255.',
      `Choisis **${bonne}**.`,
    ],
    targetSeconds: 30,
  };
};

const NOMS_APPAREILS = ['Imprimante', 'Caméra', 'Serveur', 'Tablette', 'Poste du professeur', 'Robot'] as const;

const niveau3 = (rng: Rng): QuestionDraft => {
  const reseau = rng.pick(RESEAUX);
  const noms = rng.shuffle(NOMS_APPAREILS).slice(0, 4);
  const fins = rng.shuffle([11, 12, 14, 15, 21, 22, 30, 31, 40]).slice(0, 4);
  const lignes = noms.map((n, i) => ({ nom: n, ip: adresse(reseau, fins[i] ?? 0) }));
  const cible = rng.pick(lignes);
  return {
    prompt: `Lis le tableau du réseau local. Écris l’adresse IP de cet appareil : ${cible.nom.toLowerCase()}.`,
    figure: {
      kind: 'document',
      title: 'Appareils du réseau local',
      lines: lignes.map((l) => `${l.nom} : adresse IP ${l.ip}`),
    },
    ...saisie(
      [cible.ip],
      lignes
        .filter((l) => l !== cible)
        .map((l) => [l.ip, `${l.ip} est l’adresse de : ${l.nom.toLowerCase()}.`] as const),
    ),
    hint: 'Cherche la ligne qui porte le nom de l’appareil, puis recopie son adresse.',
    steps: [
      `Repère la ligne de l’appareil : ${cible.nom.toLowerCase()}.`,
      'Lis l’adresse écrite sur cette ligne, sans en changer un nombre.',
      `Écris **${cible.ip}**.`,
    ],
    targetSeconds: 40,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  const reseau = rng.pick(RESEAUX);
  const debut = rng.int(10, 40);
  const plage = [0, 1, 2, 3, 4].map((k) => debut + k);
  const libre = rng.pick(plage);
  const prises = plage.filter((n) => n !== libre);
  const objet = rng.pick(OBJETS);
  return {
    prompt: `Tu ajoutes ${objet.indef} au réseau ${reseau}.x avec une adresse IP fixe prise de ${reseau}.${plage[0]} à ${reseau}.${plage[4]} (bornes comprises). Les adresses ${prises.map((n) => `${reseau}.${n}`).join(', ')} sont déjà données. Écris l’adresse à choisir.`,
    ...saisie(
      [adresse(reseau, libre)],
      prises.map(
        (n) =>
          [
            adresse(reseau, n),
            'Cette adresse est déjà utilisée : deux appareils ne peuvent pas avoir la même.',
          ] as const,
      ),
    ),
    hint: 'Parmi les cinq adresses possibles, une seule n’est pas encore donnée.',
    steps: [
      'Écris les cinq adresses possibles de la plage.',
      'Écarte celles qui sont déjà données : deux appareils ne partagent pas une adresse.',
      `Écris **${adresse(reseau, libre)}**.`,
    ],
    targetSeconds: 50,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const reseau = rng.pick(['192.168.1', '192.168.0', '10.0.0'] as const);
  const autre = { '192.168.1': '192.168.2', '192.168.0': '192.168.1', '10.0.0': '10.0.1' }[reseau];
  const fins = rng.shuffle([10, 11, 12, 20, 21, 30, 31]).slice(0, 5);
  const noms = rng.shuffle(NOMS_APPAREILS).slice(0, 2);
  const [a = 0, b = 0, libre = 0, doublon = 0] = fins;
  const [n1 = '', n2 = ''] = noms;
  const propositions = [
    { ip: adresse(reseau, libre), juste: true, why: '' },
    { ip: adresse(reseau, a), juste: false, why: `${reseau}.${a} est déjà donnée à : ${n1.toLowerCase()}.` },
    { ip: adresse(reseau, b), juste: false, why: `${reseau}.${b} est déjà donnée à : ${n2.toLowerCase()}.` },
    {
      ip: `${autre}.${libre}`,
      juste: false,
      why: `Cette adresse commence par ${autre} : elle n’est pas dans le réseau ${reseau}.x.`,
    },
    { ip: `${reseau}.${doublon + 250}`, juste: false, why: 'Un nombre dépasse 255 : ce n’est pas une adresse IP.' },
  ];
  const ordreProp = rng.shuffle(propositions);
  const options = ordreProp.map((p) => p.ip);
  return {
    prompt: `Tu ajoutes une caméra connectée au réseau local ${reseau}.x avec une adresse IP fixe. Lis le plan, puis choisis l’adresse qui convient.`,
    figure: {
      kind: 'document',
      title: 'Plan d’adressage',
      lines: [
        `Réseau local : ${reseau}.x`,
        `${n1} : ${reseau}.${a}`,
        `${n2} : ${reseau}.${b}`,
        'Une adresse fixe doit être valable, libre et dans ce réseau.',
      ],
    },
    answer: { kind: 'choice', options, correct: ordreProp.findIndex((p) => p.juste) },
    traps: ordreProp.flatMap((p, i) => (p.juste ? [] : [{ option: i, why: p.why }])),
    hint: 'Vérifie trois choses pour chaque adresse : quatre nombres valables, réseau identique, adresse libre.',
    steps: [
      'Écarte les adresses qui ne sont pas écrites correctement.',
      `Écarte celles qui ne commencent pas par ${reseau} ou qui sont déjà données.`,
      `Choisis **${adresse(reseau, libre)}**.`,
    ],
    targetSeconds: 70,
  };
};

export const adresseIp = notion(
  {
    id: 't4-adresse',
    title: 'Adresse',
    memo: [
      'Une **adresse IP** identifie un appareil sur un réseau, comme une adresse postale identifie une maison.',
      'Elle s’écrit avec quatre nombres de 0 à 255, séparés par des points ; deux appareils ne partagent jamais la même.',
      'Une **adresse IP fixe** est choisie à la main : elle ne change pas.',
    ],
    classe: '4e',
    attendu: 'Paramétrer une adresse IP fixe pour ajouter un objet connecté à un réseau local',
    sources: ['academie-adresse', 'ue-reglement-801-2013'],
    sens: [
      {
        type: 'usage',
        text: 'Comme une adresse postale, l’adresse IP permet de joindre un appareil du réseau.',
        source: 'academie-adresse',
        citation: 'Désignation du lieu où l’on peut joindre quelqu’un.',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
