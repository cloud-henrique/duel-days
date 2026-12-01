/** Laços: afinidade em corações, conversa, eventos de laço (só amizade, change lacos-so-amizade) e epílogo (`Campaign+Bond` do nativo). */
import { BALANCE } from './balance';
import { DIALOGUE, DUELISTS, OUTINGS, duelistByKey, type BondEvent, type BondPick, type DuelistData, type FriendRequest, type PickTone, type Scene } from './data/types';
import { isPresent, seedPosition } from './map';
import { PURPOSE, generator, pick } from './rng';
import { clone, type CampaignState } from './state';
import { isTierOpen } from './tiers';

export type Topic = 'duels' | 'school' | 'hobbies' | 'rumors';
export const TOPICS: readonly Topic[] = ['duels', 'school', 'hobbies', 'rumors'];
export const TOPIC_NAMES: Record<Topic, string> = { duels: 'Duelos', school: 'Escola', hobbies: 'Hobbies', rumors: 'Boatos' };
const RISKY: readonly Topic[] = ['duels', 'school', 'hobbies'];

/** Duelista com história: os com laço e carta do laço (os 5 do Tier 1, a Mai e o Kaiba: change lacos-dos-rivais). */
export const hasStory = (d: DuelistData | undefined) => !!d?.bond && !!d.bondGift;
export const storyDuelists = () => DUELISTS.filter(hasStory);
const find = duelistByKey;

export const affinityOf = (s: CampaignState, key: string) => s.affinity[key] ?? 0;
export const eventsDone = (s: CampaignState, key: string) => s.bondEventsDone[key] ?? 0;
export const hearts = (s: CampaignState, key: string) => affinityOf(s, key) / BALANCE.pointsPerHeart;
/** Quantos eventos tem o laço do duelista (os amigos 6, os rivais 3) e em qual sai a carta do laço. */
export const eventCount = (key: string) => find(key)?.bondEvents ?? BALANCE.bondEvents;
export const giftEvent = (key: string) => find(key)?.bondGiftEvent ?? BALANCE.bondGiftEvent;
/** Os amigos do Tier 1 (o laço de 6 eventos): os únicos com cena de campeão e na ordem do conteúdo primeiro. */
export const isFriend = (d: DuelistData | undefined) => hasStory(d) && (d!.bondEvents ?? BALANCE.bondEvents) === BALANCE.bondEvents;

/** O número do evento aberto, ou null. */
export function openBondEvent(s: CampaignState, key: string): number | null {
  if (!hasStory(find(key))) return null;
  const done = eventsDone(s, key);
  if (done >= eventCount(key)) return null;
  if (affinityOf(s, key) < (done + 1) * BALANCE.pointsPerHeart) return null;
  // O 5º e o 6º dos amigos seguem a história do Reino dos Duelistas e da Batalha da Cidade: esperam o tier abrir.
  const tier = eventCount(key) === BALANCE.bondEvents ? BALANCE.bondEventTier[done + 1] : undefined;
  if (tier && !isTierOpen(s, tier)) return null;
  if (done === 0 && (s.victories[key] ?? 0) === 0) return null;
  // Evento com pedido (change tempo-e-passeios): só abre com o pedido cumprido.
  if (requestFor(key, done + 1) && !requestDone(s, key, done + 1)) return null;
  return done + 1;
}

/** O evento aberto que ainda dá para jogar hoje (some até amanhã depois de perder o duelo do evento). */
export const eventRestingToday = (s: CampaignState, key: string) =>
  openBondEvent(s, key) !== null && s.lastBondEventLossDay[key] === s.day;
export const playableEvent = (s: CampaignState, key: string) => (eventRestingToday(s, key) ? null : openBondEvent(s, key));
/** O "!" no mapa: evento jogável hoje, resposta de evento pendente ou pedido novo ainda não visto. */
export const needsAttention = (s: CampaignState, key: string) =>
  playableEvent(s, key) !== null || pendingPick(s, key) !== null || requestUnseen(s, key);

// --- Pedidos (change tempo-e-passeios) ---

/** O pedido que destrava o evento `n` do amigo, se houver. */
export const requestFor = (key: string, n: number): FriendRequest | undefined =>
  OUTINGS.friends[key]?.requests.find((r) => r.event === n);
export const requestDone = (s: CampaignState, key: string, n: number) => !!s.requestsDone?.[key]?.includes(n);
const requestSeen = (s: CampaignState, key: string, n: number) => !!s.requestsSeen?.[key]?.includes(n);

/**
 * O pedido em aberto: o do próximo evento, depois que o anterior foi vencido e respondido, enquanto não for cumprido.
 * Campanha terminada: nenhum.
 */
export function activeRequest(s: CampaignState, key: string): FriendRequest | null {
  if (s.concluded || !hasStory(find(key))) return null;
  const n = eventsDone(s, key) + 1;
  const r = requestFor(key, n);
  if (!r || requestDone(s, key, n) || pendingPick(s, key) !== null) return null;
  return r;
}

/** O pedido em aberto que o jogador ainda não viu (a cena dele toca no lugar da saudação). */
export const requestUnseen = (s: CampaignState, key: string) => {
  const r = activeRequest(s, key);
  return !!r && !requestSeen(s, key, r.event);
};

const withEvent = (rec: Record<string, number[]> | undefined, key: string, n: number) =>
  ({ ...rec, [key]: [...new Set([...(rec?.[key] ?? []), n])] });

/** Marca o pedido em aberto como visto (depois da cena dele). */
export function markRequestSeen(s0: CampaignState, key: string): CampaignState {
  const r = activeRequest(s0, key);
  if (!r || requestSeen(s0, key, r.event)) return s0;
  const s = clone(s0);
  s.requestsSeen = withEvent(s.requestsSeen, key, r.event);
  return s;
}

/** Cumpre o pedido do evento `n` (muda `s`): fica visto também. */
export function fulfillRequest(s: CampaignState, key: string, n: number) {
  s.requestsDone = withEvent(s.requestsDone, key, n);
  s.requestsSeen = withEvent(s.requestsSeen, key, n);
}

/** Soma afinidade com teto (fim do coração do próximo evento) e piso (começo do coração atual). Muda `s`. */
export function addAffinity(s: CampaignState, key: string, points: number): { before: number; after: number } {
  const before = affinityOf(s, key);
  const cap = Math.min((eventsDone(s, key) + 1) * BALANCE.pointsPerHeart, BALANCE.pointsPerHeart * eventCount(key));
  const floor = Math.min(Math.floor(before / BALANCE.pointsPerHeart) * BALANCE.pointsPerHeart, cap);
  const after = Math.max(floor, Math.min(cap, before + points));
  s.affinity[key] = after;
  return { before, after };
}

/** O tema ruim do dia com o duelista (um entre Duelos, Escola e Hobbies; Boatos nunca). */
export const dislikedTopic = (s: CampaignState, key: string): Topic =>
  pick(generator(PURPOSE.conversation, s.seed, s.day, seedPosition(key)), RISKY) ?? 'duels';

export const talkedToday = (s: CampaignState, key: string) => s.lastConversationDay[key] === s.day;
export const canTalk = (s: CampaignState, key: string) =>
  !s.concluded && hasStory(find(key)) && isPresent(s, key) && !talkedToday(s, key);

export interface ConversationResult { topic: Topic; liked: boolean; before: number; after: number; openedEvent: number | null }

export function talk(s0: CampaignState, key: string, topic: Topic): { state: CampaignState; result: ConversationResult } {
  if (!canTalk(s0, key)) throw new Error(`não dá para conversar com ${key} agora`);
  const s = clone(s0);
  const liked = topic !== dislikedTopic(s, key);
  const points = topic === 'rumors' ? BALANCE.conversationRumorsPoints
    : liked ? BALANCE.conversationLikedPoints : BALANCE.conversationDislikedPoints;
  const eventBefore = openBondEvent(s, key);
  const { before, after } = addAffinity(s, key, points);
  s.lastConversationDay[key] = s.day;
  const eventAfter = openBondEvent(s, key);
  return { state: s, result: { topic, liked, before, after, openedEvent: eventAfter !== eventBefore ? eventAfter : null } };
}

export function conversationScene(key: string, result: ConversationResult): Scene {
  const t = DIALOGUE.duelists[key].conversation?.[result.topic];
  if (!t) return [];
  return result.liked ? t.liked : t.disliked ?? t.liked;
}

// --- Eventos ---

export const bondEvent = (key: string, n: number): BondEvent | undefined => DIALOGUE.duelists[key]?.bondEvents?.[n - 1];
export const eventTitle = (key: string, n: number) => bondEvent(key, n)?.title ?? '';
export const pickOf = (ev: BondEvent | undefined): BondPick | undefined => ev?.pick;

// --- Escolha dentro do evento (change lacos-ate-o-fim) ---

const PICK_POINTS: Record<PickTone, number> = { good: BALANCE.bondPickGood, neutral: BALANCE.bondPickNeutral, bad: BALANCE.bondPickBad };
export const pickPoints = (tone: PickTone) => PICK_POINTS[tone];
const pickedOption = (s: CampaignState, key: string, n: number) => s.bondPicks?.[key]?.[n];

/**
 * O evento vencido mais antigo com escolha e sem resposta (ou null). Só conta os vencidos depois que o save ganhou as
 * escolhas (`bondPicksFrom`); um save sem `bondPicks` não tem pendência. A resposta −1 (save de antes da change
 * lacos-so-amizade, no 3º evento) conta como dada.
 */
export function pendingPick(s: CampaignState, key: string): number | null {
  if (!s.bondPicks || !hasStory(find(key))) return null;
  for (let n = (s.bondPicksFrom?.[key] ?? 0) + 1; n <= eventsDone(s, key); n++) {
    if (pickOf(bondEvent(key, n)) && pickedOption(s, key, n) === undefined) return n;
  }
  return null;
}

/** A cena que pede a resposta: o fim da cena de depois do evento pendente. */
export function pickScene(s: CampaignState, key: string): Scene {
  const n = pendingPick(s, key);
  const ev = n ? bondEvent(key, n) : undefined;
  if (!ev) return [];
  return ev.after.slice(-1);
}

/** Grava a resposta do evento pendente, aplica a afinidade pelo tom e devolve a fala que vem depois. */
export function choosePick(s0: CampaignState, key: string, option: number): { state: CampaignState; then: Scene; before: number; after: number } {
  const n = pendingPick(s0, key);
  const opt = n ? pickOf(bondEvent(key, n))?.options[option] : undefined;
  if (!n || !opt) throw new Error(`sem resposta pendente com ${key}`);
  const s = clone(s0);
  s.bondPicks = { ...s.bondPicks, [key]: { ...s.bondPicks?.[key], [n]: option } };
  const { before, after } = addAffinity(s, key, PICK_POINTS[opt.tone]);
  return { state: s, then: opt.then, before, after };
}

/** Rever um evento vencido: antes + depois + a resposta escolhida (nenhuma, se não houver). Não muda o save. */
export function eventReview(s: CampaignState, key: string, n: number): Scene | null {
  const ev = bondEvent(key, n);
  if (!ev || n > eventsDone(s, key)) return null;
  const picked = pickedOption(s, key, n);
  const pick = picked !== undefined ? ev.pick.options[picked]?.then ?? [] : [];
  return [...ev.before, ...ev.after, ...pick];
}

// --- Epílogo ---

/**
 * A cena de campeão (change tier4-finais): a do amigo do Tier 1 de laço mais forte (o critério do epílogo, só entre os
 * amigos: os rivais não têm cena de campeão, change lacos-dos-rivais) ou a genérica, sem nenhum evento vencido.
 */
export const championScene = (s: CampaignState): string => epilogueDuelist(s, true)?.key ?? 'generic';
/** As falas da cena de campeão gravada (a genérica, se faltar a do amigo). */
export const championLines = (scene: string): Scene => DIALOGUE.champion?.[scene] ?? DIALOGUE.champion?.generic ?? [];

/**
 * Quem tem mais eventos vencidos; no empate, mais afinidade; depois, a ordem do conteúdo (os amigos antes dos rivais).
 * Ninguém com 0 eventos. `friendsOnly`: só os amigos do Tier 1.
 */
export function epilogueDuelist(s: CampaignState, friendsOnly = false): DuelistData | null {
  let best: { d: DuelistData; ev: number; af: number } | null = null;
  for (const d of storyDuelists().filter((d) => !friendsOnly || isFriend(d))) {
    const ev = eventsDone(s, d.key), af = affinityOf(s, d.key);
    if (ev <= 0) continue;
    if (!best || ev > best.ev || (ev === best.ev && af > best.af)) best = { d, ev, af };
  }
  return best?.d ?? null;
}

export function epilogue(s: CampaignState): { duelist: DuelistData; scene: Scene } | null {
  const d = epilogueDuelist(s);
  if (!d) return null;
  const base = DIALOGUE.duelists[d.key].epilogue ?? [];
  // As lembranças das escolhas feitas com o duelista, na ordem dos eventos, antes da última fala.
  const memories: Scene = [];
  for (let n = 1; n <= eventsDone(s, d.key); n++) {
    const i = pickedOption(s, d.key, n);
    const remember = i !== undefined ? pickOf(bondEvent(d.key, n))?.options[i]?.remember : undefined;
    if (remember) memories.push(...remember);
  }
  const scene = memories.length && base.length ? [...base.slice(0, -1), ...memories, ...base.slice(-1)] : base;
  return { duelist: d, scene };
}
