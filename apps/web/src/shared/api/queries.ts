import { noop, queryOptions, useQuery, type QueryClient } from '@tanstack/react-query';
import { api, type Legal } from '@epicademie/shared';
import { request } from './client.ts';

/** Mentions légales publiques (éditeur, version des CGV, support) : immuables, lues une fois. */
export const legalQuery = () =>
  queryOptions({
    queryKey: ['legal'] as const,
    queryFn: (): Promise<Legal> => request(api.legal),
    staleTime: Infinity,
  });

/** Lectures partagées entre fonctionnalités (menus du jeu et Espace parent) : notions et boss d'un profil. */
export const skillsKey = (profileId: string) => ['skills', profileId] as const;

const skillsQuery = (profileId: string) =>
  queryOptions({
    queryKey: skillsKey(profileId),
    queryFn: () => request(api.listSkills, { params: { id: profileId } }),
  });

export const useSkills = (profileId: string) => useQuery(skillsQuery(profileId));

/** Progrès personnel (rafraîchi à chaque fin de série). */
export const journeyKey = (profileId: string) => ['journey', profileId] as const;

/** Progrès personnel et efforts de la semaine d'un profil. */
export const useJourney = (profileId: string) =>
  useQuery({
    queryKey: journeyKey(profileId),
    queryFn: () => request(api.journey, { params: { id: profileId } }),
  });

export const bossesKey = (profileId: string) => ['bosses', profileId] as const;

const bossesQuery = (profileId: string) =>
  queryOptions({
    queryKey: bossesKey(profileId),
    queryFn: () => request(api.bossOverview, { params: { id: profileId } }),
  });

export const useBosses = (profileId: string) => useQuery(bossesQuery(profileId));

export const defiRecordsKey = (profileId: string) => ['defi-records', profileId] as const;

/** Records personnels aux défis, tenus par le serveur. */
export const useDefiRecords = (profileId: string) =>
  useQuery({
    queryKey: defiRecordsKey(profileId),
    queryFn: () => request(api.defiRecords, { params: { id: profileId } }),
  });

/** Demande d'avance ce que les menus d'un joueur affichent (sans effet si les données sont fraîches). */
export function prefetchPlayerData(qc: QueryClient, profileId: string) {
  void qc.query(skillsQuery(profileId)).catch(noop);
  void qc.query(bossesQuery(profileId)).catch(noop);
}
