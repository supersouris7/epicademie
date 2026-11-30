import type { BossMedal, ChestRarity } from '@epicademie/shared';

/**
 * Paramètres d'équilibrage de l'économie, réunis ici (docs/adr/0019-economie.md) : un seul
 * endroit à modifier, vérifié par la simulation `economy.test.ts`. Les prix de la boutique
 * (`ITEM_PRICES`, `RUBY_PRICE` = 2 000 pièces le rubis) et le barème d'XP (`xp.ts`) restent dans
 * leurs modules et sont repris par la simulation.
 */
export const ECONOMY = {
  chest: {
    /**
     * Contenu par rareté : commun = pièces ; rare = un objet ; épique = deux objets et un rubis ;
     * légendaire = trois objets, beaucoup de pièces et deux rubis.
     */
    content: {
      commun: { items: 0, coins: 25, rubies: 0 },
      rare: { items: 1, coins: 15, rubies: 0 },
      epique: { items: 2, coins: 40, rubies: 1 },
      legendaire: { items: 3, coins: 80, rubies: 2 },
    } satisfies Record<ChestRarity, { items: number; coins: number; rubies: number }>,
    /** Boss : la médaille fixe la rareté, avec une chance de monter d'un cran (jamais de descendre). */
    bossUpgradeChance: 0.25,
  },
  /**
   * Coffres de médaille (docs/adr/0044), quel que soit le mode où la médaille est atteinte : le
   * Diamant vaut le coffre entier (32 pièces), les autres médailles ¼, ½ et ¾ (un objet = 20
   * pièces, le prix d'un Indice). Chaque coffre n'est donné qu'une fois par médaille et par notion :
   * 68 pièces et 1 objet au total, calibrés sur les gains des règles précédentes
   * (`economy.test.ts`).
   */
  medalChest: {
    content: {
      bronze: { rarity: 'commun', items: 0, coins: 8 },
      argent: { rarity: 'rare', items: 0, coins: 16 },
      or: { rarity: 'epique', items: 1, coins: 4 },
      diamant: { rarity: 'legendaire', items: 0, coins: 32 },
    } satisfies Record<BossMedal, { rarity: ChestRarity; items: number; coins: number }>,
    /** Diamant : une chance sur 4 d'un Acad-Héros qui manque, sinon des pièces en plus. */
    diamondHero: { chance: 0.25, otherwiseCoins: 8 },
  },
  /**
   * Coffre du jour (docs/adr/0048), une fois par jour quand les quêtes sont faites : des pièces,
   * un Indice garanti et des objets au hasard.
   */
  dailyChest: { rarity: 'rare', coins: 20, randomItems: 1 } as const satisfies {
    rarity: ChestRarity;
    coins: number;
    randomItems: number;
  },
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
