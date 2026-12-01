// @vitest-environment happy-dom
// Cenários do spec `duelo-com-amigos` na tela da lista: placar, sem rede, lista vazia e decks inválidos.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { CardRecord } from '../../engine/session';
import type { Friend } from '../../../server/protocol';
import { DUELISTS } from '../../campaign/data/types';
import { demoFriends } from '../../story/__testing__/friends';
import type { FriendsResult } from '../../story/friendsClient';
import type { Progress } from '../../story/progress';
import { FriendsScreen } from './FriendsScreen';

afterEach(cleanup);

const cards: Record<string, CardRecord> = {};
// As do Extra como Fusão (0x40), para o `validateDeck` aceitar no Extra Deck.
for (const d of DUELISTS) for (const [e, type] of [...d.deck.main.map((x) => [x, 0x11] as const), ...d.deck.extra.map((x) => [x, 0x41] as const)]) {
  cards[e.id] = { code: e.id, alias: 0, setcodes: [], type, level: 4, attribute: 1, race: '1', attack: 1000, defense: 1000,
    lscale: 0, rscale: 0, link_marker: 0, name: `Carta ${e.id}`, desc: '' } as unknown as CardRecord;
}
const progress: Progress = { playerName: 'Ana', wins: {}, losses: {}, campaign: null, friendRecord: { 'demo-bruno': { wins: 2, losses: 1 } } };
const [bruno, carla, , edu] = demoFriends();

const show = (r: FriendsResult | (() => Promise<FriendsResult>), onPick = vi.fn()) => {
  const load = typeof r === 'function' ? r : async () => r;
  render(<FriendsScreen progress={progress} cards={cards} load={load} onPick={onPick} onBack={vi.fn()} />);
  return onPick;
};

describe('FriendsScreen', () => {
  it('Lista com placar: avatar, nome, nome do deck e "2 V · 1 D"; tocar escolhe o amigo', async () => {
    const onPick = show({ ok: true, friends: [bruno, carla] });
    const row = await screen.findByRole('button', { name: 'Duelar com Bruno' });
    expect(row.textContent).toContain('Bruno');
    expect(row.textContent).toContain(bruno.deck.name);
    expect(row.textContent).toContain('2 V · 1 D');
    expect(row.querySelector('img')?.getAttribute('src')).toContain(bruno.avatar);
    expect(screen.getByRole('button', { name: 'Duelar com Carla' }).textContent).toContain('0 V · 0 D');
    fireEvent.click(row);
    expect(onPick).toHaveBeenCalledWith(bruno);
  });

  it('Sem rede: o aviso e "Tentar de novo", sem duelo; tentar de novo busca outra vez', async () => {
    const load = vi.fn<() => Promise<FriendsResult>>()
      .mockResolvedValueOnce({ ok: false, failure: 'offline' })
      .mockResolvedValueOnce({ ok: true, friends: [bruno] });
    show(load);
    expect((await screen.findByRole('alert')).textContent).toMatch(/Não deu para buscar os amigos.*Sem conexão/);
    expect(screen.queryByRole('button', { name: /Duelar com/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('button', { name: 'Duelar com Bruno' })).toBeTruthy();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('Nenhum amigo: diz que ninguém tem deck na nuvem ainda', async () => {
    show({ ok: true, friends: [] });
    expect(await screen.findByText(/Nenhum amigo tem deck na nuvem ainda/)).toBeTruthy();
  });

  it('Deck com carta desconhecida: apagado, com o motivo, e não começa duelo', async () => {
    const odd: Friend = { ...carla, id: 'x', name: 'Xis', deck: { ...carla.deck, main: [...carla.deck.main.slice(1), 99999999] } };
    const onPick = show({ ok: true, friends: [odd] });
    const row = (await screen.findByRole('button', { name: 'Duelar com Xis' })) as HTMLButtonElement;
    expect(row.disabled).toBe(true);
    expect(row.textContent).toContain('Carta desconhecida: 99999999.');
    fireEvent.click(row);
    expect(onPick).not.toHaveBeenCalled();
  });

  it('Deck com 4 cópias: apagado com o motivo das cópias (a lista de demonstração)', async () => {
    show({ ok: true, friends: demoFriends() });
    const row = (await screen.findByRole('button', { name: `Duelar com ${edu.name}` })) as HTMLButtonElement;
    expect(row.disabled).toBe(true);
    expect(row.textContent).toMatch(/4 cópias \(máximo 3\)/);
    // Os outros três da demonstração são válidos.
    for (const f of demoFriends().slice(0, 3)) expect((screen.getByRole('button', { name: `Duelar com ${f.name}` }) as HTMLButtonElement).disabled).toBe(false);
  });
});
