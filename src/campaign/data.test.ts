import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import curatedJson from './data/colecoes.json';
import { FORMAT } from '../game/format';
import { maxCopiesOf } from '../game/decks';
import { STRUCTURES, expand } from './structure';
import { CAMPAIGN as campaign, DUELISTS, PACKS as packs, TIERS } from './data/types';

const { _comment, ...CURATED } = curatedJson as unknown as Record<string, { id: number; name: string }[]> & { _comment: string };
void _comment;

// Os dados das cartas (public/data) ficam fora do git: sem eles (ex.: CI), o teste é pulado.
const CARDS = 'public/data/cards.json';
const BOOSTERS = 'public/data/boosters.json';
const has = existsSync(CARDS) && existsSync(BOOSTERS);
const TOKEN = 0x4000;

describe.skipIf(!has)('dados da campanha contra a base de cartas', () => {
  const cards: Record<string, { type: number }> = has ? JSON.parse(readFileSync(CARDS, 'utf8')) : {};
  const boosters: { key: string; cards: { id: number; rarity: string }[] }[] = has ? JSON.parse(readFileSync(BOOSTERS, 'utf8')) : [];
  const playable = (id: number) => cards[String(id)] !== undefined && !(cards[String(id)].type & TOKEN);

  it('todo id de deck, assinatura, presente do laço e pacote existe e não é ficha', () => {
    const ids = [
      ...campaign.starterDeck.main.map((e) => e.id),
      ...DUELISTS.flatMap((d) => [
        ...d.deck.main.map((e) => e.id), ...(d.deck.extra ?? []).map((e) => e.id),
        ...(['signatureCard', 'bondGift'] as const).flatMap((k) => (d[k] ? [d[k]!.id] : [])),
      ]),
      ...packs.flatMap((p) => p.cards.map((c) => c.id)),
    ];
    expect(ids.filter((id) => !playable(id))).toEqual([]);
  });

  it('cada coleção é a lista curada do colecoes.json, com a raridade do booster (change pool-e-economia)', () => {
    for (const [key, list] of Object.entries(CURATED)) {
      const pack = packs.find((p) => p.key === key)!;
      const box = boosters.find((b) => b.key === key)!;
      const rarity = new Map(box.cards.map((c) => [c.id, c.rarity]));
      expect(pack.cards, key).toEqual(list.map((c) => ({ id: c.id, rarity: rarity.get(c.id) })));
    }
  });

  it('toda carta dos decks prontos existe, não é ficha e está no lugar certo (Extra só Fusão)', () => {
    const FUSION = 0x40;
    for (const d of STRUCTURES) {
      for (const e of [...d.main, ...d.extra]) expect(playable(e.id), `${d.key} ${e.name}`).toBe(true);
      expect(d.main.filter((e) => cards[String(e.id)].type & FUSION), d.key).toEqual([]);
      expect(d.extra.filter((e) => !(cards[String(e.id)].type & FUSION)), d.key).toEqual([]);
    }
  });

  it('toda carta dos boosters existe na base', () => {
    expect(boosters.flatMap((b) => b.cards).filter((c) => !playable(c.id))).toEqual([]);
  });
});

describe('decks prontos (change pool-e-economia)', () => {
  const blocked = new Set([
    ...DUELISTS.flatMap((d) => [d.signatureCard?.id, d.bondGift?.id]).filter((id): id is number => !!id),
    10000000, 10000010, 10000020,
  ]);
  it('30 cartas, Extra até 5, sem assinatura, Deus Egípcio ou carta do laço, cópias no limite', () => {
    for (const d of STRUCTURES) {
      const main = expand(d.main), extra = expand(d.extra);
      expect(main.length, d.key).toBe(FORMAT.mainMax);
      expect(extra.length, d.key).toBeLessThanOrEqual(FORMAT.extraMax);
      expect([...main, ...extra].filter((id) => blocked.has(id)), d.key).toEqual([]);
      for (const e of [...d.main, ...d.extra]) expect(e.count, `${d.key} ${e.name}`).toBeLessThanOrEqual(maxCopiesOf(e.id));
      expect(new Set([...d.main, ...d.extra].map((e) => e.id)).size, d.key).toBe(d.main.length + d.extra.length);
      expect([...d.main, ...d.extra].some((e) => e.id === d.cover), d.key).toBe(true);
    }
  });
});

describe('coleções curadas (change pool-e-economia)', () => {
  const collections = TIERS.flatMap((t) => t.packs.map((p) => p.key));

  it('toda coleção dos tiers tem lista, e só elas', () => {
    expect(Object.keys(CURATED).sort()).toEqual([...collections].sort());
  });

  it('de 35 a 45 cartas, sem repetir, com ao menos 1 Ultra, 1 Super e 8 Raras', () => {
    for (const key of collections) {
      const pack = packs.find((p) => p.key === key)!;
      const n = (r: string) => pack.cards.filter((c) => c.rarity === r).length;
      expect(pack.cards.length, key).toBeGreaterThanOrEqual(35);
      expect(pack.cards.length, key).toBeLessThanOrEqual(45);
      expect(new Set(pack.cards.map((c) => c.id)).size, key).toBe(pack.cards.length);
      expect(n('ultra'), key).toBeGreaterThanOrEqual(1);
      expect(n('super'), key).toBeGreaterThanOrEqual(1);
      expect(n('rare'), key).toBeGreaterThanOrEqual(8);
      expect(n('common'), key).toBeGreaterThanOrEqual(12);
    }
  });

  it('os pacotes de personagem ficam fora da curadoria', () => {
    const own = packs.filter((p) => p.duelist);
    expect(own.length).toBeGreaterThan(0);
    for (const p of own) expect(CURATED[p.key]).toBeUndefined();
  });
});
