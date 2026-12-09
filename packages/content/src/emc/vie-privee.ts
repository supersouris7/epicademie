import type { Skill } from '../types.ts';
import { notion, type Citation, type Notion } from './kit.ts';

/**
 * 6e, « Vie privée et vie publique » (lot em-6e-02), partie « Avoir des droits en tant que personne et respecter
 * ceux des autres : l’exemple du droit à la vie privée » du programme d'EMC du 13 juin 2024, qui rattache le
 * harcèlement en ligne à ce chapitre (cyberharcèlement). Chaque fait cite le programme (registre `emc-2024`) ou
 * un texte du registre, avec sa citation exacte. La loi du 7 juillet 2023 n'a jamais pu être appliquée : les
 * questions sur la majorité numérique le disent et ne décrivent pas les conditions d'inscription en vigueur.
 * Les textes à lire du niveau 5 sont écrits pour l'exercice.
 */

const PROGRAMME =
  'Programme d’enseignement moral et civique (13 juin 2024), classe de 6e : « Apprendre à vivre dans une société démocratique », droit à la vie privée';
const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de 6e.';

/** Citation d'un texte du registre des sources. */
const cite =
  (id: string, label: string) =>
  (quote: string): Citation => ({ quote, from: { id, label } });
const prog = (quote: string): Citation => ({ quote });

const vp = cite('vie-publique-vie-privee', 'le site Vie publique');
const majorite = cite('vie-publique-majorite-numerique', 'le site Vie publique');
const charte = cite('ue-charte-droits', 'la Charte des droits fondamentaux de l’Union européenne');
const rgpd = cite('rgpd-2016-679', 'le règlement général sur la protection des données');
const loiHarcelement = cite('an-loi-harcelement-2022', 'la loi du 2 mars 2022');
const vpHarcelement = cite('vie-publique-harcelement-scolaire', 'le site Vie publique');
const senat = cite('senat-rapport-harcelement', 'un rapport du Sénat');

/** Explication guidée : l'indice (première bulle), puis ce qu'il faut faire pour trouver (deuxième bulle). */
const g = (indice: string, ensuite: string) => ({ etapes: [indice, ensuite] as const, explain: ensuite });

// ——— Citations exactes ———

const POUR_TOUS = prog(
  'L’enfant comme l’adulte a droit au respect de sa vie privée (CIDE, DDHC et Charte des droits fondamentaux de l’Union européenne)',
);
const COMPREND = prog(
  'le droit au respect de la vie privée comprend le droit à l’intimité et la protection du droit à l’image',
);
const INTIMITE_AFFECTIVE = prog('l’intimité d’une personne recouvre la vie affective et sexuelle de cette personne');
const NUMERIQUE = prog(
  'ce droit doit être également respecté dans l’univers numérique et les réseaux sociaux (majorité numérique, données personnelles, traces numériques, réputation numérique)',
);
const TRACES = prog(
  'faire réfléchir à ce que sont des traces numériques, à la nécessité de les protéger (contre des usages commerciaux, mais aussi à des fins politiques) et à leur incidence sur la réputation d’une personne',
);
const OUBLI_TENSION = prog('tension entre droit à l’oubli et difficulté à le faire effectivement valoir');

const MAJORITE_DEF = majorite(
  'La majorité numérique désigne l’âge à partir duquel un mineur peut s’inscrire seul sur un réseau social, sans autorisation parentale',
);
const MAJORITE_15 = majorite('Depuis juillet 2023, une loi établit la majorité numérique à 15 ans en France');
const JAMAIS_APPLIQUEE = majorite("Mais cette loi instaurant une majorité numérique n'a jamais pu être appliquée");
const QUINZE_PROGRAMME = prog(
  'pour faire comprendre pourquoi l’âge de la majorité numérique a été fixé à quinze ans par le législateur (loi du 7 juillet 2023)',
);

const ARTICLE_7 = charte(
  'Toute personne a droit au respect de sa vie privée et familiale, de son domicile et de ses communications.',
);
const SECRET_MEDICAL = vp(
  'un médecin ne peut révéler les éléments du dossier médical d’une personne sans son consentement',
);
const IMAGE = vp('Il est interdit de capter l’image d’une personne sans son autorisation');
const IMAGE_TOUS = vp('Cette règle vaut pour tout un chacun et pas seulement les "personnes publiques"');
const DISTINCTS = vp('le droit à la vie privée et le droit à l’image sont des droits distincts mais étroitement liés');
const JUGE = vp('Le juge judiciaire est chargé de faire respecter le droit à la vie privée');
const CNIL = vp('la loi du 6 janvier 1978 a créé la Commission nationale de l’informatique et des libertés (CNIL)');
const DEPUIS_2018 = vp(
  'Depuis le 25 mai 2018, le Règlement général sur la protection des données (RGPD) pose un nouveau cadre juridique',
);

const DONNEE = rgpd('toute information se rapportant à une personne physique identifiée ou identifiable');
const IDENTIFIANTS = rgpd(
  "tel qu'un nom, un numéro d'identification, des données de localisation, un identifiant en ligne",
);
const TRAITEMENT = rgpd("telles que la collecte, l'enregistrement, l'organisation");
const CONSENTEMENT = rgpd('toute manifestation de volonté, libre, spécifique, éclairée et univoque');
const RECTIFICATION = rgpd(
  "La personne concernée a le droit d'obtenir du responsable du traitement, dans les meilleurs délais, la rectification des données à caractère personnel la concernant qui sont inexactes",
);
const EFFACEMENT = rgpd("Droit à l'effacement («droit à l'oubli»)");
const PROTECTION = charte('Toute personne a droit à la protection des données à caractère personnel la concernant.');
const ACCES = charte(
  "Toute personne a le droit d'accéder aux données collectées la concernant et d'en obtenir la rectification.",
);
const AUTORITE = charte("Le respect de ces règles est soumis au contrôle d'une autorité indépendante.");

const AUCUN_ELEVE = loiHarcelement('Aucun élève ou étudiant ne doit subir de faits de harcèlement');
const ATTEINTES = loiHarcelement(
  'ayant pour objet ou pour effet de porter atteinte à sa dignité, d’altérer sa santé physique ou mentale ou de dégrader ses conditions d’apprentissage',
);
const LIEUX = loiHarcelement('commis au sein de l’établissement d’enseignement ou en marge de la vie scolaire');
const INFORMATION = loiHarcelement(
  'Une information sur les risques liés au harcèlement scolaire, notamment au cyberharcèlement, est délivrée chaque année aux élèves et parents d’élèves',
);
const REPETEE = senat('Le harcèlement scolaire constitue une agression répétée, délibérée');
const TRIANGLE = senat('une relation triangulaire entre harcelé, harceleur et témoins passifs');
const AGIR_TEMOINS = senat('Agir sur les témoins est important afin de désamorcer une situation de harcèlement');
const PROLONGE = senat('cyberharcèlement qui constitue désormais une prolongation permanente du harcèlement scolaire');
const DELIT = vpHarcelement('La loi crée un délit de harcèlement scolaire');
const NUMERO = vpHarcelement(
  "le numéro national d'assistance 3018 pour les jeunes victimes de cyberviolence et de cyberharcèlement et leurs parents",
);
const PREUVES = vpHarcelement(
  "stockage sécurisé des preuves du harcèlement vécu (captures d'écran, photos, liens url, etc.)",
);

// ——— Notion 1 : la vie privée en ligne ———

const viePriveeEnLigne: Notion = {
  id: 'em6-vie-privee-en-ligne',
  title: 'La vie privée en ligne : traces, réputation, majorité numérique',
  version: 2,
  guide: true,
  hint: 'Repense au mémo : ce que tu fais en ligne laisse des marques, et tes droits te suivent sur les réseaux.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'Le droit à la **vie privée** vaut aussi sur les **réseaux sociaux** : pense à qui verra ta photo.',
    'Tes publications laissent des **traces numériques** qui font ta **réputation numérique** ; le **droit à l’oubli** est difficile à faire valoir.',
    'La **majorité numérique** prévue en 2023 à 15 ans n’a jamais pu être appliquée.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'Les traces que tu laisses en ligne peuvent jouer sur ta réputation.',
      source: 'emc-2024',
      citation: 'à leur incidence sur la réputation d’une personne',
    },
  ],
  faits: [
    {
      ...NUMERIQUE,
      q: 'Où le droit à la vie privée doit-il aussi être respecté ?',
      a: 'dans l’univers numérique et sur les réseaux sociaux',
      wrong: [
        { label: 'seulement à l’intérieur de la maison', why: 'Ce droit ne s’arrête pas à la porte de la maison.' },
        { label: 'nulle part dès qu’un écran est allumé', why: 'L’écran ne supprime aucun droit.' },
        {
          label: 'seulement dans les lettres envoyées par la poste',
          why: 'Les messages en ligne sont aussi concernés.',
        },
      ],
      gap: [
        'Le droit à la vie privée doit être respecté dans l’univers ',
        ' et sur les réseaux sociaux.',
        ['numérique', 'numerique', 'virtuel', 'digital'],
      ],
      ...g(
        'Pense à ce que tu fais sur un écran : publier, écrire, jouer.',
        'Rappelle-toi : ce droit ne s’arrête pas à la maison. Il te suit en ligne.',
      ),
    },
    {
      ...TRACES,
      q: 'Sur quoi les traces numériques d’une personne peuvent-elles avoir un effet ?',
      a: 'sur sa réputation',
      wrong: [
        { label: 'sur rien, dès que l’écran est éteint', why: 'Les traces restent en ligne, écran éteint ou non.' },
        {
          label: 'seulement sur la mémoire de son téléphone',
          why: 'D’autres personnes peuvent voir ces traces et la juger.',
        },
        { label: 'seulement sur ses notes en classe', why: 'Les traces touchent l’image que les autres ont d’elle.' },
      ],
      gap: [
        'Les traces numériques peuvent avoir une incidence sur la ',
        ' d’une personne.',
        ['réputation', 'reputation', 'e-réputation', 'image', 'vie', 'vie privée', 'vie privee'],
      ],
      ...g(
        'Pense à ce que les autres trouvent sur toi en cherchant ton nom.',
        'Imagine ce que les autres pensent de toi après avoir vu tes publications.',
      ),
    },
    {
      ...TRACES,
      q: 'Contre quels usages faut-il, entre autres, protéger ses traces numériques ?',
      a: 'des usages commerciaux ou à des fins politiques',
      wrong: [
        { label: 'aucun usage, car elles s’effacent toutes seules', why: 'Les traces ne disparaissent pas seules.' },
        { label: 'seulement le vol du téléphone', why: 'Le programme parle de l’usage des traces elles-mêmes.' },
        {
          label: 'seulement les usages faits par ses amis proches',
          why: 'Des entreprises peuvent aussi les utiliser.',
        },
      ],
      gap: [
        'Il faut protéger ses traces contre des usages ',
        ', mais aussi à des fins politiques.',
        ['commerciaux', 'commercial', 'publicitaires', 'marchands'],
      ],
      ...g(
        'Pense à ceux qui peuvent vouloir utiliser tes recherches et tes messages.',
        'Pense aux vendeurs de publicité, puis à ceux qui cherchent des électeurs.',
      ),
    },
    {
      ...OUBLI_TENSION,
      avance: true,
      q: 'Que remarque le programme à propos du droit à l’oubli ?',
      a: 'il est difficile à faire effectivement valoir',
      wrong: [
        {
          label: 'il efface tout, tout de suite et sans démarche',
          why: 'Il faut agir, et le résultat n’est pas automatique.',
        },
        {
          label: 'il ne concerne que les oublis de leçons',
          why: 'Il porte sur des informations personnelles conservées.',
        },
        { label: 'il interdit d’utiliser Internet', why: 'Il ne ferme pas l’accès à Internet.' },
      ],
      gap: [
        'Faire effacer des informations sur soi, le droit à l’',
        ', reste difficile à faire valoir.',
        ['oubli', 'effacement'],
      ],
      ...g(
        'Pense à une photo publiée, puis copiée par d’autres.',
        'Imagine cette copie : tu ne peux pas la supprimer d’un seul geste.',
      ),
    },
    {
      ...MAJORITE_DEF,
      q: 'Selon le site officiel Vie publique, que désigne la majorité numérique ?',
      a: 'l’âge à partir duquel un mineur peut s’inscrire seul sur un réseau social',
      wrong: [
        { label: 'l’âge à partir duquel on a le droit de voter', why: 'Voter relève de la majorité civile, à 18 ans.' },
        {
          label: 'le nombre le plus grand d’abonnés d’un compte',
          why: 'Il s’agit d’un âge, pas d’un nombre d’abonnés.',
        },
        {
          label: 'l’âge à partir duquel on peut allumer un ordinateur',
          why: 'La définition porte sur l’inscription seul à un réseau social.',
        },
      ],
      gap: [
        'La majorité ',
        ' désigne l’âge à partir duquel un mineur peut s’inscrire seul sur un réseau social.',
        ['numérique', 'numerique'],
      ],
      ...g(
        'Pense à un mineur qui veut créer seul son compte sur un réseau.',
        'Distingue la majorité civile, pour voter, de cette majorité sur les réseaux sociaux.',
      ),
    },
    {
      ...MAJORITE_15,
      q: 'À quel âge la loi de juillet 2023 voulait-elle fixer la majorité numérique en France ?',
      a: '15 ans',
      wrong: [
        { label: '8 ans', why: 'C’est bien trop jeune : la loi retient un âge plus élevé.' },
        { label: '18 ans', why: '18 ans est l’âge de la majorité civile.' },
        { label: '12 ans', why: 'La loi de 2023 n’a pas retenu cet âge.' },
      ],
      gap: ['La loi de juillet 2023 prévoyait une majorité numérique à ', ' ans.', ['15', 'quinze']],
      ...g(
        'Souviens-toi que 18 ans est l’âge de la majorité civile.',
        'Retrouve l’âge de la loi de 2023. Il est plus bas que 18 ans.',
      ),
    },
    {
      ...JAMAIS_APPLIQUEE,
      avance: true,
      q: 'Qu’est devenue la loi de 2023 sur la majorité numérique ?',
      a: 'elle n’a jamais pu être appliquée',
      wrong: [
        { label: 'elle s’applique depuis le jour de son vote', why: 'Elle n’est jamais entrée en application.' },
        { label: 'elle a fixé la majorité civile à 15 ans', why: 'La majorité civile reste à 18 ans.' },
        { label: 'elle a interdit Internet aux collégiens', why: 'Cette loi ne portait pas sur l’accès à Internet.' },
      ],
      gap: [
        'La loi de 2023 sur la majorité numérique n’a jamais pu être ',
        '.',
        [
          'appliquée',
          'appliquee',
          'mise en application',
          'mise en œuvre',
          'mise en oeuvre',
          'mise en place',
          'mise en pratique',
        ],
      ],
      ...g(
        'Demande-toi si cette loi a vraiment changé quelque chose.',
        'Rappelle-toi qu’une loi votée n’est pas toujours mise en application.',
      ),
    },
  ],
  paires3: [
    ['Traces numériques', 'Informations laissées en ligne'],
    ['Réputation numérique', 'Image qu’on se fait de quelqu’un d’après le web'],
    ['Majorité numérique prévue en 2023', '15 ans, jamais appliquée'],
  ],
  paires5: [
    ['Traces numériques', 'Informations laissées en ligne'],
    ['Réputation numérique', 'Image qu’on se fait de quelqu’un d’après le web'],
    ['Majorité numérique prévue en 2023', '15 ans, jamais appliquée'],
    ['Droit à l’oubli', 'Demander l’effacement d’informations sur soi'],
    ['Réseaux sociaux', 'Lieux où le droit à la vie privée vaut aussi'],
  ],
  libres: [
    {
      ...MAJORITE_15,
      q: 'Quel âge la loi de 2023, jamais appliquée, prévoyait-elle pour la majorité numérique ? (un nombre)',
      accepted: ['15', '15 ans', 'quinze', 'quinze ans'],
      traps: [
        { text: '18', why: '18 ans est la majorité civile, pas la majorité numérique.' },
        { text: '13', why: 'La loi de 2023 prévoyait 15 ans.' },
      ],
      ...g(
        'Pense à l’âge de la loi de 2023, pas à celui de la majorité civile.',
        'Écris un nombre : la loi prévoyait quinze ans. Écarte 18, qui est la majorité civile.',
      ),
    },
    {
      ...TRACES,
      q: 'Comment nomme-t-on les informations qu’on laisse en utilisant Internet : des … numériques ?',
      accepted: [
        'traces',
        'des traces',
        'traces numériques',
        'des traces numériques',
        'trace',
        'empreintes',
        'données',
      ],
      traps: [
        { text: 'lois', why: 'Les lois sont des règles votées, pas les informations que tu laisses.' },
        { text: 'virus', why: 'Un virus est un programme nuisible, pas ce que tu laisses derrière toi.' },
      ],
      ...g(
        'Pense à ce que tu laisses derrière toi quand tu cliques ou publies.',
        'Complète avec le mot « traces ». Les lois et les virus n’ont pas ce sens.',
      ),
    },
    {
      ...OUBLI_TENSION,
      q: 'Comment appelle-t-on le droit de demander que des informations sur soi soient effacées : le droit à l’… ?',
      accepted: ['oubli', 'à l’oubli', 'droit à l’oubli', 'effacement', 'droit à l’effacement'],
      traps: [
        { text: 'image', why: 'Le droit à l’image porte sur la prise et l’usage de ton image.' },
        { text: 'information', why: 'Le droit à l’information permet de s’informer, pas d’effacer.' },
      ],
      ...g(
        'Pense au droit de faire effacer des informations sur toi.',
        'Complète avec le mot du programme. Le droit à l’image et le droit à l’information sont d’autres droits.',
      ),
    },
  ],
  docs: [
    {
      title: 'Le commentaire d’hier',
      lines: [
        'Il y a un an, un collégien a publié un commentaire moqueur sous une vidéo.',
        'Il l’a supprimé, mais un camarade en avait déjà fait une capture d’écran.',
        'Aujourd’hui, l’image circule de nouveau dans plusieurs groupes.',
        'Des élèves jugent le collégien sur cette seule phrase.',
      ],
      qs: [
        {
          ...OUBLI_TENSION,
          q: 'Pourquoi la suppression n’a-t-elle pas suffi ?',
          a: 'une copie existait : faire oublier un contenu est difficile',
          wrong: [
            {
              label: 'supprimer un message le rend plus visible à coup sûr',
              why: 'Ici, c’est la capture d’écran qui pose problème.',
            },
            {
              label: 'les commentaires moqueurs sont toujours effacés d’office',
              why: 'Le texte montre qu’il en reste une copie.',
            },
            {
              label: 'le droit à la vie privée n’existe pas en ligne',
              why: 'Ce droit vaut aussi dans l’univers numérique.',
            },
          ],
          ...g(
            'Relis la ligne 2 : qui a gardé une copie ?',
            'Retrouve ce que permet une capture d’écran. Écarte les réponses que le texte contredit.',
          ),
        },
        {
          ...TRACES,
          q: 'Qu’est-ce qui est touché quand les élèves le jugent sur cette phrase ?',
          a: 'sa réputation',
          wrong: [
            { label: 'sa nationalité', why: 'Sa nationalité ne change pas.' },
            { label: 'son droit de vote', why: 'Un collégien ne vote pas encore et ce n’est pas le sujet.' },
            { label: 'son âge', why: 'L’âge n’est pas modifié par une publication.' },
          ],
          ...g(
            'Relis la dernière ligne : les élèves jugent le collégien.',
            'Choisis ce que ce jugement change : l’image que les autres ont de lui.',
          ),
        },
      ],
    },
    {
      title: 'Une inscription à onze ans',
      lines: [
        'Une élève de 11 ans veut s’inscrire seule sur un réseau social.',
        'Pour cela, elle pense indiquer une fausse date de naissance.',
        'Son frère explique qu’une loi de 2023 prévoyait un âge pour s’inscrire seul, mais qu’elle n’a jamais pu être appliquée.',
        'Il lui propose d’en parler d’abord à un adulte de la famille.',
      ],
      qs: [
        {
          ...QUINZE_PROGRAMME,
          q: 'Quel âge la loi de 2023 dont parle le frère prévoyait-elle ?',
          a: '15 ans',
          wrong: [
            { label: '11 ans', why: 'C’est l’âge de l’élève, pas celui de la loi.' },
            { label: '18 ans', why: 'C’est la majorité civile.' },
            { label: '6 ans', why: 'La loi retient un âge bien plus élevé.' },
          ],
          ...g(
            'Relis la ligne 3 : repère la loi dont parle le frère.',
            'Rappelle-toi son âge, que le texte ne dit pas. Écarte les 11 ans de l’élève.',
          ),
        },
        {
          ...TRACES,
          q: 'Pourquoi est-il utile qu’elle parle à un adulte avant de s’inscrire ?',
          a: 'pour réfléchir à la protection de ses traces numériques',
          wrong: [
            { label: 'pour être obligée de publier chaque jour', why: 'Aucune obligation de publier n’est en jeu.' },
            { label: 'pour renoncer à son droit à la vie privée', why: 'Ce droit la protège aussi en ligne.' },
            { label: 'pour rendre sa fausse date obligatoire', why: 'Mentir sur son âge ne la protège pas.' },
          ],
          ...g(
            'Relis la dernière ligne : à qui le frère propose-t-il d’en parler ?',
            'Pense à ce que laisse une inscription. Choisis la raison liée à la protection de ses informations.',
          ),
        },
      ],
    },
  ],
};

// ——— Notion 2 : le droit à l’intimité ———

const droitIntimite: Notion = {
  id: 'em6-droit-intimite',
  title: 'Le droit à l’intimité : vie privée, secret et droit à l’image',
  version: 2,
  guide: true,
  hint: 'Repense au mémo : ce qui appartient à la vie privée, et ce qu’il faut obtenir avant de prendre ou montrer.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'Enfant ou adulte, tu as droit au respect de ta **vie privée** : **intimité**, domicile, communications et image.',
    'Le **secret médical** protège ton dossier de santé ; un **juge** fait respecter la vie privée.',
    'Le **droit à l’image** interdit de photographier sans **autorisation** ; exemple : demande son accord à un camarade.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Pour photographier ou filmer quelqu’un, il faut avoir son autorisation.',
      source: 'vie-publique-vie-privee',
      citation: 'Il est interdit de capter l’image d’une personne sans son autorisation',
    },
  ],
  faits: [
    {
      ...POUR_TOUS,
      q: 'Qui a droit au respect de sa vie privée ?',
      a: 'l’enfant comme l’adulte',
      wrong: [
        { label: 'seulement les personnes célèbres', why: 'La célébrité ne donne pas ce droit à quelques-uns.' },
        { label: 'seulement les adultes', why: 'L’enfant a lui aussi ce droit.' },
        { label: 'seulement les élus', why: 'Ce droit n’est pas réservé à une fonction.' },
      ],
      gap: [
        'L’enfant comme l’adulte a droit au respect de sa vie ',
        '.',
        ['privée', 'privee', 'intime', 'personnelle'],
      ],
      ...g(
        'Pense à ton âge : ce droit te concerne-t-il, toi ?',
        'Rappelle-toi le programme : ce droit vaut pour l’enfant comme pour l’adulte.',
      ),
    },
    {
      ...COMPREND,
      q: 'Que comprend le droit au respect de la vie privée ?',
      a: 'le droit à l’intimité et la protection du droit à l’image',
      wrong: [
        {
          label: 'le droit de tout savoir sur ses voisins',
          why: 'La vie privée limite au contraire la curiosité des autres.',
        },
        { label: 'le droit de conduire une voiture', why: 'Cela ne concerne pas la vie privée.' },
        { label: 'le droit de publier les photos de tout le monde', why: 'Le droit à l’image l’interdit sans accord.' },
      ],
      gap: [
        'Le droit à la vie privée comprend le droit à l’',
        ' et la protection du droit à l’image.',
        ['intimité', 'intimite'],
      ],
      ...g(
        'Pense à ce qu’il faut protéger : ce qui est très personnel, et les photos.',
        'Sépare les deux protections : ce qui est très personnel, et les photos.',
      ),
    },
    {
      ...INTIMITE_AFFECTIVE,
      avance: true,
      q: 'Selon le programme, que recouvre l’intimité d’une personne ?',
      a: 'sa vie affective et sexuelle',
      wrong: [
        { label: 'son emploi du temps affiché au collège', why: 'Un horaire affiché n’a rien d’intime.' },
        { label: 'les lois votées par le Parlement', why: 'Les lois sont publiques.' },
        { label: 'le nom de sa commune affiché à l’entrée de la ville', why: 'C’est une information publique.' },
      ],
      gap: [
        'L’intimité d’une personne recouvre sa vie ',
        ' et sexuelle.',
        ['affective', 'amoureuse', 'sentimentale', 'relationnelle'],
      ],
      ...g(
        'Pense aux sentiments et aux secrets qu’on ne partage qu’avec ses proches.',
        'Pense aux sentiments d’une personne, et non à ce qui est affiché.',
      ),
    },
    {
      ...ARTICLE_7,
      q: 'Selon la Charte de l’Union européenne, qu’a-t-on le droit de voir respecté, avec sa vie privée et familiale ?',
      a: 'son domicile et ses communications',
      wrong: [
        { label: 'ses notes affichées pour tous', why: 'L’article protège la personne, il n’affiche rien.' },
        { label: 'sa place préférée dans le bus', why: 'La Charte ne parle pas de cela.' },
        {
          label: 'son droit de lire le courrier des autres',
          why: 'Les communications des autres sont protégées aussi.',
        },
      ],
      gap: [
        'Toute personne a droit au respect de sa vie privée et familiale, de son ',
        ' et de ses communications.',
        ['domicile', 'logement', 'foyer'],
      ],
      ...g(
        'Relis le début de la phrase : la Charte protège plusieurs choses.',
        'Pense au lieu où tu vis et aux messages que tu envoies.',
      ),
    },
    {
      ...SECRET_MEDICAL,
      q: 'Que dit le site officiel Vie publique sur le dossier médical d’une personne ?',
      a: 'un médecin ne peut le révéler sans le consentement de la personne',
      wrong: [
        { label: 'tout le monde peut le consulter librement', why: 'Le dossier médical est couvert par le secret.' },
        { label: 'le médecin doit le publier sur Internet', why: 'Ce serait violer le secret médical.' },
        { label: 'les voisins en décident', why: 'Seule la personne concernée donne son accord.' },
      ],
      gap: [
        'Un médecin ne peut révéler le dossier médical d’une personne sans son ',
        '.',
        ['consentement', 'accord', 'autorisation'],
      ],
      ...g(
        'Pense au médecin qui connaît ton dossier de santé.',
        'Rappelle-toi que ta santé relève de ta vie privée. Toi seul peux accepter.',
      ),
    },
    {
      ...IMAGE,
      q: 'Que faut-il avoir pour capter l’image d’une personne ?',
      a: 'son autorisation',
      wrong: [
        { label: 'un téléphone récent', why: 'L’appareil ne donne aucun droit.' },
        { label: 'beaucoup d’abonnés', why: 'La popularité ne remplace pas l’accord.' },
        { label: 'une bonne lumière', why: 'La qualité de la photo n’y change rien.' },
      ],
      gap: [
        'Il est interdit de capter l’image d’une personne sans son ',
        '.',
        ['autorisation', 'accord', 'consentement'],
      ],
      ...g(
        'Pense à ce qu’on doit faire avant de photographier un camarade.',
        'Imagine un camarade devant ton téléphone : demande-lui d’abord ce qu’il veut.',
      ),
    },
    {
      ...IMAGE_TOUS,
      avance: true,
      q: 'À qui s’applique la règle sur l’autorisation pour capter une image ?',
      a: 'à chacun, pas seulement aux personnes publiques',
      wrong: [
        { label: 'uniquement aux personnes publiques', why: 'La règle vaut pour tout un chacun.' },
        { label: 'uniquement aux professeurs', why: 'Les élèves sont aussi protégés.' },
        { label: 'uniquement aux personnes âgées', why: 'Aucune limite d’âge de ce genre.' },
      ],
      gap: [
        'La règle vaut pour tout un chacun et pas seulement pour les personnes ',
        '.',
        ['publiques', 'publique', 'célèbres', 'celebres', 'connues'],
      ],
      ...g(
        'Pense à un camarade inconnu : a-t-il moins de droits qu’une star ?',
        'Compare une vedette et ton voisin : applique la même règle aux deux.',
      ),
    },
    {
      ...JUGE,
      avance: true,
      q: 'Qui est chargé de faire respecter le droit à la vie privée ?',
      a: 'le juge judiciaire',
      wrong: [
        { label: 'le délégué de classe', why: 'Il représente les élèves, il ne juge pas.' },
        { label: 'la personne qui a le plus d’abonnés', why: 'La popularité ne fait pas la justice.' },
        { label: 'le maire de la commune', why: 'Il dirige la commune, il ne juge pas.' },
      ],
      gap: ['Le ', ' judiciaire est chargé de faire respecter le droit à la vie privée.', ['juge']],
      ...g(
        'Pense à qui tranche quand un droit n’est pas respecté.',
        'Cherche le métier de celui qui rend la justice dans un tribunal.',
      ),
    },
  ],
  paires3: [
    ['Droit à l’image', 'Refuser d’être filmé sans accord'],
    ['Secret médical', 'Dossier de santé non révélé sans consentement'],
    ['Domicile', 'Le lieu où l’on habite'],
  ],
  paires5: [
    ['Droit à l’image', 'Refuser d’être filmé sans accord'],
    ['Secret médical', 'Dossier de santé non révélé sans consentement'],
    ['Domicile', 'Le lieu où l’on habite'],
    ['Juge judiciaire', 'Fait respecter la vie privée'],
    ['Intimité', 'Ce qu’on a de plus personnel'],
  ],
  libres: [
    {
      ...IMAGE,
      q: 'Comment appelle-t-on le droit qui protège contre la prise de sa photo sans accord : le droit à l’… ?',
      accepted: ['image', 'l’image', 'droit à l’image', 'le droit à l’image', 'à l’image'],
      traps: [
        { text: 'oubli', why: 'Le droit à l’oubli concerne l’effacement d’informations.' },
        { text: 'éducation', why: 'Le droit à l’éducation permet d’apprendre.' },
        {
          text: 'intimité',
          why: 'L’intimité est protégée aussi, mais le droit qui porte précisément sur les photos est le droit à l’image.',
        },
      ],
      ...g(
        'Pense au droit qui protège ta photo et ta façon d’apparaître.',
        'Complète avec le mot « image ». Le droit à l’oubli concerne l’effacement, pas la prise de photo.',
      ),
    },
    {
      ...DISTINCTS,
      q: 'Quel adjectif complète la phrase : vie privée et droit à l’image sont distincts, mais étroitement … ?',
      accepted: [
        'liés',
        'lies',
        'lié',
        'lie',
        'liées',
        'liees',
        'reliés',
        'relies',
        'associés',
        'associes',
        'unis',
        'connectés',
      ],
      traps: [
        { text: 'opposés', why: 'Ils ne s’opposent pas : ils se complètent.' },
        { text: 'confondus', why: 'Ils sont distincts : ce n’est pas le même droit.' },
      ],
      ...g(
        'Pense à deux droits qui sont différents, mais qui vont ensemble.',
        'Complète avec un adjectif qui veut dire « reliés ». Écarte « opposés » et « confondus ».',
      ),
    },
    {
      ...SECRET_MEDICAL,
      q: 'Comment appelle-t-on le secret qui protège le dossier de santé : le secret … ?',
      accepted: ['médical', 'medical', 'secret médical', 'le secret médical', 'professionnel', 'secret professionnel'],
      traps: [
        { text: 'scolaire', why: 'Le dossier de santé relève du médecin.' },
        { text: 'bancaire', why: 'Le secret bancaire concerne les comptes d’argent.' },
      ],
      ...g(
        'Pense au professionnel qui connaît ton dossier de santé.',
        'Complète avec l’adjectif qui désigne la santé. Le secret bancaire concerne l’argent, pas le dossier de santé.',
      ),
    },
  ],
  docs: [
    {
      title: 'La photo dans les vestiaires',
      lines: [
        'Après le cours de sport, un élève sort son téléphone dans les vestiaires.',
        'Il photographie un camarade qui se change, sans rien lui demander.',
        'Le camarade proteste et demande que la photo soit supprimée.',
        'L’élève répond : « Ce n’est rien, il n’est même pas célèbre. »',
      ],
      qs: [
        {
          ...IMAGE_TOUS,
          q: 'Pourquoi la réponse de l’élève est-elle fausse ?',
          a: 'le droit à l’image protège chacun, célèbre ou non',
          wrong: [
            {
              label: 'seules les photos de célébrités sont autorisées',
              why: 'La règle n’autorise personne sans accord.',
            },
            {
              label: 'une photo prise au collège est toujours publique',
              why: 'Le lieu ne supprime pas le droit à l’image.',
            },
            { label: 'le camarade n’a aucun droit avant 18 ans', why: 'L’enfant a droit au respect de sa vie privée.' },
          ],
          ...g(
            'Relis la dernière ligne : l’élève parle de célébrité.',
            'Retiens que le droit à l’image protège chacun. Écarte les réponses qui parlent seulement des célébrités.',
          ),
        },
        {
          ...COMPREND,
          q: 'Quels droits du camarade sont en cause ?',
          a: 'son droit à l’intimité et son droit à l’image',
          wrong: [
            { label: 'son droit de vote et de candidature', why: 'Aucune élection n’est en jeu.' },
            { label: 'son droit à une nationalité', why: 'Ce droit n’est pas concerné.' },
            { label: 'son droit aux loisirs seulement', why: 'La photo touche à sa vie privée.' },
          ],
          ...g(
            'Relis les lignes 1 et 2 : que fait l’élève, et où ?',
            'Pense à ce qui est touché : le corps et l’image. Choisis les deux droits qui correspondent.',
          ),
        },
      ],
    },
    {
      title: 'Le rendez-vous chez le médecin',
      lines: [
        'Un élève revient au collège après un rendez-vous chez le médecin.',
        'Une camarade veut savoir ce que le médecin a noté dans son dossier.',
        'Elle propose d’appeler le cabinet pour le demander.',
        'L’élève répond que cela ne regarde que lui et sa famille.',
      ],
      qs: [
        {
          ...SECRET_MEDICAL,
          q: 'Pourquoi le médecin ne donnera-t-il pas ces informations à la camarade ?',
          a: 'il ne peut les révéler sans consentement',
          wrong: [
            { label: 'il n’a pas son numéro de classe', why: 'La raison est le secret médical.' },
            { label: 'les camarades doivent attendre une semaine', why: 'Aucun délai ne lève le secret.' },
            { label: 'seul le délégué peut les obtenir', why: 'Le délégué n’a pas accès au dossier de santé.' },
          ],
          ...g(
            'Relis la ligne 2 : que veut savoir la camarade ?',
            'Souviens-toi que le dossier médical est protégé. Choisis la règle qui empêche de le révéler.',
          ),
        },
        {
          ...POUR_TOUS,
          q: 'L’élève a-t-il le droit de refuser de répondre à sa camarade ?',
          a: 'oui, un enfant a aussi droit au respect de sa vie privée',
          wrong: [
            { label: 'non, seuls les adultes ont une vie privée', why: 'L’enfant comme l’adulte a ce droit.' },
            { label: 'non, entre camarades il n’y a pas de secret', why: 'L’amitié ne supprime pas la vie privée.' },
            { label: 'oui, mais uniquement s’il est célèbre', why: 'Ce droit ne dépend pas de la célébrité.' },
          ],
          ...g(
            'Relis la ligne 4 : que répond l’élève ?',
            'Retiens que l’enfant a, lui aussi, droit à sa vie privée. Écarte les réponses qui lui retirent ce droit.',
          ),
        },
      ],
    },
  ],
};

// ——— Notion 3 : les données personnelles ———

const donneesPersonnelles: Notion = {
  id: 'em6-donnees-personnelles',
  title: 'Les données personnelles : les reconnaître et les protéger',
  version: 2,
  guide: true,
  hint: 'Repense au mémo : ce qui permet de reconnaître une personne, et les droits qu’elle garde sur ces informations.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'Une **donnée personnelle** concerne une personne **identifiée** ou **identifiable** : nom, localisation, identifiant en ligne.',
    'Collecter ou enregistrer des données est un **traitement** ; ton **consentement** doit être libre et éclairé.',
    'Tu peux accéder à tes données, les **rectifier** ou les faire effacer ; la **CNIL** a été créée par une loi de 1978.',
  ],
  sens: [
    {
      type: 'histoire',
      text: 'Une loi du 6 janvier 1978 a créé la CNIL, la Commission nationale de l’informatique et des libertés.',
      source: 'vie-publique-vie-privee',
      citation: 'la loi du 6 janvier 1978 a créé la Commission nationale de l’informatique et des libertés (CNIL)',
    },
  ],
  faits: [
    {
      ...DONNEE,
      q: 'Qu’est-ce qu’une donnée à caractère personnel ?',
      a: 'une information sur une personne identifiée ou identifiable',
      wrong: [
        {
          label: 'une information sur un objet, comme le prix d’un téléphone',
          why: 'Elle ne se rapporte à aucune personne.',
        },
        { label: 'uniquement un mot de passe secret', why: 'D’autres informations te concernent, comme ton nom.' },
        {
          label: 'uniquement une information écrite sur une carte d’identité',
          why: 'Une localisation en ligne en est une aussi.',
        },
      ],
      gap: [
        'Une donnée personnelle se rapporte à une personne identifiée ou ',
        '.',
        ['identifiable', 'reconnaissable'],
      ],
      ...g(
        'Pense à une information qui te concerne, toi et personne d’autre.',
        'Vérifie si l’information permet de savoir de qui l’on parle.',
      ),
    },
    {
      ...IDENTIFIANTS,
      q: 'Parmi ces éléments, lequel peut permettre d’identifier une personne ?',
      a: 'ses données de localisation',
      wrong: [
        { label: 'la météo d’une grande ville', why: 'Elle ne désigne personne.' },
        {
          label: 'le nom d’une application très utilisée',
          why: 'Beaucoup de monde l’utilise : il ne désigne personne.',
        },
        { label: 'l’âge conseillé pour voir un film', why: 'C’est un conseil, pas une information sur quelqu’un.' },
      ],
      gap: [
        'Un nom ou des données de ',
        ', qui disent où tu es, peuvent t’identifier.',
        ['localisation', 'géolocalisation'],
      ],
      ...g(
        'Cherche ce qui peut mener jusqu’à une personne précise.',
        'Cherche ce qui dit où se trouve quelqu’un, par exemple avec un téléphone.',
      ),
    },
    {
      ...TRAITEMENT,
      avance: true,
      q: 'La collecte et l’enregistrement de données personnelles sont des exemples de quoi ?',
      a: 'un traitement de données',
      wrong: [
        { label: 'une élection', why: 'Aucun vote n’est organisé.' },
        { label: 'une récréation', why: 'Il s’agit d’une opération sur des données.' },
        { label: 'un secret médical', why: 'Le secret médical protège un dossier de santé.' },
      ],
      gap: ['La collecte et l’enregistrement sont des exemples de ', ' de données.', ['traitement', 'traitements']],
      ...g(
        'Pense à tout ce qu’un site fait de tes informations : les recueillir, les ranger.',
        'Cherche un seul nom pour ces actions faites sur des données.',
      ),
    },
    {
      ...CONSENTEMENT,
      q: 'Comment doit être le consentement donné pour utiliser ses données ?',
      a: 'libre et éclairé',
      wrong: [
        { label: 'forcé et caché', why: 'Un accord forcé n’est pas un consentement.' },
        { label: 'deviné par l’entreprise', why: 'La personne doit manifester elle-même sa volonté.' },
        { label: 'obtenu en trompant la personne', why: 'Elle doit comprendre ce qu’elle accepte.' },
      ],
      gap: [
        'Le consentement doit être une manifestation de volonté libre et ',
        '.',
        ['éclairée', 'éclairé', 'eclairee', 'eclaire', 'spécifique', 'univoque'],
      ],
      ...g(
        'Pense à ce qu’il faut pour accepter vraiment : choisir sans pression, et comprendre.',
        'Vérifie deux choses : personne ne te force, et tu as compris.',
      ),
    },
    {
      ...PROTECTION,
      q: 'Qui a droit à la protection de ses données à caractère personnel ?',
      a: 'toute personne',
      wrong: [
        {
          label: 'seulement les entreprises',
          why: 'Les entreprises traitent des données ; le droit protège les personnes.',
        },
        { label: 'seulement les adultes qui paient', why: 'Aucun paiement n’est exigé.' },
        { label: 'aucune personne', why: 'La Charte garantit ce droit.' },
      ],
      gap: [
        'Toute personne a droit à la protection des ',
        ' à caractère personnel la concernant.',
        ['données', 'donnees', 'informations'],
      ],
      ...g(
        'Pense à qui la Charte veut protéger : les entreprises ou les personnes ?',
        'Rappelle-toi que la Charte protège chaque personne, enfant ou adulte.',
      ),
    },
    {
      ...ACCES,
      q: 'Que peut-on faire à propos des données collectées sur soi ?',
      a: 'y accéder et obtenir leur correction',
      wrong: [
        { label: 'consulter celles de tous les autres', why: 'Le droit porte sur les données qui te concernent.' },
        { label: 'rien du tout une fois collectées', why: 'Tu gardes des droits après la collecte.' },
        { label: 'les vendre à la place de l’autorité', why: 'La Charte parle d’accès et de rectification.' },
      ],
      gap: [
        'Toute personne a le droit d’',
        ' aux données collectées la concernant.',
        ['accéder', 'acceder', 'avoir accès'],
      ],
      ...g(
        'Pense à ce que tu peux faire d’une fiche qui parle de toi.',
        'Imagine ta fiche au club : tu peux la lire et signaler une erreur.',
      ),
    },
    {
      ...RECTIFICATION,
      avance: true,
      q: 'Comment appelle-t-on le droit de faire corriger des données inexactes sur soi ?',
      a: 'le droit de rectification',
      wrong: [
        { label: 'le droit de vote', why: 'Il permet d’élire des représentants.' },
        { label: 'le droit à l’image', why: 'Il porte sur la prise et l’usage de ton image.' },
        { label: 'le droit de propriété', why: 'Il concerne les biens possédés.' },
      ],
      gap: [
        'La personne a le droit d’obtenir la ',
        ' des données inexactes.',
        ['rectification', 'correction', 'modification'],
      ],
      ...g(
        'Pense au mot qui veut dire « rendre juste » une information fausse.',
        'Cherche un nom de la même famille que le verbe « rectifier ».',
      ),
    },
    {
      ...AUTORITE,
      avance: true,
      q: 'Qui contrôle le respect des règles de protection des données, selon la Charte ?',
      a: 'une autorité indépendante',
      wrong: [
        { label: 'chaque entreprise pour elle seule', why: 'Le contrôle doit venir d’une autorité indépendante.' },
        { label: 'le premier utilisateur venu', why: 'La Charte désigne une autorité.' },
        { label: 'aucun contrôle n’est prévu', why: 'Un contrôle est prévu.' },
      ],
      gap: ['Le respect de ces règles est soumis au contrôle d’une autorité ', '.', ['indépendante', 'independante']],
      ...g(
        'Pense à celui qui doit surveiller les règles à la place des entreprises.',
        'Rappelle-toi que la Charte demande un contrôle qui ne dépend de personne.',
      ),
    },
    {
      ...CNIL,
      avance: true,
      q: 'Quelle commission la loi du 6 janvier 1978 a-t-elle créée ?',
      a: 'la Commission nationale de l’informatique et des libertés (CNIL)',
      wrong: [
        { label: 'l’Assemblée nationale', why: 'C’est une assemblée du Parlement, bien plus ancienne.' },
        { label: 'le conseil de la vie collégienne', why: 'C’est une instance du collège.' },
        { label: 'le conseil municipal', why: 'C’est l’assemblée des élus d’une commune.' },
      ],
      gap: ['La loi du 6 janvier 1978 a créé la ', ' (quatre lettres).', ['CNIL', 'la CNIL', 'C.N.I.L.', 'C.N.I.L']],
      ...g(
        'Pense aux fichiers informatiques et aux libertés : qui les surveille ?',
        'Pense à la commission dont le nom réunit l’informatique et les libertés.',
      ),
    },
    {
      ...DEPUIS_2018,
      avance: true,
      q: 'Quel texte pose, depuis le 25 mai 2018, un nouveau cadre pour protéger les données personnelles ?',
      a: 'le règlement général sur la protection des données (RGPD)',
      wrong: [
        { label: 'la loi de 1905', why: 'Elle sépare les Églises et l’État.' },
        { label: 'la loi du 15 mars 2004', why: 'Elle porte sur les signes religieux à l’école.' },
        { label: 'la loi de 1881 sur la presse', why: 'Elle porte sur la liberté de la presse.' },
      ],
      gap: [
        'Depuis le 25 mai 2018, le ',
        ' pose un nouveau cadre de protection des données.',
        ['RGPD', 'règlement général sur la protection des données'],
      ],
      ...g(
        'Pense au texte européen de 2018 sur les données, pas aux lois sur l’école.',
        'Cherche le texte européen dont le nom parle de protection des données.',
      ),
    },
  ],
  paires3: [
    ['Donnée personnelle', 'Information permettant de reconnaître quelqu’un'],
    ['Consentement', 'Accord libre et éclairé'],
    ['Rectification', 'Correction d’une erreur'],
  ],
  paires5: [
    ['Donnée personnelle', 'Information permettant de reconnaître quelqu’un'],
    ['Consentement', 'Accord libre et éclairé'],
    ['Rectification', 'Correction d’une erreur'],
    ['Effacement', 'Suppression de données'],
    ['CNIL', 'Commission créée par la loi de 1978'],
  ],
  libres: [
    {
      ...CONSENTEMENT,
      q: 'Quel mot désigne l’accord libre et éclairé pour l’utilisation de ses données ?',
      accepted: ['consentement', 'le consentement'],
      traps: [
        { text: 'collecte', why: 'La collecte est le recueil des données, pas l’accord.' },
        { text: 'règlement', why: 'Le règlement fixe les règles ; ce n’est pas ton accord.' },
      ],
      ...g(
        'Pense au mot qui désigne ton accord pour l’utilisation de tes données.',
        'Écris le mot qui nomme cet accord. La collecte est le recueil des données, pas ton accord.',
      ),
    },
    {
      ...EFFACEMENT,
      q: 'Le droit à l’effacement est aussi appelé droit à l’… ?',
      accepted: ['oubli', 'l’oubli', 'droit à l’oubli', 'à l’oubli'],
      traps: [
        { text: 'image', why: 'Le droit à l’image est un autre droit.' },
        { text: 'accès', why: 'Le droit d’accès permet de consulter ses données.' },
      ],
      ...g(
        'Pense au surnom donné au droit d’effacer des informations sur toi.',
        'Complète avec le nom de ce droit. Le droit à l’image et le droit d’accès sont d’autres droits.',
      ),
    },
    {
      ...CNIL,
      q: 'Quel sigle désigne la Commission nationale de l’informatique et des libertés ?',
      accepted: ['CNIL', 'la CNIL', 'C.N.I.L.', 'C.N.I.L'],
      traps: [
        { text: 'CIDE', why: 'La CIDE est la Convention internationale des droits de l’enfant.' },
        { text: 'RGPD', why: 'Le RGPD est un règlement, pas une commission.' },
      ],
      ...g(
        'Pense aux initiales de la commission créée en 1978.',
        'Écris les initiales de la commission. Le RGPD est un règlement, pas une commission.',
      ),
    },
  ],
  docs: [
    {
      title: 'Le formulaire du jeu',
      lines: [
        'Un jeu en ligne demande un nom, un prénom et l’autorisation de suivre la position.',
        'Une case est déjà cochée pour accepter l’envoi de ces informations à d’autres sociétés.',
        'Le texte qui explique cette case est caché tout en bas de la page.',
        'Un joueur se demande quelles informations il donne vraiment.',
      ],
      qs: [
        {
          ...IDENTIFIANTS,
          q: 'Pourquoi faut-il protéger la position du joueur ?',
          a: 'les données de localisation peuvent permettre de l’identifier',
          wrong: [
            { label: 'elle indique seulement la météo', why: 'La position concerne la personne.' },
            { label: 'elle n’a aucun lien avec une personne', why: 'Elle dit où se trouve le joueur.' },
            {
              label: 'elle sert uniquement à dessiner le jeu',
              why: 'Rien ne le dit ; elle reste une donnée personnelle.',
            },
          ],
          ...g(
            'Relis la ligne 1 : que demande le jeu, en plus du nom ?',
            'Retiens que la position dit où se trouve le joueur. Choisis la raison liée à l’identification.',
          ),
        },
        {
          ...CONSENTEMENT,
          q: 'Quel défaut présente la case déjà cochée avec son explication cachée ?',
          a: 'le joueur ne donne pas un accord clair et éclairé',
          wrong: [
            { label: 'le jeu est trop lent à démarrer', why: 'Le texte ne parle pas de vitesse.' },
            { label: 'le joueur doit voter pour la case', why: 'Il ne s’agit pas d’une élection.' },
            {
              label: 'la case protège mieux les données',
              why: 'Elle accepte au contraire un envoi à d’autres sociétés.',
            },
          ],
          ...g(
            'Relis les lignes 2 et 3 : la case est-elle cochée par le joueur ?',
            'Pense à un accord libre et éclairé. Choisis ce qui manque ici : un choix clair et compris.',
          ),
        },
      ],
    },
    {
      title: 'Une erreur dans le fichier',
      lines: [
        'Un club de sport conserve une fiche sur chaque adhérent.',
        'Une adhérente apprend que sa date de naissance y est fausse.',
        'Elle demande à voir sa fiche, puis à faire corriger l’erreur.',
        'Le responsable répond d’abord qu’une fiche enregistrée ne se modifie plus.',
      ],
      qs: [
        {
          ...ACCES,
          q: 'Quels droits l’adhérente fait-elle valoir ?',
          a: 'le droit d’accès et le droit de rectification',
          wrong: [
            { label: 'le droit de vote et le droit de grève', why: 'Ces droits n’ont pas de lien avec une fiche.' },
            {
              label: 'le droit à l’image et le droit aux loisirs',
              why: 'Il s’agit de consulter et corriger des données.',
            },
            {
              label: 'aucun droit, la fiche appartient au club seul',
              why: 'La personne garde des droits sur ses données.',
            },
          ],
          ...g(
            'Relis la ligne 3 : que fait l’adhérente, d’abord, puis ensuite ?',
            'Associe « voir sa fiche » à un droit, et « corriger l’erreur » à un autre. Choisis la paire.',
          ),
        },
        {
          ...RECTIFICATION,
          q: 'Que doit faire le responsable quand la donnée est inexacte ?',
          a: 'la corriger dans les meilleurs délais',
          wrong: [
            { label: 'la garder fausse pour toujours', why: 'La rectification des données inexactes est un droit.' },
            { label: 'la publier pour que tout le monde vérifie', why: 'Cela exposerait la vie privée.' },
            { label: 'exiger un vote des autres adhérents', why: 'Le droit appartient à la personne concernée.' },
          ],
          ...g(
            'Relis la ligne 4 : que répond le responsable ?',
            'Souviens-toi que la personne peut obtenir la rectification. Choisis ce que le responsable doit faire.',
          ),
        },
      ],
    },
  ],
};

// ——— Notion 4 : le harcèlement ———

const harcelement: Notion = {
  id: 'em6-harcelement',
  title: 'Le harcèlement scolaire et le cyberharcèlement : reconnaître et alerter',
  version: 2,
  guide: true,
  hint: 'Repense au mémo : ce qui distingue le harcèlement d’une dispute, les trois places et à qui demander de l’aide.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'Le **harcèlement scolaire** est une agression répétée et délibérée ; en ligne, c’est le **cyberharcèlement**.',
    'Il atteint la **dignité**, la santé ou les études ; depuis 2022, c’est un **délit**.',
    'Entre harcelé et harceleur, les **témoins** peuvent agir : garde les preuves et appelle le **3018**.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Le 3018 est un numéro national pour aider les jeunes victimes de cyberharcèlement et leurs parents.',
      source: 'vie-publique-harcelement-scolaire',
      citation:
        "le numéro national d'assistance 3018 pour les jeunes victimes de cyberviolence et de cyberharcèlement et leurs parents",
    },
  ],
  faits: [
    {
      ...REPETEE,
      q: 'Qu’est-ce qui caractérise le harcèlement scolaire ?',
      a: 'une agression répétée et délibérée',
      wrong: [
        { label: 'un désaccord unique réglé aussitôt', why: 'Un désaccord isolé et réglé n’est pas du harcèlement.' },
        { label: 'une note difficile en contrôle', why: 'Une note n’est pas une agression.' },
        { label: 'une règle du collège rappelée par un adulte', why: 'Rappeler une règle n’est pas agresser.' },
      ],
      gap: [
        'Le harcèlement scolaire est une agression ',
        ' et délibérée.',
        ['répétée', 'repetee', 'répété', 'répétitive'],
      ],
      ...g(
        'Pense à la différence entre une dispute d’un jour et des moqueries qui recommencent.',
        'Compare avec une dispute d’un seul jour : ici, cela recommence.',
      ),
    },
    {
      ...ATTEINTES,
      q: 'À quoi le harcèlement peut-il porter atteinte chez un élève ?',
      a: 'à sa dignité, à sa santé ou à ses conditions d’apprentissage',
      wrong: [
        { label: 'à rien, tant qu’il n’y a pas de coups', why: 'Des mots répétés peuvent blesser sans aucun coup.' },
        { label: 'seulement à ses notes du trimestre', why: 'La loi parle aussi de la dignité et de la santé.' },
        { label: 'seulement à ses affaires de classe', why: 'La loi vise les effets sur la personne.' },
      ],
      gap: [
        'Le harcèlement peut porter atteinte à sa ',
        ', altérer sa santé ou dégrader ses conditions d’apprentissage.',
        ['dignité', 'dignite'],
      ],
      ...g(
        'Pense à ce que le harcèlement abîme chez la personne qui le subit.',
        'Imagine l’élève visé : regarde comment il se sent et comment il apprend.',
      ),
    },
    {
      ...AUCUN_ELEVE,
      q: 'Que dit la loi à propos du harcèlement et des élèves ?',
      a: 'aucun élève ne doit le subir',
      wrong: [
        { label: 'les nouveaux élèves doivent l’accepter', why: 'Aucun élève n’a à le subir.' },
        { label: 'il est permis hors de la classe', why: 'La loi protège tous les élèves.' },
        { label: 'il ne regarde que les adultes', why: 'La loi parle des élèves et des étudiants.' },
      ],
      gap: ['Aucun élève ou étudiant ne doit ', ' de faits de harcèlement.', ['subir']],
      ...g(
        'Pense à qui la loi veut protéger : les nouveaux, les anciens, tous ?',
        'Rappelle-toi que la loi protège chaque élève, nouveau ou ancien.',
      ),
    },
    {
      ...LIEUX,
      avance: true,
      q: 'Selon la loi, où sont commis les faits de harcèlement scolaire ?',
      a: 'au collège ou en marge de la vie scolaire',
      wrong: [
        { label: 'uniquement pendant le cours de mathématiques', why: 'La définition est bien plus large.' },
        { label: 'uniquement devant le principal', why: 'La définition n’exige pas que le principal soit présent.' },
        { label: 'uniquement pendant les grandes vacances', why: 'La définition vise la vie scolaire.' },
      ],
      gap: ['Les faits sont commis au sein de l’établissement ou en ', ' de la vie scolaire.', ['marge']],
      ...g(
        'Pense au harcèlement qui continue après la sortie du collège.',
        'Pense à la cour, puis aux moments liés au collège, hors des murs.',
      ),
    },
    {
      ...DELIT,
      q: 'Depuis 2022, comment la loi qualifie-t-elle le harcèlement scolaire ?',
      a: 'comme un délit',
      wrong: [
        { label: 'comme un jeu autorisé', why: 'La loi le punit.' },
        { label: 'comme une simple habitude', why: 'C’est une infraction prévue par la loi.' },
        { label: 'comme un droit des élèves', why: 'Personne n’a le droit de harceler.' },
      ],
      gap: ['La loi de 2022 crée un ', ' de harcèlement scolaire.', ['délit', 'delit']],
      ...g(
        'Pense à ce que fait la loi quand un acte est interdit et puni.',
        'Cherche le mot de la loi pour un acte interdit et puni.',
      ),
    },
    {
      ...PROLONGE,
      q: 'Quel lien un rapport du Sénat établit-il entre cyberharcèlement et harcèlement scolaire ?',
      a: 'le cyberharcèlement en est une prolongation permanente',
      wrong: [
        { label: 'le cyberharcèlement le fait toujours cesser', why: 'Il le prolonge au contraire.' },
        { label: 'ils n’ont aucun rapport', why: 'Le rapport les relie.' },
        { label: 'le cyberharcèlement est un cours d’informatique', why: 'C’est une forme de harcèlement en ligne.' },
      ],
      gap: [
        'Le ',
        ' prolonge en ligne le harcèlement scolaire.',
        ['cyberharcèlement', 'cyberharcelement', 'cyber-harcèlement'],
      ],
      ...g(
        'Pense au téléphone : les messages continuent-ils quand on rentre chez soi ?',
        'Imagine les messages du soir : les moqueries du collège continuent en ligne.',
      ),
    },
    {
      ...TRIANGLE,
      q: 'Entre qui se construit très souvent la situation de harcèlement scolaire ?',
      a: 'le harcelé, le harceleur et les témoins',
      wrong: [
        { label: 'le maire, le préfet et le député', why: 'Ce sont des autorités publiques.' },
        { label: 'les trois délégués de la classe', why: 'La relation ne dépend pas de ce rôle.' },
        { label: 'le harcelé seul', why: 'D’autres personnes participent ou regardent.' },
      ],
      gap: [
        'La relation réunit souvent le harcelé, le harceleur et les ',
        ' passifs.',
        ['témoins', 'temoins', 'témoin', 'spectateurs'],
      ],
      ...g(
        'Compte les personnes dans la scène : celui qui agresse, celui qui subit, et les autres.',
        'Nomme les trois places : celui qui agresse, celui qui subit, ceux qui voient.',
      ),
    },
    {
      ...AGIR_TEMOINS,
      avance: true,
      q: 'Pourquoi est-il important d’agir sur les témoins ?',
      a: 'cela aide à désamorcer la situation de harcèlement',
      wrong: [
        { label: 'cela augmente le nombre de moqueries', why: 'L’action vise à les arrêter.' },
        { label: 'cela remplace toute aide à la victime', why: 'La victime doit aussi être aidée.' },
        { label: 'cela permet de ne rien dire aux adultes', why: 'Alerter un adulte reste utile.' },
      ],
      gap: [
        'Agir sur les témoins permet de ',
        ' une situation de harcèlement.',
        ['désamorcer', 'desamorcer', 'arrêter', 'stopper', 'calmer', 'apaiser', 'régler'],
      ],
      ...g(
        'Pense à ce qui se passe quand les témoins réagissent au lieu de regarder.',
        'Imagine que les témoins cessent de rire et préviennent un adulte.',
      ),
    },
    {
      ...NUMERO,
      q: 'Quel numéro national aide les jeunes victimes de cyberharcèlement ?',
      a: '3018',
      wrong: [
        { label: '1789', why: 'C’est l’année de la Déclaration des droits de l’homme et du citoyen.' },
        { label: '1905', why: 'C’est l’année de la loi de séparation des Églises et de l’État.' },
        { label: '2024', why: 'C’est une année, pas ce numéro d’aide.' },
      ],
      gap: ['Le numéro national d’assistance contre le cyberharcèlement est le ', '.', ['3018', '30 18']],
      ...g(
        'Pense à un numéro d’aide qu’on peut appeler, pas à une date.',
        'Rappelle-toi le numéro d’assistance à quatre chiffres, différent d’une date.',
      ),
    },
    {
      ...INFORMATION,
      avance: true,
      q: 'À quel rythme les élèves reçoivent-ils une information sur les risques du harcèlement scolaire ?',
      a: 'chaque année',
      wrong: [
        { label: 'une seule fois dans la vie', why: 'La loi prévoit une information annuelle.' },
        { label: 'seulement après un procès', why: 'L’information sert d’abord à prévenir.' },
        { label: 'tous les dix ans', why: 'Le rythme prévu est bien plus rapproché.' },
      ],
      gap: ['Une information sur les risques liés au harcèlement est délivrée chaque ', '.', ['année', 'annee', 'an']],
      ...g(
        'Pense à la fréquence prévue par la loi pour informer élèves et parents.',
        'Pense au rythme des rentrées : l’information revient à chaque fois.',
      ),
    },
  ],
  paires3: [
    ['Harceleur', 'Celui qui agresse de façon répétée'],
    ['Témoin', 'Celui qui voit et peut alerter'],
    ['3018', 'Numéro d’aide contre le cyberharcèlement'],
  ],
  paires5: [
    ['Harceleur', 'Celui qui agresse de façon répétée'],
    ['Témoin', 'Celui qui voit et peut alerter'],
    ['3018', 'Numéro d’aide contre le cyberharcèlement'],
    ['Harcelé', 'Celui qui subit les agressions'],
    ['Cyberharcèlement', 'Harcèlement par les outils numériques'],
  ],
  libres: [
    {
      ...NUMERO,
      q: 'Quel numéro appeler en cas de cyberharcèlement ? (quatre chiffres)',
      accepted: ['3018', 'le 3018', '30 18'],
      traps: [
        { text: '1905', why: '1905 est l’année de la loi de séparation des Églises et de l’État.' },
        { text: '1989', why: '1989 est l’année d’adoption de la CIDE.' },
      ],
      ...g(
        'Pense au numéro national d’aide aux jeunes victimes de cyberharcèlement.',
        'Écris ses quatre chiffres. Écarte 1905 et 1989 : ce sont des années.',
      ),
    },
    {
      ...TRIANGLE,
      q: 'Comment appelle-t-on la personne qui voit le harcèlement sans en être l’auteur ni la cible ?',
      accepted: ['témoin', 'un témoin', 'le témoin', 'temoin', 'témoins', 'spectateur', 'un spectateur'],
      traps: [
        { text: 'harceleur', why: 'Le harceleur est l’auteur des agressions.' },
        { text: 'victime', why: 'La victime est la personne qui subit.' },
      ],
      ...g(
        'Pense à celui qui voit la scène sans agresser ni subir.',
        'Écris le nom de cette place. Le harceleur agresse et la victime subit.',
      ),
    },
    {
      ...DELIT,
      q: 'Quel mot complète : en droit, depuis 2022, le harcèlement scolaire est un … ?',
      accepted: ['délit', 'delit', 'un délit'],
      traps: [
        { text: 'devoir', why: 'Un devoir est ce qu’on doit faire.' },
        { text: 'droit', why: 'Personne n’a le droit de harceler.' },
      ],
      ...g(
        'Pense au mot de la loi qui désigne une infraction jugée par un tribunal.',
        'Écris un seul mot. Un devoir est ce qu’on doit faire, et un droit est permis.',
      ),
    },
  ],
  docs: [
    {
      title: 'Les messages du soir',
      lines: [
        'Depuis trois semaines, un élève reçoit chaque soir des insultes dans un groupe de discussion.',
        'Les mêmes camarades recommencent le lendemain au collège.',
        'Il dort mal et n’arrive plus à suivre en classe.',
        'Une élève du groupe lit les messages et hésite à réagir.',
      ],
      qs: [
        {
          ...REPETEE,
          q: 'Quel indice du texte montre qu’il ne s’agit pas d’une dispute isolée ?',
          a: 'les insultes se répètent depuis trois semaines',
          wrong: [
            { label: 'les messages arrivent sur un téléphone', why: 'L’appareil seul ne dit rien de la répétition.' },
            { label: 'l’élève va au collège', why: 'Aller au collège n’est pas un indice.' },
            { label: 'le groupe a un nom', why: 'Le nom du groupe ne prouve rien.' },
          ],
          ...g(
            'Relis les lignes 1 et 2 : depuis combien de temps cela dure-t-il ?',
            'Retrouve le mot qui montre la répétition. Écarte les détails sans lien, comme le nom du groupe.',
          ),
        },
        {
          ...AGIR_TEMOINS,
          q: 'Quelle action de l’élève témoin est la plus utile ?',
          a: 'prévenir un adulte et soutenir la victime',
          wrong: [
            { label: 'partager les messages à d’autres groupes', why: 'Diffuser les insultes aggrave la situation.' },
            { label: 'ajouter un rire sous les insultes', why: 'Elle encouragerait les auteurs.' },
            { label: 'attendre sans rien dire', why: 'Un témoin passif laisse la situation durer.' },
          ],
          ...g(
            'Relis la ligne 4 : que fait l’élève du groupe ?',
            'Retiens que le témoin peut aider. Choisis l’action qui protège la victime et prévient un adulte.',
          ),
        },
      ],
    },
    {
      title: 'Avant d’effacer',
      lines: [
        'Une élève découvre un faux compte qui se moque d’elle avec ses photos.',
        'Elle veut tout supprimer de son téléphone pour ne plus voir ces images.',
        'Sa sœur lui conseille d’abord de faire des captures d’écran.',
        'Elles cherchent ensuite à qui demander de l’aide.',
      ],
      qs: [
        {
          ...PREUVES,
          q: 'Pourquoi faire des captures d’écran ?',
          a: 'pour garder des preuves du harcèlement',
          wrong: [
            { label: 'pour republier les moqueries', why: 'Les diffuser aggraverait les choses.' },
            { label: 'pour décorer sa page', why: 'Les captures servent à prouver les faits.' },
            { label: 'pour effacer le faux compte tout seul', why: 'Une capture ne supprime rien.' },
          ],
          ...g(
            'Relis la ligne 3 : que conseille la sœur avant d’effacer ?',
            'Pense à ce qu’on montre ensuite aux adultes. Choisis la raison qui garde des traces des faits.',
          ),
        },
        {
          ...NUMERO,
          q: 'Quel numéro les deux sœurs peuvent-elles appeler ?',
          a: 'le 3018',
          wrong: [
            { label: 'le 1789', why: '1789 est une date historique.' },
            { label: 'le 1905', why: '1905 est une date de loi.' },
            { label: 'le 2022', why: '2022 est l’année de la loi contre le harcèlement scolaire.' },
          ],
          ...g(
            'Relis la ligne 4 : elles cherchent à qui demander de l’aide.',
            'Retiens le numéro national d’assistance. Écarte les années, qui ne sont pas des numéros d’aide.',
          ),
        },
      ],
    },
  ],
};

export const VIE_PRIVEE_SKILLS: readonly Skill[] = [
  viePriveeEnLigne,
  droitIntimite,
  donneesPersonnelles,
  harcelement,
].map(notion);
