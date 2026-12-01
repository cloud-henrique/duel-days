/**
 * O pedido a `/api/friends` (change duelo-com-amigos; contrato em `server/protocol.ts`), com as mesmas falhas da
 * sincronização (`failureOf` do `syncClient.ts`). Com a sincronização desligada (`?sync=off`, campanha de depuração),
 * nada é pedido: falha `off`. Com `?friends=demo` (dev ou `?debug=1`), a lista fixa de `__testing__/friends.ts`.
 */
import type { Friend, FriendsResponse } from '../../server/protocol';
import { failureOf, type Failure } from './syncClient';

export type FriendsFailure = Failure | 'off';
export type FriendsResult = { ok: true; friends: Friend[] } | { ok: false; failure: FriendsFailure };

export interface FetchFriendsOptions {
  /** O `syncMode()` do `App`: só `true` pede à nuvem. */
  sync: true | 'param' | 'debug';
  /** A lista de conferência (`?friends=demo`), no lugar do pedido. */
  demo?: Friend[] | null;
  url?: string;
  fetcher?: typeof fetch;
}

const isFriend = (f: unknown): f is Friend => {
  const x = f as Friend;
  return !!x && typeof x.id === 'string' && typeof x.name === 'string' && typeof x.avatar === 'string' && !!x.deck
    && typeof x.deck.name === 'string' && Array.isArray(x.deck.main) && Array.isArray(x.deck.extra);
};

export async function fetchFriends(opts: FetchFriendsOptions): Promise<FriendsResult> {
  if (opts.demo) return { ok: true, friends: opts.demo };
  if (opts.sync !== true) return { ok: false, failure: 'off' };
  const fetcher = opts.fetcher ?? ((...a: Parameters<typeof fetch>) => fetch(...a));
  let res: Response;
  try {
    res = await fetcher(opts.url ?? `${import.meta.env.BASE_URL}api/friends`, {
      method: 'GET', credentials: 'include', redirect: 'manual', cache: 'no-store',
    });
  } catch {
    return { ok: false, failure: 'offline' };
  }
  const failure = failureOf(res);
  if (failure) return { ok: false, failure };
  try {
    if (res.ok) {
      const body = (await res.json()) as FriendsResponse;
      if (Array.isArray(body?.friends)) return { ok: true, friends: body.friends.filter(isFriend) };
    }
  } catch { /* corpo estranho: erro */ }
  return { ok: false, failure: 'error' };
}

/** `?friends=demo`, só em dev ou com `?debug=1` (como as campanhas de depuração). */
export const wantsDemoFriends = (search: string, dev: boolean = import.meta.env.DEV) => {
  const q = new URLSearchParams(search);
  return q.get('friends') === 'demo' && (dev || q.has('debug'));
};
