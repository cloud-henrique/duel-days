import { describe, expect, it } from 'vitest';
import { openTo } from './__testing__/tiers';
import { newCampaign, type CampaignState } from './state';
import { STRUCTURES, buyStructure, canBuyStructure, expand, structureListing } from './structure';

const base = (extra: Partial<CampaignState> = {}): CampaignState => ({ ...newCampaign(7), dp: 5000, ...extra });
const t1 = STRUCTURES.find(d => d.tier === 1)!, t2 = STRUCTURES.find(d => d.tier === 2)!;

describe('decks prontos (change pool-e-economia)', () => {
  it('um por tier, com os preços da tabela', () => {
    expect(STRUCTURES.map(d => [d.tier, d.price])).toEqual([[1, 800], [2, 1000], [3, 1200], [4, 1400]]);
  });

  it('bloqueado antes do tier: o do Tier 2 aparece com o chefe que o abre e não se compra', () => {
    const s = base();
    const list = structureListing(s);
    expect(list.map(e => e.deck.key)).toEqual([t1.key, t2.key]);
    expect(list[0].lock).toBeNull();
    expect(list[1].lock).toEqual({ kind: 'tier', tier: 2, boss: expect.any(String) });
    expect(canBuyStructure(s, t2.key)).toBe(false);
    expect(canBuyStructure({ ...s, ...openTo(2) }, t2.key)).toBe(true);
  });

  it('com 2 decks, cria o terceiro sem trocar o ativo', () => {
    const s0 = base();
    s0.decks.push({ id: 'deck2', name: 'Outro', main: [], extra: [] });
    const { state, purchase } = buyStructure(s0, t1.key);
    expect(state.decks).toHaveLength(3);
    expect(purchase.deckId).toBe(`pronto-${t1.key}`);
    expect(state.decks[2]).toEqual({ id: `pronto-${t1.key}`, name: t1.name, main: expand(t1.main), extra: [] });
    expect(state.activeDeck).toBe(s0.activeDeck);
    expect(state.dp).toBe(5000 - 800 + purchase.dupeDP);
    expect(state.structureBought).toEqual([t1.key]);
  });

  it('com 5 decks, só as cartas entram', () => {
    const s0 = base();
    for (let i = 2; i <= 5; i++) s0.decks.push({ id: `deck${i}`, name: `D${i}`, main: [], extra: [] });
    const { state, purchase } = buyStructure(s0, t1.key);
    expect(purchase.deckId).toBeNull();
    expect(state.decks).toHaveLength(5);
    for (const e of t1.main) expect(state.collection[e.id]).toBeGreaterThanOrEqual(Math.min(3, e.count));
  });

  it('comprado uma vez: a vitrine diz comprado e não compra de novo', () => {
    const { state } = buyStructure(base(), t1.key);
    expect(canBuyStructure(state, t1.key)).toBe(false);
    expect(structureListing(state)[0].bought).toBe(true);
    expect(() => buyStructure(state, t1.key)).toThrow();
  });

  it('sem DP não compra', () => {
    expect(canBuyStructure(base({ dp: 799 }), t1.key)).toBe(false);
  });

  it('as cópias além do limite viram DP (10 por carta) e as novas são contadas uma vez', () => {
    const first = t1.main[0];
    const s0 = base({ collection: { ...newCampaign(7).collection, [first.id]: 3 } });
    const { state, purchase } = buyStructure(s0, t1.key);
    expect(state.collection[first.id]).toBe(3);
    expect(purchase.dupeDP).toBeGreaterThanOrEqual(first.count * 10);
    expect(state.totalDPEarned).toBe(s0.totalDPEarned + purchase.dupeDP);
    expect(purchase.newCards).toBe(new Set(expand(t1.main).filter(id => !s0.collection[id])).size);
  });
});
