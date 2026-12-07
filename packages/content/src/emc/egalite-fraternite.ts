import type { Skill } from '../types.ts';
import { notion, SOURCE, type Citation, type DocQuestion, type Fait, type Libre, type Notion } from './kit.ts';

/**
 * 5e, « Égalité, fraternité et solidarité » (lot em-5e-01). Chaque fait cite le programme d'EMC du 13 juin 2024
 * (registre `emc-2024`) avec sa citation exacte. Les notions de risques sociaux, de Sécurité sociale et de risques
 * environnementaux, inscrites au programme, forment une notion à part. Les textes à lire du niveau 5 sont écrits
 * pour l'exercice.
 */

const PROGRAMME =
  'Programme d’enseignement moral et civique (13 juin 2024), classe de 5e : « Égalité, fraternité et solidarité »';
const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de 5e.';

type Wrong = readonly [label: string, why: string];
const wrongs = (list: readonly Wrong[]) => list.map(([label, why]) => ({ label, why }));

/** Fait cité : citation, question et réponse, trois erreurs, phrase à trou, explication. */
const fait = (
  quote: string,
  [q, a]: readonly [string, string],
  wrong: readonly [Wrong, Wrong, Wrong],
  gap: Fait['gap'],
  explain: string,
): Fait => ({ quote, q, a, wrong: wrongs(wrong), gap, explain });

/** Fait exigeant : non proposé au niveau 1. */
const expert = (f: Fait): Fait => ({ ...f, avance: true });

const libre = (
  quote: string,
  q: string,
  accepted: readonly string[],
  traps: readonly Wrong[],
  explain: string,
): Libre => ({ quote, q, accepted, traps: traps.map(([text, why]) => ({ text, why })), explain });

const lecture = (
  quote: string,
  q: string,
  a: string,
  wrong: readonly [Wrong, Wrong, Wrong],
  explain: string,
): DocQuestion => ({ quote, q, a, wrong: wrongs(wrong), explain });

/** Explication guidée d'une question (docs/contenus/README.md §3) ; la seconde sert au texte à trous. */
const avec = <T extends Fait | Libre>(c: T, etapes: Citation['etapes'], trou?: Fait['trou']): T => ({
  ...c,
  etapes,
  ...(trou ? { trou } : {}),
});

// ——— Citations exactes employées plusieurs fois ———

const PRINCIPE =
  'L’égalité entre les femmes et les hommes est un principe fondamental de la République française, garanti par la Constitution';
const PREAMBULE = 'La loi garantit à la femme, dans tous les domaines, des droits égaux à ceux de l’homme.';
const COMBATS =
  'droit de vote des femmes en 1944, droit d’exercer une profession sans autorisation du mari en 1965, loi sur l’interruption volontaire de grossesse (IVG) en 1975, loi sur l’autorité parentale conjointe en 1987, loi sur la parité en 2000';
const PARITE = 'comment on passe de l’égalité en droits à un égal accès aux mandats politiques';
const DEMEURENT =
  'de nombreuses inégalités demeurent et les violences sexistes et sexuelles persistent, qui nécessitent l’action des pouvoirs publics et de la société civile';
const ODD5 = 'c’est aussi un objectif de développement durable (ODD5)';

const DELIT = 'la discrimination est un délit qui contrevient au principe d’égalité';
const CODE_PENAL =
  'Le Code pénal définit la discrimination comme « toute distinction opérée entre les personnes physiques »';
const MECANISMES =
  'à la racine des agissements discriminatoires se trouvent des mécanismes d’exclusion (stéréotypes, préjugés, etc.) qui réduisent l’identité d’un individu à son appartenance à un groupe que l’on stigmatise';
const PUNIS = 'On retrouve ces stéréotypes dans le racisme, l’antisémitisme et la xénophobie, punis par la loi';
const HARCELEMENT = 'depuis 2022, le harcèlement scolaire est reconnu comme un délit';
const LOI_2008 = 'la loi du 27 mai 2008 punissant les discriminations';
const DEFENSEUR = 'Travailler à partir de situations ayant donné lieu à l’intervention du Défenseur des droits';
const INCLUSION = 'l’inclusion scolaire de tous les enfants sans aucune distinction';
const LOI_2005 =
  'loi du 11 février 2005 « Pour l’égalité des droits et des chances, la participation et la citoyenneté des personnes handicapées »';

const SOLIDARITE =
  'Le principe de solidarité signifie que la Nation assure aux individus libres et égaux en droit une protection';
const UNION =
  'Au nom de ce principe, lié à l’idéal de fraternité, l’État, les collectivités territoriales et la société civile (associations) unissent leurs forces pour réduire les inégalités';
const FRATERNITE =
  'La fraternité suppose de considérer l’autre comme son égal et d’estimer qu’il est du devoir de chacun de venir en aide aux autres en cas de nécessité';
const IMPOT =
  'l’impôt traduit la participation des citoyennes et des citoyens à la solidarité nationale (impôts directs et indirects)';
const MONDE = 'à l’échelle mondiale (institutions internationales et ONG)';
const EUROPE = 'la solidarité s’exerce également à l’échelle de l’Union européenne';
const ECOLE = 'son ambition de réduire les inégalités en donnant à tous accès à la connaissance';

const RISQUES_SOCIAUX =
  'les risques sociaux (maladie, accident, invalidité, grossesse non désirée, perte d’emploi, perte d’autonomie liée à l’âge) sont tous les événements auxquels les individus risquent de ne pouvoir faire face avec leurs seules ressources';
const SECU = 'La Sécurité sociale et le système public de santé participent de la solidarité nationale';
const CIDE_SANTE =
  'le droit international garantit aux enfants le droit à la santé et à la sécurité sociale (art. 24 à 26 CIDE)';
const ENVIRONNEMENT =
  'les risques environnementaux (pollutions, incendies, catastrophes naturelles liées ou non au changement climatique) nécessitent la mobilisation de moyens à toutes les échelles';
const MOYENS =
  'pour la prévention, la mise en sécurité des personnes, l’aide aux victimes et la reconstruction (loi du 13 août 2004)';
const CIVILE = 'montrer que la sécurité civile est l’affaire de tous et souligner l’importance de la prévention';
const ODD3 =
  'L’ODD 3 « Bonne santé et bien-être » constitue un point d’entrée pour expliquer une politique de prévention en matière de santé publique';
const CATASTROPHE =
  'tant par l’intervention des forces de sécurité intérieure (sécurité civile, police et gendarmerie) que par la mobilisation des services de l’État';

const ASSOCIATIONS = 'Montrer la contribution des associations à la solidarité';
const RECONNAISSANCE = 'leur reconnaissance par l’État (intérêt public, exonération fiscale)';
const SANG = 'Sensibiliser au don de sang, acte de citoyenneté et de solidarité';
const CADETS = 'S’appuyer sur le dispositif des cadets de la sécurité civile';
const JEUNES = 'appui sur les élèves élus au conseil départemental, conseils municipaux de jeunes';
const PARCOURS = 'engagement au sein d’institutions et d’associations ou pour la Nation (service civique';

// ——— Notion 1 : l'égalité entre les femmes et les hommes ———

const egaliteFemmesHommes: Notion = {
  id: 'em5-egalite-femmes-hommes',
  version: 2,
  guide: true,
  title: 'L’égalité entre les femmes et les hommes : droits, parité, combats',
  hint: 'Repense au mémo : ce que garantit la Constitution, comment les droits ont été conquis et ce qui reste à faire.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'L’égalité entre les femmes et les hommes est un principe garanti par la **Constitution** : c’est l’**égalité en droit**.',
    'Des combats l’ont construite : vote en 1944, métier sans accord du mari en 1965, **IVG** en 1975, **autorité parentale** partagée en 1987, **parité** en 2000.',
    'Des inégalités et des **violences sexistes et sexuelles** persistent : par exemple, un **stéréotype** peut freiner le choix d’un métier.',
  ],
  sens: [
    {
      type: 'histoire',
      text: 'Le droit de vote des femmes, en 1944, fait partie des combats pour l’égalité des droits.',
      source: SOURCE,
      citation:
        'droit de vote des femmes en 1944, droit d’exercer une profession sans autorisation du mari en 1965, loi sur l’interruption volontaire de grossesse (IVG) en 1975, loi sur l’autorité parentale conjointe en 1987, loi sur la parité en 2000), montrer que l’égalité des droits entre les femmes et les hommes est le résultat de combats',
    },
  ],
  faits: [
    avec(
      fait(
        PRINCIPE,
        [
          'Quel texte garantit l’égalité entre les femmes et les hommes, principe fondamental de la République ?',
          'la Constitution',
        ],
        [
          ['le règlement intérieur de chaque collège', 'Un règlement intérieur ne vaut que dans un établissement.'],
          ['aucun texte : c’est seulement une habitude', 'Ce principe est écrit et garanti par un texte fondamental.'],
          ['une affiche de campagne électorale', 'Une affiche ne garantit aucun droit.'],
        ],
        [
          'L’égalité femmes-hommes est garantie par le texte au sommet des règles : la ',
          '.',
          ['Constitution', 'constitution'],
        ],
        'La Constitution est au sommet des règles : elle garantit ce principe.',
      ),
      [
        'Cherche le texte placé au sommet des règles du pays.',
        'Compare : un règlement ne vaut que dans un lieu. Ce texte vaut pour tout le pays.',
      ],
    ),
    avec(
      fait(
        PREAMBULE,
        [
          'D’après le préambule de 1946, dans quels domaines la loi garantit-elle à la femme des droits égaux à ceux de l’homme ?',
          'dans tous les domaines',
        ],
        [
          ['seulement dans le domaine du vote', 'Le texte ne se limite pas au vote.'],
          ['seulement à l’intérieur de la famille', 'La famille n’est qu’un des domaines concernés.'],
          ['seulement au travail', 'Le travail est concerné, mais pas lui seul.'],
        ],
        [
          'La loi garantit à la femme, dans tous les ',
          ', des droits égaux à ceux de l’homme.',
          ['domaines', 'domaine'],
        ],
        'Le préambule de 1946 ne fait aucune exception : tous les domaines.',
      ),
      [
        'Pense à la phrase du préambule de 1946 sur la femme.',
        'Vérifie si le texte fait une exception. Vote, travail, famille : il n’en oublie aucun.',
      ],
    ),
    avec(
      fait(
        COMBATS,
        ['En quelle année les femmes obtiennent-elles le droit de vote en France ?', '1944'],
        [
          ['1965', '1965 est l’année où une femme peut exercer un métier sans autorisation de son mari.'],
          ['2000', '2000 est l’année de la loi sur la parité.'],
          ['1975', '1975 est l’année de la loi sur l’IVG.'],
        ],
        ['Les femmes obtiennent le droit de vote en ', '.', ['1944']],
        '1944 ouvre la série : les autres droits cités viennent après (1965, 1975, 1987, 2000).',
      ),
      [
        'Place les grandes dates dans l’ordre, de la plus ancienne à la plus récente.',
        'Cherche le premier combat gagné de la série : le droit d’élire. Il précède les autres.',
      ],
    ),
    avec(
      fait(
        COMBATS,
        [
          'Quel droit les femmes mariées obtiennent-elles en 1965 ?',
          'exercer une profession sans autorisation du mari',
        ],
        [
          ['voter pour la première fois', 'Le droit de vote date de 1944.'],
          ['accéder à la parité en politique', 'La loi sur la parité date de 2000.'],
          ['partager l’autorité parentale', 'La loi sur l’autorité parentale conjointe date de 1987.'],
        ],
        [
          'En 1965, une femme peut exercer une profession sans ',
          ' de son mari.',
          [
            'autorisation',
            'l’autorisation',
            'permission',
            'la permission',
            'accord',
            'l’accord',
            'consentement',
            'le consentement',
            'approbation',
            'l’approbation',
            'aval',
            'l’aval',
          ],
        ],
        'Depuis 1965, l’accord du mari n’est plus nécessaire pour travailler.',
      ),
      [
        'Rappelle-toi ce qui change en 1965 pour les femmes mariées.',
        'Demande-toi de qui elle devait obtenir l’accord avant 1965. Puis cherche ce qui change.',
      ],
    ),
    avec(
      expert(
        fait(
          COMBATS,
          ['Sur quoi porte la loi votée en 1987 ?', 'l’autorité parentale conjointe'],
          [
            ['le droit de vote des femmes', 'Ce droit date de 1944.'],
            ['la parité en politique', 'La parité fait l’objet d’une loi en 2000.'],
            ['l’interruption volontaire de grossesse', 'La loi sur l’IVG date de 1975.'],
          ],
          ['La loi de 1987 porte sur l’autorité ', ' conjointe.', ['parentale']],
          'En 1987, la loi concerne l’autorité parentale exercée ensemble.',
        ),
      ),
      [
        'Range les grands combats par date, puis trouve celui de 1987.',
        'Associe 1987 à la famille : les deux parents peuvent exercer cette autorité ensemble.',
      ],
    ),
    avec(
      fait(
        PARITE,
        ['La loi sur la parité de 2000 vise un égal accès des femmes et des hommes à quoi ?', 'aux mandats politiques'],
        [
          ['aux transports en commun', 'La parité dont il est question concerne la vie politique.'],
          ['aux vacances scolaires', 'Les vacances ne sont pas l’objet de cette loi.'],
          ['au permis de conduire', 'La loi vise les fonctions auxquelles on est élu.'],
        ],
        [
          'La loi sur la parité vise un égal accès aux ',
          ' politiques, par exemple ceux des élus.',
          ['mandats', 'fonctions', 'postes'],
        ],
        'Avoir les mêmes droits ne suffit pas toujours : la parité vise un égal accès réel aux mandats politiques.',
      ),
      [
        'Rappelle-toi dans quel domaine agit la loi de 2000.',
        'Distingue le droit écrit et la réalité. La parité vise un égal accès, par exemple pour les élus.',
      ],
      [
        'Pense aux charges confiées par une élection, comme celle de député.',
        'Cherche le nom d’une charge confiée par les électeurs. Écris-le au pluriel.',
      ],
    ),
    avec(
      fait(
        DEMEURENT,
        [
          'Qui doit agir contre les inégalités et les violences sexistes qui persistent ?',
          'les pouvoirs publics et la société civile',
        ],
        [
          ['les victimes seulement', 'Les victimes ne doivent pas rester seules : l’action est collective.'],
          ['personne, car l’égalité est déjà complète', 'De nombreuses inégalités demeurent.'],
          ['uniquement les élèves d’un collège', 'L’action dépasse largement un établissement.'],
        ],
        [
          'Contre les inégalités qui demeurent, il faut l’action des pouvoirs publics et de la société ',
          '.',
          ['civile'],
        ],
        'Les pouvoirs publics et la société civile doivent agir.',
      ),
      [
        'Demande-toi qui peut agir pour toute la société.',
        'Pense à l’État et aux associations. Un problème collectif demande une action collective.',
      ],
      [
        'Complète le nom des citoyens organisés en dehors de l’État.',
        'Pense à l’expression « la société … ». Les associations en font partie.',
      ],
    ),
    avec(
      expert(
        fait(
          ODD5,
          [
            'Sur le plan international, l’égalité entre les femmes et les hommes correspond à quel objectif de développement durable ?',
            'l’ODD 5',
          ],
          [
            ['l’ODD 3', 'L’ODD 3 porte sur la bonne santé et le bien-être.'],
            ['aucun objectif', 'L’égalité femmes-hommes fait partie des objectifs de développement durable.'],
            [
              'le service civique',
              'Le service civique est une forme d’engagement, pas un objectif de développement durable.',
            ],
          ],
          ['L’égalité femmes-hommes est un objectif de développement ', ' (ODD 5).', ['durable']],
          'L’égalité entre les femmes et les hommes est l’objectif numéro 5.',
        ),
      ),
      [
        'Repère le numéro de l’objectif consacré à l’égalité entre les sexes.',
        'Distingue-le de l’objectif 3, qui parle de santé. Rappelle-toi le numéro appris avec l’égalité femmes-hommes.',
      ],
      [
        'Pense au « D » répété dans les trois lettres ODD.',
        'Complète l’expression « développement … » : un progrès qui pense aussi à l’avenir.',
      ],
    ),
  ],
  paires3: [
    ['1944', 'Droit de vote des femmes'],
    ['1975', 'Loi sur l’IVG'],
    ['2000', 'Loi sur la parité'],
  ],
  paires5: [
    ['1944', 'Droit de vote des femmes'],
    ['1965', 'Profession sans autorisation du mari'],
    ['1975', 'Loi sur l’IVG'],
    ['1987', 'Autorité parentale conjointe'],
    ['2000', 'Loi sur la parité'],
  ],
  libres: [
    avec(
      libre(
        PARITE,
        'comment appelle-t-on le principe d’un égal accès des femmes et des hommes aux mandats politiques ?',
        ['parité', 'la parité', 'parite', 'la parite'],
        [
          ['mixité', 'La mixité réunit filles et garçons ; la parité vise un égal accès, ici aux mandats.'],
          ['majorité', 'La majorité désigne un âge ou le plus grand nombre de voix.'],
        ],
        'La parité organise un égal accès aux mandats politiques.',
      ),
      [
        'Pense au nom du partage égal des places entre femmes et hommes élus.',
        'Écarte « mixité » : elle réunit filles et garçons. Cherche le mot pour des places partagées à égalité.',
      ],
    ),
    avec(
      libre(
        COMBATS,
        'en quelle année une loi établit-elle la parité ? (en chiffres)',
        ['2000', 'en 2000', 'l’an 2000', 'an 2000'],
        [
          ['1944', '1944 est l’année du droit de vote des femmes.'],
          ['1987', '1987 concerne l’autorité parentale conjointe.'],
        ],
        'La loi sur la parité date de 2000.',
      ),
      [
        'Range les lois dans l’ordre : vote, métier, IVG, autorité parentale, puis celle-ci.',
        'Cherche la date la plus récente de la série. Écris quatre chiffres.',
      ],
    ),
    avec(
      libre(
        PRINCIPE,
        'quel texte fondamental de la République garantit l’égalité entre les femmes et les hommes ?',
        [
          'la Constitution',
          'Constitution',
          'la Constitution française',
          'la Constitution de 1958',
          'le préambule de la Constitution de 1946',
          'la Constitution de 1946',
        ],
        [
          ['le Code de la route', 'Le Code de la route règle la circulation.'],
          ['le règlement intérieur', 'Il ne s’applique qu’à un établissement.'],
        ],
        'C’est la Constitution qui garantit ce principe.',
      ),
      [
        'Pense au texte placé au sommet des règles du pays.',
        'Écarte le règlement du collège : il ne vaut pas pour toute la France.',
      ],
    ),
  ],
  docs: [
    {
      title: 'Une frise au CDI',
      lines: [
        'Des élèves préparent une frise sur les droits des femmes en France.',
        'Première carte : en 1944, les femmes peuvent enfin voter.',
        'Deuxième carte : en 1965, une épouse peut travailler sans l’accord de son mari.',
        'Dernière carte : en 2000, une loi vise un égal accès aux mandats politiques.',
      ],
      qs: [
        avec(
          libre(
            COMBATS,
            'Écris le nom du principe visé par la loi de la dernière carte.',
            ['parité', 'la parité', 'parite', 'la parite'],
            [
              ['mixité', 'La mixité réunit filles et garçons ; ici, la loi vise un égal accès.'],
              ['majorité', 'La majorité désigne un âge ou le plus grand nombre de voix.'],
            ],
            'La loi de 2000 porte sur la parité.',
          ),
          [
            'Relis la dernière carte : repère ce qui doit être égal.',
            'Cherche le mot pour un égal accès des femmes et des hommes aux mandats.',
          ],
        ),
        avec(
          libre(
            COMBATS,
            'Une carte manque pour 1975. Écris le sigle ou le nom du droit voté.',
            [
              'IVG',
              'l’IVG',
              'interruption volontaire de grossesse',
              'l’interruption volontaire de grossesse',
              'avortement',
              'l’avortement',
            ],
            [
              ['vote', 'Le droit de vote est déjà sur la première carte.'],
              ['parité', 'La parité date de 2000.'],
            ],
            'En 1975, la loi porte sur l’interruption volontaire de grossesse.',
          ),
          [
            'Rappelle-toi la loi de 1975, citée dans les combats.',
            'Pense à une loi sur la grossesse. Son sigle a trois lettres.',
          ],
        ),
        avec(
          libre(
            COMBATS,
            'Une carte manque pour 1987 : « autorité … conjointe ». Écris le mot absent.',
            ['parentale'],
            [
              ['politique', 'La loi de 1987 concerne la famille, pas les élus.'],
              ['maritale', 'Cette autorité porte sur les enfants, pas sur l’épouse.'],
            ],
            'En 1987, la loi porte sur l’autorité parentale conjointe.',
          ),
          [
            'Pense aux personnes qui exercent cette autorité sur un enfant.',
            'Cherche l’adjectif formé sur le mot « parent ».',
          ],
        ),
      ],
    },
    {
      title: 'Le forum des métiers',
      lines: [
        'Au forum des métiers, Nora s’intéresse à la mécanique.',
        'Un visiteur lui dit que ce métier « n’est pas pour les filles ».',
        'La professeure rappelle que la loi garantit des droits égaux.',
        'Elle propose d’inviter une mécanicienne à témoigner.',
      ],
      qs: [
        avec(
          libre(
            'Travailler avec les élèves sur les stéréotypes de genre à l’école',
            'Écris le nom de l’idée toute faite que répète le visiteur.',
            [
              'stéréotype',
              'un stéréotype',
              'stéréotype de genre',
              'un stéréotype de genre',
              'stereotype',
              'préjugé',
              'un préjugé',
              'prejuge',
              'cliché',
              'un cliché',
            ],
            [
              ['discrimination', 'La discrimination est un traitement ; ici, on cherche l’idée dite par le visiteur.'],
              ['parité', 'La parité vise au contraire un égal accès.'],
            ],
            'Attribuer un métier selon le sexe, c’est un stéréotype de genre.',
          ),
          [
            'Relis la phrase du visiteur : parle-t-il de Nora ou de toutes les filles ?',
            'Cherche le mot pour une image figée sur un groupe de personnes.',
          ],
        ),
        avec(
          libre(
            PRINCIPE,
            'La professeure parle de droits égaux. Quel texte, au sommet des règles, les garantit ?',
            [
              'Constitution',
              'la Constitution',
              'le préambule de la Constitution de 1946',
              'la Constitution de 1958',
              'la Constitution française',
            ],
            [
              ['le règlement intérieur', 'Il ne vaut que dans un établissement.'],
              ['le Code de la route', 'Il règle la circulation.'],
            ],
            'La Constitution garantit l’égalité entre les femmes et les hommes.',
          ),
          [
            'Pense au texte le plus élevé des règles du pays.',
            'Écarte le règlement du collège. Cherche le texte fondamental de la République.',
          ],
        ),
        avec(
          libre(
            ODD5,
            'L’égalité que défend la professeure est aussi un objectif de développement durable. Écris son numéro.',
            ['5', 'cinq', 'ODD 5', 'ODD5', 'numéro 5'],
            [
              ['3', 'L’objectif 3 porte sur la santé.'],
              ['1944', 'C’est la date du droit de vote, pas un numéro d’objectif.'],
            ],
            'L’égalité femmes-hommes est l’ODD 5.',
          ),
          [
            'Pense aux objectifs de développement durable, appelés ODD.',
            'Écarte le numéro 3, consacré à la santé. Écris un seul chiffre.',
          ],
        ),
      ],
    },
  ],
};

// ——— Notion 2 : les discriminations ———

const discriminations: Notion = {
  id: 'em5-discriminations',
  version: 2,
  guide: true,
  title: 'Les discriminations : les reconnaître, connaître le droit',
  hint: 'Repense au mémo : une discrimination traite des personnes différemment selon un critère, et la loi intervient.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'Une **discrimination** est un **délit** : on traite des personnes différemment à cause de leur origine, de leur sexe ou de leur handicap.',
    'Elle naît souvent de **stéréotypes** et de **préjugés** ; le **racisme**, l’**antisémitisme** et la **xénophobie** sont punis par la loi.',
    'Le **harcèlement scolaire** est un délit depuis 2022 ; l’**inclusion** accueille chacun et le **Défenseur des droits** peut intervenir.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'Depuis 2022, le harcèlement scolaire est reconnu comme un délit.',
      source: SOURCE,
      citation: HARCELEMENT,
    },
  ],
  faits: [
    avec(
      fait(
        DELIT,
        ['Aux yeux de la loi, qu’est-ce qu’une discrimination ?', 'un délit contraire au principe d’égalité'],
        [
          ['une opinion que la loi protège toujours', 'Discriminer n’est pas une simple opinion : c’est puni.'],
          ['un droit réservé aux employeurs', 'Aucun employeur n’a le droit de discriminer.'],
          ['une impolitesse sans conséquence juridique', 'La loi la qualifie de délit.'],
        ],
        ['La loi classe la discrimination parmi les infractions : c’est un ', ', pas un crime.', ['délit', 'delit']],
        'La loi en fait un délit, car elle va contre l’égalité.',
      ),
      [
        'Demande-toi si la loi permet de traiter quelqu’un différemment pour son origine.',
        'Retiens que c’est puni. Cherche la réponse qui parle d’infraction et d’égalité.',
      ],
      [
        'Cherche le nom d’une infraction que la loi punit, jugée au tribunal.',
        'Rappelle-toi le mot employé pour la discrimination et le harcèlement scolaire.',
      ],
    ),
    avec(
      fait(
        CODE_PENAL,
        [
          'Quel texte définit la discrimination comme « toute distinction opérée entre les personnes physiques » selon certains critères ?',
          'le Code pénal',
        ],
        [
          ['le Code de la route', 'Il concerne la circulation.'],
          ['le carnet de liaison', 'Le carnet n’est pas un texte de loi.'],
          ['la charte informatique du collège', 'Elle règle l’usage du matériel numérique.'],
        ],
        ['Le Code ', ' définit la discrimination et prévoit sa punition.', ['pénal', 'penal']],
        'Le Code pénal réunit des infractions et leurs peines.',
      ),
      [
        'Cherche le texte qui réunit des infractions et leurs punitions.',
        'Écarte les textes d’un collège ou de la route. Le mot « pénal » vient de « peine ».',
      ],
    ),
    avec(
      fait(
        'des critères liés à leur origine, à leur sexe, orientation sexuelle et identité de genre, à leur nationalité, à leur religion, à leur apparence physique, leur handicap',
        [
          'Laquelle de ces différences de traitement repose sur un critère de discrimination cité par la loi ?',
          'écarter une personne à cause de son handicap',
        ],
        [
          [
            'choisir le candidat qui a le diplôme exigé',
            'Le diplôme exigé n’est pas un critère lié à la personne cité ici.',
          ],
          ['noter une copie selon ses réponses', 'La note porte sur le travail, pas sur la personne.'],
          ['réserver la cantine à ceux qui s’y sont inscrits', 'L’inscription est la même règle pour tous.'],
        ],
        [
          'Refuser un élève parce qu’il se déplace en fauteuil roulant est une discrimination liée à son ',
          '.',
          ['handicap'],
        ],
        'Le handicap fait partie des critères que la loi interdit d’utiliser pour distinguer les personnes.',
      ),
      [
        'Pour chaque choix, demande-toi : juge-t-on la personne ou son travail ?',
        'Repère le choix qui vise la personne elle-même. Un diplôme exigé s’applique à tous.',
      ],
      [
        'Pense à ce qui explique que cet élève se déplace en fauteuil.',
        'Repère le critère visé. La loi interdit d’écarter quelqu’un pour cette raison.',
      ],
    ),
    avec(
      fait(
        MECANISMES,
        [
          'Qu’est-ce qui se trouve à la racine des agissements discriminatoires ?',
          'des mécanismes d’exclusion comme les stéréotypes et les préjugés',
        ],
        [
          ['une connaissance précise de chaque personne', 'C’est l’inverse : on réduit la personne à un groupe.'],
          ['le respect du principe d’égalité', 'La discrimination contrevient à ce principe.'],
          ['une obligation prévue par la loi', 'La loi punit ces agissements.'],
        ],
        [
          'Les stéréotypes et les ',
          ', des avis formés sans connaître, sont des mécanismes d’exclusion.',
          ['préjugés', 'prejugés', 'prejuges', 'préjugé', 'a priori'],
        ],
        'Stéréotypes et préjugés enferment une personne dans un groupe que l’on stigmatise.',
      ),
      [
        'Pense à ce qui pousse à juger quelqu’un avant de le connaître.',
        'Cherche ce qui range une personne dans un groupe. Par exemple, « eux, ils sont tous pareils ».',
      ],
      [
        'Cherche le nom d’un avis formé sur quelqu’un avant de le connaître.',
        'Découpe le mot : « pré » veut dire avant. Ajoute ce qu’on fait quand on juge.',
      ],
    ),
    avec(
      fait(
        PUNIS,
        ['Que prévoit le droit face au racisme, à l’antisémitisme et à la xénophobie ?', 'ils sont punis par la loi'],
        [
          ['ils sont autorisés s’ils sont dits à l’oral', 'Les paroles aussi peuvent être punies.'],
          ['ils relèvent seulement de la politesse', 'Ce ne sont pas de simples impolitesses.'],
          ['ils sont permis sur Internet', 'La loi s’applique aussi en ligne.'],
        ],
        ['Le racisme, l’antisémitisme et la xénophobie sont punis par la ', ', votée par le Parlement.', ['loi']],
        'La loi punit le racisme, l’antisémitisme et la xénophobie.',
      ),
      [
        'Demande-toi si ces haines sont de simples impolitesses.',
        'Imagine une injure raciste, à l’oral ou en ligne. Cherche ce que fait la justice.',
      ],
      [
        'Pense au texte voté par le Parlement, qui s’applique à tous.',
        'Écris le nom de cette règle en trois lettres. Elle punit ces actes.',
      ],
    ),
    avec(
      fait(
        HARCELEMENT,
        ['Depuis quelle année le harcèlement scolaire est-il reconnu comme un délit ?', '2022'],
        [
          ['2005', '2005 est l’année de la loi sur les personnes handicapées.'],
          ['2008', '2008 est l’année d’une loi punissant les discriminations.'],
          ['2013', '2013 est l’année de la loi sur la refondation de l’école.'],
        ],
        ['Depuis 2022, le harcèlement scolaire est reconnu comme un ', '.', ['délit', 'delit']],
        'Depuis 2022, le harcèlement scolaire est un délit.',
      ),
      [
        'Cherche dans ta mémoire la date liée au mot « harcèlement ».',
        'Écarte 2005, loi sur le handicap, et 2008, loi contre les discriminations.',
      ],
      [
        'Pense au nom d’une infraction punie par un tribunal.',
        'Rappelle-toi le mot employé aussi pour la discrimination.',
      ],
    ),
    avec(
      expert(
        fait(
          LOI_2005,
          [
            'Quelle loi vise l’égalité des droits et des chances des personnes handicapées ?',
            'la loi du 11 février 2005',
          ],
          [
            ['la loi du 27 mai 2008', 'La loi de 2008 punit les discriminations en général.'],
            ['la loi du 13 août 2004', 'La loi de 2004 concerne la sécurité civile.'],
            ['la loi de 1944 sur le vote des femmes', 'Elle ne porte pas sur le handicap.'],
          ],
          [
            'La loi de 2005 vise l’égalité des droits et des chances des personnes ',
            '.',
            ['handicapées', 'handicapees', 'en situation de handicap'],
          ],
          'La loi du 11 février 2005 porte sur les droits des personnes handicapées.',
        ),
      ),
      [
        'Repère la loi dont le titre parle des personnes handicapées.',
        'Écarte 2004 (sécurité civile) et 2008 (discriminations). Garde la loi sur le handicap.',
      ],
      [
        'Pense au titre de la loi de 2005 : elle vise certaines personnes.',
        'Écris l’adjectif tiré du mot « handicap ». Accorde-le au féminin pluriel.',
      ],
    ),
    avec(
      fait(
        INCLUSION,
        ['Que signifie l’inclusion scolaire ?', 'accueillir tous les enfants à l’école, sans distinction'],
        [
          ['réserver l’école aux élèves sans difficulté', 'C’est une exclusion, l’inverse de l’inclusion.'],
          ['séparer les élèves selon leur origine', 'Séparer ainsi serait une discrimination.'],
          ['accueillir seulement les enfants du quartier le plus riche', 'L’inclusion ne fait aucune distinction.'],
        ],
        [
          'Accueillir tous les enfants à l’école, handicapés ou non : c’est l’',
          ' scolaire (mot en « inc… »).',
          ['inclusion'],
        ],
        'L’inclusion cherche à scolariser tous les enfants, notamment en situation de handicap.',
      ),
      [
        'Pense à un enfant en fauteuil qui arrive dans une classe.',
        'Cherche l’idée d’ouvrir l’école à tous. Écarte les réponses qui trient ou séparent.',
      ],
      [
        'Cherche le nom de l’accueil de tous dans la même école.',
        'Pense au verbe « inclure », c’est-à-dire faire entrer dans le groupe. Écris le nom.',
      ],
    ),
    avec(
      expert(
        fait(
          LOI_2008,
          ['Quel est l’objet de la loi du 27 mai 2008 ?', 'une loi punissant les discriminations'],
          [
            ['une loi sur la sécurité civile', 'La loi sur la sécurité civile date de 2004.'],
            ['une loi sur la parité en politique', 'La loi sur la parité date de 2000.'],
            ['une loi sur le droit de vote des femmes', 'Ce droit date de 1944.'],
          ],
          ['La loi du 27 mai 2008 punit des traitements injustes appelés ', '.', ['discriminations', 'discrimination']],
          'La loi du 27 mai 2008 permet à la justice de punir les discriminations.',
        ),
      ),
      [
        'Associe chaque date à sa loi, puis repère celle de 2008.',
        'Écarte la sécurité civile (2004), la parité (2000) et le vote (1944).',
      ],
      [
        'Pense aux différences de traitement injustes, interdites par la loi.',
        'Écris le nom de ces traitements, au pluriel. Il commence par « dis ».',
      ],
    ),
  ],
  paires3: [
    ['Discrimination', 'Délit contraire à l’égalité'],
    ['Inclusion scolaire', 'Accueil de tous les enfants'],
    ['Stéréotypes et préjugés', 'Mécanismes d’exclusion'],
  ],
  paires5: [
    ['Code pénal', 'Définit la discrimination'],
    ['Inclusion scolaire', 'Accueil de tous les enfants'],
    ['Loi du 11 février 2005', 'Droits des personnes handicapées'],
    ['2022', 'Harcèlement scolaire reconnu comme délit'],
    ['Défenseur des droits', 'Peut intervenir dans des situations de discrimination'],
  ],
  libres: [
    avec(
      libre(
        DELIT,
        'comment nomme-t-on le fait, puni par la loi, de distinguer des personnes selon leur origine, leur sexe ou leur handicap ?',
        ['discrimination', 'la discrimination', 'une discrimination'],
        [
          ['égalité', 'L’égalité est justement le principe que ce fait contredit.'],
          ['inclusion', 'L’inclusion accueille chacun : c’est l’inverse.'],
        ],
        'Cette distinction s’appelle une discrimination.',
      ),
      [
        'Pense au nom du traitement injuste lié à un critère personnel.',
        'Écarte l’égalité et l’inclusion, qui font le contraire. Cherche un mot qui commence par « dis ».',
      ],
    ),
    avec(
      libre(
        DEFENSEUR,
        'quelle autorité, le Défenseur des …, peut intervenir dans des situations de discrimination ?',
        ['droits', 'Défenseur des droits', 'le Défenseur des droits', 'des droits', 'defenseur des droits'],
        [
          ['devoirs', 'Cette autorité défend des droits.'],
          ['impôts', 'Les impôts ne sont pas le sujet de cette autorité.'],
        ],
        'Le Défenseur des droits intervient dans de telles situations.',
      ),
      [
        'Complète le titre de cette autorité qui aide les personnes discriminées.',
        'Pense à ce qu’elle protège pour chacun. Le mot est au pluriel.',
      ],
    ),
    avec(
      libre(
        HARCELEMENT,
        'depuis quelle année le harcèlement scolaire est-il un délit ? (en chiffres)',
        ['2022', 'en 2022', 'depuis 2022'],
        [
          ['2008', '2008 est l’année d’une loi contre les discriminations.'],
          ['2005', '2005 est l’année de la loi sur le handicap.'],
        ],
        'Le harcèlement scolaire est reconnu comme un délit depuis 2022.',
      ),
      [
        'Rappelle-toi la loi la plus récente sur le harcèlement à l’école.',
        'Écarte 2005 et 2008, qui concernent d’autres lois. Écris quatre chiffres.',
      ],
    ),
  ],
  docs: [
    {
      title: 'Une candidature écartée',
      lines: [
        'Une femme postule pour un emploi dont elle a le diplôme et l’expérience.',
        'Le responsable lui annonce qu’il refuse sa candidature parce qu’elle est enceinte.',
        'Elle conserve le message et demande conseil.',
      ],
      qs: [
        avec(
          libre(
            'leur situation de grossesse',
            'Quel critère interdit explique ce refus ? Écris-le.',
            ['grossesse', 'la grossesse', 'situation de grossesse', 'la situation de grossesse'],
            [
              ['diplôme', 'Elle a le diplôme demandé.'],
              ['expérience', 'Elle a l’expérience demandée.'],
            ],
            'La grossesse est un critère que la loi interdit d’utiliser.',
          ),
          [
            'Relis la deuxième ligne : repère la raison donnée par le responsable.',
            'Transforme « enceinte » en un nom. C’est l’état d’une femme qui attend un enfant.',
          ],
        ),
        avec(
          libre(
            DELIT,
            'Comment la loi nomme-t-elle ce refus injuste ? Écris le mot.',
            [
              'discrimination',
              'la discrimination',
              'une discrimination',
              'discrimination à l’embauche',
              'une discrimination à l’embauche',
            ],
            [
              ['inclusion', 'La candidate est exclue, pas incluse.'],
              ['parité', 'La parité n’écarte pas une femme enceinte.'],
            ],
            'Refuser un emploi pour ce motif est une discrimination.',
          ),
          [
            'Demande-toi si le refus vise son travail ou sa personne.',
            'Cherche le nom du traitement défavorable lié à un critère interdit.',
          ],
        ),
        avec(
          libre(
            DEFENSEUR,
            'Elle demande conseil à une autorité : le Défenseur des … Écris le mot.',
            ['droits', 'des droits', 'Défenseur des droits', 'le Défenseur des droits'],
            [
              ['devoirs', 'Cette autorité défend des droits.'],
              ['impôts', 'Les impôts ne sont pas son sujet.'],
            ],
            'Le Défenseur des droits peut intervenir.',
          ),
          [
            'Pense à l’autorité qui peut intervenir contre les discriminations.',
            'Demande-toi ce que cette autorité protège pour chacun. Écris un mot au pluriel.',
          ],
        ),
      ],
    },
    {
      title: 'Dans la cour',
      lines: [
        'Chaque jour, un groupe se moque d’un élève à cause de l’origine de sa famille.',
        'Les moqueurs répètent que « les gens comme lui sont tous pareils ».',
        'Une camarade prévient la conseillère principale d’éducation.',
      ],
      qs: [
        avec(
          libre(
            MECANISMES,
            'Écris le nom de l’idée toute faite contenue dans la phrase des moqueurs.',
            ['préjugé', 'un préjugé', 'prejuge', 'stéréotype', 'un stéréotype', 'stereotype', 'cliché', 'un cliché'],
            [
              ['inclusion', 'La phrase met l’élève à l’écart.'],
              ['règle', 'Aucune règle ne dit cela.'],
            ],
            'Ce préjugé efface la personne derrière un groupe.',
          ),
          [
            'Relis la phrase entre guillemets : parle-t-elle vraiment de cet élève ?',
            'Cherche le nom d’un avis sur un groupe, formé sans connaître la personne.',
          ],
        ),
        avec(
          libre(
            'les agissements discriminatoires sont aussi à la racine du harcèlement',
            'Les moqueries ont lieu chaque jour. Quel mot nomme cette violence répétée ?',
            [
              'harcèlement',
              'le harcèlement',
              'un harcèlement',
              'harcelement',
              'harcèlement scolaire',
              'le harcèlement scolaire',
            ],
            [
              ['débat', 'Un débat respecte chacun ; ici, un élève est visé.'],
              ['élection', 'Il n’y a ni vote ni candidature.'],
            ],
            'Des violences répétées contre un élève : c’est du harcèlement.',
          ),
          [
            'Repère les mots « chaque jour » : les faits se répètent.',
            'Cherche le nom des violences répétées contre un même élève.',
          ],
        ),
        avec(
          libre(
            HARCELEMENT,
            'Depuis 2022, comment la loi classe-t-elle le harcèlement à l’école ? Écris un mot.',
            ['délit', 'un délit', 'delit'],
            [
              ['crime', 'La loi ne le classe pas parmi les crimes.'],
              ['jeu', 'Ce n’est pas un jeu : la loi punit ces faits.'],
            ],
            'Le harcèlement scolaire est un délit.',
          ),
          [
            'Pense à ce que risquent les auteurs devant un tribunal.',
            'Rappelle-toi le mot employé aussi pour la discrimination.',
          ],
        ),
      ],
    },
  ],
};

// ——— Notion 3 : la solidarité ———

const solidarite: Notion = {
  id: 'em5-solidarite',
  version: 2,
  guide: true,
  title: 'La solidarité et ses échelles : de la fraternité à l’action',
  hint: 'Repense au mémo : la solidarité protège, elle réunit plusieurs acteurs et s’exerce à plusieurs échelles.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'La **solidarité** veut que la **Nation** protège des individus libres et égaux en droit ; elle est liée à la **fraternité**.',
    'L’État, les **collectivités territoriales** et les **associations** s’unissent pour réduire les inégalités, et les **impôts** y participent.',
    'Elle va jusqu’à l’Union européenne et au monde ; en France, l’école, par exemple, ouvre le savoir à tous.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Au collège, tu vois la solidarité : l’école veut donner à tous accès à la connaissance.',
      source: SOURCE,
      citation:
        'Prendre l’exemple de l’Éducation nationale pour comprendre la mise en œuvre du principe de solidarité : sa part dans le budget de l’État, son ambition de réduire les inégalités en donnant à tous accès à la connaissance',
    },
  ],
  faits: [
    avec(
      fait(
        SOLIDARITE,
        ['Que signifie le principe de solidarité ?', 'la Nation assure une protection aux individus'],
        [
          ['chacun se débrouille seul en toute circonstance', 'La solidarité organise au contraire une protection.'],
          ['seuls les plus riches sont protégés', 'La protection vise des individus égaux en droit.'],
          ['la Nation protège seulement les élus', 'Elle ne se limite pas aux élus.'],
        ],
        [
          'Par le principe de solidarité, la Nation assure à chacun une ',
          ' (famille de « protéger »).',
          ['protection'],
        ],
        'La solidarité est une protection assurée par la Nation.',
      ),
      [
        'Pense à ce que la Nation apporte à chacun face aux difficultés.',
        'Écarte les réponses où chacun reste seul. La protection concerne des individus égaux en droit.',
      ],
      [
        'Cherche le nom tiré du verbe « protéger ».',
        'Demande-toi ce que la Nation assure à chacun. Écris ce nom au singulier.',
      ],
    ),
    avec(
      fait(
        UNION,
        ['À quel idéal de la devise le principe de solidarité est-il lié ?', 'la fraternité'],
        [
          ['la laïcité', 'La laïcité est un principe, pas un des trois mots de la devise.'],
          ['la neutralité', 'La neutralité n’est pas un mot de la devise.'],
          ['la majorité', 'La majorité n’est pas un idéal de la devise.'],
        ],
        [
          'Le principe de solidarité est lié au troisième mot de la devise : l’idéal de ',
          '.',
          ['fraternité', 'fraternite'],
        ],
        'La solidarité met en œuvre l’idéal de fraternité.',
      ),
      [
        'Rappelle-toi les trois mots de la devise de la République.',
        'Choisis celui qui parle d’aide entre les personnes. Il ressemble au mot « frère ».',
      ],
      [
        'Rappelle-toi la devise et choisis le mot qui parle d’entraide.',
        'Pense au mot « frère » : écris le nom de la même famille.',
      ],
    ),
    avec(
      fait(
        UNION,
        [
          'Qui unit ses forces pour réduire les inégalités au nom de la solidarité ?',
          'l’État, les collectivités territoriales et les associations',
        ],
        [
          ['l’État seul', 'L’État n’agit pas seul.'],
          ['les familles seules', 'La solidarité dépasse la famille.'],
          [
            'les entreprises étrangères seules',
            'Les acteurs cités sont l’État, les collectivités et la société civile.',
          ],
        ],
        [
          'L’État, les ',
          ' territoriales et les associations unissent leurs forces.',
          ['collectivités', 'collectivites'],
        ],
        'Plusieurs acteurs se complètent : État, collectivités territoriales, société civile.',
      ),
      [
        'Demande-toi qui peut aider à l’échelle d’un pays entier.',
        'Pense à l’État, aux communes et aux groupes de citoyens. Choisis la réponse complète.',
      ],
      [
        'Pense au nom des communes, départements et régions réunis.',
        'Cherche le mot qui précède « territoriales » : il est de la famille de « collectif ».',
      ],
    ),
    avec(
      fait(
        FRATERNITE,
        [
          'Qu’implique la fraternité envers une personne dans le besoin ?',
          'la considérer comme son égale et lui venir en aide',
        ],
        [
          ['l’aider seulement si elle est de sa famille', 'Le devoir d’aide ne s’arrête pas à la famille.'],
          ['la juger avant de décider si elle est une égale', 'La fraternité part de l’égalité.'],
          ['attendre que quelqu’un d’autre agisse', 'C’est le devoir de chacun.'],
        ],
        [
          'La fraternité suppose de considérer l’autre comme son ',
          ' (famille de « égalité »).',
          ['égal', 'egal', 'égale'],
        ],
        'Considérer l’autre comme son égal conduit à l’aider en cas de nécessité.',
      ),
      [
        'Imagine un camarade en difficulté : comment le regardes-tu ?',
        'Retiens deux gestes : le traiter à égalité, puis l’aider. Ne laisse personne de côté.',
      ],
      [
        'Demande-toi comment regarder l’autre : au-dessus, en dessous ou à ton niveau ?',
        'Cherche le mot de la famille de « égalité ». Écris-le au singulier.',
      ],
    ),
    avec(
      fait(
        IMPOT,
        [
          'Comment les citoyennes et les citoyens participent-ils financièrement à la solidarité nationale ?',
          'par l’impôt',
        ],
        [
          ['par le vote seulement', 'Voter est un droit politique, pas une participation financière.'],
          ['par des amendes volontaires', 'Une amende est une sanction, elle n’est pas volontaire.'],
          ['par aucun moyen', 'L’impôt traduit cette participation.'],
        ],
        ['En payant l’', ', direct ou indirect, chacun participe à la solidarité nationale.', ['impôt', 'impot']],
        'L’impôt, direct ou indirect, finance la solidarité.',
      ),
      [
        'Pense à l’argent que les citoyens versent pour les besoins communs.',
        'Écarte le vote, qui n’est pas un paiement. Une amende, elle, punit.',
      ],
      [
        'Cherche le nom de l’argent versé par obligation à l’État.',
        'Rappelle-toi : il peut être direct ou indirect. Écris le nom au singulier.',
      ],
    ),
    avec(
      fait(
        ECOLE,
        ['Dans quel but l’Éducation nationale donne-t-elle à tous accès à la connaissance ?', 'réduire les inégalités'],
        [
          ['réserver le savoir à quelques-uns', 'L’accès est ouvert à tous.'],
          ['remplacer la Sécurité sociale', 'L’école ne remplace pas la protection sociale.'],
          ['créer des inégalités entre élèves', 'L’ambition est de les réduire.'],
        ],
        [
          'En donnant à tous accès à la connaissance, l’école veut réduire les ',
          ' (famille de « égalité »).',
          ['inégalités', 'inegalites', 'inégalité'],
        ],
        'L’école met en œuvre la solidarité en cherchant à réduire les inégalités.',
      ),
      [
        'Demande-toi ce que change l’école pour des enfants de familles différentes.',
        'Imagine un élève sans livres chez lui. L’école lui ouvre le savoir : choisis ce but.',
      ],
      [
        'Pense à ce que l’école veut diminuer entre les élèves.',
        'Cherche un mot de la famille de « égalité », qui commence par « in ».',
      ],
    ),
    avec(
      expert(
        fait(
          MONDE,
          [
            'Quels acteurs font vivre la solidarité à l’échelle mondiale ?',
            'des institutions internationales et des ONG',
          ],
          [
            ['le seul conseil municipal', 'Le conseil municipal agit à l’échelle de la commune.'],
            ['le conseil de la vie collégienne', 'Il agit à l’échelle du collège.'],
            ['aucun acteur : elle s’arrête aux frontières', 'La solidarité s’exerce aussi dans le monde.'],
          ],
          [
            'Dans le monde, des associations non gouvernementales agissent : on les appelle des ',
            ' (trois lettres).',
            ['ONG', 'O.N.G.', 'O.N.G'],
          ],
          'Au-delà de l’Europe, des institutions internationales et des ONG agissent.',
        ),
      ),
      [
        'Repère les acteurs qui agissent dans plusieurs pays.',
        'Écarte la commune et le collège, trop locaux. Cherche des acteurs présents dans le monde entier.',
      ],
      [
        'Pense au sigle des associations qui agissent hors des gouvernements.',
        'Prends les premières lettres de « organisation non gouvernementale ». Écris ces trois lettres.',
      ],
    ),
  ],
  paires3: [
    ['Impôt', 'Participation à la solidarité nationale'],
    ['Fraternité', 'Venir en aide en cas de nécessité'],
    ['ONG', 'Actrices de la solidarité mondiale'],
  ],
  paires5: [
    ['Nation', 'Assure une protection aux individus'],
    ['Éducation nationale', 'Donne à tous accès à la connaissance'],
    ['Associations', 'Acteurs de la société civile'],
    ['Impôts directs et indirects', 'Participation à la solidarité nationale'],
    ['Institutions internationales', 'Échelle mondiale'],
  ],
  libres: [
    avec(
      libre(
        SOLIDARITE,
        'comment nomme-t-on le principe selon lequel la Nation assure aux individus une protection ?',
        ['solidarité', 'la solidarité', 'solidarite', 'la solidarite', 'principe de solidarité'],
        [
          [
            'fraternité',
            'La fraternité est l’idéal auquel ce principe est lié ; on cherche le nom du principe lui-même.',
          ],
          ['laïcité', 'La laïcité garantit la liberté de conscience.'],
          ['parité', 'La parité vise un égal accès des femmes et des hommes.'],
        ],
        'C’est le principe de solidarité.',
      ),
      [
        'Pense au nom du principe qui pousse à s’entraider dans la Nation.',
        'Distingue le principe et l’idéal. L’idéal est la fraternité, le principe porte un autre nom.',
      ],
    ),
    avec(
      libre(
        IMPOT,
        'quel prélèvement, direct ou indirect, traduit la participation à la solidarité nationale ?',
        [
          'impôt',
          'l’impôt',
          'les impôts',
          'impôts',
          'impot',
          'impots',
          'impôts directs et indirects',
          'taxe',
          'taxes',
          'les taxes',
        ],
        [
          ['amende', 'Une amende punit une infraction.'],
          ['salaire', 'Le salaire est une rémunération du travail.'],
        ],
        'Les impôts directs et indirects participent à la solidarité.',
      ),
      [
        'Cherche l’argent obligatoire versé pour les besoins de tous.',
        'Écarte l’amende, qui punit. Écris le nom de ce versement obligatoire.',
      ],
    ),
    avec(
      libre(
        EUROPE,
        'entre l’échelle nationale et l’échelle mondiale, à l’échelle de quelle Union la solidarité s’exerce-t-elle aussi ?',
        ['Union européenne', 'l’Union européenne', 'européenne', 'UE', 'l’UE', 'union europeenne'],
        [
          ['commune', 'La commune est une échelle locale, plus petite que la nation.'],
          ['région', 'La région est une échelle située à l’intérieur du pays.'],
        ],
        'La solidarité s’exerce aussi à l’échelle de l’Union européenne.',
      ),
      [
        'Pense aux échelles : locale, nationale, puis celle d’un continent.',
        'Complète le nom de l’Union qui réunit des pays d’Europe.',
      ],
    ),
  ],
  docs: [
    {
      title: 'Après la crue',
      lines: [
        'Une rivière déborde et inonde un quartier.',
        'La mairie ouvre un gymnase pour loger les habitants.',
        'La préfecture, au nom de l’État, organise les secours.',
        'Des habitants réunis dans un groupe déclaré distribuent des repas.',
      ],
      qs: [
        avec(
          libre(
            UNION,
            'Écris le nom du principe qui pousse ces acteurs à unir leurs forces.',
            ['solidarité', 'la solidarité', 'solidarite', 'principe de solidarité', 'le principe de solidarité'],
            [
              ['laïcité', 'La laïcité garantit la liberté de conscience.'],
              ['parité', 'La parité concerne les femmes et les hommes.'],
            ],
            'Les acteurs s’unissent au nom de la solidarité.',
          ),
          [
            'Observe ce que font les trois acteurs pour les habitants.',
            'Cherche le principe de la Nation qui protège et rassemble les aides.',
          ],
        ),
        avec(
          libre(
            UNION,
            'Comment appelle-t-on le groupe d’habitants de la dernière ligne ?',
            ['association', 'une association', 'l’association', 'ONG', 'une ONG'],
            [
              ['préfecture', 'La préfecture est un service de l’État.'],
              ['mairie', 'La mairie dirige la commune.'],
            ],
            'Ce groupe de la société civile est une association.',
          ),
          [
            'Relis la dernière ligne : ce groupe n’est ni la mairie ni l’État.',
            'Cherche le nom d’un groupe de citoyens qui s’associent pour agir.',
          ],
        ),
        avec(
          libre(
            FRATERNITE,
            'Écris le mot de la devise que font vivre ces gestes d’entraide.',
            ['fraternité', 'la fraternité', 'fraternite'],
            [
              ['liberté', 'La liberté ne parle pas d’abord d’entraide.'],
              ['égalité', 'L’égalité concerne les droits ; ici, on s’entraide.'],
            ],
            'Venir en aide en cas de nécessité relève de la fraternité.',
          ),
          [
            'Rappelle-toi les trois mots de la devise de la République.',
            'Choisis celui qui ressemble au mot « frère ».',
          ],
        ),
      ],
    },
    {
      title: 'La rentrée de Yanis',
      lines: [
        'Yanis entre en cinquième dans un collège public.',
        'Il suit des cours, emprunte des livres et utilise le CDI.',
        'Ses voisins sans enfant versent eux aussi de l’argent obligatoire à l’État.',
      ],
      qs: [
        avec(
          libre(
            IMPOT,
            'Écris le nom de l’argent obligatoire versé par les voisins.',
            ['impôt', 'l’impôt', 'les impôts', 'impôts', 'impot', 'impots', 'des impôts', 'taxe', 'taxes', 'des taxes'],
            [
              ['amende', 'Une amende punit une infraction.'],
              ['salaire', 'Le salaire paie un travail.'],
            ],
            'L’impôt traduit la participation à la solidarité nationale.',
          ),
          [
            'Relis la dernière ligne : cet argent n’est ni un cadeau ni une punition.',
            'Cherche le nom du versement qui finance les services pour tous.',
          ],
        ),
        avec(
          libre(
            ECOLE,
            'En donnant à tous accès au savoir, que veut réduire l’école ? Écris un mot.',
            ['inégalités', 'les inégalités', 'inegalites', 'inégalité', 'les inégalités entre élèves'],
            [
              ['vacances', 'Le but de l’école ne concerne pas les vacances.'],
              ['impôts', 'L’école ne cherche pas à réduire l’argent versé.'],
            ],
            'L’école cherche à réduire les inégalités.',
          ),
          [
            'Imagine deux élèves : l’un a des livres chez lui, l’autre non.',
            'Cherche le mot pour ces écarts injustes. Il est de la famille de « égalité ».',
          ],
        ),
        avec(
          libre(
            SOLIDARITE,
            'La Nation assure ainsi une … aux individus. Écris le mot absent.',
            ['protection', 'la protection'],
            [
              ['amende', 'La solidarité ne punit pas.'],
              ['élection', 'Aucun vote n’a lieu ici.'],
            ],
            'Le principe de solidarité assure une protection.',
          ),
          ['Rappelle-toi la définition du principe de solidarité.', 'Cherche le nom tiré du verbe « protéger ».'],
        ),
      ],
    },
  ],
};

// ——— Notion 4 : la protection face aux risques ———

const risques: Notion = {
  id: 'em5-risques-protection',
  title: 'Face aux risques : Sécurité sociale et sécurité civile',
  hint: 'Repense au mémo : distingue les risques de la vie d’une personne et ceux qui touchent un territoire.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'Un **risque social** est un événement auquel on risque de ne pas faire face avec ses seules ressources : maladie, accident, perte d’emploi…',
    'La **Sécurité sociale** et le système public de santé participent à la solidarité nationale.',
    'Face aux **risques environnementaux** (pollution, incendie…), il faut la **prévention**, la mise en sécurité, l’aide aux victimes et la reconstruction. La **sécurité civile** est l’affaire de tous.',
  ],
  faits: [
    fait(
      RISQUES_SOCIAUX,
      [
        'Qu’appelle-t-on un risque social ?',
        'un événement auquel on risque de ne pas faire face avec ses seules ressources',
      ],
      [
        ['une dispute entre deux camarades', 'Un risque social touche les moyens de vivre d’une personne.'],
        ['une activité sportive choisie pour s’amuser', 'Ce n’est pas la définition d’un risque social.'],
        ['un désaccord pendant un débat', 'Un désaccord ne prive pas de ressources.'],
      ],
      [
        'Un risque social est un événement auquel on risque de ne pouvoir faire face avec ses seules ',
        '.',
        ['ressources', 'ressource'],
      ],
      'La personne seule risque de ne pas pouvoir faire face : d’où la protection collective.',
    ),
    fait(
      RISQUES_SOCIAUX,
      ['Lequel de ces événements est un risque social cité par le programme ?', 'la perte d’emploi'],
      [
        ['une inondation', 'L’inondation est un risque environnemental.'],
        ['un incendie de forêt', 'L’incendie est cité parmi les risques environnementaux.'],
        ['une pollution de l’eau', 'La pollution est un risque environnemental.'],
      ],
      ['Perdre son travail, c’est-à-dire la perte d’', ', est un risque social.', ['emploi']],
      'La perte d’emploi prive une personne de ressources : c’est un risque social.',
    ),
    fait(
      SECU,
      [
        'Avec le système public de santé, quelle institution participe à la solidarité nationale face aux risques sociaux ?',
        'la Sécurité sociale',
      ],
      [
        ['la sécurité routière', 'La sécurité routière vise à prévenir les accidents de la route.'],
        ['le conseil de classe', 'Il suit le travail des élèves.'],
        ['le conseil de la vie collégienne', 'C’est une instance du collège.'],
      ],
      ['La Sécurité ', ' participe à la solidarité nationale.', ['sociale']],
      'Sécurité sociale et système public de santé participent à la solidarité nationale.',
    ),
    expert(
      fait(
        CIDE_SANTE,
        [
          'Pour les enfants, quels droits le droit international garantit-il dans la Convention des droits de l’enfant ?',
          'le droit à la santé et à la sécurité sociale',
        ],
        [
          ['le droit de vote', 'Les articles cités portent sur la santé et la sécurité sociale, pas sur le vote.'],
          ['le droit de conduire', 'Aucun droit de ce type n’est cité.'],
          ['aucun droit en matière de santé', 'La convention en garantit.'],
        ],
        ['La CIDE garantit aux enfants le droit à la ', ' et à la sécurité sociale.', ['santé', 'sante']],
        'Les articles 24 à 26 de la CIDE garantissent santé et sécurité sociale.',
      ),
    ),
    fait(
      ENVIRONNEMENT,
      ['Lequel de ces événements est un risque environnemental ?', 'un incendie'],
      [
        ['la perte d’un emploi', 'C’est un risque social.'],
        ['une invalidité', 'L’invalidité est citée parmi les risques sociaux.'],
        ['la perte d’autonomie liée à l’âge', 'C’est un risque social.'],
      ],
      [
        'Les pollutions, les incendies et les ',
        ' naturelles sont des risques environnementaux.',
        ['catastrophes', 'catastrophe'],
      ],
      'Les incendies font partie des risques environnementaux.',
    ),
    fait(
      CIVILE,
      ['De qui la sécurité civile est-elle l’affaire ?', 'de tous'],
      [
        ['des victimes seulement', 'Chacun peut contribuer, avant même d’être victime.'],
        ['des élèves seulement', 'Elle ne concerne pas un seul groupe.'],
        ['de personne avant la catastrophe', 'La prévention commence avant.'],
      ],
      ['La sécurité civile est l’affaire de ', '.', ['tous', 'tout le monde', 'chacun']],
      'La sécurité civile concerne chacun, d’où l’importance de la prévention.',
    ),
    expert(
      fait(
        MOYENS,
        [
          'Quelle loi traite de la prévention, de la mise en sécurité, de l’aide aux victimes et de la reconstruction ?',
          'la loi du 13 août 2004',
        ],
        [
          ['la loi du 27 mai 2008', 'Elle punit les discriminations.'],
          ['la loi du 11 février 2005', 'Elle porte sur les personnes handicapées.'],
          ['la loi sur la parité de 2000', 'Elle concerne l’accès aux mandats politiques.'],
        ],
        ['La loi du 13 août ', ' concerne la sécurité civile.', ['2004']],
        'La loi du 13 août 2004 est le texte de référence cité pour la sécurité civile.',
      ),
    ),
    fait(
      ODD3,
      [
        'Quel type de politique de santé publique vise à agir avant que la maladie survienne, par exemple par la vaccination ?',
        'une politique de prévention',
      ],
      [
        ['une politique de reconstruction', 'La reconstruction suit des dégâts.'],
        ['une politique de parité', 'La parité concerne l’égal accès des femmes et des hommes.'],
        ['une politique de punition des malades', 'La santé publique protège, elle ne punit pas.'],
      ],
      ['La vaccination relève d’une politique de ', ' en santé publique.', ['prévention', 'prevention']],
      'L’objectif « Bonne santé et bien-être » sert à expliquer la prévention.',
    ),
  ],
  paires3: [
    ['Perte d’emploi', 'Risque social'],
    ['Pollution', 'Risque environnemental'],
    ['Campagne de vaccination', 'Action de prévention'],
  ],
  paires5: [
    ['Prévention', 'Agir avant que le risque survienne'],
    ['Mise en sécurité', 'Éloigner les personnes du danger'],
    ['Aide aux victimes', 'Secourir les personnes touchées'],
    ['Reconstruction', 'Rebâtir après les dégâts'],
    ['Sécurité sociale', 'Solidarité face aux risques sociaux'],
  ],
  libres: [
    libre(
      CIVILE,
      'comment nomme-t-on l’action qui vise à éviter qu’un risque se réalise ou à en limiter les effets, avant qu’il survienne ?',
      ['prévention', 'la prévention', 'prevention', 'la prevention'],
      [
        ['reconstruction', 'La reconstruction vient après les dégâts.'],
        ['réparation', 'Réparer vient après ; on cherche ici l’action menée avant.'],
      ],
      'Agir avant, c’est la prévention.',
    ),
    libre(
      SECU,
      'quelle institution, la Sécurité …, participe à la solidarité nationale avec le système public de santé ?',
      ['sociale', 'Sécurité sociale', 'la Sécurité sociale', 'securite sociale'],
      [
        ['civile', 'La sécurité civile intervient face aux dangers comme les incendies ou les catastrophes.'],
        ['routière', 'La sécurité routière concerne la circulation.'],
      ],
      'C’est la Sécurité sociale.',
    ),
    libre(
      CATASTROPHE,
      'après une catastrophe, la police et la gendarmerie interviennent, avec la sécurité … : quel mot manque ?',
      ['civile', 'sécurité civile', 'la sécurité civile', 'securite civile'],
      [
        ['sociale', 'La Sécurité sociale protège face aux risques sociaux.'],
        ['routière', 'La sécurité routière concerne la circulation, pas les secours après une catastrophe.'],
      ],
      'La sécurité civile secourt les victimes, avec la police et la gendarmerie.',
    ),
  ],
  docs: [
    {
      title: 'La chute de Samir',
      lines: [
        'Samir, qui est couvreur, se blesse en tombant d’un toit.',
        'Il ne peut plus travailler pendant plusieurs mois.',
        'Les soins coûtent cher et ses économies ne suffiraient pas.',
      ],
      qs: [
        lecture(
          RISQUES_SOCIAUX,
          'Pourquoi cet accident est-il un risque social ?',
          'Samir ne pourrait pas y faire face avec ses seules ressources',
          [
            ['il s’est produit en hauteur', 'Le lieu ne suffit pas à définir un risque social.'],
            ['il a pollué une rivière', 'Le texte ne parle d’aucune pollution.'],
            ['Samir exerce le métier de couvreur', 'Un risque social peut toucher tout le monde.'],
          ],
          'La définition tient à la difficulté de faire face seul.',
        ),
        lecture(
          SECU,
          'Quelle solidarité peut intervenir ?',
          'la Sécurité sociale et le système public de santé',
          [
            ['seulement les économies de Samir', 'Elles ne suffiraient pas.'],
            ['le conseil de la vie collégienne', 'Il agit au collège.'],
            ['la loi sur la parité', 'Elle concerne les mandats politiques.'],
          ],
          'Ils participent à la solidarité nationale face aux risques sociaux.',
        ),
      ],
    },
    {
      title: 'Un été sec',
      lines: [
        'La mairie d’un village boisé distribue des consignes contre les feux.',
        'En août, un incendie se déclare : des habitants sont mis à l’abri.',
        'Après le feu, les familles touchées sont aidées et les bâtiments réparés.',
      ],
      qs: [
        lecture(
          MOYENS,
          'Quelle action du texte relève de la prévention ?',
          'la distribution de consignes avant le feu',
          [
            ['la mise à l’abri pendant l’incendie', 'C’est la mise en sécurité des personnes.'],
            ['l’aide aux familles touchées', 'C’est l’aide aux victimes.'],
            ['la réparation des bâtiments', 'C’est la reconstruction.'],
          ],
          'La prévention a lieu avant que le danger se produise.',
        ),
        lecture(
          ENVIRONNEMENT,
          'De quel type de risque s’agit-il ?',
          'un risque environnemental',
          [
            ['un risque social lié à l’âge', 'Le texte décrit un incendie qui touche un territoire.'],
            ['une discrimination', 'Personne n’est écarté selon un critère.'],
            ['un harcèlement', 'Le texte ne décrit aucune violence répétée contre une personne.'],
          ],
          'Les incendies sont des risques environnementaux.',
        ),
      ],
    },
  ],
};

// ——— Notion 5 : l'engagement ———

const engagement: Notion = {
  id: 'em5-engagement',
  version: 2,
  guide: true,
  title: 'S’engager : associations, jeunes élus, gestes solidaires',
  sources: ['loi-service-civique-2010'],
  hint: 'Repense au mémo : s’engager, c’est agir pour les autres, seul ou à plusieurs, à ta portée.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'L’**engagement**, c’est agir pour les autres : la **fraternité** fait de cette aide un devoir de chacun.',
    'Les **associations** contribuent à la solidarité et l’État peut les reconnaître : **intérêt public**, **exonération** fiscale.',
    'À ton âge, pense au **conseil municipal de jeunes** ou aux **cadets de la sécurité civile** ; plus tard, au **don du sang** ou au **service civique**.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'Le don de sang est un acte de citoyenneté et de solidarité.',
      source: SOURCE,
      citation: SANG,
    },
  ],
  faits: [
    avec(
      fait(
        FRATERNITE,
        [
          'D’après l’idéal de fraternité, de qui est-ce le devoir de venir en aide aux autres en cas de nécessité ?',
          'de chacun',
        ],
        [
          ['des élus seulement', 'La fraternité ne vise pas les seuls élus.'],
          ['des adultes de la famille seulement', 'Ce devoir dépasse la famille.'],
          ['de personne', 'La fraternité en fait un devoir.'],
        ],
        ['La fraternité suppose qu’il est du devoir de ', ' de venir en aide aux autres.', ['chacun', 'tous']],
        'Le devoir d’aide revient à chacun : c’est la source de l’engagement.',
      ),
      [
        'Demande-toi si l’aide est réservée à certaines personnes.',
        'Imagine un voisin en difficulté. La fraternité demande à chaque personne d’agir.',
      ],
      [
        'Cherche qui a ce devoir : une seule personne, un groupe ou davantage ?',
        'Pense à « chaque personne ». Écris le pronom qui le dit en un mot.',
      ],
    ),
    avec(
      fait(
        ASSOCIATIONS,
        ['Quels groupes de la société civile contribuent à la solidarité ?', 'les associations'],
        [
          ['les tribunaux', 'Les tribunaux rendent la justice : ce ne sont pas des groupes de la société civile.'],
          ['le Gouvernement', 'Le Gouvernement fait partie de l’État.'],
          ['les préfectures', 'Une préfecture est un service de l’État.'],
        ],
        ['Des citoyens qui s’unissent pour distribuer des repas forment des ', '.', ['associations', 'association']],
        'Les associations permettent d’agir ensemble pour les autres.',
      ),
      [
        'Repère les groupes formés par des citoyens, hors de l’État.',
        'Écarte les services de l’État. Pense à un groupe qui distribue des repas.',
      ],
      ['Pense au groupe de citoyens qui distribue des repas.', 'Cherche le nom tiré du verbe « s’associer ».'],
    ),
    avec(
      expert(
        fait(
          RECONNAISSANCE,
          [
            'Comment l’État peut-il reconnaître le rôle d’une association ?',
            'par l’intérêt public et une exonération fiscale',
          ],
          [
            ['en lui donnant le droit de voter les lois', 'Les associations ne votent pas les lois.'],
            ['en la transformant en tribunal', 'Une association ne juge pas.'],
            ['en lui interdisant d’aider', 'La reconnaissance encourage son action.'],
          ],
          ['L’État peut reconnaître une association d’intérêt ', ' (comme dans « école … »).', ['public']],
          'La reconnaissance passe par l’intérêt public et l’exonération fiscale.',
        ),
      ),
      [
        'Demande-toi ce qui encouragerait une association à continuer.',
        'Écarte les pouvoirs qu’une association n’a pas, comme voter les lois. Garde l’encouragement.',
      ],
      [
        'Pense au mot employé aussi dans « école … » ou « service … ».',
        'Écris cet adjectif. Il désigne ce qui concerne tout le monde.',
      ],
    ),
    avec(
      fait(
        SANG,
        ['Quel geste est présenté comme un acte de citoyenneté et de solidarité ?', 'le don du sang'],
        [
          ['l’achat d’un téléphone', 'Un achat personnel n’est pas un acte de solidarité.'],
          ['le refus d’aider un blessé', 'Refuser d’aider va contre la fraternité.'],
          ['la copie sur un camarade', 'Copier ne sert pas les autres.'],
        ],
        ['Le don du ', ' est un acte de citoyenneté et de solidarité.', ['sang']],
        'Donner son sang aide des personnes que l’on ne connaît pas.',
      ),
      [
        'Cherche le geste qui aide des personnes inconnues.',
        'Écarte les achats et les gestes qui nuisent. Un don peut sauver un malade.',
      ],
      [
        'Pense à ce qu’un adulte donne pour soigner des malades, avec une piqûre au bras.',
        'Cherche le liquide rouge qui circule dans le corps. Écris son nom.',
      ],
    ),
    avec(
      fait(
        JEUNES,
        [
          'Dans quelle instance des jeunes peuvent-ils s’engager à l’échelle de la commune ?',
          'un conseil municipal de jeunes',
        ],
        [
          ['le Sénat', 'Le Sénat ne représente pas les jeunes d’une commune.'],
          ['un tribunal', 'Des jeunes n’y siègent pas pour représenter la commune.'],
          ['un jury d’assises', 'Ce n’est pas une instance pour les jeunes.'],
        ],
        ['Dans leur commune, des élèves peuvent siéger au conseil municipal de ', '.', ['jeunes', 'jeune', 'enfants']],
        'Les conseils municipaux de jeunes permettent de s’engager près de chez soi.',
      ),
      [
        'Pense à ce qu’une mairie peut proposer aux habitants de ton âge.',
        'Écarte le Sénat et les tribunaux. Imagine des élèves élus qui conseillent le maire.',
      ],
      [
        'Pense aux personnes qui siègent dans ce conseil réservé à la jeunesse.',
        'Écris qui y siège, au pluriel. Ce ne sont pas des adultes.',
      ],
    ),
    avec(
      fait(
        CADETS,
        [
          'Quel dispositif permet à des jeunes de s’impliquer dans la sécurité civile ?',
          'les cadets de la sécurité civile',
        ],
        [
          ['la majorité numérique', 'Elle concerne l’inscription sur les réseaux sociaux.'],
          ['la parité', 'La parité vise un égal accès des femmes et des hommes.'],
          ['le Défenseur des droits', 'Cette autorité défend des droits ; ce n’est pas un dispositif pour les jeunes.'],
        ],
        ['Le dispositif des ', ' de la sécurité civile s’adresse à des jeunes.', ['cadets', 'cadet']],
        'Les cadets de la sécurité civile découvrent la prévention des risques.',
      ),
      [
        'Imagine des élèves qui apprennent à prévenir un incendie.',
        'Écarte les règles et les autorités. Cherche le nom d’un groupe de jeunes volontaires.',
      ],
      [
        'Pense au nom donné à ces jeunes qui apprennent la sécurité civile.',
        'Cherche un mot au pluriel. Il commence par « cad ».',
      ],
    ),
    avec(
      fait(
        PARCOURS,
        [
          'Lequel de ces dispositifs est une forme d’engagement pour la Nation citée par le programme ?',
          'le service civique',
        ],
        [
          ['le permis de conduire', 'Passer le permis sert un but personnel.'],
          ['les vacances scolaires', 'Ce n’est pas un engagement.'],
          ['l’abonnement à une plateforme', 'Un abonnement est un achat.'],
        ],
        [
          'Le service ',
          ' propose à un jeune volontaire une mission d’intérêt général : c’est un engagement pour la Nation.',
          ['civique'],
        ],
        'Le service civique est une façon de s’engager pour la Nation.',
      ),
      [
        'Cherche la mission volontaire au service de l’intérêt général.',
        'Écarte les achats, les loisirs et les permis. Ils servent surtout une seule personne.',
      ],
      [
        'Complète le nom d’une mission volontaire pour un jeune adulte.',
        'Pense au mot de la famille de « civisme ». Écris l’adjectif.',
      ],
    ),
  ],
  paires3: [
    ['Don du sang', 'Aider des malades ou des blessés'],
    ['Conseil municipal de jeunes', 'S’engager pour sa commune'],
    ['Cadets de la sécurité civile', 'Découvrir la prévention des risques'],
  ],
  paires5: [
    ['Association', 'Acteur de la société civile'],
    ['Exonération fiscale', 'Reconnaissance par l’État'],
    ['Service civique', 'Engagement pour la Nation'],
    ['Conseil municipal de jeunes', 'Engagement dans la commune'],
    ['Don du sang', 'Acte de citoyenneté et de solidarité'],
  ],
  libres: [
    avec(
      libre(
        ASSOCIATIONS,
        'quel nom donne-t-on à un groupe de la société civile où l’on s’unit, par exemple pour distribuer des repas ?',
        ['association', 'une association', 'l’association', 'associations', 'ONG', 'une ONG'],
        [
          ['tribunal', 'Un tribunal rend la justice.'],
          ['préfecture', 'Une préfecture est un service de l’État.'],
        ],
        'C’est une association.',
      ),
      [
        'Pense au groupe où des citoyens s’unissent pour agir.',
        'Écarte le tribunal et la préfecture, liés à la justice et à l’État.',
      ],
    ),
    avec(
      libre(
        SANG,
        'quel don est présenté comme un acte de citoyenneté et de solidarité : le don de … ?',
        ['sang', 'don de sang', 'don du sang', 'le don du sang', 'le don de sang', 'plasma'],
        [
          ['jouets', 'Ce geste peut être généreux, mais le programme cite ici un autre don.'],
          ['argent', 'Le don cité vient directement du corps et sert à soigner.'],
        ],
        'Le programme cite le don de sang.',
      ),
      [
        'Pense à ce qu’on prélève au bras pour soigner des malades.',
        'Écarte les jouets et l’argent. Cherche un liquide du corps.',
      ],
    ),
    avec(
      libre(
        PARCOURS,
        'comment s’appelle le dispositif qui permet à un jeune volontaire de s’engager pour la Nation en accomplissant une mission d’intérêt général ? Écris son nom en deux mots.',
        ['service civique', 'le service civique'],
        [
          ['service public', 'Un service public rend un service à tous ; on cherche une forme d’engagement.'],
          ['service militaire', 'Le service militaire se fait dans les armées ; on cherche ici un dispositif civil.'],
        ],
        'Il s’agit du service civique.',
      ),
      [
        'Pense à la mission volontaire d’intérêt général proposée aux jeunes.',
        'Écris deux mots. Le second est de la famille de « civisme ».',
      ],
    ),
  ],
  docs: [
    {
      title: 'La collecte de Lina',
      lines: [
        'Lina remarque que des familles du quartier manquent de produits d’hygiène.',
        'Avec deux camarades, elle propose une collecte au collège.',
        'La principale donne son accord.',
        'Des voisins réunis dans un groupe déclaré se chargent de la distribution.',
      ],
      qs: [
        avec(
          libre(
            FRATERNITE,
            'Quel mot de la devise l’initiative de Lina fait-elle surtout vivre ?',
            ['fraternité', 'la fraternité', 'fraternite'],
            [
              ['liberté', 'La liberté ne parle pas d’abord d’entraide.'],
              ['égalité', 'L’égalité concerne les droits ; ici, on vient en aide.'],
            ],
            'Venir en aide à ceux qui en ont besoin relève de la fraternité.',
          ),
          [
            'Rappelle-toi les trois mots de la devise de la République.',
            'Choisis celui qui ressemble au mot « frère ».',
          ],
        ),
        avec(
          libre(
            ASSOCIATIONS,
            'Comment appelle-t-on le groupe de voisins de la dernière ligne ?',
            ['association', 'une association', 'l’association', 'ONG', 'une ONG'],
            [
              ['mairie', 'La mairie dirige la commune.'],
              ['préfecture', 'Une préfecture est un service de l’État.'],
            ],
            'Ces voisins forment une association.',
          ),
          [
            'Relis la dernière ligne : ce groupe ne dépend pas de l’État.',
            'Cherche le nom tiré du verbe « s’associer ».',
          ],
        ),
        avec(
          libre(
            'engagement et sens des responsabilités',
            'Lina agit pour les autres. Écris le nom qui désigne ce choix d’agir.',
            [
              'engagement',
              'un engagement',
              'l’engagement',
              's’engager',
              'solidarité',
              'la solidarité',
              'bénévolat',
              'le bénévolat',
            ],
            [
              ['élection', 'Lina n’est candidate à rien.'],
              ['impôt', 'Une collecte n’est pas un versement obligatoire.'],
            ],
            'Agir pour les autres, c’est un engagement.',
          ),
          ['Observe ce que Lina décide de faire pour des familles.', 'Cherche le nom tiré du verbe « s’engager ».'],
        ),
      ],
    },
    {
      title: 'Une voix pour le quartier',
      lines: [
        'Élu par des jeunes de sa ville, Adam interroge des habitants.',
        'Plusieurs signalent un passage piéton mal éclairé.',
        'Adam présente le problème à la réunion des jeunes élus, près du maire.',
        'Plus grand, il voudrait être volontaire pour une mission d’intérêt général.',
      ],
      qs: [
        avec(
          libre(
            JEUNES,
            'Dans quelle instance Adam siège-t-il près du maire ? Écris son nom complet.',
            [
              'conseil municipal de jeunes',
              'conseil municipal des jeunes',
              'un conseil municipal de jeunes',
              'le conseil municipal de jeunes',
              'le conseil municipal des jeunes',
              'conseil municipal d’enfants',
              'conseil municipal des enfants',
              'conseil municipal junior',
              'conseil municipal jeunes',
              'conseil des jeunes',
              'CMJ',
            ],
            [
              ['Sénat', 'Le Sénat ne siège pas près d’un maire.'],
              ['tribunal', 'Adam ne juge personne.'],
            ],
            'Adam siège au conseil municipal de jeunes.',
          ),
          [
            'Repère qui a élu Adam et près de qui il se réunit.',
            'Trouve le nom : un conseil, lié à la mairie, réservé à la jeunesse.',
          ],
        ),
        avec(
          libre(
            PARCOURS,
            'Quel dispositif correspond au projet de la dernière ligne ? Écris son nom.',
            ['service civique', 'le service civique', 'un service civique'],
            [
              ['service public', 'Un service public rend un service à tous ; on cherche une forme d’engagement.'],
              ['service militaire', 'Le texte ne parle pas des armées.'],
            ],
            'La mission volontaire d’intérêt général est le service civique.',
          ),
          [
            'Relis la dernière ligne : un volontaire, une mission pour tous.',
            'Écris deux mots. Le second est de la famille de « civisme ».',
          ],
        ),
        avec(
          libre(
            FRATERNITE,
            'Adam agit pour les autres. Quel mot de la devise fait de l’entraide un devoir ?',
            ['fraternité', 'la fraternité', 'fraternite'],
            [
              ['laïcité', 'Aucune question de religion n’est posée.'],
              ['majorité', 'Aucun vote n’a lieu dans cette question.'],
            ],
            'La fraternité fait de l’aide un devoir de chacun.',
          ),
          ['Rappelle-toi la devise de la République.', 'Choisis le mot qui ressemble à « frère ».'],
        ),
      ],
    },
  ],
};

export const EGALITE_FRATERNITE_SKILLS: readonly Skill[] = [
  egaliteFemmesHommes,
  discriminations,
  solidarite,
  risques,
  engagement,
].map(notion);
