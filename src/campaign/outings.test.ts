import { describe, expect, it } from 'vitest';
import { activeRequest, markRequestSeen, needsAttention, openBondEvent, requestUnseen } from './bond';
import { OUTINGS } from './data/types';
import { greetingScene } from './encounter';
import { canGive, canGoOut, giftOptions, giveGift, goOut, notebook, openPlaces, tasteOf } from './outings';
import { newCampaign, type CampaignState, type Period } from './state';
import { openTo } from './__testing__/tiers';

/** Tier 2 aberto (dia 8): os amigos do Tier 1 ficam no mapa em todo período. */
const base = (extra: Partial<CampaignState> = {}, period: Period = 0): CampaignState => {
  const open = openTo(2);
  return { ...newCampaign(5), ...open, day: 8, period, dp: 1000, ...extra, victories: { ...open.victories, ...extra.victories } };
};

describe('passeios (change tempo-e-passeios)', () => {
  it('o palco só abre à noite; a escola e o museu, de manhã e à tarde', () => {
    const keys = (p: Period) => openPlaces(base({}, p)).map(x => x.key);
    expect(keys(1)).not.toContain('palco');
    expect(keys(2)).toContain('palco');
    expect(keys(2)).not.toContain('escola');
    expect(keys(0)).toEqual(expect.arrayContaining(['escola', 'museu']));
  });

  it('passeio adorado: +40, gasta o período, anota no caderninho e não dá DP', () => {
    const s = base({ affinity: { bakura: 110 }, bondEventsDone: { bakura: 1 }, bondPicks: { bakura: { 1: 0 } } });
    const { state, result } = goOut(s, 'bakura', 'museu');
    expect(result.taste).toBe('loves');
    expect(state.affinity.bakura).toBe(150);
    expect(state.period).toBe(1);
    expect(state.dp).toBe(s.dp);
    expect(notebook(state, 'bakura').places).toEqual([{ key: 'museu', name: 'Museu', taste: 'loves' }]);
    expect(result.scene.length).toBeGreaterThan(0);
  });

  it('lugar que não curte: −10, sem passar do piso', () => {
    const s = base({ affinity: { tristan: 105 }, bondEventsDone: { tristan: 1 }, bondPicks: { tristan: { 1: 0 } } });
    expect(goOut(s, 'tristan', 'museu').state.affinity.tristan).toBe(100);
  });

  it('respeita o teto do coração (a Téa com 190 e 1 evento, no palco que adora, fica em 200)', () => {
    const s = base({ affinity: { tea: 190 }, bondEventsDone: { tea: 1 }, bondPicks: { tea: { 1: 0 } } }, 2);
    expect(goOut(s, 'tea', 'palco').state.affinity.tea).toBe(200);
  });

  it('lugar fechado no período e duelista sem laço recusam', () => {
    expect(() => goOut(base({}, 0), 'tea', 'palco')).toThrow();
    expect(canGoOut(base(), 'weevil')).toBe(false);
  });

  it('o passeio da noite do dia 30 termina a campanha', () => {
    const s = { ...base({}, 2), day: 30 };
    expect(goOut(s, 'yugi', 'parque').state.concluded).toBe(true);
  });
});

describe('presentes (change tempo-e-passeios)', () => {
  it('desconta o DP, muda a afinidade pelo gosto e não gasta período', () => {
    const s = base({ dp: 500, affinity: { bakura: 0 } });
    const { state, result } = giveGift(s, 'bakura', 'kit-tintas');
    expect(state.dp).toBe(250);
    expect(state.totalDPEarned).toBe(s.totalDPEarned);
    expect(result.taste).toBe('loves');
    expect(state.affinity.bakura).toBe(30);
    expect(state.period).toBe(s.period);
  });

  it('DP insuficiente: tudo desabilitado com o que falta', () => {
    const opts = giftOptions(base({ dp: 80 }), 'joey');
    expect(opts.every(o => o.disabled)).toBe(true);
    expect(opts.find(o => o.gift.key === 'milkshake')?.missing).toBe(20);
  });

  it('um presente por amigo por dia', () => {
    const s = giveGift(base(), 'joey', 'milkshake').state;
    expect(canGive({ ...s, period: 1 }, 'joey')).toBe(false);
    expect(() => giveGift(s, 'joey', 'bolo')).toThrow();
    expect(canGive({ ...s, day: 9 }, 'joey')).toBe(true);
  });

  it('gostos fixos: a Téa adora a fita de música', () => {
    expect(tasteOf('tea', 'gifts', 'fita-musica')).toBe('loves');
    expect(tasteOf('tea', 'gifts', 'milkshake')).toBe('neutral');
  });
});

describe('pedidos (change tempo-e-passeios)', () => {
  const tristanAfter1 = (extra: Partial<CampaignState> = {}, period: Period = 1) =>
    base(
      {
        affinity: { tristan: 200 },
        victories: { tristan: 2 },
        bondEventsDone: { tristan: 1 },
        bondPicks: { tristan: { 1: 0 } },
        ...extra,
      },
      period,
    );

  it('o evento espera o pedido; o passeio no lugar e no período certos o cumpre', () => {
    const s = tristanAfter1();
    expect(activeRequest(s, 'tristan')?.event).toBe(2);
    expect(openBondEvent(s, 'tristan')).toBeNull();
    const { state, result } = goOut(s, 'tristan', 'escola');
    expect(result.request?.length).toBeGreaterThan(0);
    expect(result.taste).toBe('neutral');
    expect(state.requestsDone?.tristan).toEqual([2]);
    expect(activeRequest(state, 'tristan')).toBeNull();
  });

  it('no período errado, é um passeio comum e o pedido continua', () => {
    const { state, result } = goOut(tristanAfter1({}, 0), 'tristan', 'escola');
    expect(result.request).toBeNull();
    expect(activeRequest(state, 'tristan')?.event).toBe(2);
  });

  it('pedido novo: a saudação é a cena do pedido e há "!" até ver; depois some', () => {
    const s = tristanAfter1();
    expect(requestUnseen(s, 'tristan')).toBe(true);
    expect(needsAttention(s, 'tristan')).toBe(true);
    expect(greetingScene(s, 'tristan')).toBe(activeRequest(s, 'tristan')!.ask);
    const seen = markRequestSeen(s, 'tristan');
    expect(requestUnseen(seen, 'tristan')).toBe(false);
    expect(needsAttention(seen, 'tristan')).toBe(false);
  });

  it('o pedido só vale depois da resposta do evento anterior', () => {
    expect(activeRequest(tristanAfter1({ bondPicks: {} }), 'tristan')).toBeNull();
  });

  it('pedido de item: no topo do catálogo, cumpre sem gastar o presente do dia', () => {
    const s = base({
      dp: 1000,
      affinity: { tristan: 400 },
      bondEventsDone: { tristan: 3 },
      bondPicks: { tristan: { 1: 0, 2: 0, 3: 0 } },
      requestsDone: { tristan: [2] },
    });
    const opts = giftOptions(s, 'tristan');
    expect(opts[0]).toMatchObject({ gift: { key: 'kit-carburador', price: 250 }, request: true });
    const { state, result } = giveGift(s, 'tristan', 'kit-carburador');
    expect(state.dp).toBe(750);
    expect(result.request).toBe(true);
    expect(state.affinity.tristan).toBe(400);
    expect(state.requestsDone?.tristan).toEqual([2, 4]);
    expect(openBondEvent(state, 'tristan')).toBe(4);
    expect(canGive(state, 'tristan')).toBe(true);
  });

  it('todo amigo tem 2 pedidos, os rivais 1, e o Yugi destrava o 3º e o 4º', () => {
    for (const [k, f] of Object.entries(OUTINGS.friends)) expect(f.requests.length, k).toBe(['mai', 'kaiba'].includes(k) ? 1 : 2);
    expect(OUTINGS.friends.yugi.requests.map(r => r.event)).toEqual([3, 4]);
  });
});
