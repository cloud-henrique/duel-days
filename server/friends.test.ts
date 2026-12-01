import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type JWTVerifyGetKey } from 'jose';
import type { Env } from './d1';
import { cutSave, handleFriends, listFriends } from './friends';
import { MAX_FRIEND_EXTRA, MAX_FRIEND_MAIN } from './protocol';
import { sqliteD1 } from './testing/sqliteD1';

const TEAM = 'equipe.cloudflareaccess.com';
const AUD = 'aud-do-duel-days';
let keys: JWTVerifyGetKey;
let sign: (email: string) => Promise<string>;

beforeAll(async () => {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), kid: 'k1', alg: 'RS256' }] });
  sign = (email) => new SignJWT({ email }).setProtectedHeader({ alg: 'RS256', kid: 'k1' }).setIssuer(`https://${TEAM}`)
    .setAudience(AUD).setIssuedAt().setExpirationTime('1h').sign(privateKey);
});

let db: ReturnType<typeof sqliteD1>;
let env: Env;
beforeEach(() => { db = sqliteD1(); env = { DB: db, ACCESS_AUD: AUD, ACCESS_TEAM: TEAM }; });

const deck = (id: string, name: string, main: number[] = [1, 2, 3]) => ({ id, name, main, extra: [] as number[] });
const progress = (name: string, over: Record<string, unknown> = {}) => ({
  playerName: name, avatar: 'chara-a', wins: { joey: 3 }, losses: {}, settings: { sound: false }, friendRecord: { x: { wins: 1, losses: 0 } },
  campaign: { version: 2, day: 5, dp: 900, collection: { 1: 3 }, decks: [deck('d1', 'Primeiro'), deck('d2', 'Dragões', [7, 8, 9])], activeDeck: 'd2', bonds: { joey: 50 } },
  ...over,
});
const put = (email: string, data: unknown) =>
  db.raw.prepare('INSERT OR REPLACE INTO saves (email, rev, version, data, device, updated_at) VALUES (?, 1, 2, ?, ?, 1)')
    .run(email, data === null ? null : typeof data === 'string' ? data : JSON.stringify(data), 'iPhone');

const call = async (email?: string, method = 'GET') => {
  const headers: Record<string, string> = {};
  if (email) headers['Cf-Access-Jwt-Assertion'] = await sign(email);
  const res = await handleFriends(new Request('https://dueldays.pages.dev/api/friends', { method, headers }), env, { keys, now: () => 5 });
  return { status: res.status, body: await res.json(), cache: res.headers.get('Cache-Control') };
};

/** Todos os textos de um valor JSON, em profundidade. */
const strings = (v: unknown): string[] =>
  typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];

describe('/api/friends', () => {
  it('Três amigos com campanha: a conta que pede fica de fora', async () => {
    for (const [e, n] of [['ana@x.com', 'Ana'], ['bruno@x.com', 'Bruno'], ['carla@x.com', 'Carla'], ['dani@x.com', 'Dani']]) put(e, progress(n));
    const r = await call('ana@x.com');
    expect(r.status).toBe(200);
    expect(r.cache).toBe('no-store');
    expect(r.body.friends.map((f: { name: string }) => f.name)).toEqual(['Bruno', 'Carla', 'Dani']);
    for (const f of r.body.friends) {
      expect(Object.keys(f).sort()).toEqual(['avatar', 'deck', 'id', 'name']);
      expect(f.deck).toEqual({ name: 'Dragões', main: [7, 8, 9], extra: [] });
      expect(f.avatar).toBe('chara-a');
      expect(f.id).toMatch(/^[A-Za-z0-9_-]{22}$/);
    }
  });

  it('Amigo sem campanha ou com o progresso apagado não aparece', async () => {
    put('bruno@x.com', progress('Bruno', { campaign: null }));
    put('carla@x.com', null); // lápide
    put('dani@x.com', progress('Dani'));
    expect((await call('ana@x.com')).body.friends.map((f: { name: string }) => f.name)).toEqual(['Dani']);
  });

  it('Pedido sem identidade: 401 e nada mais', async () => {
    put('bruno@x.com', progress('Bruno'));
    const r = await call();
    expect(r.status).toBe(401);
    expect(r.body).toEqual({ error: 'sem identidade' });
  });

  it('405 fora do GET', async () => {
    expect((await call('ana@x.com', 'POST')).status).toBe(405);
    expect((await call('ana@x.com', 'PUT')).status).toBe(405);
  });

  it('Resposta sem e-mail e sem o resto do save', async () => {
    put('bruno@x.com', progress('Bruno'));
    put('carla@x.com', progress('Carla'));
    const r = await call('ana@x.com');
    expect(strings(r.body).some((s) => s.includes('@'))).toBe(false);
    const text = JSON.stringify(r.body);
    for (const k of ['wins', 'losses', 'settings', 'collection', 'dp', 'bonds', 'friendRecord', 'Primeiro', 'campaign']) expect(text).not.toContain(k);
  });

  it('o id é fixo entre pedidos e não muda ao trocar o nome', async () => {
    put('bruno@x.com', progress('Ana'));
    const a = (await call('carla@x.com')).body.friends[0];
    expect((await call('dani@x.com')).body.friends[0].id).toBe(a.id);
    put('bruno@x.com', progress('Aninha', { avatar: 'chara-b' }));
    const b = (await call('carla@x.com')).body.friends[0];
    expect(b).toMatchObject({ id: a.id, name: 'Aninha', avatar: 'chara-b' });
    // Contas diferentes, ids diferentes.
    put('eva@x.com', progress('Eva'));
    const all = (await call('carla@x.com')).body.friends;
    expect(new Set(all.map((f: { id: string }) => f.id)).size).toBe(2);
  });

  it('a linha de players sobrevive à lápide: o id volta igual', async () => {
    put('bruno@x.com', progress('Bruno'));
    const id = (await call('ana@x.com')).body.friends[0].id;
    put('bruno@x.com', null);
    expect((await call('ana@x.com')).body.friends).toEqual([]);
    put('bruno@x.com', progress('Bruno'));
    expect((await call('ana@x.com')).body.friends[0].id).toBe(id);
  });

  it('JSON inválido é ignorado', async () => {
    put('bruno@x.com', '{quebrado');
    put('carla@x.com', progress('Carla'));
    expect((await call('ana@x.com')).body.friends.map((f: { name: string }) => f.name)).toEqual(['Carla']);
  });

  it('cria o id uma vez só, mesmo com dois pedidos ao mesmo tempo', async () => {
    put('bruno@x.com', progress('Bruno'));
    const [a, b] = await Promise.all([listFriends(db, 'ana@x.com'), listFriends(db, 'carla@x.com')]);
    expect(a[0].id).toBe(b[0].id);
  });
});

describe('cutSave', () => {
  it('corta as listas de cartas, descarta o que não é carta e corta o nome', () => {
    const main = [...Array.from({ length: 80 }, (_, i) => i + 1), -1, 0, 1.5, '9'];
    const extra = Array.from({ length: 30 }, (_, i) => i + 100);
    const c = cutSave(JSON.stringify(progress('Um nome comprido demais para caber', {
      avatar: 42,
      campaign: { decks: [{ id: 'a', name: 'X', main, extra }], activeDeck: 'sumiu' },
    })));
    expect(c?.deck.main).toHaveLength(MAX_FRIEND_MAIN);
    expect(c?.deck.main.every((n) => Number.isInteger(n) && n > 0)).toBe(true);
    expect(c?.deck.extra).toHaveLength(MAX_FRIEND_EXTRA);
    expect(c?.name).toHaveLength(20);
    expect(c?.avatar).toBe('');
    expect(c?.deck.name).toBe('X'); // activeDeck inexistente: o primeiro
  });
  it('sem deck, sem nome ou sem campanha: nulo', () => {
    expect(cutSave(JSON.stringify(progress('A', { campaign: { decks: [] } })))).toBeNull();
    expect(cutSave(JSON.stringify(progress('', {})))).toBeNull();
    expect(cutSave(JSON.stringify([1]))).toBeNull();
  });
});
