// Diagnóstico: o mesmo duelo sozinho e intercalado com outros duelos no mesmo motor (uma instância do WASM). Se os
// resumos divergirem, duelos simultâneos no mesmo motor se contaminam. Achado: só a ordem das CARD_HINT muda (com
// --sem-dicas, tudo igual); o estado do jogo não diverge.
// Uso: npx tsx proto/lockstep/interleave.ts [duelos=20] [--sem-dicas] [--detalhe]
import { createHash } from 'node:crypto';
import { OcgMessageType, OcgProcessResult, type OcgCardData, type OcgMessage, type OcgResponse } from 'ocgcore-wasm';
import { DUELISTS } from '../../src/campaign/data/types';
import { duelistDeck } from '../../src/campaign/decks';
import { engineData } from '../../src/engine/__testing__/duel';
import { DuelTrack } from '../../src/engine/track';
import { cpuRespond, isSelect, makeRng, newMemory, type PolicyMemory, randomRespond } from '../../src/engine/cpu';
import { openCore, startDuel, type DeckList, type DuelSession } from '../../src/engine/session';

const { cards, scripts } = engineData();
const cardList = Object.values(cards).map(c => ({ ...c, race: BigInt(c.race) }) as OcgCardData);
const assets = { cards, script: (n: string) => scripts[n] ?? null };
const json = (v: unknown) => JSON.stringify(v, (_, x) => (typeof x === 'bigint' ? `${x}n` : x));
const keys = DUELISTS.map(d => d.key);
const core = await openCore();

interface Run {
  s: DuelSession;
  rng: () => number;
  hashes: string[];
  h: string;
  done: boolean;
  script?: OcgResponse[];
  msgs: string[];
  track: DuelTrack;
  mem: PolicyMemory;
}
const begin = (seed: number, decks: [DeckList, DeckList], script?: OcgResponse[]): Run => ({
  s: startDuel(core, assets, decks, { seed: BigInt(seed) }),
  rng: makeRng(seed),
  hashes: [],
  h: '',
  done: false,
  script,
  msgs: [],
  track: new DuelTrack(),
  mem: newMemory(),
});
/** Um passo: avança, registra o resumo e responde (pelo roteiro, se houver; senão pela política com acaso). */
const tick = (r: Run) => {
  const { status, messages } = r.s.step();
  const seen = SKIP_HINTS ? messages.filter(m => m.type !== OcgMessageType.CARD_HINT) : messages;
  r.h = createHash('sha1').update(r.h).update(json(seen)).digest('hex').slice(0, 12);
  r.hashes.push(r.h);
  r.msgs.push(json(messages));
  r.track.feed(messages);
  const sel = messages.findLast(isSelect) as OcgMessage | undefined;
  if (status === OcgProcessResult.END || r.track.winner !== null || !sel || r.s.log.length > 3000) {
    r.done = true;
    return;
  }
  const resp = r.script
    ? r.script[r.s.log.length]
    : ((r.rng() < 0.3
        ? null
        : cpuRespond(sel, {
            session: r.s,
            db: cards,
            cards: cardList,
            mem: r.mem,
            turn: r.track.turn,
          })) ?? randomRespond(sel, r.rng, { cards: cardList }));
  if (!resp) {
    r.done = true;
    return;
  }
  r.s.respond(resp);
};

const DETAIL = process.argv.includes('--detalhe');
// Sem as dicas de carta (CARD_HINT), que o motor emite numa ordem que depende da memória.
const SKIP_HINTS = process.argv.includes('--sem-dicas');
let bad = 0;
const T = Number(process.argv[2] ?? 20);
for (let t = 0; t < T; t++) {
  const decks = (k: number) =>
    [duelistDeck(keys[k % keys.length]), duelistDeck(keys[(k * 5 + 3) % keys.length])] as [DeckList, DeckList];
  // Sozinho: grava o roteiro de respostas e os resumos.
  const solo = begin(2000 + t, decks(t));
  while (!solo.done) tick(solo);
  const script = [...solo.s.log];
  solo.s.destroy();
  // Intercalado: o mesmo roteiro, com 3 outros duelos dando passos entre os dele, numa ordem sorteada.
  const mix = makeRng(9000 + t);
  const again = begin(2000 + t, decks(t), script);
  const others = [1, 2, 3].map(j => begin(3000 + t * 10 + j, decks(t + j)));
  while (!again.done) {
    for (const o of others)
      if (!o.done && mix() < 0.7) for (let n = Math.floor(mix() * 4); n >= 0 && !o.done; n--) tick(o);
    tick(again);
  }
  others.forEach(o => o.s.destroy());
  again.s.destroy();
  const k = solo.hashes.findIndex((x, i) => x !== again.hashes[i]);
  if (k >= 0 || solo.hashes.length !== again.hashes.length) {
    bad++;
    console.log(`duelo ${t}: diverge no passo ${k} de ${solo.hashes.length}`);
    if (DETAIL && k >= 0) {
      const a = solo.msgs[k],
        b = again.msgs[k];
      let c = 0;
      while (a[c] === b[c]) c++;
      console.log('  sozinho   :', a.slice(Math.max(0, c - 200), c + 150));
      console.log('  intercalado:', b.slice(Math.max(0, c - 200), c + 150));
    }
  }
}
console.log(`${T - bad}/${T} iguais sozinho e intercalado`);
