/** Pacotes da campanha: catálogo, preço, liberação, compra e conteúdo (`Campaign+Packs` do nativo). */
import { BALANCE } from './balance';
import { DUELISTS, PACKS, TIERS, type PackData, type Rarity, type TierData } from './data/types';
import { PURPOSE, generator, randInt, type Rng } from './rng';
import { maxCopiesOf } from '../game/decks';
import { addCards, clone, copies, earnDP, type CampaignState } from './state';
import { bossOf, currentTier, hasContent, isTierOpen, nextTier, tierOpenDay } from './tiers';

export const packByKey = (key: string): PackData | undefined => PACKS.find((p) => p.key === key);

interface Release { key: string; tier: TierData; offset: number; order: number }
/** As coleções de todos os tiers, na ordem do arquivo. */
const RELEASES: Release[] = TIERS.flatMap((tier) => tier.packs.map((p) => ({ key: p.key, tier, offset: p.offset, order: 0 })))
  .map((r, order) => ({ ...r, order }));

/** O dia em que a coleção chega à loja (tier aberto + `offset`), ou null com o tier fechado. */
function releaseDay(s: CampaignState, r: Release): number | null {
  const open = tierOpenDay(s, r.tier.number);
  return open === null ? null : open + r.offset;
}
/** À venda: o tier aberto e chegou o dia (a do dia da abertura vale assim que o tier abre, mesmo num save antigo). */
const isReleased = (s: CampaignState, r: Release) => {
  const day = releaseDay(s, r);
  return day !== null && (r.offset === 0 || s.day >= day);
};

export const isCharacterPack = (p: PackData) => !!p.duelist;

export function price(p: PackData): number | null {
  return isCharacterPack(p) ? BALANCE.characterPackPrice : BALANCE.packPrices[p.key] ?? null;
}
/** A caixa: 20 pacotes com 10% de desconto, arredondado para baixo na dezena. */
export function boxPrice(p: PackData): number | null {
  const one = price(p);
  return one === null ? null : Math.floor((one * BALANCE.boxSize * (100 - BALANCE.boxDiscountPercent)) / 100 / 10) * 10;
}

export type Lock =
  | { kind: 'day'; day: number }
  | { kind: 'tier'; tier: number; boss: string }
  | { kind: 'wins'; duelist: string; name: string; wins: number; goal: number };
export interface ShopEntry { pack: PackData; lock: Lock | null; isNew: boolean }

/** As coleções à venda, na ordem em que chegaram (e do arquivo no empate). */
const openReleases = (s: CampaignState) => RELEASES.filter((r) => isReleased(s, r))
  .sort((a, b) => releaseDay(s, a)! - releaseDay(s, b)! || a.order - b.order);

/** As coleções à venda hoje (na ordem de chegada). A última é a "mais recente". */
export const collectionPacks = (s: CampaignState): PackData[] =>
  openReleases(s).map((r) => packByKey(r.key)).filter((p): p is PackData => !!p);

/**
 * A vitrine: as coleções à venda; as do tier atual que ainda não chegaram (com o dia); e as do próximo tier, se ele já
 * tiver conteúdo (com o tier e o chefe que o abre).
 */
export function collectionListing(s: CampaignState): ShopEntry[] {
  const entry = (key: string, lock: Lock | null, isNew: boolean): ShopEntry[] => {
    const pack = packByKey(key);
    return pack ? [{ pack, lock, isNew }] : [];
  };
  const forSale = openReleases(s).flatMap((r) => {
    const day = releaseDay(s, r)!;
    return entry(r.key, null, day > 1 && s.day - day < BALANCE.newCollectionDays);
  });
  const cur = currentTier(s);
  const soon = RELEASES.filter((r) => r.tier === cur && !isReleased(s, r))
    .flatMap((r) => entry(r.key, { kind: 'day', day: releaseDay(s, r)! }, false));
  const next = nextTier(s);
  const later = next && hasContent(next) && !isTierOpen(s, next.number)
    ? RELEASES.filter((r) => r.tier === next).flatMap((r) => entry(r.key, { kind: 'tier', tier: next.number, boss: bossOf(cur)?.name ?? 'o chefe' }, false))
    : [];
  return [...forSale, ...soon, ...later];
}

/** Pacotes de personagem, liberados com 5 vitórias contra o dono. */
export function characterListing(s: CampaignState): ShopEntry[] {
  return DUELISTS.flatMap((d) => {
    const pack = PACKS.find((p) => p.duelist === d.key);
    if (!pack) return [];
    const wins = s.victories[d.key] ?? 0, goal = BALANCE.characterPackWins;
    return [{ pack, lock: wins >= goal ? null : { kind: 'wins' as const, duelist: d.key, name: d.name, wins, goal }, isNew: false }];
  });
}

export const characterPacks = (s: CampaignState) => characterListing(s).filter((e) => !e.lock).map((e) => e.pack);
const forSale = (s: CampaignState, key: string) =>
  collectionPacks(s).some((p) => p.key === key) || characterPacks(s).some((p) => p.key === key);

export const canBuy = (s: CampaignState, key: string, box = false) => {
  const p = packByKey(key);
  const cost = p && (box ? boxPrice(p) : price(p));
  return !s.concluded && !!p && cost !== null && cost !== undefined && forSale(s, key) && s.dp >= cost;
};
export const missingDP = (s: CampaignState, p: PackData, box = false) => Math.max(0, ((box ? boxPrice(p) : price(p)) ?? 0) - s.dp);

/** `dupeDP`: a cópia passou do limite e virou este DP (a carta não entrou na coleção). */
export interface Pull { id: number; rarity: Rarity; isNew: boolean; dupeDP?: number }
export interface PackOpening { packKey: string; pulls: Pull[] }
export const hasUltra = (o: PackOpening) => o.pulls.some((p) => p.rarity === 'ultra');

const ORDER: Rarity[] = ['rare', 'super', 'ultra'];
/** A raridade sorteada e, se o pacote não a tiver, as de baixo até a Rara e então as de cima. */
const slotCandidates = (r: Rarity): Rarity[] => {
  const i = ORDER.indexOf(r);
  return [...ORDER.slice(0, i + 1).reverse(), ...ORDER.slice(i + 1)];
};

function slotRarity(g: Rng): Rarity {
  let roll = randInt(g, 100);
  for (const [rarity, percent] of BALANCE.slotOdds) {
    if (roll < percent) return rarity;
    roll -= percent;
  }
  return 'rare';
}

/** 4 comuns (com repetição) e 1 carta de raridade. */
export function draw(pack: PackData, g: Rng): { id: number; rarity: Rarity }[] {
  const of = (r: Rarity) => pack.cards.filter((c) => c.rarity === r).map((c) => c.id);
  const out: { id: number; rarity: Rarity }[] = [];
  const commons = of('common');
  if (commons.length) for (let i = 0; i < BALANCE.commonsPerPack; i++) out.push({ id: commons[randInt(g, commons.length)], rarity: 'common' });
  const rarity = slotCandidates(slotRarity(g)).find((r) => of(r).length > 0);
  if (rarity) { const opts = of(rarity); out.push({ id: opts[randInt(g, opts.length)], rarity }); }
  return out;
}

/** Abre um pacote (muda `s`). "Nova" = sem cópias antes do pacote (ou da caixa, com `before`). */
function open(s: CampaignState, pack: PackData, before?: Record<string, number>): PackOpening {
  const drawn = draw(pack, generator(PURPOSE.pack, s.seed, s.packsOpened));
  s.packsOpened += 1;
  const ref = before ?? s.collection;
  const pulls = drawn.map((c): Pull => {
    const isNew = (ref[String(c.id)] ?? 0) === 0;
    const dupeDP = keepOrDP(s, c.id, c.rarity);
    return dupeDP ? { ...c, isNew, dupeDP } : { ...c, isNew };
  });
  return { packKey: pack.key, pulls };
}

/**
 * Põe uma cópia na coleção, ou, com a coleção já no limite (`maxCopiesOf`), soma o DP da raridade em `dp` e
 * `totalDPEarned` e devolve quanto (muda `s`). Quem já tinha mais que o limite num save antigo continua com elas.
 */
export function keepOrDP(s: CampaignState, id: number, rarity: Rarity): number {
  if (copies(s, id) < maxCopiesOf(id)) { addCards(s, [id]); return 0; }
  const dp = BALANCE.duplicateDP[rarity];
  earnDP(s, dp);
  return dp;
}

/** O DP das repetidas de um ou mais pacotes. */
export const dupeTotal = (openings: PackOpening[]) =>
  openings.reduce((n, o) => n + o.pulls.reduce((m, p) => m + (p.dupeDP ?? 0), 0), 0);

/** Compra e abre um pacote. */
export function buy(s0: CampaignState, key: string): { state: CampaignState; opening: PackOpening } {
  if (!canBuy(s0, key)) throw new Error(`não dá para comprar ${key}`);
  const s = clone(s0), pack = packByKey(key)!;
  s.dp -= price(pack)!;
  return { state: s, opening: open(s, pack) };
}

/** Compra e abre a caixa de 20. */
export function buyBox(s0: CampaignState, key: string): { state: CampaignState; openings: PackOpening[] } {
  if (!canBuy(s0, key, true)) throw new Error(`não dá para comprar a caixa de ${key}`);
  const s = clone(s0), pack = packByKey(key)!;
  s.dp -= boxPrice(pack)!;
  const before = { ...s.collection };
  return { state: s, openings: Array.from({ length: BALANCE.boxSize }, () => open(s, pack, before)) };
}

/** Abre o primeiro pacote ganho ainda fechado. */
export function openUnopened(s0: CampaignState): { state: CampaignState; opening: PackOpening } {
  if (s0.concluded || !s0.unopenedPacks.length) throw new Error('nenhum pacote fechado');
  const s = clone(s0);
  const key = s.unopenedPacks.shift()!;
  const pack = packByKey(key);
  if (!pack) throw new Error(`pacote desconhecido: ${key}`);
  return { state: s, opening: open(s, pack) };
}

export const isNewCard = (s: CampaignState, id: number) => copies(s, id) === 0;

/** O resumo do pacote no detalhe: quantas cartas de cada raridade e quantas diferentes o jogador já tem. */
export interface PackStats { byRarity: Record<Rarity, number>; owned: number; total: number }
export function packStats(s: CampaignState, pack: PackData): PackStats {
  const byRarity: Record<Rarity, number> = { ultra: 0, super: 0, rare: 0, common: 0 };
  const ids = new Set<number>();
  for (const c of pack.cards) { byRarity[c.rarity] += 1; ids.add(c.id); }
  const owned = [...ids].filter((id) => copies(s, id) > 0).length;
  return { byRarity, owned, total: ids.size };
}

/** O que o pacote tem, na ordem da grade do detalhe: Ultra, Super, Rara e Comum (cada id uma vez). */
export function packCards(pack: PackData): { id: number; rarity: Rarity }[] {
  const rank: Record<Rarity, number> = { ultra: 0, super: 1, rare: 2, common: 3 };
  const seen = new Set<number>();
  return [...pack.cards].sort((a, b) => rank[a.rarity] - rank[b.rarity])
    .filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)));
}

export const RARITY_NAME: Record<Rarity, string> = { common: 'Comum', rare: 'Rara', super: 'Super Rara', ultra: 'Ultra Rara' };

/** O texto de "Como funcionam os pacotes?", montado dos números do `BALANCE`. */
export function packRulesText(): string[] {
  const odds = BALANCE.slotOdds.map(([r, pct]) => `${pct}% ${RARITY_NAME[r]}`).join(', ');
  return [
    `Cada pacote tem 5 cartas da coleção: ${BALANCE.commonsPerPack} comuns e 1 carta de raridade.`,
    `A carta de raridade sai ${odds}.`,
    `A cópia além do limite do deck (3, ou 1 nas limitadas) vira DP: ${(['common', 'rare', 'super', 'ultra'] as const).map((r) => `${BALANCE.duplicateDP[r]} na ${RARITY_NAME[r]}`).join(', ')}.`,
    `A caixa traz ${BALANCE.boxSize} pacotes com ${BALANCE.boxDiscountPercent}% de desconto: as mesmas cartas de comprar os ${BALANCE.boxSize} um a um.`,
    `Os pacotes de personagem chegam à loja depois de ${BALANCE.characterPackWins} vitórias contra o dono.`,
  ];
}
