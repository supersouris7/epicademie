import type { Level, QuestionDraft, Skill, Trap } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { zoneIds, zoneName } from '../cartes.ts';
import { avec, bulles, notionGuidee, type NotionGuidee } from './lieux-guide.ts';

/**
 * CM1, thème 1 « Découvrir le(s) lieu(x) où j’habite » (lot ge-cm1-01, repassé par rp-ge-cm1-01). Chaque fait cite le
 * programme du cycle 3 (registre `cycle3-2020`), le TLFi (CNRTL) ou l’INSEE, avec sa citation exacte ; les textes à
 * lire du niveau 5 sont écrits pour l’exercice. Les noms de régions viennent du registre des cartes (INSEE, COG 2025).
 */

const PROG_VOCAB =
  'description des milieux (relief, hydrologie, climat, végétation) et à celle des formes d’occupation humaine (ville, campagne, activités…)';
const PROG_PRATIQUER =
  'pratiquer un lieu, pour une personne, c’est en avoir l’usage et y accomplir des actes du quotidien comme le travail, les achats, les loisirs';
const PROG_HABITER =
  'habiter ne se réduit pas à résider, avoir son domicile quelque part. S’intéresser à l’habiter consiste à observer les façons dont les humains organisent et pratiquent leurs espaces de vie';
const PROG_TERRITOIRES =
  'Le(s) lieu(x) de vie de l’élève est (sont) inséré(s) dans des territoires plus vastes, région, France, Europe, monde, qu’on doit savoir reconnaître et nommer';
const PROG_LOCALISER = 'Localiser mon (mes) lieu(x) de vie et le(s) situer à différentes échelles';

const RELIEF = { quote: 'Toute forme saillante ou creuse à la surface de la lithosphère.', src: 'cnrtl-relief' };
const HYDROLOGIE = {
  quote: 'Science qui a pour objet l’étude des eaux, de leur nature et de leurs diverses propriétés.',
  src: 'cnrtl-hydrologie',
};
const CLIMAT = { quote: 'Conditions météorologiques en un lieu donné.', src: 'cnrtl-climat' };
const VEGETATION = {
  quote: "Ensemble des végétaux réunis (par la nature ou par l'homme) en un même lieu, dans un site particulier.",
  src: 'cnrtl-vegetation',
};
const PAYSAGE = {
  quote: "Vue d'ensemble, qu'offre la nature, d'une étendue de pays, d'une région.",
  src: 'cnrtl-paysage',
};

const LE = ['le ', 'un '];
const LA = ['la ', 'une '];

// ——— Notion 1 : mon espace proche ———

const espaceProche: NotionGuidee = {
  id: 'gcm1-espace-proche',
  title: 'Mon espace proche',
  memo: [
    '**Habiter**, c’est aussi **pratiquer un lieu**.',
    'Observe le **paysage** : **relief**, **hydrologie**, **climat**, **végétation**.',
    'Cherche aussi les humains : ville, campagne, activités.',
  ],
  sens: {
    type: 'usage',
    text: 'Faire des achats ou des loisirs quelque part, c’est pratiquer ce lieu : tu le fais déjà !',
    source: 'cycle3-2020',
    citation: PROG_PRATIQUER,
  },
  faits: [
    {
      q: 'Habiter un lieu, est-ce seulement y avoir son adresse ?',
      a: 'non, c’est aussi s’en servir',
      wrong: [
        { label: 'oui, l’adresse suffit', why: 'Habiter, c’est plus large : on organise et on pratique ses lieux.' },
        { label: 'oui, il faut juste y dormir', why: 'Dormir ne suffit pas à décrire comment on habite.' },
        { label: 'non, il faut aussi y être né', why: 'On peut habiter un lieu sans y être né.' },
      ],
      gap: ['Avoir son domicile quelque part, c’est y ', ' (verbe en ré).', ['résider', 'resider']],
      indice: 'Pense à tout ce que tu fais près de chez toi.',
      etapes: ['Pense à ton adresse : elle dit où tu dors.', 'Demande-toi ce que tu fais aussi près de chez toi.'],
      quote: PROG_HABITER,
    },
    {
      q: 'Que veut dire « pratiquer un lieu » ?',
      a: 's’en servir dans la vie de tous les jours',
      wrong: [
        { label: 'le regarder seulement en photo', why: 'Une photo ne suffit pas : il faut se servir du lieu.' },
        { label: 'dessiner sa carte', why: 'Dessiner une carte aide à se repérer, sans pratiquer le lieu.' },
        { label: 'y être né', why: 'On peut pratiquer un lieu sans y être né.' },
      ],
      gap: ['Faire ses courses dans un lieu, c’est le ', ' (verbe en pr).', ['pratiquer']],
      indice: 'Pense à ce que tu fais au marché ou au stade.',
      etapes: ['Imagine un samedi : tu vas au marché.', 'Demande-toi si tu utilises vraiment ce lieu.'],
      quote: PROG_PRATIQUER,
    },
    {
      q: 'Jouer au parc le mercredi, c’est quel acte du quotidien ?',
      a: 'un loisir',
      wrong: [
        { label: 'un travail', why: 'Le travail, c’est le métier. Jouer au parc sert à s’amuser.' },
        { label: 'un achat', why: 'Un achat, c’est payer quelque chose. Au parc, tu joues.' },
        { label: 'un déménagement', why: 'Déménager, c’est changer de domicile. Au parc, tu joues.' },
      ],
      gap: ['Travail, achats et ', ' sont des actes du quotidien (mot en l).', ['loisirs', 'loisir']],
      indice: 'Pense à ce qu’on fait pour s’amuser.',
      etapes: ['Demande-toi pourquoi tu vas au parc.', 'Compare avec le travail et les courses.'],
      quote: PROG_PRATIQUER,
    },
    {
      ...RELIEF,
      q: 'Une colline fait partie de quoi ?',
      a: 'le relief',
      wrong: [
        { label: 'le climat', why: 'Le climat parle du temps qu’il fait, pas du sol.' },
        { label: 'la végétation', why: 'La végétation, ce sont les plantes.' },
        { label: 'l’hydrologie', why: 'L’hydrologie parle de l’eau.' },
      ],
      gap: ['Les bosses et les creux du sol forment le ', ' (mot en r).', ['relief']],
      indice: 'Une colline est une bosse du sol.',
      etapes: ['Regarde la forme du sol : il monte.', 'Élimine l’eau, le temps et les plantes.'],
    },
    {
      ...HYDROLOGIE,
      q: 'Une rivière et un lac font partie de quoi ?',
      a: 'l’hydrologie',
      wrong: [
        { label: 'le relief', why: 'Le relief parle des bosses et des creux du sol.' },
        { label: 'la végétation', why: 'La végétation, ce sont les plantes.' },
        { label: 'le climat', why: 'Le climat parle du temps qu’il fait.' },
      ],
      gap: ['Pour parler de l’eau d’un lieu, on dit l’', ' (mot en h).', ['hydrologie']],
      indice: 'Cherche le mot savant qui parle de l’eau.',
      etapes: ['Observe : une rivière et un lac sont faits d’eau.', 'Cherche le mot qui commence comme « hydravion ».'],
    },
    {
      ...CLIMAT,
      q: 'Comment appelle-t-on le temps qu’il fait dans un lieu ?',
      a: 'le climat',
      wrong: [
        { label: 'le relief', why: 'Le relief parle des bosses et des creux du sol.' },
        { label: 'la végétation', why: 'La végétation, ce sont les plantes.' },
        { label: 'l’hydrologie', why: 'L’hydrologie parle de l’eau d’un lieu.' },
      ],
      gap: ['La pluie, le chaud, le froid d’un lieu forment son ', ' (mot en c).', ['climat']],
      indice: 'Pense à la pluie, au soleil et au froid.',
      etapes: ['Pense à la météo d’un lieu.', 'Élimine le sol, l’eau et les plantes.'],
    },
    {
      ...VEGETATION,
      q: 'Les arbres et les herbes d’un lieu forment quoi ?',
      a: 'la végétation',
      wrong: [
        { label: 'le climat', why: 'Le climat parle du temps qu’il fait.' },
        { label: 'le relief', why: 'Le relief parle de la forme du sol.' },
        { label: 'l’hydrologie', why: 'L’hydrologie parle de l’eau.' },
      ],
      gap: ['L’ensemble des plantes d’un lieu, c’est sa ', ' (mot en v).', ['végétation', 'vegetation']],
      indice: 'Pense à tout ce qui pousse.',
      etapes: ['Observe : arbres et herbes sont des plantes.', 'Cherche le mot qui rassemble toutes les plantes.'],
    },
    {
      q: 'Laquelle est une forme d’occupation humaine ?',
      a: 'une ville',
      wrong: [
        { label: 'une colline', why: 'La colline fait partie du relief.' },
        { label: 'un lac', why: 'Le lac fait partie de l’hydrologie.' },
        { label: 'la pluie', why: 'La pluie fait partie du climat.' },
      ],
      gap: ['La ville et la ', ' sont deux formes d’occupation humaine (mot en ca).', ['campagne']],
      indice: 'Cherche un lieu organisé par les humains.',
      etapes: ['Demande-toi qui a construit ce lieu.', 'Élimine ce qui vient de la nature.'],
      quote: PROG_VOCAB,
    },
    {
      ...PAYSAGE,
      q: 'Comment appelle-t-on la vue d’ensemble d’un coin de nature ?',
      a: 'un paysage',
      wrong: [
        { label: 'une adresse', why: 'Une adresse dit où habite quelqu’un.' },
        { label: 'un horaire', why: 'Un horaire donne une heure.' },
        { label: 'un plan', why: 'Un plan est un dessin vu de dessus, pas la vue elle-même.' },
      ],
      gap: ['Depuis ta fenêtre, la vue d’ensemble de la nature est un ', ' (mot en pa).', ['paysage', 'panorama']],
      indice: 'Pense à ce que tu vois au loin.',
      etapes: ['Imagine que tu regardes au loin.', 'Cherche le mot pour tout ce que tu vois.'],
    },
  ],
  paires3: [
    ['Relief', 'les bosses et les creux du sol'],
    ['Hydrologie', 'l’eau d’un lieu'],
    ['Végétation', 'les plantes d’un lieu'],
  ],
  paires5: [
    ['Relief', 'les bosses et les creux du sol'],
    ['Hydrologie', 'l’eau d’un lieu'],
    ['Végétation', 'les plantes d’un lieu'],
    ['Climat', 'le temps qu’il fait'],
    ['Campagne', 'des champs et des villages'],
  ],
  libres: [
    {
      ...RELIEF,
      q: 'Écris le mot de géographie pour les bosses et les creux du sol.',
      accepted: avec(LE, 'relief'),
      traps: [
        { text: 'paysage', why: 'Le paysage, c’est toute la vue. On cherche la forme du sol.' },
        { text: 'montagne', why: 'La montagne n’est qu’une des formes du sol.' },
      ],
      indice: 'Ce mot commence par la lettre r.',
      etapes: ['Pense aux collines et aux vallées.', 'Cherche le mot qui parle de la forme du sol.'],
    },
    {
      ...HYDROLOGIE,
      q: 'Écris le mot de géographie qui parle de l’eau d’un lieu.',
      accepted: ['hydrologie', 'l’hydrologie', 'une hydrologie'],
      traps: [
        { text: 'eau', why: 'Bonne idée ! Écris le mot savant qui parle de l’eau.' },
        { text: 'rivière', why: 'Une rivière n’est qu’un exemple. Cherche le mot général.' },
      ],
      indice: 'Ce mot savant commence par la lettre h.',
      etapes: ['Pense aux rivières, aux lacs et à la mer.', 'Cherche le mot savant, pas le mot « eau ».'],
    },
    {
      ...VEGETATION,
      q: 'Écris le mot pour toutes les plantes d’un lieu.',
      accepted: [...avec(LA, 'végétation', 'vegetation'), ...avec(LA, 'flore')],
      traps: [
        { text: 'forêt', why: 'Une forêt n’est qu’une partie des plantes possibles.' },
        { text: 'nature', why: 'La nature comprend aussi le sol et l’eau.' },
      ],
      indice: 'Pense à ce qui pousse : herbes, arbres, fleurs.',
      etapes: ['Pense à plusieurs plantes différentes.', 'Cherche un seul mot qui les rassemble.'],
    },
    {
      ...CLIMAT,
      q: 'Écris le mot pour le temps qu’il fait habituellement dans un lieu.',
      accepted: avec(LE, 'climat'),
      traps: [
        { text: 'saison', why: 'Une saison n’est qu’une partie de l’année.' },
        { text: 'relief', why: 'Le relief parle de la forme du sol.' },
      ],
      indice: 'Ce mot commence par la lettre c.',
      etapes: ['Pense à la pluie et au soleil.', 'Cherche le mot qui parle d’un lieu entier.'],
    },
    {
      q: 'Écris le nom de l’occupation humaine faite de champs, fermes et villages.',
      accepted: [...avec(LA, 'campagne'), 'à la campagne'],
      traps: [
        { text: 'ville', why: 'La ville est faite de nombreux bâtiments serrés.' },
        { text: 'montagne', why: 'La montagne est une forme du relief.' },
      ],
      indice: 'C’est le contraire de la ville.',
      etapes: ['Imagine des champs et quelques maisons.', 'Compare avec les rues serrées d’une ville.'],
      quote: PROG_VOCAB,
    },
    {
      q: 'Football, cinéma, piscine : écris le mot en l qui les réunit.',
      accepted: avec(['les ', 'des ', 'un ', 'le '], 'loisirs', 'loisir'),
      traps: [
        { text: 'travail', why: 'Le travail, c’est le métier.' },
        { text: 'achats', why: 'Un achat, c’est payer quelque chose.' },
      ],
      indice: 'On les fait pour s’amuser.',
      etapes: ['Demande-toi pourquoi on fait ces activités.', 'Cherche un mot qui commence par l.'],
      quote: PROG_PRATIQUER,
    },
  ],
  docs: [
    {
      title: 'Une semaine au village',
      lines: [
        'Une élève habite un village au pied d’une colline.',
        'Le mercredi, elle joue au football au stade.',
        'Le samedi, sa famille achète des légumes au marché.',
      ],
      qs: [
        {
          q: 'Écris le mot en l pour l’activité du mercredi.',
          accepted: avec(['les ', 'des ', 'un ', 'le '], 'loisir', 'loisirs'),
          traps: [
            { text: 'travail', why: 'Elle joue pour s’amuser : ce n’est pas un travail.' },
            { text: 'achat', why: 'Le mercredi, elle n’achète rien : elle joue.' },
          ],
          indice: 'Relis la ligne qui parle du mercredi.',
          etapes: ['Lis la ligne du mercredi.', 'Demande-toi pourquoi elle joue au football.'],
          quote: PROG_PRATIQUER,
        },
        {
          ...RELIEF,
          q: 'La colline fait partie de quoi ? Écris le mot de géographie.',
          accepted: avec(LE, 'relief'),
          traps: [
            { text: 'paysage', why: 'Le paysage, c’est toute la vue. Cherche la forme du sol.' },
            { text: 'climat', why: 'Le climat parle du temps qu’il fait.' },
          ],
          indice: 'Une colline est une bosse du sol.',
          etapes: ['Trouve la colline dans le texte.', 'Cherche le mot pour la forme du sol.'],
        },
      ],
    },
    {
      title: 'Par la fenêtre',
      lines: [
        'Par la fenêtre, un élève voit une rivière et des bois.',
        'Plus loin, il voit des champs, des fermes et un petit village.',
      ],
      qs: [
        {
          ...HYDROLOGIE,
          q: 'La rivière fait partie de quoi ? Écris le mot savant.',
          accepted: ['hydrologie', 'l’hydrologie', 'une hydrologie'],
          traps: [
            { text: 'eau', why: 'Oui, c’est de l’eau. Écris le mot savant.' },
            { text: 'relief', why: 'Le relief parle de la forme du sol.' },
          ],
          indice: 'Ce mot savant commence par la lettre h.',
          etapes: ['Repère la rivière dans le texte.', 'Cherche le mot qui parle de l’eau.'],
        },
        {
          q: 'Écris le nom de l’occupation humaine décrite à la deuxième ligne.',
          accepted: [...avec(LA, 'campagne'), 'à la campagne'],
          traps: [
            { text: 'ville', why: 'Des champs et des fermes ne forment pas une ville.' },
            { text: 'paysage', why: 'Le paysage, c’est toute la vue. Nomme l’occupation humaine.' },
          ],
          indice: 'Ce n’est pas la ville.',
          etapes: ['Lis la deuxième ligne.', 'Compare ces champs avec les rues d’une ville.'],
          quote: PROG_VOCAB,
        },
      ],
    },
    {
      title: 'Autour d’une maison',
      lines: [
        'Dans ce village, les hivers sont doux et il pleut souvent.',
        'Autour des maisons poussent des herbes, des haies et des arbres.',
      ],
      qs: [
        {
          ...CLIMAT,
          q: 'La première ligne décrit quoi ? Écris un seul mot.',
          accepted: avec(LE, 'climat'),
          traps: [
            { text: 'saison', why: 'La phrase parle des hivers et de la pluie en général.' },
            { text: 'végétation', why: 'La végétation, ce sont les plantes de la deuxième ligne.' },
          ],
          indice: 'Il est question de pluie et de douceur.',
          etapes: ['Lis la première ligne.', 'Cherche le mot pour le temps qu’il fait.'],
        },
        {
          ...VEGETATION,
          q: 'La deuxième ligne décrit quoi ? Écris le mot de géographie.',
          accepted: [...avec(LA, 'végétation', 'vegetation'), ...avec(LA, 'flore')],
          traps: [
            { text: 'climat', why: 'Le climat est décrit à la première ligne.' },
            { text: 'relief', why: 'Le texte ne parle pas de la forme du sol.' },
          ],
          indice: 'Tout ce qui est cité pousse.',
          etapes: ['Lis la deuxième ligne.', 'Cherche le mot qui rassemble les plantes.'],
        },
      ],
    },
  ],
};

// ——— Notion 2 : la commune ———

const COMMUNE_TLFI = {
  quote:
    "Circonscription administrative de base placée sous l'autorité d'un maire assisté d'adjoints et d'un conseil municipal",
  src: 'cnrtl-commune',
};
const COMMUNE_INSEE = {
  quote:
    'La commune est la collectivité territoriale de base, la plus petite division administrative française. Elle est administrée par le maire.',
  src: 'insee-definition-commune',
};
const RENNES = {
  quote: '"COM","35238","53","35","35D","353","0","RENNES","Rennes","Rennes","3598",""',
  src: 'insee-cog-2025-communes',
};
const MAIRE = avec(['le ', 'un ', 'la ', 'une '], 'maire').concat('mairesse', 'la mairesse');
const ADJOINTS = avec(['des ', 'les ', 'un ', 'une ', 'l’'], 'adjoints', 'adjointes', 'adjoint', 'adjointe');
const REGION = avec(LA, 'région', 'region');
const ECHELLE = avec(['d’', 'une ', 'l’'], 'échelle', 'échelles', 'echelle', 'echelles');
const COMMUNE = avec(LA, 'commune');

const commune: NotionGuidee = {
  id: 'gcm1-commune',
  title: 'La commune',
  memo: [
    'Ta **commune** est ton village ou ta ville.',
    'Un **maire** la dirige, avec des **adjoints** et un **conseil municipal**.',
    'Elle est dans une **région** : apprends à la **localiser**.',
  ],
  sens: {
    type: 'histoire',
    text: 'Ta commune a une longue histoire : en France, la commune a été instituée en 1789.',
    source: 'insee-definition-commune',
    citation:
      "La commune est la subdivision administrative la plus ancienne, puisqu'elle a succédé aux villes et paroisses du Moyen Âge. Elle a été instituée en 1789",
  },
  faits: [
    {
      ...COMMUNE_INSEE,
      q: 'Qu’est-ce que la commune, en France ?',
      a: 'la plus petite division administrative',
      wrong: [
        { label: 'la plus grande division administrative', why: 'C’est l’inverse : la commune est la plus petite.' },
        { label: 'un ensemble de montagnes', why: 'Un ensemble de montagnes est un massif.' },
        { label: 'une région', why: 'Une région est bien plus grande qu’une commune.' },
      ],
      gap: ['La commune est la plus petite division ', ' française (mot en adm).', ['administrative']],
      indice: 'Pense à ton village ou à ta ville.',
      etapes: ['Compare ta ville avec toute la France.', 'Cherche la plus petite division.'],
    },
    {
      ...COMMUNE_INSEE,
      q: 'Qui administre ta commune ?',
      a: 'le maire',
      wrong: [
        { label: 'le directeur de l’école', why: 'Il dirige une école, pas toute la commune.' },
        { label: 'le préfet', why: 'Le préfet n’est pas à la tête de la commune.' },
        { label: 'un adjoint', why: 'L’adjoint aide la personne à la tête de la commune.' },
      ],
      gap: ['La commune est administrée par le ', '.', ['maire']],
      indice: 'Cette personne travaille à la mairie.',
      etapes: ['Pense à la mairie de ta commune.', 'Cherche la personne qui est à sa tête.'],
    },
    {
      ...COMMUNE_TLFI,
      q: 'Qui assiste le maire ?',
      a: 'des adjoints et un conseil municipal',
      wrong: [
        { label: 'des élèves et un conseil de classe', why: 'Le conseil de classe concerne l’école.' },
        { label: 'des arbitres et un club', why: 'Les arbitres s’occupent du sport.' },
        { label: 'des facteurs et une poste', why: 'La poste distribue le courrier.' },
      ],
      gap: ['Le maire est assisté d’adjoints et d’un conseil ', ' (mot en m).', ['municipal']],
      indice: 'Pense aux personnes qui travaillent pour la commune.',
      etapes: ['Pense : le maire ne travaille pas seul.', 'Cherche un groupe lié à la commune.'],
    },
    {
      ...COMMUNE_TLFI,
      q: 'Comment appelle-t-on les personnes qui assistent le maire de près ?',
      a: 'des adjoints',
      wrong: [
        { label: 'des préfets', why: 'Un préfet n’est pas l’assistant du maire.' },
        { label: 'des directeurs', why: 'Un directeur dirige, par exemple, une école.' },
        { label: 'des facteurs', why: 'Le facteur distribue le courrier.' },
      ],
      gap: ['Le maire est assisté d’', ' et d’un conseil municipal (mot en adj).', ['adjoints', 'adjointes']],
      indice: 'Ce mot commence par « adj ».',
      etapes: ['Pense à des aides placés près du maire.', 'Cherche un mot qui commence par « adj ».'],
    },
    {
      ...RENNES,
      q: 'La ville de Rennes est une commune. Où la trouve-t-on ?',
      a: 'dans la région Bretagne',
      wrong: [
        { label: 'dans la région Corse', why: 'Rennes n’est pas en Corse : elle est en Bretagne.' },
        { label: 'dans la région Occitanie', why: 'Rennes n’est pas en Occitanie : elle est en Bretagne.' },
        { label: 'dans la région Normandie', why: 'Rennes n’est pas en Normandie : elle est en Bretagne.' },
      ],
      gap: ['La commune de Rennes est dans la région ', ' (mot en B).', ['Bretagne']],
      indice: 'Cette région est à l’ouest de la France.',
      etapes: ['Pense à la carte de la France.', 'Cherche Rennes dans l’ouest du pays.'],
    },
    {
      q: 'Ta commune est dans un territoire plus vaste. Lequel ?',
      a: 'une région',
      wrong: [
        { label: 'ta rue', why: 'Ta rue est plus petite que ta commune.' },
        { label: 'ta classe', why: 'Ta classe est plus petite que ta commune.' },
        { label: 'ton immeuble', why: 'Ton immeuble est plus petit que ta commune.' },
      ],
      gap: ['Au-dessus de ta commune, il y a ta ', ', puis la France (mot en r).', ['région', 'region']],
      indice: 'Cherche un territoire plus grand que ta ville.',
      etapes: ['Compare la taille de chaque réponse.', 'Garde le territoire plus grand que ta commune.'],
      quote: PROG_TERRITOIRES,
    },
    {
      q: 'Que veut dire « localiser » ta commune ?',
      a: 'montrer où elle se trouve',
      wrong: [
        { label: 'changer son nom', why: 'On garde son nom : on cherche sa place.' },
        { label: 'compter ses habitants', why: 'Compter les habitants ne dit pas où elle est.' },
        { label: 'dessiner sa mairie', why: 'Un dessin de la mairie ne dit pas où est la commune.' },
      ],
      gap: ['Montrer ta commune sur la carte, c’est la ', ' (verbe en loc).', ['localiser']],
      indice: 'Pense à une carte et à ton doigt.',
      etapes: ['Imagine ton doigt posé sur une carte.', 'Demande-toi ce que tu montres.'],
      quote: PROG_LOCALISER,
    },
  ],
  paires3: [
    ['Commune', 'ton village ou ta ville'],
    ['Maire', 'il dirige la commune'],
    ['Région', 'un territoire plus grand que la commune'],
  ],
  paires5: [
    ['Commune', 'ton village ou ta ville'],
    ['Maire', 'il dirige la commune'],
    ['Région', 'un territoire plus grand que la commune'],
    ['Adjoint', 'une personne qui aide le maire'],
    ['Localiser', 'dire où se trouve un lieu'],
  ],
  libres: [
    {
      ...COMMUNE_TLFI,
      q: 'Écris qui a l’autorité sur une commune.',
      accepted: MAIRE,
      traps: [
        { text: 'directeur', why: 'Un directeur dirige une école, pas la commune.' },
        { text: 'préfet', why: 'Le préfet n’est pas à la tête de la commune.' },
      ],
      indice: 'Cette personne travaille à la mairie.',
      etapes: ['Pense à la mairie.', 'Cherche la personne à la tête de la commune.'],
    },
    {
      ...COMMUNE_TLFI,
      q: 'Complète : le maire est assisté d’adjoints et d’un conseil… Écris le mot.',
      accepted: ['municipal', 'conseil municipal', 'le conseil municipal', 'un conseil municipal'],
      traps: [
        { text: 'scolaire', why: 'Un conseil scolaire parle de l’école.' },
        { text: 'régional', why: 'Un conseil régional s’occupe d’une région.' },
      ],
      indice: 'Ce mot commence par la lettre m.',
      etapes: ['Souviens-toi : il s’agit du conseil de la commune.', 'Complète « conseil » avec un mot en m.'],
    },
    {
      ...COMMUNE_TLFI,
      q: 'Qui assiste le maire, avec le conseil municipal ? Écris le mot en adj.',
      accepted: ADJOINTS,
      traps: [
        { text: 'préfets', why: 'Un préfet n’est pas l’assistant du maire.' },
        { text: 'élèves', why: 'Les élèves vont à l’école, ils n’assistent pas le maire.' },
      ],
      indice: 'Ce sont les aides les plus proches du maire.',
      etapes: ['Pense aux aides du maire.', 'Cherche un mot qui commence par « adj ».'],
    },
    {
      ...COMMUNE_INSEE,
      q: 'Écris le nom de la plus petite division administrative française.',
      accepted: COMMUNE,
      traps: [
        { text: 'région', why: 'La région est bien plus grande.' },
        { text: 'quartier', why: 'Un quartier n’est qu’une partie d’une ville.' },
      ],
      indice: 'C’est ton village ou ta ville.',
      etapes: ['Pense au territoire du maire.', 'Cherche son nom officiel.'],
    },
    {
      q: 'La Bretagne contient la commune de Rennes. Écris quel territoire est la Bretagne.',
      accepted: REGION,
      traps: [
        { text: 'commune', why: 'La Bretagne contient des communes : elle est plus grande.' },
        { text: 'pays', why: 'Le pays est la France. La Bretagne en est une partie.' },
      ],
      indice: 'Ce mot commence par la lettre r.',
      etapes: ['Compare la Bretagne avec une seule ville.', 'Cherche le nom de ce grand territoire.'],
      quote: PROG_TERRITOIRES,
    },
    {
      q: 'Commune, région, France : tu regardes chaque fois à une autre… Écris le mot.',
      accepted: ECHELLE,
      traps: [
        { text: 'couleur', why: 'La couleur ne change pas la taille du territoire.' },
        { text: 'distance', why: 'On parle ici de la taille du territoire regardé.' },
      ],
      indice: 'Ce mot commence par la lettre é.',
      etapes: ['Imagine que tu t’approches puis t’éloignes d’une carte.', 'Cherche le mot pour cette taille de vue.'],
      quote: PROG_LOCALISER,
    },
  ],
  docs: [
    {
      title: 'À la mairie',
      lines: [
        'Dans un village, une femme est à la tête de la commune.',
        'Deux personnes l’assistent de près.',
        'Un groupe d’élus de la commune se réunit avec elle.',
      ],
      qs: [
        {
          ...COMMUNE_TLFI,
          q: 'Écris le nom de sa fonction.',
          accepted: MAIRE,
          traps: [
            { text: 'adjointe', why: 'Les adjoints l’assistent : elle, elle dirige.' },
            { text: 'directrice', why: 'Une directrice dirige une école.' },
          ],
          indice: 'Cherche la personne à la tête de la commune.',
          etapes: ['Lis la première ligne.', 'Cherche le nom de la personne qui dirige.'],
        },
        {
          ...COMMUNE_TLFI,
          q: 'Comment appelle-t-on les deux personnes qui l’assistent ? Mot en adj.',
          accepted: ADJOINTS,
          traps: [
            { text: 'maires', why: 'Il n’y a qu’un maire : les deux personnes l’assistent.' },
            { text: 'préfets', why: 'Un préfet n’est pas l’assistant du maire.' },
          ],
          indice: 'Ce sont des aides très proches d’elle.',
          etapes: ['Lis la deuxième ligne.', 'Cherche le nom des aides du maire.'],
        },
        {
          ...COMMUNE_TLFI,
          q: 'Comment appelle-t-on le groupe de la troisième ligne ? Écris deux mots.',
          accepted: ['conseil municipal', 'le conseil municipal', 'un conseil municipal'],
          traps: [
            { text: 'conseil de classe', why: 'Le conseil de classe concerne l’école.' },
            { text: 'conseil régional', why: 'Ce conseil-là s’occupe d’une région.' },
          ],
          indice: 'Le premier mot est « conseil ».',
          etapes: ['Lis la troisième ligne.', 'Complète « conseil » avec un second mot.'],
        },
      ],
    },
    {
      title: 'Sur la carte',
      lines: [
        'Un élève habite à Rennes, une ville qui a un maire.',
        'Il la cherche dans la Bretagne, sur la carte.',
        'Puis il s’éloigne pour voir toute la France.',
      ],
      qs: [
        {
          ...RENNES,
          q: 'Rennes a un maire : quel territoire est-elle ? Mot en com.',
          accepted: COMMUNE,
          traps: [
            { text: 'région', why: 'La région, c’est la Bretagne. Rennes est plus petite.' },
            { text: 'ville', why: 'Oui, c’est une ville. Cherche le nom du territoire du maire.' },
          ],
          indice: 'Une ville avec un maire porte ce nom.',
          etapes: ['Lis la première ligne.', 'Cherche le nom du territoire dirigé par un maire.'],
        },
        {
          q: 'Quel territoire est la Bretagne ? Écris le mot.',
          accepted: REGION,
          traps: [
            { text: 'commune', why: 'La commune, c’est Rennes.' },
            { text: 'continent', why: 'Un continent est bien plus grand que la France.' },
          ],
          indice: 'Elle est plus grande que Rennes, plus petite que la France.',
          etapes: ['Lis la deuxième ligne.', 'Compare la Bretagne avec Rennes et la France.'],
          quote: PROG_TERRITOIRES,
        },
        {
          q: 'Quand il s’éloigne, il change de quoi ? Écris un mot en é.',
          accepted: ECHELLE,
          traps: [
            { text: 'région', why: 'Il reste dans le même pays : c’est la taille de la vue qui change.' },
            { text: 'commune', why: 'Il ne déménage pas : il change sa vue.' },
          ],
          indice: 'Ce mot parle de la taille de la vue.',
          etapes: ['Lis la dernière ligne.', 'Cherche le mot pour la taille de la vue.'],
          quote: PROG_LOCALISER,
        },
      ],
    },
  ],
};

// ——— Notion 3 : la France sur la carte ———

/** Régions de l’Hexagone et de Corse du registre des cartes (INSEE, COG 2025). */
const REGIONS_CARTE = zoneIds('france-regions');
/** Régions les plus connues : niveaux 1 et 3. */
const REGIONS_FACILES = ['53', '94', '11', '93', '75', '84', '44', '76'];
/** Régions au nom court à écrire : niveau 5. */
const REGIONS_ECRIRE = ['53', '94', '11', '75', '76', '44'];
const ARTICLES: Readonly<Record<string, string>> = {
  '53': 'la ',
  '94': 'la ',
  '11': 'l’',
  '75': 'la ',
  '76': 'l’',
  '44': 'le ',
};
const nom = (map: 'france-regions' | 'europe' | 'monde', zone: string) => zoneName(map, zone) ?? zone;

const others = (rng: Rng, list: readonly string[], skip: string, n: number) =>
  rng.shuffle(list.filter((x) => x !== skip)).slice(0, n);

/** Question de carte : repère A sur une région, un pays ou un continent (niveaux 1 et 2). */
function repereA(rng: Rng, level: Level): QuestionDraft {
  const n = level === 1 ? 2 : 3;
  const kind = rng.int(0, 2);
  const prefix = level === 1 ? '' : 'Attention aux pièges ! ';
  if (kind === 0) {
    const pool = level === 1 ? REGIONS_FACILES : REGIONS_CARTE;
    const z = rng.pick(pool);
    const wrong = others(rng, pool, z, n).map((o) => ({
      label: nom('france-regions', o),
      why: `${nom('france-regions', o)} est une autre région : regarde où est le repère A.`,
    }));
    return {
      prompt: `${prefix}Sur cette carte de la France, quelle région porte le repère A ?`,
      figure: { kind: 'map', map: 'france-regions', highlight: [z], marks: [{ zone: z, label: 'A' }] },
      ...choice(rng, nom('france-regions', z), wrong),
      hint: 'Regarde si le repère A est au nord ou au sud.',
      steps: bulles(
        { etapes: ['Regarde où est posé le repère A.', 'Cherche la mer et les voisines autour de lui.'] },
        nom('france-regions', z),
      ),
      targetSeconds: 25,
    };
  }
  if (kind === 1) {
    const pool = ['esp', 'deu', 'ita', 'bel', 'che', 'prt', 'gbr'];
    const wrong = others(rng, pool, 'fra', n).map((o) => ({
      label: nom('europe', o),
      why: `${nom('europe', o)} est un autre pays : ce n’est pas celui du repère A.`,
    }));
    return {
      prompt: `${prefix}Sur cette carte de l’Europe, quel pays porte le repère A ?`,
      figure: { kind: 'map', map: 'europe', highlight: ['fra'], marks: [{ zone: 'fra', label: 'A' }] },
      ...choice(rng, 'France', wrong),
      hint: 'Regarde la forme du pays coloré.',
      steps: bulles(
        { etapes: ['Observe le pays coloré sur la carte.', 'Compare sa forme avec les pays que tu connais.'] },
        'France',
      ),
      targetSeconds: 25,
    };
  }
  const pool = ['afrique', 'asie', 'amerique-nord', 'amerique-sud', 'oceanie'];
  const wrong = others(rng, pool, 'europe', n).map((o) => ({
    label: nom('monde', o),
    why: `${nom('monde', o)} est un autre continent : ce n’est pas celui du repère A.`,
  }));
  return {
    prompt: `${prefix}Sur ce planisphère, quel continent porte le repère A ?`,
    figure: { kind: 'map', map: 'monde', highlight: ['europe'], marks: [{ zone: 'europe', label: 'A' }] },
    ...choice(rng, 'Europe', wrong),
    hint: 'La France se trouve sur ce continent.',
    steps: bulles(
      { etapes: ['Observe le continent coloré sur le planisphère.', 'Cherche la France dans ce continent.'] },
      'Europe',
    ),
    targetSeconds: 25,
  };
}

/** Toucher une région sur la carte (niveaux 3 et 4). */
function toucherRegion(rng: Rng, level: Level): QuestionDraft {
  const pool = level === 3 ? REGIONS_FACILES : REGIONS_CARTE;
  const z = rng.pick(pool);
  const traps: Trap[] = others(rng, pool, z, 2).map((o) => ({
    zone: o,
    why: `Tu as touché ${nom('france-regions', o)}. Cherche ${nom('france-regions', z)}.`,
  }));
  return {
    prompt: `Touche la région **${nom('france-regions', z)}** sur la carte.`,
    figure: { kind: 'map', map: 'france-regions' },
    answer: { kind: 'zone', map: 'france-regions', zone: z },
    traps,
    hint: 'Demande-toi d’abord : au nord ou au sud ?',
    steps: bulles(
      { etapes: ['Lis bien le nom de la région demandée.', 'Écarte les régions que tu sais déjà placer.'] },
      nom('france-regions', z),
    ),
    targetSeconds: 30,
  };
}

/** Écritures acceptées d’un nom de région : avec ou sans accents, traits d’union, article ou « région ». */
function ecritures(zone: string): string[] {
  const name = nom('france-regions', zone);
  const sansAccents = name.normalize('NFD').replace(/\p{Diacritic}/gu, '');
  const formes = [name, sansAccents].flatMap((f) => [f, f.replaceAll('-', ' '), f.replaceAll(' ', '-')]);
  return [...new Set(avec([ARTICLES[zone] ?? '', 'région ', 'la région '], ...formes))];
}

/** Écrire le nom d’une des trois régions repérées (niveau 5). */
function troisReperes(rng: Rng): QuestionDraft {
  const cibleZone = rng.pick(REGIONS_ECRIRE);
  const zones = rng.shuffle([cibleZone, ...others(rng, REGIONS_CARTE, cibleZone, 2)]);
  const lettres = ['A', 'B', 'C'];
  const lettre = lettres[zones.indexOf(cibleZone)] ?? 'A';
  const cible = nom('france-regions', cibleZone);
  const traps: Trap[] = zones
    .filter((z) => z !== cibleZone)
    .map((z) => ({
      text: nom('france-regions', z),
      why: `${nom('france-regions', z)} porte une autre lettre. Regarde la lettre ${lettre}.`,
    }));
  return {
    prompt: `Trois régions sont repérées. Écris le nom de la région ${lettre}.`,
    figure: {
      kind: 'map',
      map: 'france-regions',
      highlight: zones,
      marks: zones.map((zone, i) => ({ zone, label: lettres[i] ?? 'A' })),
    },
    answer: { kind: 'text', accepted: ecritures(cibleZone) },
    traps,
    hint: `Trouve la lettre ${lettre}, puis pense aux régions autour.`,
    steps: bulles(
      {
        etapes: [
          `Trouve la lettre ${lettre} sur la carte.`,
          'Observe la place de la région : nord, sud ou bord de mer.',
        ],
      },
      cible,
    ),
    targetSeconds: 45,
  };
}

const carteFrance = (rng: Rng, level: Level): QuestionDraft => {
  if (level <= 2) return repereA(rng, level);
  if (level <= 4) return toucherRegion(rng, level);
  return troisReperes(rng);
};

/** Lignes exactes du fichier « Régions » du Code officiel géographique 2025 (régions de France métropolitaine). */
export const LIGNES_REGIONS: readonly string[] = [
  '"11","75056","1","ILE DE FRANCE","Île-de-France","Île-de-France"',
  '"24","45234","2","CENTRE VAL DE LOIRE","Centre-Val de Loire","Centre-Val de Loire"',
  '"27","21231","0","BOURGOGNE FRANCHE COMTE","Bourgogne-Franche-Comté","Bourgogne-Franche-Comté"',
  '"28","76540","0","NORMANDIE","Normandie","Normandie"',
  '"32","59350","4","HAUTS DE FRANCE","Hauts-de-France","Hauts-de-France"',
  '"44","67482","2","GRAND EST","Grand Est","Grand Est"',
  '"52","44109","4","PAYS DE LA LOIRE","Pays de la Loire","Pays de la Loire"',
  '"53","35238","0","BRETAGNE","Bretagne","Bretagne"',
  '"75","33063","3","NOUVELLE AQUITAINE","Nouvelle-Aquitaine","Nouvelle-Aquitaine"',
  '"76","31555","1","OCCITANIE","Occitanie","Occitanie"',
  '"84","69123","1","AUVERGNE RHONE ALPES","Auvergne-Rhône-Alpes","Auvergne-Rhône-Alpes"',
  '"93","13055","0","PROVENCE ALPES COTE D AZUR","Provence-Alpes-Côte d\'Azur","Provence-Alpes-Côte d\'Azur"',
  '"94","2A004","0","CORSE","Corse","Corse"',
];
const NB_REGIONS = String(LIGNES_REGIONS.length);
const COG = { quote: LIGNES_REGIONS.join(' '), src: 'insee-cog-2025-regions' };
const ligne = (code: string) => ({
  quote: LIGNES_REGIONS.find((l) => l.startsWith(`"${code}"`)) ?? '',
  src: 'insee-cog-2025-regions',
});

const EUROPE = avec(['l’', 'en '], 'Europe');
const MONDE = avec(['le '], 'monde');
const NOMBRE = [NB_REGIONS, 'treize', `${NB_REGIONS} régions`, 'treize régions'];
const FRANCE = avec(['la ', 'en '], 'France');

const franceCarte: NotionGuidee = {
  id: 'gcm1-france-carte',
  title: 'La France sur la carte',
  memo: [
    'Pars de ta **commune**, puis va vers ta **région** et la France.',
    'Continue avec l’Europe et le monde : change d’**échelle**.',
    'Un lieu que tu sais placer devient un **repère**.',
  ],
  sens: {
    type: 'metier',
    text: 'Les cartes et les photos font partie des outils du géographe.',
    source: 'cycle3-2020',
    citation:
      'En privilégiant les outils du géographe (documents cartographiques, photographies, systèmes d’information géographique)',
  },
  faits: [
    {
      q: 'Quel est le plus vaste de ces territoires ?',
      a: 'le monde',
      wrong: [
        { label: 'la région', why: 'La région est la plus petite de la liste.' },
        { label: 'la France', why: 'La France est plus petite que l’Europe et le monde.' },
        { label: 'l’Europe', why: 'L’Europe est plus petite que le monde.' },
      ],
      gap: ['Région, France, Europe, puis le plus vaste : le ', ' (mot en m).', ['monde']],
      indice: 'Cherche celui qui contient tous les autres.',
      etapes: ['Compare les tailles de ces territoires.', 'Cherche celui qui contient les trois autres.'],
      quote: PROG_TERRITOIRES,
    },
    {
      ...ligne('53'),
      q: 'Qu’est-ce que la Bretagne ?',
      a: 'une région de France',
      wrong: [
        { label: 'un fleuve de France', why: 'La Bretagne n’est pas un cours d’eau.' },
        { label: 'un continent', why: 'Un continent est bien plus grand que la France.' },
        { label: 'un pays voisin', why: 'La Bretagne fait partie de la France.' },
      ],
      gap: ['La Bretagne est une ', ' de France (mot en r).', ['région', 'region']],
      indice: 'C’est un grand territoire à l’intérieur du pays.',
      etapes: ['Pense à la carte de la France.', 'Compare la Bretagne avec une commune et un pays.'],
    },
    {
      q: 'Sur quel continent se trouve la France métropolitaine ?',
      a: 'l’Europe',
      wrong: [
        { label: 'l’Afrique', why: 'L’Afrique est un autre continent.' },
        { label: 'l’Asie', why: 'L’Asie est un autre continent.' },
        { label: 'l’Océanie', why: 'L’Océanie est un autre continent.' },
      ],
      gap: ['La France métropolitaine est en ', '.', ['Europe']],
      indice: 'L’Espagne et l’Italie sont sur le même continent.',
      etapes: ['Imagine un planisphère.', 'Cherche la France et ses voisins.'],
      quote: PROG_TERRITOIRES,
    },
    {
      q: 'Quelle liste va du plus petit au plus grand ?',
      a: 'région, France, Europe, monde',
      wrong: [
        { label: 'monde, Europe, France, région', why: 'Cette liste va du plus grand au plus petit.' },
        { label: 'France, région, monde, Europe', why: 'La région est plus petite que la France.' },
        { label: 'Europe, région, monde, France', why: 'Cette liste est mélangée.' },
      ],
      gap: ['Après la région vient la ', ', puis l’Europe, puis le monde.', ['France']],
      indice: 'Commence par le territoire le plus proche de toi.',
      etapes: ['Commence par le plus petit territoire.', 'Vérifie que chaque territoire contient le précédent.'],
      quote: PROG_TERRITOIRES,
    },
    {
      ...COG,
      q: 'Combien de régions compte la France métropolitaine ?',
      a: NB_REGIONS,
      wrong: [
        { label: '5', why: '5 est le nombre de régions d’outre-mer.' },
        { label: '18', why: '18 compte aussi les régions d’outre-mer.' },
        { label: '12', why: `Il en manque une : il y en a ${NB_REGIONS}.` },
      ],
      gap: ['La France métropolitaine compte ', ' régions (écris un nombre).', [NB_REGIONS, 'treize']],
      indice: 'Il y en a plus de dix.',
      etapes: ['Compte les régions sur la carte de France.', 'Ajoute la Corse, sans les territoires lointains.'],
    },
    {
      q: 'Quel est le plus petit de ces territoires ?',
      a: 'la commune',
      wrong: [
        { label: 'le monde', why: 'Le monde est le plus vaste de tous.' },
        { label: 'la France', why: 'La France contient de nombreuses communes.' },
        { label: 'la région', why: 'Une région regroupe des communes.' },
      ],
      gap: ['Le plus petit territoire, avant la région, est la ', ' (mot en com).', ['commune']],
      indice: 'Cherche celui qui est contenu dans tous les autres.',
      etapes: ['Compare les tailles de ces territoires.', 'Cherche celui que les trois autres dépassent.'],
      quote: PROG_TERRITOIRES,
    },
  ],
  paires3: [
    ['Commune', 'ton village ou ta ville'],
    ['Région', 'un territoire qui regroupe des communes'],
    ['Europe', 'le continent de la France'],
  ],
  paires5: [
    ['Commune', 'ton village ou ta ville'],
    ['Région', 'un territoire qui regroupe des communes'],
    ['Europe', 'le continent de la France'],
    ['France', 'un pays d’Europe'],
    ['Monde', 'tous les continents et les océans'],
  ],
  ordre: {
    reperes: ['Ma commune', 'Ma région', 'La France', 'L’Europe', 'Le monde'],
    indice: 'Commence par le lieu le plus proche de toi.',
    etapes: [
      'Place en premier le plus petit territoire.',
      'Ajoute ensuite chaque territoire qui contient le précédent.',
    ],
    reponse: 'commune, région, France, Europe, monde',
  },
  libres: [
    {
      q: 'Écris le nom du continent où se trouve la France métropolitaine.',
      accepted: EUROPE,
      traps: [
        { text: 'Asie', why: 'L’Asie est un autre continent.' },
        { text: 'Afrique', why: 'L’Afrique est un autre continent.' },
      ],
      indice: 'L’Espagne et l’Italie sont sur ce continent.',
      etapes: ['Imagine un planisphère.', 'Cherche le continent de la France.'],
      quote: PROG_TERRITOIRES,
    },
    {
      q: 'Écris le territoire qui contient tous les continents et les océans.',
      accepted: [...MONDE, 'la Terre', 'Terre'],
      traps: [
        { text: 'Europe', why: 'L’Europe n’est qu’un continent.' },
        { text: 'France', why: 'La France n’est qu’un pays.' },
      ],
      indice: 'C’est la plus grande de toutes les échelles.',
      etapes: ['Imagine que tu regardes la Terre de très loin.', 'Cherche le nom du territoire le plus vaste.'],
      quote: PROG_TERRITOIRES,
    },
    {
      ...COG,
      q: 'Écris le nombre de régions de la France métropolitaine.',
      accepted: NOMBRE,
      traps: [
        { text: '18', why: '18 compte aussi l’outre-mer.' },
        { text: '5', why: '5 est le nombre de régions d’outre-mer.' },
      ],
      indice: 'Il y en a plus de dix.',
      etapes: ['Compte les régions de la carte de France.', 'Ajoute bien la Corse.'],
    },
    {
      ...ligne('76'),
      q: 'L’Occitanie, la Normandie et la Bretagne sont des… Écris le mot.',
      accepted: ['régions', 'regions', 'des régions', 'des regions', 'les régions', 'région', 'region'],
      traps: [
        { text: 'communes', why: 'Ces territoires contiennent des communes.' },
        { text: 'pays', why: 'Ces territoires font partie d’un seul pays.' },
      ],
      indice: 'Ce mot commence par la lettre r.',
      etapes: ['Pense à la carte découpée de la France.', 'Cherche le nom de ces grands morceaux.'],
    },
    {
      q: 'Écris le nom du pays qui contient la Bretagne et la Corse.',
      accepted: FRANCE,
      traps: [
        { text: 'Europe', why: 'L’Europe est un continent, pas un pays.' },
        { text: 'Italie', why: 'L’Italie est un pays voisin.' },
      ],
      indice: 'Ces deux régions sont dans le même pays.',
      etapes: ['Pense aux régions que tu connais.', 'Cherche le pays qui les réunit.'],
      quote: PROG_TERRITOIRES,
    },
  ],
  docs: [
    {
      title: 'Un voyage sur la carte',
      lines: [
        'Une élève part de sa commune.',
        'Elle regarde sa région, puis son pays, la France.',
        'Ensuite, elle regarde le continent de la France.',
        'Elle finit avec tous les continents et tous les océans.',
      ],
      qs: [
        {
          q: 'Écris le nom du continent qu’elle regarde.',
          accepted: EUROPE,
          traps: [
            { text: 'France', why: 'La France est son pays, pas un continent.' },
            { text: 'Afrique', why: 'La France ne se trouve pas en Afrique.' },
          ],
          indice: 'La France est un pays de ce continent.',
          etapes: ['Lis la troisième ligne.', 'Cherche le continent de la France.'],
          quote: PROG_TERRITOIRES,
        },
        {
          q: 'Écris le nom du territoire de la dernière ligne.',
          accepted: [...MONDE, 'la Terre', 'Terre'],
          traps: [
            { text: 'Europe', why: 'L’Europe n’est qu’un des continents.' },
            { text: 'région', why: 'La région est bien plus petite.' },
          ],
          indice: 'C’est le plus vaste de tous.',
          etapes: ['Lis la dernière ligne.', 'Cherche le nom du territoire le plus vaste.'],
          quote: PROG_TERRITOIRES,
        },
      ],
    },
    {
      title: 'Une lettre',
      lines: [
        'Une élève écrit à son correspondant :',
        '« Ma commune est au bord de la mer.',
        'Elle se trouve en Bretagne. »',
      ],
      qs: [
        {
          ...ligne('53'),
          q: 'Quel genre de territoire est la Bretagne ? Écris un mot.',
          accepted: REGION,
          traps: [
            { text: 'commune', why: 'La commune de l’élève est dans la Bretagne.' },
            { text: 'pays', why: 'La Bretagne fait partie d’un pays.' },
          ],
          indice: 'La Bretagne contient des communes.',
          etapes: ['Lis la dernière ligne de la lettre.', 'Compare la Bretagne avec la commune.'],
        },
        {
          q: 'Écris le nom du pays où se trouve cette élève.',
          accepted: FRANCE,
          traps: [
            { text: 'Bretagne', why: 'La Bretagne est une région, pas un pays.' },
            { text: 'Europe', why: 'L’Europe est un continent.' },
          ],
          indice: 'La Bretagne fait partie de ce pays.',
          etapes: ['Repère la région citée.', 'Cherche le pays qui la contient.'],
          quote: PROG_TERRITOIRES,
        },
      ],
    },
    {
      title: 'La carte de la classe',
      lines: [
        'La classe affiche la carte de la France métropolitaine.',
        'Chaque région a sa couleur et son nom.',
        'La Corse est aussi sur cette carte.',
      ],
      qs: [
        {
          ...COG,
          q: 'Combien de noms de régions faut-il écrire ? Donne le nombre.',
          accepted: NOMBRE,
          traps: [
            { text: '12', why: 'N’oublie pas la Corse.' },
            { text: '18', why: '18 compte aussi l’outre-mer, absent de cette carte.' },
          ],
          indice: 'Compte la Corse avec les autres.',
          etapes: ['Lis la première et la dernière ligne.', 'Compte les régions métropolitaines, Corse comprise.'],
        },
        {
          ...ligne('94'),
          q: 'Sur cette carte, quel genre de territoire est la Corse ? Écris un mot.',
          accepted: REGION,
          traps: [
            { text: 'pays', why: 'Le pays est la France : la Corse en fait partie.' },
            { text: 'commune', why: 'La Corse compte de nombreuses communes.' },
          ],
          indice: 'Relis la deuxième et la troisième ligne.',
          etapes: ['Lis la deuxième ligne.', 'Compare la Corse avec les autres noms de la carte.'],
        },
      ],
    },
  ],
  sources: ['insee-cog-2025-regions'],
  carte: carteFrance,
};

// ——— Notion 4 : grands repères (fleuves, massifs) ———

const FLEUVE = {
  quote:
    "Cours d'eau important, généralement caractérisé par une très grande longueur et largeur, un débit abondant, des affluents nombreux, et qui se jette le plus souvent dans la mer.",
  src: 'cnrtl-fleuve',
};
const MASSIF = {
  quote:
    "Ensemble de montagnes formant un bloc continu (s'oppose à chaîne). Massif armoricain, central; massif du Mont-Blanc",
  src: 'cnrtl-massif',
};
const MONTAGNE = {
  quote:
    "Forme de relief consistant en élévations importantes de terrains, résultant d'un soulèvement du sol et caractérisée par une forte dénivellation entre sommets et fonds de vallées.",
  src: 'cnrtl-montagne',
};
const REPERES = { quote: 'Nommer et localiser les grands repères géographiques.' };
const FLEUVES = avec(LE, 'fleuve');
const MASSIFS = [...avec(LE, 'massif'), 'massif montagneux', 'un massif montagneux'];
const AFFLUENTS = avec(['des ', 'les ', 'un ', 'l’'], 'affluents', 'affluent');
const VALLEES = avec(['la ', 'les ', 'une ', 'des '], 'vallée', 'vallee', 'vallées', 'vallees');

const grandsReperes: NotionGuidee = {
  id: 'gcm1-grands-reperes',
  title: 'Grands repères (fleuves, massifs)',
  memo: [
    'Un **fleuve** est un grand cours d’eau.',
    'Un **massif** réunit des montagnes, comme le Massif central.',
    'Ce sont des **repères** à nommer et à placer.',
  ],
  sens: {
    type: 'usage',
    text: 'Les repères t’aident à situer les lieux les uns par rapport aux autres.',
    source: 'cycle3-2020',
    citation: 'Situer des lieux et des espaces les uns par rapport aux autres.',
  },
  faits: [
    {
      ...FLEUVE,
      q: 'Quel est le nom d’un grand cours d’eau qui finit souvent dans la mer ?',
      a: 'un fleuve',
      wrong: [
        { label: 'un massif', why: 'Un massif est fait de montagnes, pas d’eau.' },
        { label: 'un ruisseau', why: 'Un ruisseau est un petit cours d’eau.' },
        { label: 'un lac', why: 'Un lac est une étendue d’eau, pas un cours d’eau.' },
      ],
      gap: ['Un grand cours d’eau qui se jette dans la mer est un ', ' (mot en f).', ['fleuve']],
      indice: 'Pense à une très longue rivière qui atteint la mer.',
      etapes: ['Imagine une eau qui coule jusqu’à la mer.', 'Élimine les montagnes et les petits cours d’eau.'],
    },
    {
      ...MASSIF,
      q: 'Qu’est-ce qu’un massif ?',
      a: 'un ensemble de montagnes',
      wrong: [
        { label: 'un grand cours d’eau', why: 'Un grand cours d’eau est un fleuve.' },
        { label: 'un groupe de maisons', why: 'Un groupe de maisons forme un village.' },
        { label: 'une grande plaine', why: 'Une plaine est plate, un massif est élevé.' },
      ],
      gap: ['Un massif est un ensemble de ', ' (mot en mon).', ['montagnes']],
      indice: 'Pense à de hauts sommets réunis.',
      etapes: ['Pense au Massif central.', 'Demande-toi ce qui monte haut là-bas.'],
    },
    {
      ...MASSIF,
      q: 'Lequel de ces noms désigne des montagnes ?',
      a: 'le Massif central',
      wrong: [
        { label: 'la région Île-de-France', why: 'C’est une région : son nom ne désigne pas des montagnes.' },
        { label: 'la mer Méditerranée', why: 'Une mer est faite d’eau.' },
        { label: 'la ville de Rennes', why: 'Une ville est faite de maisons et de rues.' },
      ],
      gap: ['Le Massif central est un ensemble de ', ' (mot en mon).', ['montagnes']],
      indice: 'Cherche un nom qui annonce des hauteurs.',
      etapes: ['Lis chaque nom avec attention.', 'Pense à de hauts sommets réunis.'],
    },
    {
      ...FLEUVE,
      q: 'Où se jette le plus souvent un fleuve ?',
      a: 'dans la mer',
      wrong: [
        { label: 'dans une montagne', why: 'L’eau descend : elle ne remonte pas dans la montagne.' },
        { label: 'dans un champ', why: 'Un fleuve est trop important pour finir dans un champ.' },
        { label: 'dans une ville', why: 'Un fleuve traverse parfois une ville, puis continue.' },
      ],
      gap: ['Un fleuve se jette le plus souvent dans la ', ' (mot en m).', ['mer']],
      indice: 'Pense à l’eau salée.',
      etapes: ['Imagine le voyage de l’eau.', 'Cherche sa destination la plus fréquente.'],
    },
    {
      ...MONTAGNE,
      q: 'Une montagne est une forme de quoi ?',
      a: 'relief',
      wrong: [
        { label: 'hydrologie', why: 'L’hydrologie parle de l’eau.' },
        { label: 'climat', why: 'Le climat parle du temps qu’il fait.' },
        { label: 'végétation', why: 'La végétation parle des plantes.' },
      ],
      gap: ['Une montagne est une forme de ', ' (mot en r).', ['relief']],
      indice: 'Pense à la forme du sol.',
      etapes: ['Observe la montagne : le sol monte.', 'Cherche le mot pour la forme du sol.'],
    },
    {
      ...MONTAGNE,
      q: 'Qu’est-ce qui caractérise une montagne ?',
      a: 'une forte pente entre sommets et vallées',
      wrong: [
        { label: 'un sol tout plat', why: 'Un sol plat ressemble à une plaine.' },
        { label: 'un grand cours d’eau', why: 'Un grand cours d’eau est un fleuve.' },
        { label: 'beaucoup de maisons', why: 'Les maisons ne font pas une montagne.' },
      ],
      gap: ['Entre les sommets et le fond des ', ', la pente est forte (mot en v).', ['vallées', 'vallees']],
      indice: 'Imagine la marche vers un sommet.',
      etapes: ['Imagine le bas et le haut.', 'Compare avec un terrain plat.'],
    },
    {
      ...REPERES,
      q: 'Que veut dire connaître un grand repère géographique ?',
      a: 'le nommer et le placer sur la carte',
      wrong: [
        { label: 'le visiter chaque année', why: 'On peut connaître un lieu sans le visiter.' },
        { label: 'dessiner tous ses arbres', why: 'Un repère se nomme et se place.' },
        { label: 'compter ses cailloux', why: 'Un repère se nomme et se place.' },
      ],
      gap: [
        'Un grand repère, tu sais le nommer et le ',
        ' sur la carte.',
        ['localiser', 'situer', 'placer', 'montrer', 'repérer', 'reperer', 'trouver', 'positionner'],
      ],
      indice: 'Pense à ce que tu fais devant une carte.',
      etapes: ['Pense à une carte de France.', 'Demande-toi ce que tu sais y montrer.'],
    },
  ],
  paires3: [
    ['Fleuve', 'un grand cours d’eau'],
    ['Massif', 'un ensemble de montagnes'],
    ['Repère', 'un lieu à nommer et placer'],
  ],
  paires5: [
    ['Fleuve', 'un grand cours d’eau'],
    ['Massif', 'un ensemble de montagnes'],
    ['Repère', 'un lieu à nommer et placer'],
    ['Affluent', 'un cours d’eau qui en rejoint un autre'],
    ['Vallée', 'un creux allongé entre des hauteurs'],
  ],
  libres: [
    {
      ...FLEUVE,
      q: 'Écris le nom d’un grand cours d’eau qui se jette dans la mer.',
      accepted: FLEUVES,
      traps: [
        { text: 'massif', why: 'Un massif est fait de montagnes.' },
        { text: 'ruisseau', why: 'Un ruisseau est un petit cours d’eau.' },
      ],
      indice: 'Ce mot commence par la lettre f.',
      etapes: ['Pense à une eau qui finit en mer.', 'Cherche le mot pour ce grand cours d’eau.'],
    },
    {
      ...MASSIF,
      q: 'Écris le mot pour un ensemble de montagnes formant un bloc.',
      accepted: MASSIFS,
      traps: [
        { text: 'fleuve', why: 'Un fleuve est un cours d’eau.' },
        { text: 'chaîne', why: 'Ici, on cherche le mot pour un bloc de montagnes.' },
      ],
      indice: 'Ce mot commence par la lettre m.',
      etapes: ['Pense à des montagnes serrées en bloc.', 'Cherche le mot qui les réunit.'],
    },
    {
      ...FLEUVE,
      q: 'Écris où se jette le plus souvent un fleuve.',
      accepted: [...avec(['la ', 'dans la ', 'à la ', 'en '], 'mer'), 'océan', 'l’océan', 'dans l’océan'],
      traps: [
        { text: 'lac', why: 'Certains cours d’eau finissent dans un lac, mais pas le plus souvent.' },
        { text: 'montagne', why: 'L’eau descend : elle ne remonte pas vers la montagne.' },
      ],
      indice: 'Pense à une grande étendue d’eau salée.',
      etapes: ['Suis l’eau du fleuve jusqu’au bout.', 'Cherche la grande étendue d’eau salée.'],
    },
    {
      ...MONTAGNE,
      q: 'Écris le mot : une montagne est une forme de…',
      accepted: avec(LE, 'relief'),
      traps: [
        { text: 'climat', why: 'Le climat parle du temps qu’il fait.' },
        { text: 'paysage', why: 'Le paysage est la vue entière. Cherche la forme du sol.' },
      ],
      indice: 'Ce mot commence par la lettre r.',
      etapes: ['Pense au sol qui monte.', 'Cherche le mot pour ses bosses et ses creux.'],
    },
    {
      ...MONTAGNE,
      q: 'Écris le nom des creux situés entre les sommets d’une montagne.',
      accepted: VALLEES,
      traps: [
        { text: 'sommets', why: 'Les sommets sont en haut. On cherche le bas.' },
        { text: 'fleuves', why: 'Un fleuve est de l’eau, pas un creux du sol.' },
      ],
      indice: 'Ce mot commence par la lettre v.',
      etapes: ['Regarde en bas, entre deux sommets.', 'Cherche le nom de ce creux.'],
    },
    {
      ...REPERES,
      q: 'Écris le mot pour un lieu important que tu sais nommer et placer.',
      accepted: avec(LE, 'repère', 'repere'),
      traps: [
        { text: 'paysage', why: 'Un paysage est une vue d’ensemble.' },
        { text: 'carte', why: 'La carte est l’outil sur lequel on le place.' },
      ],
      indice: 'Ce mot commence par « rep ».',
      etapes: ['Pense à un lieu qui aide à te situer.', 'Cherche un mot qui commence par « rep ».'],
    },
  ],
  docs: [
    {
      title: 'Une randonnée',
      lines: [
        'Des marcheurs avancent entre de nombreux sommets réunis en un bloc.',
        'Ils descendent jusqu’au creux entre deux sommets.',
        'Là coule un petit cours d’eau.',
      ],
      qs: [
        {
          ...MASSIF,
          q: 'Écris le mot pour les sommets réunis en un bloc.',
          accepted: MASSIFS,
          traps: [
            { text: 'fleuve', why: 'Un fleuve est un cours d’eau.' },
            { text: 'paysage', why: 'Le paysage est la vue entière.' },
          ],
          indice: 'Relis la première ligne.',
          etapes: ['Lis la première ligne.', 'Cherche le mot pour un bloc de montagnes.'],
        },
        {
          ...MONTAGNE,
          q: 'Comment appelle-t-on le creux où ils descendent ?',
          accepted: VALLEES,
          traps: [
            { text: 'sommet', why: 'Le sommet est le point le plus haut.' },
            { text: 'massif', why: 'Le massif est tout le bloc de montagnes.' },
          ],
          indice: 'Ce mot commence par la lettre v.',
          etapes: ['Lis la deuxième ligne.', 'Cherche le nom d’un creux entre des hauteurs.'],
        },
      ],
    },
    {
      title: 'Un long voyage',
      lines: [
        'Un très long cours d’eau reçoit beaucoup d’eau de plus petits cours d’eau.',
        'À la fin, il se jette dans la mer.',
      ],
      qs: [
        {
          ...FLEUVE,
          q: 'Comment appelle-t-on ce long cours d’eau ?',
          accepted: FLEUVES,
          traps: [
            { text: 'ruisseau', why: 'Un ruisseau est petit : ici, le cours d’eau est très long.' },
            { text: 'massif', why: 'Un massif est fait de montagnes.' },
          ],
          indice: 'Regarde sa longueur et sa fin.',
          etapes: ['Lis les deux lignes.', 'Cherche le mot pour un cours d’eau qui finit en mer.'],
        },
        {
          ...FLEUVE,
          q: 'Comment appelle-t-on les petits cours d’eau qui le rejoignent ?',
          accepted: AFFLUENTS,
          traps: [
            { text: 'fleuves', why: 'Le fleuve est le grand cours d’eau qui les reçoit.' },
            { text: 'mers', why: 'La mer se trouve à la fin du voyage.' },
          ],
          indice: 'Ce mot commence par « aff ».',
          etapes: ['Lis la première ligne.', 'Cherche un mot qui commence par « aff ».'],
        },
      ],
    },
    {
      title: 'La carte du maître',
      lines: [
        'Sur une carte de France, la classe voit des montagnes réunies en un bloc.',
        'Les élèves apprennent leur nom et leur place.',
      ],
      qs: [
        {
          ...MASSIF,
          q: 'Quel mot désigne ces montagnes réunies en un bloc ?',
          accepted: MASSIFS,
          traps: [
            { text: 'fleuve', why: 'Un fleuve est un cours d’eau.' },
            { text: 'région', why: 'Une région est un territoire administratif.' },
          ],
          indice: 'Ce mot commence par la lettre m.',
          etapes: ['Lis la première ligne.', 'Cherche le mot pour ce bloc de montagnes.'],
        },
        {
          ...REPERES,
          q: 'Les élèves en font un lieu connu, nommé et placé : quel est ce mot ?',
          accepted: avec(LE, 'repère', 'repere'),
          traps: [
            { text: 'paysage', why: 'Un paysage est une vue d’ensemble.' },
            { text: 'fleuve', why: 'Le texte parle de montagnes.' },
          ],
          indice: 'Ce mot commence par « rep ».',
          etapes: ['Lis la deuxième ligne.', 'Cherche un mot qui commence par « rep ».'],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionGuidee[] = [espaceProche, commune, franceCarte, grandsReperes];
export const SKILLS: readonly Skill[] = NOTIONS.map(notionGuidee);
