import { describe, expect, it } from 'vitest';
import { activeRequest, championScene, openBondEvent, pendingPick, requestUnseen } from './bond';
import { debugPreset } from './debug';
import { inbox, pendingTierScene } from './story';
import { present } from './map';
import { newCampaign } from './state';
import { currentTier } from './tiers';

describe('debugPreset', () => {
  it('all-cards: 3 cópias de cada carta da base, sem mexer no resto', () => {
    const s0 = newCampaign(7);
    const s = debugPreset('all-cards', s0, [10, 20, 30])!;
    expect(s.collection['10']).toBe(3);
    expect(s.collection['30']).toBe(3);
    expect(s.day).toBe(s0.day);
    expect(s0.collection['10']).toBeUndefined();
  });

  it('tier2 e pegasus: Tier 2 aberto; no pegasus, o chefe no mapa', () => {
    const t2 = debugPreset('tier2', newCampaign(7))!;
    expect(currentTier(t2).number).toBe(2);
    const pg = debugPreset('pegasus', newCampaign(7))!;
    expect(currentTier(pg).number).toBe(2);
    expect(present(pg).some(d => d.key === 'pegasus')).toBe(true);
  });

  it('tier4, yamimarik e final (change tier4-finais): o Tier 4 aberto; o chefe; o duelo final e a cena do Joey', () => {
    const t4 = debugPreset('tier4', newCampaign(7))!;
    expect(currentTier(t4).number).toBe(4);
    expect(t4.dp).toBe(3000);
    const ym = debugPreset('yamimarik', newCampaign(7))!;
    expect(present(ym).some(d => d.key === 'yamimarik')).toBe(true);
    expect(present(ym).some(d => d.key === 'yamiyugi')).toBe(false);
    const fin = debugPreset('final', newCampaign(7))!;
    expect(currentTier(fin).number).toBe(4);
    expect(present(fin).some(d => d.key === 'yamiyugi')).toBe(true);
    expect(championScene(fin)).toBe('joey');
    expect(fin.champion).toBeUndefined();
  });

  it('bond (change lacos-so-amizade): a Tea com a resposta do 3º pendente e o Joey com o 4º aberto, sem rota', () => {
    const s = debugPreset('bond', newCampaign(7))!;
    expect(pendingPick(s, 'tea')).toBe(3);
    expect(openBondEvent(s, 'joey')).toBe(4);
    expect(s.bondRoutes).toEqual({});
  });

  it('passeio (change tempo-e-passeios): Tristan e Téa no mapa, o pedido do Tristan novo e o da Téa já visto', () => {
    const s = debugPreset('passeio', newCampaign(7))!;
    expect(present(s).map(d => d.key)).toEqual(expect.arrayContaining(['tristan', 'tea']));
    expect(requestUnseen(s, 'tristan')).toBe(true);
    expect(activeRequest(s, 'tea')?.event).toBe(4);
    expect(requestUnseen(s, 'tea')).toBe(false);
    expect(s.dp).toBe(2000);
  });

  it('rivais (change lacos-dos-rivais): a Mai com o 1º evento aberto e o pedido do Kaiba novo', () => {
    const s = debugPreset('rivais', newCampaign(7))!;
    expect(present(s).map(d => d.key)).toEqual(expect.arrayContaining(['mai', 'kaiba']));
    expect(openBondEvent(s, 'mai')).toBe(1);
    expect(requestUnseen(s, 'kaiba')).toBe(true);
  });

  it('mensagens (change cenas-e-mensagens): a cena do Tier 2 pendente e as mensagens do Joey e da Téa', () => {
    const s = debugPreset('mensagens', newCampaign(7))!;
    expect(pendingTierScene(s)).toBe(2);
    expect(inbox(s).map(m => m.sender)).toEqual(['joey', 'tea']);
  });

  it('preset desconhecido não muda nada', () => {
    expect(debugPreset('nada', newCampaign(7))).toBeNull();
  });
});
