// A lista fixa do `?friends=demo` (change duelo-com-amigos): conferir a tela sem o `wrangler pages dev` nem os saves
// dos amigos. Três decks válidos (os dos duelistas do Tier 1) e um com 4 cópias de uma carta.
import type { Friend } from '../../../server/protocol';
import { duelistDeck } from '../../campaign/decks';

const fromDuelist = (key: string) => duelistDeck(key);

export function demoFriends(): Friend[] {
  const bad = fromDuelist('bakura');
  const first = bad.main[0];
  const main = [first, first, first, first, ...bad.main.filter((c) => c !== first)].slice(0, bad.main.length);
  return [
    { id: 'demo-bruno', name: 'Bruno', avatar: 'npc_duelists_common__jay', deck: { name: 'Fúria do Dragão', ...fromDuelist('joey') } },
    { id: 'demo-carla', name: 'Carla', avatar: 'npc_duelists_dm__hailey', deck: { name: 'Fadas da Carla', ...fromDuelist('tea') } },
    { id: 'demo-dani', name: 'Dani', avatar: 'npc_duelists_common__meg', deck: { name: 'Máquinas', ...fromDuelist('tristan') } },
    { id: 'demo-edu', name: 'Edu', avatar: 'npc_duelists_dm__josh', deck: { name: 'Ocultismo', main, extra: bad.extra } },
  ];
}
