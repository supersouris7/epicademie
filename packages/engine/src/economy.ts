import type { BossMedal, ChestRarity, MasteryKind, StreakChestDays } from '@epicademie/shared';

interface ChestContent {
  readonly rarity: ChestRarity;
  readonly items: number;
  readonly coins: number;
  readonly diamonds: number;
}

/**
 * Paramètres d'équilibrage de l'économie, réunis ici (docs/adr/0019-economie.md) : un seul
 * endroit à modifier, vérifié par la simulation `economy.test.ts`. Les prix de la boutique
 * (`ITEM_PRICES`, `DIAMOND_PRICE` = 2 000 pièces le diamant) et le barème d'XP (`xp.ts`) restent dans
 * leurs modules et sont repris par la simulation.
 */
export const ECONOMY = {
  chest: {
    /**
     * Contenu par rareté : commun = pièces ; rare = un objet ; épique = deux objets et un diamant ;
     * légendaire = trois objets, beaucoup de pièces et deux diamant.
     */
    content: {
      commun: { items: 0, coins: 25, diamonds: 0 },
      rare: { items: 1, coins: 15, diamonds: 0 },
      epique: { items: 2, coins: 40, diamonds: 1 },
      legendaire: { items: 3, coins: 80, diamonds: 2 },
    } satisfies Record<ChestRarity, { items: number; coins: number; diamonds: number }>,
    /** Boss : la médaille fixe la rareté, avec une chance de monter d'un cran (jamais de descendre). */
    bossUpgradeChance: 0.25,
  },
  /**
   * Coffres de maîtrise (docs/adr/0050), chacun donné une seule fois : un par palier et par chapitre,
   * et un grand coffre, plus riche, par palier et par matière d'une classe. Un chapitre entier vaut
   * à peu près ce que ses notions rapportaient avec les règles précédentes (`economy.test.ts`).
   */
  masteryChest: {
    chapitre: {
      bronze: { rarity: 'commun', items: 1, coins: 40, diamonds: 0 },
      argent: { rarity: 'rare', items: 1, coins: 60, diamonds: 0 },
      or: { rarity: 'epique', items: 1, coins: 70, diamonds: 1 },
      diamant: { rarity: 'legendaire', items: 2, coins: 90, diamonds: 1 },
    },
    matiere: {
      bronze: { rarity: 'commun', items: 2, coins: 150, diamonds: 1 },
      argent: { rarity: 'rare', items: 3, coins: 200, diamonds: 2 },
      or: { rarity: 'epique', items: 3, coins: 300, diamonds: 3 },
      diamant: { rarity: 'legendaire', items: 4, coins: 400, diamonds: 4 },
    },
    /** Méga coffre d'une classe : à chaque palier, plus riche que le grand coffre d'une matière. */
    classe: {
      bronze: { rarity: 'epique', items: 4, coins: 400, diamonds: 3 },
      argent: { rarity: 'epique', items: 5, coins: 500, diamonds: 4 },
      or: { rarity: 'legendaire', items: 5, coins: 700, diamonds: 6 },
      diamant: { rarity: 'legendaire', items: 6, coins: 1000, diamonds: 8 },
    },
    /** Diamant : une chance sur 4 d'un Acad-Héros qui manque, sinon des pièces en plus. */
    diamondHero: { chance: 0.25, otherwiseCoins: 10 },
  } satisfies Record<MasteryKind, Record<BossMedal, ChestContent>> & {
    diamondHero: { chance: number; otherwiseCoins: number };
  },
  /**
   * Coffre du jour (docs/adr/0049), une fois par jour quand les quêtes sont faites : des pièces,
   * un Indice garanti et des objets au hasard.
   */
  dailyChest: { rarity: 'rare', coins: 20, randomItems: 1 } as const satisfies {
    rarity: ChestRarity;
    coins: number;
    randomItems: number;
  },
  /**
   * Coffres de la série de feu (docs/adr/0054), une fois chacun par cycle de 7 jours joués
   * d'affilée : le petit au 4e jour, à la hauteur du coffre du jour, et le coffre d'or au 7e,
   * plus beau (rareté supérieure, deux fois ses pièces et un objet de plus).
   */
  streakChests: {
    4: { rarity: 'rare', coins: 20, randomItems: 1 },
    7: { rarity: 'legendaire', medal: 'or', coins: 40, randomItems: 2 },
  } as const satisfies Record<
    StreakChestDays,
    { rarity: ChestRarity; medal?: BossMedal; coins: number; randomItems: number }
  >,
  /** Défis : XP au plus par partie, bonus de fin compris. */
  defiXpCap: 100,
  /**
   * Duels : la même récompense pour chaque participant, gagnant ou non ; un coffre seulement au
   * premier duel du jour. Au-delà de `rewardedPerDay` duels dans la journée, on joue sans XP.
   */
  duel: { participationXp: 20, dailyChest: 'commun', rewardedPerDay: 5 } as const satisfies {
    participationXp: number;
    dailyChest: ChestRarity;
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
    chest: 'commun',
    /** Épreuve menée à son terme (aucune fin partielle) : le coffre monte d'un cran. */
    chestPersevering: 'rare',
  } as const satisfies {
    chest: ChestRarity;
    chestPersevering: ChestRarity;
    [key: string]: number | string;
  },
} as const;
