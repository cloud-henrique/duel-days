// @vitest-environment happy-dom
// Fluxo do App no duelo com amigo (change duelo-com-amigos, task 4.3): título → lista (`?friends=demo`) → duelo contra o
// deck do Bruno no perfil comum → encerramento com o DP → volta à lista com o placar, sem gastar período. O duelo é
// trocado por um botão que encerra pelo mesmo `rewardFor`/`onEnd` do duelo real; dados, save, nuvem e áudio também.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { CardRecord } from './engine/session';
import type { Progress } from './story/progress';
import { newCampaign } from './campaign/state';
import { demoFriends } from './story/__testing__/friends';

const WIN = { result: 'win' as const, turns: 8, lifePoints: 4000 };
let saved: Progress;
const duels: Record<string, unknown>[] = [];

vi.mock('./screens/duel/DuelScreen', async () => {
  const { createElement } = await import('react');
  return {
    DuelScreen: (p: Record<string, unknown> & { opponent: { name: string }; rewardFor?: (s: typeof WIN) => unknown; onEnd: (s: typeof WIN) => void }) => {
      duels.push(p);
      return createElement('button', { onClick: () => { p.rewardFor?.(WIN); p.onEnd(WIN); } }, `Vencer ${p.opponent.name}`);
    },
  };
});
vi.mock('./audio/music', () => ({ music: { setTrack: () => {}, setSettings: () => {} } }));
vi.mock('./audio/sfx', () => ({ sfx: { enabled: true, play: () => {} } }));
vi.mock('./data/cards', async (orig) => {
  const real = await orig<typeof import('./data/cards')>();
  const { CAMPAIGN: C, DUELISTS: D } = await import('./campaign/data/types');
  const cards: Record<string, CardRecord> = {};
  const add = (id: number, type: number) => {
    cards[id] = { code: id, alias: 0, setcodes: [], type, level: 4, attribute: 1, race: '1', attack: 1000, defense: 1000,
      lscale: 0, rscale: 0, link_marker: 0, name: `Carta ${id}`, desc: '' } as unknown as CardRecord;
  };
  C.starterDeck.main.forEach((e) => add(e.id, 0x11));
  D.forEach((d) => { d.deck.main.forEach((e) => add(e.id, 0x11)); d.deck.extra.forEach((e) => add(e.id, 0x41)); });
  return { ...real, loadData: async () => ({ cards, tiers: {}, poolIds: Object.keys(cards).map(Number) }) };
});
vi.mock('./story/progress', async (orig) => {
  const real = await orig<typeof import('./story/progress')>();
  return {
    ...real,
    loadProgress: async () => saved,
    loadLocal: async () => ({ progress: saved, baseRev: 0, dirty: false, seq: 0, updatedAt: 0, debug: true }),
    writeProgress: async (p: Progress) => { saved = p; },
    writeDebugProgress: async (p: Progress) => { saved = p; },
    markSynced: async () => {},
    replaceLocal: async () => {},
  };
});

const { App } = await import('./App');

beforeEach(() => {
  duels.length = 0;
  saved = { playerName: 'Ana', avatar: 'npc_duelists_common__ashley', wins: { joey: 1 }, losses: {}, campaign: { ...newCampaign(5), day: 5, period: 0 } } as Progress;
  window.history.replaceState(null, '', '/?sync=off&friends=demo');
  vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => ({ characters: [] }) })));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('App: duelar com amigos', () => {
  it('Começar o duelo: o deck do Bruno no perfil comum, e a volta à lista com o placar e o DP, sem gastar período', async () => {
    const bruno = demoFriends()[0];
    const before = saved;
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /Duelar com amigos/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Duelar com Bruno' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Vencer Bruno' }));
    expect(duels[0]).toMatchObject({
      foe: { main: bruno.deck.main, extra: bruno.deck.extra }, opponent: { id: bruno.avatar, name: 'Bruno' }, cpu: 'comum',
    });
    const row = await screen.findByRole('button', { name: 'Duelar com Bruno' });
    expect(row.textContent).toContain('1 V · 0 D');
    expect(saved.friendRecord).toEqual({ [bruno.id]: { wins: 1, losses: 0 } });
    expect(saved.campaign!.dp).toBeGreaterThan(before.campaign!.dp);
    expect([saved.campaign!.day, saved.campaign!.period]).toEqual([5, 0]);
    expect(saved.campaign!.collection).toEqual(before.campaign!.collection);
    expect([saved.wins, saved.losses]).toEqual([before.wins, before.losses]);
    // Outro duelo com o mesmo amigo é um duelo novo.
    fireEvent.click(row);
    fireEvent.click(await screen.findByRole('button', { name: 'Vencer Bruno' }));
    expect((await screen.findByRole('button', { name: 'Duelar com Bruno' })).textContent).toContain('2 V · 0 D');
  });

  it('Sem campanha: a tela "sem deck", como no "Meu deck"', async () => {
    saved = { ...saved, campaign: null };
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /Duelar com amigos/ }));
    expect(await screen.findByRole('button', { name: /Começar a campanha/ })).toBeTruthy();
  });

  it('deck do jogador inválido: o editor, em vez do duelo', async () => {
    const c = saved.campaign!;
    saved = { ...saved, campaign: { ...c, decks: c.decks.map((d) => ({ ...d, main: d.main.slice(0, 5) })) } };
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /Duelar com amigos/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Duelar com Bruno' }));
    expect(duels).toHaveLength(0);
    await screen.findByRole('heading', { name: 'Meu deck' });
    expect(document.querySelector('.deckeditor')).toBeTruthy();
    // O voltar do editor leva de volta à lista.
    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(await screen.findByRole('button', { name: 'Duelar com Bruno' })).toBeTruthy();
  });
});
