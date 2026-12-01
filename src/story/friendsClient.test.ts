import { describe, expect, it, vi } from 'vitest';
import { fetchFriends, wantsDemoFriends } from './friendsClient';
import type { Friend } from '../../server/protocol';

const bruno: Friend = { id: 'b1', name: 'Bruno', avatar: 'x', deck: { name: 'D', main: [1, 2], extra: [] } };
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('fetchFriends', () => {
  it('200: a lista, pedida sem cache e sem seguir redirecionamento', async () => {
    const fetcher = vi.fn(async () => json(200, { friends: [bruno, { id: 3 }] }));
    expect(await fetchFriends({ sync: true, fetcher, url: '/api/friends' })).toEqual({ ok: true, friends: [bruno] });
    expect(fetcher).toHaveBeenCalledWith('/api/friends', expect.objectContaining({ method: 'GET', redirect: 'manual', cache: 'no-store', credentials: 'include' }));
  });
  it('sem rede: offline', async () => {
    const fetcher = vi.fn(async () => { throw new TypeError('Failed to fetch'); });
    expect(await fetchFriends({ sync: true, fetcher })).toEqual({ ok: false, failure: 'offline' });
  });
  it('opaqueredirect (sessão do Access vencida) e 401: expired', async () => {
    const redirect = { type: 'opaqueredirect', status: 0, ok: false, headers: new Headers() } as Response;
    expect(await fetchFriends({ sync: true, fetcher: async () => redirect })).toEqual({ ok: false, failure: 'expired' });
    expect(await fetchFriends({ sync: true, fetcher: async () => json(401, {}) })).toEqual({ ok: false, failure: 'expired' });
  });
  it('página em vez de JSON (dev sem /api/): local; 500: error', async () => {
    const page = new Response('<html>', { status: 200, headers: { 'Content-Type': 'text/html' } });
    expect(await fetchFriends({ sync: true, fetcher: async () => page })).toEqual({ ok: false, failure: 'local' });
    expect(await fetchFriends({ sync: true, fetcher: async () => json(500, {}) })).toEqual({ ok: false, failure: 'error' });
  });
  it('sincronização desligada: off, sem pedir nada', async () => {
    const fetcher = vi.fn();
    for (const sync of ['param', 'debug'] as const) expect(await fetchFriends({ sync, fetcher })).toEqual({ ok: false, failure: 'off' });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('demo: a lista fixa, sem pedir', async () => {
    const fetcher = vi.fn();
    expect(await fetchFriends({ sync: 'param', demo: [bruno], fetcher })).toEqual({ ok: true, friends: [bruno] });
    expect(fetcher).not.toHaveBeenCalled();
  });
});

describe('wantsDemoFriends', () => {
  it('só em dev ou com ?debug=1', () => {
    expect(wantsDemoFriends('?friends=demo', true)).toBe(true);
    expect(wantsDemoFriends('?friends=demo', false)).toBe(false);
    expect(wantsDemoFriends('?friends=demo&debug=1', false)).toBe(true);
    expect(wantsDemoFriends('', true)).toBe(false);
  });
});
