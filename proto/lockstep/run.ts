// Protótipo do PvP em lockstep: sobe o retransmissor, abre dois processos jogadores (cada um com o seu motor, como dois
// aparelhos) e joga N duelos. Confere, em cada duelo: os dois lados chegaram ao mesmo vencedor e ao mesmo resumo final,
// ninguém acusou dessincronia, e o registro do retransmissor sozinho reproduz o duelo num terceiro motor.
//
// Uso: npx tsx proto/lockstep/run.ts [duelos=10] [--atraso=ms] [--sem-queda] [--acaso=0.2] [--sabotar]
// (--sabotar: o lugar 1 usa outra semente; todos os duelos TÊM de falhar com dessincronia)
import { spawn } from 'node:child_process';
import { OcgProcessResult } from 'ocgcore-wasm';
import { DUELISTS } from '../../src/campaign/data/types';
import { duelistDeck, starterDeck } from '../../src/campaign/decks';
import { engineData } from '../../src/engine/__testing__/duel';
import { forkDuel, openCore, type DeckList } from '../../src/engine/session';
import { DuelTrack } from '../../src/engine/track';
import { startRelay, type Room } from './relay';

const N = Number(process.argv[2] ?? 10);
const flag = (k: string) => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1];
const DELAY = Number(flag('atraso') ?? 0);
const DROPS = !process.argv.includes('--sem-queda');
const RANDOM = flag('acaso') ?? '0.2';
const PORT = 8790;

const keys = DUELISTS.map(d => d.key);
const rooms = Array.from({ length: N }, (_, k) => `d${k + 1}`);
const setup = (room: string) => {
  const k = Number(room.slice(1));
  return {
    seed: 1000 + k * 7,
    decks: [
      k % 3 === 0 ? starterDeck() : duelistDeck(keys[k % keys.length]),
      duelistDeck(keys[(k * 5 + 3) % keys.length]),
    ] as [DeckList, DeckList],
  };
};
const relay = await startRelay(PORT, {
  setup,
  delay: DELAY ? () => Math.floor(Math.random() * DELAY) : undefined,
});

// Quedas: o lugar 1 cai no 2º duelo e o lugar 0 no 3º, no meio do duelo.
const dropArg = (seat: number) => (!DROPS ? [] : seat === 1 ? ['--cair=d2:40'] : ['--cair=d3:150']);
const runSeat = (seat: number) =>
  new Promise<any[]>(ok => {
    const p = spawn(
      'npx',
      [
        'tsx',
        'proto/lockstep/player.ts',
        `ws://127.0.0.1:${PORT}`,
        String(seat),
        rooms.join(','),
        `--acaso=${RANDOM}`,
        ...dropArg(seat),
        ...(seat === 1 && process.argv.includes('--sabotar') ? ['--sabotar'] : []),
      ],
      { stdio: ['ignore', 'pipe', 'inherit'] },
    );
    let out = '';
    p.stdout.on('data', d => (out += d));
    p.on('close', () =>
      ok(
        out
          .split('\n')
          .filter(l => l.startsWith('{'))
          .map(l => JSON.parse(l)),
      ),
    );
  });
const t0 = Date.now();
// O terceiro motor carrega enquanto os jogadores duelam.
const [r0, r1, core] = await Promise.all([runSeat(0), runSeat(1), openCore()]);
const ms = Date.now() - t0;
relay.close();

// Terceiro motor: só a semente, os decks e o registro do retransmissor.
const { cards, scripts } = engineData();
const replay = ({ seed, decks, log }: Room) => {
  const track = new DuelTrack();
  const s = forkDuel(
    core,
    { cards, script: n => scripts[n] ?? null },
    decks,
    { seed: BigInt(seed) },
    log.map(e => e.r),
    m => track.feed(m),
  );
  try {
    const { status, messages } = s.step();
    track.feed(messages);
    return track.winner ?? (status === OcgProcessResult.END ? -1 : null); // nulo: o registro acabou antes do fim
  } finally {
    s.destroy();
  }
};

let fail = 0;
console.log(
  `${N} duelos, atraso até ${DELAY} ms, quedas: ${DROPS ? 'sim' : 'não'}, ${(ms / 1000).toFixed(1)} s de duelo\n`,
);
console.log('sala  vencedor  turnos  respostas  triviais  replay  resumo igual  observação');
for (const room of rooms) {
  const sides = [r0.find(x => x.room === room), r1.find(x => x.room === room)];
  const [a, b] = sides;
  const notes: string[] = [];
  sides.forEach((x, seat) => {
    if (!x) notes.push(`lugar ${seat} sem resultado`);
    else if (x.error) notes.push(`lugar ${seat}: ${x.error}`);
    if (x?.dropped != null) notes.push(`lugar ${seat} caiu na resposta ${x.dropped} e reaplicou ${x.replayed}`);
  });
  const same = !!a && !!b && !a.error && !b.error && a.winner === b.winner && a.h === b.h;
  const r = relay.rooms.get(room);
  const repOk = !!r && replay(r) === a?.winner;
  if (!same || !repOk) fail++;
  const triv = a?.responses ? `${Math.round((a.trivial / a.responses) * 100)}%` : '-';
  console.log(
    `${room.padEnd(5)} ${String(a?.winner ?? '-').padEnd(9)} ${String(a?.turns ?? '-').padEnd(7)} ${String(a?.responses ?? '-').padEnd(10)} ${triv.padEnd(9)} ${(repOk ? 'ok' : 'FALHOU').padEnd(7)} ${(same ? 'sim' : 'NÃO').padEnd(13)} ${notes.join('; ')}`,
  );
}
console.log(
  fail ? `\n${fail} duelo(s) com problema` : '\nTodos os duelos terminaram iguais nos dois lados e no replay.',
);
process.exit(fail ? 1 : 0);
