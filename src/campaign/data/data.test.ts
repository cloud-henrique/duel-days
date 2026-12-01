import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CardRecord } from '../../engine/session';
import { validateDeck } from '../../game/decks';
import { expand } from '../decks';
import { CAMPAIGN, DIALOGUE, DUELISTS, OUTINGS, PACKS, STORY, TIERS } from './types';
import { fillText, type Address } from '../text';

const CARDS = 'public/data/cards.json';

/** Todo id que a campanha usa: deck inicial, decks dos oponentes, assinaturas, cartas do laço e pacotes. */
function campaignIds(): Set<number> {
  const ids = new Set<number>();
  CAMPAIGN.starterDeck.main.forEach(e => ids.add(e.id));
  for (const d of DUELISTS) {
    [...d.deck.main, ...d.deck.extra].forEach(e => ids.add(e.id));
    ids.add(d.signatureCard.id);
    if (d.bondGift) ids.add(d.bondGift.id);
  }
  PACKS.forEach(p => p.cards.forEach(c => ids.add(c.id)));
  return ids;
}

describe('dados da campanha', () => {
  it('Tier 1 com os 5 do nativo, com laço e o diálogo de cada um', () => {
    expect(TIERS[0].duelists.map(d => d.key)).toEqual(['tristan', 'tea', 'joey', 'bakura', 'yugi']);
    for (const d of TIERS[0].duelists) {
      expect(d.bond).toBe(true);
      expect(DIALOGUE.duelists[d.key]?.bondEvents).toHaveLength(6);
    }
  });

  it('laços só de amizade: os eventos do tamanho do duelista (6 nos amigos, 3 na Mai e no Kaiba), todos com resposta', () => {
    const withBond = DUELISTS.filter(d => d.bond);
    expect(withBond.map(d => d.key)).toEqual(['tristan', 'tea', 'joey', 'bakura', 'yugi', 'mai', 'kaiba']);
    for (const d of withBond) {
      const dl = DIALOGUE.duelists[d.key];
      const evs = dl.bondEvents!;
      expect(evs, d.key).toHaveLength(d.bondEvents ?? 6);
      expect(d.bondGift, d.key).toBeTruthy();
      expect(dl.conversation && Object.keys(dl.conversation).sort(), d.key).toEqual(['duels', 'hobbies', 'rumors', 'school']);
      let remembers = 0;
      evs.forEach((ev, i) => {
        const at = `${d.key} evento ${i + 1}`;
        expect(Object.keys(ev).sort(), at).toEqual(['after', 'before', 'pick', 'title']);
        expect(ev.before.length && ev.after.length, at).toBeTruthy();
        expect(ev.pick.options.length, at).toBeGreaterThanOrEqual(2);
        expect(ev.pick.options.length, at).toBeLessThanOrEqual(3);
        for (const o of ev.pick.options) {
          expect(['good', 'neutral', 'bad']).toContain(o.tone);
          expect(o.label.length && o.then.length, `${at}: ${o.label}`).toBeTruthy();
          if (o.remember?.length) remembers++;
        }
        expect(ev.pick.options.map(o => o.tone), at).toContain('good');
      });
      expect(remembers, `${d.key} lembranças`).toBeGreaterThanOrEqual(1);
      expect(Object.keys(dl.bondGreetings ?? {}).sort(), d.key).toEqual(['close', 'friendship']);
      expect(Array.isArray(dl.epilogue) && dl.epilogue.length > 0, `${d.key} epílogo`).toBe(true);
    }
  });

  it('nenhum romance no conteúdo (change lacos-so-amizade)', () => {
    const json = JSON.stringify(DIALOGUE);
    expect(json).not.toMatch(/"romance"|"choice"/);
  });

  it('passeios, presentes e pedidos (change tempo-e-passeios): o outings.json completo para cada amigo', () => {
    const places = OUTINGS.places.map(p => p.key), gifts = OUTINGS.gifts.map(g => g.key);
    expect(places).toHaveLength(8);
    expect(gifts).toHaveLength(8);
    // Todo duelista com laço (change lacos-dos-rivais: a Mai e o Kaiba também).
    expect(Object.keys(OUTINGS.friends).sort()).toEqual(DUELISTS.filter(d => d.bond).map(d => d.key).sort());
    for (const [key, f] of Object.entries(OUTINGS.friends)) {
      const duelist = DUELISTS.find(d => d.key === key)!;
      const events = duelist.bondEvents ?? 6, friend = events === 6;
      for (const [kind, all] of [['places', places], ['gifts', gifts]] as const) {
        expect(f[kind].loves, `${key} ${kind}`).toHaveLength(2);
        expect(f[kind].dislikes, `${key} ${kind}`).toHaveLength(1);
        for (const k of [...f[kind].loves, ...f[kind].dislikes]) expect(all, `${key} ${kind}`).toContain(k);
      }
      expect(Object.keys(f.outings).sort(), key).toEqual([...places].sort());
      expect(Object.keys(f.giftLines).sort(), key).toEqual([...gifts].sort());
      for (const sc of [...Object.values(f.outings), ...Object.values(f.giftLines)]) expect(sc.length, key).toBeGreaterThan(0);
      // Um lugar adorado aberto em cada período nos amigos: o passeio bom existe a qualquer hora (a Mai não tem de manhã).
      if (friend) for (const period of [0, 1, 2]) {
        expect(f.places.loves.some(k => OUTINGS.places.find(p => p.key === k)!.periods.includes(period)), `${key} período ${period}`).toBe(true);
      }
      expect(f.requests, key).toHaveLength(friend ? 2 : 1);
      for (const r of f.requests) {
        expect(r.event, `${key} ${r.title}`).toBeGreaterThanOrEqual(2);
        expect(r.event, `${key} ${r.title}`).toBeLessThanOrEqual(friend ? 4 : events);
        expect(r.ask.length && r.done.length && r.hint.length, `${key} ${r.title}`).toBeTruthy();
        if (r.kind === 'outing') {
          const place = OUTINGS.places.find(p => p.key === r.place);
          expect(place, `${key} ${r.title}`).toBeTruthy();
          expect(r.periods.every(p => place!.periods.includes(p)), `${key} ${r.title}: período fechado`).toBe(true);
        } else {
          expect(gifts, `${key} ${r.title}`).not.toContain(r.item.key);
          expect(r.item.price, `${key} ${r.title}`).toBeGreaterThan(0);
        }
      }
      expect(new Set(f.requests.map(r => r.event)).size, key).toBe(f.requests.length);
    }
  });

  it.skipIf(!existsSync('public/campaign'))('todo lugar do passeio tem o fundo copiado', () => {
    expect(OUTINGS.places.filter(p => !existsSync(`public/campaign/bg-${p.bg}.jpg`)).map(p => p.key)).toEqual([]);
  });

  it('cenas de grupo e mensagens (change cenas-e-mensagens): o story.json completo', () => {
    const friends = ['tristan', 'tea', 'joey', 'bakura', 'yugi'];
    expect(Object.keys(STORY.tierScenes).sort()).toEqual(['2', '3', '4']);
    for (const [tier, sc] of Object.entries(STORY.tierScenes)) {
      expect(sc.bg && sc.place && sc.lines.length, tier).toBeTruthy();
      expect(Object.keys(sc.closest).sort(), tier).toEqual([...friends].sort());
      for (const v of Object.values(sc.closest)) expect(v.length, tier).toBe(1);
      expect(sc.insertAt, tier).toBeLessThanOrEqual(sc.lines.length);
    }
    const withBond = DUELISTS.filter(d => d.bond).map(d => d.key);
    expect(Object.keys(STORY.messages).sort()).toEqual([...withBond].sort());
    const ids = new Set<string>();
    const texts: string[] = [];
    for (const [key, list] of Object.entries(STORY.messages)) {
      expect(list.filter(m => m.stage === 'early'), key).toHaveLength(3);
      expect(list.filter(m => m.stage === 'late'), key).toHaveLength(3);
      for (const m of list) {
        expect(ids.has(m.id), m.id).toBe(false);
        ids.add(m.id);
        expect(m.replies.map(r => r.warm), m.id).toEqual([true, false]);
        texts.push(...m.lines, ...m.replies.flatMap(r => [r.label, r.then]));
      }
    }
    for (const a of ['he', 'she', 'neutral'] as Address[]) for (const t of texts) {
      const out = fillText(t, 'Ana', a);
      expect(out, t).not.toMatch(/[{}]/);
      expect(out.length, t).toBeLessThanOrEqual(160);
    }
  });

  it.skipIf(!existsSync('public/campaign'))('toda cena de grupo tem o fundo copiado', () => {
    expect(Object.values(STORY.tierScenes).filter(sc => !existsSync(`public/campaign/bg-${sc.bg}.jpg`)).map(sc => sc.bg)).toEqual([]);
  });

  it('nenhum romance nas cenas e mensagens (change cenas-e-mensagens)', () => {
    expect(JSON.stringify(STORY)).not.toMatch(/romance|namor|beij|encontro a dois/i);
  });

  it('nenhum romance nos passeios (change tempo-e-passeios)', () => {
    expect(JSON.stringify(OUTINGS)).not.toMatch(/romance|encontro a dois|namor|beij/i);
  });

  it('Tier 2: 5 comuns e o Pegasus de chefe, sem laço (fora a Mai), com falas e cena', () => {
    const t2 = TIERS[1];
    expect(t2).toMatchObject({ number: 2, name: 'Reino dos Duelistas', firstDay: 8, lastDay: 14 });
    expect(t2.duelists.filter(d => !d.isBoss).map(d => d.key)).toEqual(['weevil', 'rex', 'mako', 'keith', 'mai']);
    expect(t2.duelists.find(d => d.isBoss)?.key).toBe('pegasus');
    for (const d of t2.duelists) {
      expect(d.bond, d.key).toBe(d.key === 'mai');
      if (d.key !== 'mai') expect(d.bondGift, d.key).toBeUndefined();
      expect(d.scene.bg && d.scene.place, d.key).toBeTruthy();
      expect(DIALOGUE.duelists[d.key]?.greeting.length, d.key).toBeGreaterThan(0);
    }
    expect(DIALOGUE.duelists.pegasus.bossEntrance?.length).toBeGreaterThan(0);
    expect(DIALOGUE.duelists.pegasus.bossDefeat?.length).toBeGreaterThan(0);
  });

  it('Tier 4 (change tier4-finais): 4 comuns, Yami Marik de chefe e o Yami Yugi como o único duelo final', () => {
    const t4 = TIERS[3];
    expect(t4).toMatchObject({ number: 4, name: 'Finais', firstDay: 23, lastDay: 30 });
    expect(t4.packs).toEqual([
      { key: 'ast', offset: 0 },
      { key: 'sod', offset: 2 },
    ]);
    expect(t4.duelists.filter(d => !d.isBoss && !d.isFinal).map(d => d.key)).toEqual([
      'ishizu',
      'odion',
      'yamibakura',
      'marik',
    ]);
    expect(t4.duelists.find(d => d.isBoss)?.key).toBe('yamimarik');
    expect(DUELISTS.filter(d => d.isFinal).map(d => d.key)).toEqual(['yamiyugi']);
    const sig = Object.fromEntries(t4.duelists.map(d => [d.key, d.signatureCard.id]));
    expect(sig).toEqual({
      ishizu: 17484499,
      odion: 28649820,
      yamibakura: 31829185,
      marik: 10000000,
      yamimarik: 10000010,
      yamiyugi: 10000020,
    });
    for (const d of t4.duelists) {
      expect(d.bond, d.key).toBe(false);
      expect(d.scene.bg && d.scene.place, d.key).toBeTruthy();
    }
  });

  it('falas do Tier 4: todo momento com variações, entrada e derrota dos dois chefes e as 6 cenas de campeão', () => {
    for (const d of TIERS[3].duelists) {
      const dl = DIALOGUE.duelists[d.key];
      for (const m of ['firstGreeting', 'greeting', 'beforeDuel', 'playerWins', 'playerLoses'] as const) {
        expect(dl[m]?.length, `${d.key}.${m}`).toBeGreaterThan(0);
        expect(dl[m]!.length, `${d.key}.${m}`).toBeLessThanOrEqual(3);
      }
      expect(dl.firstWin.length, d.key).toBeGreaterThan(0);
      if (d.isBoss || d.isFinal) {
        expect(dl.bossEntrance?.length, d.key).toBeGreaterThan(0);
        expect(dl.bossDefeat?.length, d.key).toBeGreaterThan(0);
      }
    }
    expect(Object.keys(DIALOGUE.champion ?? {}).sort()).toEqual([
      'bakura',
      'generic',
      'joey',
      'tea',
      'tristan',
      'yugi',
    ]);
    for (const [k, scene] of Object.entries(DIALOGUE.champion!)) expect(scene.length, k).toBeGreaterThan(0);
  });

  it('marcação das falas: {nome} ou {masculino|feminino|neutro}, nunca outra coisa', () => {
    const bad: string[] = [];
    for (const text of JSON.stringify(DIALOGUE).match(/"text":"(?:[^"\\]|\\.)*"/g) ?? []) {
      for (const [, inner] of text.matchAll(/\{([^{}]*)\}/g))
        if (inner !== 'nome' && inner.split('|').length !== 3) bad.push(text);
    }
    expect(bad).toEqual([]);
  });

  it('só o duelo final fala do Slifer na vitória (ele o entrega na 1ª)', () => {
    const mentions = Object.entries(DIALOGUE.duelists)
      .filter(([, dl]) => /Slifer/.test(JSON.stringify([dl.playerWins, dl.firstWin, dl.bossDefeat])))
      .map(([k]) => k);
    expect(mentions).toEqual(['yamiyugi']);
  });

  it('janelas dos tiers: 1–7, 8–14, 15–22, 23–30', () => {
    expect(TIERS.map(t => [t.firstDay, t.lastDay])).toEqual([
      [1, 7],
      [8, 14],
      [15, 22],
      [23, 30],
    ]);
  });

  it('pontos do mapa suficientes para todo mundo de um período', () => {
    // 4 comuns + 2 amigos + 2 chefes.
    expect(CAMPAIGN.mapPoints.length).toBeGreaterThanOrEqual(8);
    expect(new Set(CAMPAIGN.mapPoints.map(p => `${p.x},${p.y}`)).size).toBe(CAMPAIGN.mapPoints.length);
  });

  it('o deck inicial tem 40 cartas', () => {
    expect(CAMPAIGN.starterDeck.main.reduce((s, e) => s + e.count, 0)).toBe(40);
  });

  it.skipIf(!existsSync(CARDS))('toda carta da campanha está no cards.json exportado', () => {
    const cards = JSON.parse(readFileSync(CARDS, 'utf8')) as Record<string, unknown>;
    const missing = [...campaignIds()].filter(id => !cards[String(id)]);
    expect(missing).toEqual([]);
  });

  it.skipIf(!existsSync('public/campaign'))(
    'a cena de cada duelista tem o fundo copiado (copy_tfs_backgrounds.py)',
    () => {
      const missing = DUELISTS.filter(d => !existsSync(`public/campaign/bg-${d.scene.bg}.jpg`)).map(d => d.key);
      expect(missing).toEqual([]);
    },
  );

  it('nenhuma fala fora dos eventos de laço entrega uma carta (a assinatura só chega na 5ª vitória)', () => {
    // O presente do laço é dado no 4º evento, onde a fala de entrega está certa; nos outros momentos, não.
    const gives = /\b(fica|fique|toma|tome|leva|leve|pega|pegue|aceita|aceite)\b( com)? (o|a) (meu|minha)\b/i;
    const bad: string[] = [];
    for (const [key, moments] of Object.entries(DIALOGUE.duelists)) {
      for (const [moment, scenes] of Object.entries(moments as unknown as Record<string, unknown>)) {
        if (moment === 'bondEvents') continue;
        for (const text of JSON.stringify(scenes).match(/"text":"(?:[^"\\]|\\.)*"/g) ?? []) {
          if (gives.test(text)) bad.push(`${key}.${moment}: ${text}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('a carta-assinatura de cada duelista está no deck dele', () => {
    for (const d of DUELISTS) {
      expect(
        [...d.deck.main, ...d.deck.extra].some(e => e.id === d.signatureCard.id),
        d.key,
      ).toBe(true);
    }
  });

  it.skipIf(!existsSync(CARDS))('o deck de cada duelista é válido', () => {
    const cards = JSON.parse(readFileSync(CARDS, 'utf8')) as Record<string, CardRecord>;
    for (const d of DUELISTS) {
      expect(validateDeck({ main: expand(d.deck.main), extra: expand(d.deck.extra) }, cards), d.key).toEqual([]);
    }
  });
});
