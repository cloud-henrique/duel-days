// Cenários do spec `duelo-com-amigos` (DP do duelo com amigo e "O duelo com amigo não mexe na campanha").
import { describe, expect, it } from 'vitest';
import { applyFriendDuel } from './friends';
import { BALANCE } from './balance';
import { duelDP } from './rewards';
import { newCampaign, type CampaignState } from './state';
import { openTo } from './__testing__/tiers';

const at = (extra: Partial<CampaignState> = {}): CampaignState => ({ ...newCampaign(7), day: 5, period: 0, ...extra });
const consolation = Math.floor((BALANCE.baseDPByTier[1] * BALANCE.consolationRate) / 100);

describe('DP do duelo com amigo', () => {
  it('Vitória no Tier 2: base do Tier 2 e os três bônus, com o teto', () => {
    const s = at(openTo(2));
    const { state, dp } = applyFriendDuel(s, { result: 'win', turns: 8, lifePoints: 4000, startingLifePoints: 4000 });
    expect(dp.base).toBe(BALANCE.baseDPByTier[2]);
    expect(dp.bonuses.map((b) => b.kind)).toEqual(duelDP({ result: 'win', turns: 8, lifePoints: 4000, startingLifePoints: 4000 }, 2).bonuses.map((b) => b.kind));
    expect(dp.bonuses.length).toBeGreaterThan(0);
    expect(dp.bonuses.reduce((n, b) => n + b.dp, 0)).toBeLessThanOrEqual(Math.floor((dp.base * BALANCE.maxBonus) / 100));
    expect(state.dp).toBe(s.dp + dp.total);
    expect(state.totalDPEarned).toBe(s.totalDPEarned + dp.total);
  });

  it('Vitórias repetidas no mesmo dia: as duas rendem, e a campanha fica na manhã do dia 5', () => {
    const s = at();
    const win = { result: 'win' as const, turns: 12, lifePoints: 1000 };
    const a = applyFriendDuel(s, win);
    const b = applyFriendDuel(a.state, win);
    expect(b.state.dp).toBe(s.dp + a.dp.total + b.dp.total);
    expect(a.dp.total).toBeGreaterThan(0);
    expect(b.dp.total).toBe(a.dp.total);
    expect([b.state.day, b.state.period]).toEqual([5, 0]);
  });

  it('Derrota e empate: a consolação', () => {
    for (const result of ['lose', 'draw'] as const) {
      const { dp } = applyFriendDuel(at(openTo(3)), { result, turns: 10, lifePoints: 0 });
      expect(dp).toEqual({ base: consolation, bonuses: [], total: consolation });
    }
  });

  it('Desistência: sem DP', () => {
    const s = at();
    const { state, dp } = applyFriendDuel(s, { result: 'forfeit', turns: 3, lifePoints: 4000 });
    expect(dp.total).toBe(0);
    expect(state.dp).toBe(s.dp);
  });

  it('Período intacto: dia, período, coleção, laços e vitórias iguais', () => {
    const s = at({ affinity: { joey: 40 }, victories: { joey: 2 } });
    const { state } = applyFriendDuel(s, { result: 'win', turns: 9, lifePoints: 4000 });
    const { dp: _a, totalDPEarned: _b, ...rest } = state;
    const { dp: _c, totalDPEarned: _d, ...before } = s;
    expect(rest).toEqual(before);
    expect(s.dp).toBe(at().dp); // não muda o estado recebido
  });
});
