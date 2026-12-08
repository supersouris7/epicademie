import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees-nerveux.ts';
import { genererGuide } from './reproduction-guide.ts';
import { saisieur } from './reproduction-kit.ts';

// ——— Le réflexe : une réponse involontaire dont le centre nerveux peut être la moelle épinière ———

const DEFS = {
  réflexe: 'une réponse involontaire, immédiate et prévisible à un stimulus précis',
  stimulus: 'un agent, comme la lumière ou la chaleur, capable de provoquer une réponse de l’organisme',
  'arc réflexe': 'le trajet du message, du récepteur au centre nerveux puis jusqu’à l’organe qui répond',
  'moelle épinière': 'le centre nerveux logé dans la colonne vertébrale',
  effecteur: 'l’organe, par exemple un muscle, qui exécute la réponse',
  'nerf sensitif': 'le nerf qui conduit le message vers le centre nerveux',
  'nerf moteur': 'le nerf qui conduit le message du centre nerveux vers le muscle',
} as const;
type Terme = keyof typeof DEFS;

const REPERES: Readonly<Record<Terme, string>> = {
  réflexe: 'Cherche le nom d’une réponse qu’on ne décide pas.',
  stimulus: 'Cherche ce qui déclenche la réponse.',
  'arc réflexe': 'Cherche le nom d’un trajet, et non d’un organe.',
  'moelle épinière': 'Pense au centre nerveux protégé par les vertèbres.',
  effecteur: 'Cherche l’organe qui agit à la fin du trajet.',
  'nerf sensitif': 'Cherche le nerf qui apporte l’information au centre.',
  'nerf moteur': 'Cherche le nerf qui porte la commande vers le muscle.',
};

const INDICE = 'Repère s’il s’agit d’une réponse, de ce qui la déclenche, d’un trajet, d’un nerf ou d’un organe.';

const saisie = saisieur(DEFS, INDICE);

export const reflexe: Skill = {
  id: 'v4-reflexe',
  title: 'Le réflexe',
  levels: 5,
  version: 2,
  sens: [
    {
      type: 'savais-tu',
      text: 'Ta main peut quitter une source de chaleur avant que ton cerveau ait reconnu la douleur.',
      source: 'inserm-douleur',
      citation:
        'la main a été dégagée de la source de chaleur avant même ce décryptage, grâce à un arc réflexe situé au sein de la moelle épinière.',
    },
  ],
  lesson: {
    memo: [
      'Un **réflexe** est une réponse involontaire et rapide à un **stimulus**.',
      'Par exemple, ta main quitte une plaque brûlante avant que tu aies mal.',
      'Le message va du récepteur à la **moelle épinière**, puis repart vers le muscle.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Message nerveux, centres nerveux, nerfs, cellules nerveuses ».`,
    sources: [PROGRAMME, 'academie-reflexe', 'academie-nerf', 'academie-moelle', 'cnrtl-stimulus', 'inserm-douleur'],
  },
  generate: genererGuide<Terme>({
    defs: DEFS,
    reperes: REPERES,
    indice: INDICE,
    simples: ['réflexe', 'stimulus', 'effecteur'],
    cas: [
      {
        prompt: 'Laquelle de ces actions est un réflexe ?',
        bonne: 'retirer sa main d’une plaque brûlante avant même d’avoir mal',
        fausses: [
          ['écrire son nom', 'On décide d’écrire : c’est un mouvement volontaire.'],
          ['choisir un dessert', 'C’est un choix.'],
          ['répondre à une question en classe', 'On réfléchit avant de répondre.'],
        ],
        indice: 'Cherche la réponse qu’on ne décide pas.',
        explication: [
          'Demande-toi, pour chaque action, si la personne la décide.',
          'Garde l’action faite sans choix, tout de suite.',
        ],
      },
      {
        prompt: 'Main sur une surface brûlante : quel événement arrive en premier ?',
        bonne: 'la main est retirée',
        fausses: [
          ['la douleur est perçue', 'La main est retirée avant ce décryptage par le cerveau.'],
          ['la personne choisit ce qu’elle va faire', 'Le retrait ne résulte pas d’un choix.'],
          ['le muscle attend une décision', 'La réponse ne dépend pas d’une décision.'],
        ],
        indice: 'Le trajet le plus court agit avant la perception.',
        explication: [
          'Compare la vitesse du geste et celle de la douleur.',
          'Retiens que le cerveau identifie la douleur après le retrait.',
        ],
      },
      {
        prompt: 'Une main touche une surface brûlante et se retire aussitôt. Quel centre nerveux permet ce réflexe ?',
        bonne: 'la moelle épinière',
        fausses: [
          ['le muscle du bras', 'Le muscle exécute la réponse : ce n’est pas un centre nerveux.'],
          ['la peau', 'La peau porte des récepteurs.'],
          ['le cœur', 'Le cœur assure la circulation du sang.'],
        ],
        indice: 'Suis l’arc réflexe : où le message arrivé par le nerf sensitif passe-t-il vers le nerf moteur ?',
        explication: [
          'Suis le message de la peau jusqu’au muscle du bras.',
          'Cherche le centre situé dans la colonne vertébrale.',
        ],
      },
      {
        prompt: 'Qu’est-ce qui distingue un réflexe d’un mouvement volontaire ?',
        bonne: 'il se produit sans qu’on le décide',
        fausses: [
          ['il n’a besoin d’aucun message nerveux', 'Un réflexe repose sur un message nerveux.'],
          ['il n’utilise aucun muscle', 'La réponse peut être une contraction musculaire.'],
          ['il dépend du choix de la personne', 'Au contraire, il est involontaire.'],
        ],
        indice: 'Pense à la volonté.',
        explication: [
          'Compare le retrait d’une main brûlée et l’écriture de ton nom.',
          'Cherche la différence : décide-t-on de ce geste ?',
        ],
      },
      {
        prompt: 'Laquelle de ces actions n’est pas un réflexe ?',
        bonne: 'appuyer sur un interrupteur pour allumer la lampe',
        fausses: [
          [
            'retirer sa main d’une plaque brûlante avant d’avoir mal',
            'Ce retrait se fait sans décision : c’est un réflexe.',
          ],
          [
            'tendre la jambe, sans le vouloir, après un coup sous la rotule',
            'La jambe répond sans décision : c’est un réflexe.',
          ],
          ['écarter sa main d’une flamme sans l’avoir décidé', 'Une réponse non décidée à la chaleur est un réflexe.'],
        ],
        indice: 'Cherche le geste que la personne choisit de faire.',
        explication: [
          'Cherche l’action qu’on choisit de faire.',
          'Écarte les gestes qui partent tout seuls après un stimulus.',
        ],
      },
    ],
    rangements: [
      {
        prompt: 'Range les étapes d’un arc réflexe.',
        suite: [
          'un stimulus agit sur un récepteur',
          'le nerf sensitif conduit le message vers la moelle épinière',
          'la moelle épinière élabore la réponse',
          'le nerf moteur conduit le message vers le muscle',
          'le muscle se contracte',
        ],
        indice: 'Commence par ce qui déclenche et termine par l’action.',
        guide: [
          'Commence par le stimulus et le récepteur.',
          'Passe par le centre nerveux, puis termine par le muscle.',
        ],
      },
      {
        prompt: 'Main sur une surface brûlante : range les événements.',
        suite: [
          'la main touche la surface brûlante',
          'la main est retirée grâce à la moelle épinière',
          'le cerveau identifie la douleur',
        ],
        indice: 'Le retrait n’attend pas la perception.',
        guide: [
          'Commence par le contact avec la surface brûlante.',
          'Place le retrait de la main avant la douleur identifiée.',
        ],
      },
    ],
    trous: [
      {
        prompt: 'Complète la définition.',
        parts: ['Un réflexe est une réponse ', ' à un stimulus ; elle est immédiate et ', '.'],
        choix: [
          [['involontaire', 'décidée', 'facultative'], 0],
          [['prévisible', 'imprévisible', 'lente'], 0],
        ],
        indice: 'La volonté n’intervient pas, et on peut s’attendre à la réponse.',
        guide: [
          'Pense à une main qui se retire d’une flamme.',
          'Demande-toi si on le décide et si on pouvait le prévoir.',
        ],
      },
      {
        prompt: 'Complète : les nerfs de l’arc réflexe.',
        parts: [
          'Le message va du récepteur au centre nerveux par le nerf ',
          ', puis du centre nerveux au muscle par le nerf ',
          '.',
        ],
        choix: [
          [['sensitif', 'moteur', 'optique'], 0],
          [['sensitif', 'moteur', 'optique'], 1],
        ],
        indice: 'L’un apporte l’information, l’autre commande.',
        guide: ['Repère le nerf qui arrive au centre nerveux.', 'Repère ensuite celui qui en repart vers le muscle.'],
      },
      {
        prompt: 'Complète : le retrait de la main.',
        parts: [
          'Lors du retrait, le centre nerveux de l’arc réflexe est la ',
          ' ; la douleur est identifiée ensuite par le ',
          '.',
        ],
        choix: [
          [['moelle épinière', 'moelle osseuse', 'peau'], 0],
          [['cerveau', 'muscle', 'cœur'], 0],
        ],
        indice: 'Un centre dans le dos, un autre dans la tête.',
        guide: [
          'Cherche le centre nerveux qui se trouve dans le dos.',
          'Cherche ensuite le centre qui se trouve dans la tête.',
        ],
      },
    ],
    faciles: [
      saisie(
        'réflexe',
        ['un', 'le'],
        ['stimulus', 'effecteur'],
        ['réflexes', 'acte réflexe', 'un acte réflexe', 'mouvement réflexe', 'un mouvement réflexe'],
      ),
      saisie(
        'stimulus',
        ['un', 'le'],
        ['réflexe', 'effecteur'],
        ['stimuli', 'les stimuli', 'stimulation', 'une stimulation'],
      ),
      saisie('nerf moteur', ['le', 'un'], ['nerf sensitif', 'effecteur'], ['nerfs moteurs']),
    ],
    saisies: [
      saisie('arc réflexe', ['l’', 'un'], ['réflexe', 'stimulus'], ['arcs réflexes']),
      saisie('moelle épinière', ['la'], ['arc réflexe', 'effecteur'], ['moelle', 'la moelle', 'moelle spinale']),
      saisie('effecteur', ['l’', 'un'], ['stimulus', 'nerf moteur'], ['organe effecteur', 'l’organe effecteur']),
      saisie(
        'nerf sensitif',
        ['le', 'un'],
        ['nerf moteur', 'moelle épinière'],
        ['nerfs sensitifs', 'nerf sensoriel', 'le nerf sensoriel', 'un nerf sensoriel'],
      ),
    ],
    series: [
      [
        ['stimulus', 'déclenche la réponse'],
        ['récepteur', 'détecte la stimulation et produit un message'],
        ['nerf sensitif', 'conduit le message vers le centre nerveux'],
        ['nerf moteur', 'conduit le message vers le muscle'],
        ['muscle', 'se contracte pour réaliser la réponse'],
      ],
      [
        ['réflexe', 'réponse non décidée à un stimulus'],
        ['mouvement volontaire', 'geste décidé par la personne'],
        ['arc réflexe', 'trajet suivi par le message'],
        ['moelle épinière', 'centre nerveux du retrait de la main'],
        ['cerveau', 'identifie ensuite la douleur'],
      ],
    ],
    pieges: [
      {
        prompt: 'Un camarade affirme : « un réflexe ne passe par aucun centre nerveux. » Qu’en penser ?',
        bonne: 'c’est faux : le message passe par un centre nerveux, comme la moelle épinière',
        fausses: [
          ['c’est vrai : le nerf sensitif commande directement le muscle', 'Le trajet passe par un centre nerveux.'],
          ['c’est vrai : un réflexe n’utilise pas de nerf', 'Il utilise les nerfs sensitif et moteur.'],
          [
            'c’est faux : seul le cerveau commande tous les réflexes',
            'La moelle épinière intervient dans des réflexes.',
          ],
        ],
        indice: 'Relis les étapes de l’arc réflexe.',
        explication: [
          'Relis le trajet : récepteur, nerf, centre nerveux, nerf, muscle.',
          'Vérifie si un centre nerveux apparaît dans ce trajet.',
        ],
      },
      {
        prompt: 'Pourquoi la main est-elle retirée avant que la douleur soit identifiée ?',
        bonne: 'la réponse passe par la moelle épinière et ne dépend pas de l’identification par le cerveau',
        fausses: [
          ['la douleur n’existe pas', 'Elle est bien identifiée ensuite par le cerveau.'],
          ['les muscles perçoivent la douleur avant le cerveau', 'Les muscles exécutent la réponse.'],
          ['aucun message ne part de la peau', 'Les récepteurs de la peau envoient un message.'],
        ],
        indice: 'Compare les deux trajets du message.',
        explication: [
          'Compare les deux trajets du message : vers la moelle et vers le cerveau.',
          'Repère lequel permet de bouger en premier.',
        ],
      },
      {
        prompt: 'Un élève dit : « J’ai eu mal, puis j’ai décidé de retirer ma main du plat brûlant. » Qu’en penser ?',
        bonne: 'c’est faux : la main s’est retirée avant que la douleur soit identifiée',
        fausses: [
          [
            'c’est vrai : il faut avoir mal pour que la main bouge',
            'Le retrait précède l’identification de la douleur.',
          ],
          ['c’est vrai : le cerveau choisit toujours avant le muscle', 'Un réflexe se fait sans décision.'],
          [
            'c’est faux : aucun message nerveux ne part de la main',
            'Les récepteurs de la peau envoient bien un message.',
          ],
        ],
        indice: 'Compare le moment du geste et celui de la douleur.',
        explication: [
          'Remets les événements dans l’ordre : retrait, puis douleur.',
          'Déduis si la douleur a pu faire décider le geste.',
        ],
      },
    ],
    dossiers: [
      {
        titre: 'Observation « coup sous la rotule »',
        lignes: [
          'Observation (inventée) faite en cours.',
          'Un élève est assis, jambe pendante ; on lui donne un petit coup sous la rotule.',
          'À chaque essai, la jambe se tend sans qu’il l’ait décidé.',
        ],
        questions: [
          {
            prompt: 'Quels indices montrent qu’il s’agit d’un réflexe ?',
            bonne: 'la réponse est involontaire et se reproduit de façon prévisible',
            fausses: [
              ['l’élève choisit de tendre sa jambe', 'Le document précise qu’il ne décide pas.'],
              ['la réponse change à chaque essai', 'Elle se reproduit à chaque essai.'],
              ['la jambe se tend sans aucun message nerveux', 'Un réflexe repose sur un message nerveux.'],
            ],
            indice: 'Relis la dernière ligne.',
            explication: [
              'Relis la dernière ligne du document.',
              'Repère deux indices : sans décision, et à chaque essai.',
            ],
          },
          {
            prompt: 'Dans cette observation, quel est le stimulus ?',
            bonne: 'le petit coup sous la rotule',
            fausses: [
              ['la jambe qui se tend', 'C’est la réponse.'],
              ['le nerf moteur', 'C’est une voie du message.'],
              ['la position assise', 'Elle ne déclenche pas la réponse à elle seule.'],
            ],
            indice: 'Cherche ce qui déclenche la réponse.',
            explication: [
              'Cherche ce qui se passe juste avant que la jambe bouge.',
              'Distingue ce qui déclenche et ce qui répond.',
            ],
          },
        ],
      },
      {
        titre: 'Mesures « deux réponses »',
        lignes: [
          'Mesures (inventées) sur un même élève.',
          'Réponse A : la main s’écarte d’une surface très chaude en 0,1 seconde.',
          'Réponse B : il appuie sur un bouton quand il décide qu’une image lui plaît, en 0,6 seconde.',
        ],
        questions: [
          {
            prompt: 'Quelle réponse est un réflexe, et pourquoi ?',
            bonne: 'la réponse A : elle est immédiate et ne demande pas de décision',
            fausses: [
              ['la réponse B : elle est décidée', 'Une décision exclut le réflexe.'],
              ['la réponse B : elle utilise un bouton', 'L’objet utilisé ne fait pas un réflexe.'],
              ['les deux : elles utilisent des muscles', 'Utiliser des muscles ne suffit pas.'],
            ],
            indice: 'Cherche la réponse sans choix.',
            explication: [
              'Compare les deux durées et relis le mot « décide ».',
              'Garde la réponse rapide et sans choix.',
            ],
          },
          {
            prompt: 'Dans la réponse A, par quel type de nerf le message parvient-il aux muscles du bras ?',
            bonne: 'par un nerf moteur',
            fausses: [
              ['par un nerf sensitif', 'Il conduit le message vers le centre nerveux.'],
              ['par le nerf optique', 'Il relie l’œil au cerveau.'],
              ['par une artère', 'Elle transporte du sang.'],
            ],
            indice: 'Repense au sens du message : du centre vers le muscle.',
            explication: [
              'Repère la direction : du centre nerveux vers le bras.',
              'Cherche le nerf qui commande les muscles.',
            ],
          },
        ],
      },
    ],
  }),
};
