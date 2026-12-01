// Protótipo do PvP em lockstep: o retransmissor. Não conhece as regras nem roda o motor: guarda, por sala, a semente,
// os decks e o registro das respostas, e repassa cada resposta aos dois lados na ordem em que aceitou. É o papel que um
// Durable Object faria na Cloudflare. O `ws` vem como dependência indireta (do happy-dom): só serve ao protótipo.
//
// Protocolo (JSON):
//   cliente → { t: 'join', room, seat }   entra (ou volta) na sala no lugar 0 ou 1
//   cliente → { t: 'resp', i, r, h }      a resposta i do registro (r) e o resumo do duelo antes dela (h)
//   relay   → Start                       quando os dois estão na sala, ou a quem volta (com o registro até ali)
//   relay   → { t: 'resp', i, ...Entry }  uma resposta aceita, para os dois (quem mandou também recebe)
//   relay   → { t: 'reject', i, why }     resposta fora de ordem
import type { OcgResponse } from 'ocgcore-wasm';
import { WebSocketServer, type WebSocket } from 'ws';
import type { DeckList } from '../../src/engine/session';

export interface Entry {
  seat: 0 | 1;
  r: OcgResponse;
  h: string;
}
export interface Start {
  t: 'start';
  seed: number;
  decks: [DeckList, DeckList];
  log: Entry[];
}
export interface Room {
  seed: number;
  decks: [DeckList, DeckList];
  log: Entry[];
  socks: [WebSocket | null, WebSocket | null];
  started: boolean;
}

export interface RelayOptions {
  /** A semente e os decks de cada sala (o servidor sorteia; o cliente nunca escolhe). */
  setup: (room: string) => { seed: number; decks: [DeckList, DeckList] };
  /** Atraso artificial de cada repasse, em ms (simula a internet). */
  delay?: () => number;
}

export function startRelay(port: number, opts: RelayOptions): Promise<{ close(): void; rooms: Map<string, Room> }> {
  const rooms = new Map<string, Room>();
  // Só na própria máquina: a sala não tem autenticação.
  const wss = new WebSocketServer({ port, host: '127.0.0.1' });
  const send = (ws: WebSocket | null, text: string) => {
    if (!ws || ws.readyState !== ws.OPEN) return;
    const d = opts.delay?.() ?? 0;
    // Sem atraso, o envio é imediato: mantém a ordem exata.
    if (d > 0) setTimeout(() => ws.readyState === ws.OPEN && ws.send(text), d);
    else ws.send(text);
  };
  wss.on('connection', ws => {
    let mine: { room: Room; seat: 0 | 1 } | null = null;
    ws.on('message', data => {
      let m: any;
      try {
        m = JSON.parse(String(data));
      } catch {
        return; // mensagem malformada: ignorada
      }
      if (m.t === 'join') {
        if (m.seat !== 0 && m.seat !== 1) return;
        let room = rooms.get(m.room);
        if (!room) {
          room = {
            ...opts.setup(m.room),
            log: [],
            socks: [null, null],
            started: false,
          };
          rooms.set(m.room, room);
        }
        const seat = m.seat as 0 | 1;
        room.socks[seat] = ws;
        mine = { room, seat };
        const start = JSON.stringify({
          t: 'start',
          seed: room.seed,
          decks: room.decks,
          log: room.log,
        } satisfies Start);
        if (room.started)
          send(ws, start); // volta: recebe o registro inteiro e reaplica
        else if (room.socks[0] && room.socks[1]) {
          room.started = true;
          room.socks.forEach(s => send(s, start));
        }
      } else if (m.t === 'resp' && mine?.room.started) {
        const { room, seat } = mine;
        // A ordem é do retransmissor: só aceita a próxima posição do registro.
        if (m.i !== room.log.length) {
          send(
            ws,
            JSON.stringify({
              t: 'reject',
              i: m.i,
              why: `esperava ${room.log.length}`,
            }),
          );
          return;
        }
        const e: Entry = { seat, r: m.r, h: m.h };
        room.log.push(e);
        const text = JSON.stringify({ t: 'resp', i: m.i, ...e });
        room.socks.forEach(s => send(s, text));
      }
    });
    ws.on('close', () => {
      if (mine && mine.room.socks[mine.seat] === ws) mine.room.socks[mine.seat] = null;
    });
  });
  return new Promise((ok, fail) => {
    wss.on('listening', () => ok({ close: () => wss.close(), rooms }));
    wss.on('error', fail); // ex.: porta em uso
  });
}
