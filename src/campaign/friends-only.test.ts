import { describe, expect, it } from 'vitest';
import { migrate } from '../story/progress';
import { epilogue, eventReview, needsAttention, openBondEvent, pendingPick } from './bond';
import { DIALOGUE } from './data/types';
import { greetingBand } from './encounter';
import { newCampaign, type CampaignState } from './state';

/** Uma campanha como era gravada antes da change lacos-so-amizade: com a rota e sem a marca `bondVersion`. */
const oldSave = (extra: Partial<CampaignState>): CampaignState => {
  const c = { ...newCampaign(21), ...extra } as CampaignState & Record<string, unknown>;
  delete c.bondVersion;
  return c;
};
const load = (c: CampaignState) => migrate({ playerName: 'Ana', wins: {}, losses: {}, campaign: c })!.campaign!;

describe('laços só de amizade (change lacos-so-amizade)', () => {
  it('save com romance e 4 eventos: nada pendente, saudação de amigo, epílogo e rever sem a resposta do 3º', () => {
    const c = load(
      oldSave({
        victories: { tea: 5 },
        affinity: { tea: 400 },
        bondEventsDone: { tea: 4 },
        bondRoutes: { tea: 'romance' },
        bondPicks: { tea: { 1: 0, 2: 0, 4: 0 } },
        bondPicksFrom: { tea: 0 },
      }),
    );
    expect(c.bondVersion).toBe(2);
    expect(c.bondPicks!.tea[3]).toBe(-1);
    expect(pendingPick(c, 'tea')).toBeNull();
    expect(greetingBand(c, 'tea')).toBe('friendship');
    const ev3 = DIALOGUE.duelists.tea.bondEvents![2];
    expect(eventReview(c, 'tea', 3)).toEqual([...ev3.before, ...ev3.after]);
    const ep = epilogue({ ...c, bondEventsDone: { tea: 6 } })!;
    const remembers = ev3.pick.options.flatMap(o => o.remember ?? []);
    for (const line of remembers) expect(ep.scene).not.toContain(line);
  });

  it('save parado na escolha de rota (3 eventos, sem rota): nada pendente e o 4º abre com 400 e o pedido cumprido', () => {
    const c = load(
      oldSave({
        victories: { joey: 4 },
        affinity: { joey: 400 },
        bondEventsDone: { joey: 3 },
        bondPicks: { joey: { 1: 0, 2: 0 } },
        bondPicksFrom: { joey: 0 },
      }),
    );
    expect(pendingPick(c, 'joey')).toBeNull();
    // O 4º do Joey tem pedido (change tempo-e-passeios): o "!" é o pedido novo; cumprido, o evento abre.
    expect(openBondEvent(c, 'joey')).toBeNull();
    expect(needsAttention(c, 'joey')).toBe(true);
    expect(openBondEvent({ ...c, requestsDone: { joey: [4] } }, 'joey')).toBe(4);
  });

  it('save já migrado com o 3º vencido e a resposta pendente continua pedindo a resposta', () => {
    const c = load({
      ...newCampaign(21),
      victories: { bakura: 4 },
      affinity: { bakura: 300 },
      bondEventsDone: { bakura: 3 },
      bondPicks: { bakura: { 1: 0, 2: 0 } },
    });
    expect(c.bondPicks!.bakura[3]).toBeUndefined();
    expect(pendingPick(c, 'bakura')).toBe(3);
  });

  it('a rota antiga continua gravada (o app antigo lê o campo), sem efeito', () => {
    const c = load(oldSave({ bondEventsDone: { yugi: 2 }, bondRoutes: { yugi: 'friendship' } }));
    expect(c.bondRoutes).toEqual({ yugi: 'friendship' });
    expect(newCampaign(1).bondRoutes).toEqual({});
  });
});
