import { describe, expect, it } from 'vitest';
import { migrate } from '../story/progress';
import { STORY } from './data/types';
import { newCampaign, type CampaignState } from './state';
import {
  answerMessage,
  closestFriend,
  deliverMessages,
  inbox,
  markTierSceneSeen,
  messageStage,
  pendingTierScene,
  tierSceneLines,
} from './story';
import { openTo } from './__testing__/tiers';

const FRIENDS = ['tristan', 'tea', 'joey', 'bakura', 'yugi'];
const base = (tier: number, extra: Partial<CampaignState> = {}): CampaignState => {
  const open = openTo(tier);
  return {
    ...newCampaign(31),
    ...open,
    day: 9,
    met: [...FRIENDS],
    ...extra,
    victories: { ...open.victories, ...extra.victories },
  };
};

describe('cenas de grupo (change cenas-e-mensagens)', () => {
  it('a do Tier 2 fica pendente quando ele abre e toca uma vez só', () => {
    expect(pendingTierScene(newCampaign(31))).toBeNull();
    const s = base(2);
    expect(pendingTierScene(s)).toBe(2);
    const seen = markTierSceneSeen(s, 2);
    expect(pendingTierScene(seen)).toBeNull();
    expect(markTierSceneSeen(seen, 2)).toBe(seen);
  });

  it('a fala do amigo mais próximo entra na cena; sem evento vencido, não', () => {
    const s = base(3, { bondEventsDone: { tea: 4, joey: 2 }, affinity: { tea: 400, joey: 200 } });
    expect(closestFriend(s)).toBe('tea');
    const sc = STORY.tierScenes[3];
    const withTea = tierSceneLines(3, 'tea', FRIENDS);
    expect(withTea).toHaveLength(sc.lines.length + 1);
    expect(withTea[sc.insertAt]).toEqual(sc.closest.tea[0]);
    expect(tierSceneLines(3, null, FRIENDS)).toEqual(sc.lines);
    expect(closestFriend(base(3))).toBeNull();
  });

  it('a variante gravada é a do amigo mais próximo da hora', () => {
    const s = markTierSceneSeen(base(2, { bondEventsDone: { joey: 3 }, affinity: { joey: 300 } }), 2);
    expect(s.tierScenesSeen).toEqual([{ tier: 2, closest: 'joey' }]);
  });

  it('save no Tier 3 de antes da mudança: as cenas já abertas contam como vistas; a do Tier 4 toca', () => {
    const old = { ...base(3) } as CampaignState & Record<string, unknown>;
    delete old.tierScenesSeen;
    const c = migrate({ playerName: 'Ana', wins: {}, losses: {}, campaign: old })!.campaign!;
    expect(pendingTierScene(c)).toBeNull();
    expect(pendingTierScene({ ...c, ...openTo(4) })).toBe(4);
  });
});

describe('mensagens (change cenas-e-mensagens)', () => {
  it('sem ao menos 100 de afinidade com alguém, não chega mensagem', () => {
    for (let day = 2; day <= 30; day++) expect(inbox(deliverMessages(base(2, { day })))).toEqual([]);
  });

  it('no dia 1 nada; a caixa é montada uma vez por dia; no máximo uma por remetente', () => {
    const s = base(2, { affinity: { joey: 200, tea: 100 }, bondEventsDone: { joey: 1 } });
    expect(deliverMessages({ ...s, day: 1 }).inbox).toBeUndefined();
    let total = 0;
    for (let day = 2; day <= 30; day++) {
      const d = deliverMessages({ ...s, day });
      expect(deliverMessages(d)).toBe(d);
      const senders = inbox(d).map(m => m.sender);
      expect(senders.length).toBeLessThanOrEqual(2);
      expect(new Set(senders).size).toBe(senders.length);
      for (const k of senders) expect(['joey', 'tea']).toContain(k);
      total += senders.length;
    }
    expect(total).toBeGreaterThan(0);
  });

  it('resposta calorosa +10 (no teto), grava como lida e não volta', () => {
    const s = {
      ...base(2, { affinity: { joey: 150 }, bondEventsDone: { joey: 1 } }),
      inbox: { day: 9, ids: ['joey-1'] },
    };
    const r = answerMessage(s, 'joey-1', 0);
    expect(r.state.affinity.joey).toBe(160);
    expect(r.then.length).toBeGreaterThan(0);
    expect(r.state.period).toBe(s.period);
    expect(inbox(r.state)).toEqual([]);
    expect(() => answerMessage(r.state, 'joey-1', 0)).toThrow();
    const capped = answerMessage({ ...s, affinity: { joey: 195 } }, 'joey-1', 0);
    expect(capped.after).toBe(200);
  });

  it('a esquecida some no dia seguinte, sem mudar a afinidade', () => {
    const s = { ...base(2, { affinity: { tea: 100 } }), inbox: { day: 9, ids: ['tea-1'] } };
    expect(inbox(s)).toHaveLength(1);
    const next = { ...s, day: 10 };
    expect(inbox(next)).toEqual([]);
    expect(next.affinity.tea).toBe(100);
  });

  it('o estágio vira "late" na metade dos eventos', () => {
    expect(messageStage(base(2, { bondEventsDone: { joey: 2 } }), 'joey')).toBe('early');
    expect(messageStage(base(2, { bondEventsDone: { joey: 3 } }), 'joey')).toBe('late');
  });
});
