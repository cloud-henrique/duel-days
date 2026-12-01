import { useCallback, useEffect, useState } from 'react';
import type { Friend } from '../../../server/protocol';
import type { GameData } from '../../data/cards';
import { validateDeck } from '../../game/decks';
import type { FriendsFailure, FriendsResult } from '../../story/friendsClient';
import type { Progress } from '../../story/progress';
import { friendScore, PLAYER_AVATARS, DEFAULT_AVATAR } from '../../story/profile';
import { GameIcon } from '../../ui/icons';
import { TopBar } from '../../ui/TopBar';
import { avatarFace } from '../profile/ProfileFields';
import './friends.css';

type Cards = GameData['cards'];

/** Por que a lista não veio, numa frase (a tela sempre diz "Não deu para buscar os amigos" antes). */
export const FAILURE_TEXT: Record<FriendsFailure, string> = {
  offline: 'Sem conexão com a internet.',
  expired: 'O acesso venceu: feche e abra o app para entrar de novo.',
  local: 'O servidor da nuvem não está disponível aqui.',
  error: 'O servidor não respondeu.',
  off: 'A sincronização com a nuvem está desligada.',
};

/** O avatar do amigo como a tela de título faz com o do jogador: desconhecido vira o primeiro. */
export const friendAvatar = (f: Friend) => (PLAYER_AVATARS.some((a) => a.id === f.avatar) ? f.avatar : DEFAULT_AVATAR);

/** O primeiro motivo pelo qual o deck do amigo não serve (regras do formato, sem a coleção), ou nulo. */
export const friendDeckProblem = (f: Friend, cards: Cards): string | null => validateDeck(f.deck, cards)[0] ?? null;

type State = { v: 'loading' } | FriendsResult;

/**
 * "Duelar com amigos" (change duelo-com-amigos): a lista dos amigos da nuvem, com o avatar, o nome, o nome do deck e o
 * placar do jogador contra cada um. Deck inválido fica apagado, com o primeiro motivo. Sem rede (ou sem nuvem), o aviso e
 * "Tentar de novo". A lista é buscada a cada abertura (`load`), nunca guardada.
 */
export function FriendsScreen({ progress, cards, load, onPick, onBack }: {
  progress: Progress; cards: Cards; load: () => Promise<FriendsResult>; onPick: (f: Friend) => void; onBack: () => void;
}) {
  const [state, setState] = useState<State>({ v: 'loading' });
  const fetchList = useCallback(() => {
    setState({ v: 'loading' });
    let live = true;
    load().then((r) => { if (live) setState(r); }, () => { if (live) setState({ ok: false, failure: 'error' }); });
    return () => { live = false; };
  }, [load]);
  useEffect(fetchList, [fetchList]);

  const subtitle = 'ok' in state && state.ok ? `${state.friends.length} ${state.friends.length === 1 ? 'amigo' : 'amigos'} na nuvem` : 'Contra o deck de quem joga';
  return (
    <div className="app deckb hexbg friends">
      <TopBar title="Duelar com amigos" subtitle={subtitle} onBack={onBack} />
      {!('ok' in state) && <p className="stats friends-msg" role="status">Buscando os amigos…</p>}
      {'ok' in state && !state.ok && (
        <div className="friends-msg hud" role="alert">
          <GameIcon name="syncOffline" size={40} big />
          <p><b>Não deu para buscar os amigos.</b> {FAILURE_TEXT[state.failure]}</p>
          <button className="hud-btn primary" onClick={fetchList}>Tentar de novo</button>
        </div>
      )}
      {'ok' in state && state.ok && state.friends.length === 0 && (
        <p className="stats friends-msg">Nenhum amigo tem deck na nuvem ainda. Quando alguém começar a campanha, aparece aqui.</p>
      )}
      {'ok' in state && state.ok && state.friends.length > 0 && (
        <ul className="friendlist">
          {state.friends.map((f) => {
            const problem = friendDeckProblem(f, cards);
            const score = friendScore(progress, f.id);
            return (
              <li key={f.id}>
                <button className={`friendrow hud${problem ? ' off' : ''}`} disabled={!!problem} onClick={() => onPick(f)}
                  aria-label={`Duelar com ${f.name}`}>
                  <img src={avatarFace(friendAvatar(f))} alt="" draggable={false} />
                  <span className="friendinfo">
                    <b className="friendname">{f.name}</b>
                    <small className="frienddeck"><GameIcon name="deck" size={14} /> {f.deck.name || 'Deck sem nome'}</small>
                    {problem && <small className="friendproblem"><GameIcon name="warning" size={14} /> {problem}</small>}
                  </span>
                  <span className="friendscore num" aria-label={`${score.wins} vitórias e ${score.losses} derrotas`}>
                    {score.wins} V · {score.losses} D
                  </span>
                  {!problem && <GameIcon name="chevron" size={18} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
