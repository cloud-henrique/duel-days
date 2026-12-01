import { describe, expect, it } from 'vitest';
import {
  activeRequest,
  addAffinity,
  championScene,
  epilogue,
  eventCount,
  giftEvent,
  hearts,
  openBondEvent,
} from './bond';
import { applyDuel } from './rewards';
import { newCampaign, type CampaignState } from './state';
import { openTo } from './__testing__/tiers';

/** Tier 4 aberto: a Mai e o Kaiba (chefe vencido) no mapa em todo período. */
const base = (extra: Partial<CampaignState> = {}): CampaignState => {
  const open = openTo(4);
  return { ...newCampaign(9), ...open, day: 23, ...extra, victories: { ...open.victories, ...extra.victories } };
};
const ELEGANT_EGOTIST = 90219263;

describe('laços dos rivais (change lacos-dos-rivais)', () => {
  it('3 eventos, a carta no 3º e 3 corações de teto', () => {
    expect([eventCount('mai'), giftEvent('mai'), eventCount('kaiba'), giftEvent('kaiba')]).toEqual([3, 3, 3, 3]);
    expect([eventCount('joey'), giftEvent('joey')]).toEqual([6, 4]);
    const s = base({ affinity: { mai: 300 }, bondEventsDone: { mai: 3 } });
    expect(addAffinity(s, 'mai', 30)).toEqual({ before: 300, after: 300 });
    expect(hearts(s, 'mai')).toBe(3);
    expect(openBondEvent(s, 'mai')).toBeNull();
  });

  it('o 1º evento da Mai abre com 100 e uma vitória; o 3º espera o pedido das capas', () => {
    expect(openBondEvent(base({ affinity: { mai: 100 } }), 'mai')).toBe(1);
    const after2 = base({ affinity: { mai: 300 }, bondEventsDone: { mai: 2 }, bondPicks: { mai: { 1: 0, 2: 0 } } });
    expect(activeRequest(after2, 'mai')?.event).toBe(3);
    expect(openBondEvent(after2, 'mai')).toBeNull();
    expect(openBondEvent({ ...after2, requestsDone: { mai: [3] } }, 'mai')).toBe(3);
  });

  it('vencer o 3º evento da Mai dá o Egotista Elegante', () => {
    const s = base({
      affinity: { mai: 300 },
      bondEventsDone: { mai: 2 },
      bondPicks: { mai: { 1: 0, 2: 0 } },
      requestsDone: { mai: [3] },
    });
    const r = applyDuel(s, 'mai', 'bondEvent', { result: 'win', turns: 12, lifePoints: 1000 });
    expect(r.reward.cards.find(c => c.kind === 'bondGift')?.id).toBe(ELEGANT_EGOTIST);
    expect(r.state.bondEventsDone.mai).toBe(3);
  });

  it('o pedido do Kaiba (Mokuba no Cais à noite) trava o 2º evento', () => {
    const s = base({ affinity: { kaiba: 200 }, bondEventsDone: { kaiba: 1 }, bondPicks: { kaiba: { 1: 0 } } });
    expect(activeRequest(s, 'kaiba')).toMatchObject({ event: 2, kind: 'outing', place: 'cais', periods: [2] });
    expect(openBondEvent(s, 'kaiba')).toBeNull();
  });

  it('epílogo de rival; no empate, fica com o amigo; campeão nunca é rival', () => {
    const mai = base({ bondEventsDone: { mai: 3, joey: 2 }, affinity: { mai: 300, joey: 200 } });
    expect(epilogue(mai)?.duelist.key).toBe('mai');
    expect(epilogue(mai)?.scene.length).toBeGreaterThan(0);
    expect(championScene(mai)).toBe('joey');
    const tie = base({ bondEventsDone: { kaiba: 3, yugi: 3 }, affinity: { kaiba: 300, yugi: 300 } });
    expect(epilogue(tie)?.duelist.key).toBe('yugi');
    expect(championScene(base({ bondEventsDone: { kaiba: 3 }, affinity: { kaiba: 300 } }))).toBe('generic');
  });
});
