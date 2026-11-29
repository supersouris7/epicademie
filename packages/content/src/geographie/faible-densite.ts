import type { Skill } from '../types.ts';
import { notion, PROGRAMME_C4, type Notion } from './kit.ts';
import { ecritures } from './metropole.ts';

/**
 * Sixième, thème 2 « Habiter un espace de faible densité » (lot ge-6e-02). Chaque fait cite une source du registre
 * avec sa citation exacte : programme du cycle 3, ressource Éduscol du thème, INSEE et Trésor de la langue française
 * (CNRTL). Les textes à lire du niveau 5 sont écrits pour l’exercice.
 */

const EDUSCOL = 'eduscol-habiter-faible-densite';
const RURAL = 'insee-territoires-ruraux';
const GRILLE = 'insee-grille-densite';

// Programme du cycle 3.
const P_ADAPTATION =
  'Les sociétés, suivant leurs traditions culturelles et les moyens dont elles disposent, s’y adaptent différemment';
const P_REPRESENTATIONS =
  'On mettra en évidence les représentations dont ces espaces sont parfois l’objet ainsi que les dynamiques qui leur sont propres, notamment en matière de biodiversité';
const P_AGRICOLES =
  'Les espaces de faible densité à vocation agricole recouvrent tout autant des espaces riches intégrés aux dynamiques urbaines que des espaces ruraux en déprise et en voie de désertification';

// Ressource Éduscol « Habiter un espace de faible densité ».
const E_GRENIERS =
  'des espaces très largement et intensément mis en valeur (grands greniers agricoles d’Amérique du Nord, Champagne…)';
const E_RELATIF = 'que l’intensité – voire la réalité – des contraintes dépend de la société';
const E_ECOUMENE = 'l’écoumène, l’espace habité par l’humanité, s’étend aujourd’hui à presque toute la planète';
const E_FACTEUR = 'La contrainte doit être entendue comme un facteur limitant que les groupes sociaux subissent';
const E_ATOUT = 'ce qui pouvait être perçu comme une contrainte peut devenir un atout';
const E_CLIMAT =
  'Les contraintes dominantes sont d’ordre climatique (grand froid, sécheresse, chaleur humide…) et de relief (pente, altitude)';
const E_REPONSE = 'L’adaptation, soit la réponse humaine à la contrainte';
const E_AMENAGEMENTS = 'L’adaptation prend la forme d’aménagements et de pratiques qui rendent ces espaces habitables';
const E_INSERTION =
  'Leur insertion est liée à l’exploitation de matières premières, à l’ouverture de fronts pionniers, ou encore à la mise en tourisme du territoire';
const E_REGARD =
  'le résident permanent ne porte pas nécessairement sur la contrainte le même regard que le pratiquant occasionnel';
const E_CONFLITS = 'Elles sont sources de conflits d’usages et d’acteurs';
const E_BIODIVERSITE =
  'un réservoir de ressources à exploiter, dont certaines de manière durable, ou à protéger, dans le cadre de réserves ou de parcs naturels';
const E_OSCILLENT = 'les sociétés oscillent entre préservation et exploitation des ressources de leur territoire';
const E_CAMPAGNES = 'Les campagnes ne sont d’ailleurs jamais seulement agricoles';
const E_CONTRASTES =
  'des espaces agricoles marqués par la baisse démographique, des fronts pionniers en voie de consolidation ou des espaces agricoles dynamiques et intégrés aux espaces urbanisés qu’ils approvisionnent';
const E_COURS = 'pouvant suivre les cours mondiaux des produits agricoles';
const E_EFFICACITE =
  'La faible densité va alors de pair avec l’efficacité agricole liée aux acteurs productifs (voire un productivisme critiqué)';
const E_FLUX =
  'Ces territoires sont reliés à leur espace national et au monde par un ensemble de flux liés à l’activité agricole';
const E_VIVRIERE = 'agriculture peu productive, principalement vivrière, déclin démographique';
const E_SECHERESSES =
  'espace d’agriculture vivrière, fragilisé par les changements ou plus simplement par des sécheresses marquées, comme au Sud du Mali';
const E_NOMADISME =
  'Le nomadisme peut être parfois une réponse et une adaptation à de très fortes contraintes aux marges de l’écoumène';
const E_TRAVAIL = 'le travail humain est à l’origine des produits qu’il trouve dans son assiette';

// Programme du cycle 4 : définition de la biodiversité.
const P4_BIODIVERSITE = 'la biodiversité (diversité des espèces)';

// INSEE.
const I_ARTIFICIEL =
  'Faiblement artificialisés et relativement peu peuplés, les espaces ruraux ne sont pas pour autant des espaces naturels';
const I_ACTIVITES = 'Les secteurs d’activité agricole et industrielle sont des marqueurs forts du rural';
const I_TOURISME = 'Le tourisme est très présent dans le rural';
const I_SECONDAIRES = 'La part des résidences secondaires y est la plus forte';
// INSEE, « La grille de densité 2025 ».
const I_GRILLE =
  'La grille communale permet de distinguer trois types de communes : les communes densément peuplées ; les communes de densité intermédiaire ; les communes rurales. Les communes densément peuplées et les communes de densité intermédiaire constituent l’espace urbain';

// Géoconfluences, glossaire, article « Densité ».
const G_DENSITE =
  'La densité de population, ou densité démographique, habituellement exprimées en habitants par kilomètre carré (hab./km²)';

// Trésor de la langue française informatisé (CNRTL).
const C_ARIDE = 'Dépourvu d’humidité, sec. Roche, sable aride';
const C_STEPPE =
  'Formation végétale constituée de plantes xérophiles herbacées ou ligneuses, le plus souvent en touffes espacées, qui croissent sous un climat continental sec en été ou un climat tropical semi-aride';
const C_TOUNDRA = 'Formation végétale de climat froid, composée de mousses, de lichens, de quelques arbres nains';
const C_PERGELISOL = 'Zone du sol ou du sous-sol, gelé en permanence et complètement imperméable';
const C_OASIS = 'Endroit d’un désert qui, grâce à un point d’eau, présente de la végétation et permet la culture';
const C_NOMADE = 'Qui n’a pas de demeure, d’établissement fixe';
const C_INSULARITE = 'État d’un pays, d’un territoire formé d’une ou de plusieurs îles';
const C_VIVRIER = 'Qui est destiné à l’alimentation';
const C_PATURAGE = 'Terrain couvert d’herbe, réservé à l’alimentation du bétail sur place';
const C_EXODE = 'Phénomène continu de dépeuplement des campagnes au profit des villes';
const C_CEREALIER = 'Qui est producteur de céréales';
const C_SEDENTAIRE = 'Qui n’a pas de demeure, d’établissement fixe. Synon. itinérant ; anton. sédentaire';
// Citation du « sens » (README §9) : étymologie du mot « steppe ».
const S_STEPPE = 'Empr. par l’intermédiaire de l’angl. (1672 step S. Collins ds NED), au russe step’';

// ——— Notion 1 : espaces à fortes contraintes et de grande biodiversité ———

const fortesContraintes: Notion = {
  classe: '6e',
  id: 'g6-fortes-contraintes',
  title: 'Les espaces à fortes contraintes',
  hint: 'Demande-toi ce qui gêne l’installation des habitants, comment ils s’y prennent et qui regarde cet espace.',
  version: 2,
  guide: true,
  memo: [
    'Une forte **contrainte** gêne les habitants : grand froid, sécheresse, pente ou île.',
    'L’**adaptation** est la réponse des sociétés, comme le **nomadisme** face à de très fortes contraintes.',
    'Dans ces espaces, la **biodiversité** peut opposer ceux qui exploitent et ceux qui protègent.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'Ce qui était vu comme une contrainte peut devenir un atout.',
      source: EDUSCOL,
      citation: E_ATOUT,
    },
  ],
  faits: [
    {
      q: 'Dans un espace à fortes contraintes, qu’est-ce qu’une contrainte ?',
      a: 'un facteur qui limite et que les sociétés subissent ou surmontent',
      wrong: [
        {
          label: 'une règle qui interdit définitivement d’habiter',
          why: 'Une contrainte n’interdit pas d’habiter : les sociétés peuvent la surmonter, voire en faire un atout.',
        },
        {
          label: 'une ressource que l’on peut seulement exploiter',
          why: 'C’est l’inverse : une contrainte limite. Elle peut devenir un atout, mais ce n’est pas sa définition.',
        },
        {
          label: 'le nombre d’habitants par kilomètre carré',
          why: 'Ce nombre est la densité. La contrainte est ce qui limite l’occupation humaine.',
        },
      ],
      gap: ['La contrainte est un facteur ', ' que les groupes sociaux subissent ou surmontent.', ['limitant']],
      choix: ['limitant', 'favorisant', 'urbain', 'protégé'],
      indice: 'Pense à ce que fait le grand froid pour les habitants.',
      bulles: [
        'Imagine un village sous la neige : observe ce qui devient difficile.',
        'Cherche l’idée d’un frein que l’on peut parfois dépasser.',
      ],
      quote: E_FACTEUR,
      explain: 'Une contrainte limite : les sociétés la subissent, la surmontent ou la transforment en atout.',
      src: EDUSCOL,
    },
    {
      q: 'Quel exemple est une contrainte d’ordre climatique ?',
      a: 'la sécheresse',
      wrong: [
        { label: 'l’altitude', why: 'L’altitude est une contrainte de relief, pas de climat.' },
        { label: 'l’insularité', why: 'Être une île est une contrainte de situation, pas de climat.' },
        { label: 'la pente', why: 'La pente est une contrainte de relief.' },
      ],
      gap: ['Les contraintes climatiques sont le grand froid, la ', ' ou la chaleur humide.', ['sécheresse']],
      choix: ['sécheresse', 'pente', 'altitude', 'insularité'],
      indice: 'Le climat, c’est le temps qu’il fait sur une longue durée.',
      bulles: [
        'Sépare ce qui vient du temps et ce qui vient du sol.',
        'Écarte la forme du terrain et la situation d’île. Garde le temps qu’il fait.',
      ],
      quote: E_CLIMAT,
      explain:
        'Le climat contraint par le grand froid, la sécheresse ou la chaleur humide ; la pente et l’altitude relèvent du relief.',
      src: EDUSCOL,
    },
    {
      q: 'De quoi dépend la force d’une contrainte dans un espace ?',
      a: 'elle dépend aussi de la société qui y est confrontée et de son développement',
      wrong: [
        {
          label: 'elle est la même pour toutes les sociétés',
          why: 'Les sociétés n’ont pas les mêmes moyens : la même contrainte pèse différemment.',
        },
        {
          label: 'elle ne dépend que du climat',
          why: 'Le climat n’est pas seul en cause : la société et ses moyens comptent aussi.',
        },
        {
          label: 'elle disparaît partout quand le temps passe',
          why: 'La perception change dans le temps, mais les contraintes ne disparaissent pas partout.',
        },
      ],
      gap: ['La force d’une contrainte dépend de la ', ' qui y est confrontée.', ['société', 'societe']],
      choix: ['société', 'pente', 'saison', 'distance'],
      indice: 'Compare un village équipé et un village sans machines sous la même neige.',
      bulles: [
        'Imagine la même neige dans deux pays aux moyens différents.',
        'Cherche qui rend cette gêne plus ou moins forte.',
      ],
      quote: E_RELATIF,
      explain: 'La contrainte est relative : elle dépend de la société confrontée et de son niveau de développement.',
      src: EDUSCOL,
    },
    {
      q: 'Que désigne l’adaptation dans l’étude d’un espace contraignant ?',
      a: 'la réponse humaine à la contrainte',
      wrong: [
        {
          label: 'la disparition de la contrainte',
          why: 'S’adapter, ce n’est pas faire disparaître le froid ou la sécheresse : c’est y répondre.',
        },
        {
          label: 'l’abandon de cet espace par tous ses habitants',
          why: 'Partir n’est pas la définition : l’adaptation permet de continuer à habiter.',
        },
        {
          label: 'la contrainte elle-même',
          why: 'La contrainte est le problème ; l’adaptation est la réponse des sociétés.',
        },
      ],
      gap: ['L’adaptation est la réponse ', ' à la contrainte.', ['humaine']],
      choix: ['humaine', 'climatique', 'automatique', 'définitive'],
      indice: 'Pense aux champs en marches construits sur une pente.',
      bulles: [
        'Observe des champs en marches : des personnes les ont construits.',
        'Distingue le problème et ce que font les gens pour y répondre.',
      ],
      quote: E_REPONSE,
      explain: 'Les sociétés répondent à la contrainte par des aménagements et des pratiques.',
      src: EDUSCOL,
    },
    {
      q: 'Comment les sociétés s’adaptent-elles aux contraintes ?',
      a: 'différemment, selon leurs traditions culturelles et leurs moyens',
      wrong: [
        {
          label: 'toutes de la même façon',
          why: 'Les traditions et les moyens varient : les adaptations varient aussi.',
        },
        {
          label: 'sans jamais utiliser de moyens techniques',
          why: 'Les moyens dont disposent les sociétés comptent justement dans l’adaptation.',
        },
        {
          label: 'uniquement selon la taille des villes voisines',
          why: 'La réponse dépend des traditions et des moyens de chaque société, pas des villes voisines.',
        },
      ],
      gap: ['Les sociétés s’adaptent selon leurs traditions ', ' et leurs moyens.', ['culturelles']],
      choix: ['culturelles', 'climatiques', 'électorales', 'sportives'],
      indice: 'Compare deux peuples du désert aux habitudes différentes.',
      bulles: [
        'Pense à deux villages : leurs habitudes et leurs outils diffèrent.',
        'Cherche ce qui explique leurs façons de faire différentes.',
      ],
      quote: P_ADAPTATION,
      explain: 'À contrainte égale, deux sociétés peuvent habiter l’espace de manière différente.',
    },
    {
      q: 'Face à une grande biodiversité, entre quels choix les sociétés hésitent-elles ?',
      a: 'préserver ou exploiter les ressources',
      wrong: [
        {
          label: 'construire des métropoles ou des ports',
          why: 'La question posée par la biodiversité est la protection ou l’exploitation des ressources.',
        },
        {
          label: 'importer ou exporter des produits',
          why: 'Ce choix concerne le commerce. Ici, il s’agit de la nature du territoire.',
        },
        {
          label: 'subir le climat ou changer de climat',
          why: 'Les sociétés ne choisissent pas leur climat : elles choisissent comment utiliser les ressources.',
        },
      ],
      gap: ['Les sociétés hésitent entre préservation et ', ' des ressources de leur territoire.', ['exploitation']],
      choix: ['exploitation', 'disparition', 'invention', 'densité'],
      indice: 'Pense à une forêt : certains veulent couper, d’autres veulent la garder.',
      bulles: [
        'Imagine une forêt riche en espèces et deux groupes en désaccord.',
        'Cherche les deux choix opposés qui concernent ses ressources.',
      ],
      quote: E_OSCILLENT,
      explain: 'Réserves et parcs naturels protègent ; d’autres acteurs veulent exploiter les mêmes ressources.',
      src: EDUSCOL,
    },
    {
      q: 'Dans un espace de grande biodiversité, à quoi servent les réserves et les parcs naturels ?',
      a: 'à protéger l’espace et ses ressources',
      wrong: [
        {
          label: 'à exploiter toutes les ressources sans limite',
          why: 'C’est le contraire : une réserve encadre les usages pour protéger.',
        },
        {
          label: 'à construire une métropole',
          why: 'Un parc naturel n’est pas un projet de grande ville.',
        },
        {
          label: 'à faire disparaître les contraintes',
          why: 'Un parc ne supprime ni le froid ni la pente : il protège.',
        },
      ],
      gap: [
        'Les réserves et les parcs naturels servent à ',
        ' des espaces de grande biodiversité.',
        ['protéger', 'proteger'],
      ],
      choix: ['protéger', 'bétonner', 'vider', 'peupler'],
      indice: 'Pense aux règles affichées à l’entrée d’un parc.',
      bulles: [
        'Imagine un parc où certaines activités sont limitées.',
        'Demande-toi pourquoi on limite ces activités près des animaux et des plantes.',
      ],
      quote: E_BIODIVERSITE,
      explain: 'Certains acteurs voient un réservoir de ressources à exploiter, d’autres un espace à protéger.',
      src: EDUSCOL,
    },
    {
      q: 'Un même désert fait peur à l’un et rêver l’autre. Comment appelle-t-on ces images d’un lieu ?',
      a: 'des représentations',
      wrong: [
        { label: 'des densités', why: 'La densité est un nombre d’habitants par unité de surface, pas une image.' },
        { label: 'des adaptations', why: 'L’adaptation est la réponse humaine à la contrainte.' },
        { label: 'des frontières', why: 'Une frontière sépare des territoires : ce n’est pas une image.' },
      ],
      gap: [
        'Les espaces à fortes contraintes sont parfois l’objet de ',
        ', des images que l’on se fait d’eux.',
        ['représentations', 'représentation'],
      ],
      choix: ['représentations', 'élections', 'récoltes', 'densités'],
      indice: 'Pense au dessin que tu as dans la tête en entendant « désert ».',
      bulles: [
        'Ferme les yeux : décris le désert tel que tu l’imagines.',
        'Cherche le mot pour cette image, différente d’une personne à l’autre.',
      ],
      quote: P_REPRESENTATIONS,
      explain:
        'Un même désert peut être vu comme hostile ou comme un paysage à découvrir : ce sont des représentations.',
    },
  ],
  paires3: [
    ['Contrainte', 'Facteur qui limite l’occupation humaine'],
    ['Adaptation', 'Réponse humaine à la contrainte'],
    ['Biodiversité', 'Diversité des êtres vivants'],
  ],
  paires5: [
    ['Contrainte', 'Facteur qui limite l’occupation humaine'],
    ['Adaptation', 'Réponse humaine à la contrainte'],
    ['Parc naturel', 'Cadre qui sert à protéger une ressource'],
    ['Pente', 'Contrainte de relief'],
    ['Sécheresse', 'Contrainte de climat'],
  ],
  libres: [
    {
      q: 'Quel mot désigne la réponse des sociétés à une contrainte ?',
      accepted: ecritures('une adaptation', 'l’adaptation', 'des adaptations', 'les adaptations'),
      traps: [
        { text: 'contrainte', why: 'La contrainte est le facteur qui limite, pas la réponse.' },
        { text: 'densité', why: 'La densité est le nombre d’habitants par kilomètre carré.' },
      ],
      indice: 'Pense à un village sous la neige qui change ses habitudes.',
      bulles: ['Pense au verbe qui veut dire changer ses habitudes selon le milieu.', 'Transforme ce verbe en nom.'],
      quote: E_REPONSE,
      explain: 'S’adapter, c’est répondre à la contrainte.',
      src: EDUSCOL,
    },
    {
      q: 'Être formé d’une ou de plusieurs îles : quel nom désigne cette contrainte ?',
      accepted: ecritures('l’insularité', 'une insularité'),
      traps: [
        { text: 'enclavement', why: 'L’enclavement désigne un espace mal relié, pas un territoire formé d’îles.' },
        { text: 'altitude', why: 'L’altitude est une hauteur par rapport à la mer.' },
      ],
      indice: 'Pense à un pays entouré par la mer de tous les côtés.',
      bulles: [
        'Imagine un territoire entouré d’eau de tous les côtés.',
        'Cherche le nom formé sur l’adjectif qui concerne les îles.',
      ],
      quote: C_INSULARITE,
      explain: 'L’insularité est l’état d’un territoire formé d’îles ; c’est une contrainte à prendre en compte.',
      src: 'cnrtl-insularite',
    },
    {
      q: 'Quel mot manque ? Avec le temps, ce qui était perçu comme une contrainte peut devenir un …',
      accepted: ecritures('un atout', 'l’atout', 'un avantage', 'l’avantage', 'un bénéfice', 'un attrait'),
      traps: [
        { text: 'interdit', why: 'Une contrainte ne devient pas un interdit : elle peut devenir un avantage.' },
        { text: 'désert', why: 'Le désert est un type d’espace, pas un avantage.' },
      ],
      indice: 'Pense à la neige qui attire des skieurs.',
      bulles: [
        'Imagine la neige qui gênait hier et attire aujourd’hui des visiteurs.',
        'Cherche le mot pour ce qui apporte un avantage.',
      ],
      quote: E_ATOUT,
      explain: 'Ce qui gênait peut devenir un atout, par exemple pour le tourisme, et l’inverse aussi.',
      src: EDUSCOL,
    },
  ],
  docs: [
    {
      title: 'Dans une vallée de haute montagne',
      lines: [
        'Les pentes sont raides et la neige coupe la route plusieurs semaines en hiver.',
        'Des agriculteurs cultivent des terrasses (des champs en marches sur la pente) et gardent des provisions.',
        'Des visiteurs viennent l’été pour marcher et voient surtout un paysage à admirer.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Terrasses et provisions répondent à la pente et à la neige. Quel nom, commençant par « a », désigne cette réponse des habitants ?',
          accepted: ecritures('une adaptation', 'l’adaptation', 'des adaptations', 'les adaptations'),
          traps: [
            {
              text: 'aménagement',
              why: 'Les terrasses sont un aménagement, mais garder des provisions est une pratique. Cherche le mot plus large.',
            },
            {
              text: 'contrainte',
              why: 'La pente et la neige sont la contrainte. On demande la réponse des habitants.',
            },
            { text: 'représentation', why: 'Une représentation est une image. Ici, les habitants agissent.' },
          ],
          indice: 'Les habitants changent leurs façons de faire pour rester.',
          bulles: [
            'Relis la deuxième ligne : repère ce que font les agriculteurs.',
            'Cherche le nom d’une réponse humaine à un milieu difficile.',
          ],
          quote: E_AMENAGEMENTS,
          explain: 'L’adaptation prend la forme d’aménagements et de pratiques.',
          src: EDUSCOL,
        },
        {
          q: 'La pente et la neige gênent les habitants. Quel nom de géographie, commençant par « c », désigne ces gênes ?',
          accepted: ecritures(
            'les contraintes',
            'une contrainte',
            'la contrainte',
            'des contraintes',
            'les contraintes naturelles',
            'une contrainte naturelle',
            'des contraintes naturelles',
          ),
          traps: [
            { text: 'adaptation', why: 'L’adaptation est la réponse à ces gênes.' },
            { text: 'représentation', why: 'Une représentation est l’image que l’on se fait d’un lieu.' },
          ],
          indice: 'Pense au nom des facteurs qui limitent l’installation.',
          bulles: [
            'Relis la première ligne : repère ce qui rend la vie difficile.',
            'Cherche le nom d’un facteur qui limite les sociétés.',
          ],
          quote: E_FACTEUR,
          explain: 'La contrainte est un facteur qui limite.',
          src: EDUSCOL,
        },
        {
          q: 'Les visiteurs voient un paysage à admirer. Quel nom, commençant par « r », désigne l’image qu’on se fait d’un lieu ?',
          accepted: ecritures('une représentation', 'la représentation', 'des représentations', 'les représentations'),
          traps: [
            { text: 'adaptation', why: 'L’adaptation est une réponse à une gêne, pas une image.' },
            { text: 'paysage', why: 'Le paysage est ce que l’on voit. On demande le mot pour l’image dans la tête.' },
          ],
          indice: 'Chacun imagine ce lieu à sa façon.',
          bulles: [
            'Relis la dernière ligne : observe comment les visiteurs voient la vallée.',
            'Cherche le nom formé sur le verbe « représenter ».',
          ],
          quote: P_REPRESENTATIONS,
          explain: 'L’image que l’on se fait d’un lieu est une représentation.',
        },
        {
          q: 'Les agriculteurs vivent là toute l’année, pas les visiteurs. Quel adjectif, commençant par « p », qualifie ces résidents ?',
          accepted: ecritures('permanents', 'permanent', 'permanentes', 'permanente'),
          traps: [
            { text: 'occasionnels', why: 'Occasionnel qualifie celui qui vient seulement de temps en temps.' },
            { text: 'temporaires', why: 'Temporaire veut dire pour un temps seulement.' },
          ],
          indice: 'Pense à ce qui dure sans s’arrêter.',
          bulles: [
            'Compare la durée de présence des agriculteurs et des visiteurs.',
            'Cherche l’adjectif qui veut dire installé tout au long de l’année.',
          ],
          quote: E_REGARD,
          explain: 'Le résident permanent ne regarde pas la contrainte comme le visiteur.',
          src: EDUSCOL,
        },
      ],
    },
    {
      title: 'Un projet près d’une forêt dense',
      lines: [
        'Une forêt dense abrite de nombreuses espèces.',
        'Une entreprise veut y couper du bois ; une association demande une réserve.',
        'Des familles qui vivent là y cueillent des plantes depuis longtemps.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'L’association demande une réserve. Quel verbe dit à quoi sert cette réserve pour la forêt ?',
          accepted: ecritures(
            'protéger',
            'préserver',
            'conserver',
            'sauvegarder',
            'sauver',
            'défendre',
            'à protéger',
            'la protéger',
            'la préserver',
            'à préserver',
            'à conserver',
            'garder',
            'la garder',
            'la conserver',
          ),
          traps: [
            { text: 'exploiter', why: 'Exploiter, c’est ce que veut faire l’entreprise avec le bois.' },
            { text: 'couper', why: 'Couper du bois est le projet de l’entreprise, pas celui d’une réserve.' },
          ],
          indice: 'Pense à ce que veut éviter l’association.',
          bulles: [
            'Relis la deuxième ligne : oppose les deux projets.',
            'Écris le verbe qui veut dire mettre la forêt à l’abri.',
          ],
          quote: E_BIODIVERSITE,
          explain: 'Réserves et parcs naturels servent à protéger.',
          src: EDUSCOL,
        },
        {
          q: 'La forêt abrite de nombreuses espèces. Quel nom désigne cette variété des êtres vivants ?',
          accepted: ecritures(
            'la biodiversité',
            'une biodiversité',
            'la diversité biologique',
            'la diversité du vivant',
            'la diversité des espèces',
          ),
          traps: [
            { text: 'densité', why: 'La densité compte des habitants sur une surface.' },
            { text: 'contrainte', why: 'Une contrainte limite les habitants. On demande la variété du vivant.' },
          ],
          indice: 'Le mot commence comme « biologie ».',
          bulles: [
            'Relis la première ligne : repère ce qui est nombreux dans la forêt.',
            'Cherche le nom qui réunit « vie » et « diversité ».',
          ],
          quote: P4_BIODIVERSITE,
          explain: 'La diversité des espèces vivantes s’appelle la biodiversité.',
          src: PROGRAMME_C4,
        },
        {
          q: 'L’entreprise et l’association s’opposent sur l’usage de la forêt. Quel nom, commençant par « c », désigne cette opposition ?',
          accepted: ecritures(
            'un conflit',
            'le conflit',
            'un conflit d’usages',
            'un conflit d’usage',
            'des conflits d’usages',
            'un conflit d’acteurs',
            'un conflit d’usages et d’acteurs',
            'des conflits',
            'une confrontation',
            'la confrontation',
          ),
          traps: [
            { text: 'accord', why: 'Ils ne sont pas d’accord : leurs projets s’opposent.' },
            { text: 'adaptation', why: 'L’adaptation est une réponse à une contrainte, pas une opposition.' },
          ],
          indice: 'Ils veulent des choses opposées au même endroit.',
          bulles: [
            'Compare les projets de l’entreprise, de l’association et des familles.',
            'Cherche le nom d’un désaccord entre des acteurs.',
          ],
          quote: E_CONFLITS,
          explain: 'Les usages d’un même espace peuvent provoquer un conflit.',
          src: EDUSCOL,
        },
      ],
    },
    {
      title: 'Un territoire du Grand Nord',
      lines: [
        'Les hivers sont très froids et les villages sont éloignés les uns des autres.',
        'Une mine ouvre : des travailleurs arrivent pour quelques mois et une piste d’avion est aménagée.',
        'Les habitants permanents découvrent de nouveaux échanges avec le reste du monde.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Le grand froid est une contrainte. Quel adjectif, commençant par « c », qualifie cette contrainte ?',
          accepted: ecritures('climatique', 'climatiques', 'd’ordre climatique'),
          traps: [
            { text: 'naturelle', why: 'Cet adjectif est trop large : la pente est aussi naturelle.' },
            { text: 'humaine', why: 'Le froid ne vient pas des sociétés.' },
          ],
          indice: 'Pense à la météo observée pendant de longues années.',
          bulles: [
            'Relis la première ligne : repère la gêne liée au temps.',
            'Cherche l’adjectif qui concerne la météo sur de longues années.',
          ],
          quote: E_CLIMAT,
          explain: 'Le grand froid est une contrainte climatique.',
          src: EDUSCOL,
        },
        {
          q: 'La mine tire des produits bruts du sous-sol. Comment appelle-t-on ces produits à transformer (deux mots) ?',
          accepted: ecritures(
            'des matières premières',
            'les matières premières',
            'une matière première',
            'la matière première',
            'des ressources minières',
            'les ressources minières',
          ),
          traps: [
            { text: 'produits agricoles', why: 'Les produits agricoles viennent des champs et des élevages.' },
            { text: 'flux', why: 'Les flux sont des circulations, pas les produits du sous-sol.' },
          ],
          indice: 'Ce sont les produits de départ, avant toute fabrication.',
          bulles: [
            'Relis la deuxième ligne : repère ce qui ouvre sur ce territoire.',
            'Cherche le nom des produits bruts qui servent à fabriquer.',
          ],
          quote: E_INSERTION,
          explain: 'L’exploitation de matières premières relie ces espaces au monde.',
          src: EDUSCOL,
        },
      ],
    },
  ],
};

// ——— Notion 2 : espaces agricoles de faible densité ———

const espacesAgricoles: Notion = {
  classe: '6e',
  id: 'g6-espaces-agricoles',
  title: 'Les espaces agricoles peu peuplés',
  hint: 'Compare : à qui vend-on la production, avec quels liens vers les villes et le monde ?',
  version: 2,
  guide: true,
  memo: [
    'Un espace agricole peu peuplé peut être riche, **compétitif** et relié au monde.',
    'Il peut aussi être fragile : une agriculture **vivrière**, peu productive, et des habitants moins nombreux.',
    'Le blé d’une grande plaine circule par des **flux** vers des villes et d’autres pays.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'À table : le travail humain est à l’origine des produits de ton assiette.',
      source: EDUSCOL,
      citation: E_TRAVAIL,
    },
  ],
  faits: [
    {
      q: 'Les espaces de faible densité à vocation agricole sont-ils tous pauvres ?',
      a: 'non : certains sont riches et intégrés aux dynamiques urbaines',
      wrong: [
        {
          label: 'oui : peu d’habitants veut toujours dire pauvreté',
          why: 'Faible densité ne signifie pas pauvreté : certains espaces sont riches et intégrés.',
        },
        {
          label: 'non : ils sont tous riches',
          why: 'D’autres espaces ruraux sont en déprise : les situations sont différentes.',
        },
        {
          label: 'oui : aucun n’est relié aux villes',
          why: 'Certains approvisionnent les espaces urbanisés et leur sont intégrés.',
        },
      ],
      gap: [
        'Certains espaces agricoles sont riches et ',
        ' aux dynamiques urbaines.',
        ['intégrés', 'intégré', 'integres'],
      ],
      choix: ['intégrés', 'étrangers', 'cachés', 'fermés'],
      indice: 'Compare une grande plaine à blé et un village qui manque d’eau.',
      bulles: [
        'Compare deux campagnes : une grande plaine à blé et un village isolé.',
        'Demande-toi quel lien les campagnes riches ont avec les villes.',
      ],
      quote: P_AGRICOLES,
      explain: 'Le programme distingue des espaces riches intégrés aux villes et des espaces en déprise.',
    },
    {
      q: 'Dans une grande région céréalière peu peuplée et compétitive, qu’est-ce qui accompagne la faible densité ?',
      a: 'une agriculture très efficace, qui produit beaucoup avec peu de personnes',
      wrong: [
        {
          label: 'l’absence totale d’agriculture',
          why: 'La région est céréalière : l’agriculture y est justement très présente.',
        },
        {
          label: 'une agriculture seulement vivrière',
          why: 'Une agriculture vivrière nourrit d’abord la famille : ici la production est compétitive.',
        },
        {
          label: 'une absence de liens avec le reste du monde',
          why: 'Ces territoires sont reliés au monde par des flux et un marché mondial.',
        },
      ],
      gap: [
        'Dans une grande région céréalière compétitive, la faible densité s’accompagne de l’',
        ' agricole.',
        ['efficacité', 'efficacite'],
      ],
      choix: ['efficacité', 'absence', 'interdiction', 'abandon'],
      indice: 'Imagine de grosses machines conduites par peu de personnes.',
      bulles: [
        'Imagine un immense champ de blé travaillé par une seule famille.',
        'Compte les personnes, puis observe la quantité récoltée.',
      ],
      quote: E_EFFICACITE,
      explain:
        'Peu de personnes peuvent produire beaucoup avec des moyens importants ; ce modèle est parfois critiqué.',
      src: EDUSCOL,
    },
    {
      q: 'Par quoi les grandes régions agricoles compétitives sont-elles reliées à leur pays et au monde ?',
      a: 'des flux liés à l’activité agricole',
      wrong: [
        {
          label: 'des frontières fermées',
          why: 'Des frontières fermées empêcheraient les échanges : ces régions sont reliées par des flux.',
        },
        {
          label: 'une absence de routes',
          why: 'Sans voies de transport, la production ne pourrait pas circuler.',
        },
        {
          label: 'la seule consommation des familles sur place',
          why: 'La consommation sur place correspond à une agriculture vivrière, pas à ces régions.',
        },
      ],
      gap: ['Les grandes régions agricoles sont reliées au monde par des ', ' liés à l’activité agricole.', ['flux']],
      choix: ['flux', 'frontières', 'déserts', 'reliefs'],
      indice: 'Pense aux trains et aux bateaux remplis de grain.',
      bulles: ['Suis un sac de blé du champ jusqu’à un autre pays.', 'Cherche le nom de ces circulations.'],
      quote: E_FLUX,
      explain: 'La production part vers les villes et vers l’étranger : ce sont des flux.',
      src: EDUSCOL,
    },
    {
      q: 'Dans un pays du « Sud », comment est l’agriculture d’un espace rural fragile ?',
      a: 'une agriculture peu productive qui sert d’abord à nourrir sur place',
      wrong: [
        {
          label: 'une production surtout destinée au marché mondial',
          why: 'Le marché mondial concerne les régions compétitives, pas une agriculture vivrière.',
        },
        {
          label: 'une agriculture très mécanisée et très riche',
          why: 'L’espace fragile se caractérise au contraire par une faible productivité.',
        },
        {
          label: 'une population qui augmente sans cesse grâce aux machines',
          why: 'Ces espaces fragiles connaissent souvent un déclin démographique.',
        },
      ],
      gap: [
        'Dans un espace rural fragile d’un pays du « Sud », l’agriculture est principalement ',
        '.',
        ['vivrière', 'vivriere'],
      ],
      choix: ['vivrière', 'industrielle', 'touristique', 'compétitive'],
      indice: 'Dans un village isolé, la récolte nourrit d’abord la famille.',
      bulles: [
        'Imagine une famille qui mange ce qu’elle cultive.',
        'Cherche une production faible, tournée d’abord vers l’alimentation.',
      ],
      quote: E_VIVRIERE,
      explain: 'Une agriculture vivrière sert d’abord à nourrir : elle produit peu à vendre.',
      src: EDUSCOL,
    },
    {
      q: 'Au sud du Mali, qu’est-ce qui peut fragiliser l’agriculture vivrière ?',
      a: 'des sécheresses marquées',
      wrong: [
        {
          label: 'la vente de blé dans le monde entier',
          why: 'Cette vente décrit les grandes régions compétitives, pas une agriculture vivrière.',
        },
        {
          label: 'un productivisme très poussé',
          why: 'Le productivisme concerne des agricultures très productives : ici, la production est faible.',
        },
        {
          label: 'la construction de résidences secondaires',
          why: 'L’exemple du Mali parle du manque d’eau, pas de maisons de vacances.',
        },
      ],
      gap: ['Au sud du Mali, des ', ' marquées fragilisent l’agriculture vivrière.', ['sécheresses', 'sécheresse']],
      choix: ['sécheresses', 'constructions', 'récoltes', 'exportations'],
      indice: 'Pense à ce qui manque aux plantes quand il ne pleut pas.',
      bulles: [
        'Observe le besoin des cultures : elles demandent de l’eau.',
        'Cherche le risque lié au manque de pluie.',
      ],
      quote: E_SECHERESSES,
      explain: 'Le manque d’eau pèse lourd quand on vit de ses propres cultures.',
      src: EDUSCOL,
    },
    {
      q: 'Qui peut suivre les cours mondiaux (les prix sur les marchés) des produits agricoles ?',
      a: 'des agriculteurs, en Amérique du Nord comme ailleurs',
      wrong: [
        {
          label: 'seulement les habitants des métropoles',
          why: 'Des agriculteurs, loin des villes, peuvent aussi suivre les prix.',
        },
        {
          label: 'personne, car ces prix sont secrets',
          why: 'Les cours se consultent, par exemple avec l’internet mobile.',
        },
        {
          label: 'uniquement les touristes',
          why: 'Les touristes visitent ; ce sont les producteurs qui suivent les prix de leurs produits.',
        },
      ],
      gap: [
        'Certains agriculteurs peuvent suivre les ',
        ' mondiaux, c’est-à-dire les prix des produits agricoles.',
        ['cours'],
      ],
      choix: ['cours', 'flux', 'ports', 'greniers'],
      indice: 'Un téléphone avec internet donne des nouvelles des marchés.',
      bulles: [
        'Imagine un agriculteur loin des villes avec un téléphone connecté.',
        'Pense à ceux qui vendent des récoltes : ils surveillent les prix.',
      ],
      quote: E_COURS,
      explain: 'Les cours sont les prix qui changent sur les marchés : ces campagnes sont insérées dans le monde.',
      src: EDUSCOL,
    },
    {
      q: 'Comment décrire les grands greniers agricoles d’Amérique du Nord et de Champagne ?',
      a: 'des espaces très largement et intensément mis en valeur',
      wrong: [
        {
          label: 'des espaces sans aucune activité humaine',
          why: 'Ce sont des greniers agricoles : l’activité y est très forte.',
        },
        {
          label: 'des espaces cultivés seulement pour nourrir les familles voisines',
          why: 'Un grenier agricole produit en grande quantité, bien au-delà des besoins locaux.',
        },
        {
          label: 'des espaces transformés en grandes forêts protégées',
          why: 'Ces espaces sont consacrés à l’agriculture, pas à une réserve forestière.',
        },
      ],
      gap: ['Les greniers agricoles sont des espaces intensément mis en ', '.', ['valeur']],
      choix: ['valeur', 'sommeil', 'danger', 'location'],
      indice: 'Un grenier sert à garder beaucoup de grain.',
      bulles: [
        'Pense au mot « grenier » : on y entasse de grandes récoltes.',
        'Cherche l’idée d’une terre fortement utilisée pour produire.',
      ],
      quote: E_GRENIERS,
      explain: 'On peut avoir peu d’habitants et une agriculture très intense.',
      src: EDUSCOL,
    },
  ],
  paires3: [
    ['Agriculture vivrière', 'Agriculture destinée d’abord à l’alimentation'],
    ['Céréalier', 'Exploitant agricole qui produit des céréales'],
    ['Flux', 'Circulation de produits entre territoires'],
  ],
  paires5: [
    ['Agriculture vivrière', 'Agriculture destinée d’abord à l’alimentation'],
    ['Céréalier', 'Exploitant agricole qui produit des céréales'],
    ['Pâturage', 'Terrain d’herbe qui nourrit le bétail sur place'],
    ['Déclin démographique', 'Baisse du nombre d’habitants'],
    ['Grenier agricole', 'Grande région intensément mise en valeur'],
  ],
  libres: [
    {
      q: 'Quel adjectif, commençant par « v », qualifie une agriculture destinée d’abord à l’alimentation ?',
      accepted: ecritures('vivrière', 'vivrier', 'agriculture vivrière', 'une agriculture vivrière'),
      traps: [
        { text: 'céréalière', why: 'Céréalière précise le produit, pas la destination.' },
        { text: 'urbaine', why: 'Urbaine veut dire « de la ville » : ce n’est pas la destination.' },
      ],
      indice: 'Pense au mot « vivres », la nourriture.',
      bulles: [
        'Pense au nom qui désigne la nourriture et commence par « v ».',
        'Transforme ce nom en adjectif pour une agriculture.',
      ],
      quote: C_VIVRIER,
      explain: 'Vivrier signifie « destiné à l’alimentation ».',
      src: 'cnrtl-vivrier',
    },
    {
      q: 'Quel nom désigne un exploitant agricole qui produit des céréales ?',
      accepted: ecritures(
        'un céréalier',
        'le céréalier',
        'une céréalière',
        'la céréalière',
        'un agriculteur céréalier',
        'une agricultrice céréalière',
        'un céréaliculteur',
        'le céréaliculteur',
        'une céréalicultrice',
        'la céréalicultrice',
      ),
      traps: [
        { text: 'éleveur', why: 'L’éleveur élève des animaux.' },
        { text: 'forestier', why: 'Le forestier travaille la forêt.' },
      ],
      indice: 'Le mot ressemble à « céréale ».',
      bulles: ['Pars du nom de la plante récoltée : le blé est une céréale.', 'Ajoute une fin de métier à ce mot.'],
      quote: C_CEREALIER,
      explain: 'Le céréalier cultive des céréales comme le blé.',
      src: 'cnrtl-cerealier',
    },
    {
      q: 'Comment appelle-t-on un terrain couvert d’herbe qui nourrit le bétail sur place ?',
      accepted: ecritures(
        'un pâturage',
        'le pâturage',
        'des pâturages',
        'les pâturages',
        'une pâture',
        'la pâture',
        'une prairie',
        'la prairie',
        'un pré',
        'le pré',
        'un herbage',
        'un alpage',
        'l’alpage',
        'un pacage',
        'le pacage',
      ),
      traps: [
        { text: 'oasis', why: 'Une oasis est un lieu de végétation dans un désert.' },
        { text: 'toundra', why: 'La toundra est une végétation de climat froid, pas un terrain réservé au bétail.' },
      ],
      indice: 'Pense au verbe « paître » : brouter l’herbe.',
      bulles: [
        'Imagine des vaches qui broutent dans un champ d’herbe.',
        'Cherche le nom de ce terrain réservé aux animaux.',
      ],
      quote: C_PATURAGE,
      explain: 'Le pâturage sert à nourrir les animaux là où l’herbe pousse.',
      src: 'cnrtl-paturage',
    },
  ],
  docs: [
    {
      title: 'Une exploitation d’une grande plaine',
      lines: [
        'Une seule famille cultive de très vastes champs de blé avec de grosses machines.',
        'Les voisins habitent à plusieurs kilomètres.',
        'La récolte part par le train vers un port ; l’agricultrice consulte les prix mondiaux sur son téléphone.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Le blé part par le train vers un port. Quel mot de géographie, commençant par « f », désigne ces circulations de marchandises ?',
          accepted: ecritures('les flux', 'un flux', 'le flux', 'des flux'),
          traps: [
            { text: 'densité', why: 'La densité compte des habitants sur une surface.' },
            { text: 'récolte', why: 'La récolte est ce que l’on ramasse, pas son déplacement.' },
          ],
          indice: 'Pense à ce qui coule ou circule d’un lieu à l’autre.',
          bulles: [
            'Relis la dernière ligne : suis le trajet du blé.',
            'Cherche le mot court qui désigne ce qui circule.',
          ],
          quote: E_FLUX,
          explain: 'Ces circulations sont des flux.',
          src: EDUSCOL,
        },
        {
          q: 'L’agricultrice cultive surtout du blé. Quel nom désigne une personne qui produit des céréales ?',
          accepted: ecritures(
            'une céréalière',
            'la céréalière',
            'un céréalier',
            'le céréalier',
            'une agricultrice céréalière',
            'un céréaliculteur',
            'le céréaliculteur',
            'une céréalicultrice',
            'la céréalicultrice',
          ),
          traps: [
            { text: 'éleveuse', why: 'Une éleveuse élève des animaux.' },
            { text: 'forestière', why: 'Une forestière travaille dans la forêt.' },
          ],
          indice: 'Le blé est une céréale.',
          bulles: [
            'Relis la première ligne : repère ce qui est cultivé.',
            'Ajoute une fin de métier au nom de cette famille de plantes.',
          ],
          quote: C_CEREALIER,
          explain: 'Elle produit des céréales.',
          src: 'cnrtl-cerealier',
        },
        {
          q: 'L’agricultrice consulte les prix mondiaux des produits agricoles. Quel autre nom, de cinq lettres, donne-t-on à ces prix ?',
          accepted: ecritures('les cours', 'le cours', 'des cours', 'les cours mondiaux', 'cours mondiaux'),
          traps: [
            { text: 'flux', why: 'Les flux sont des circulations, pas des prix.' },
            { text: 'récoltes', why: 'La récolte est le produit ramassé, pas son prix.' },
          ],
          indice: 'Ces prix montent et descendent sur les marchés.',
          bulles: [
            'Relis la fin du texte : repère ce qu’elle regarde sur son téléphone.',
            'Cherche le mot de cinq lettres pour les prix des marchés.',
          ],
          quote: E_COURS,
          explain: 'Les prix sur les marchés mondiaux sont les cours.',
          src: EDUSCOL,
        },
      ],
    },
    {
      title: 'Un village d’agriculteurs',
      lines: [
        'Les familles cultivent du mil (une céréale) pour se nourrir.',
        'Cette année, la pluie a longtemps manqué et la piste vers la ville est difficile.',
        'Plusieurs jeunes sont partis chercher du travail ailleurs.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Les familles cultivent d’abord pour manger. Quel adjectif, commençant par « v », qualifie cette agriculture ?',
          accepted: ecritures('vivrière', 'vivrier'),
          traps: [
            { text: 'céréalière', why: 'Le mil est une céréale. La question porte sur le but : se nourrir.' },
            { text: 'compétitive', why: 'Une agriculture compétitive vend beaucoup face à ses concurrents.' },
          ],
          indice: 'Pense au mot « vivres ».',
          bulles: [
            'Relis la première ligne : repère le but de la culture.',
            'Cherche l’adjectif d’une culture destinée à nourrir.',
          ],
          quote: C_VIVRIER,
          explain: 'Vivrier veut dire destiné à l’alimentation.',
          src: 'cnrtl-vivrier',
        },
        {
          q: 'La pluie a longtemps manqué. Quel nom désigne ce manque d’eau qui abîme les cultures ?',
          accepted: ecritures('la sécheresse', 'une sécheresse', 'des sécheresses', 'les sécheresses'),
          traps: [
            { text: 'inondation', why: 'Une inondation est un excès d’eau.' },
            { text: 'désert', why: 'Un désert est un type d’espace, pas un manque de pluie une année.' },
          ],
          indice: 'Pense à l’adjectif « sec ».',
          bulles: [
            'Relis la deuxième ligne : observe le problème venu du ciel.',
            'Cherche un nom formé sur le contraire de « mouillé ».',
          ],
          quote: E_SECHERESSES,
          explain: 'Une sécheresse fragilise l’agriculture vivrière.',
          src: EDUSCOL,
        },
        {
          q: 'Si le village perd des habitants, on parle d’un déclin … Écris l’adjectif qui concerne la population.',
          accepted: ecritures('démographique'),
          traps: [
            { text: 'économique', why: 'Cet adjectif concerne l’argent et les activités.' },
            { text: 'agricole', why: 'Cet adjectif concerne les cultures et les élevages.' },
          ],
          indice: 'L’adjectif commence par « démo », le peuple.',
          bulles: [
            'Relis la dernière ligne : repère ce qui diminue.',
            'Cherche l’adjectif qui parle du nombre d’habitants.',
          ],
          quote: E_VIVRIERE,
          explain: 'Une baisse de la population est un déclin démographique.',
          src: EDUSCOL,
        },
      ],
    },
    {
      title: 'Du champ à l’assiette',
      lines: [
        'À midi, un élève mange du pain, des lentilles et un yaourt.',
        'Derrière le blé, les lentilles et le lait, il y a des fermes.',
        'Beaucoup de ces fermes sont dans des campagnes peu peuplées.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Le blé, les lentilles et le lait sortent des fermes. Quel nom désigne cette activité de production ?',
          accepted: ecritures('l’agriculture', 'une agriculture'),
          traps: [
            { text: 'tourisme', why: 'Le tourisme accueille des visiteurs.' },
            { text: 'commerce', why: 'Le commerce vend les produits, il ne les fait pas pousser.' },
          ],
          indice: 'Pense au métier de la personne qui travaille dans une ferme.',
          bulles: [
            'Relis la deuxième ligne : repère le lieu de production.',
            'Cherche le nom de l’activité qui cultive et élève.',
          ],
          quote: E_TRAVAIL,
          explain: 'Le travail dans les fermes est à l’origine de ce repas.',
          src: EDUSCOL,
        },
      ],
    },
  ],
};

// ——— Notion 3 : habiter un espace rural ———

const habiterRural: Notion = {
  classe: '6e',
  id: 'g6-habiter-rural',
  title: 'Habiter un espace rural',
  hint: 'Pense à la densité, aux activités variées et aux liens avec la ville la plus proche.',
  version: 2,
  guide: true,
  memo: [
    'L’Insee classe les communes selon leur densité : l’**espace rural** réunit les communes rurales.',
    'On y trouve des champs, des usines, du **tourisme** et des trajets vers la ville.',
    'Un village qui gagne des maisons diffère d’un village en **déprise**, qui perd des habitants.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'Les campagnes ne sont jamais seulement agricoles.',
      source: EDUSCOL,
      citation: E_CAMPAGNES,
    },
  ],
  faits: [
    {
      q: 'Pour l’INSEE, quelles communes forment l’espace rural ?',
      a: 'les communes ni densément peuplées ni de densité intermédiaire',
      wrong: [
        {
          label: 'les seules communes sans habitants',
          why: 'Les communes rurales sont habitées.',
        },
        {
          label: 'les communes densément peuplées',
          why: 'Elles forment l’espace urbain, comme les communes de densité intermédiaire.',
        },
        {
          label: 'toutes les communes situées en montagne',
          why: 'La grille classe les communes selon la densité, pas selon le relief.',
        },
      ],
      gap: [
        'L’espace rural réunit les communes qui ne sont ni densément peuplées ni de densité ',
        '.',
        ['intermédiaire', 'intermediaire'],
      ],
      choix: ['intermédiaire', 'maximale', 'nulle', 'inconnue'],
      indice: 'L’Insee range les communes selon leur peuplement.',
      bulles: [
        'Compte les trois sortes de communes, de la plus peuplée à la moins peuplée.',
        'Repère les deux sortes qui forment les villes : elles ne sont pas rurales.',
      ],
      quote: I_GRILLE,
      explain: 'Les deux autres catégories forment l’espace urbain : les communes rurales forment l’espace rural.',
      src: GRILLE,
    },
    {
      q: 'Tous les espaces agricoles peu peuplés se ressemblent-ils ?',
      a: 'non : certains sont riches et liés aux villes, d’autres sont en déprise',
      wrong: [
        { label: 'oui : ils sont tous en déprise', why: 'Certains sont au contraire des espaces riches.' },
        {
          label: 'oui : ils sont tous riches et en croissance',
          why: 'Certains sont en déprise et en voie de désertification.',
        },
        {
          label: 'non : aucun d’eux n’a de lien avec les villes',
          why: 'Des espaces riches sont intégrés aux dynamiques urbaines.',
        },
      ],
      gap: ['Certains espaces ruraux perdent des habitants et des activités : ils sont en ', '.', ['déprise']],
      choix: ['déprise', 'croissance', 'ville', 'hausse'],
      indice: 'Compare un village qui grandit et un village qui se vide.',
      bulles: [
        'Compare un village qui gagne des habitants et un autre qui en perd.',
        'Cherche ce qui les distingue, surtout pour celui qui se vide.',
      ],
      quote: P_AGRICOLES,
      explain: 'La faible densité recouvre des situations opposées.',
    },
    {
      q: 'Les espaces ruraux sont-ils des espaces naturels, sans trace des sociétés ?',
      a: 'non : peu artificialisés et peu peuplés, ils portent la marque des sociétés',
      wrong: [
        {
          label: 'oui : personne ne les a jamais transformés',
          why: 'Champs, routes et villages montrent que les sociétés les transforment.',
        },
        {
          label: 'oui : ils sont tous couverts de forêts vierges',
          why: 'Les usages du sol y sont variés.',
        },
        {
          label: 'non : ils sont aussi bétonnés que les grandes villes',
          why: 'Ils sont au contraire faiblement artificialisés.',
        },
      ],
      gap: ['Même peu peuplés, les espaces ruraux ne sont pas pour autant des espaces ', '.', ['naturels']],
      choix: ['naturels', 'habités', 'français', 'cultivés'],
      indice: 'Observe les champs, les routes et les haies.',
      bulles: [
        'Regarde un paysage de campagne : repère champs, routes et maisons.',
        'Demande-toi si la nature seule a créé tout cela.',
      ],
      quote: I_ARTIFICIEL,
      explain: 'Les marques des sociétés y sont plus discrètes qu’en ville, mais bien présentes.',
      src: RURAL,
    },
    {
      q: 'Une campagne est-elle uniquement un espace agricole ?',
      a: 'non : elle n’est jamais seulement agricole',
      wrong: [
        {
          label: 'oui : on y fait seulement de l’agriculture',
          why: 'Industrie, tourisme et logement s’y trouvent aussi.',
        },
        {
          label: 'non : l’agriculture y a disparu partout',
          why: 'L’agriculture reste importante dans le rural.',
        },
        {
          label: 'oui : aucun habitant n’y travaille ailleurs',
          why: 'Des habitants de campagnes travaillent en ville.',
        },
      ],
      gap: ['Les campagnes ne sont jamais ', ' agricoles.', ['seulement', 'uniquement']],
      choix: ['seulement', 'du tout', 'encore', 'bientôt'],
      indice: 'Pense à une usine ou à un camping près d’un village.',
      bulles: [
        'Cherche d’autres activités près d’un village : usine, camping, magasin.',
        'Demande-toi si les champs suffisent à décrire la campagne.',
      ],
      quote: E_CAMPAGNES,
      explain: 'D’autres usages et activités se mêlent à l’agriculture.',
      src: EDUSCOL,
    },
    {
      q: 'Quel lien des espaces agricoles dynamiques peuvent-ils avoir avec les espaces urbanisés ?',
      a: 'ils les approvisionnent',
      wrong: [
        {
          label: 'ils n’ont aucun échange avec eux',
          why: 'Ces espaces agricoles sont intégrés aux espaces urbanisés.',
        },
        {
          label: 'ils les remplacent par des forêts',
          why: 'Le lien décrit est autre : ces campagnes fournissent des produits aux villes.',
        },
        {
          label: 'ils leur interdisent de s’étendre',
          why: 'Le lien décrit est l’approvisionnement, pas une interdiction.',
        },
      ],
      gap: ['Des espaces agricoles dynamiques ', ' les espaces urbanisés.', ['approvisionnent']],
      choix: ['approvisionnent', 'ignorent', 'remplacent', 'ferment'],
      indice: 'Suis les légumes d’une ferme jusqu’au marché de la ville.',
      bulles: [
        'Suis un cageot de légumes depuis la ferme jusqu’à la ville.',
        'Cherche le verbe qui veut dire fournir ce dont on a besoin.',
      ],
      quote: E_CONTRASTES,
      explain: 'La campagne et la ville sont reliées : la première fournit des produits à la seconde.',
      src: EDUSCOL,
    },
    {
      q: 'Quelles activités marquent fortement les espaces ruraux en France ?',
      a: 'l’agriculture et l’industrie',
      wrong: [
        {
          label: 'les services aux entreprises surtout',
          why: 'Les services aux entreprises sont surtout présents dans l’espace urbain.',
        },
        { label: 'l’agriculture seule', why: 'L’industrie marque aussi fortement les espaces ruraux.' },
        {
          label: 'les services aux entreprises et la pêche',
          why: 'Les deux secteurs attendus sont ceux des champs et des usines.',
        },
      ],
      gap: ['L’agriculture et l’', ' marquent fortement les espaces ruraux.', ['industrie']],
      choix: ['industrie', 'aviation', 'informatique', 'assurance'],
      indice: 'Pense aux champs et aux usines.',
      bulles: [
        'Imagine un trajet en campagne : observe les champs et les ateliers.',
        'Cherche les activités liées à ces lieux.',
      ],
      quote: I_ACTIVITES,
      explain: 'Ces deux secteurs d’activité caractérisent fortement le rural.',
      src: RURAL,
    },
  ],
  paires3: [
    ['Espace rural', 'Communes ni densément peuplées ni de densité intermédiaire'],
    ['Déprise', 'Recul des habitants et des activités'],
    ['Exode rural', 'Départ des campagnes vers les villes'],
  ],
  paires5: [
    ['Espace rural', 'Communes ni densément peuplées ni de densité intermédiaire'],
    ['Déprise', 'Recul des habitants et des activités'],
    ['Exode rural', 'Départ des campagnes vers les villes'],
    ['Tourisme', 'Activité très présente dans les campagnes éloignées de l’influence des villes'],
    ['Espace urbain', 'Communes densément peuplées ou de densité intermédiaire'],
  ],
  libres: [
    {
      q: 'Quel adjectif désigne l’espace des communes ni densément peuplées ni de densité intermédiaire ?',
      accepted: ecritures('rural', 'rurale', 'ruraux', 'rurales', 'un espace rural', 'l’espace rural'),
      traps: [
        { text: 'urbain', why: 'L’espace urbain réunit les communes densément peuplées ou de densité intermédiaire.' },
        { text: 'littoral', why: 'Littoral signifie « du bord de mer » : ce n’est pas la densité.' },
      ],
      indice: 'Pense à un paysage de champs et de villages.',
      bulles: ['Écarte les communes qui forment les villes.', 'Cherche l’adjectif qui qualifie la campagne.'],
      quote: I_GRILLE,
      explain: 'Ces communes sont les communes rurales : elles forment l’espace rural.',
      src: GRILLE,
    },
    {
      q: 'Quel nom, en deux mots, désigne le dépeuplement continu des campagnes au profit des villes ?',
      accepted: ecritures('l’exode rural', 'un exode rural'),
      traps: [
        { text: 'étalement urbain', why: 'L’étalement urbain est l’extension de la ville sur la campagne.' },
        { text: 'migration pendulaire', why: 'La migration pendulaire est un aller-retour quotidien.' },
      ],
      indice: 'Pense à un départ massif loin des champs.',
      bulles: [
        'Imagine des familles qui quittent les villages pour la ville.',
        'Associe un mot de grand départ à l’adjectif de la campagne.',
      ],
      quote: C_EXODE,
      explain: 'L’exode rural vide les campagnes vers les villes.',
      src: 'cnrtl-exode-rural',
    },
    {
      q: 'Quel secteur d’activité, lié aux séjours des visiteurs, est très présent dans le rural (un mot) ?',
      accepted: ecritures('le tourisme', 'un tourisme'),
      traps: [
        { text: 'recherche', why: 'La recherche se concentre plutôt dans l’urbain.' },
        { text: 'banque', why: 'Les services aux entreprises sont surtout dans l’urbain.' },
      ],
      indice: 'Pense aux hôtels et aux campings.',
      bulles: [
        'Imagine des visiteurs qui dorment à l’hôtel ou au camping.',
        'Cherche le nom de l’activité qui les accueille.',
      ],
      quote: I_TOURISME,
      explain: 'Le tourisme est très présent, notamment dans les campagnes éloignées de l’influence des villes.',
      src: RURAL,
    },
  ],
  docs: [
    {
      title: 'Deux villages',
      lines: [
        'Le village A est à 20 minutes d’une grande ville : on y construit des maisons et les habitants travaillent en ville.',
        'Le village B est très isolé : l’école a fermé et les habitants sont de moins en moins nombreux.',
        'Les deux villages comptent des champs et peu d’habitants au kilomètre carré.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Le village B perd des habitants et son école. Quel nom désigne ce recul d’un espace rural ?',
          accepted: ecritures(
            'la déprise',
            'une déprise',
            'en déprise',
            'le déclin',
            'un déclin',
            'la désertification',
            'une désertification',
            'le dépeuplement',
            'un dépeuplement',
          ),
          traps: [
            { text: 'croissance', why: 'La croissance est une hausse. Le village B perd des habitants.' },
            { text: 'étalement urbain', why: 'L’étalement urbain est l’extension d’une ville.' },
          ],
          indice: 'Ce mot dit que les habitants et les activités reculent.',
          bulles: [
            'Relis la ligne du village B : repère ce qui disparaît.',
            'Cherche le nom du recul des habitants et des activités.',
          ],
          quote: P_AGRICOLES,
          explain: 'Perdre habitants et services est un signe de déprise.',
        },
        {
          q: 'On compte les habitants au kilomètre carré dans les deux villages. Quel nom désigne cette mesure ?',
          accepted: ecritures('la densité', 'une densité', 'la densité de population'),
          traps: [
            { text: 'superficie', why: 'La superficie mesure la taille d’un territoire.' },
            { text: 'population', why: 'La population est le nombre total d’habitants.' },
          ],
          indice: 'On divise des habitants par une surface.',
          bulles: [
            'Relis la dernière ligne : repère ce que l’on compte, et sur quoi.',
            'Cherche le nom du nombre d’habitants par unité de surface.',
          ],
          quote: G_DENSITE,
          explain: 'Ce nombre d’habitants sur une surface est la densité.',
          src: 'geoconfluences-densite',
        },
        {
          q: 'Ces deux communes ne sont ni denses ni intermédiaires. Quel adjectif l’Insee leur donne-t-il ?',
          accepted: ecritures('rurales', 'rurale', 'rural', 'ruraux'),
          traps: [
            { text: 'urbaines', why: 'Les communes urbaines sont denses ou intermédiaires.' },
            { text: 'intermédiaires', why: 'Le texte de la question écarte cette sorte de communes.' },
          ],
          indice: 'C’est la troisième sorte de communes.',
          bulles: [
            'Compte les trois sortes de communes, puis écartes-en deux.',
            'Cherche l’adjectif de la campagne, au bon accord.',
          ],
          quote: I_GRILLE,
          explain: 'Les communes restantes sont les communes rurales.',
          src: GRILLE,
        },
      ],
    },
    {
      title: 'Un été à la montagne',
      lines: [
        'Une commune très peu dense accueille de nombreux randonneurs en été.',
        'Plusieurs maisons ne sont occupées que quelques semaines par an.',
        'Un éleveur y vit toute l’année et vend des fromages aux visiteurs.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Des randonneurs viennent passer l’été. Quelle activité, liée aux séjours des visiteurs, font-ils vivre ?',
          accepted: ecritures('le tourisme', 'un tourisme'),
          traps: [
            { text: 'agriculture', why: 'L’agriculture est le travail de l’éleveur.' },
            { text: 'industrie', why: 'L’industrie fabrique des produits dans des usines.' },
          ],
          indice: 'Pense aux vacances.',
          bulles: [
            'Relis la première ligne : repère qui vient en été.',
            'Cherche le nom de l’activité des voyages et des séjours.',
          ],
          quote: I_TOURISME,
          explain: 'Le tourisme est très présent dans le rural.',
          src: RURAL,
        },
        {
          q: 'Certaines maisons ne servent que quelques semaines par an. Comment appelle-t-on ces logements (deux mots) ?',
          accepted: ecritures(
            'des résidences secondaires',
            'les résidences secondaires',
            'une résidence secondaire',
            'la résidence secondaire',
            'des maisons secondaires',
            'une maison secondaire',
            'des maisons de vacances',
            'une maison de vacances',
            'des logements secondaires',
            'les logements secondaires',
            'un logement secondaire',
            'le logement secondaire',
          ),
          traps: [
            { text: 'résidences principales', why: 'La résidence principale sert toute l’année.' },
            { text: 'lotissements', why: 'Un lotissement est un groupe de maisons, occupé ou non.' },
          ],
          indice: 'Ce n’est pas le premier logement de la famille.',
          bulles: [
            'Relis la deuxième ligne : repère la durée d’occupation.',
            'Cherche le nom du logement qui s’ajoute au logement principal.',
          ],
          quote: I_SECONDAIRES,
          explain: 'Un logement occupé une partie de l’année est une résidence secondaire.',
          src: RURAL,
        },
        {
          q: 'L’éleveur travaille à la ferme. Avec l’industrie, quel secteur d’activité marque fortement le rural ?',
          accepted: ecritures('l’agriculture', 'une agriculture', 'le secteur agricole', 'agricole'),
          traps: [
            { text: 'tourisme', why: 'Le tourisme concerne les visiteurs.' },
            { text: 'industrie', why: 'L’industrie fabrique en usine. L’élevage se fait à la ferme.' },
          ],
          indice: 'C’est le secteur des champs et des fermes.',
          bulles: [
            'Relis la dernière ligne : repère le métier cité.',
            'Cherche le nom du secteur qui réunit cultures et élevages.',
          ],
          quote: I_ACTIVITES,
          explain: 'L’agriculture et l’industrie marquent fortement le rural.',
          src: RURAL,
        },
      ],
    },
  ],
};

// ——— Notion 4 : vocabulaire ———

const vocabulaire: Notion = {
  classe: '6e',
  id: 'g6-vocabulaire-faible-densite',
  title: 'Le vocabulaire des espaces peu peuplés',
  hint: 'Repère si le mot décrit un milieu, un mode de vie ou une activité.',
  version: 2,
  guide: true,
  memo: [
    'L’**écoumène** est l’espace habité ; une **oasis** offre de l’eau dans un désert **aride**.',
    'La **steppe** et la **toundra** sont des végétations, et le **pergélisol** est un sol gelé.',
    'Un peuple **nomade** n’a pas d’habitation fixe, à la différence d’un peuple **sédentaire**.',
  ],
  sens: [
    {
      type: 'histoire',
      text: 'Le mot « steppe » vient du russe : il est arrivé en français par l’anglais.',
      source: 'cnrtl-steppe',
      citation: S_STEPPE,
    },
  ],
  faits: [
    {
      q: 'Que désigne l’écoumène ?',
      a: 'l’espace habité par l’humanité',
      wrong: [
        { label: 'les seules terres désertes', why: 'C’est presque le contraire : l’écoumène est l’espace habité.' },
        { label: 'une forêt de climat froid', why: 'Une végétation froide a un autre nom, comme la toundra.' },
        { label: 'le nombre d’habitants par km²', why: 'Ce nombre est la densité.' },
      ],
      gap: ['L’', ' est l’espace habité par l’humanité.', ['écoumène', 'ecoumene', 'œkoumène', 'oekoumène']],
      indice: 'Pense à toutes les terres où vivent des personnes.',
      bulles: [
        'Regarde une carte du monde : repère où vivent des personnes.',
        'Regroupe tous ces lieux en une seule idée, liée à un mot savant.',
      ],
      quote: E_ECOUMENE,
      explain: 'L’écoumène s’étend aujourd’hui à presque toute la planète.',
      src: EDUSCOL,
    },
    {
      q: 'Quel mot qualifie un sol dépourvu d’humidité, sec ?',
      a: 'aride',
      wrong: [
        { label: 'vivrier', why: 'Vivrier signifie « destiné à l’alimentation ».' },
        { label: 'insulaire', why: 'Insulaire concerne les îles.' },
        { label: 'nomade', why: 'Nomade désigne un mode de vie sans habitation fixe.' },
      ],
      gap: ['Un terrain dépourvu d’humidité est un terrain ', '.', ['aride']],
      choix: ['aride', 'insulaire', 'nomade', 'vivrier'],
      indice: 'Ce mot décrit les déserts.',
      bulles: ['Imagine un sol où il ne pleut presque jamais.', 'Choisis l’adjectif qui veut dire sans humidité.'],
      quote: C_ARIDE,
      explain: 'L’aridité est une contrainte pour la culture et l’élevage.',
      src: 'cnrtl-aride',
    },
    {
      q: 'Qu’est-ce qu’une oasis ?',
      a: 'un endroit d’un désert où un point d’eau permet végétation et culture',
      wrong: [
        {
          label: 'un sol gelé en permanence',
          why: 'Un sol gelé en permanence est un pergélisol.',
        },
        { label: 'une île entourée d’eau salée', why: 'Une oasis est dans un désert, pas dans la mer.' },
        { label: 'une grande ville du désert sans eau', why: 'Une oasis existe grâce à l’eau.' },
      ],
      gap: ['Une ', ' est un endroit d’un désert avec de l’eau et de la végétation.', ['oasis']],
      indice: 'Pense à des palmiers autour d’un puits.',
      bulles: [
        'Imagine un puits et des palmiers au milieu du sable.',
        'Relie le désert, l’eau et les plantes dans un même lieu.',
      ],
      quote: C_OASIS,
      explain: 'Le point d’eau rend possible la culture dans un milieu sec.',
      src: 'cnrtl-oasis',
    },
    {
      q: 'Qu’est-ce que le pergélisol ?',
      a: 'un sol ou sous-sol gelé en permanence dans les régions froides',
      wrong: [
        { label: 'un sol très chaud et sec', why: 'C’est l’inverse : il est gelé.' },
        { label: 'un terrain d’herbe pour le bétail', why: 'Ce terrain s’appelle un pâturage.' },
        { label: 'un sol inondé chaque été par la mer', why: 'Le pergélisol est défini par le gel permanent.' },
      ],
      gap: ['Un sol gelé en permanence s’appelle le ', '.', ['pergélisol', 'permafrost', 'pergelisol', 'permagel']],
      indice: 'Ce sol reste très froid, même pendant l’été.',
      bulles: [
        'Imagine un sol qui reste dur et froid toute l’année.',
        'Relie ce froid qui dure au bon sens ou au bon nom.',
      ],
      quote: C_PERGELISOL,
      explain: 'Ce gel permanent est une contrainte pour construire et cultiver.',
      src: 'cnrtl-pergelisol',
    },
    {
      q: 'Que signifie nomade ?',
      a: 'qui n’a pas de demeure fixe',
      wrong: [
        { label: 'qui vit toujours au même endroit', why: 'Vivre au même endroit, c’est être sédentaire.' },
        { label: 'qui produit des céréales', why: 'Celui qui produit des céréales est un céréalier.' },
        { label: 'qui habite une île', why: 'Cela se dit insulaire.' },
      ],
      gap: ['Une personne ', ' n’a pas de demeure fixe.', ['nomade']],
      choix: ['nomade', 'sédentaire', 'insulaire', 'céréalière'],
      indice: 'Pense à des éleveurs qui déplacent leur tente.',
      bulles: ['Imagine une famille qui déplace sa tente avec ses troupeaux.', 'Observe ce qui arrive à son logement.'],
      quote: C_NOMADE,
      explain: 'Le nomadisme peut être une adaptation à de très fortes contraintes.',
      src: 'cnrtl-nomade',
    },
    {
      q: 'Quelle végétation de climat froid est faite surtout de mousses et de lichens ?',
      a: 'la toundra',
      wrong: [
        { label: 'la steppe', why: 'La steppe pousse sous un climat sec en été ou semi-aride (assez sec).' },
        { label: 'l’oasis', why: 'L’oasis est un lieu de végétation dans un désert.' },
        { label: 'la forêt dense', why: 'La forêt dense est faite de nombreux arbres.' },
      ],
      gap: ['Mousses, lichens et arbres nains forment la ', '.', ['toundra']],
      indice: 'Elle pousse près des pôles.',
      bulles: [
        'Imagine un sol froid avec seulement des plantes très basses.',
        'Cherche le nom de cette végétation des régions froides.',
      ],
      quote: C_TOUNDRA,
      explain: 'La toundra se trouve près du cercle polaire.',
      src: 'cnrtl-toundra',
    },
  ],
  paires3: [
    ['Aride', 'Sec, dépourvu d’humidité'],
    ['Oasis', 'Lieu de culture dans un désert grâce à l’eau'],
    ['Nomade', 'Sans demeure fixe'],
  ],
  paires5: [
    ['Écoumène', 'Terres habitées par l’humanité'],
    ['Steppe', 'Végétation en touffes espacées d’un climat sec'],
    ['Toundra', 'Végétation de climat froid, mousses et lichens'],
    ['Pergélisol', 'Sol gelé en permanence'],
    ['Insularité', 'Fait d’être formé d’îles'],
  ],
  libres: [
    {
      q: 'Quel mot désigne la végétation en touffes espacées des climats secs en été ou semi-arides (assez secs) ?',
      accepted: ecritures('la steppe', 'une steppe', 'les steppes'),
      traps: [
        { text: 'toundra', why: 'La toundra est une végétation de climat froid, près des pôles.' },
        { text: 'oasis', why: 'L’oasis est un lieu avec de l’eau dans un désert.' },
      ],
      indice: 'Pense aux grandes plaines d’herbes sèches d’Asie centrale.',
      bulles: [
        'Imagine de l’herbe en touffes sur une plaine sèche.',
        'Cherche le nom de cette végétation, venu du russe.',
      ],
      quote: C_STEPPE,
      explain: 'La steppe est une végétation de milieu sec.',
      src: 'cnrtl-steppe',
    },
    {
      q: 'Quel mot désigne l’espace habité par l’humanité (il commence par « é ») ?',
      accepted: ecritures('l’écoumène', 'un écoumène', 'l’œkoumène', 'l’oekoumène'),
      traps: [
        { text: 'élevage', why: 'L’élevage est l’art d’élever des animaux.' },
        { text: 'écosystème', why: 'Un écosystème réunit des êtres vivants et leur milieu.' },
      ],
      indice: 'C’est le nom savant des terres occupées par les humains.',
      bulles: ['Pense à toutes les terres où vivent les humains.', 'Cherche le mot savant qui commence par « é ».'],
      quote: E_ECOUMENE,
      explain: 'Presque toute la planète appartient aujourd’hui à l’écoumène.',
      src: EDUSCOL,
    },
    {
      q: 'Comment s’appelle le mode de vie des peuples qui se déplacent sans habitation fixe ?',
      accepted: ecritures('le nomadisme', 'un nomadisme'),
      traps: [
        { text: 'tourisme', why: 'Le tourisme est un voyage de loisir, pas un mode de vie sans habitation fixe.' },
        { text: 'sédentarisme', why: 'Être sédentaire, c’est au contraire rester au même endroit.' },
      ],
      indice: 'Pense à des familles qui déplacent leur campement.',
      bulles: ['Pense à l’adjectif qui qualifie ces peuples.', 'Transforme cet adjectif en nom de mode de vie.'],
      quote: E_NOMADISME,
      explain: 'Le nomadisme peut être une réponse à de très fortes contraintes.',
      src: EDUSCOL,
    },
  ],
  docs: [
    {
      title: 'Carnet d’un voyageur au désert',
      lines: [
        'Pendant des jours, le sol reste sec et les plantes sont rares.',
        'Puis apparaît un lieu avec un puits, des palmiers et des jardins.',
        'Des familles y vivent toute l’année et accueillent des éleveurs de passage, sans maison fixe.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Quel mot de géographie désigne le lieu avec le puits, les palmiers et les jardins ?',
          accepted: ecritures('une oasis', 'l’oasis'),
          traps: [
            { text: 'pergélisol', why: 'Le pergélisol est un sol gelé en permanence.' },
            { text: 'toundra', why: 'La toundra est une végétation de climat froid.' },
          ],
          indice: 'Pense à un point d’eau au milieu du sable.',
          bulles: [
            'Relis la deuxième ligne : repère l’eau et les cultures.',
            'Cherche le nom de ce lieu vert dans un désert.',
          ],
          quote: C_OASIS,
          explain: 'Un point d’eau permet la végétation et la culture.',
          src: 'cnrtl-oasis',
        },
        {
          q: 'Les éleveurs de passage n’ont pas de maison fixe. Quel adjectif, commençant par « n », les qualifie ?',
          accepted: ecritures('nomades', 'nomade'),
          traps: [
            { text: 'sédentaires', why: 'Les sédentaires restent au même endroit.' },
            { text: 'insulaires', why: 'Insulaire concerne les îles.' },
          ],
          indice: 'Ils se déplacent avec leurs animaux.',
          bulles: [
            'Relis la dernière ligne : repère comment vivent les éleveurs.',
            'Cherche l’adjectif d’un mode de vie en déplacement.',
          ],
          quote: C_NOMADE,
          explain: 'Sans demeure fixe, ils sont nomades.',
          src: 'cnrtl-nomade',
        },
        {
          q: 'Les familles restent au même endroit toute l’année. Quel adjectif s’oppose à « nomades » ?',
          accepted: ecritures('sédentaires', 'sédentaire'),
          traps: [
            { text: 'nomades', why: 'Les nomades se déplacent. Ces familles restent.' },
            { text: 'insulaires', why: 'Insulaire concerne les îles.' },
          ],
          indice: 'Pense à une famille qui garde la même maison.',
          bulles: ['Relis la dernière ligne : repère ceux qui ne partent pas.', 'Cherche le contraire de « nomade ».'],
          quote: C_SEDENTAIRE,
          explain: 'Le contraire de nomade est sédentaire.',
          src: 'cnrtl-nomade',
        },
        {
          q: 'Le sol reste sec pendant des jours. Quel adjectif de géographie, commençant par « a », le qualifie ?',
          accepted: ecritures('aride', 'arides'),
          traps: [
            { text: 'agricole', why: 'Agricole concerne les cultures et les élevages.' },
            { text: 'artificialisé', why: 'Un sol artificialisé a été transformé, par exemple bétonné.' },
          ],
          indice: 'C’est le mot des déserts sans humidité.',
          bulles: [
            'Relis la première ligne : observe l’état du sol.',
            'Cherche l’adjectif qui veut dire sans humidité.',
          ],
          quote: C_ARIDE,
          explain: 'Un sol dépourvu d’humidité est aride.',
          src: 'cnrtl-aride',
        },
      ],
    },
    {
      title: 'Carnet d’une scientifique près du pôle',
      lines: [
        'Le sol dégèle un peu en surface en été, mais reste gelé plus bas toute l’année.',
        'Seuls des mousses, des lichens et de petits arbres poussent.',
        'Des villages sont installés malgré le froid.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Comment appelle-t-on le sol qui reste gelé en profondeur toute l’année ?',
          accepted: ecritures(
            'le pergélisol',
            'un pergélisol',
            'le permafrost',
            'un permafrost',
            'le permagel',
            'un permagel',
          ),
          traps: [
            { text: 'steppe', why: 'La steppe est une végétation de climat sec.' },
            { text: 'toundra', why: 'La toundra désigne les plantes, pas le sol gelé.' },
          ],
          indice: 'Ce sol reste froid même pendant l’été.',
          bulles: [
            'Relis la première ligne : repère ce qui dure toute l’année.',
            'Cherche le nom d’un sol gelé en permanence.',
          ],
          quote: C_PERGELISOL,
          explain: 'Un sol gelé en permanence est un pergélisol.',
          src: 'cnrtl-pergelisol',
        },
        {
          q: 'Mousses, lichens et petits arbres forment une végétation de climat froid. Quel est son nom ?',
          accepted: ecritures('la toundra', 'une toundra'),
          traps: [
            { text: 'steppe', why: 'La steppe pousse sous un climat sec.' },
            { text: 'oasis', why: 'Une oasis est un lieu avec de l’eau dans un désert.' },
          ],
          indice: 'Cette végétation basse pousse près des pôles.',
          bulles: [
            'Relis la deuxième ligne : observe les plantes citées.',
            'Cherche le nom de la végétation des régions froides.',
          ],
          quote: C_TOUNDRA,
          explain: 'Ces plantes forment la toundra.',
          src: 'cnrtl-toundra',
        },
        {
          q: 'Des villages prouvent que ce lieu est habité. Quel mot désigne tout l’espace habité par l’humanité ?',
          accepted: ecritures('l’écoumène', 'un écoumène', 'l’œkoumène', 'l’oekoumène'),
          traps: [
            { text: 'écosystème', why: 'Un écosystème réunit des êtres vivants et leur milieu.' },
            { text: 'pergélisol', why: 'Le pergélisol est un sol gelé.' },
          ],
          indice: 'Le mot savant commence par « é ».',
          bulles: [
            'Relis la dernière ligne : repère la présence des habitants.',
            'Cherche le nom de l’ensemble des terres habitées.',
          ],
          quote: E_ECOUMENE,
          explain: 'L’écoumène est l’espace habité par l’humanité.',
          src: EDUSCOL,
        },
      ],
    },
  ],
};

export const NOTIONS: readonly Notion[] = [fortesContraintes, espacesAgricoles, habiterRural, vocabulaire];
export const SKILLS: readonly Skill[] = NOTIONS.map((n) => notion(n));
