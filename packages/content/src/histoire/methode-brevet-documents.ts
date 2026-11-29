/**
 * Notions 3 et 4 du chapitre « Repères et méthode (brevet) » : lire un document historique et le vocabulaire
 * historique. Les trois documents officiels du niveau 5 sont recopiés mot pour mot de leurs preuves.
 */
import type { NotionBrevet } from './methode-brevet-guide.ts';
import { ecritures, fait, libre, nom } from './methode-brevet-kit.ts';
import { PREUVES as P } from './methode-brevet-sources.ts';

const CREDIT = 'Texte écrit pour l’exercice, d’après les mots de la leçon.';

const extrait = (preuve: { quote: string }, repere: string) => `« ${preuve.quote} » (${repere})`;

/** Extrait dont la phrase continue dans le texte officiel : la coupure est marquée. */
const extraitCoupe = (preuve: { quote: string }, repere: string) => `« ${preuve.quote} […] » (${repere})`;

// ——— Notion 3 : lire un document historique ———

const document: NotionBrevet = {
  id: 'h3-lire-document',
  title: 'Lire un document historique',
  memo: [
    'Commence par **identifier** le document : sa **nature**, son **auteur**, sa date et son **point de vue**.',
    'Ensuite, cherche le sens général, puis **extrais** les passages utiles à la question.',
    'Enfin, **confronte** le document à tes connaissances et exerce ton esprit critique.',
  ],
  sens: {
    type: 'usage',
    text: 'Lire des documents du passé t’initie pour de vrai à la pratique de l’histoire.',
    source: P.pratique.source,
    citation: P.pratique.quote,
  },
  faits: [
    fait(
      P.identifier,
      ['Devant un document, que donnes-tu pour l’identifier ?', 'sa nature, son auteur, sa date et son point de vue'],
      [
        ['son sujet seulement', 'Le sujet ne dit ni qui parle ni quand.'],
        ['ton avis personnel', 'Identifier, c’est présenter le document, pas le juger.'],
        ['un résumé de ta leçon', 'Ta leçon n’est pas le document à présenter.'],
      ],
      ['La personne ou le groupe qui a écrit un document est son ', '.', ['auteur', 'autrice', 'auteure']],
      [
        'Pense à la carte d’identité du document.',
        ['Demande-toi : quoi, qui, quand et quelle position.', 'Cherche la réponse qui couvre ces quatre points.'],
      ],
    ),
    fait(
      P.sensGeneral,
      ['Que fais-tu pour comprendre le sens général d’un document ?', 'je dis en une phrase de quoi il parle'],
      [
        ['je recopie tout le texte', 'Recopier ne montre pas que tu as compris.'],
        ['je recopie la première phrase', 'Une seule phrase ne résume pas tout le document.'],
        ['je donne mon avis sur le sujet', 'Ton avis ne dit pas de quoi parle le document.'],
      ],
      ['Dire en une phrase de quoi parle un document, c’est donner son sens ', '.', ecritures('général', 'global')],
      ['Pense à l’idée principale.', ['Lis le document en entier.', 'Écris l’idée principale avec tes mots.']],
    ),
    fait(
      P.extraire,
      [
        'Une question demande de relever une information. Que fais-tu ?',
        'je repère le passage qui répond et je le cite',
      ],
      [
        ['j’écris tout ce que je sais sur le sujet', 'Il faut d’abord partir du document.'],
        ['je recopie tout le document', 'Il faut choisir le passage qui répond à la question.'],
        ['je donne mon opinion', 'Une opinion n’est pas une information relevée.'],
      ],
      [
        'Tirer d’un document les informations utiles à une question, c’est les ',
        '.',
        ecritures('extraire', 'relever', 'prélever', 'repérer', 'sélectionner'),
      ],
      [
        'La réponse est cachée dans le texte.',
        ['Lis bien la question.', 'Cherche dans le document le passage qui y répond.'],
      ],
    ),
    fait(
      P.confronter,
      ['Que signifie confronter un document à ses connaissances ?', 'le comparer à ce que je sais déjà du sujet'],
      [
        ['le contredire à tout prix', 'Confronter n’oblige pas à être en désaccord.'],
        ['le croire sans le discuter', 'Confronter, c’est justement le mettre à l’épreuve.'],
        ['le résumer sans rien ajouter', 'Un résumé ne compare pas avec tes connaissances.'],
      ],
      ['Comparer un document à ce que tu sais du sujet, c’est le ', ' à tes connaissances.', ['confronter']],
      [
        'Pense à deux choses mises face à face.',
        ['Mets d’un côté le document, de l’autre ta leçon.', 'Cherche ce qui les rapproche ou les oppose.'],
      ],
    ),
    fait(
      P.expliquer,
      ['À quoi servent tes connaissances devant un document ?', 'à l’expliquer et à exercer mon esprit critique'],
      [
        ['à remplacer la lecture du document', 'Il faut lire le document, puis l’éclairer.'],
        ['à raconter tout ce que je sais', 'Seules les connaissances liées au document sont utiles.'],
        ['à donner seulement mon avis', 'Un avis sans connaissances n’explique pas le document.'],
      ],
      ['Avec ses connaissances, on explique le document et on exerce son esprit ', '.', ['critique']],
      [
        'Pense à ce que la leçon t’aide à comprendre.',
        ['Demande-toi ce que le document laisse sous-entendu.', 'Utilise ta leçon pour l’éclairer.'],
      ],
    ),
    fait(
      P.verifier,
      [
        'Que vérifies-tu avant de croire une information trouvée en ligne ?',
        'son origine et si elle répond à ma question',
      ],
      [
        ['si elle correspond à mon opinion', 'Une opinion ne prouve pas qu’une information est vraie.'],
        ['si beaucoup de personnes la partagent', 'Une information très partagée peut être fausse.'],
        ['sa place dans la liste des résultats', 'Le premier résultat n’est pas forcément fiable.'],
      ],
      ['Avant de croire une information, on vérifie sa ', ' : d’où vient-elle ?', ['source', 'provenance', 'origine']],
      [
        'Demande-toi qui publie.',
        ['Cherche qui a publié l’information.', 'Vérifie qu’elle répond bien à ta question.'],
      ],
    ),
    fait(
      P.article1,
      [
        'Article 1er : « Les hommes naissent et demeurent libres et égaux en droits. » Quel est le sens général ?',
        'les hommes ont la liberté et l’égalité des droits',
      ],
      [
        ['les hommes ont tous la même richesse', 'L’article parle de droits, pas d’argent.'],
        ['seuls les nobles ont des droits', 'Le texte parle des hommes, sans réserver les droits aux nobles.'],
        ['les hommes sont libres mais pas égaux', 'Le texte dit « libres et égaux en droits ».'],
      ],
      ['Article 1er : les hommes naissent et demeurent libres et ', ' en droits.', ['égaux', 'egaux']],
      [
        'Regarde les deux qualités données aux hommes.',
        ['Lis la phrase en entier.', 'Repère les deux qualités qu’elle donne aux hommes.'],
      ],
    ),
    fait(
      P.femmes,
      [
        '« La loi garantit à la femme, dans tous les domaines, des droits égaux à ceux de l’homme. » Quel est le sens général ?',
        'les femmes et les hommes ont des droits égaux',
      ],
      [
        ['les femmes ont plus de droits que les hommes', 'Le texte parle de droits égaux.'],
        ['l’égalité vaut dans un seul domaine', 'Le texte dit « dans tous les domaines ».'],
        ['la loi interdit aux femmes de voter', 'Le texte garantit des droits, il n’en retire pas.'],
      ],
      ['La loi garantit à la ', ', dans tous les domaines, des droits égaux à ceux de l’homme.', ['femme']],
      [
        'Repère le mot « égaux ».',
        ['Repère qui est comparé dans la phrase.', 'Observe le mot qui compare leurs droits.'],
      ],
    ),
    fait(
      P.pasDunCoup,
      [
        '« L’Europe ne se fera pas d’un coup […] elle se fera par des réalisations concrètes. » Quel est le sens général ?',
        'l’Europe se construira peu à peu, par des actions précises',
      ],
      [
        ['l’Europe est déjà terminée', 'Le texte parle au futur : elle reste à faire.'],
        ['l’Europe se fera en un seul jour', 'Le texte dit exactement le contraire.'],
        ['l’Europe ne se fera jamais', 'Le texte annonce qu’elle se fera.'],
      ],
      ['L’Europe ne se fera pas d’un ', ', ni dans une construction d’ensemble.', ['coup']],
      [
        'Observe le temps des verbes et le début de la phrase.',
        ['Repère les verbes au futur.', 'Cherche comment l’Europe doit se faire.'],
      ],
    ),
    fait(
      P.article11,
      [
        '« La libre communication des pensées et des opinions est un des droits les plus précieux de l’homme ». De quoi parle cet extrait ?',
        'de la liberté d’exprimer ses idées',
      ],
      [
        ['du droit de propriété', 'La phrase ne parle pas de biens.'],
        ['de l’impôt', 'Aucun mot de la phrase n’évoque l’argent.'],
        ['du droit de vote', 'La phrase parle de pensées et d’opinions, pas d’élection.'],
      ],
      [
        'Selon la Déclaration de 1789, la libre communication des pensées et des ',
        ' est un droit précieux.',
        ['opinions'],
      ],
      [
        'Pense à ce que l’on communique.',
        ['Repère les mots « pensées » et « opinions ».', 'Demande-toi ce que la phrase rend libre.'],
      ],
    ),
  ],
  series3: [
    {
      titre: 'les gestes devant un document',
      paires: [
        ['identifier', 'donner nature, auteur et date'],
        ['extraire', 'relever les passages utiles'],
        ['confronter', 'comparer avec ses connaissances'],
      ],
    },
    {
      titre: 'des natures de documents',
      paires: [
        ['une loi', 'une règle votée'],
        ['une lettre', 'un message à un destinataire'],
        ['une carte', 'le dessin d’un territoire'],
      ],
    },
    {
      titre: 'trois textes officiels et leur idée',
      preuves: [P.article1, P.femmes, P.charbon],
      paires: [
        ['Déclaration de 1789', 'liberté et égalité en droits'],
        ['Préambule de 1946', 'droits égaux des femmes'],
        ['déclaration Schuman', 'charbon et acier en commun'],
      ],
    },
  ],
  series5: [
    {
      titre: 'toute la méthode',
      paires: [
        ['comprendre le sens général', 'dire de quoi il parle'],
        ['identifier', 'donner nature, auteur et date'],
        ['extraire', 'relever les passages utiles'],
        ['confronter', 'comparer avec ses connaissances'],
        ['vérifier la source', 'contrôler d’où vient l’information'],
      ],
    },
    {
      titre: 'cinq natures de documents',
      paires: [
        ['une loi', 'une règle votée'],
        ['une lettre', 'un message à un destinataire'],
        ['un discours', 'des paroles dites à un public'],
        ['une carte', 'le dessin d’un territoire'],
        ['une photographie', 'une image prise par un appareil'],
      ],
    },
    {
      titre: 'des textes et leur année',
      preuves: [P.revolution, P.separation, P.appel, P.lendemain, P.prononcee],
      paires: [
        ['Déclaration des droits de l’homme', '1789'],
        ['loi de séparation', '1905'],
        ['appel du général de Gaulle', '1940'],
        ['Préambule de la IVe République', '1946'],
        ['déclaration Schuman', '1950'],
      ],
    },
  ],
  ordres: [],
  libres: [
    libre(
      P.identifier,
      'Une règle votée que tous doivent respecter : écris la nature (le type) de ce document.',
      nom('f', 'loi'),
      [
        ['lettre', 'Une lettre s’adresse à un destinataire.'],
        ['discours', 'Un discours est dit à un public.'],
      ],
      [
        'Les députés et les sénateurs la votent.',
        ['Repère les mots « votée » et « respecter ».', 'Cherche le nom de cette règle.'],
      ],
    ),
    libre(
      P.identifier,
      'Une personne écrit à un ami pour donner des nouvelles : écris la nature (le type) de ce document.',
      nom('f', 'lettre'),
      [
        ['loi', 'Une loi s’impose à tous.'],
        ['discours', 'Un discours est dit à un public.'],
      ],
      [
        'Elle part souvent dans une enveloppe.',
        ['Regarde à qui le texte s’adresse.', 'Nomme ce type de message écrit.'],
      ],
    ),
    libre(
      P.identifier,
      'Un député parle longuement devant les autres députés : écris la nature (le type) de ce document.',
      [...nom('m', 'discours'), ...nom('f', 'intervention')],
      [
        ['lettre', 'Une lettre s’envoie à un destinataire.'],
        ['loi', 'Une loi est une règle votée.'],
      ],
      [
        'Ce sont des paroles préparées et dites à voix haute.',
        ['Repère qui parle et à qui.', 'Nomme ce type de prise de parole.'],
      ],
    ),
    libre(
      P.identifier,
      'Un dessin représente un territoire vu d’en haut : écris la nature (le type) de ce document.',
      nom('f', 'carte', 'carte géographique'),
      [
        ['frise', 'Une frise représente le temps.'],
        ['photographie', 'Une photographie n’est pas un dessin.'],
      ],
      [
        'On s’en sert pour situer des lieux.',
        ['Regarde ce que le dessin représente.', 'Nomme le document qui montre l’espace.'],
      ],
    ),
    libre(
      P.identifier,
      'Une image est prise avec un appareil pendant un événement : écris la nature (le type) de ce document.',
      nom('f', 'photographie', 'photo'),
      [
        ['carte', 'Une carte est le dessin d’un territoire.'],
        ['affiche', 'Une affiche est faite pour être collée et lue par tous.'],
      ],
      ['Un appareil a saisi la scène.', ['Repère l’outil qui a produit l’image.', 'Nomme cette sorte d’image.']],
    ),
    libre(
      P.identifier,
      'Écris le mot qui désigne la personne ou le groupe ayant produit un document.',
      [...nom('m', 'auteur'), ...nom('f', 'autrice', 'auteure')],
      [
        ['lecteur', 'Le lecteur reçoit le document, il ne le produit pas.'],
        ['destinataire', 'Le destinataire est celui à qui le document s’adresse.'],
      ],
      [
        'Cherche celui qui parle ou qui écrit.',
        ['Demande-toi qui a fabriqué le document.', 'Donne le nom de ce rôle.'],
      ],
    ),
    libre(
      P.expliquer,
      'Écris l’adjectif qui complète : exercer son esprit ___ devant un document.',
      ['critique'],
      [
        ['général', '« Général » qualifie le sens d’un document.'],
        ['libre', 'L’expression attendue désigne un esprit qui vérifie.'],
      ],
      [
        'C’est l’esprit qui ne croit pas tout sans examiner.',
        ['Pense à l’esprit qui examine et vérifie.', 'Trouve l’adjectif de cette expression.'],
      ],
    ),
    libre(
      P.confronter,
      'Un élève met un document face à sa leçon. Écris à l’infinitif le verbe de la méthode qui nomme ce geste.',
      ['confronter'],
      [
        ['extraire', 'Extraire, c’est relever une information dans le document.'],
        ['identifier', 'Identifier, c’est donner nature, auteur et date.'],
      ],
      ['Pense à mettre face à face.', ['Observe les deux choses mises face à face.', 'Écris le verbe de ce geste.']],
    ),
  ],
  docs: [
    {
      title: 'Déclaration des droits de l’homme et du citoyen, 1789',
      lines: [extrait(P.article1, 'article 1er'), extrait(P.article3, 'article 3'), extrait(P.article6, 'article 6')],
      credit: 'Extraits recopiés du texte publié par Légifrance.',
      qs: [
        libre(
          P.article3,
          'D’après l’article 3, où réside le principe de toute souveraineté ? Écris le mot.',
          ecritures('nation', 'la nation', 'dans la nation'),
          [
            ['roi', 'L’article ne place pas la souveraineté dans le roi.'],
            ['loi', 'La loi est le sujet de l’article 6.'],
          ],
          ['Relis la fin de l’article 3.', ['Repère l’article 3.', 'Lis le mot placé après « dans la ».']],
        ),
        libre(
          P.article1,
          'Recopie les deux adjectifs qui disent comment les hommes naissent et demeurent.',
          ecritures('libres et égaux', 'égaux et libres', 'libres, égaux', 'libres égaux'),
          [
            ['libres', 'Il faut les deux adjectifs.'],
            ['égaux', 'Il faut les deux adjectifs.'],
          ],
          ['Relis l’article 1er.', ['Repère l’article 1er.', 'Cherche les mots placés après « demeurent ».']],
        ),
        libre(
          P.article6,
          'D’après l’article 6, de quelle volonté la loi est-elle l’expression ? Écris l’adjectif.',
          ecritures('générale'),
          [
            ['nationale', 'Le texte emploie un autre adjectif : relis la ligne.'],
            ['royale', 'Le texte ne parle pas de la volonté du roi.'],
          ],
          ['Relis la ligne de l’article 6.', ['Repère l’article 6.', 'Lis l’adjectif placé après « volonté ».']],
        ),
        libre(
          P.revolution,
          'Quel grand événement politique débute en France l’année de ce texte ? Écris son nom.',
          ecritures(
            'Révolution française',
            'la Révolution française',
            'Révolution',
            'la Révolution',
            'Révolution de 1789',
            'la Révolution de 1789',
          ),
          [
            ['Troisième République', 'C’est un régime, pas l’événement qui débute cette année-là.'],
            ['Grande Guerre', 'C’est un conflit mondial, pas l’événement politique demandé.'],
          ],
          [
            'Utilise ta connaissance des repères.',
            ['Repère l’année dans le titre.', 'Utilise le repère de 4e lié à cette année.'],
          ],
        ),
        libre(
          P.contemporaine,
          'Quelle grande période de l’histoire commence l’année de ce texte ? Écris son nom.',
          ecritures(
            'époque contemporaine',
            'période contemporaine',
            'histoire contemporaine',
            'contemporaine',
            'l’époque contemporaine',
            'la période contemporaine',
            'l’histoire contemporaine',
            'la contemporaine',
          ),
          [
            ['Temps modernes', 'Les Temps modernes se terminent cette année-là.'],
            ['Moyen Âge', 'Le Moyen Âge est bien plus ancien.'],
          ],
          [
            'Pense aux grandes périodes de la frise.',
            ['Repère l’année dans le titre.', 'Cherche la période qui s’ouvre cette année-là.'],
          ],
        ),
      ],
    },
    {
      title: 'Préambule de la Constitution du 27 octobre 1946',
      lines: [extraitCoupe(P.lendemain, 'point 1'), extrait(P.femmes, 'point 3'), extrait(P.enseignement, 'point 13')],
      credit: 'Extraits recopiés du texte publié par Légifrance.',
      qs: [
        libre(
          P.victoire1945,
          'Quelle guerre vient de se terminer quand ce texte est écrit ? Écris son nom.',
          ecritures(
            'Seconde Guerre mondiale',
            'la Seconde Guerre mondiale',
            'Deuxième Guerre mondiale',
            'la Deuxième Guerre mondiale',
            '2e Guerre mondiale',
            'la 2e Guerre mondiale',
            '2de Guerre mondiale',
            'la 2de Guerre mondiale',
            '2nde Guerre mondiale',
            'la 2nde Guerre mondiale',
            'Seconde Guerre',
            'la Seconde Guerre',
            'guerre de 1939-1945',
            'la guerre de 1939-1945',
          ),
          [
            ['Première Guerre mondiale', 'Une autre guerre mondiale a eu lieu après elle, avant ce texte.'],
            ['guerre froide', 'La guerre froide commence après la guerre cherchée.'],
          ],
          [
            'Utilise la date du titre.',
            ['Repère la date du titre.', 'Cherche le conflit terminé juste avant cette date.'],
          ],
        ),
        libre(
          P.femmes,
          'D’après le point 3, à qui la loi garantit-elle des droits égaux à ceux de l’homme ?',
          ecritures('la femme', 'femme', 'femmes', 'les femmes', 'à la femme', 'aux femmes'),
          [
            ['au citoyen', 'Le point 3 désigne un autre bénéficiaire.'],
            ['à l’enfant', 'L’enfant n’est pas cité dans ce point.'],
          ],
          ['Relis le point 3.', ['Repère le point 3.', 'Lis les mots placés après « garantit ».']],
        ),
        libre(
          P.enseignement,
          'Recopie les deux adjectifs qui qualifient l’enseignement public à organiser.',
          ecritures('gratuit et laïque', 'laïque et gratuit', 'gratuit, laïque', 'laïque, gratuit'),
          [
            ['gratuit', 'Il faut les deux adjectifs.'],
            ['laïque', 'Il faut les deux adjectifs.'],
          ],
          ['Relis le point 13.', ['Repère le point 13.', 'Cherche les deux mots placés après « public ».']],
        ),
        libre(
          P.enseignement,
          'D’après le point 13, qui a le devoir d’organiser cet enseignement ? Écris le mot.',
          ecritures('État', 'Etat', 'l’État', 'l’Etat', 'à l’État', 'à l’Etat'),
          [
            ['la famille', 'Le point 13 désigne un autre responsable.'],
            ['la commune', 'La commune n’est pas citée.'],
          ],
          ['Lis la fin du point 13.', ['Repère le point 13.', 'Cherche qui porte le « devoir ».']],
        ),
      ],
    },
    {
      title: 'Déclaration du ministre français des affaires étrangères, 9 mai 1950',
      lines: [extraitCoupe(P.pasDunCoup, 'extrait'), extraitCoupe(P.charbon, 'extrait')],
      credit: 'Extraits recopiés du texte publié par l’Union européenne.',
      qs: [
        libre(
          P.prononcee,
          'Écris le nom de famille du ministre qui prononce cette déclaration.',
          ecritures('Schuman', 'Robert Schuman', 'M. Schuman', 'le ministre Schuman'),
          [
            ['de Gaulle', 'Le général de Gaulle n’est pas ce ministre.'],
            ['Monnet', 'La déclaration est prononcée par le ministre des affaires étrangères, pas par Monnet.'],
          ],
          [
            'Cette déclaration porte son nom.',
            ['Repère la date et la fonction dans le titre.', 'Cherche le ministre lié au plan de 1950.'],
          ],
        ),
        libre(
          P.charbon,
          'Recopie les deux productions que le gouvernement français propose de placer en commun.',
          ecritures(
            'charbon et acier',
            'acier et charbon',
            'charbon et d’acier',
            'le charbon et l’acier',
            'l’acier et le charbon',
            'du charbon et de l’acier',
            'de charbon et d’acier',
            'charbon, acier',
          ),
          [
            ['charbon', 'Il faut les deux productions.'],
            ['acier', 'Il faut les deux productions.'],
          ],
          ['Relis le second extrait.', ['Repère le second extrait.', 'Cherche les mots placés après « production ».']],
        ),
        libre(
          P.contexteFroid,
          'Quel conflit, qui commence après la Seconde Guerre mondiale, divise alors le continent ?',
          nom('f', 'guerre froide'),
          [
            ['guerre totale', 'Cette expression décrit une façon de faire la guerre, pas le conflit cherché.'],
            ['guerre de Cent Ans', 'Cette guerre date du Moyen Âge.'],
          ],
          [
            'Pense aux deux blocs après 1945.',
            ['Repère l’année dans le titre.', 'Utilise ce que tu sais des deux blocs.'],
          ],
        ),
        libre(
          P.ceca,
          'Écris le sigle de la communauté européenne créée en 1951 pour ces deux productions.',
          ['CECA', 'la CECA', 'C.E.C.A.', 'C.E.C.A'],
          [
            ['CEE', 'La CEE est une autre communauté, établie par le traité de Rome.'],
            ['ONU', 'L’ONU est une organisation mondiale.'],
          ],
          [
            'Prends la première lettre de chaque grand mot de son nom.',
            ['Pense à la communauté du charbon et de l’acier.', 'Écris les initiales de son nom.'],
          ],
        ),
      ],
    },
  ],
};

// ——— Notion 4 : le vocabulaire historique ———

const vocabulaire: NotionBrevet = {
  id: 'h3-vocabulaire-historique',
  title: 'Le vocabulaire historique du brevet',
  memo: [
    'Un mot d’histoire a un sens précis : un **génocide** vise à exterminer un groupe humain.',
    'La **déportation**, elle, transfère des personnes pour les enfermer dans un camp.',
    'Pour chaque mot, retiens une définition courte et un exemple daté.',
  ],
  sens: {
    type: 'usage',
    text: 'Tu apprends les mots de l’histoire pour les utiliser toi-même, dans la bonne situation.',
    source: P.lexique.source,
    citation: P.lexique.quote,
  },
  faits: [
    fait(
      P.genocide,
      ['Que désigne le mot « génocide » ?', 'l’extermination systématique d’un groupe humain'],
      [
        ['un arrêt provisoire des combats', 'C’est la définition de l’armistice.'],
        ['un déplacement forcé vers un camp', 'C’est la déportation.'],
        ['une neutralité envers les religions', 'C’est la laïcité.'],
      ],
      ['L’extermination systématique d’un groupe humain porte un nom précis : le ', '.', ecritures('génocide')],
      [
        'Pense aux Arméniens en 1915.',
        ['Pense au sort des Arméniens, des Juifs et des Tziganes.', 'Cherche le mot qui nomme cette extermination.'],
      ],
    ),
    fait(
      P.armistice,
      ['Que désigne le mot « armistice » ?', 'un arrêt provisoire des combats'],
      [
        ['un traité qui crée une communauté', 'Un armistice concerne les combats.'],
        ['une région où se cachent des résistants', 'C’est le maquis.'],
        ['le fait de servir l’occupant', 'C’est la collaboration.'],
      ],
      ['Le 22 juin 1940, la France signe à Rethondes l’', '.', ['armistice']],
      [
        'Les combats s’arrêtent, mais la paix n’est pas signée.',
        ['Pense à ce qui suspend les combats.', 'Distingue-le d’un traité de paix.'],
      ],
    ),
    fait(
      P.deportation,
      ['Que désigne le mot « déportation » ?', 'un transfert et un internement dans un camp'],
      [
        ['un vote réservé aux plus riches', 'C’est le suffrage censitaire.'],
        ['un travail payé par un salaire', 'C’est le salariat.'],
        ['un arrêt des combats', 'C’est l’armistice.'],
      ],
      [
        'Le transfert et l’internement dans un camp de concentration ou d’extermination est la ',
        '.',
        ecritures('déportation'),
      ],
      ['Le mot parle d’un départ forcé.', ['Pense aux convois vers les camps.', 'Nomme ce transfert forcé.']],
    ),
    fait(
      P.antisemitisme,
      ['Que désigne le mot « antisémitisme » ?', 'un racisme dirigé contre les Juifs'],
      [
        ['un mouvement pour les droits des femmes', 'C’est le féminisme.'],
        ['la fin de l’esclavage réclamée', 'C’est l’abolitionnisme.'],
        ['une neutralité religieuse', 'C’est la laïcité.'],
      ],
      ['Le racisme dirigé contre les Juifs s’appelle l’', '.', ecritures('antisémitisme')],
      ['Regarde quel groupe est visé.', ['Pense aux lois nazies contre les Juifs.', 'Nomme ce racisme.']],
    ),
    fait(
      P.collaboration,
      ['Que désigne la « collaboration » pendant l’Occupation ?', 'le fait de se mettre au service de l’occupant'],
      [
        ['le combat caché contre l’occupant', 'C’est l’action de la Résistance.'],
        ['l’arrêt des combats', 'C’est l’armistice.'],
        ['la fuite vers le sud en 1940', 'C’est l’exode.'],
      ],
      ['Pendant l’Occupation, le fait de se mettre au service de l’occupant est la ', '.', ['collaboration']],
      [
        'Pense au choix fait par le gouvernement de Vichy.',
        ['Pense au gouvernement de Vichy.', 'Nomme son choix de servir l’occupant.'],
      ],
    ),
    fait(
      P.maquis,
      ['Que désigne le « maquis » pendant l’Occupation ?', 'une région d’accès difficile où se cachent des résistants'],
      [
        ['une police allemande', 'Le maquis n’est pas une police.'],
        ['un camp de prisonniers', 'Le maquis est un refuge, pas une prison.'],
        ['un bureau du gouvernement de Vichy', 'Le maquis regroupe des opposants à l’occupant.'],
      ],
      ['Des résistants armés se cachent dans une région d’accès difficile appelée le ', '.', ['maquis']],
      ['C’est un lieu où l’on se cache.', ['Pense aux résistants armés.', 'Nomme leur refuge.']],
    ),
    fait(
      P.totalitaire,
      ['Qu’est-ce qu’un régime « totalitaire » ?', 'un régime à parti unique qui accapare tous les pouvoirs'],
      [
        ['un régime où plusieurs partis s’opposent librement', 'Le régime totalitaire interdit toute opposition.'],
        ['un régime dirigé par un État protecteur', 'C’est le protectorat.'],
        ['un régime où seuls les riches votent', 'C’est le suffrage censitaire.'],
      ],
      ['Un régime totalitaire fonctionne sur le mode du parti ', ', sans opposition.', ['unique']],
      [
        'Ce régime veut tout contrôler.',
        ['Pense aux régimes de Staline et de Hitler.', 'Regarde le nombre de partis autorisés.'],
      ],
    ),
    fait(
      P.colonie,
      [
        'Qu’est-ce qu’une « colonie » dans ce cours ?',
        'un territoire hors d’Europe conquis par une puissance européenne',
      ],
      [
        ['un État vu par rapport à ses territoires conquis', 'C’est la métropole.'],
        ['un État protégé qui garde un gouvernement', 'C’est le protectorat.'],
        ['une région où se cachent des résistants', 'C’est le maquis.'],
      ],
      ['Un territoire hors d’Europe conquis par une puissance européenne s’appelle une ', '.', ['colonie']],
      ['C’est un territoire dominé, loin de l’Europe.', ['Pense au territoire conquis.', 'Nomme ce territoire.']],
    ),
    fait(
      P.metropole,
      ['Qu’appelle-t-on la « métropole » dans l’histoire coloniale ?', 'l’État considéré par rapport à ses colonies'],
      [
        ['le territoire conquis outre-mer', 'C’est la colonie.'],
        ['un État placé sous protection', 'C’est le protectorat.'],
        ['la plus grande ville d’une colonie', 'Ici, le mot désigne un État.'],
      ],
      ['Un État considéré par rapport à ses colonies est la ', ' (mot en « m »).', ecritures('métropole')],
      [
        'C’est le pays qui possède les colonies.',
        ['Pense au pays qui domine les colonies.', 'Cherche le mot qui le désigne.'],
      ],
    ),
    fait(
      P.laicite,
      ['Que désigne la « laïcité » ?', 'la neutralité envers les religions et l’indépendance à leur égard'],
      [
        ['la religion officielle de l’État', 'La laïcité refuse une religion officielle.'],
        ['la fin de l’esclavage', 'C’est l’abolition.'],
        ['un droit de vote réservé', 'La laïcité concerne les religions.'],
      ],
      ['La neutralité religieuse et l’indépendance à l’égard de toutes les Églises est la ', '.', ecritures('laïcité')],
      [
        'Ce principe concerne les religions et l’État.',
        ['Pense à la séparation des Églises et de l’État.', 'Nomme le principe de neutralité.'],
      ],
    ),
    fait(
      P.censitaire,
      ['Quand dit-on qu’un suffrage est « censitaire » ?', 'quand seuls ceux qui paient le cens votent'],
      [
        ['quand tous les hommes votent', 'C’est le suffrage universel masculin.'],
        ['quand les électeurs élisent sans intermédiaire', 'C’est le suffrage direct.'],
        ['quand le vote est réservé aux nobles', 'Le cens est un seuil d’impôt, pas un titre de noblesse.'],
      ],
      ['Quand seuls ceux qui paient le cens sont électeurs, le suffrage est ', '.', ['censitaire']],
      [
        'Pense à la condition d’argent pour voter.',
        ['Repère qui a le droit de voter.', 'Trouve l’adjectif qui qualifie ce vote.'],
      ],
    ),
    fait(
      P.feminisme,
      ['Que désigne le « féminisme » ?', 'un mouvement pour reconnaître et étendre les droits des femmes'],
      [
        ['un mouvement pour la fin de l’esclavage', 'C’est l’abolitionnisme.'],
        ['un racisme contre les Juifs', 'C’est l’antisémitisme.'],
        ['un régime à parti unique', 'C’est un régime totalitaire.'],
      ],
      ['Le mouvement qui veut étendre les droits des femmes est le ', '.', ecritures('féminisme')],
      [
        'Ce mouvement réclame davantage d’égalité.',
        ['Pense aux droits des femmes.', 'Nomme le mouvement qui les défend.'],
      ],
    ),
    fait(
      P.salariat,
      ['Que désigne le « salariat » ?', 'un régime où le travail est payé par un salaire'],
      [
        ['un travail forcé sans paie', 'Le salariat suppose une paie.'],
        ['un impôt pour voter', 'C’est le cens.'],
        ['un territoire conquis', 'C’est une colonie.'],
      ],
      ['Le régime économique où le travail est payé par un salaire est le ', '.', ['salariat']],
      [
        'Pense au statut des ouvriers payés par un patron.',
        ['Pense à la paie reçue pour un travail.', 'Nomme ce régime économique.'],
      ],
    ),
    fait(
      P.abolitionnisme,
      ['Que défend l’« abolitionnisme » ?', 'la fin de l’esclavage'],
      [
        ['la conquête de colonies', 'L’abolitionnisme ne parle pas de conquête.'],
        ['le vote réservé aux riches', 'C’est le suffrage censitaire.'],
        ['la religion d’État', 'Le mot concerne l’esclavage.'],
      ],
      ['La doctrine (ensemble d’idées) favorable à la suppression de l’esclavage est l’', '.', ['abolitionnisme']],
      [
        'Ces idées veulent rendre libres les esclaves.',
        ['Pense au combat contre l’esclavage.', 'Nomme les idées de ce combat.'],
      ],
    ),
  ],
  series3: [
    {
      titre: 'les violences des guerres',
      paires: [
        ['génocide', 'extermination d’un groupe humain'],
        ['armistice', 'arrêt provisoire des combats'],
        ['déportation', 'transfert vers un camp'],
      ],
    },
    {
      titre: 'les colonies',
      paires: [
        ['colonie', 'territoire conquis hors d’Europe'],
        ['métropole', 'État qui a des colonies'],
        ['protectorat', 'tutelle en échange d’une protection'],
      ],
    },
    {
      titre: 'des idées et des combats',
      paires: [
        ['laïcité', 'neutralité envers les religions'],
        ['féminisme', 'droits des femmes'],
        ['abolitionnisme', 'fin de l’esclavage'],
      ],
    },
    {
      titre: 'le temps',
      paires: [
        ['siècle', 'cent ans'],
        ['millénaire', 'mille ans'],
        ['chronologie', 'faits dans leur ordre'],
      ],
    },
  ],
  series5: [
    {
      titre: 'la France de 1940 à 1944',
      paires: [
        ['armistice', 'arrêt provisoire des combats'],
        ['collaboration', 'service de l’occupant'],
        ['maquis', 'refuge de résistants'],
        ['déportation', 'transfert vers un camp'],
        ['antisémitisme', 'racisme contre les Juifs'],
      ],
    },
    {
      titre: 'les sociétés du XIXe siècle',
      paires: [
        ['suffrage censitaire', 'vote de ceux qui paient le cens'],
        ['colonie', 'territoire conquis hors d’Europe'],
        ['métropole', 'État qui a des colonies'],
        ['salariat', 'travail payé par un salaire'],
        ['abolitionnisme', 'fin de l’esclavage'],
      ],
    },
    {
      titre: 'des pouvoirs et des droits',
      paires: [
        ['totalitaire', 'parti unique et tous les pouvoirs'],
        ['protectorat', 'tutelle en échange d’une protection'],
        ['laïcité', 'neutralité envers les religions'],
        ['féminisme', 'droits des femmes'],
        ['génocide', 'extermination d’un groupe humain'],
      ],
    },
  ],
  ordres: [],
  libres: [
    libre(
      P.genocide,
      'Un régime veut exterminer systématiquement tout un groupe humain. Écris le nom de ce crime.',
      nom('m', 'génocide'),
      [
        ['déportation', 'La déportation est un transfert vers un camp.'],
        ['armistice', 'Un armistice arrête les combats.'],
      ],
      ['Pense aux Arméniens en 1915.', ['Repère l’idée d’extermination d’un groupe.', 'Écris le mot précis.']],
    ),
    libre(
      P.armistice,
      'Deux armées arrêtent provisoirement de se battre par un accord. Écris le mot en « a » qui le nomme.',
      nom('m', 'armistice'),
      [
        ['cessez-le-feu', 'L’idée est proche, mais le mot demandé commence par « a ».'],
        ['paix', 'La paix est définitive : ici, l’arrêt est provisoire.'],
        ['capitulation', 'Une capitulation est une reddition.'],
      ],
      [
        'Les combats s’arrêtent, mais la paix n’est pas signée.',
        ['Repère le mot « provisoirement ».', 'Écris le nom de cet accord.'],
      ],
    ),
    libre(
      P.deportation,
      'Des personnes sont transférées de force puis internées dans un camp. Écris le nom de cette violence.',
      nom('f', 'déportation'),
      [
        ['exode', 'L’exode est la fuite de populations.'],
        ['émigration', 'L’émigration est un départ pour vivre ailleurs.'],
      ],
      ['Pense aux convois vers les camps.', ['Repère le transfert forcé.', 'Écris le mot précis.']],
    ),
    libre(
      P.antisemitisme,
      'Des affiches expriment un racisme contre les Juifs. Écris le nom de ce racisme.',
      [...nom('m', 'antisémitisme'), ...ecritures('de l’antisémitisme')],
      [
        ['xénophobie', 'La xénophobie vise les étrangers en général.'],
        ['génocide', 'Le génocide est une extermination.'],
      ],
      ['Pense au racisme des lois nazies.', ['Repère le groupe visé.', 'Écris le mot qui nomme ce racisme.']],
    ),
    libre(
      P.collaboration,
      'En 1942, un fonctionnaire français se met au service de l’occupant. Écris le nom de cette attitude.',
      nom('f', 'collaboration'),
      [
        ['résistance', 'La Résistance combat l’occupant.'],
        ['occupation', 'L’Occupation est la période où la France est occupée.'],
      ],
      [
        'Pense au choix fait par le gouvernement de Vichy.',
        ['Repère qui est servi.', 'Écris le mot qui désigne ce choix.'],
      ],
    ),
    libre(
      P.maquis,
      'Des résistants armés se regroupent dans des montagnes difficiles d’accès. Écris le nom de ce refuge.',
      nom('m', 'maquis'),
      [
        ['camp', 'Un camp est un lieu plus général : cherche le mot de la Résistance.'],
        ['ghetto', 'Un ghetto est un quartier où des Juifs sont regroupés.'],
      ],
      ['Ce refuge est d’accès difficile.', ['Pense aux résistants cachés.', 'Écris le nom de leur refuge.']],
    ),
    libre(
      P.totalitaire,
      'Une dictature à parti unique interdit l’opposition et prend tous les pouvoirs. Écris l’adjectif plus précis de la leçon.',
      ecritures('totalitaire', 'régime totalitaire', 'un régime totalitaire'),
      [
        ['démocratique', 'Une démocratie permet à l’opposition d’exister.'],
        ['dictatorial', 'C’est bien une dictature, mais la leçon emploie un adjectif plus précis.'],
        ['censitaire', 'Ce mot parle du droit de vote.'],
      ],
      [
        'Le régime veut tout contrôler.',
        ['Observe : parti unique et tous les pouvoirs.', 'Écris l’adjectif du programme sur l’entre-deux-guerres.'],
      ],
    ),
    libre(
      P.protectorat,
      'Un État fort contrôle un autre État en échange de sa protection. Écris le nom de ce régime.',
      nom('m', 'protectorat'),
      [
        ['colonie', 'Le mot demandé désigne une tutelle, avec protection.'],
        ['métropole', 'La métropole est l’État qui domine.'],
      ],
      [
        'Un État reste en place, mais un autre le contrôle.',
        ['Repère l’idée de protection.', 'Écris le nom de cette tutelle.'],
      ],
    ),
    libre(
      P.metropole,
      'Vu depuis ses colonies, l’État qui les domine porte un nom en « m ». Écris-le.',
      nom('f', 'métropole'),
      [
        ['puissance coloniale', 'L’idée est juste, mais le mot demandé commence par « m ».'],
        ['colonie', 'La colonie est le territoire dominé.'],
        ['protectorat', 'Un protectorat est un régime de tutelle.'],
      ],
      [
        'Ce mot désigne un État vu depuis ses colonies.',
        ['Pense au pays qui domine.', 'Écris son nom dans l’histoire coloniale.'],
      ],
    ),
    libre(
      P.laicite,
      'L’État reste neutre et indépendant des Églises. Écris le nom de ce principe.',
      nom('f', 'laïcité'),
      [
        ['liberté', 'La liberté est plus large : cherche le principe de neutralité.'],
        ['féminisme', 'Ce mot concerne les droits des femmes.'],
      ],
      [
        'Ce principe concerne les religions et l’État.',
        ['Pense à la neutralité religieuse.', 'Écris le mot qui la nomme.'],
      ],
    ),
    libre(
      P.censitaire,
      'Seuls ceux qui paient le cens peuvent voter. Écris l’adjectif qui qualifie ce suffrage.',
      ecritures('censitaire', 'suffrage censitaire', 'un suffrage censitaire'),
      [
        ['universel', 'Le suffrage universel ne demande pas de payer.'],
        ['direct', 'Un suffrage direct désigne les élus sans intermédiaire.'],
      ],
      [
        'Ce vote dépend de l’argent payé en impôt.',
        ['Repère la condition pour voter.', 'Trouve l’adjectif qui qualifie ce vote.'],
      ],
    ),
    libre(
      P.millenaire,
      'Un historien parle d’une période de mille ans. Écris le mot qui la désigne.',
      nom('m', 'millénaire'),
      [
        ['siècle', 'Un siècle dure cent ans.'],
        ['décennie', 'Une décennie dure dix ans.'],
      ],
      ['Cette durée est dix fois plus longue qu’un siècle.', ['Compte les années.', 'Écris le nom de cette durée.']],
    ),
  ],
  docs: [
    {
      title: 'Un village sous l’Occupation',
      lines: [
        'En juin 1940, la France signe un accord qui arrête les combats.',
        'Un fonctionnaire choisit de servir l’occupant.',
        'Son voisin rejoint des résistants cachés dans une région d’accès difficile.',
      ],
      credit: CREDIT,
      qs: [
        libre(
          P.armistice,
          'Écris le mot en « a » qui nomme l’accord de la première ligne.',
          nom('m', 'armistice'),
          [
            ['cessez-le-feu', 'L’idée est proche, mais le mot demandé commence par « a ».'],
            ['traité de paix', 'Il n’y a pas de paix signée ici.'],
            ['collaboration', 'La collaboration est le choix de la deuxième ligne.'],
          ],
          ['Cet accord suspend les combats.', ['Relis la première ligne.', 'Nomme l’accord qui arrête les combats.']],
        ),
        libre(
          P.collaboration,
          'Écris le mot qui désigne le choix de la deuxième ligne.',
          nom('f', 'collaboration'),
          [
            ['résistance', 'La résistance s’oppose à l’occupant.'],
            ['armistice', 'L’armistice est un accord entre armées.'],
          ],
          ['Il travaille avec l’occupant.', ['Relis la deuxième ligne.', 'Nomme le fait de servir l’occupant.']],
        ),
        libre(
          P.maquis,
          'Écris le mot qui désigne le refuge de la troisième ligne.',
          nom('m', 'maquis'),
          [
            ['ghetto', 'Un ghetto est un quartier réservé.'],
            ['camp', 'Cherche le mot propre à la Résistance.'],
          ],
          ['Ce refuge est d’accès difficile.', ['Relis la troisième ligne.', 'Nomme le refuge des résistants.']],
        ),
      ],
    },
    {
      title: 'Les liens d’un empire',
      lines: [
        'Un pays d’Europe conquiert un territoire lointain.',
        'Pour ce territoire, ce pays d’Europe est l’État qui domine.',
        'Ailleurs, il contrôle un État en échange de sa protection.',
      ],
      credit: CREDIT,
      qs: [
        libre(
          P.colonie,
          'Écris le nom en « c » que la leçon donne à la terre conquise à la première ligne.',
          nom('f', 'colonie'),
          [
            ['métropole', 'La métropole est le pays qui domine.'],
            ['protectorat', 'Le protectorat apparaît à la dernière ligne.'],
          ],
          [
            'Cette terre lointaine est dominée par un pays d’Europe.',
            ['Relis la première ligne.', 'Cherche le mot de la leçon sur les empires.'],
          ],
        ),
        libre(
          P.metropole,
          'Écris le mot en « m » qui désigne ce pays d’Europe par rapport au territoire conquis.',
          nom('f', 'métropole'),
          [
            ['puissance coloniale', 'L’idée est juste, mais le mot demandé commence par « m ».'],
            ['colonie', 'La colonie est le territoire dominé.'],
            ['protectorat', 'Un protectorat est un régime de tutelle.'],
          ],
          ['C’est l’État par rapport à ses colonies.', ['Relis la deuxième ligne.', 'Nomme le pays dominant.']],
        ),
        libre(
          P.protectorat,
          'Écris le nom du régime décrit à la dernière ligne.',
          nom('m', 'protectorat'),
          [
            ['colonie', 'Cherche le mot lié à la protection.'],
            ['abolitionnisme', 'Ce mot concerne l’esclavage.'],
          ],
          [
            'Un État reste en place, mais un autre le contrôle.',
            ['Relis la dernière ligne.', 'Nomme ce régime de tutelle.'],
          ],
        ),
      ],
    },
    {
      title: 'Une réunion imaginaire',
      lines: [
        'Un orateur réclame la fin de l’esclavage.',
        'Une femme demande l’extension des droits des femmes.',
        'Un député veut un État neutre envers toutes les Églises.',
      ],
      credit: CREDIT,
      qs: [
        libre(
          P.abolitionnisme,
          'Écris le nom du courant d’idées que défend l’orateur.',
          nom('m', 'abolitionnisme'),
          [
            ['féminisme', 'Ce combat concerne les droits des femmes (2e ligne), pas l’esclavage.'],
            ['laïcité', 'C’est la demande du député.'],
          ],
          [
            'Ces idées veulent rendre libres les esclaves.',
            ['Relis la première ligne.', 'Cherche le nom de ce combat contre l’esclavage.'],
          ],
        ),
        libre(
          P.feminisme,
          'Écris le nom du mouvement auquel se rattache la femme.',
          nom('m', 'féminisme'),
          [
            ['abolitionnisme', 'Ce combat concerne l’esclavage.'],
            ['laïcité', 'La laïcité concerne les religions.'],
          ],
          [
            'Ce mouvement réclame davantage d’égalité.',
            ['Relis la deuxième ligne.', 'Nomme le mouvement pour les droits des femmes.'],
          ],
        ),
        libre(
          P.laicite,
          'Écris le nom du principe que réclame le député.',
          nom('f', 'laïcité'),
          [
            ['liberté', 'Cherche le principe de neutralité religieuse.'],
            ['féminisme', 'Ce mot concerne les droits des femmes.'],
          ],
          [
            'Ce principe concerne les religions et l’État.',
            ['Relis la dernière ligne.', 'Nomme la neutralité envers les religions.'],
          ],
        ),
      ],
    },
  ],
};

export const NOTIONS_METHODE: readonly NotionBrevet[] = [document, vocabulaire];
