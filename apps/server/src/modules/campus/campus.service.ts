import {
  answer,
  campusState,
  CampusRefusal,
  replay,
  reset,
  siteView,
  unlock,
  type CampusData,
} from '@epicademie/content';
import {
  CAMPUS_BUILDING_IDS,
  type CampusAnswer,
  type CampusAnswerResult,
  type CampusBuildingId,
  type CampusReplay,
  type CampusSiteOpened,
  type CampusState,
  type CampusUnlock,
} from '@epicademie/shared';
import { conflict, notFound } from '../../core/errors.ts';
import type { Random } from '../../core/random.ts';
import type { Db, Executor } from '../../db/client.ts';
import { PROFILE_NOT_FOUND, profilesRepo } from '../profiles/index.ts';
import { campusRepo } from './campus.repo.ts';

export interface CampusDeps {
  readonly db: Db;
  readonly random: Random;
}

const NEEDS_GAME = 'Le Campus s’ouvre après ta première partie.';

/** Transforme un refus des règles en conflit HTTP (409) ; le reste remonte tel quel. */
async function refusing<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof CampusRefusal) throw conflict(error.message);
    throw error;
  }
}

/**
 * Campus v4 « Mon campus qui grandit » (docs/adr/0066). Les règles (prix, ordre des étapes, choix de la voie, étoiles,
 * remboursement) sont des fonctions pures du paquet de contenu ; ce service verrouille le profil, les applique aux données
 * lues en base et enregistre le résultat dans la même transaction. Le verrou du profil rend chaque action atomique et
 * idempotente (double clic : un seul débit, un seul remboursement). Il ne crédite jamais ni XP, ni coffre, ni titre ; les
 * seules pièces créditées sont celles de « Recommencer l'arbre ».
 */
export function createCampusService({ db, random }: CampusDeps) {
  /** Verrouille le profil et vérifie l'accès (une première partie terminée). */
  async function open(tx: Executor, profileId: string) {
    const profiles = profilesRepo(tx);
    const profile = await profiles.findForUpdate(profileId);
    if (!profile) throw notFound(PROFILE_NOT_FOUND);
    const repo = campusRepo(tx);
    if (!(await repo.hasPlayed(profileId))) throw conflict(NEEDS_GAME);
    return { profiles, repo, profile, data: await repo.load(profileId) };
  }

  /** Enregistre ce que les règles ont changé (bâtiments, chantiers, collection). */
  async function persist(tx: Executor, profileId: string, before: CampusData, after: CampusData): Promise<void> {
    const repo = campusRepo(tx);
    for (const id of CAMPUS_BUILDING_IDS) {
      if (before.buildings[id] !== after.buildings[id]) await repo.saveBuilding(profileId, id, after.buildings[id]);
      if (before.sites[id] !== after.sites[id]) await repo.saveSite(profileId, id, after.sites[id]);
    }
    for (const [variant, best] of Object.entries(after.collection))
      if (before.collection[variant] !== best) await repo.saveVariant(profileId, variant, best);
  }

  async function state(tx: Executor, profileId: string): Promise<CampusState> {
    const profile = await profilesRepo(tx).find(profileId);
    if (!profile) throw notFound(PROFILE_NOT_FOUND);
    const repo = campusRepo(tx);
    return campusState(await repo.load(profileId), profile.coins, await repo.hasPlayed(profileId));
  }

  const opened = (data: CampusData, coins: number, building: CampusBuildingId): CampusSiteOpened => ({
    state: campusState(data, coins, true),
    site: siteView(data, building),
  });

  return {
    state: (profileId: string): Promise<CampusState> => state(db, profileId),

    /**
     * Débloque l'étape suivante d'un arbre (à l'étape 2 : le choix de la voie, définitif) : ordre, voie et solde vérifiés,
     * débit conditionnel, voie et chantier enregistrés dans une seule transaction. Un chantier déjà ouvert est repris sans
     * rien repayer (double clic).
     */
    unlock(profileId: string, input: CampusUnlock): Promise<CampusSiteOpened> {
      return refusing(() =>
        db.transaction(async (tx) => {
          const { profiles, profile, data } = await open(tx, profileId);
          const out = unlock(data, profile.coins, input, random.seed());
          let coins = profile.coins;
          if (out.price > 0) {
            const paid = await profiles.spend(profileId, out.price);
            if (!paid) throw conflict(`Il te faut ${out.price} pièces.`);
            coins = paid.coins;
          }
          await persist(tx, profileId, data, out.data);
          return opened(out.data, coins, input.building);
        }),
      );
    },

    /** Rejeu gratuit d'une étape déjà construite (chantier sans paiement ni changement de niveau). */
    replay(profileId: string, input: CampusReplay): Promise<CampusSiteOpened> {
      return refusing(() =>
        db.transaction(async (tx) => {
          const { profile, data } = await open(tx, profileId);
          const next = replay(data, input, random.seed());
          await persist(tx, profileId, data, next);
          return opened(next, profile.coins, input.building);
        }),
      );
    },

    /** Reprend le chantier en cours d'un bâtiment (la question et les briques posées), sans rien repayer. */
    site(profileId: string, building: CampusBuildingId): Promise<CampusSiteOpened> {
      return refusing(async () => {
        const profile = await profilesRepo(db).find(profileId);
        if (!profile) throw notFound(PROFILE_NOT_FOUND);
        return opened(await campusRepo(db).load(profileId), profile.coins, building);
      });
    },

    /** Réponse à la question du chantier : explication, question suivante ou fin (étoiles, niveau, collection, badge). */
    answer(profileId: string, input: CampusAnswer): Promise<CampusAnswerResult> {
      return refusing(() =>
        db.transaction(async (tx) => {
          const { data } = await open(tx, profileId);
          const out = answer(data, input);
          await persist(tx, profileId, data, out.data);
          return out.result;
        }),
      );
    },

    /** Recommence l'arbre : retour à l'étape 1, moitié des pièces de la voie rendue (un seul crédit), badges gardés. */
    reset(profileId: string, building: CampusBuildingId): Promise<CampusState> {
      return refusing(() =>
        db.transaction(async (tx) => {
          const { profiles, profile, data } = await open(tx, profileId);
          const out = reset(data, building);
          let coins = profile.coins;
          if (out.refund > 0) coins = (await profiles.credit(profileId, { coins: out.refund }))?.coins ?? coins;
          await persist(tx, profileId, data, out.data);
          return campusState(out.data, coins, true);
        }),
      );
    },
  };
}

export type CampusService = ReturnType<typeof createCampusService>;
