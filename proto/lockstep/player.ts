// Protótipo do PvP em lockstep: um lado do duelo, num processo próprio, com o seu motor. Só decide os pedidos do seu
// lugar (pela política barata, às vezes ao acaso); os do outro lado chegam pelo retransmissor. A cada passo do motor
// guarda um resumo (hash encadeado das mensagens): cada resposta viaja com o resumo de quem a mandou, e quem recebe
// confere com o seu. Se divergir, os dois motores já não estão no mesmo duelo (dessincronia).
//
// Uso: npx tsx proto/lockstep/player.ts <url> <lugar 0|1> <sala,sala,...> [--cair=sala:N] [--acaso=0.2] [--sabotar]
// Imprime uma linha JSON por sala. As salas rodam ao mesmo tempo (as esperas de rede se sobrepõem).
import { createHash } from 'node:crypto';
import { OcgMessageType, OcgProcessResult, type OcgCardData, type OcgMessage } from 'ocgcore-wasm';
import { engineData } from '../../src/engine/__testing__/duel';
import { alternatives, cpuRespond, isSelect, makeRng, newMemory, randomRespond } from '../../src/engine/cpu';
import { forkDuel, openCore, type DuelSession } from '../../src/engine/session';
import { DuelTrack } from '../../src/engine/track';
import type { Entry, Start } from './relay';

const [url, seatArg, roomsArg] = process.argv.slice(2);
const seat = Number(seatArg) as 0 | 1;
const flag = (k: string) => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1];
const drop = flag('cair')?.split(':');
const RANDOM = Number(flag('acaso') ?? 0.2);
// Teste do teste: este lado usa outra semente, e a dessincronia tem de ser acusada.
const SABOTAGE = process.argv.includes('--sabotar');

const { cards, scripts } = engineData();
const cardList = Object.values(cards).map(c => ({ ...c, race: BigInt(c.race) }) as OcgCardData);
const core = await openCore();
const assets = { cards, script: (n: string) => scripts[n] ?? null };

const json = (v: unknown) => JSON.stringify(v, (_, x) => (typeof x === 'bigint' ? `${x}n` : x));
// O resumo ignora as dicas de carta (CARD_HINT): o motor as emite numa ordem que depende dos endereços de memória das
// cartas, que mudam quando outros duelos alocam no mesmo motor. O estado do jogo não muda (`interleave.ts`).
const chain = (h: string, ms: OcgMessage[]) =>
  createHash('sha1')
    .update(h)
    .update(json(ms.filter(m => m.type !== OcgMessageType.CARD_HINT)))
    .digest('hex')
    .slice(0, 16);

/** Conexão com a sala: as mensagens viram uma fila que o laço do duelo espera. */
async function connect(room: string) {
  const ws = new WebSocket(url);
  const queue: any[] = [];
  let wake: (() => void) | null = null;
  let closed = false;
  ws.onclose = () => {
    closed = true;
    wake?.();
  };
  ws.onmessage = e => {
    queue.push(JSON.parse(String(e.data)));
    wake?.();
  };
  await new Promise<void>((ok, fail) => {
    ws.onopen = () => ok();
    ws.onerror = () => fail(new Error('sem conexão'));
  });
  ws.send(JSON.stringify({ t: 'join', room, seat }));
  const next = async (pred: (m: any) => boolean, ms = 30000): Promise<any> => {
    const deadline = Date.now() + ms;
    for (let k = queue.findIndex(pred); ; k = queue.findIndex(pred)) {
      if (k >= 0) return queue.splice(k, 1)[0];
      if (closed) throw new Error('conexão perdida com o retransmissor');
      const left = deadline - Date.now();
      if (left <= 0) throw new Error('tempo esgotado esperando o retransmissor');
      await new Promise<void>(ok => {
        const t = setTimeout(ok, left);
        wake = () => {
          clearTimeout(t);
          ok();
        };
      });
      wake = null;
    }
  };
  return { ws, next, send: (m: unknown) => ws.send(JSON.stringify(m)) };
}

async function play(room: string, dropAt: number | null): Promise<Record<string, unknown>> {
  const net = await connect(room);
  const start: Start = await net.next(m => m.t === 'start');
  const rng = makeRng(start.seed * 31 + seat);
  const mem = newMemory();
  const track = new DuelTrack();
  let h = '';
  // Pedidos de corrente sem nada a ativar: os dois lados poderiam respondê-los sem a rede (a medida do protótipo).
  let trivial = 0;
  const isTrivial = (m: OcgMessage | null | undefined) =>
    !!m && m.type === OcgMessageType.SELECT_CHAIN && !m.forced && m.selects.length === 0;
  let s: DuelSession | null = null;
  let dropped: number | null = null;
  try {
    // Volta depois de uma queda (ou entrada atrasada): o `forkDuel` reaplica o registro num motor novo, e cada passo da
    // reprodução confere o resumo que o dono da resposta viu.
    let k = 0;
    s = forkDuel(
      core,
      assets,
      start.decks,
      { seed: BigInt(start.seed + (SABOTAGE ? 1 : 0)) },
      start.log.map(e => e.r),
      ms => {
        h = chain(h, ms);
        track.feed(ms);
        if (isTrivial(ms.findLast(isSelect))) trivial++;
        if (start.log[k++].h !== h) throw new Error(`DESSINCRONIA reaplicando a resposta ${k - 1}`);
      },
    );
    const duel = s;
    const replayed = duel.log.length;
    let last: OcgMessage | null = null;
    const tried = new Set<string>();

    /** Um passo do motor: atualiza o resumo e devolve o pedido (nulo no fim). */
    const advance = (): { sel: OcgMessage | null; retry: boolean } => {
      const { status, messages } = duel.step();
      h = chain(h, messages);
      track.feed(messages);
      if (track.winner !== null || status === OcgProcessResult.END) return { sel: null, retry: false };
      const sel = messages.findLast(isSelect) ?? null;
      if (sel) {
        last = sel;
        tried.clear();
        return { sel, retry: false };
      }
      if (messages.some(m => m.type === OcgMessageType.RETRY) && last) return { sel: last, retry: true };
      throw new Error(`motor parou sem pedido: ${messages.map(m => OcgMessageType[m.type]).join(',')}`);
    };

    for (let a = advance(); a.sel; a = advance()) {
      if (duel.log.length > 6000) throw new Error('duelo longo demais');
      // Queda: sai do laço; o `finally` fecha a conexão e joga fora o motor, e o duelo volta como uma aba recarregada.
      if (dropAt !== null && duel.log.length >= dropAt) {
        dropped = duel.log.length;
        break;
      }
      const sel = a.sel;
      if (isTrivial(sel)) trivial++;
      if ((sel as { player: number }).player === seat) {
        const r =
          (a.retry
            ? alternatives(sel).find(x => !tried.has(json(x)))
            : rng() < RANDOM
              ? null
              : cpuRespond(sel, {
                  session: duel,
                  db: cards,
                  cards: cardList,
                  mem,
                  turn: track.turn,
                })) ?? randomRespond(sel, rng, { cards: cardList });
        if (!r) throw new Error(`sem resposta para ${OcgMessageType[sel.type]}`);
        tried.add(json(r));
        net.send({ t: 'resp', i: duel.log.length, r, h });
      }
      // A resposta vale quando volta do retransmissor (a ordem é dele), mesmo a deste lado.
      const i = duel.log.length;
      const m = await net.next(x => (x.t === 'resp' || x.t === 'reject') && x.i === i);
      if (m.t === 'reject') throw new Error(`retransmissor recusou: ${m.why}`);
      const e = m as Entry;
      if (e.h !== h)
        throw new Error(
          `DESSINCRONIA na resposta ${i} (vinda do lugar ${e.seat}): o outro lado viu ${e.h}, este lado ${h}`,
        );
      const owner = (sel as { player: number }).player;
      if (e.seat !== owner) throw new Error(`resposta ${i} veio do lugar ${e.seat}, mas o pedido é do lugar ${owner}`);
      duel.respond(e.r);
    }
    if (dropped === null)
      return {
        room,
        winner: track.winner ?? -1,
        h,
        turns: track.turn,
        responses: duel.log.length,
        trivial,
        replayed,
      };
  } finally {
    net.ws.close();
    s?.destroy();
  }
  return { ...(await play(room, null)), dropped };
}

const results = await Promise.all(
  roomsArg.split(',').map(room =>
    play(room, drop?.[0] === room ? Number(drop[1]) : null).catch(e => ({
      room,
      error: (e as Error).message,
    })),
  ),
);
results.forEach(r => console.log(JSON.stringify(r)));
process.exit(0);
