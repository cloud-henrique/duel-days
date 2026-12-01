/**
 * O prêmio do duelo com amigo (change duelo-com-amigos): o DP pela regra dos duelos da campanha (`duelDP`), com a base
 * do tier atual do jogador (o amigo não tem tier). A desistência não dá DP (o duelo não gasta período: desistir na hora
 * renderia DP sem fim). Não mexe em período, coleção, laços nem vitórias, e não tem limite por dia.
 */
import { duelDP, type BonusKind, type DuelOutcome } from './rewards';
import { clone, earnDP, type CampaignState } from './state';
import { currentTier } from './tiers';

export interface FriendDuelDP { base: number; bonuses: { kind: BonusKind; dp: number }[]; total: number }

export function applyFriendDuel(s0: CampaignState, o: DuelOutcome): { state: CampaignState; dp: FriendDuelDP } {
  const dp: FriendDuelDP = o.result === 'forfeit' ? { base: 0, bonuses: [], total: 0 } : duelDP(o, currentTier(s0).number);
  const s = clone(s0);
  earnDP(s, dp.total);
  return { state: s, dp };
}
