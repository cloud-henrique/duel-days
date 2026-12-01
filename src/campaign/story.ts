/**
 * Cenas de grupo e mensagens no celular (change cenas-e-mensagens). A cena dos amigos toca uma vez quando o Tier 2, o 3
 * e o 4 abrem, com uma fala do amigo de laço mais forte. As mensagens chegam na manhã de cada dia (do dia 2 em diante):
 * de 0 a 2, de duelistas com laço já encontrados e com ao menos 100 de afinidade; respondidas, não voltam; as não
 * respondidas somem no dia seguinte.
 */
import { BALANCE } from './balance';
import { addAffinity, affinityOf, epilogueDuelist, eventCount, eventsDone, storyDuelists } from './bond';
import { STORY, type Scene, type StoryMessage } from './data/types';
import { PURPOSE, generator, shuffle } from './rng';
import { clone, type CampaignState } from './state';
import { isTierOpen } from './tiers';

/** Os tiers com cena de grupo, em ordem. */
export const TIER_SCENE_TIERS = [2, 3, 4] as const;
/** Quem está sempre na cena (o Yugi é o chefe do Tier 1: já foi encontrado quando o Tier 2 abre). */
const ALWAYS = 'yugi';

const seenTiers = (s: CampaignState) => new Set((s.tierScenesSeen ?? []).map(t => t.tier));

/** A cena de grupo que ainda falta tocar: a do menor tier aberto sem cena vista. */
export function pendingTierScene(s: CampaignState): number | null {
  if (s.concluded) return null;
  const seen = seenTiers(s);
  return TIER_SCENE_TIERS.find(n => STORY.tierScenes[n] && isTierOpen(s, n) && !seen.has(n)) ?? null;
}

/** O amigo do Tier 1 de laço mais forte (o critério do epílogo), ou ninguém sem evento vencido. */
export const closestFriend = (s: CampaignState): string | null => epilogueDuelist(s, true)?.key ?? null;

/**
 * As falas da cena do tier: sem as falas de amigos ainda não encontrados (o Yugi sempre fica) e com a fala do amigo
 * mais próximo antes de `insertAt`.
 */
export function tierSceneLines(tier: number, closest: string | null, met: readonly string[]): Scene {
  const sc = STORY.tierScenes[tier];
  if (!sc) return [];
  const here = (who?: string) => !who || who === 'player' || who === ALWAYS || met.includes(who);
  const lines = sc.lines.filter(l => here(l.speaker));
  const extra = closest ? (sc.closest[closest] ?? []) : [];
  const at = Math.min(sc.insertAt, lines.length);
  return [...lines.slice(0, at), ...extra, ...lines.slice(at)];
}

/** Marca a cena do tier como vista, guardando a variante (o amigo mais próximo de agora). */
export function markTierSceneSeen(s0: CampaignState, tier: number): CampaignState {
  if (seenTiers(s0).has(tier)) return s0;
  const s = clone(s0);
  s.tierScenesSeen = [...(s.tierScenesSeen ?? []), { tier, closest: closestFriend(s0) }];
  return s;
}

// --- Mensagens ---

export interface InboxMessage {
  sender: string;
  message: StoryMessage;
}

const messageById = (id: string): InboxMessage | null => {
  for (const [sender, list] of Object.entries(STORY.messages)) {
    const message = list.find(m => m.id === id);
    if (message) return { sender, message };
  }
  return null;
};
const read = (s: CampaignState) => new Set(s.messagesRead ?? []);

/** O estágio do laço: `late` a partir da metade dos eventos do duelista. */
export const messageStage = (s: CampaignState, key: string): StoryMessage['stage'] =>
  eventsDone(s, key) * 2 >= eventCount(key) ? 'late' : 'early';

/** A próxima mensagem ainda não respondida do duelista, no estágio atual dele. */
function nextMessage(s: CampaignState, key: string): StoryMessage | undefined {
  const done = read(s),
    stage = messageStage(s, key);
  return (STORY.messages[key] ?? []).find(m => m.stage === stage && !done.has(m.id));
}

/** Quantas mensagens chegam: 0 (30%), 1 (50%) ou 2 (20%). */
const MESSAGE_ODDS = [0.3, 0.8] as const;

/**
 * Monta a caixa do dia, se ainda não montou (o App chama ao abrir o mapa). A do dia anterior some. Do dia 2 em diante,
 * com a campanha em andamento.
 */
export function deliverMessages(s0: CampaignState): CampaignState {
  if (s0.concluded || s0.day < 2 || s0.inbox?.day === s0.day) return s0;
  const g = generator(PURPOSE.messages, s0.seed, s0.day);
  const roll = g();
  const count = roll < MESSAGE_ODDS[0] ? 0 : roll < MESSAGE_ODDS[1] ? 1 : 2;
  const senders = storyDuelists().filter(
    d => s0.met.includes(d.key) && affinityOf(s0, d.key) >= BALANCE.pointsPerHeart && nextMessage(s0, d.key),
  );
  const ids = shuffle(senders, g)
    .slice(0, count)
    .map(d => nextMessage(s0, d.key)!.id);
  const s = clone(s0);
  s.inbox = { day: s0.day, ids };
  return s;
}

/** As mensagens de hoje ainda sem resposta. */
export function inbox(s: CampaignState): InboxMessage[] {
  if (s.inbox?.day !== s.day) return [];
  const done = read(s);
  return s.inbox.ids
    .filter(id => !done.has(id))
    .map(messageById)
    .filter((m): m is InboxMessage => !!m);
}

/** Responde: a calorosa dá +10, a leve +5 (teto e piso do laço); grava a mensagem como lida e devolve a volta. */
export function answerMessage(
  s0: CampaignState,
  id: string,
  reply: number,
): { state: CampaignState; then: string; sender: string; before: number; after: number } {
  const m = inbox(s0).find(x => x.message.id === id);
  const r = m?.message.replies[reply];
  if (!m || !r) throw new Error(`sem a mensagem ${id} (resposta ${reply}) hoje`);
  const s = clone(s0);
  const { before, after } = addAffinity(s, m.sender, r.warm ? BALANCE.messageWarm : BALANCE.messageLight);
  s.messagesRead = [...(s.messagesRead ?? []), id];
  return { state: s, then: r.then, sender: m.sender, before, after };
}
