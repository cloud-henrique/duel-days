/**
 * Passeios e presentes com os amigos do Tier 1 (change tempo-e-passeios). O passeio gasta o período, como o duelo, e
 * muda a afinidade pelo gosto do amigo pelo lugar; o presente é comprado com DP e entregue na hora, um por amigo por dia.
 * Os pedidos que destravam eventos ficam no `bond.ts` (o passeio e o presente só os cumprem).
 */
import { BALANCE } from './balance';
import { activeRequest, addAffinity, fulfillRequest, hasStory } from './bond';
import { advancePeriod } from './calendar';
import {
  OUTINGS,
  duelistByKey,
  type FriendOutings,
  type FriendRequest,
  type Gift,
  type ItemRequest,
  type Place,
  type Scene,
  type Taste,
} from './data/types';
import { isPresent } from './map';
import { clone, type CampaignState } from './state';

export { activeRequest, markRequestSeen, requestUnseen } from './bond';

export const PLACES: readonly Place[] = OUTINGS.places;
export const GIFTS: readonly Gift[] = OUTINGS.gifts;
export const placeByKey = (key: string) => PLACES.find(p => p.key === key);
export const giftByKey = (key: string) => GIFTS.find(g => g.key === key);
const friendOf = (key: string): FriendOutings | undefined => OUTINGS.friends[key];

export const TASTE_NAMES: Record<Taste, string> = { loves: 'Adora', neutral: 'Tanto faz', dislikes: 'Não curte' };

/** O gosto do amigo por um lugar ou presente (fixo nos dados). */
export function tasteOf(key: string, kind: 'places' | 'gifts', item: string): Taste {
  const t = friendOf(key)?.[kind];
  if (t?.loves.includes(item)) return 'loves';
  if (t?.dislikes.includes(item)) return 'dislikes';
  return 'neutral';
}

const OUTING_POINTS: Record<Taste, number> = {
  loves: BALANCE.outingLoved,
  neutral: BALANCE.outingNeutral,
  dislikes: BALANCE.outingDisliked,
};
const GIFT_POINTS: Record<Taste, number> = {
  loves: BALANCE.giftLoved,
  neutral: BALANCE.giftNeutral,
  dislikes: BALANCE.giftDisliked,
};

/** Os lugares abertos no período atual, na ordem do catálogo. */
export const openPlaces = (s: CampaignState): Place[] => PLACES.filter(p => p.periods.includes(s.period));

/** Amigo com passeios e presentes, no mapa agora, com a campanha em andamento. */
const canMeetUp = (s: CampaignState, key: string) =>
  !s.concluded && !s.pendingDuel && hasStory(duelistByKey(key)) && !!friendOf(key) && isPresent(s, key);

export const canGoOut = canMeetUp;

/** O pedido de passeio em aberto que este lugar, neste período, cumpre. */
export function outingRequestAt(s: CampaignState, key: string, place: string): FriendRequest | null {
  const r = activeRequest(s, key);
  return r?.kind === 'outing' && r.place === place && r.periods.includes(s.period) ? r : null;
}

export interface OutingResult {
  place: Place;
  taste: Taste;
  before: number;
  after: number;
  scene: Scene;
  request: Scene | null;
}

/**
 * O passeio: afinidade pelo gosto, o lugar no caderninho, o pedido cumprido se for o lugar e o período dele, e o período
 * gasto (que pode terminar a campanha na noite do dia 30).
 */
export function goOut(
  s0: CampaignState,
  key: string,
  placeKey: string,
): { state: CampaignState; result: OutingResult } {
  const place = placeByKey(placeKey);
  if (!canGoOut(s0, key) || !place || !place.periods.includes(s0.period))
    throw new Error(`não dá para sair com ${key} para ${placeKey} agora`);
  const s = clone(s0);
  const taste = tasteOf(key, 'places', placeKey);
  const req = outingRequestAt(s, key, placeKey);
  const { before, after } = addAffinity(s, key, OUTING_POINTS[taste]);
  s.outingsTried = { ...s.outingsTried, [key]: [...new Set([...(s.outingsTried?.[key] ?? []), placeKey])] };
  if (req) fulfillRequest(s, key, req.event);
  advancePeriod(s);
  return {
    state: s,
    result: { place, taste, before, after, scene: friendOf(key)!.outings[placeKey] ?? [], request: req?.done ?? null },
  };
}

export const gaveGiftToday = (s: CampaignState, key: string) => s.lastGiftDay?.[key] === s.day;
/** "Dar presente" no menu: aberto se ainda dá o presente do dia ou se há um pedido de item em aberto. */
export const canGive = (s: CampaignState, key: string) =>
  canMeetUp(s, key) && (!gaveGiftToday(s, key) || activeRequest(s, key)?.kind === 'item');

export interface GiftOption {
  gift: Gift;
  request: boolean;
  missing: number;
  disabled: boolean;
}

/** O catálogo para este amigo: o item do pedido em aberto no topo, depois os 8 presentes (fora se já deu o do dia). */
export function giftOptions(s: CampaignState, key: string): GiftOption[] {
  const r = activeRequest(s, key);
  const item = r?.kind === 'item' ? (r as ItemRequest).item : null;
  const today = gaveGiftToday(s, key);
  const opt = (gift: Gift, request: boolean): GiftOption => {
    const missing = Math.max(0, gift.price - s.dp);
    return { gift, request, missing, disabled: missing > 0 || (!request && today) };
  };
  return [...(item ? [opt(item, true)] : []), ...GIFTS.map(g => opt(g, false))];
}

export interface GiftResult {
  gift: Gift;
  taste: Taste | null;
  before: number;
  after: number;
  scene: Scene;
  request: boolean;
}

/**
 * Dá o presente: desconta o DP (não conta como DP ganho) e, se for um dos 8, marca o do dia, anota no caderninho e muda
 * a afinidade pelo gosto. O item do pedido só cumpre o pedido (sem afinidade e fora do limite do dia).
 */
export function giveGift(
  s0: CampaignState,
  key: string,
  giftKey: string,
): { state: CampaignState; result: GiftResult } {
  const option = giftOptions(s0, key).find(o => o.gift.key === giftKey);
  if (!canMeetUp(s0, key) || !option || option.disabled) throw new Error(`não dá para dar ${giftKey} a ${key} agora`);
  const s = clone(s0);
  s.dp -= option.gift.price;
  if (option.request) {
    const r = activeRequest(s0, key)!;
    fulfillRequest(s, key, r.event);
    const a = s.affinity[key] ?? 0;
    return { state: s, result: { gift: option.gift, taste: null, before: a, after: a, scene: r.done, request: true } };
  }
  const taste = tasteOf(key, 'gifts', giftKey);
  const { before, after } = addAffinity(s, key, GIFT_POINTS[taste]);
  s.lastGiftDay = { ...s.lastGiftDay, [key]: s.day };
  s.giftsTried = { ...s.giftsTried, [key]: [...new Set([...(s.giftsTried?.[key] ?? []), giftKey])] };
  return {
    state: s,
    result: { gift: option.gift, taste, before, after, scene: friendOf(key)!.giftLines[giftKey] ?? [], request: false },
  };
}

export interface NotebookEntry {
  key: string;
  name: string;
  taste: Taste;
}

/** O caderninho: só o que já foi experimentado com o amigo, na ordem do catálogo, com o gosto descoberto. */
export function notebook(s: CampaignState, key: string): { places: NotebookEntry[]; gifts: NotebookEntry[] } {
  const tried = (list: string[] | undefined) => new Set(list ?? []);
  const places = tried(s.outingsTried?.[key]),
    gifts = tried(s.giftsTried?.[key]);
  return {
    places: PLACES.filter(p => places.has(p.key)).map(p => ({
      key: p.key,
      name: p.name,
      taste: tasteOf(key, 'places', p.key),
    })),
    gifts: GIFTS.filter(g => gifts.has(g.key)).map(g => ({
      key: g.key,
      name: g.name,
      taste: tasteOf(key, 'gifts', g.key),
    })),
  };
}

/** Como o pedido aparece nos Laços e nas listas: o título e o que fazer. */
export const requestLabel = (r: FriendRequest) => `${r.title}: ${r.hint}`;
