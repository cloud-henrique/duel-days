// Valida a economia da campanha (change `campanha-dm`): pacotes de cada coleção e de personagem (tamanho, raridade do
// slot perto de 70/20/10, toda carta existe no cards.json), o deck inicial e os decks dos oponentes (válidos) e os preços
// dos presentes e dos itens de pedido (change tempo-e-passeios: cada um cabe no DP de uma vitória do Tier 1). Change
// pool-e-economia: cada coleção curada com 35 a 45 cartas e as raridades mínimas; cada deck pronto válido e sem
// assinatura, Deus Egípcio ou carta do laço.
// Uso: npx tsx proto/economy-smoke.ts
import { readFileSync } from 'node:fs';
import { OUTINGS, PACKS, DUELISTS, TIERS } from '../src/campaign/data/types';
import { baseDPFor } from '../src/campaign/rewards';
import { duelistDeck, starterCards, starterDeck } from '../src/campaign/decks';
import { draw } from '../src/campaign/packs';
import { generator } from '../src/campaign/rng';
import { maxCopiesOf, validateDeck } from '../src/game/decks';
import { STRUCTURES, expand } from '../src/campaign/structure';
import type { CardRecord } from '../src/engine/session';

const cards = JSON.parse(readFileSync('public/data/cards.json', 'utf8')) as Record<string, CardRecord>;
const N = 10000;
let fail = false;
for (const pack of PACKS) {
  const slot: Record<string, number> = { rare: 0, super: 0, ultra: 0 };
  for (let i = 0; i < N; i++) {
    const pulls = draw(pack, generator(7, i));
    if (pulls.length !== 5) throw new Error(`${pack.key}: pacote com ${pulls.length} cartas`);
    for (const p of pulls) if (!cards[p.id]) throw new Error(`${pack.key}: carta ${p.id} fora do cards.json`);
    slot[pulls[4].rarity]++;
  }
  const pct = Object.fromEntries(Object.entries(slot).map(([k, v]) => [k, +(100 * v / N).toFixed(1)]));
  console.log(pack.key.padEnd(8), pack.name.padEnd(36), pct);
  if (Math.abs(pct.rare - 70) > 2 || Math.abs(pct.super - 20) > 2 || Math.abs(pct.ultra - 10) > 2) fail = true;
}
// Coleções curadas: 35 a 45 cartas, ao menos 1 Ultra, 1 Super e 8 Raras.
for (const key of TIERS.flatMap((t) => t.packs.map((p) => p.key))) {
  const pack = PACKS.find((p) => p.key === key)!;
  const n = (r: string) => pack.cards.filter((c) => c.rarity === r).length;
  const ok = pack.cards.length >= 35 && pack.cards.length <= 45 && n('ultra') >= 1 && n('super') >= 1 && n('rare') >= 8;
  console.log('curada  ', key.padEnd(5), pack.cards.length, `U${n('ultra')} S${n('super')} R${n('rare')} C${n('common')}`, ok ? 'ok' : 'FORA DA REGRA');
  if (!ok) fail = true;
}
const check = (name: string, d: { main: number[]; extra: number[] }) => {
  const problems = validateDeck(d, cards);
  console.log(name.padEnd(10), d.main.length, '+', d.extra.length, problems.length ? problems : 'ok');
  if (problems.length) fail = true;
};
check('inicial', starterDeck());
// Speed Duel: o deck ativo inicial (30) sai da coleção inicial (as 40 do nativo).
{
  const left = [...starterCards()];
  const missing = starterDeck().main.filter((id) => { const i = left.indexOf(id); if (i < 0) return true; left.splice(i, 1); return false; });
  console.log('coleção  ', starterCards().length, missing.length ? `faltam ${missing}` : 'contém o deck inicial');
  if (missing.length || starterCards().length !== 40) fail = true;
}
for (const d of DUELISTS) check(d.key, duelistDeck(d.key));
// Decks prontos: válidos no FORMAT, 30 cartas, sem assinatura, Deus Egípcio ou carta do laço, cópias no limite.
{
  const blocked = new Set([...DUELISTS.flatMap((d) => [d.signatureCard?.id, d.bondGift?.id]), 10000000, 10000010, 10000020]);
  for (const d of STRUCTURES) {
    const list = { main: expand(d.main), extra: expand(d.extra) };
    check(`pronto ${d.tier}`, list);
    const bad = [...list.main, ...list.extra].filter((id) => blocked.has(id) || !cards[id]);
    const over = [...d.main, ...d.extra].filter((e) => e.count > maxCopiesOf(e.id));
    if (list.main.length !== 30 || bad.length || over.length) { console.log('  ', d.key, { bad, over: over.map((e) => e.name) }); fail = true; }
  }
}
// Presentes e itens de pedido: nenhum custa mais que uma vitória do Tier 1 (o presente não pode travar o laço por DP).
{
  const win = baseDPFor(1);
  const items = [...OUTINGS.gifts.map((g) => ({ ...g, who: 'presente' })),
    ...Object.entries(OUTINGS.friends).flatMap(([k, f]) => f.requests.flatMap((r) => (r.kind === 'item' ? [{ ...r.item, who: `pedido ${k}` }] : [])))];
  for (const it of items) {
    console.log(it.who.padEnd(16), it.name.padEnd(22), String(it.price).padStart(4), 'DP', `(${(it.price / win).toFixed(2)} vitória)`);
    if (it.price > win || it.price <= 0) fail = true;
  }
}
if (fail) throw new Error('economia com problemas');
