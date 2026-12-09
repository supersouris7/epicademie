import { api, type BattleAnswer, type ItemId } from '@epicademie/shared';
import { request } from '../../shared/api/client.ts';

export { bossesKey, useBosses } from '../../shared/api/queries.ts';

export const startBattle = (profileId: string, chapterId: string) =>
  request(api.startBattle, { body: { profileId, chapterId } });

export const answerBattle = (id: string, answer: BattleAnswer) =>
  request(api.answerBattle, { params: { id }, body: answer });

export const sendBattleItem = (id: string, item: ItemId) =>
  request(api.useBattleItem, { params: { id }, body: { item } });

/** Indice gratuit du combat (3 par combat, −30 % d’XP) ; au-delà, l’objet Indice (ADR 0070). */
export const battleHint = (id: string) => request(api.battleHint, { params: { id } });

export const finishBattle = (id: string) => request(api.finishBattle, { params: { id } });

/** Achat : une clé par appui, pour qu'une requête rejouée ne débite jamais deux fois. */
export const buyItem = (profileId: string, item: ItemId | 'diamant') =>
  request(api.buy, { body: { profileId, item }, idempotencyKey: crypto.randomUUID() });

/** Équipe jusqu'à 3 objets de l'inventaire pour les prochains combats. */
export const equipItems = (profileId: string, items: readonly ItemId[]) =>
  request(api.setEquipment, { params: { id: profileId }, body: { items: [...items] } });
