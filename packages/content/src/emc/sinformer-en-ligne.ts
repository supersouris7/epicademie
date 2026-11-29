import type { Skill } from '../types.ts';
import { notion, type Notion } from './kit.ts';

/**
 * CM2, « S’informer en ligne » (lot em-cm2-02, repris) : les contenus du programme d'EMC du 13 juin 2024 sur la liberté
 * d'expression et l'information (classe de CM2, « Libertés et droits fondamentaux »). Chaque fait cite le programme
 * (registre `emc-2024`) ou, avec `from`, le texte officiel nommé. Les textes à lire du niveau 5 sont écrits pour
 * l'exercice (personnages inventés) et se terminent par une saisie.
 * Chaque explication tient en trois bulles qui disent quoi faire (docs/contenus/README.md §3) ; le texte à
 * trous a la sienne (`trou`) quand sa réponse diffère de celle du choix.
 */

const PROGRAMME =
  'Programme d’enseignement moral et civique (13 juin 2024), classe de CM2 : liberté d’expression et information';
const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de CM2.';

// ——— Textes cités hors programme d'EMC ———

const DDHC = { id: 'ddhc-1789', label: 'la Déclaration des droits de l’homme et du citoyen' };
const LOI_1881 = { id: 'loi-presse-1881', label: 'la loi de 1881 sur la liberté de la presse' };
const VP_EXPRESSION = { id: 'vie-publique-expression', label: 'le site officiel Vie publique' };
const VP_PRESSE = { id: 'vie-publique-presse', label: 'le site officiel Vie publique' };
const VP_INFOX = { id: 'vie-publique-infox', label: 'le site officiel Vie publique' };
const CYCLE3 = { id: 'cycle3-2020', label: 'le programme du CM1 à la 6e' };
const CYCLE4 = { id: 'cycle4-2020', label: 'le programme de français du collège' };

// ——— Citations exactes ———

const LIMITES = 'ces libertés comportent aussi des limites pour que la liberté des uns n’entrave pas celle des autres';
const ENCADRE =
  'la loi du 29 juillet 1881 sur la liberté de la presse, de l’imprimerie et de la librairie, encadrant cette liberté';
const RESEAUX = 'réseaux sociaux (qui ne sont pas un espace de non-droit)';
const PSEUDO = 'Aborder la notion de pseudonymes et d’anonymat';
const FIABLE = 'l’accès à une information fiable et vérifiée est essentiel en démocratie';
const DESINFO = 'Appréhender la notion de « désinformation » avec les élèves (et ses possibles conséquences)';
const BONNES =
  'Consolider les bonnes pratiques face à l’information (évoquer par exemple les lois de 2018 relatives à la manipulation de l’information)';
const ARTICLES_CIDE = 'En lien avec les articles 13 et 17 (CIDE)';

const ART4 = 'La liberté consiste à pouvoir faire tout ce qui ne nuit pas à autrui';
const ART11 = 'tout Citoyen peut donc parler, écrire, imprimer librement, sauf à répondre de l’abus de cette liberté';
const ART11_DEBUT = 'La libre communication des pensées et des opinions est un des droits les plus précieux de l’Homme';

const EXPRIMER = 'le droit d’exprimer ses opinions (sous la forme écrite, orale, audiovisuelle...)';
const RECEVOIR = 'la liberté de recevoir ou de communiquer des informations ou des idées';

const PRINCIPE_PRESSE = 'Principe fondamental des systèmes démocratiques, la liberté de la presse';
const IMPRIMERIE = 'L’imprimerie et la librairie sont libres';
const SECRET =
  'Le secret des sources des journalistes est protégé dans l’exercice de leur mission d’information du public';
const JOURNALISTE = 'le recueil d’informations et leur diffusion au public';
const METIER =
  'Est considérée comme journaliste au sens du premier alinéa toute personne qui, exerçant sa profession dans une ou plusieurs entreprises de presse, de communication au public en ligne, de communication audiovisuelle ou une ou plusieurs agences de presse, y pratique, à titre régulier et rétribué, le recueil d’informations et leur diffusion au public.';
const NOUVELLES_FAUSSES =
  'La publication, la diffusion ou la reproduction, par quelque moyen que ce soit, de nouvelles fausses, de pièces fabriquées, falsifiées ou mensongèrement attribuées à des tiers lorsque, faite de mauvaise foi, elle aura troublé la paix publique, ou aura été susceptible de la troubler, sera punie d’une amende de 45 000 euros';

const CIRCULENT = 'Ces infox ou "fake news" circulent très facilement grâce aux réseaux sociaux';
const VERIFICATEURS = 'le soutien à un réseau indépendant de vérificateurs de faits';
const DIVERSITE = 'accéder à des informations correctes ainsi qu’à une diversité de points de vue';
const DEFINITION = 'd’un fait dépourvu d’éléments vérifiables';

const ORIGINE =
  'apprennent à chercher des informations et à interroger l’origine et la pertinence de ces informations dans l’univers du numérique';
const DOCUMENTS = 'les élèves se familiarisent avec différentes sources documentaires';
const SOURCES_FIABLES = 'Identifier des sources d’informations fiables';
const RECOUPEMENT = 'comprendre l’importance de la vérification et du recoupement des sources';

const w = (label: string, why: string) => ({ label, why });
const piege = (text: string, why: string) => ({ text, why });

/** Réponses acceptées, avec et sans accents. */
const ecritures = (...mots: readonly string[]): string[] => [
  ...new Set(mots.flatMap((m) => [m, m.normalize('NFD').replace(/\p{M}/gu, '')])),
];

/** Explication guidée : l'indice, puis ce qu'il faut faire pour trouver. */
const guide = (indice: string, ensuite: string) => ({
  etapes: [indice, ensuite] as const,
  explain: ensuite,
});

/** Explication propre au texte à trous quand sa réponse diffère de celle du choix. */
const trou = (indice: string, ensuite: string) => [indice, ensuite] as const;

// ——— Notion 1 : la liberté d'expression ———

const libreExpression: Notion = {
  id: 'emcm2-liberte-expression',
  title: 'La liberté d’expression',
  version: 2,
  guide: true,
  hint: 'Pense à ce que chacun peut dire, et à ce qui protège les autres.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'La **liberté d’expression** est ton droit de donner ton **opinion** ; l’article 11 de la **DDHC** la protège.',
    'Son article 4 dit de ne pas nuire à **autrui** ; la loi de 1881 encadre la **liberté de la presse**.',
    'Avec un **pseudonyme** (faux nom) ou dans l’**anonymat** (sans nom), la loi reste : un **réseau social** n’est pas un espace de **non-droit** !',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'Pour la Déclaration de 1789, communiquer ses opinions est un des droits les plus précieux.',
      source: DDHC.id,
      citation: ART11_DEBUT,
    },
  ],
  faits: [
    {
      q: 'Qu’est-ce que la liberté d’expression te permet de faire ?',
      a: 'donner ton opinion, en respectant la loi',
      wrong: [
        w('insulter qui tu veux', 'La liberté a des limites : tu n’as pas le droit de nuire aux autres.'),
        w('obliger les autres à penser comme toi', 'Chacun garde sa liberté d’opinion.'),
        w('dire n’importe quoi sans aucune limite', 'La loi fixe des limites à la liberté d’expression.'),
      ],
      gap: ['Dire ou écrire ton avis, c’est utiliser ta liberté d’', ' (le mot commence par « ex »).', ['expression']],
      quote: EXPRIMER,
      from: VP_EXPRESSION,
      ...guide(
        'Pense à ce que tu fais quand tu donnes ton avis.',
        'Choisis ce qui respecte les autres. Par exemple, dire « Je préfère le foot » est permis.',
      ),
      trou: trou(
        'Cherche le nom de la liberté de donner son avis.',
        'Pense au verbe « exprimer » : dire ce que l’on pense. Transforme-le en nom.',
      ),
    },
    {
      avance: true,
      q: 'Quel article de la DDHC protège la libre communication des pensées et des opinions ?',
      a: 'l’article 11',
      wrong: [
        w('l’article 4', 'L’article 4 définit la liberté et ses limites en général.'),
        w('l’article 10', 'L’article 10 protège les opinions ; leur libre communication est à l’article suivant.'),
        w('l’article 1', 'L’article 1 parle de l’égalité en droits dès la naissance.'),
      ],
      gap: [
        'La libre communication des opinions est protégée par l’article ',
        ' de la DDHC (en chiffres).',
        ['11', 'onze'],
      ],
      quote: ART11_DEBUT,
      from: DDHC,
      ...guide(
        'Cherche l’article qui parle de communiquer ses pensées.',
        'Retiens : il vient juste après l’article sur les opinions, le dixième.',
      ),
    },
    {
      q: 'Complète : d’après la DDHC, on peut faire tout ce qui…',
      a: 'ne nuit pas à autrui',
      wrong: [
        w('plaît au plus fort', 'La force ne donne pas plus de liberté : chacun a les mêmes droits.'),
        w('fait rire ses amis', 'Une moquerie qui fait rire peut blesser quelqu’un.'),
        w('se fait en cachette', 'Se cacher ne rend pas une action permise : regarde si elle fait du tort.'),
      ],
      gap: ['La liberté, c’est pouvoir faire tout ce qui ne ', ' pas à autrui.', ['nuit']],
      quote: ART4,
      from: DDHC,
      ...guide(
        'Pense à la limite : les autres comptent aussi.',
        'Remarque : « autrui » veut dire les autres. Par exemple, se moquer d’un camarade lui fait du tort.',
      ),
      trou: trou(
        'Cherche le verbe qui veut dire « faire du tort ».',
        'Repère le mot de la même famille que « nuisible ». Il commence par « nu ».',
      ),
    },
    {
      q: 'Pourquoi la liberté d’expression a-t-elle des limites ?',
      a: 'pour que la liberté des uns respecte celle des autres',
      wrong: [
        w('pour que personne ne puisse parler', 'Les limites ne suppriment pas la liberté : elles protègent chacun.'),
        w('pour que seuls les adultes aient un avis', 'Les enfants aussi ont la liberté d’expression.'),
        w('pour que tout le monde pense pareil', 'La liberté d’opinion permet de penser différemment.'),
      ],
      gap: [
        'La liberté d’expression a des ',
        ' pour protéger la liberté d’autrui.',
        ecritures('limites', 'limite', 'bornes', 'règles', 'lois', 'restrictions'),
      ],
      quote: LIMITES,
      ...guide(
        'Imagine deux élèves qui veulent parler en même temps.',
        'Pense à ce qui protège chacun. Par exemple, ta liberté ne doit pas écraser celle de ton voisin.',
      ),
      trou: trou(
        'Pense à ce qu’il ne faut pas dépasser.',
        'Imagine les bords d’un terrain de sport. Cherche le mot pour ces frontières à respecter.',
      ),
    },
    {
      q: 'Sur un réseau social, que devient la loi ?',
      a: 'elle s’applique aussi',
      wrong: [
        w('elle disparaît derrière l’écran', 'Un écran ne supprime pas la loi.'),
        w('elle ne concerne que les messages sur papier', 'La loi concerne aussi ce qu’on publie en ligne.'),
        w('elle s’arrête si on utilise un pseudonyme', 'Un faux nom ne donne pas le droit de nuire.'),
      ],
      gap: ['Les réseaux sociaux ne sont pas un espace de ', ' : la loi s’y applique.', ['non-droit', 'non droit']],
      quote: RESEAUX,
      ...guide(
        'Compare avec la cour de récréation : les règles disparaissent-elles derrière un écran ?',
        'Rappelle-toi : un réseau social n’est pas un lieu sans loi.',
      ),
      trou: trou(
        'Cherche l’expression qui veut dire « sans aucune loi ».',
        'Écris « non », puis un mot qui commence par « dr ».',
      ),
    },
    {
      q: 'D’après la DDHC, que doit faire un citoyen qui abuse de sa liberté d’écrire ?',
      a: 'répondre de cet abus, selon la loi',
      wrong: [
        w('rien, car écrire est toujours permis', 'La Déclaration prévoit qu’on réponde des abus fixés par la loi.'),
        w('interdire aux autres de parler', 'Abuser d’une liberté ne donne pas le droit d’en priver les autres.'),
        w('choisir lui-même sa propre loi', 'C’est la loi, pour tous, qui fixe les cas d’abus.'),
      ],
      gap: [
        'Celui qui fait un ',
        ' de cette liberté doit en répondre, dans les cas fixés par la loi (mot qui commence par « ab »).',
        ['abus'],
      ],
      quote: ART11,
      from: DDHC,
      ...guide(
        'Pense à la fin de l’article 11 : liberté, oui, mais responsabilité.',
        'Remarque : « abuser », c’est dépasser ce que la loi permet. Par exemple, insulter dans un message.',
      ),
      trou: trou(
        'Cherche le nom pour un usage qui dépasse la loi.',
        'Pars du verbe « abuser ». Enlève la fin pour trouver le nom.',
      ),
    },
  ],
  paires3: [
    ['Opinion', 'Ce que tu penses'],
    ['Pseudonyme', 'Faux nom que l’on choisit'],
    ['Abus', 'Usage qui dépasse la loi'],
  ],
  paires5: [
    ['Opinion', 'Ce que tu penses'],
    ['Pseudonyme', 'Faux nom que l’on choisit'],
    ['Article 11 de la DDHC', 'Libre communication des opinions'],
    ['Article 4 de la DDHC', 'Ne pas nuire à autrui'],
    ['Loi de 1881', 'Liberté de la presse'],
  ],
  libres: [
    {
      q: 'Sur un jeu, Noa choisit de s’appeler « Comète ». Écris le mot de la leçon pour ce faux nom.',
      accepted: ['pseudonyme', 'un pseudonyme', 'pseudo', 'un pseudo'],
      traps: [
        piege('anonymat', 'L’anonymat, c’est ne pas dire qui l’on est. Ici, on cherche le faux nom lui-même.'),
        piege('surnom', 'Un surnom est souvent donné par les autres. La leçon utilise un autre mot.'),
      ],
      quote: PSEUDO,
      ...guide(
        'Pense au nom inventé que l’on choisit pour jouer.',
        'Rappelle-toi la leçon : ce faux nom a un mot précis. On le raccourcit souvent en six lettres.',
      ),
    },
    {
      q: 'Écris en chiffres l’année de la loi du 29 juillet sur la liberté de la presse.',
      accepted: ['1881'],
      traps: [
        piege('1789', '1789 est l’année de la DDHC. La loi sur la presse est plus récente.'),
        piege('2018', 'En 2018, d’autres lois ont visé la manipulation de l’information.'),
      ],
      quote: ENCADRE,
      ...guide(
        'Cherche une date de la fin des années 1800.',
        'Distingue les dates : la DDHC est plus ancienne. La loi cherchée vient près d’un siècle après.',
      ),
    },
    {
      q: 'La DDHC dit : « tout Citoyen peut donc parler, écrire, imprimer… ». Écris le mot qui suit.',
      accepted: ['librement'],
      traps: [
        piege('toujours', 'La liberté a des limites : le texte ne dit pas « toujours ».'),
        piege('seulement', 'Le texte donne une liberté, il ne la réduit pas avec « seulement ».'),
      ],
      quote: ART11,
      from: DDHC,
      ...guide(
        'Pense à la façon dont on peut parler avec cette liberté.',
        'Cherche un mot en « -ment » formé sur « libre ».',
      ),
    },
    {
      q: 'Lou publie un avis sans dire du tout qui elle est. Écris le nom de cette situation.',
      accepted: ['anonymat', 'l’anonymat', 'un anonymat'],
      traps: [
        piege('pseudonyme', 'Un pseudonyme est un faux nom. Ici, Lou ne donne aucun nom.'),
        piege('secret', 'Le mot cherché dit précisément que l’on ne sait pas qui parle.'),
      ],
      quote: PSEUDO,
      ...guide('Pense au cas où aucun nom n’est donné.', 'Cherche le mot de la famille d’« anonyme ».'),
    },
    {
      q: 'Écris le numéro de l’article de la DDHC qui dit que la liberté ne doit pas nuire à autrui.',
      accepted: ['4', 'quatre', 'article 4', 'l’article 4'],
      traps: [
        piege('11', 'L’article 11 parle de la communication des opinions.'),
        piege('10', 'L’article 10 protège les opinions.'),
      ],
      quote: ART4,
      from: DDHC,
      ...guide(
        'Cherche l’article qui définit la liberté en général.',
        'Élimine l’article des opinions, le dixième, et le suivant. Pense à un petit numéro.',
      ),
    },
  ],
  docs: [
    {
      title: 'Le journal de la classe',
      lines: [
        'Pour le journal, Zélie écrit : « Je trouve la nouvelle cantine trop bruyante. »',
        'Elle explique pourquoi et propose une idée pour faire moins de bruit.',
        'Timéo veut ajouter une moquerie sur le surveillant.',
        'La maîtresse dit : « L’avis de Zélie, oui. La moquerie, non. »',
      ],
      qs: [
        {
          q: 'Écris le mot qui complète : Zélie utilise sa liberté d’…',
          accepted: ['expression', 'liberté d’expression', 'la liberté d’expression'],
          traps: [
            piege('opinion', 'La liberté d’opinion, c’est penser. Ici, Zélie publie ce qu’elle pense.'),
            piege('insulte', 'Zélie ne blesse personne : elle donne son avis.'),
          ],
          quote: EXPRIMER,
          from: VP_EXPRESSION,
          ...guide(
            'Regarde ce que fait Zélie : elle dit son avis par écrit.',
            'Cherche le nom formé sur le verbe « exprimer ».',
          ),
        },
        {
          q: 'La maîtresse refuse la moquerie. Complète : la liberté d’expression a des…',
          accepted: ecritures(
            'limites',
            'des limites',
            'bornes',
            'des bornes',
            'règles',
            'des règles',
            'restrictions',
            'des restrictions',
          ),
          traps: [
            piege('avis', 'La maîtresse accepte les avis : elle refuse la moquerie.'),
            piege('droits', 'La question porte sur ce qu’il ne faut pas dépasser.'),
          ],
          quote: LIMITES,
          ...guide(
            'Cherche pourquoi la moquerie est refusée.',
            'Remarque : se moquer fait du tort. La liberté s’arrête avant, comme au bord d’un terrain.',
          ),
        },
      ],
    },
    {
      title: 'Un message sans vrai nom',
      lines: [
        'Sur un forum, un message signé « Ombre42 » traite un élève de nul.',
        'Maël dit : « On ne sait pas qui c’est, donc tout est permis. »',
        'Sa grande sœur répond : « Non. La loi existe aussi sur internet. »',
        'Elle lui conseille de montrer le message à un adulte.',
      ],
      qs: [
        {
          q: 'Écris le mot de la leçon qui désigne « Ombre42 », un faux nom choisi.',
          accepted: ['pseudonyme', 'un pseudonyme', 'pseudo', 'un pseudo'],
          traps: [
            piege('anonymat', 'L’anonymat désigne la situation, pas le faux nom lui-même.'),
            piege('surnom', 'Un surnom est souvent donné par les autres. La leçon utilise un autre mot.'),
          ],
          quote: PSEUDO,
          ...guide(
            'Observe la signature : est-ce un vrai nom ?',
            'Rappelle-toi la leçon : un faux nom choisi porte un mot précis.',
          ),
        },
        {
          q: 'La sœur de Maël a raison. Complète : internet n’est pas un espace de…',
          accepted: ['non-droit', 'non droit'],
          traps: [
            piege('liberté', 'On peut s’exprimer en ligne : c’est l’absence de loi qui n’existe pas.'),
            piege('loi', 'La sœur dit que la loi existe sur internet.'),
          ],
          quote: RESEAUX,
          ...guide(
            'Relis ce que répond la sœur à propos de la loi.',
            'Cherche l’expression qui veut dire « sans loi ». Elle commence par « non ».',
          ),
        },
      ],
    },
    {
      title: 'Le dessin d’Inaya',
      lines: [
        'Inaya publie un dessin sur le blog de l’école.',
        'Son dessin dit son avis : il faut plus d’arbres dans la cour.',
        'Un camarade veut l’interdire, car il pense autrement.',
        'Le maître répond que le dessin reste, car il ne blesse personne.',
      ],
      qs: [
        {
          q: 'Son dessin dit son avis. Écris le mot de la leçon qui veut dire « avis ».',
          accepted: ['opinion', 'une opinion', 'son opinion', 'l’opinion', 'point de vue', 'son point de vue'],
          traps: [
            piege('loi', 'Une loi est une règle pour tout le pays, pas l’avis d’Inaya.'),
            piege('pseudonyme', 'Un pseudonyme est un faux nom.'),
          ],
          quote: EXPRIMER,
          from: VP_EXPRESSION,
          ...guide(
            'Repère ce que montre le dessin : une idée personnelle.',
            'Cherche le mot savant pour « avis ». Il commence par « op ».',
          ),
        },
        {
          q: 'Un texte de 1789 protège la libre communication de cet avis. Écris son sigle.',
          accepted: [
            'DDHC',
            'la DDHC',
            ...ecritures('Déclaration des droits de l’homme et du citoyen'),
            ...ecritures('la Déclaration des droits de l’homme et du citoyen'),
          ],
          traps: [
            piege('CIDE', 'La CIDE est la Convention des droits de l’enfant : elle est plus récente.'),
            piege('loi de 1881', 'La loi de 1881 date de bien après 1789.'),
          ],
          quote: ART11_DEBUT,
          from: DDHC,
          ...guide(
            'Pense au grand texte des droits écrit en 1789.',
            'Prends les premières lettres de « Déclaration des droits de l’homme et du citoyen ».',
          ),
        },
      ],
    },
  ],
};

// ——— Notion 2 : la liberté de l'information ———

const libreInformation: Notion = {
  id: 'emcm2-liberte-information',
  title: 'La liberté de l’information',
  version: 2,
  guide: true,
  hint: 'Pense à ce que les journalistes publient et à ce que chacun peut lire.',
  programme: PROGRAMME,
  credit: CREDIT,
  sources: [VP_PRESSE.id],
  memo: [
    'La **liberté de l’information** : tu peux recevoir et partager des **informations** ; les articles 13 et 17 de la **Convention des droits de l’enfant** touchent à tes libertés.',
    'La **liberté de la presse** protège le travail des **journalistes** ; la loi de 1881 rend libres **imprimerie** et **librairie**.',
    'En **démocratie**, chacun doit pouvoir accéder à une information **fiable** et **vérifiée**.',
  ],
  sens: [
    {
      type: 'metier',
      text: 'Journaliste, c’est un métier : on recueille des informations et on les diffuse au public.',
      source: LOI_1881.id,
      citation: METIER,
    },
  ],
  faits: [
    {
      q: 'Que permet la liberté de l’information ?',
      a: 'recevoir et partager des informations et des idées',
      wrong: [
        w('lire les messages privés des autres', 'La vie privée est protégée : ce n’est pas s’informer.'),
        w('inventer des nouvelles et les faire croire', 'Tromper les gens n’est pas les informer.'),
        w(
          'empêcher les autres de lire un journal',
          'Cette liberté ouvre l’accès aux informations, elle ne le ferme pas.',
        ),
      ],
      gap: [
        'On a la liberté de recevoir ou de communiquer des ',
        ' ou des idées.',
        ['informations', 'information', 'infos', 'nouvelles', 'opinions'],
      ],
      quote: RECEVOIR,
      from: VP_EXPRESSION,
      ...guide(
        'Pense à lire, écouter, puis raconter à d’autres.',
        'Cherche la réponse qui respecte tout le monde. Par exemple, lire un journal puis en parler.',
      ),
      trou: trou(
        'Pense à ce que l’on trouve dans un journal.',
        'Cherche le mot pour ce qu’on apprend en lisant ou en écoutant.',
      ),
    },
    {
      q: 'Dans quel système la liberté de la presse est-elle un principe fondamental ?',
      a: 'une démocratie',
      wrong: [
        w(
          'une société où un seul chef choisit les nouvelles',
          'Si un seul choisit tout, les journaux ne sont pas libres.',
        ),
        w('une société sans aucune loi', 'La liberté de la presse est protégée par la loi.'),
        w('une société sans journaux', 'Sans journaux, la presse ne peut pas exister.'),
      ],
      gap: [
        'La liberté de la presse est un principe fondamental d’une ',
        ' (le mot commence par « dé »).',
        ecritures('démocratie'),
      ],
      quote: PRINCIPE_PRESSE,
      from: VP_PRESSE,
      ...guide(
        'Pense au pays où les citoyens participent aux décisions.',
        'Imagine des électeurs : ils doivent s’informer avant de choisir. Garde ce système-là.',
      ),
    },
    {
      q: 'Quel métier consiste à recueillir des informations et à les diffuser au public ?',
      a: 'journaliste',
      wrong: [
        w('imprimeur', 'L’imprimeur imprime le journal : il n’enquête pas.'),
        w('libraire', 'Le libraire vend des livres : il n’enquête pas.'),
        w('facteur', 'Le facteur distribue le courrier : il n’enquête pas.'),
      ],
      gap: [
        'La personne dont le métier est de recueillir et diffuser des informations s’appelle un ou une ',
        '.',
        ['journaliste', 'reporter', 'reportrice'],
      ],
      quote: JOURNALISTE,
      from: LOI_1881,
      ...guide(
        'Pense à la personne qui enquête pour un journal.',
        'Cherche qui pose des questions, puis raconte à la radio, par exemple.',
      ),
    },
    {
      avance: true,
      q: 'D’après le premier article de la loi de 1881, qu’est-ce qui est libre ?',
      a: 'l’imprimerie et la librairie',
      wrong: [
        w('la radio et la télévision', 'En 1881, la télévision n’existait pas encore.'),
        w('la poste et le téléphone', 'Cet article parle des écrits qu’on imprime et vend.'),
        w('l’école et la mairie', 'Cet article ne parle ni d’école ni de mairie.'),
      ],
      gap: ['La loi de 1881 dit : l’imprimerie et la ', ' (la vente des livres) sont libres.', ['librairie']],
      quote: IMPRIMERIE,
      from: LOI_1881,
      ...guide(
        'Pense aux métiers qui fabriquent et vendent des écrits.',
        'Choisis ce qui touche aux livres et aux journaux. Par exemple, une machine qui imprime.',
      ),
      trou: trou(
        'Pense au magasin où l’on achète des romans.',
        'Cherche le nom de ce commerce. Il commence par « lib ».',
      ),
    },
    {
      q: 'En démocratie, à quelle information est-il essentiel de pouvoir accéder ?',
      a: 'une information fiable et vérifiée',
      wrong: [
        w('une information inventée', 'Une information inventée trompe : elle n’aide pas à décider.'),
        w('une information réservée à une seule personne', 'L’accès concerne les citoyens, pas une seule personne.'),
        w('une information seulement amusante', 'Amusante ne veut pas dire vraie.'),
      ],
      gap: [
        'En démocratie, il est essentiel d’accéder à une information ',
        ' et vérifiée.',
        ecritures('fiable', 'sûre', 'vraie', 'juste', 'exacte', 'correcte'),
      ],
      quote: FIABLE,
      ...guide(
        'Pense à une information qui t’aide à bien choisir.',
        'Cherche celle en qui on peut avoir confiance. Par exemple, un horaire contrôlé deux fois.',
      ),
      trou: trou(
        'Cherche un adjectif : on peut faire confiance à cette information.',
        'Pense au mot de la famille de « se fier ».',
      ),
    },
    {
      q: 'Pour bien s’informer, à quoi faut-il accéder en plus d’informations correctes ?',
      a: 'une diversité de points de vue',
      wrong: [
        w('un seul avis pour tous', 'Un seul avis empêche de comparer.'),
        w('des rumeurs sans auteur', 'Une rumeur n’est pas une information correcte.'),
        w('des publicités seulement', 'Une publicité cherche à vendre.'),
      ],
      gap: [
        'Bien s’informer, c’est accéder à des informations correctes et à une ',
        ' de points de vue.',
        ecritures('diversité', 'variété', 'pluralité'),
      ],
      quote: DIVERSITE,
      from: VP_INFOX,
      ...guide(
        'Imagine plusieurs journaux qui ne disent pas tous la même chose.',
        'Garde la réponse qui permet de comparer. Par exemple, lire deux avis sur un parc.',
      ),
      trou: trou('Pense à des avis différents les uns des autres.', 'Cherche le nom formé sur « divers ».'),
    },
  ],
  paires3: [
    ['Presse', 'Les journaux et les magazines'],
    ['Journaliste', 'Recueille et diffuse des informations'],
    ['Démocratie', 'Les citoyens participent aux décisions'],
  ],
  paires5: [
    ['Presse', 'Les journaux et les magazines'],
    ['Journaliste', 'Recueille et diffuse des informations'],
    ['Loi de 1881', 'Liberté de la presse'],
    ['Démocratie', 'Les citoyens participent aux décisions'],
    ['Convention des droits de l’enfant', 'Ses articles 13 et 17 touchent à tes libertés'],
  ],
  libres: [
    {
      q: 'Dans ce système, les citoyens participent aux décisions et la presse libre est un principe. Écris son nom.',
      accepted: ecritures('démocratie', 'la démocratie', 'une démocratie'),
      traps: [
        piege('publicité', 'La publicité cherche à vendre : ce n’est pas un système de gouvernement.'),
        piege('mairie', 'La mairie est un lieu. On cherche une façon de gouverner.'),
      ],
      quote: PRINCIPE_PRESSE,
      from: VP_PRESSE,
      ...guide(
        'Pense à la façon de gouverner où l’on vote.',
        'Cherche un mot qui commence par « dé ». Les citoyens y choisissent.',
      ),
    },
    {
      q: 'La Convention des droits de l’enfant a un article 13 et un autre lié à tes libertés. Écris son numéro.',
      accepted: ['17', 'article 17', 'l’article 17'],
      traps: [
        piege('11', 'L’article 11 est celui de la DDHC sur les opinions.'),
        piege('13', 'Le 13 est déjà cité : on cherche le second article.'),
      ],
      quote: ARTICLES_CIDE,
      ...guide(
        'Rappelle-toi les deux numéros qui vont ensemble.',
        'Relis la leçon : elle cite la Convention avec deux numéros.',
      ),
    },
    {
      q: 'Les journalistes recueillent des informations. Écris à qui ils les diffusent (mot de la loi de 1881).',
      accepted: ['public', 'au public', 'le public', 'un public'],
      traps: [
        piege('maire', 'Ils informent tout le monde, pas une seule personne.'),
        piege('imprimeur', 'L’imprimeur fabrique le journal : l’information va plus loin.'),
      ],
      quote: JOURNALISTE,
      from: LOI_1881,
      ...guide(
        'Pense à tous ceux qui lisent, écoutent ou regardent.',
        'Cherche le mot pour cet ensemble de personnes. Il commence par « pu ».',
      ),
    },
    {
      q: 'Sam enquête, puis raconte au public ce qu’il a appris : c’est son travail. Écris son métier.',
      accepted: ['journaliste', 'un journaliste', 'reporter', 'un reporter'],
      traps: [
        piege('lecteur', 'Le lecteur reçoit l’information, il ne la recueille pas pour le public.'),
        piege('imprimeur', 'L’imprimeur imprime, il n’enquête pas.'),
      ],
      quote: JOURNALISTE,
      from: LOI_1881,
      ...guide(
        'Regarde les deux actions de Sam : chercher, puis raconter.',
        'Pense au métier de celui qui fait un journal.',
      ),
    },
    {
      q: 'Écris en chiffres l’année de la loi qui rend libres l’imprimerie et la librairie.',
      accepted: ['1881'],
      traps: [
        piege('1789', '1789 est l’année de la DDHC.'),
        piege('2018', '2018 est l’année de lois contre la manipulation de l’information.'),
      ],
      quote: IMPRIMERIE,
      from: LOI_1881,
      ...guide('Pense à la grande loi sur la liberté de la presse.', 'Cherche une année de la fin des années 1800.'),
    },
  ],
  docs: [
    {
      title: 'Deux journaux, deux titres',
      lines: [
        'Au kiosque, Lison compare deux journaux sur le futur parc de la ville.',
        'Le premier titre dit que le projet est une bonne idée.',
        'Le second journal explique pourquoi des habitants ne sont pas d’accord.',
        'Son grand-père dit : « Tu peux lire les deux, puis te faire ton avis. »',
      ],
      qs: [
        {
          q: 'Ces journaux publient librement. Complète : c’est la liberté de la…',
          accepted: ['presse', 'la presse', 'liberté de la presse'],
          traps: [
            piege('mairie', 'La mairie ne publie pas ces deux avis : ce sont des journaux.'),
            piege('ville', 'La ville est le sujet des articles, pas la liberté cherchée.'),
          ],
          quote: PRINCIPE_PRESSE,
          from: VP_PRESSE,
          ...guide(
            'Cherche le mot qui désigne l’ensemble des journaux.',
            'Pense à « les journaux et les magazines » : un seul mot les réunit.',
          ),
        },
        {
          q: 'La presse est libre. Dans quel système est-ce un principe fondamental ? Écris-le.',
          accepted: ecritures('démocratie', 'la démocratie', 'une démocratie'),
          traps: [
            piege('royaume', 'Un royaume a un roi : cela ne dit pas que la presse est libre.'),
            piege('kiosque', 'Le kiosque vend des journaux, ce n’est pas un système de gouvernement.'),
          ],
          quote: PRINCIPE_PRESSE,
          from: VP_PRESSE,
          ...guide('Pense à une façon de gouverner avec des citoyens qui votent.', 'Cherche un mot en « -cratie ».'),
        },
      ],
    },
    {
      title: 'Le reportage de Nina',
      lines: [
        'Nina travaille pour une radio.',
        'Elle interroge des commerçants et la mairie au sujet de travaux dans une rue.',
        'Puis elle raconte à l’antenne ce qu’elle a appris.',
        'Un auditeur peut ainsi comprendre ce qui se passe dans sa ville.',
      ],
      qs: [
        {
          q: 'Écris le nom du métier de Nina.',
          accepted: ['journaliste', 'une journaliste', 'reporter', 'une reporter', 'reportrice', 'une reportrice'],
          traps: [
            piege('commerçante', 'Nina interroge les commerçants, elle ne vend rien.'),
            piege('maire', 'Nina interroge la mairie, elle ne la dirige pas.'),
          ],
          quote: JOURNALISTE,
          from: LOI_1881,
          ...guide(
            'Observe ses actions : elle interroge, puis elle raconte.',
            'Cherche le métier de ceux qui informent dans un journal ou à la radio.',
          ),
        },
        {
          q: 'La loi de 1881 dit à qui l’on diffuse les informations. Écris ce mot.',
          accepted: ['public', 'au public', 'le public'],
          traps: [
            piege('maire', 'La radio ne parle pas à une seule personne.'),
            piege('commerçants', 'Les commerçants sont interrogés, mais le reportage vise plus de monde.'),
          ],
          quote: JOURNALISTE,
          from: LOI_1881,
          ...guide(
            'Pense à toutes les personnes qui peuvent écouter la radio.',
            'Cherche le mot pour cet ensemble. Il commence par « pu ».',
          ),
        },
      ],
    },
    {
      title: 'La boutique de la rue',
      lines: [
        'Monsieur Diallo ouvre une boutique où il vend des livres.',
        'Son amie Rose fabrique un petit journal du quartier.',
        'Elle met de l’encre sur le papier avec une machine.',
        'Une loi de 1881 dit que leurs deux activités sont libres.',
      ],
      qs: [
        {
          q: 'Écris le nom, donné par la loi, de l’activité de vendre des livres.',
          accepted: ['librairie', 'la librairie', 'une librairie'],
          traps: [
            piege('bibliothèque', 'Une bibliothèque prête des livres : ici, on les vend.'),
            piege('imprimerie', 'L’imprimerie met l’encre sur le papier : c’est l’activité de Rose.'),
          ],
          quote: IMPRIMERIE,
          from: LOI_1881,
          ...guide('Pense au magasin de Monsieur Diallo.', 'Cherche le nom de ce commerce. Il commence par « lib ».'),
        },
        {
          q: 'Écris le nom, donné par la loi, de l’activité de Rose avec sa machine.',
          accepted: ['imprimerie', 'l’imprimerie', 'une imprimerie'],
          traps: [
            piege('librairie', 'La librairie vend des livres : c’est la boutique de Monsieur Diallo.'),
            piege('dessin', 'Rose met de l’encre avec une machine : elle ne dessine pas.'),
          ],
          quote: IMPRIMERIE,
          from: LOI_1881,
          ...guide(
            'Pense au verbe pour mettre de l’encre avec une machine.',
            'Transforme ce verbe en nom qui finit par « -erie ».',
          ),
        },
      ],
    },
  ],
};

// ——— Notion 3 : vérifier une information ———

const verifierInformation: Notion = {
  id: 'emcm2-verifier-information',
  title: 'Vérifier une information',
  version: 2,
  guide: true,
  hint: 'Pose-toi la question : qu’est-ce qui prouve que c’est vrai ?',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'Une **infox** est une fausse information, et la **désinformation** peut tromper beaucoup de monde.',
    'Avant de partager, pense à **vérifier** et à **recouper** : compare plusieurs **sources**.',
    'En 2018, des lois ont visé la **manipulation de l’information** ; garde ton **esprit critique** !',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Quand une nouvelle t’étonne en ligne, la vérifier avec plusieurs sources est important.',
      source: CYCLE4.id,
      citation: RECOUPEMENT,
    },
  ],
  faits: [
    {
      q: 'Tu lis une nouvelle surprenante en ligne. Quel est le bon réflexe ?',
      a: 'la comparer avec d’autres sources avant de la croire',
      wrong: [
        w('la partager vite à tout le monde', 'Si elle est fausse, tu l’aides à se répandre.'),
        w('la croire parce que le titre est écrit en gros', 'La taille des lettres ne prouve rien.'),
        w('la croire parce qu’elle est amusante', 'Ce qui amuse n’est pas forcément vrai.'),
      ],
      gap: [
        'Comparer plusieurs sources d’une nouvelle, cela s’appelle ',
        ' (verbe qui commence par « re »).',
        ['recouper'],
      ],
      quote: RECOUPEMENT,
      from: CYCLE4,
      ...guide(
        'Attends : demande-toi d’abord si c’est vrai.',
        'Cherche si d’autres le disent aussi. Par exemple, regarde le journal et le site de la mairie.',
      ),
      trou: trou(
        'Cherche le verbe de la leçon pour comparer des sources.',
        'Pense à « couper » et ajoute le petit début « re ».',
      ),
    },
    {
      q: 'Comment appelle-t-on des informations fausses ou trompeuses qui circulent ?',
      a: 'la désinformation',
      wrong: [
        w('la documentation', 'La documentation aide à apprendre avec des documents.'),
        w('la démocratie', 'La démocratie est une façon de gouverner.'),
        w('la politesse', 'La politesse est le respect dans les gestes et les mots.'),
      ],
      gap: [
        'Des informations fausses ou trompeuses qui circulent, c’est de la ',
        ' (mot qui commence par « dés »).',
        ecritures('désinformation'),
      ],
      quote: DESINFO,
      ...guide(
        'Observe le sens : ces informations trompent les gens.',
        'Cherche un mot formé sur « information ». Son début dit le contraire, comme dans « désordre ».',
      ),
    },
    {
      q: 'Pourquoi les infox circulent-elles très facilement ?',
      a: 'à cause du partage sur les réseaux sociaux',
      wrong: [
        w('parce qu’elles sont toujours vraies', 'Une infox est justement une fausse information.'),
        w('parce que la loi oblige à les partager', 'Aucune loi n’oblige à partager.'),
        w('parce qu’elles sont écrites à la main', 'En ligne, les messages ne sont pas écrits à la main.'),
      ],
      gap: ['Les infox circulent très facilement grâce aux réseaux ', '.', ['sociaux']],
      quote: CIRCULENT,
      from: VP_INFOX,
      ...guide(
        'Pense à ce qui permet d’envoyer un message très vite.',
        'Imagine un clic : un message part vers beaucoup de personnes. Choisis ce qui le permet.',
      ),
      trou: trou(
        'Pense aux sites où l’on publie et échange avec d’autres.',
        'Complète l’expression de la leçon avec l’adjectif de la famille de « société ».',
      ),
    },
    {
      q: 'Qu’est-ce qui permet de contrôler si une nouvelle est vraie ?',
      a: 'des preuves',
      wrong: [
        w('le nombre de points d’exclamation', 'La ponctuation n’est pas une preuve.'),
        w('la couleur des images', 'La couleur ne prouve rien.'),
        w('le nombre d’amis qui la répètent', 'Une erreur répétée reste une erreur.'),
      ],
      gap: [
        'Une nouvelle sans aucune ',
        ' qu’on peut contrôler doit te faire douter (le mot commence par « pr »).',
        ecritures('preuve', 'preuves', 'précision', 'précisions'),
      ],
      quote: DEFINITION,
      from: VP_INFOX,
      ...guide(
        'Cherche ce qui montre qu’une chose est vraie.',
        'Compare : un ami qui répète ne montre rien. Une photo datée et expliquée aide à contrôler.',
      ),
      trou: trou('Pense à ce qu’un enquêteur doit trouver.', 'Cherche le nom formé sur le verbe « prouver ».'),
    },
    {
      avance: true,
      q: 'En quelle année des lois ont-elles été votées contre la manipulation de l’information ?',
      a: 'en 2018',
      wrong: [
        w('en 1789', '1789 est l’année de la DDHC.'),
        w('en 1881', '1881 est l’année de la loi sur la liberté de la presse.'),
        w('en 1958', '1958 est l’année de la Constitution de la Ve République.'),
      ],
      gap: ['Des lois contre la manipulation de l’information ont été votées en ', ' (en chiffres).', ['2018']],
      quote: BONNES,
      ...guide(
        'Cherche une année récente, au temps d’internet.',
        'Élimine les années des siècles passés. Les réseaux sociaux n’existaient pas encore.',
      ),
    },
    {
      q: 'Qui peut former un réseau pour contrôler les faits ?',
      a: 'des vérificateurs de faits indépendants',
      wrong: [
        w('des inventeurs de nouvelles', 'Inventer des faits, c’est le contraire de les contrôler.'),
        w('des vendeurs de publicités', 'La publicité cherche à vendre, pas à contrôler les faits.'),
        w('des auteurs de rumeurs', 'Une rumeur circule sans preuve : elle ne contrôle rien.'),
      ],
      gap: [
        'Un réseau indépendant de ',
        ' de faits aide à contrôler les nouvelles. (Des personnes : mot formé sur « vérifier ».)',
        ecritures('vérificateurs', 'vérificatrices'),
      ],
      quote: VERIFICATEURS,
      from: VP_INFOX,
      ...guide(
        'Pense aux personnes dont le travail est de contrôler.',
        'Choisis celles qui cherchent si c’est vrai. Par exemple, elles comparent des documents.',
      ),
      trou: trou('Cherche qui contrôle les faits.', 'Trouve le nom des personnes à partir du verbe « vérifier ».'),
    },
  ],
  paires3: [
    ['Infox', 'Fausse information'],
    ['Recouper', 'Comparer plusieurs sources'],
    ['Vérifier', 'Contrôler que c’est vrai'],
  ],
  paires5: [
    ['Infox', 'Fausse information'],
    ['Recouper', 'Comparer plusieurs sources'],
    ['Source', 'D’où vient l’information'],
    ['Fiable', 'En qui on peut avoir confiance'],
    ['Lois de 2018', 'Contre la manipulation de l’information'],
  ],
  libres: [
    {
      q: 'Un message annonce que l’école fermera demain. C’est faux. Écris le mot court de la leçon pour cette nouvelle.',
      accepted: ['infox', 'une infox', 'intox', 'une intox', 'fake news', 'une fake news'],
      traps: [
        piege('information', 'Une information peut être vraie. Le mot cherché dit qu’elle est fausse.'),
        piege('invention', 'Une invention peut être un objet utile. La leçon donne un mot plus précis.'),
      ],
      quote: CIRCULENT,
      from: VP_INFOX,
      ...guide(
        'Pense au mot de la leçon pour une fausse nouvelle.',
        'Cherche un mot court : il commence comme « information ».',
      ),
    },
    {
      q: 'Une information vérifiée est digne de confiance. Écris l’adjectif de la leçon pour le dire.',
      accepted: ecritures('fiable', 'sûre'),
      traps: [
        piege('fausse', 'Fausse veut dire qu’elle n’est pas vraie : on ne peut pas s’y fier.'),
        piege('amusante', 'Amusante ne veut pas dire vraie.'),
      ],
      quote: FIABLE,
      ...guide('Pense au mot pour « digne de confiance ».', 'Cherche un adjectif de la famille de « se fier ».'),
    },
    {
      q: 'Lila compare trois sites avant de croire une nouvelle. Écris le verbe de la leçon pour cette action.',
      accepted: ['recouper', 'vérifier', 'verifier'],
      traps: [
        piege('partager', 'Partager, c’est envoyer. Lila compare avant de croire.'),
        piege('recopier', 'Recopier ne compare rien.'),
      ],
      quote: RECOUPEMENT,
      from: CYCLE4,
      ...guide('Regarde ce que fait Lila avant de croire.', 'Pense aux verbes de la leçon qui servent à contrôler.'),
    },
    {
      q: 'Un message n’apporte rien pour le contrôler. Écris le mot de la leçon pour ce manque.',
      accepted: ecritures(
        'preuve',
        'preuves',
        'une preuve',
        'des preuves',
        'de preuves',
        'de preuve',
        'source',
        'une source',
        'des sources',
        'de source',
        'de sources',
      ),
      traps: [
        piege('prénom', 'Un prénom ne suffit pas à montrer que c’est vrai.'),
        piege('promesse', 'Une promesse n’est pas un élément que l’on peut contrôler.'),
      ],
      quote: DEFINITION,
      from: VP_INFOX,
      ...guide('Cherche ce qui montrerait que le message dit vrai.', 'Pense au nom formé sur le verbe « prouver ».'),
    },
    {
      q: 'Des messages trompeurs circulent et font croire des choses fausses. Écris ce nom formé sur « information ».',
      accepted: ecritures('désinformation', 'la désinformation', 'de la désinformation'),
      traps: [
        piege('information', 'Une information peut être juste. Le mot cherché dit qu’on trompe.'),
        piege('documentation', 'La documentation aide à apprendre avec des documents.'),
      ],
      quote: DESINFO,
      ...guide(
        'Pense au mot du programme pour des informations qui trompent.',
        'Ajoute un début qui dit le contraire devant « information ».',
      ),
    },
  ],
  docs: [
    {
      title: 'La photo du requin',
      lines: [
        'Aïda reçoit une photo : un requin nagerait dans la rivière de son village.',
        'Le message dit : « Partage vite à tous tes contacts ! »',
        'Aucun nom, aucun lieu précis, rien pour contrôler.',
        'Le journal local et la mairie n’en parlent pas.',
      ],
      qs: [
        {
          q: 'Il manque à ce message des… Écris le mot formé sur « prouver ».',
          accepted: ecritures('preuve', 'preuves', 'une preuve', 'des preuves', 'de preuves', 'de preuve'),
          traps: [
            piege('photo', 'Il y a une photo : mais elle ne montre pas que c’est vrai.'),
            piege('prénom', 'Un prénom seul ne permettrait pas de contrôler la nouvelle.'),
          ],
          quote: DEFINITION,
          from: VP_INFOX,
          ...guide(
            'Cherche ce qui montrerait que la nouvelle est vraie.',
            'Observe : ni nom, ni lieu, ni document. Pense au verbe « prouver ».',
          ),
        },
        {
          q: 'Aïda regarde le journal et la mairie. Écris le verbe de la leçon qui veut dire « comparer plusieurs sources ».',
          accepted: ['recouper'],
          traps: [
            piege('répéter', 'Répéter un message ne le contrôle pas.'),
            piege('repartager', 'Partager encore aide une fausse nouvelle à circuler.'),
          ],
          quote: RECOUPEMENT,
          from: CYCLE4,
          ...guide(
            'Regarde ce qu’Aïda met côte à côte.',
            'Pense au verbe de la leçon pour comparer plusieurs sources.',
          ),
        },
      ],
    },
    {
      title: 'La rumeur de la cantine',
      lines: [
        'Un message dit que la cantine servira des insectes lundi.',
        'Plusieurs élèves le répètent dans la cour.',
        'Robin lit le menu affiché par l’école : il n’en parle pas.',
        'Il demande aussi à la directrice, qui répond que c’est faux.',
      ],
      qs: [
        {
          q: 'Écris le mot court de la leçon pour cette fausse nouvelle.',
          accepted: ['infox', 'une infox', 'intox', 'une intox', 'fake news', 'une fake news'],
          traps: [
            piege('insecte', 'L’insecte est le sujet du message, pas le nom de la fausse nouvelle.'),
            piege('information', 'Le mot cherché dit que la nouvelle est fausse.'),
            piege('rumeur', 'Une rumeur circule sans preuve. La leçon a un mot pour une fausse nouvelle.'),
          ],
          quote: CIRCULENT,
          from: VP_INFOX,
          ...guide('Lis la réponse de la directrice.', 'Pense au nom court donné à une nouvelle fausse qui circule.'),
        },
        {
          q: 'Robin ne croit pas tout de suite la rumeur. Écris le verbe de la leçon : « contrôler que c’est vrai ».',
          accepted: ecritures('vérifier', 'vérifie', 'il vérifie', 'recouper'),
          traps: [
            piege('répéter', 'Les élèves répètent. Robin, lui, contrôle.'),
            piege('voter', 'Voter, c’est choisir : cela ne montre pas si c’est vrai.'),
          ],
          quote: RECOUPEMENT,
          from: CYCLE4,
          ...guide(
            'Observe : Robin cherche le menu et pose une question.',
            'Pense au verbe qui veut dire « contrôler que c’est vrai ».',
          ),
        },
      ],
    },
    {
      title: 'Le lac disparu',
      lines: [
        'Un site annonce qu’un lac a disparu en une nuit.',
        'Une équipe indépendante contrôle les faits.',
        'Elle montre que le lac est toujours là.',
        'Beaucoup de personnes avaient pourtant partagé l’annonce.',
      ],
      qs: [
        {
          q: 'Écris le nom donné aux personnes de cette équipe : des… de faits (nom formé sur « vérifier »).',
          accepted: ecritures('vérificateurs', 'vérificatrices'),
          traps: [
            piege('inventeurs', 'L’équipe n’invente rien : elle contrôle.'),
            piege('vendeurs', 'L’équipe ne vend rien : elle contrôle.'),
          ],
          quote: VERIFICATEURS,
          from: VP_INFOX,
          ...guide('Regarde le travail de l’équipe.', 'Trouve le nom des personnes à partir du verbe « vérifier ».'),
        },
        {
          q: 'Ces annonces fausses peuvent tromper les gens. Écris leur nom d’ensemble, formé sur « information ».',
          accepted: ecritures('désinformation', 'la désinformation', 'de la désinformation'),
          traps: [
            piege('information', 'Une information peut être juste. Le mot cherché dit qu’on trompe.'),
            piege('documentation', 'La documentation aide à apprendre avec des documents.'),
          ],
          quote: DESINFO,
          ...guide(
            'Pense aux informations qui trompent beaucoup de monde.',
            'Ajoute un début qui dit le contraire devant « information ».',
          ),
        },
      ],
    },
  ],
};

// ——— Notion 4 : les sources ———

const lesSources: Notion = {
  id: 'emcm2-sources',
  title: 'Interroger ses sources',
  version: 2,
  guide: true,
  hint: 'Demande-toi d’où vient l’information et qui l’a recueillie.',
  programme: PROGRAMME,
  credit: CREDIT,
  sources: [CYCLE3.id],
  memo: [
    'La **source**, c’est d’où vient une **information** : une personne, un journal, un livre, un site.',
    'Cherche son **origine**, puis pense à **recouper** : compare plusieurs sources **fiables**.',
    'La loi de 1881 protège le **secret des sources** ; diffuser exprès de fausses nouvelles qui troublent la **paix publique** est puni.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Les élèves apprennent à se demander d’où viennent les informations du monde numérique.',
      source: CYCLE3.id,
      citation: ORIGINE,
    },
  ],
  faits: [
    {
      q: 'Face à une information trouvée en ligne, que dois-tu te demander à son sujet ?',
      a: 'quelle est son origine',
      wrong: [
        w('quelle est sa couleur préférée', 'La couleur d’une page ne dit pas d’où vient l’information.'),
        w('combien elle a de smileys', 'Les smileys ne disent rien sur l’origine.'),
        w('quelle musique l’accompagne', 'La musique n’apprend rien sur la provenance.'),
      ],
      gap: ['Chercher d’où vient une information, c’est chercher son ', ' (mot qui commence par « or »).', ['origine']],
      quote: ORIGINE,
      from: CYCLE3,
      ...guide(
        'Demande-toi qui a écrit cette information.',
        'Cherche la question sur son départ. Par exemple : vient-elle d’un journal ou d’un inconnu ?',
      ),
      trou: trou(
        'Pense au point de départ d’une information.',
        'Cherche le nom qui veut dire « endroit d’où ça vient ». Il commence par « or ».',
      ),
    },
    {
      q: 'Pour un exposé, quelle façon de chercher est la meilleure ?',
      a: 'consulter plusieurs sources différentes',
      wrong: [
        w('recopier le premier message trouvé', 'Un seul message ne suffit pas : on compare.'),
        w('ne lire que des publicités', 'Une publicité cherche à vendre.'),
        w('inventer les informations manquantes', 'Inventer n’est pas chercher.'),
      ],
      gap: [
        'Pour un exposé, une seule source ne suffit pas : consultes-en ',
        ' (le mot commence par « pl »).',
        ['plusieurs'],
      ],
      quote: DOCUMENTS,
      from: CYCLE3,
      ...guide(
        'Imagine ton exposé : un seul document suffit-il ?',
        'Choisis la façon qui permet de comparer. Par exemple, un livre puis un site.',
      ),
      trou: trou('Pense au contraire de « une seule ».', 'Cherche le mot qui veut dire « plus d’une ».'),
    },
    {
      q: 'Quelles sources d’informations faut-il apprendre à reconnaître ?',
      a: 'les sources fiables',
      wrong: [
        w('les sources les plus colorées', 'Les couleurs ne disent pas si on peut faire confiance.'),
        w('les sources les plus longues', 'Un texte long peut contenir des erreurs.'),
        w('les sources qui disent ce qu’on veut entendre', 'Une information peut être vraie même si elle te déplaît.'),
      ],
      gap: ['Une source en qui on peut avoir confiance est une source ', '.', ecritures('fiable', 'sûre')],
      quote: SOURCES_FIABLES,
      from: CYCLE3,
      ...guide(
        'Pense aux sources en qui tu peux avoir confiance.',
        'Compare : les couleurs et la longueur ne prouvent rien.',
      ),
      trou: trou('Cherche un adjectif : digne de confiance.', 'Pense à un mot de la famille de « se fier ».'),
    },
    {
      q: 'Que protège la loi de 1881 pour les journalistes ?',
      a: 'le secret de leurs sources',
      wrong: [
        w('le droit de mentir', 'La loi ne protège pas le mensonge : elle le punit dans certains cas.'),
        w('le droit de voler des documents', 'La loi ne permet pas de voler.'),
        w('l’obligation de dire qui leur a parlé', 'C’est le contraire : ils peuvent garder ce secret.'),
      ],
      gap: ['La loi protège le ', ' des sources des journalistes (mot qui commence par « se »).', ['secret']],
      quote: SECRET,
      from: LOI_1881,
      ...guide(
        'Imagine une personne qui parle à un journaliste sans vouloir être nommée.',
        'Cherche ce qui la protège : son nom peut rester caché.',
      ),
      trou: trou('Pense à ce que l’on garde pour soi.', 'Cherche le nom d’une chose que l’on ne dévoile pas.'),
    },
    {
      avance: true,
      q: 'Selon la loi de 1881, que devient la diffusion exprès de fausses nouvelles qui trouble la paix publique ?',
      a: 'elle est punie',
      wrong: [
        w('elle est récompensée', 'Une loi ne récompense pas ce qu’elle interdit.'),
        w('elle est obligatoire', 'Personne n’est obligé de diffuser de fausses nouvelles.'),
        w('elle est toujours permise', 'La loi prévoit une punition dans ce cas.'),
      ],
      gap: [
        'Diffuser exprès de fausses nouvelles qui troublent la paix publique est ',
        ' par la loi.',
        ecritures('puni', 'interdit', 'sanctionné', 'condamné', 'réprimé'),
      ],
      quote: NOUVELLES_FAUSSES,
      from: LOI_1881,
      ...guide(
        'Pense au tort fait au calme du pays.',
        'Remarque : diffuser exprès du faux, c’est tromper. Choisis ce que fait alors la loi.',
      ),
      trou: trou(
        'Pense à ce qui arrive quand on ne respecte pas la loi.',
        'Cherche un mot de la famille de « punition ».',
      ),
    },
    {
      q: 'Quel est le travail d’un journaliste avec les informations ?',
      a: 'les recueillir et les diffuser au public',
      wrong: [
        w('les cacher à tout le monde', 'Cacher tout empêcherait d’informer.'),
        w('les inventer pour amuser', 'Inventer n’est pas informer.'),
        w('les vendre en secret à une seule personne', 'Le journaliste informe le public, pas une personne.'),
      ],
      gap: [
        'Un journaliste ',
        ' des informations, puis les diffuse au public (verbe de la famille de « recueil »).',
        ['recueille'],
      ],
      quote: JOURNALISTE,
      from: LOI_1881,
      ...guide(
        'Pense aux deux étapes : trouver, puis faire connaître.',
        'Choisis la réponse qui s’adresse à tout le monde. Par exemple, une enquête racontée à la radio.',
      ),
      trou: trou('Cherche le verbe qui veut dire « rassembler ».', 'Conjugue « recueillir » au présent avec « il ».'),
    },
  ],
  paires3: [
    ['Source', 'D’où vient l’information'],
    ['Fiable', 'En qui on peut avoir confiance'],
    ['Secret des sources', 'Le journaliste peut taire qui lui a parlé'],
  ],
  paires5: [
    ['Source', 'D’où vient l’information'],
    ['Fiable', 'En qui on peut avoir confiance'],
    ['Journaliste', 'Informe le public'],
    ['Recouper', 'Comparer plusieurs sources'],
    ['Secret des sources', 'Le journaliste peut taire qui lui a parlé'],
  ],
  libres: [
    {
      q: 'Tu te demandes d’où vient une photo. Complète : tu cherches son…',
      accepted: ['origine', 'source', 'provenance', 'auteur'],
      traps: [
        piege('auteur de la légende', 'La légende accompagne la photo : on cherche son point de départ.'),
        piege('titre', 'Le titre annonce le sujet, pas d’où vient la photo.'),
      ],
      quote: ORIGINE,
      from: CYCLE3,
      ...guide(
        'Pense à l’endroit d’où quelque chose vient.',
        'Rappelle-toi la leçon : on cherche ce mot avant de croire.',
      ),
    },
    {
      q: 'Un journaliste ne dit pas qui l’a informé. La loi protège le… des sources. Écris le mot.',
      accepted: ['secret', 'le secret'],
      traps: [
        piege('nom', 'Le nom est ce qui reste caché. Cherche le mot pour cette protection.'),
        piege('partage', 'Partager, c’est le contraire de garder caché.'),
        piege('nombre', 'Le nombre de sources ne dit pas qu’elles restent cachées.'),
      ],
      quote: SECRET,
      from: LOI_1881,
      ...guide('Pense à ce que l’on garde sans le dévoiler.', 'Cherche le nom d’une chose cachée que l’on confie.'),
    },
    {
      q: 'Écris le nom de la personne ou de l’endroit d’où vient une information.',
      accepted: ['source', 'la source', 'une source'],
      traps: [
        piege('public', 'Le public reçoit l’information : il n’en est pas le départ.'),
        piege('titre', 'Le titre annonce le sujet.'),
      ],
      quote: DOCUMENTS,
      from: CYCLE3,
      ...guide(
        'Pense au mot de la leçon : une personne, un livre ou un site.',
        'Rappelle-toi : une rivière naît aussi à cet endroit.',
      ),
    },
    {
      q: 'Cette source est digne de confiance. Écris l’adjectif de la leçon pour le dire.',
      accepted: ecritures('fiable', 'sûre'),
      traps: [
        piege('fausse', 'On ne peut pas se fier à une source fausse.'),
        piege('facile', 'Facile à lire ne veut pas dire digne de confiance.'),
      ],
      quote: SOURCES_FIABLES,
      from: CYCLE3,
      ...guide('Cherche un adjectif : digne de confiance.', 'Pense à un mot de la famille de « se fier ».'),
    },
    {
      q: 'Léo n’a lu qu’un site. Complète avec un mot qui veut dire « plus d’une » : il lui faut … sources.',
      accepted: ['plusieurs'],
      traps: [
        piege('une', 'Une seule source ne suffit pas pour comparer.'),
        piege('aucune', 'Sans source, on ne peut rien vérifier.'),
      ],
      quote: DOCUMENTS,
      from: CYCLE3,
      ...guide('Pense au nombre de documents pour comparer.', 'Cherche le mot qui veut dire « plus d’un ».'),
    },
  ],
  docs: [
    {
      title: 'L’exposé sur les loups',
      lines: [
        'Pour son exposé sur les loups, Jules ouvre un livre de la bibliothèque.',
        'Il regarde aussi le site d’un parc naturel, qui donne le nom de ses auteurs.',
        'Enfin, il trouve un message sans nom : « Les loups savent parler ! »',
        'Il décide de ne pas recopier ce message.',
      ],
      qs: [
        {
          q: 'Jules ignore d’où vient le message sans nom. Complète : il ignore son…',
          accepted: ['origine', 'source', 'provenance', 'auteur'],
          traps: [
            piege('sujet', 'Le sujet est connu : le message parle des loups.'),
            piege('titre', 'Le titre annonce le sujet, pas le point de départ.'),
          ],
          quote: ORIGINE,
          from: CYCLE3,
          ...guide(
            'Observe le message : aucun nom ne l’accompagne.',
            'Pense au nom de l’endroit d’où vient une information.',
          ),
        },
        {
          q: 'Jules fait confiance au livre et au site signé. Complète avec un adjectif de la leçon : des sources…',
          accepted: ecritures('fiables', 'fiable', 'sûres', 'sûre'),
          traps: [
            piege('fausses', 'Jules écarte le message douteux et garde les deux autres.'),
            piege('faciles', 'Le texte ne dit pas qu’elles sont faciles à lire.'),
          ],
          quote: SOURCES_FIABLES,
          from: CYCLE3,
          ...guide(
            'Observe ce que Jules garde pour son exposé.',
            'Pense à l’adjectif qui veut dire « digne de confiance ».',
          ),
        },
      ],
    },
    {
      title: 'La journaliste discrète',
      lines: [
        'Inès, journaliste, apprend par une habitante que l’eau d’un lac est sale.',
        'L’habitante ne veut pas que son nom soit publié.',
        'Inès regarde aussi les résultats d’analyses de l’eau.',
        'Elle publie l’information sans dire qui lui a parlé.',
      ],
      qs: [
        {
          q: 'Inès ne dit pas ce nom : la loi protège ce choix. Complète : le… des sources.',
          accepted: ['secret', 'le secret'],
          traps: [
            piege('nom', 'Le nom est ce qu’Inès garde caché. Cherche le mot pour cette protection.'),
            piege('partage', 'Inès ne partage pas le nom : elle le garde pour elle.'),
            piege('nombre', 'La question porte sur le nom gardé caché.'),
          ],
          quote: SECRET,
          from: LOI_1881,
          ...guide(
            'Regarde ce qu’Inès fait du nom de l’habitante.',
            'Cherche le nom d’une chose que l’on ne dévoile pas.',
          ),
        },
        {
          q: 'Inès ajoute les analyses au témoignage. Écris le verbe de la leçon qui veut dire « comparer plusieurs sources ».',
          accepted: ['recouper'],
          traps: [
            piege('recopier', 'Recopier ne compare rien.'),
            piege('répéter', 'Répéter une parole ne la contrôle pas.'),
          ],
          quote: RECOUPEMENT,
          from: CYCLE4,
          ...guide(
            'Observe les deux choses qu’Inès met côte à côte.',
            'Pense au verbe pour comparer plusieurs sources.',
          ),
        },
      ],
    },
    {
      title: 'La piscine',
      lines: [
        'Salomé veut savoir quand ouvre la piscine.',
        'Un camarade lui dit : « Lundi, je crois. »',
        'Le site de la mairie indique mercredi.',
        'Salomé va aussi lire l’affiche sur la porte de la piscine.',
      ],
      qs: [
        {
          q: 'Le camarade, le site et l’affiche donnent une information. Chacun est une… Écris le mot.',
          accepted: ['source', 'une source'],
          traps: [
            piege('rumeur', 'Le site et l’affiche ne sont pas des rumeurs.'),
            piege('loi', 'Aucun des trois n’est une règle du pays.'),
          ],
          quote: DOCUMENTS,
          from: CYCLE3,
          ...guide('Cherche le point commun : d’eux vient une réponse.', 'Pense au premier mot clé de la leçon.'),
        },
        {
          q: 'Salomé ne s’arrête pas à une réponse. Complète : elle consulte … sources.',
          accepted: ecritures('plusieurs', 'trois', '3', 'différentes', 'd’autres'),
          traps: [
            piege('une', 'Salomé lit aussi le site et l’affiche : elle ne s’arrête pas à une.'),
            piege('aucune', 'Salomé consulte des sources avant de choisir.'),
          ],
          quote: DOCUMENTS,
          from: CYCLE3,
          ...guide('Compte les endroits où Salomé cherche.', 'Cherche le mot qui veut dire « plus d’une ».'),
        },
      ],
    },
  ],
};

export const SINFORMER_SKILLS: readonly Skill[] = [
  libreExpression,
  libreInformation,
  verifierInformation,
  lesSources,
].map(notion);
