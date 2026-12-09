import type { ChestRarity, MasteryKind, StreakChestDays } from '@epicademie/shared';

/**
 * Tirage d'un coffre (docs/adr/0057) : matière de départ (`floor`, jamais descendue) et chance de monter
 * d'un cran, puis d'un autre, etc. (`rise[k]` : chance de franchir le cran k + 1 ; la dernière valeur
 * se répète). Le contenu est celui de la matière finale.
 */
export interface ChestDraw {
  readonly floor: ChestRarity;
  readonly rise: readonly number[];
}

/** Chances de monter du coffre du jour, du duel et de l'Arène. */
const DAILY_RISE = [0.35, 0.2, 0.08] as const;

/**
 * Paramètres d'équilibrage de l'économie, réunis ici (docs/adr/0019-economie.md) : un seul
 * endroit à modifier, vérifié par la simulation `economy.test.ts`. Les prix de la boutique
 * (`ITEM_PRICES`, `DIAMOND_PRICE` = 2 000 pièces le diamant) et le barème d'XP (`xp.ts`) restent dans
 * leurs modules et sont repris par la simulation.
 */
export const ECONOMY = {
  chest: {
    /**
     * Contenu par matière, pour tous les coffres (commun = bronze, rare = argent, épique = or,
     * légendaire = diamant) : des pièces seules au bronze, de plus en plus d'objets ensuite.
     */
    content: {
      commun: { items: 0, coins: 20, diamonds: 0 },
      rare: { items: 1, coins: 35, diamonds: 0 },
      epique: { items: 1, coins: 65, diamonds: 1 },
      legendaire: { items: 5, coins: 120, diamonds: 1 },
    } satisfies Record<ChestRarity, { items: number; coins: number; diamonds: number }>,
    /** Boss : la médaille fixe la matière de départ, avec une chance de monter d'un cran. */
    bossRise: [0.25] as readonly number[],
  },
  /**
   * Coffres de maîtrise (docs/adr/0050 et 0057), chacun donné une seule fois par palier : le palier fixe la
   * matière de départ, la taille est le NOMBRE de coffres (1 par chapitre, 2 par matière, 3 par classe),
   * chacun avec sa chance de monter.
   */
  masteryChest: {
    chests: { chapitre: 1, matiere: 2, classe: 3 } satisfies Record<MasteryKind, number>,
    rise: { chapitre: [0.25], matiere: [0.35], classe: [0.5] } satisfies Record<MasteryKind, readonly number[]>,
    /** Diamant : une chance sur 4 d'un Acad-Héros qui manque, sinon des pièces en plus. */
    diamondHero: { chance: 0.25, otherwiseCoins: 10 },
  },
  /**
   * Coffre du jour (docs/adr/0049), une fois par jour quand les quêtes sont faites : départ bronze,
   * qui peut monter, et un Indice en plus du contenu de sa matière.
   */
  dailyChest: { floor: 'commun', rise: DAILY_RISE } as const satisfies ChestDraw,
  /**
   * Coffres de la série de feu (docs/adr/0054 et 0057), une fois chacun par cycle de 7 jours joués
   * d'affilée : départ argent au 4e jour, or au 7e, chacun pouvant monter, avec un Indice en plus.
   */
  streakChests: {
    4: { floor: 'rare', rise: [0.25, 0.1] },
    7: { floor: 'epique', rise: [0.2] },
  } as const satisfies Record<StreakChestDays, ChestDraw>,
  /** Défis : XP au plus par partie, bonus de fin compris. */
  defiXpCap: 100,
  /**
   * Défis : un seul coffre complet par notion et par jour (décision du 09/12/2026) ; les parties
   * suivantes ne donnent que les pièces du coffre. Le premier coffre du jour joué sur une notion
   * à revoir monte de ce nombre de crans de rareté.
   */
  defiDailyChest: { reviewRise: 1 } as const,
  /**
   * Duels : la même récompense pour chaque participant, gagnant ou non ; un coffre seulement au
   * premier duel du jour. Au-delà de `rewardedPerDay` duels dans la journée, on joue sans XP.
   */
  duel: {
    participationXp: 20,
    dailyChest: { floor: 'commun', rise: DAILY_RISE },
    rewardedPerDay: 5,
  } as const satisfies {
    participationXp: number;
    dailyChest: ChestDraw;
    rewardedPerDay: number;
  },
  /**
   * Arène d'évaluation (docs/adr/0030) : récompenses forfaitaires, jamais liées aux bonnes
   * réponses ni à la vitesse. Origines et Maîtres : 1 fois par année scolaire et matière ;
   * Progression : tous les 14 jours.
   */
  evaluation: {
    participationXp: 40,
    /** Hors période récompensée : pas de coffre. */
    reducedXp: 20,
    /** Progression refaite au moins 21 jours après le bilan précédent de la matière. */
    regularityXp: 30,
    regularityDays: 21,
    /** Compétence « maîtrisée » pour la première fois de l'année scolaire. */
    masteredXp: 15,
    masteredCapXp: 60,
    progressionCooldownDays: 14,
    chest: { floor: 'commun', rise: DAILY_RISE },
    /** Épreuve menée à son terme (aucune fin partielle) : le coffre part de l'argent. */
    chestPersevering: { floor: 'rare', rise: DAILY_RISE },
  } as const satisfies {
    chest: ChestDraw;
    chestPersevering: ChestDraw;
    [key: string]: number | ChestDraw;
  },
} as const;
