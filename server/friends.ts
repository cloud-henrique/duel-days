import type { JWTVerifyGetKey } from 'jose';
import { identify } from './auth';
import type { D1Like, Env } from './d1';
import {
  MAX_FRIEND_AVATAR, MAX_FRIEND_EXTRA, MAX_FRIEND_MAIN, MAX_FRIEND_NAME, type Friend, type FriendDeck, type FriendsResponse,
} from './protocol';

const HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: HEADERS });

/** Um id de 16 bytes aleatórios em base64url: não carrega nada do e-mail. */
export function newPlayerId(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const cards = (v: unknown, max: number): number[] =>
  (Array.isArray(v) ? v : []).filter((c): c is number => Number.isInteger(c) && (c as number) > 0).slice(0, max);
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/**
 * O recorte de um save: nome, avatar e o deck ativo (a regra do `activeDeckOf`: o do `activeDeck` ou o primeiro). Nulo
 * se o JSON for inválido, se não houver campanha ou deck. Nada mais do save é lido.
 */
export function cutSave(data: string): Omit<Friend, 'id'> | null {
  let p: unknown;
  try { p = JSON.parse(data); } catch { return null; }
  if (!isObj(p) || !isObj(p.campaign) || !Array.isArray(p.campaign.decks)) return null;
  const decks = p.campaign.decks.filter(isObj);
  const d = decks.find((x) => x.id === (p as { campaign: { activeDeck?: unknown } }).campaign.activeDeck) ?? decks[0];
  if (!d) return null;
  const name = text(p.playerName, MAX_FRIEND_NAME);
  if (!name) return null;
  const deck: FriendDeck = { name: text(d.name, MAX_FRIEND_NAME * 2), main: cards(d.main, MAX_FRIEND_MAIN), extra: cards(d.extra, MAX_FRIEND_EXTRA) };
  return { name, avatar: text(p.avatar, MAX_FRIEND_AVATAR), deck };
}

/** As outras contas com campanha, cada uma com o id da tabela `players` (criado na primeira vez). */
export async function listFriends(db: D1Like, email: string, now: number = Date.now()): Promise<Friend[]> {
  const sel = () => db.prepare(
    'SELECT s.email AS email, s.data AS data, p.id AS id FROM saves s LEFT JOIN players p ON p.email = s.email WHERE s.data IS NOT NULL AND s.email <> ? ORDER BY s.email',
  ).bind(email).all<{ email: string; data: string; id: string | null }>();
  let rows = (await sel()).results;
  const missing = rows.filter((r) => !r.id);
  if (missing.length) {
    // `OR IGNORE`: dois pedidos ao mesmo tempo não trocam um id já criado. Relê para ficar com o que venceu.
    await db.batch(missing.map((r) => db.prepare('INSERT OR IGNORE INTO players (email, id, created_at) VALUES (?, ?, ?)').bind(r.email, newPlayerId(), now)));
    rows = (await sel()).results;
  }
  const out: Friend[] = [];
  for (const r of rows) {
    const cut = r.id ? cutSave(r.data) : null;
    if (cut) out.push({ id: r.id as string, ...cut });
  }
  return out;
}

/** `/api/friends` (contrato em `protocol.ts`). `keys` e `now` só mudam nos testes. */
export async function handleFriends(req: Request, env: Env, opts: { keys?: JWTVerifyGetKey; now?: () => number } = {}): Promise<Response> {
  const email = await identify(req, env, opts.keys);
  if (!email) return json(401, { error: 'sem identidade' });
  if (req.method !== 'GET') return json(405, { error: 'método' });
  const body: FriendsResponse = { friends: await listFriends(env.DB, email, (opts.now ?? Date.now)()) };
  return json(200, body);
}
