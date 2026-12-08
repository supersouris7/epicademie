import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees-reproduction.ts';
import { genererGuide } from './reproduction-guide.ts';
import { saisieur } from './reproduction-kit.ts';

// ——— Maîtrise de la reproduction : contraception, prévention des IST, aide à la procréation ———

const DEFS = {
  contraception: 'l’ensemble des moyens qui visent à empêcher la fécondation lors des rapports sexuels',
  préservatif: 'l’étui placé lors d’un rapport sexuel, qui sert de contraceptif et protège des IST',
  pilule: 'le comprimé hormonal pris régulièrement, qui empêche la fécondation en bloquant notamment l’ovulation',
  implant: 'le petit bâtonnet inséré sous la peau du bras, qui libère une hormone bloquant l’ovulation',
  dépistage: 'la recherche d’une infection, même sans symptôme, grâce à un test',
  vaccination: 'le fait de recevoir un vaccin, qui permet par exemple d’éviter un cancer dû au papillomavirus',
  'contraception d’urgence':
    'une méthode de rattrapage après un rapport non protégé, pour éviter une grossesse non souhaitée',
  'fécondation in vitro': 'la technique qui provoque la rencontre d’un ovule et d’un spermatozoïde en laboratoire',
  'insémination artificielle': 'la technique qui dépose des spermatozoïdes préparés directement dans l’utérus',
} as const;
type Terme = keyof typeof DEFS;

const REPERES: Readonly<Record<Terme, string>> = {
  contraception: 'Cherche les moyens d’éviter une grossesse non souhaitée.',
  préservatif: 'Cherche le moyen qui protège aussi des IST.',
  pilule: 'Cherche un comprimé hormonal pris régulièrement.',
  implant: 'Repère un objet placé sous la peau, qui agit longtemps.',
  dépistage: 'Cherche comment savoir si l’on est infecté.',
  vaccination: 'Pense au fait de recevoir un vaccin.',
  'contraception d’urgence': 'Repère qu’elle intervient après le rapport, le plus tôt possible.',
  'fécondation in vitro': 'Retiens que « in vitro » signifie hors du corps.',
  'insémination artificielle': 'Retiens qu’ici, la fécondation a ensuite lieu dans le corps.',
};

const INDICE =
  'Demande-toi à quoi sert la technique : éviter une grossesse, prévenir une infection ou aider à concevoir.';

const saisie = saisieur(DEFS, INDICE);

export const maitriseReproduction: Skill = {
  id: 'v4-maitrise-reproduction',
  title: 'La maîtrise de la reproduction',
  levels: 5,
  version: 2,
  sens: [
    {
      type: 'metier',
      text: 'Les soignants : un contraceptif hormonal se prescrit après une consultation médicale.',
      source: 'inserm-contraception',
      citation:
        'les contraceptifs hormonaux doivent faire l’objet d’une prescription, réalisée à l’issue d’une consultation médicale',
    },
  ],
  lesson: {
    memo: [
      'La **contraception** évite une grossesse non souhaitée : **pilule**, **implant** ou **préservatif**.',
      'Contre les **IST**, utilise le **préservatif** et pense au **dépistage**.',
      'Après un rapport non protégé, agis vite avec la **contraception d’urgence**.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « fertilité, grossesse, respect de l’autre, choix raisonné de la procréation, contraception, prévention des infections sexuellement transmissibles ».`,
    sources: [
      PROGRAMME,
      'academie-contraception',
      'academie-preservatif',
      'academie-pilule',
      'inserm-contraception',
      'inserm-amp',
      'spf-ist',
      'spf-vih',
      'spf-papillomavirus',
      'spf-chlamydiae',
    ],
  },
  generate: genererGuide<Terme>({
    defs: DEFS,
    reperes: REPERES,
    indice: INDICE,
    simples: ['contraception', 'dépistage', 'fécondation in vitro'],
    cas: [
      {
        prompt: 'Quel moyen de contraception protège aussi des infections sexuellement transmissibles ?',
        bonne: 'le préservatif',
        fausses: [
          ['la pilule', 'La pilule agit sur les hormones : elle ne fait pas barrière aux infections.'],
          ['l’implant', 'L’implant agit sur l’ovulation, pas sur la transmission des infections.'],
          [
            'le dispositif intra-utérin au cuivre',
            'Placé dans l’utérus, il vise à éviter une grossesse, pas à empêcher une infection.',
          ],
        ],
        indice: 'Quel moyen forme une barrière lors du rapport ?',
        explication: [
          'Cherche le moyen qui forme une barrière pendant le rapport.',
          'Retiens qu’il évite la grossesse et protège aussi des IST.',
        ],
      },
      {
        prompt: 'Comment agit une pilule contraceptive ?',
        bonne: 'elle bloque notamment l’ovulation',
        fausses: [
          ['elle forme une barrière physique', 'C’est le principe du préservatif.'],
          ['elle détruit les infections', 'Un contraceptif hormonal n’agit pas contre les infections.'],
          ['elle déclenche l’accouchement', 'Un contraceptif sert à éviter une grossesse.'],
        ],
        indice: 'Que fait une hormone de contraception sur l’ovaire ?',
        explication: [
          'Pense à l’effet d’une hormone sur l’ovaire.',
          'Retiens que la pilule empêche ainsi la fécondation.',
        ],
      },
      {
        prompt: 'Après un rapport non protégé, quelle conduite est responsable pour éviter une grossesse ?',
        bonne: 'recourir sans attendre à une contraception d’urgence',
        fausses: [
          [
            'attendre plusieurs semaines avant d’agir',
            'Plus la contraception d’urgence est rapide, plus elle est efficace.',
          ],
          ['commencer la pilule le mois suivant', 'Cela ne rattrape pas le rapport déjà eu.'],
          ['ne rien faire car le risque est nul', 'Un rapport non protégé expose à une grossesse.'],
        ],
        indice: 'Le temps compte.',
        explication: [
          'Retiens que plus on agit vite, plus c’est efficace.',
          'Pense à la pharmacie ou à l’infirmerie scolaire.',
        ],
      },
      {
        prompt: 'Dans un couple, une personne refuse un rapport sexuel. Quel comportement est responsable ?',
        bonne: 'respecter son refus',
        fausses: [
          ['insister jusqu’à obtenir un accord', 'Insister ne respecte pas le choix de l’autre.'],
          ['décider à sa place', 'Chacun décide pour soi-même.'],
          ['la menacer de mettre fin à la relation', 'Une menace n’est pas un respect de l’autre.'],
        ],
        indice: 'Le programme associe la sexualité au respect de l’autre.',
        explication: [
          'Pense au choix de chaque personne.',
          'Retiens qu’un comportement responsable respecte toujours un refus.',
        ],
      },
      {
        prompt: 'Comment les IST se transmettent-elles principalement ?',
        bonne: 'lors de rapports sexuels',
        fausses: [
          ['en se serrant la main', 'Ce geste n’est pas la voie principale de transmission.'],
          ['en regardant une personne infectée', 'Une infection ne se transmet pas par le regard.'],
          ['en partageant une salle de classe', 'Être dans la même pièce ne suffit pas.'],
        ],
        indice: 'Relis ce que signifient les trois lettres du sigle.',
        explication: [
          'Relis ce que veulent dire les lettres IST.',
          'Repère le mot « sexuellement » : il indique la voie principale.',
        ],
      },
    ],
    rangements: [
      {
        prompt: 'Range les étapes d’une fécondation in vitro.',
        suite: [
          'on prélève les gamètes',
          'on met l’ovule et les spermatozoïdes en contact en laboratoire',
          'un embryon se développe',
          'l’embryon est transféré dans l’utérus',
        ],
        indice: 'Les gamètes doivent être recueillis avant de se rencontrer.',
        guide: [
          'Commence par recueillir les gamètes.',
          'Suis la suite : rencontre en laboratoire, embryon, puis utérus.',
        ],
      },
      {
        prompt: 'Range les actions responsables après un rapport non protégé.',
        suite: [
          'aller vite en pharmacie ou à l’infirmerie scolaire',
          'y prendre la contraception d’urgence',
          'faire plus tard un dépistage des IST',
        ],
        indice: 'On cherche d’abord une aide, puis on agit contre la grossesse, puis on vérifie les infections.',
        guide: [
          'Cherche d’abord une aide, sans attendre.',
          'Agis ensuite contre la grossesse, puis vérifie les infections.',
        ],
      },
    ],
    trous: [
      {
        prompt: 'Complète la prévention des IST.',
        parts: ['Le ', ' et le ', ' sont des moyens de prévention des IST.'],
        choix: [
          [['préservatif', 'dispositif au cuivre', 'comprimé contraceptif'], 0],
          [['dépistage', 'dispositif au cuivre', 'comprimé contraceptif'], 0],
        ],
        indice: 'L’un forme une barrière, l’autre recherche l’infection.',
        guide: ['Cherche le moyen qui fait barrière.', 'Cherche ensuite le test qui recherche une infection.'],
      },
      {
        prompt: 'Complète le rôle des aides à la procréation.',
        parts: [
          'En ',
          ', la rencontre des gamètes a lieu en laboratoire ; l’embryon est ensuite transféré dans l’',
          '.',
        ],
        choix: [
          [['fécondation in vitro', 'contraception', 'insémination artificielle'], 0],
          [['estomac', 'utérus', 'hypophyse'], 1],
        ],
        indice: '« Hors du corps » : quelle technique ?',
        guide: ['Repère les mots « en laboratoire ».', 'Cherche ensuite l’organe où se déroule la grossesse.'],
      },
      {
        prompt: 'Complète à propos du VIH.',
        parts: ['Le VIH affaiblit le système ', ' ; sans traitement, il est responsable du ', '.'],
        choix: [
          [['immunitaire', 'digestif', 'osseux'], 0],
          [['rhume', 'sida', 'diabète'], 1],
        ],
        indice: 'Le VIH touche les défenses du corps.',
        guide: [
          'Pense aux défenses du corps, que ce virus affaiblit.',
          'Cherche le nom de la maladie qui apparaît sans traitement.',
        ],
      },
    ],
    faciles: [
      saisie('contraception', ['la'], ['dépistage', 'vaccination']),
      saisie(
        'préservatif',
        ['le', 'un'],
        ['implant', 'pilule'],
        [
          'préservatif masculin',
          'le préservatif masculin',
          'preservatif masculin',
          'le preservatif masculin',
          'préservatif féminin',
          'le préservatif féminin',
          'preservatif feminin',
          'le preservatif feminin',
          'condom',
          'le condom',
        ],
      ),
      saisie('pilule', ['la'], ['implant', 'préservatif'], ['pilule contraceptive', 'la pilule contraceptive']),
    ],
    saisies: [
      saisie('implant', ['l’', 'un'], ['pilule', 'préservatif'], ['implant contraceptif', 'l’implant contraceptif']),
      saisie('dépistage', ['le'], ['vaccination', 'contraception']),
      saisie('fécondation in vitro', ['la'], ['insémination artificielle', 'contraception'], ['FIV', 'la FIV']),
      saisie(
        'insémination artificielle',
        ['l’', 'une'],
        ['fécondation in vitro', 'implant'],
        ['insémination', 'l’insémination', 'insemination', 'l’insemination'],
      ),
    ],
    series: [
      [
        ['préservatif', 'fait barrière et protège aussi des IST'],
        ['pilule', 'comprimé hormonal à prendre régulièrement'],
        ['implant', 'bâtonnet sous la peau du bras'],
        ['dispositif intra-utérin au cuivre', 'placé dans l’utérus, le cuivre agit sur les spermatozoïdes'],
        ['contraception d’urgence', 'rattrapage après un rapport non protégé'],
      ],
      [
        ['VIH', 'affaiblit le système immunitaire'],
        ['papillomavirus', 'un vaccin permet d’éviter des cancers qu’il peut provoquer'],
        ['chlamydia', 'préservatif et dépistage limitent les contaminations'],
        ['insémination artificielle', 'spermatozoïdes déposés dans l’utérus'],
        ['fécondation in vitro', 'rencontre des gamètes en laboratoire'],
      ],
    ],
    pieges: [
      {
        prompt: 'Une personne prend la pilule. Est-elle protégée contre les IST ?',
        bonne: 'non, la pilule ne protège pas des IST ; le préservatif reste nécessaire',
        fausses: [
          [
            'oui, tout contraceptif protège des IST',
            'Éviter une grossesse ne suffit pas à protéger : c’est le préservatif qui fait barrière aux infections.',
          ],
          ['oui, mais seulement contre le VIH', 'La pilule agit sur les hormones, pas sur les virus.'],
          ['oui, si elle est prise tous les jours', 'La régularité sert à éviter une grossesse, pas une infection.'],
        ],
        indice: 'La pilule agit-elle comme une barrière ?',
        explication: [
          'Demande-toi si la pilule forme une barrière.',
          'Sépare les deux buts : éviter une grossesse, éviter une infection.',
        ],
      },
      {
        prompt: 'Une infection comme le VIH peut-elle passer inaperçue ?',
        bonne: 'oui, elle peut rester sans symptôme pendant plusieurs années : seul un test renseigne',
        fausses: [
          [
            'non, elle provoque toujours des signes immédiats',
            'L’infection peut rester asymptomatique plusieurs années.',
          ],
          ['oui, mais seulement quelques heures', 'La période sans signes peut durer des années.'],
          ['non, car le préservatif la rend visible', 'Le préservatif sert à se protéger, pas à diagnostiquer.'],
        ],
        indice: 'Pourquoi recommande-t-on le dépistage ?',
        explication: [
          'Pense à une personne infectée qui ne remarque rien.',
          'Retiens que seul un test permet alors de savoir.',
        ],
      },
      {
        prompt: 'À quoi sert la procréation médicalement assistée ?',
        bonne: 'aider à obtenir une grossesse grâce à des techniques médicales',
        fausses: [
          ['empêcher une grossesse', 'C’est le but de la contraception.'],
          ['soigner une IST', 'Cette technique concerne la conception d’un enfant, pas les infections.'],
          ['déclencher la puberté', 'La puberté dépend des hormones de la personne.'],
        ],
        indice: 'Que signifie « assistée » ?',
        explication: [
          'Repère le mot « assistée » : il signifie aidée.',
          'Sépare cette aide de la contraception, qui évite la grossesse.',
        ],
      },
    ],
    dossiers: [
      {
        titre: 'Fiche conseil fictive « centre Les Pins »',
        lignes: [
          'Fiche (inventée) d’un centre de santé sexuelle.',
          'Une personne ne souhaite pas de grossesse et veut aussi se protéger des IST avec un nouveau partenaire.',
          'Elle demande quels moyens associer.',
        ],
        questions: [
          {
            prompt: 'Quelle réponse correspond à ses deux objectifs ?',
            bonne: 'utiliser un préservatif et réaliser un dépistage des IST',
            fausses: [
              ['prendre seulement la pilule', 'La pilule ne protège pas des IST.'],
              ['poser seulement un implant', 'L’implant agit sur l’ovulation, pas sur la transmission des infections.'],
              ['faire seulement un dépistage', 'Un test informe mais n’empêche ni une grossesse ni une contamination.'],
            ],
            indice: 'Il faut répondre à la grossesse et aux infections.',
            explication: [
              'Note les deux buts : éviter une grossesse et éviter les IST.',
              'Cherche le moyen qui fait les deux, puis pense au test.',
            ],
          },
          {
            prompt: 'Pourquoi le centre conseille-t-il un dépistage même sans symptôme ?',
            bonne: 'certaines infections peuvent rester sans signe pendant longtemps',
            fausses: [
              ['le dépistage remplace le préservatif', 'Il informe, il ne protège pas pendant le rapport.'],
              ['le dépistage évite une grossesse', 'Ce n’est pas un moyen de contraception.'],
              ['les IST se voient toujours à l’œil nu', 'Certaines infections restent silencieuses.'],
            ],
            indice: 'Pense au VIH.',
            explication: [
              'Pense au VIH, qui peut rester sans symptôme.',
              'Retiens que le test révèle une infection invisible.',
            ],
          },
        ],
      },
      {
        titre: 'Consultation fictive « couple M »',
        lignes: [
          'Compte rendu (inventé) d’une consultation.',
          'Un couple souhaite un enfant ; les spermatozoïdes sont peu mobiles.',
          'Le médecin propose de réaliser la rencontre des gamètes en laboratoire puis de transférer un embryon.',
        ],
        questions: [
          {
            prompt: 'Quelle technique le compte rendu décrit-il ?',
            bonne: 'la fécondation in vitro',
            fausses: [
              [
                'l’insémination artificielle',
                'Elle dépose les spermatozoïdes dans l’utérus : la fécondation a lieu dans le corps.',
              ],
              ['la contraception d’urgence', 'Elle sert à éviter une grossesse.'],
              ['le dépistage', 'Il recherche une infection.'],
            ],
            indice: 'Où se déroule la rencontre des gamètes ?',
            explication: [
              'Repère où se passe la rencontre des gamètes.',
              'Relève ensuite qu’un embryon est transféré.',
            ],
          },
          {
            prompt: 'Après le transfert, où l’embryon doit-il s’installer pour que la grossesse se poursuive ?',
            bonne: 'dans l’utérus',
            fausses: [
              ['dans l’ovaire', 'L’ovaire forme les ovules, la grossesse n’y a pas lieu.'],
              ['dans la vessie', 'La vessie contient l’urine.'],
              ['dans l’hypophyse', 'Cette glande est dans la tête et produit des hormones.'],
            ],
            indice: 'C’est l’organe de la gestation.',
            explication: ['Cherche l’organe de la grossesse.', 'Retiens que l’embryon y est transféré.'],
          },
        ],
      },
    ],
  }),
};
