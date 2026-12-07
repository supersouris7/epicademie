import type { Skill } from '../types.ts';
import { notion, SOURCE, type Citation, type Fait, type Libre, type Notion } from './kit.ts';

/**
 * 5e, « Discours de haine » (lot em-5e-02) : partie « discriminations » du chapitre « Égalité, fraternité et
 * solidarité » du programme d'EMC du 13 juin 2024 (discours haineux en ligne, cadre législatif, adaptation du
 * droit). Chaque fait cite le programme (registre `emc-2024`) ou un texte du registre, avec sa citation exacte.
 * Réagir et signaler s'appuient aussi sur le programme de CM2 (rediffusion, témoin). Aucun propos haineux n'est
 * reproduit ; les textes à lire du niveau 5 sont écrits pour l'exercice (personnages inventés).
 */

const PROGRAMME =
  'Programme d’enseignement moral et civique (13 juin 2024), classe de 5e : « Égalité, fraternité et solidarité », discours de haine';
const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de 5e.';

/** Citation d'un texte du registre des sources. */
const cite =
  (id: string, label: string) =>
  (quote: string): Citation => ({ quote, from: { id, label } });
const prog = (quote: string): Citation => ({ quote });

const cm2 = cite('emc-2024', 'le programme d’EMC de CM2');
const presse = cite('loi-presse-1881', 'la loi du 29 juillet 1881');
const penal = cite('code-penal-222-33-2-2', 'le Code pénal (article 222-33-2-2)');
const vpLoi2020 = cite('vie-publique-loi-haine-2020', 'le site Vie publique');
const tlfi = cite('cnrtl-xenophobie', 'le dictionnaire du CNRTL');
const dsa = cite('ue-dsa-2022-2065', 'le règlement européen sur les services numériques');
const vpDsa = cite('vie-publique-dsa', 'le site Vie publique');
const vpHarcelement = cite('vie-publique-harcelement-scolaire', 'le site Vie publique');
const senatHaine = cite('senat-rapport-haine-2019', 'un rapport du Sénat');
const senatHarcelement = cite('senat-rapport-harcelement', 'un rapport du Sénat');
const education = cite('education-politique-harcelement', 'le ministère de l’Éducation nationale');

type Wrong = readonly [label: string, why: string];
const wrongs = (list: readonly Wrong[]) => list.map(([label, why]) => ({ label, why }));

/** Fait cité : citation, question et réponse, trois erreurs, phrase à trou, explication. */
const fait = (
  citation: Citation,
  [q, a]: readonly [string, string],
  wrong: readonly [Wrong, Wrong, Wrong],
  gap: Fait['gap'],
  explain: string,
): Fait => ({ ...citation, q, a, wrong: wrongs(wrong), gap, explain });

/** Fait exigeant : non proposé au niveau 1. */
const expert = (f: Fait): Fait => ({ ...f, avance: true });

const libre = (
  citation: Citation,
  q: string,
  accepted: readonly string[],
  traps: readonly Wrong[],
  explain: string,
): Libre => ({ ...citation, q, accepted, traps: traps.map(([text, why]) => ({ text, why })), explain });

/** Explication guidée d'une question (docs/contenus/README.md §3) ; la seconde sert au texte à trous. */
const avec = <T extends Fait | Libre>(c: T, etapes: Citation['etapes'], trou?: Fait['trou']): T => ({
  ...c,
  etapes,
  ...(trou ? { trou } : {}),
});

// ——— Citations exactes ———

const ORAL_ECRIT = prog(
  'En abordant des discours haineux en ligne, qu’ils soient oraux ou écrits, faire émerger les mécanismes d’exclusion et de harcèlement qui s’appuient sur des stéréotypes et des préjugés posés sur une identité',
);
const REDUIRE = prog(
  'à la racine des agissements discriminatoires se trouvent des mécanismes d’exclusion (stéréotypes, préjugés, etc.) qui réduisent l’identité d’un individu à son appartenance à un groupe que l’on stigmatise',
);
const FORMES = prog('On retrouve ces stéréotypes dans le racisme, l’antisémitisme et la xénophobie, punis par la loi');
const AGISSEMENTS = prog(
  'des mécanismes d’exclusion, parmi d’autres, qui peuvent être à l’origine d’agissements à caractère discriminatoire (injures, harcèlements, violences, etc.) punis par la loi',
);
const DELIT_SCOLAIRE = prog('depuis 2022, le harcèlement scolaire est reconnu comme un délit');
const OBSERVATOIRE = prog(
  'création de l’Observatoire de la haine en ligne rattaché à l’ARCOM créé par l’article 16 de la loi contre les discours haineux en ligne du 24 juin 2020',
);

const ATTEINTE = cm2(
  'faire comprendre que la diffusion et la rediffusion de ces contenus constituent des manières de porter atteinte à la dignité et à la sécurité des personnes',
);
const TEMOIN = cm2(
  'Les élèves comprennent le rôle du témoin de situations de discriminations ou de harcèlement et l’importance de signaler celles-ci',
);
const ALERTER = cite(
  'emc-2024',
  'le programme d’EMC de CM1',
)('Reconnaitre des situations de danger, alerter et se mettre en sécurité');

const ELECTRONIQUE = presse('soit par tout moyen de communication au public par voie électronique');
const PROVOCATION = presse(
  'auront provoqué à la discrimination, à la haine ou à la violence à l’égard d’une personne ou d’un groupe de personnes à raison de leur origine ou de leur appartenance ou de leur non-appartenance à une ethnie, une nation, une race ou une religion déterminée, seront punis d’un an d’emprisonnement et de 45 000 euros d’amende ou de l’une de ces deux peines seulement',
);
const AUTRES_CRITERES = presse(
  'auront provoqué à la haine ou à la violence à l’égard d’une personne ou d’un groupe de personnes à raison de leur sexe, de leur orientation sexuelle ou identité de genre ou de leur handicap',
);
const INJURE = presse(
  'Toute expression outrageante, termes de mépris ou invective qui ne renferme l’imputation d’aucun fait est une injure.',
);
const INJURE_PEINE = presse(
  'Sera punie d’un an d’emprisonnement et de 45 000 euros d’amende l’injure commise par les mêmes moyens envers une personne ou un groupe de personnes à raison de leur origine',
);
const GROUPE = penal(
  'L’infraction est également constituée : a) Lorsque ces propos ou comportements sont imposés à une même victime par plusieurs personnes, de manière concertée ou à l’instigation de l’une d’elles, alors même que chacune de ces personnes n’a pas agi de façon répétée',
);
const EN_LIGNE_AGGRAVANT = penal(
  'sont punis de deux ans d’emprisonnement et de 30 000 € d’amende : […] Lorsqu’ils ont été commis par l’utilisation d’un service de communication au public en ligne ou par le biais d’un support numérique ou électronique',
);

const OBSERVE = vpLoi2020(
  'La loi crée un observatoire de la haine en ligne, chargé du suivi et de l’analyse de l’évolution des contenus haineux',
);

const HORS_LIGNE = vpDsa('ce qui est illégal hors ligne est illégal en ligne');
const OUTIL = vpDsa(
  'Les plateformes en ligne doivent proposer aux internautes un outil leur permettant de signaler facilement les contenus illicites.',
);
const RETRAIT = vpDsa(
  'Une fois le signalement effectué, elles doivent rapidement retirer ou bloquer l’accès au contenu illégal.',
);
const PRIORITE = vpDsa('Leurs notifications sont traitées en priorité.');
const ARCOM = vpDsa('En France, le coordinateur national est l’Arcom');

const FACILES = dsa(
  'Ces mécanismes sont faciles d’accès et d’utilisation et permettent la soumission de notifications exclusivement par voie électronique.',
);
const EXPLICATION = dsa(
  'une explication suffisamment étayée des raisons pour lesquelles le particulier ou l’entité allègue que les informations en question sont du contenu illicite',
);
const ADRESSE = dsa(
  'une indication claire de l’emplacement électronique exact de ces informations, comme l’URL ou les URL exact(s)',
);
const BONNE_FOI = dsa(
  'une déclaration confirmant que le particulier ou l’entité soumettant la notification pense, de bonne foi, que les informations et les allégations qu’elle contient sont exactes et complètes',
);
const ACCUSE = dsa('un accusé de réception de la notification à ce particulier ou cette entité');
const DECISION = dsa(
  'Le fournisseur notifie également, dans les meilleurs délais, à ce particulier ou cette entité sa décision concernant les informations auxquelles la notification se rapporte, tout en fournissant des informations sur les possibilités de recours',
);

const PHAROS = senatHaine(
  'la plateforme d’harmonisation, d’analyse, de recoupement et d’orientation des signalements (Pharos)',
);

const AGIR_TEMOINS = senatHarcelement(
  'Agir sur les témoins est important afin de désamorcer une situation de harcèlement',
);
const UNIQUE = education(
  'Le numéro d’alerte 3018, opéré par l’association e-Enfance, est le numéro national unique pour alerter en cas de situation de harcèlement et de cyberharcèlement.',
);
const NUMERO = vpHarcelement(
  'le numéro national d’assistance 3018 pour les jeunes victimes de cyberviolence et de cyberharcèlement et leurs parents',
);
const GRATUITE = vpHarcelement('Cette application gratuite et confidentielle');
const PREUVES = vpHarcelement(
  'le stockage sécurisé des preuves du harcèlement vécu (captures d’écran, photos, liens url, etc.)',
);
const ACCELERE = vpHarcelement(
  'Le 3018 dispose de procédures de signalement accélérées pour faire supprimer les comptes ou les contenus en quelques heures sur les réseaux.',
);

const XENOPHOBIE = tlfi('Hostilité manifestée à l’égard des étrangers, de ce qui est étranger.');
const SIGLE_DSA = vpDsa('La législation sur les services numériques (DSA)');

// ——— Notion 1 : le discours de haine en ligne ———

const discoursHaine: Notion = {
  id: 'em5-discours-haine-en-ligne',
  version: 2,
  guide: true,
  title: 'Le discours de haine en ligne : le reconnaître, comprendre ses mécanismes',
  hint: 'Repense au mémo : sur quoi s’appuie la haine, qui elle vise et ce que sa diffusion provoque.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'Un **discours de haine** peut être oral ou écrit : il **réduit** une personne à son groupe par des **préjugés**.',
    'Le **racisme**, l’**antisémitisme** et la **xénophobie** en sont des formes : elles peuvent mener à des injures ou à du harcèlement.',
    'Le **rediffuser** blesse aussi la **dignité** : par exemple, ne transfère pas une moquerie sur l’origine d’un camarade.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'Partager un contenu irrespectueux porte aussi atteinte à la dignité et à la sécurité des personnes.',
      source: SOURCE,
      citation: ATTEINTE.quote,
    },
  ],
  faits: [
    avec(
      fait(
        ORAL_ECRIT,
        ['Sous quelles formes un discours haineux en ligne peut-il se présenter ?', 'à l’oral comme à l’écrit'],
        [
          ['seulement à l’écrit', 'Une vidéo ou un message vocal peut aussi porter un discours haineux.'],
          ['seulement dans une vidéo', 'Un message écrit peut aussi être haineux.'],
          ['uniquement dans les journaux imprimés', 'On parle ici de la haine en ligne.'],
        ],
        ['Un discours haineux en ligne peut être oral ou ', '.', ['écrit', 'ecrit']],
        'Texte, image commentée ou vidéo : la forme ne change pas le problème.',
      ),
      [
        'Pense aux vidéos, aux messages vocaux et aux commentaires.',
        'Compare ces exemples : certains se disent, d’autres se lisent. Les deux sont concernés.',
      ],
    ),
    avec(
      fait(
        ORAL_ECRIT,
        [
          'Sur quoi les mécanismes d’exclusion d’un discours haineux s’appuient-ils ?',
          'des stéréotypes et des préjugés',
        ],
        [
          ['des preuves vérifiées sur chaque personne', 'Un préjugé juge justement sans avoir vérifié.'],
          ['les résultats scolaires de chacun', 'La haine vise une identité, pas des résultats.'],
          ['les règles de politesse', 'Les règles de politesse servent à respecter autrui.'],
        ],
        [
          'La haine s’appuie sur des stéréotypes et des ',
          ' posés sur une identité.',
          ['préjugés', 'prejugés', 'prejuges', 'préjugé', 'clichés', 'cliches'],
        ],
        'Stéréotypes et préjugés collent une idée toute faite sur des personnes.',
      ),
      [
        'Cherche les idées toutes faites qu’on colle à un groupe.',
        'Observe : elles jugent une identité sans connaître la personne. Exemple : « ils sont tous pareils ».',
      ],
    ),
    avec(
      fait(
        REDUIRE,
        [
          'Que fait un mécanisme d’exclusion à l’identité d’une personne ?',
          'il la réduit à son appartenance à un groupe stigmatisé',
        ],
        [
          ['il reconnaît toutes ses qualités', 'Au contraire, il efface la personne derrière un groupe.'],
          ['il protège sa dignité', 'Stigmatiser porte atteinte à la dignité.'],
          ['il lui donne de nouveaux droits', 'L’exclusion prive de respect, elle n’ajoute aucun droit.'],
        ],
        [
          'La personne est réduite à son appartenance à un groupe que l’on ',
          ' (on le désigne pour le rejeter ; le mot commence par « stig »).',
          ['stigmatise'],
        ],
        'La personne n’est plus vue comme un individu, mais comme un membre d’un groupe rejeté.',
      ),
      [
        'Imagine qu’on ne voie d’un élève que son origine.',
        'Observe ce qui disparaît : ses goûts, ses actes, son caractère. Il ne reste qu’une étiquette, rejetée.',
      ],
      [
        'Cherche le verbe qui veut dire désigner un groupe pour le rejeter.',
        'Pense à une étiquette négative posée sur tout un groupe.',
      ],
    ),
    avec(
      fait(
        FORMES,
        [
          'Dans quelles haines, punies par la loi, retrouve-t-on des stéréotypes sur une identité ?',
          'le racisme, l’antisémitisme et la xénophobie',
        ],
        [
          ['la politesse, la civilité et l’entraide', 'Ces attitudes respectent les personnes.'],
          ['le vote, le débat et l’engagement', 'Ce sont des formes de participation citoyenne.'],
          ['la curiosité, la critique d’un film et le désaccord', 'Critiquer une œuvre ou débattre n’est pas haïr.'],
        ],
        [
          'On retrouve ces stéréotypes dans le racisme, l’antisémitisme et la ',
          ' (le rejet des étrangers), punis par la loi.',
          ['xénophobie', 'xenophobie'],
        ],
        'Ces trois formes de haine sont punies par la loi.',
      ),
      [
        'Cherche les haines qui visent une origine, les Juifs ou les étrangers.',
        'Écarte le débat, la critique d’un film et l’entraide : ils ne rejettent personne pour son identité.',
      ],
      ['Repère les haines déjà citées dans la phrase.', 'Cherche le mot qui nomme le rejet des étrangers.'],
    ),
    avec(
      fait(
        AGISSEMENTS,
        [
          'À quels agissements discriminatoires les mécanismes d’exclusion peuvent-ils conduire ?',
          'des injures, des harcèlements, des violences',
        ],
        [
          ['des votes et des débats', 'Ce sont des pratiques démocratiques, pas des agissements discriminatoires.'],
          ['des collectes et des dons', 'Ces gestes sont solidaires.'],
          ['des révisions et des exposés', 'Aucun rapport avec l’exclusion.'],
        ],
        [
          'Les mécanismes d’exclusion peuvent être à l’origine d’',
          ' (des paroles méprisantes), de harcèlements ou de violences.',
          ['injures', 'injure', 'insultes', 'insulte'],
        ],
        'Les mots peuvent mener aux actes : injures, harcèlements, violences sont punis par la loi.',
      ),
      [
        'Pense à ce qui peut suivre une idée toute faite.',
        'Suis la chaîne : le préjugé, puis les mots qui blessent, puis les actes.',
      ],
      ['Cherche des paroles qui attaquent une personne.', 'Pense à un mot méprisant lancé à quelqu’un.'],
    ),
    expert(
      avec(
        fait(
          ATTEINTE,
          [
            'La diffusion et la rediffusion de contenus irrespectueux portent atteinte à quoi ?',
            'à la dignité et à la sécurité des personnes',
          ],
          [
            ['seulement à la qualité du réseau', 'Le problème touche des personnes, pas la connexion.'],
            ['à rien, si l’on n’est pas l’auteur', 'Rediffuser est déjà une manière de porter atteinte.'],
            ['uniquement au droit de vote', 'Ce sont la dignité et la sécurité qui sont citées.'],
          ],
          [
            'Rediffuser un contenu haineux porte atteinte à la ',
            ' (le respect dû à chacun) et à la sécurité des personnes.',
            ['dignité', 'dignite'],
          ],
          'Même sans avoir créé le contenu, le relayer fait du tort.',
        ),
        [
          'Pense à la personne visée par un contenu qu’on partage.',
          'Demande-toi ce qui est touché : le respect qu’on lui doit et sa tranquillité.',
        ],
        ['Cherche ce que chaque être humain mérite : être respecté.', 'Pense au mot qui commence par « dig ».'],
      ),
    ),
    expert(
      avec(
        fait(
          DELIT_SCOLAIRE,
          ['Depuis 2022, comment la loi considère-t-elle le harcèlement scolaire ?', 'comme un délit'],
          [
            ['comme une simple dispute', 'Depuis 2022, c’est une infraction.'],
            ['comme un jeu entre élèves', 'Le harcèlement n’est pas un jeu.'],
            ['comme une opinion libre', 'Harceler n’est pas exprimer une opinion.'],
          ],
          [
            'Depuis 2022, le harcèlement scolaire est reconnu comme un ',
            ' (une infraction ; le mot commence par « d »).',
            ['délit', 'delit'],
          ],
          'Le harcèlement, y compris en ligne, peut naître de la discrimination ; à l’école, c’est un délit.',
        ),
        [
          'Rappelle-toi la date citée : 2022.',
          'Compare : une dispute n’est pas une infraction. Le harcèlement à l’école, lui, en est une.',
        ],
        [
          'Cherche le nom d’une infraction jugée par un tribunal.',
          'Distingue-la du crime, plus grave. Le mot commence par « d ».',
        ],
      ),
    ),
  ],
  paires3: [
    ['Racisme, antisémitisme, xénophobie', 'Formes de haine punies par la loi'],
    ['Stéréotype et préjugé', 'Idées toutes faites sur lesquelles la haine s’appuie'],
    ['Rediffusion', 'Relayer un contenu déjà publié'],
  ],
  paires5: [
    ['Préjugé', 'Jugement porté sans avoir vérifié'],
    ['Stéréotype', 'Image toute faite collée à un groupe'],
    ['Stigmatiser', 'Désigner un groupe pour le rejeter'],
    ['Xénophobie', 'Rejet des personnes étrangères'],
    ['Rediffuser', 'Relayer et porter atteinte à la dignité'],
  ],
  libres: [
    avec(
      libre(
        REDUIRE,
        'quel verbe signifie désigner un groupe de façon négative pour le rejeter ? (il commence par « stig »)',
        ['stigmatiser', 'stigmatise'],
        [
          ['signale', 'Signaler, c’est informer d’un problème.'],
          ['respecte', 'Respecter est le contraire de rejeter.'],
        ],
        'Stigmatiser, c’est désigner un groupe pour le rejeter.',
      ),
      [
        'Cherche le mot qui veut dire désigner un groupe pour le rejeter.',
        'Imagine une étiquette négative posée sur tout un groupe. Pense au verbe formé sur « stigmate ».',
      ],
    ),
    avec(
      libre(
        XENOPHOBIE,
        'comment appelle-t-on l’hostilité envers les étrangers ?',
        ['xénophobie', 'la xénophobie', 'xenophobie', 'la xenophobie'],
        [
          ['antisémitisme', 'L’antisémitisme vise les Juifs.'],
          ['harcèlement', 'Le harcèlement désigne des agissements répétés.'],
        ],
        'La xénophobie vise des personnes parce qu’elles sont étrangères.',
      ),
      [
        'Cherche le nom de la haine qui vise les étrangers.',
        'Pense au mot formé avec « phobie ». Écarte la haine qui vise les Juifs.',
      ],
    ),
    avec(
      libre(
        DELIT_SCOLAIRE,
        'depuis 2022, comment la loi qualifie-t-elle le harcèlement scolaire ? C’est un …',
        ['délit', 'un délit', 'delit', 'un delit'],
        [
          ['jeu', 'Le harcèlement n’est pas un jeu.'],
          ['débat', 'Un débat respecte les personnes.'],
        ],
        'Un délit est une infraction à la loi : harceler à l’école peut être puni par la justice.',
      ),
      [
        'Rappelle-toi ce qui change en 2022 pour le harcèlement à l’école.',
        'Cherche le nom d’une infraction, moins grave qu’un crime.',
      ],
    ),
  ],
  docs: [
    {
      title: 'Un message dans un groupe',
      lines: [
        'Dans un groupe de messagerie, un élève écrit que « les gens de tel pays sont tous des voleurs ».',
        'Il ne parle d’aucun fait précis ni d’aucune personne qu’il connaît.',
        'Deux camarades ajoutent un emoji qui rit.',
        'Un troisième transfère le message à un autre groupe.',
      ],
      qs: [
        avec(
          libre(
            ORAL_ECRIT,
            'Comment appelle-t-on l’idée toute faite que la première phrase colle à tout un groupe ?',
            [
              'stéréotype',
              'un stéréotype',
              'stereotype',
              'un stereotype',
              'préjugé',
              'un préjugé',
              'prejugé',
              'prejuge',
              'un prejuge',
              'cliché',
              'un cliché',
              'cliche',
              'un cliche',
              'généralisation',
              'une généralisation',
              'idée reçue',
              'une idée reçue',
            ],
            [
              ['rumeur', 'Une rumeur raconte un fait non vérifié. Ici, tout un groupe reçoit la même image.'],
              ['opinion', 'Ce n’est pas un simple avis : la phrase enferme tout un groupe dans une image.'],
            ],
            '« Tous » colle la même image à des personnes à cause de leur pays.',
          ),
          [
            'Repère le mot « tous » dans la première ligne.',
            'Nomme l’image unique qu’il colle à chaque personne de ce pays.',
          ],
        ),
        avec(
          libre(
            XENOPHOBIE,
            'Quel nom porte le rejet visible dans la première phrase, qui vise des étrangers ?',
            ['xénophobie', 'la xénophobie', 'xenophobie', 'la xenophobie'],
            [
              ['antisémitisme', 'L’antisémitisme vise les Juifs.'],
              ['harcèlement', 'Le harcèlement désigne des agissements répétés contre une victime.'],
              ['racisme', 'Le mot plus précis pour le rejet des étrangers commence par « x ».'],
            ],
            'La phrase vise des personnes parce qu’elles viennent d’un autre pays.',
          ),
          [
            'Repère qui est visé : les habitants d’un autre pays.',
            'Cherche le nom de la haine qui rejette les étrangers.',
          ],
        ),
        avec(
          libre(
            ATTEINTE,
            'Le troisième élève fait circuler le message. Quel verbe, commençant par « red », nomme ce geste ?',
            ['rediffuser', 'rediffuse', 'il rediffuse', 're-diffuser'],
            [
              ['signaler', 'Signaler, c’est alerter un responsable, pas envoyer à un autre groupe.'],
              ['supprimer', 'Au contraire, le message touche plus de monde.'],
            ],
            'Faire circuler à nouveau agrandit le public et l’atteinte.',
          ),
          [
            'Relis la dernière ligne et observe le geste.',
            'Cherche le verbe formé avec « diffuser » et le préfixe du recommencement.',
          ],
        ),
      ],
    },
    {
      title: 'Débat ou haine ?',
      lines: [
        'Sous une vidéo de match, Nora écrit : « Je trouve que l’arbitre s’est trompé sur ce but. »',
        'Un autre compte répond qu’une joueuse « ne devrait pas jouer à cause de sa religion ».',
        'Tom ajoute que, depuis des semaines, ce compte et ses amis insultent cette joueuse, sa camarade de classe.',
      ],
      qs: [
        avec(
          libre(
            REDUIRE,
            'Le deuxième message rejette la joueuse à cause de sa religion. Quel verbe, commençant par « stig », nomme ce geste contre un groupe ?',
            ['stigmatiser', 'stigmatise', 'il stigmatise'],
            [
              ['critiquer', 'Critiquer vise un acte ou une idée, comme Nora avec l’arbitre.'],
              ['signaler', 'Signaler, c’est alerter d’un problème.'],
            ],
            'Le message rejette la joueuse pour son groupe, pas pour son jeu.',
          ),
          [
            'Compare les deux messages : lequel juge un acte, lequel juge une personne ?',
            'Cherche le verbe qui veut dire désigner un groupe pour le rejeter.',
          ],
        ),
        avec(
          libre(
            ORAL_ECRIT,
            'Le compte répète ensuite sa phrase à voix haute dans une vidéo. Ce discours haineux n’est plus écrit : il est …',
            ['oral', 'à l’oral', 'parlé', 'verbal'],
            [
              ['privé', 'Une vidéo publiée peut être vue par beaucoup de monde.'],
              ['autorisé', 'Changer de forme ne rend pas la haine permise.'],
            ],
            'La haine en ligne peut passer par la parole comme par l’écrit.',
          ),
          [
            'Compare un commentaire tapé et une phrase dite devant une caméra.',
            'Cherche l’adjectif qui qualifie ce qui passe par la parole.',
          ],
        ),
        avec(
          libre(
            DELIT_SCOLAIRE,
            'Si ces insultes répétées sont un harcèlement scolaire, quel nom la loi donne-t-elle à cette infraction depuis 2022 ?',
            ['délit', 'un délit', 'delit', 'un delit'],
            [
              ['crime', 'Le crime est une infraction plus grave. Le texte parle d’une autre catégorie.'],
              ['dispute', 'Une dispute n’est pas une infraction.'],
            ],
            'Depuis 2022, le harcèlement scolaire est un délit.',
          ),
          [
            'Relis la dernière ligne : les insultes se répètent entre élèves.',
            'Rappelle-toi la catégorie d’infraction fixée en 2022.',
          ],
        ),
      ],
    },
  ],
};

// ——— Notion 2 : ce que dit la loi ———

const loi: Notion = {
  id: 'em5-haine-loi',
  version: 2,
  guide: true,
  title: 'Discours de haine : ce que dit la loi',
  hint: 'Repense au mémo : injure, provocation à la haine, harcèlement, et les textes qui adaptent le droit à Internet.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'La loi de 1881 punit l’**injure** et la **provocation à la haine**, aussi sur Internet : par exemple, un appel contre une religion.',
    'Le Code pénal punit le harcèlement, même en groupe concerté, avec une peine aggravée en ligne ; à l’école, c’est un **délit** depuis 2022.',
    'La loi de 2020 crée l’**Observatoire de la haine en ligne**, et le **DSA**, règlement européen, encadre les plateformes.',
  ],
  sens: [
    {
      type: 'histoire',
      text: 'En 2020, une loi contre les discours haineux en ligne a créé un Observatoire de la haine en ligne.',
      source: SOURCE,
      citation: OBSERVATOIRE.quote,
    },
  ],
  faits: [
    avec(
      fait(
        HORS_LIGNE,
        [
          'Quel principe le règlement européen sur les services numériques veut-il mettre en pratique ?',
          'ce qui est illégal hors ligne est illégal en ligne',
        ],
        [
          ['tout est permis sur Internet', 'Internet n’est pas une zone sans droit.'],
          ['la loi ne vaut que dans la rue', 'Le principe étend justement la règle au monde en ligne.'],
          ['chaque plateforme invente sa propre loi', 'La loi s’impose aux plateformes.'],
        ],
        ['Ce qui est interdit dans la rue est aussi interdit en ', ' (sur Internet).', ['ligne']],
        'Passer par un écran ne rend pas légal ce qui est interdit ailleurs.',
      ),
      [
        'Compare une insulte criée dans la rue et la même sur un réseau.',
        'Demande-toi si l’écran change la règle. Le texte européen répond non.',
      ],
      [
        'Compare la rue et Internet : la même règle vaut aux deux endroits.',
        'Cherche le mot qui désigne la connexion à Internet, après « en ».',
      ],
    ),
    avec(
      fait(
        INJURE,
        [
          'Comment la loi de 1881 nomme-t-elle une expression outrageante ou méprisante qui n’impute (n’attribue) aucun fait ?',
          'une injure',
        ],
        [
          ['une opinion protégée sans limite', 'La loi la définit comme une injure.'],
          ['une information', 'Une information porte sur des faits.'],
          ['un signalement', 'Un signalement informe d’un problème.'],
        ],
        ['Une expression outrageante qui ne renferme l’imputation d’aucun fait est une ', '.', ['injure', 'insulte']],
        'L’injure méprise sans rien affirmer de précis ; la diffamation, elle, impute un fait.',
      ),
      [
        'Repère les indices : des mots de mépris, aucun fait reproché.',
        'Écarte l’information et le signalement : ils parlent de faits ou d’un problème.',
      ],
    ),
    avec(
      fait(
        PROVOCATION,
        [
          'Selon la loi de 1881, quel appel visant des personnes à cause de leur religion ou de leur origine est puni ?',
          'la provocation à la discrimination, à la haine ou à la violence',
        ],
        [
          [
            'la critique d’un film',
            'Critiquer une œuvre ne vise pas des personnes pour leur religion ou leur origine.',
          ],
          ['un désaccord sur un résultat sportif', 'Un désaccord n’est pas un appel à la haine.'],
          ['la publication d’un emploi du temps', 'Aucun appel à la haine n’est en jeu.'],
        ],
        ['La loi punit la provocation à la discrimination, à la ', ' ou à la violence.', ['haine']],
        'Pousser les autres à haïr, discriminer ou frapper à cause d’une origine ou d’une religion est puni.',
      ),
      [
        'Cherche ce qui pousse les autres à rejeter ou à frapper.',
        'Écarte le désaccord et la critique : ils n’appellent personne à s’en prendre à un groupe.',
      ],
      [
        'Lis les trois dangers : discrimination, violence, et un sentiment très hostile.',
        'Cherche ce sentiment, le contraire de l’amitié.',
      ],
    ),
    expert(
      avec(
        fait(
          PROVOCATION,
          [
            'Quelle peine la loi prévoit-elle pour la provocation à la haine liée à l’origine ou à la religion ?',
            'un an d’emprisonnement et 45 000 euros d’amende, ou l’une de ces deux peines',
          ],
          [
            ['un simple rappel du règlement', 'C’est un délit puni par la loi.'],
            ['aucune peine si le message est en ligne', 'La voie électronique est concernée.'],
            ['un an d’emprisonnement et 45 euros d’amende', 'L’amende prévue est de 45 000 euros.'],
          ],
          [
            'La provocation à la haine liée à l’origine est punie d’un an d’emprisonnement et de 45 000 euros d’',
            '.',
            ['amende'],
          ],
          'La loi prévoit prison et amende : ce ne sont pas de simples paroles sans conséquence.',
        ),
        [
          'Rappelle-toi qu’il s’agit d’un délit : la peine peut être lourde.',
          'Vérifie les deux parties : une durée en années et une somme en milliers d’euros.',
        ],
        ['Repère les deux sortes de peine : la prison et l’argent.', 'Cherche le nom de la somme à payer à l’État.'],
      ),
    ),
    avec(
      fait(
        AUTRES_CRITERES,
        [
          'Outre l’origine et la religion, quels critères la loi protège-t-elle contre la provocation à la haine ?',
          'le sexe, l’orientation sexuelle, l’identité de genre et le handicap',
        ],
        [
          ['les goûts musicaux et sportifs', 'Ces critères ne sont pas ceux que cite la loi.'],
          ['les notes et le niveau scolaire', 'La loi ne cite pas les résultats scolaires.'],
          ['la marque du téléphone', 'Aucun texte cité ne vise ce critère.'],
        ],
        [
          'La loi punit aussi la haine à raison du sexe, de l’orientation sexuelle, de l’identité de genre ou du ',
          '.',
          ['handicap'],
        ],
        'La protection ne se limite pas à l’origine et à la religion.',
      ),
      [
        'Pense aux autres traits d’une personne que la loi protège.',
        'Écarte les goûts, les notes et les objets. Garde ce qui touche à l’identité ou au corps.',
      ],
      [
        'Lis la liste des critères protégés dans la phrase.',
        'Cherche celui qui concerne une difficulté durable du corps ou de l’esprit.',
      ],
    ),
    expert(
      avec(
        fait(
          INJURE_PEINE,
          [
            'Comment est punie une injure publique visant une personne à raison de son origine ?',
            'un an d’emprisonnement et 45 000 euros d’amende',
          ],
          [
            ['elle n’est jamais punie', 'La loi prévoit une peine précise.'],
            ['par une exclusion automatique de tous les réseaux', 'Le texte prévoit prison et amende.'],
            ['par un simple avertissement du site', 'La loi, et pas seulement le site, la punit.'],
          ],
          ['L’injure visant une origine est punie d’un an d’emprisonnement et de 45 000 euros d’', '.', ['amende']],
          'Une injure qui vise l’origine est punie plus lourdement qu’une injure ordinaire.',
        ),
        [
          'Rappelle-toi que viser une origine rend l’injure plus grave.',
          'Cherche une vraie peine prévue par la loi, avec prison et argent.',
        ],
        ['Repère les deux sortes de peine : la prison et l’argent.', 'Cherche le nom de la somme à payer à l’État.'],
      ),
    ),
    avec(
      fait(
        GROUPE,
        [
          'Plusieurs personnes se concertent et envoient chacune un seul message blessant à la même victime. Peut-il s’agir de harcèlement ?',
          'oui, même si chacune n’a pas agi de façon répétée',
        ],
        [
          ['non, il faut que chaque personne recommence', 'La loi prévoit justement le cas du groupe.'],
          ['non, le harcèlement vient toujours d’une seule personne', 'Plusieurs auteurs peuvent harceler.'],
          ['seulement si les messages sont envoyés par courrier', 'Le moyen n’a pas à être le courrier.'],
        ],
        [
          'Le harcèlement peut venir de plusieurs personnes, même si chacune n’a pas agi de façon ',
          '.',
          ['répétée', 'repetee', 'répété', 'répétitive'],
        ],
        'La répétition peut venir de l’addition des messages de tout un groupe.',
      ),
      [
        'Additionne les messages reçus par la victime, tous auteurs réunis.',
        'Demande-toi s’ils se sont mis d’accord. Dans ce cas, un message chacun peut suffire.',
      ],
      [
        'Pense à un message envoyé une seule fois par chacun.',
        'Cherche l’adjectif qui veut dire « recommencée plusieurs fois ».',
      ],
    ),
    expert(
      avec(
        fait(
          EN_LIGNE_AGGRAVANT,
          [
            'Pour le harcèlement puni par le Code pénal, que change le fait qu’il passe par un service en ligne ?',
            'la peine est aggravée',
          ],
          [
            ['la peine disparaît', 'Le numérique n’efface pas l’infraction.'],
            ['rien n’est puni sans rencontre physique', 'La loi vise expressément les supports numériques.'],
            ['seule la plateforme peut être concernée', 'Le texte vise les auteurs des faits.'],
          ],
          [
            'Un harcèlement commis par un support numérique est puni plus ',
            '.',
            ['sévèrement', 'severement', 'lourdement', 'fortement', 'durement', 'gravement'],
          ],
          'L’utilisation d’un service en ligne ou d’un support numérique fait partie des circonstances aggravantes.',
        ),
        [
          'Compare le même harcèlement, avec ou sans support numérique.',
          'Demande-toi si l’écran protège l’auteur. Au contraire, la loi le sanctionne davantage.',
        ],
        [
          'Compare la peine sans écran et la peine avec un service en ligne.',
          'Cherche l’adverbe qui dit que la punition est plus forte.',
        ],
      ),
    ),
    avec(
      fait(
        OBSERVATOIRE,
        [
          'Quel organisme la loi du 24 juin 2020 contre les discours haineux en ligne a-t-elle créé ?',
          'l’Observatoire de la haine en ligne',
        ],
        [
          ['un conseil municipal de jeunes', 'Ce conseil agit pour une commune.'],
          ['la Sécurité sociale', 'Elle relève de la solidarité face aux risques.'],
          ['le Conseil constitutionnel', 'Il existait bien avant 2020.'],
        ],
        ['La loi du 24 juin 2020 a créé l’', ' de la haine en ligne.', ['Observatoire', 'observatoire']],
        'Cet observatoire est un exemple de la façon dont le droit s’adapte.',
      ),
      [
        'Cherche un organisme récent, consacré aux contenus haineux.',
        'Écarte les institutions plus anciennes : elles existaient avant 2020.',
      ],
      [
        'Cherche le nom d’un organisme qui regarde et suit un phénomène.',
        'Pense au verbe « observer » et trouve le nom du lieu.',
      ],
    ),
    expert(
      avec(
        fait(
          OBSERVE,
          [
            'Quelle est la mission de l’Observatoire de la haine en ligne ?',
            'suivre et analyser l’évolution des contenus haineux',
          ],
          [
            ['juger les auteurs de messages', 'Juger est le rôle des tribunaux.'],
            ['rédiger seul les lois', 'Les lois sont votées par le Parlement.'],
            ['vendre des abonnements', 'Ce n’est pas une mission publique de ce type.'],
          ],
          [
            'L’observatoire assure le suivi et l’',
            ' de l’évolution des contenus.',
            ['analyse', 'étude', 'etude', 'observation'],
          ],
          'Il observe et analyse : il ne juge pas.',
        ),
        [
          'Pense au nom de cet organisme : il observe.',
          'Écarte juger et voter : ces rôles reviennent aux tribunaux et au Parlement.',
        ],
        [
          'Cherche ce qu’on fait après avoir suivi des contenus : les examiner.',
          'Pense au mot qui veut dire « examen détaillé ». Il commence par « a » ou « é ».',
        ],
      ),
    ),
  ],
  paires3: [
    ['Injure', 'Expression de mépris sans fait précis'],
    ['Provocation à la haine', 'Pousser à haïr un groupe'],
    ['Observatoire de la haine en ligne', 'Suit l’évolution des contenus haineux'],
  ],
  paires5: [
    ['Loi de 1881', 'Punit l’injure et la provocation à la haine'],
    ['Code pénal', 'Punit le harcèlement, plus sévèrement en ligne'],
    ['Loi de 2020', 'Crée l’Observatoire de la haine en ligne'],
    ['DSA', 'Règlement européen sur les services numériques'],
    ['Loi de 2022', 'Reconnaît le délit de harcèlement scolaire'],
  ],
  libres: [
    avec(
      libre(
        INJURE,
        'comment la loi nomme-t-elle une invective (une parole violente) ou un terme de mépris qui n’impute (n’attribue) aucun fait ?',
        ['injure', 'une injure', 'l’injure', 'des injures', 'insulte', 'une insulte', 'l’insulte', 'des insultes'],
        [
          ['diffamation', 'La diffamation impute un fait qui porte atteinte à l’honneur.'],
          ['signalement', 'Un signalement sert à informer d’un contenu.'],
        ],
        'L’injure méprise sans rien reprocher de précis ; accuser d’un fait serait une diffamation.',
      ),
      [
        'Repère les indices : du mépris, mais aucun fait reproché.',
        'Distingue deux cas : accuser d’un fait, ou seulement mépriser. Nomme le second.',
      ],
    ),
    avec(
      libre(
        OBSERVATOIRE,
        'en quelle année a été votée la loi contre les discours haineux en ligne qui crée l’Observatoire ? (en chiffres)',
        ['2020', 'en 2020'],
        [
          ['1881', '1881 est l’année de la loi sur la liberté de la presse.'],
          ['2022', '2022 est l’année à partir de laquelle le harcèlement scolaire est un délit.'],
        ],
        'La loi du 24 juin 2020 montre que le droit s’adapte à la haine en ligne.',
      ),
      [
        'Place les trois textes dans le temps : presse, haine en ligne, école.',
        'Écarte la loi très ancienne et celle sur le harcèlement scolaire.',
      ],
    ),
    avec(
      libre(
        SIGLE_DSA,
        'quel sigle de trois lettres désigne le règlement européen sur les services numériques ?',
        ['DSA', 'le DSA'],
        [
          ['ODD', 'ODD signifie objectif de développement durable.'],
          ['DDHC', 'La DDHC est la Déclaration des droits de l’homme et du citoyen.'],
        ],
        'DSA reprend les initiales de son nom anglais, Digital Services Act.',
      ),
      [
        'Rappelle-toi le nom anglais de ce règlement, puis ses initiales.',
        'Dis Digital Services Act, puis prends la première lettre de chaque mot.',
      ],
    ),
  ],
  docs: [
    {
      title: 'La conversation de classe',
      lines: [
        'Dans une conversation de classe, cinq élèves se mettent d’accord pour viser Sami.',
        'Chacun envoie un seul message moqueur, le même soir.',
        'Les jours suivants, Sami dort mal et ne veut plus venir au collège.',
        'L’un des cinq affirme : « Je n’ai écrit qu’une fois, je ne risque rien. »',
      ],
      qs: [
        avec(
          libre(
            GROUPE,
            'Même avec un seul message chacun, de quoi ces cinq élèves peuvent-ils être auteurs ?',
            [
              'harcèlement',
              'un harcèlement',
              'du harcèlement',
              'de harcèlement',
              'harcelement',
              'un harcelement',
              'du harcelement',
              'harcèlement en ligne',
              'cyberharcèlement',
              'cyberharcelement',
              'harcèlement scolaire',
            ],
            [
              ['dispute', 'Une dispute oppose des personnes qui se répondent. Ici, un groupe vise une seule personne.'],
              ['diffamation', 'La diffamation accuse d’un fait précis.'],
            ],
            'Les messages concertés s’additionnent : la loi prévoit ce cas.',
          ),
          [
            'Additionne les messages reçus par Sami et repère l’accord du groupe.',
            'Nomme les agissements répétés que forme l’ensemble.',
          ],
        ),
        avec(
          libre(
            EN_LIGNE_AGGRAVANT,
            'Quel recueil de lois punit le harcèlement, avec une peine aggravée par Internet ? Le Code …',
            ['pénal', 'penal', 'Code pénal', 'le Code pénal'],
            [
              ['civil', 'Le texte cité sur le harcèlement appartient à un autre code.'],
              ['de la route', 'Le harcèlement n’est pas une question de circulation.'],
            ],
            'Le Code pénal définit les infractions et les peines.',
          ),
          [
            'Pense au recueil qui fixe les infractions et les peines.',
            'Cherche l’adjectif formé sur le mot « peine ».',
          ],
        ),
        avec(
          libre(
            DELIT_SCOLAIRE,
            'Depuis quelle année le harcèlement scolaire est-il un délit ? (en chiffres)',
            ['2022', 'en 2022'],
            [
              ['2020', '2020 est l’année de la loi contre les discours haineux en ligne.'],
              ['1881', '1881 est l’année de la loi sur la liberté de la presse.'],
            ],
            'La date à retenir pour l’école est 2022.',
          ),
          ['Distingue les trois dates du mémo et leurs sujets.', 'Garde celle qui concerne le harcèlement à l’école.'],
        ),
      ],
    },
    {
      title: 'Un appel contre une religion',
      lines: [
        'Une page publique appelle ses abonnés à rejeter et à menacer les fidèles d’une religion.',
        'L’auteur pense que la loi de 1881 ne concerne que les journaux sur papier.',
      ],
      qs: [
        avec(
          libre(
            PROVOCATION,
            'La page pousse ses abonnés à la haine. Quel nom la loi donne-t-elle à cet appel ? (une … à la haine)',
            [
              'provocation',
              'une provocation',
              'provocation à la haine',
              'une provocation à la haine',
              'incitation',
              'une incitation',
            ],
            [
              ['injure', 'L’injure méprise. Ici, la page appelle les autres à agir.'],
              ['opinion', 'Appeler à menacer un groupe n’est pas une simple opinion.'],
            ],
            'Pousser les autres à haïr ou à frapper un groupe religieux est puni.',
          ),
          [
            'Repère le verbe « appelle » : la page pousse les autres à agir.',
            'Cherche le nom de ce geste dans la loi de 1881.',
          ],
        ),
        avec(
          libre(
            ELECTRONIQUE,
            'La loi vise-t-elle seulement le papier, ou aussi la communication par voie … ?',
            ['électronique', 'electronique', 'numérique', 'numerique'],
            [
              ['postale', 'La page n’est pas envoyée par la poste.'],
              ['orale', 'La parole est prévue aussi, mais la question porte sur Internet.'],
            ],
            'La loi cite aussi la communication au public par voie électronique.',
          ),
          ['Pense au moyen utilisé par une page sur Internet.', 'Cherche l’adjectif qui qualifie ce moyen.'],
        ),
        avec(
          libre(
            OBSERVE,
            'Depuis 2020, quel organisme suit l’évolution des contenus haineux comme ceux de cette page ? L’… de la haine en ligne.',
            ['Observatoire', 'l’Observatoire', 'observatoire', 'l’observatoire', 'Observatoire de la haine en ligne'],
            [
              ['Tribunal', 'Un tribunal juge. La question porte sur un organisme qui suit les contenus.'],
              ['Pharos', 'Pharos oriente des signalements.'],
            ],
            'La loi de 2020 a créé un organisme chargé du suivi et de l’analyse des contenus haineux.',
          ),
          [
            'Rappelle-toi la loi de 2020 contre la haine en ligne.',
            'Cherche le nom de l’organisme formé sur le verbe « observer ».',
          ],
        ),
      ],
    },
  ],
};

// ——— Notion 3 : réagir ———

const reagir: Notion = {
  id: 'em5-haine-reagir',
  version: 2,
  guide: true,
  title: 'Face à la haine en ligne : réagir sans rester seul',
  hint: 'Repense au mémo : ce qu’il ne faut pas relayer, le rôle du témoin, les preuves et le numéro d’aide.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'Ne **rediffuse** pas un contenu haineux : par exemple, ne le transfère pas, même pour t’indigner.',
    'Un **témoin** peut **signaler**, soutenir la victime et garder une **capture d’écran** : cela aide à **désamorcer** un harcèlement.',
    'Parle à un adulte de confiance ou appelle le **3018**, numéro d’alerte contre le harcèlement et le **cyberharcèlement**.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Si tu es témoin d’une discrimination ou d’un harcèlement, le signaler est important.',
      source: SOURCE,
      citation: TEMOIN.quote,
    },
  ],
  faits: [
    avec(
      fait(
        ATTEINTE,
        [
          'Tu reçois un message haineux visant un camarade. Quel geste évite d’aggraver l’atteinte qu’il subit ?',
          'ne pas le rediffuser',
        ],
        [
          ['le transférer à tous tes contacts', 'La rediffusion porte atteinte à la dignité et à la sécurité.'],
          ['le republier avec un commentaire moqueur', 'Le republier le fait encore circuler.'],
          ['l’envoyer à un autre groupe pour rire', 'Chaque partage élargit l’atteinte.'],
        ],
        [
          'La diffusion et la ',
          ' (le faire circuler à nouveau) d’un contenu irrespectueux portent atteinte aux personnes.',
          ['rediffusion'],
        ],
        'Relayer, même pour s’indigner ou rire, agrandit le public du message.',
      ),
      [
        'Pense à ce qui arrive à chaque nouveau partage.',
        'Compte les lecteurs : plus ils sont nombreux, plus la personne est blessée. Bloque la chaîne.',
      ],
      ['Pense au geste qui fait circuler à nouveau un contenu.', 'Cherche le mot formé avec « re » et « diffusion ».'],
    ),
    avec(
      fait(
        TEMOIN,
        ['Quelle attitude du témoin d’une discrimination est présentée comme importante ?', 'signaler la situation'],
        [
          ['faire comme s’il n’avait rien vu', 'Le témoin a un rôle : se taire laisse la situation durer.'],
          ['encourager l’auteur', 'Encourager aggrave les faits.'],
          ['filmer pour amuser les autres', 'Diffuser fait du tort à la victime.'],
        ],
        [
          'Le témoin comprend l’importance de ',
          ' une situation de discrimination.',
          ['signaler', 'dénoncer', 'denoncer'],
        ],
        'Signaler permet à des personnes compétentes d’intervenir.',
      ),
      [
        'Imagine que tu vois la scène sans y participer.',
        'Écarte ce qui aggrave ou ignore. Choisis le geste qui prévient une personne capable d’agir.',
      ],
      [
        'Pense à ce que fait un témoin pour prévenir d’un problème.',
        'Cherche le verbe qui veut dire « porter à la connaissance » d’un responsable.',
      ],
    ),
    avec(
      fait(
        AGIR_TEMOINS,
        ['Pourquoi est-il important d’agir sur les témoins d’un harcèlement ?', 'pour désamorcer la situation'],
        [
          ['pour punir la victime', 'La victime doit être protégée.'],
          ['pour que plus de personnes regardent', 'Il s’agit de faire cesser, pas d’agrandir le public.'],
          ['pour garder les faits secrets', 'Le secret laisse le harcèlement continuer.'],
        ],
        [
          'Agir sur les témoins aide à ',
          ' une situation de harcèlement.',
          [
            'désamorcer',
            'desamorcer',
            'arrêter',
            'arreter',
            'stopper',
            'faire cesser',
            'calmer',
            'apaiser',
            'résoudre',
            'resoudre',
            'régler',
            'regler',
            'mettre fin à',
            'mettre fin a',
          ],
        ],
        'Quand les témoins cessent d’approuver ou de se taire, le harcèlement perd son public.',
      ),
      [
        'Pense au public d’un harcèlement : ceux qui regardent.',
        'Demande-toi ce qui se passe s’ils refusent de suivre. La tension retombe.',
      ],
    ),
    avec(
      fait(
        NUMERO,
        ['Quel numéro national aide les jeunes victimes de cyberharcèlement et leurs parents ?', 'le 3018'],
        [
          ['le 15', 'Ce n’est pas le numéro consacré aux violences numériques.'],
          ['le 18', 'Ce numéro n’est pas consacré au cyberharcèlement.'],
          ['le 17', 'Le numéro d’aide cité ici comporte quatre chiffres.'],
        ],
        ['Contre le cyberharcèlement, on peut appeler le ', '.', ['3018', '30 18']],
        'Le 3018 s’adresse aux jeunes victimes et à leurs parents.',
      ),
      [
        'Pense au numéro d’aide contre le harcèlement, y compris en ligne.',
        'Écarte les numéros des secours : ils servent à d’autres urgences.',
      ],
    ),
    expert(
      avec(
        fait(
          UNIQUE,
          [
            'Pour quelles situations le 3018, numéro national unique, permet-il d’alerter ?',
            'le harcèlement et le cyberharcèlement',
          ],
          [
            ['seulement les violences en ligne', 'Le 3018 concerne aussi le harcèlement hors ligne.'],
            ['les incendies', 'Le 3018 est consacré au harcèlement, pas au feu.'],
            ['les pannes de connexion', 'Une panne n’est pas une situation de harcèlement.'],
          ],
          [
            'Le 3018 permet d’alerter en cas de harcèlement et de ',
            ' (le harcèlement en ligne).',
            ['cyberharcèlement', 'cyberharcelement', 'cyber-harcèlement', 'cyber-harcelement'],
          ],
          'Un seul numéro à retenir, que le harcèlement ait lieu en ligne ou non.',
        ),
        [
          'Rappelle-toi que ce numéro est dit « national unique ».',
          'Cherche les deux situations proches : l’une hors écran, l’autre sur écran.',
        ],
        [
          'Lis la phrase : une situation est déjà citée.',
          'Cherche la même, mais vécue avec un téléphone ou un ordinateur.',
        ],
      ),
    ),
    avec(
      fait(
        PREUVES,
        [
          'Parmi ces éléments, lesquels sont des preuves d’un harcèlement en ligne à conserver ?',
          'des captures d’écran et des adresses de pages',
        ],
        [
          ['une réponse insultante envoyée à l’auteur', 'Répondre par des insultes n’est pas une preuve utile.'],
          ['la suppression de tous les messages', 'Supprimer fait disparaître les traces.'],
          ['des rumeurs entendues sans les noter', 'Une rumeur ne montre pas ce qui a été publié.'],
        ],
        ['Parmi les preuves à conserver, il y a les ', ' d’écran.', ['captures', 'capture']],
        'Une capture d’écran garde la trace d’un contenu avant sa disparition.',
      ),
      [
        'Pense à ce qui montre ce qui a été publié.',
        'Garde ce qu’on peut revoir plus tard. Écarte les rumeurs et les suppressions.',
      ],
      [
        'Pense à l’image que ton appareil prend de ce qui est affiché.',
        'Cherche le mot qui désigne cette image prise sur l’écran.',
      ],
    ),
    expert(
      avec(
        fait(
          ACCELERE,
          [
            'Que permettent les procédures de signalement accélérées du 3018 ?',
            'faire supprimer des comptes ou des contenus en quelques heures',
          ],
          [
            ['juger l’auteur en quelques heures', 'Juger est le rôle d’un tribunal.'],
            ['retrouver un mot de passe', 'Le texte parle de suppression de comptes ou de contenus.'],
            ['interdire Internet à toute une classe', 'Aucune mesure de ce genre n’est prévue.'],
          ],
          ['Le 3018 peut faire supprimer des comptes ou des contenus en quelques ', '.', ['heures', 'heure']],
          'La rapidité compte : plus vite le contenu est retiré, moins il circule.',
        ),
        [
          'Pense à l’urgence : un contenu blessant circule vite.',
          'Écarte le jugement et les mots de passe. Cherche ce qui retire le contenu.',
        ],
        ['Pense à la durée annoncée, plus courte qu’une journée.', 'Cherche l’unité de temps de soixante minutes.'],
      ),
    ),
    expert(
      avec(
        fait(
          GRATUITE,
          ['Comment est présentée l’application mobile 3018 ?', 'gratuite et confidentielle'],
          [
            ['payante et publique', 'Elle est gratuite et confidentielle.'],
            ['réservée aux adultes', 'Le 3018 vise les jeunes victimes et leurs parents.'],
            ['un réseau social ouvert à tous', 'C’est un outil d’aide, pas un réseau social.'],
          ],
          ['L’application 3018 est gratuite et ', ' (le mot commence par « conf »).', ['confidentielle']],
          'On peut demander de l’aide sans payer et en confiance.',
        ),
        [
          'Pense à ce qu’un jeune attend pour oser demander de l’aide.',
          'Vérifie deux points : le prix et la discrétion.',
        ],
        ['Pense à une aide dont on ne répète pas les confidences.', 'Cherche l’adjectif qui commence par « conf ».'],
      ),
    ),
  ],
  paires3: [
    ['Témoin', 'Voit les faits et peut alerter'],
    ['Capture d’écran', 'Garde une preuve'],
    ['3018', 'Aide face au harcèlement et aux violences numériques'],
  ],
  paires5: [
    ['3018', 'Numéro contre le harcèlement et les violences numériques'],
    ['Désamorcer', 'Faire retomber la tension'],
    ['Capture d’écran', 'Trace d’un contenu publié'],
    ['Rediffusion', 'Geste qui aggrave l’atteinte'],
    ['Témoin', 'Personne qui voit et peut signaler'],
  ],
  libres: [
    avec(
      libre(
        UNIQUE,
        'quel numéro à quatre chiffres permet d’alerter en cas de harcèlement et de cyberharcèlement ?',
        ['3018', 'le 3018', '30 18'],
        [
          ['119', 'Le numéro cherché a quatre chiffres : ce n’est pas le 119.'],
          ['2018', '2018 ressemble au bon numéro, mais il commence par un autre chiffre.'],
        ],
        'C’est le 3018 : un seul numéro national, que le harcèlement ait lieu en ligne ou non.',
      ),
      [
        'Cherche le numéro national à retenir contre le harcèlement.',
        'Compte ses quatre chiffres. Pense à l’application du même nom, gratuite.',
      ],
    ),
    avec(
      libre(
        TEMOIN,
        'comment appelle-t-on une personne qui voit une situation de harcèlement sans en être l’auteur ni la victime ?',
        ['témoin', 'un témoin', 'le témoin', 'temoin', 'un temoin', 'le temoin'],
        [
          ['victime', 'La victime est la personne visée.'],
          ['auteur', 'L’auteur commet les faits.'],
        ],
        'C’est un témoin : il a un rôle à jouer.',
      ),
      [
        'Imagine la scène : une personne regarde sans agir ni subir.',
        'Cherche le mot employé au tribunal pour celui qui a vu les faits.',
      ],
    ),
    avec(
      libre(
        ALERTER,
        'quel verbe signifie prévenir d’un danger quelqu’un qui peut aider ? (à l’infinitif, il commence par « al »)',
        ['alerter'],
        [
          ['allumer', 'Allumer ne prévient personne.'],
          ['aller', 'Aller ne signifie pas prévenir d’un danger.'],
        ],
        'Alerter : reconnaître le danger, prévenir, se mettre en sécurité.',
      ),
      ['Pense au geste face à un danger : prévenir vite.', 'Cherche le verbe de la même famille que « alerte ».'],
    ),
  ],
  docs: [
    {
      title: 'Ce qu’a fait Lina',
      lines: [
        'Lina découvre une page qui se moque d’un élève à cause de son handicap.',
        'Elle fait une image de ce qui s’affiche et note l’adresse de la page.',
        'Elle ne partage pas la page.',
        'Elle envoie un message de soutien à l’élève, puis en parle à la conseillère principale d’éducation.',
      ],
      qs: [
        avec(
          libre(
            ATTEINTE,
            'Lina refuse de partager la page. Quel nom, commençant par « red », porte le geste qu’elle évite ?',
            ['rediffusion', 'la rediffusion', 'une rediffusion', 're-diffusion'],
            [
              ['signalement', 'Signaler aide : ce n’est pas ce qu’elle évite.'],
              ['suppression', 'Elle ne supprime rien : elle refuse de faire circuler.'],
            ],
            'Ne pas faire circuler limite le nombre de personnes qui voient l’attaque.',
          ),
          ['Relis la troisième ligne.', 'Cherche le nom formé sur « diffuser » avec le préfixe du recommencement.'],
        ),
        avec(
          libre(
            PREUVES,
            'L’image de l’écran et l’adresse notée gardent la trace des faits. Comment appelle-t-on de tels éléments ?',
            ['preuves', 'des preuves', 'les preuves', 'preuve', 'une preuve', 'des preuves du harcèlement'],
            [
              ['rumeurs', 'Une rumeur ne montre pas ce qui a été publié.'],
              ['opinions', 'Une image de l’écran montre des faits, pas un avis.'],
            ],
            'La trace reste disponible même si la page disparaît.',
          ),
          ['Pense à ce qu’on montre pour que l’on te croie.', 'Cherche le nom de ce qui établit les faits.'],
        ),
        avec(
          libre(
            NUMERO,
            'Quel numéro à quatre chiffres Lina peut-elle aussi appeler contre cette violence en ligne ?',
            ['3018', 'le 3018', '30 18'],
            [
              ['17', 'Le numéro cherché a quatre chiffres.'],
              ['2018', 'Le premier chiffre est différent.'],
            ],
            'Le 3018 aide les jeunes victimes de cyberviolence et leurs parents.',
          ),
          ['Repère le type de violence : sur Internet.', 'Écris le numéro national à quatre chiffres prévu pour cela.'],
        ),
      ],
    },
    {
      title: 'Le silence du groupe',
      lines: [
        'Dans un jeu en ligne, un joueur est insulté à cause de son origine.',
        'Les autres joueurs lisent et ne disent rien.',
        'Yanis hésite : « Ce n’est pas moi qui écris ces messages. »',
        'Son grand frère lui explique que ceux qui voient peuvent aider le joueur.',
      ],
      qs: [
        avec(
          libre(
            TEMOIN,
            'Yanis voit les insultes sans les écrire ni les subir. Quel est son rôle ?',
            ['témoin', 'un témoin', 'le témoin', 'temoin', 'un temoin', 'le temoin', 'témoin de la scène'],
            [
              ['auteur', 'Il n’écrit aucune insulte.'],
              ['victime', 'Les insultes visent un autre joueur.'],
            ],
            'Le témoin n’est ni auteur ni victime, mais il peut agir.',
          ),
          ['Relis la troisième ligne : Yanis n’écrit rien.', 'Nomme la personne qui voit les faits.'],
        ),
        avec(
          libre(
            TEMOIN,
            'Quel verbe nomme le geste important de Yanis pour prévenir un responsable du jeu ?',
            ['signaler', 'dénoncer', 'denoncer', 'alerter', 'il signale'],
            [
              ['répondre', 'Répondre aux insultes ne prévient personne.'],
              ['partager', 'Partager ferait circuler les insultes.'],
            ],
            'Le programme souligne l’importance de signaler.',
          ),
          ['Pense au bouton prévu pour informer d’un problème.', 'Écris le verbe qui correspond à ce geste.'],
        ),
        avec(
          libre(
            AGIR_TEMOINS,
            'Si les témoins réagissent, la tension peut retomber. Quel verbe commençant par « dés » le dit ?',
            ['désamorcer', 'desamorcer', 'désamorce'],
            [
              ['désigner', 'Désigner, c’est montrer quelqu’un.'],
              ['désobéir', 'Il ne s’agit pas de désobéir à une règle.'],
            ],
            'Des témoins qui soutiennent la victime enlèvent son public à l’auteur.',
          ),
          ['Pense à une bombe qu’on rend sans danger.', 'Cherche le verbe qui s’emploie aussi pour une dispute.'],
        ),
      ],
    },
  ],
};

// ——— Notion 4 : signaler ———

const signaler: Notion = {
  id: 'em5-haine-signaler',
  version: 2,
  guide: true,
  title: 'Signaler un contenu haineux : à qui, comment, avec quelles suites',
  sources: ['ue-dsa-2022-2065'],
  hint: 'Repense au mémo : l’outil de la plateforme, ce qu’il faut indiquer, les suites et les services d’aide.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'Chaque **plateforme** doit offrir un outil pour **signaler** un **contenu illicite** : par exemple, un bouton sous une publication.',
    'Donne la raison et l’adresse exacte (**URL**), de **bonne foi** ; tu reçois ensuite une réponse et les **recours** possibles.',
    '**Pharos** reçoit des signalements, les **signaleurs de confiance** sont prioritaires et l’**Arcom** veille au **DSA**.',
  ],
  sens: [
    {
      type: 'metier',
      text: 'Des organisations expertes, les « signaleurs de confiance », voient leurs signalements traités en priorité.',
      source: 'vie-publique-dsa',
      citation:
        'Ce statut est attribué dans chaque pays à des entités ou organisations en raison de leur expertise et de leurs compétences […]. Leurs notifications sont traitées en priorité.',
    },
  ],
  faits: [
    avec(
      fait(
        OUTIL,
        [
          'Que doivent proposer les plateformes en ligne aux internautes face aux contenus illicites ?',
          'un outil pour les signaler facilement',
        ],
        [
          ['un abonnement payant pour se plaindre', 'L’outil doit permettre de signaler facilement.'],
          ['rien : elles ne sont pas concernées', 'Le règlement européen leur impose des obligations.'],
          ['un moyen de les partager plus vite', 'Il s’agit de signaler, pas de diffuser.'],
        ],
        [
          'Les plateformes doivent proposer un outil pour ',
          ' facilement les contenus illicites.',
          ['signaler', 'notifier'],
        ],
        'Le bouton ou formulaire de signalement est une obligation des plateformes.',
      ),
      [
        'Pense au bouton ou au formulaire sous une publication.',
        'Écarte ce qui coûte de l’argent ou diffuse le contenu. Garde ce qui permet d’alerter.',
      ],
      [
        'Pense à ce que tu fais avec le bouton d’alerte d’un réseau.',
        'Cherche le verbe qui veut dire « faire savoir qu’un contenu pose problème ».',
      ],
    ),
    avec(
      fait(
        RETRAIT,
        [
          'Après un signalement, que doit faire la plateforme d’un contenu illégal ?',
          'le retirer ou en bloquer rapidement l’accès',
        ],
        [
          ['le mettre en avant', 'Un contenu illégal doit être retiré ou bloqué.'],
          ['attendre indéfiniment', 'Le retrait doit être rapide.'],
          ['l’envoyer à tous les abonnés', 'Cela élargirait l’atteinte.'],
        ],
        [
          'La plateforme doit rapidement retirer ou ',
          ' l’accès au contenu illégal.',
          ['bloquer', 'couper', 'fermer', 'supprimer', 'interdire'],
        ],
        'La plateforme doit agir vite sur un contenu illégal.',
      ),
      [
        'Rappelle-toi que le contenu est illégal : il ne doit pas rester.',
        'Cherche l’action rapide qui empêche les gens de le voir.',
      ],
      ['Cherche un verbe qui empêche d’accéder au contenu.', 'Pense à une porte qu’on ferme à clé.'],
    ),
    expert(
      avec(
        fait(
          FACILES,
          [
            'Par quelle voie les notifications prévues par le règlement européen sont-elles envoyées à l’hébergeur ?',
            'par voie électronique',
          ],
          [
            ['par courrier postal uniquement', 'Le texte prévoit la voie électronique.'],
            ['de vive voix au siège de l’entreprise', 'Aucun déplacement n’est demandé.'],
            ['par une annonce dans un journal', 'Un journal ne sert pas à notifier un contenu.'],
          ],
          [
            'Les notifications se font exclusivement par voie ',
            '.',
            ['électronique', 'electronique', 'numérique', 'numerique'],
          ],
          'On signale directement en ligne, avec un mécanisme facile à utiliser.',
        ),
        [
          'Pense à l’endroit où se trouve le contenu : sur Internet.',
          'Écarte le courrier et la visite. Choisis le moyen qui passe par un écran.',
        ],
        ['Pense à un envoi fait depuis un ordinateur ou un téléphone.', 'Cherche l’adjectif formé sur « électron ».'],
      ),
    ),
    avec(
      fait(
        ADRESSE,
        ['Que faut-il indiquer pour que l’on retrouve le contenu signalé ?', 'son adresse exacte (URL)'],
        [
          ['seulement le nom du réseau social', 'Cela ne permet pas de retrouver le contenu précis.'],
          ['la couleur de la page', 'La couleur n’identifie rien.'],
          ['son propre mot de passe', 'Un mot de passe ne doit jamais être communiqué.'],
        ],
        ['Le signalement indique l’emplacement exact, par exemple l’', ' de la page.', ['URL', 'url', 'adresse']],
        'L’URL est l’adresse précise d’un contenu en ligne.',
      ),
      [
        'Imagine qu’on doive retrouver une publication parmi des millions.',
        'Cherche ce qui mène exactement à elle, comme une adresse mène à une maison.',
      ],
      [
        'Pense à la ligne en haut du navigateur.',
        'Cherche le sigle de trois lettres de cette adresse, ou le mot courant.',
      ],
    ),
    avec(
      fait(
        EXPLICATION,
        ['Qu’est-ce qu’un signalement doit expliquer ?', 'pourquoi le contenu paraît illicite'],
        [
          ['pourquoi on aime l’application', 'Ce n’est pas l’objet d’un signalement.'],
          ['la note obtenue au dernier devoir', 'Aucun rapport avec le contenu.'],
          ['la liste de tous ses amis', 'Ces données n’ont pas à être données.'],
        ],
        [
          'Il faut expliquer pour quelles raisons le contenu paraît ',
          ' (contraire à la loi).',
          ['illicite', 'illégal', 'illegal', 'interdit'],
        ],
        'Des raisons claires aident la plateforme à décider.',
      ),
      [
        'Pense à la question de la plateforme : pourquoi ce contenu pose-t-il problème ?',
        'Écarte les informations personnelles inutiles. Garde les raisons liées à la loi.',
      ],
      ['Pense à un contenu contraire à la loi.', 'Cherche l’adjectif qui le qualifie.'],
    ),
    expert(
      avec(
        fait(
          BONNE_FOI,
          [
            'Que confirme la personne qui envoie une notification ?',
            'qu’elle pense, de bonne foi, que ses informations sont exactes et complètes',
          ],
          [
            ['qu’elle a déjà été jugée', 'Aucun jugement préalable n’est demandé.'],
            ['qu’elle est l’auteur du contenu', 'Elle le signale, elle ne l’a pas forcément créé.'],
            ['qu’elle accepte de rediffuser le contenu', 'Signaler n’est pas diffuser.'],
          ],
          ['La personne déclare penser, de bonne ', ', que ses informations sont exactes.', ['foi']],
          'Signaler engage à être honnête : on ne signale pas pour nuire.',
        ),
        [
          'Pense à l’honnêteté demandée à celui qui signale.',
          'Écarte le jugement et la rediffusion. Il affirme seulement croire dire vrai.',
        ],
        ['Pense à l’expression qui veut dire « honnêtement ».', 'Cherche le mot de trois lettres qui suit « bonne ».'],
      ),
    ),
    avec(
      fait(
        DECISION,
        [
          'Après examen d’une notification, qu’envoie l’hébergeur à la personne qui l’a faite, s’il a ses coordonnées ?',
          'sa décision et les possibilités de recours',
        ],
        [
          ['la facture du traitement', 'Aucun paiement n’est prévu dans ce texte.'],
          ['le mot de passe de l’auteur', 'Un mot de passe ne se communique pas.'],
          ['l’obligation de retirer sa plainte', 'La décision ouvre au contraire des recours.'],
        ],
        ['L’hébergeur communique sa décision et les possibilités de ', '.', ['recours', 'contestation']],
        'On sait ce qui a été décidé et on peut le contester.',
      ),
      [
        'Pense à la suite : que veut savoir la personne qui a signalé ?',
        'Cherche la réponse de l’hébergeur, et le moyen de ne pas être d’accord.',
      ],
      [
        'Pense à ce qu’on peut faire contre une décision refusée.',
        'Cherche le mot qui désigne le moyen de la contester.',
      ],
    ),
    expert(
      avec(
        fait(
          PRIORITE,
          ['Comment sont traitées les notifications des signaleurs de confiance ?', 'en priorité'],
          [
            ['après toutes les autres', 'Elles passent au contraire en premier.'],
            ['jamais', 'Elles sont bien traitées.'],
            ['seulement une fois par an', 'Elles n’attendent pas : elles passent avant les autres.'],
          ],
          ['Les notifications des signaleurs de confiance sont traitées en ', '.', ['priorité', 'priorite', 'premier']],
          'Leur expertise explique ce traitement prioritaire.',
        ),
        [
          'Rappelle-toi que ces organisations sont choisies pour leur expertise.',
          'Demande-toi si leur alerte attend son tour ou passe devant.',
        ],
        [
          'Pense à une file d’attente : certains passent devant.',
          'Cherche le mot qui désigne ce droit de passer avant les autres.',
        ],
      ),
    ),
    avec(
      fait(
        PHAROS,
        ['Quel est le nom de la plateforme publique d’orientation des signalements ?', 'Pharos'],
        [
          ['Marianne', 'Marianne est un symbole de la République.'],
          ['Parcoursup', 'Ce n’est pas une plateforme de signalement.'],
          ['Pronote', 'Ce nom ne désigne pas une plateforme de signalement.'],
        ],
        ['La plateforme publique de signalement s’appelle ', '.', ['Pharos', 'pharos', 'PHAROS']],
        'Pharos reçoit des signalements, dont une partie concerne la haine en ligne.',
      ),
      [
        'Cherche un nom lié au signalement, pas à l’école.',
        'Écarte le symbole de la République et les services scolaires.',
      ],
      ['Pense au nom qui ressemble à celui d’une tour éclairant la mer.', 'Retrouve ses six lettres.'],
    ),
    expert(
      avec(
        fait(
          ARCOM,
          [
            'En France, quelle autorité est le coordinateur national chargé du règlement européen sur les services numériques ?',
            'l’Arcom',
          ],
          [
            ['le conseil municipal', 'Il gère les affaires d’une commune.'],
            ['le conseil d’administration d’un collège', 'Il ne contrôle pas les plateformes.'],
            ['une plateforme privée', 'Un coordinateur est une autorité, pas une entreprise contrôlée.'],
          ],
          ['En France, le coordinateur pour les services numériques est l’', '.', ['Arcom', 'ARCOM', 'arcom']],
          'L’Arcom contrôle le respect du règlement en France.',
        ),
        [
          'Cherche une autorité nationale liée au numérique.',
          'Écarte les conseils locaux et les entreprises : elle contrôle les plateformes.',
        ],
        [
          'Cherche l’autorité française qui contrôle les plateformes.',
          'Retrouve son nom court de cinq lettres, qui commence par « Ar ».',
        ],
      ),
    ),
  ],
  paires3: [
    ['Pharos', 'Plateforme publique de signalement'],
    ['URL', 'Adresse exacte d’un contenu'],
    ['Signaleur de confiance', 'Notifications traitées en priorité'],
  ],
  paires5: [
    ['Arcom', 'Coordinateur national du règlement européen'],
    ['Pharos', 'Orientation des signalements'],
    ['3018', 'Aide aux jeunes victimes de cyberviolence'],
    ['Recours', 'Moyen de contester une décision'],
    ['Accusé de réception', 'Preuve que la notification est arrivée'],
  ],
  libres: [
    avec(
      libre(
        PHAROS,
        'quel est le nom de la plateforme publique qui recueille et oriente les signalements ? (6 lettres)',
        ['Pharos', 'la plateforme Pharos'],
        [
          ['Arcom', 'L’Arcom est une autorité de contrôle.'],
          ['Phare', 'pHARe est un programme contre le harcèlement à l’école.'],
        ],
        'Pharos recueille les signalements et les oriente ; l’Arcom, elle, contrôle les plateformes.',
      ),
      [
        'Cherche la plateforme publique dont le nom évoque une lumière en mer.',
        'Distingue-la de l’autorité qui contrôle les entreprises. Compte six lettres.',
      ],
    ),
    avec(
      libre(
        ADRESSE,
        'quel sigle de trois lettres désigne l’adresse exacte d’un contenu en ligne ?',
        ['URL', 'une URL', 'l’URL'],
        [
          ['DSA', 'Le DSA est le règlement européen sur les services numériques.'],
          ['ONG', 'Une ONG est une organisation non gouvernementale.'],
        ],
        'L’URL permet de retrouver sans erreur le contenu visé.',
      ),
      [
        'Pense à la ligne affichée en haut du navigateur.',
        'Écarte le sigle du règlement européen et celui des associations mondiales.',
      ],
    ),
    avec(
      libre(
        ACCUSE,
        'quel message l’hébergeur envoie-t-il pour confirmer qu’il a bien reçu une notification ? Un accusé de …',
        ['réception', 'reception', 'accusé de réception', 'accusé de reception'],
        [
          ['rediffusion', 'Rediffuser, c’est relayer un contenu.'],
          ['recours', 'Un recours sert à contester une décision.'],
        ],
        'L’accusé de réception prouve que la notification est arrivée ; la décision vient ensuite.',
      ),
      [
        'Pense au message qui dit : « nous avons bien eu votre envoi ».',
        'Complète l’expression avec le nom tiré du verbe « recevoir ».',
      ],
    ),
  ],
  docs: [
    {
      title: 'Le formulaire d’Adam',
      lines: [
        'Adam, avec l’aide de sa mère, signale une publication qui appelle à la violence contre des personnes handicapées.',
        'Il copie dans le formulaire la ligne affichée en haut de la page.',
        'Il explique pourquoi la publication lui paraît contraire à la loi.',
        'Il indique les coordonnées demandées et reçoit un message : son envoi est bien arrivé.',
      ],
      qs: [
        avec(
          libre(
            ADRESSE,
            'Quel sigle de trois lettres désigne la ligne qu’Adam copie ?',
            ['URL', 'une URL', 'l’URL', 'url'],
            [
              ['DSA', 'Le DSA est le règlement européen.'],
              ['SMS', 'Un SMS est un message de téléphone.'],
            ],
            'L’adresse exacte permet de retrouver sans erreur le contenu visé.',
          ),
          ['Relis la deuxième ligne.', 'Écris le sigle de l’adresse exacte d’une page.'],
        ),
        avec(
          libre(
            ACCUSE,
            'Comment s’appelle le message qui confirme à Adam que son envoi est arrivé ? Un accusé de …',
            ['réception', 'reception', 'accusé de réception', 'accusé de reception', 'un accusé de réception'],
            [
              ['recours', 'Un recours sert à contester une décision.'],
              ['jugement', 'Une plateforme n’est pas un tribunal.'],
            ],
            'L’accusé de réception vient d’abord ; la décision suit.',
          ),
          ['Relis la dernière ligne.', 'Complète avec le nom tiré du verbe « recevoir ».'],
        ),
        avec(
          libre(
            EXPLICATION,
            'Adam juge la publication contraire à la loi. Quel adjectif, commençant par « ill », le dit ?',
            ['illicite', 'illégal', 'illegal'],
            [
              ['illisible', 'Illisible veut dire qu’on ne peut pas lire.'],
              ['illimité', 'Illimité veut dire sans limite.'],
            ],
            'Le signalement explique pourquoi le contenu paraît illicite.',
          ),
          [
            'Relis la troisième ligne.',
            'Écris l’adjectif qui commence par « ill » et veut dire « contraire à la loi ».',
          ],
        ),
      ],
    },
    {
      title: 'Une réponse décevante',
      lines: [
        'Une association reconnue pour son expertise signale une publication haineuse à une plateforme.',
        'La plateforme répond qu’elle la laisse en ligne et indique comment contester.',
        'L’association n’est pas d’accord et pense que la publication est illégale.',
      ],
      qs: [
        avec(
          libre(
            DECISION,
            'Quel nom désigne le moyen de contester la décision de la plateforme ?',
            ['recours', 'un recours', 'le recours', 'des recours', 'les recours'],
            [
              ['retrait', 'Le retrait supprime le contenu. Ici, on conteste une décision.'],
              ['accusé de réception', 'Il confirme seulement l’arrivée du message.'],
            ],
            'La plateforme doit informer des possibilités de recours.',
          ),
          ['Relis la deuxième ligne.', 'Cherche le mot qui nomme la façon de contester.'],
        ),
        avec(
          libre(
            PRIORITE,
            'Si l’association a le statut de « signaleur de confiance », comment sa notification est-elle traitée ? En …',
            ['priorité', 'priorite', 'en priorité', 'premier', 'en premier'],
            [
              ['retard', 'Ces notifications passent au contraire avant les autres.'],
              ['secret', 'Le texte parle de l’ordre de traitement.'],
            ],
            'Les notifications des signaleurs de confiance sont traitées en priorité.',
          ),
          [
            'Pense à l’ordre dans lequel la plateforme examine les alertes.',
            'Complète avec le nom qui veut dire « avant les autres ».',
          ],
        ),
        avec(
          libre(
            ARCOM,
            'Quelle autorité française est le coordinateur national pour le règlement européen sur ces services ?',
            ['Arcom', 'l’Arcom', 'ARCOM', 'arcom'],
            [
              ['Pharos', 'Pharos oriente des signalements : ce n’est pas ce coordinateur.'],
              ['Observatoire', 'L’Observatoire suit les contenus haineux : il n’est pas le coordinateur.'],
            ],
            'En France, le coordinateur national est l’Arcom.',
          ),
          [
            'Distingue la plateforme de signalement et l’autorité de contrôle.',
            'Écris le nom court de l’autorité du numérique.',
          ],
        ),
      ],
    },
  ],
};

export const DISCOURS_HAINE_SKILLS: readonly Skill[] = [discoursHaine, loi, reagir, signaler].map(notion);
