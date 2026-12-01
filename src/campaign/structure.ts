/** Decks prontos (change pool-e-economia): um por tier, à venda quando o tier abre, comprados uma vez. */
import { MAX_DECKS } from '../game/decks';
import structureJson from './data/decks-prontos.json';
import { tierByNumber } from './data/types';
import { keepOrDP } from './packs';
import { clone, copies, type CampaignState } from './state';
import { bossOf, isTierOpen } from './tiers';

export interface StructureEntry { id: number; count: number; name: string }
export interface StructureDeck {
  key: string; tier: number; name: string; theme: string; price: number;
  /** A carta da capa (a arte na vitrine). */
  cover: number;
  main: StructureEntry[]; extra: StructureEntry[];
}
export const STRUCTURES: readonly StructureDeck[] = structureJson as StructureDeck[];
export const structureByKey = (key: string) => STRUCTURES.find((d) => d.key === key);

/** As cópias da lista, uma a uma (main e extra), como no `Deck`. */
export const expand = (entries: StructureEntry[]) => entries.flatMap((e) => Array<number>(e.count).fill(e.id));

export type StructureLock = { kind: 'tier'; tier: number; boss: string };
export interface StructureListing { deck: StructureDeck; lock: StructureLock | null; bought: boolean }

/** A vitrine: o deck de cada tier aberto à venda (ou comprado) e o do próximo tier bloqueado, com o chefe que o abre. */
export function structureListing(s: CampaignState): StructureListing[] {
  const bought = new Set(s.structureBought ?? []);
  const out: StructureListing[] = [];
  for (const deck of STRUCTURES) {
    if (isTierOpen(s, deck.tier)) { out.push({ deck, lock: null, bought: bought.has(deck.key) }); continue; }
    const prev = tierByNumber(deck.tier - 1);
    if (!prev || !isTierOpen(s, prev.number)) continue; // só o próximo tier aparece bloqueado
    out.push({ deck, lock: { kind: 'tier', tier: deck.tier, boss: bossOf(prev)?.name ?? 'o chefe' }, bought: false });
  }
  return out;
}

export const isBought = (s: CampaignState, key: string) => (s.structureBought ?? []).includes(key);
export const canBuyStructure = (s: CampaignState, key: string) => {
  const d = structureByKey(key);
  return !!d && !s.concluded && isTierOpen(s, d.tier) && !isBought(s, key) && s.dp >= d.price;
};
/** Quantas cópias de cada carta da lista o jogador já tem (no detalhe). */
export const ownedOf = (s: CampaignState, e: StructureEntry) => Math.min(copies(s, e.id), e.count);

export interface StructurePurchase {
  /** Cartas que entraram na coleção pela primeira vez (cada carta uma vez). */
  newCards: number;
  /** O DP das cópias além do limite (como as repetidas dos pacotes, pelo valor da comum). */
  dupeDP: number;
  /** O id do deck criado, ou null com os 5 decks ocupados (só as cartas entram). */
  deckId: string | null;
}

/**
 * Compra o deck pronto: desconta o preço, põe as cartas pela mesma rotina das repetidas e, com menos de `MAX_DECKS`,
 * cria o deck (sem trocar o ativo).
 */
export function buyStructure(s0: CampaignState, key: string): { state: CampaignState; purchase: StructurePurchase } {
  if (!canBuyStructure(s0, key)) throw new Error(`não dá para comprar o deck pronto ${key}`);
  const s = clone(s0), d = structureByKey(key)!;
  s.dp -= d.price;
  const main = expand(d.main), extra = expand(d.extra);
  const newCards = new Set([...main, ...extra].filter((id) => copies(s0, id) === 0)).size;
  const dupeDP = [...main, ...extra].reduce((n, id) => n + keepOrDP(s, id, 'common'), 0);
  let deckId: string | null = null;
  if (s.decks.length < MAX_DECKS) {
    deckId = `pronto-${d.key}`;
    s.decks.push({ id: deckId, name: d.name, main, extra });
  }
  s.structureBought = [...(s.structureBought ?? []), d.key];
  return { state: s, purchase: { newCards, dupeDP, deckId } };
}
