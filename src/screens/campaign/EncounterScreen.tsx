import { useEffect, useState } from 'react';
import {
  activeRequest, canTalk, eventCount, bondEvent, choosePick, conversationScene, eventTitle, hearts, markRequestSeen, pendingPick, pickOf, pickScene, playableEvent, talk, talkedToday, TOPIC_NAMES, TOPICS, type ConversationResult, type Topic,
} from '../../campaign/bond';
import type { Scene } from '../../campaign/data/types';
import { greetingScene, preDuelScene } from '../../campaign/encounter';
import { duelist as duelistData } from '../../campaign/decks';
import { canDuel } from '../../campaign/flow';
import {
  canGive, canGoOut, gaveGiftToday, giftOptions, giveGift, goOut, openPlaces, outingRequestAt, tasteOf, TASTE_NAMES,
  type GiftResult, type OutingResult,
} from '../../campaign/outings';
import { PERIOD_KEYS, type CampaignState, type DuelKind } from '../../campaign/state';
import type { Profile } from '../../story/profile';
import { Dp } from '../../ui/Dp';
import { GameIcon } from '../../ui/icons';
import { sceneBg } from './assets';
import type { CharInfo } from './chars';
import { Dialogue } from './Dialogue';
import { Hearts } from './MapScreen';

type Phase =
  | { k: 'greet' }
  | { k: 'menu' }
  | { k: 'topics' }
  | { k: 'talk'; result: ConversationResult }
  | { k: 'pre'; kind: DuelKind; scene: Scene }
  | { k: 'after'; scene: Scene }
  /** A resposta no fim do evento (change lacos-ate-o-fim); `back`: veio do menu (volta a ele) ou do duelo (sai). */
  | { k: 'pick'; scene: Scene; back: 'menu' | 'map' }
  | { k: 'pickThen'; scene: Scene; delta: number; back: 'menu' | 'map' }
  /** Passeios e presentes (change tempo-e-passeios): a lista, a cena do passeio (gasta o período) e a reação. */
  | { k: 'places' }
  | { k: 'outing'; result: OutingResult; period: CampaignState['period'] }
  | { k: 'gifts' }
  | { k: 'giftThen'; result: GiftResult };

/**
 * O encontro com um duelista na cena dele (fundo e lugar pelo tier): saudação (ou a cena de um pedido novo) → menu
 * (evento, Conversar / Sair com… / Dar presente, Duelar, Voltar) → conversa, passeio, presente, fala de antes do duelo, ou
 * a resposta pendente de um evento. Depois de um duelo, o App abre o encontro direto na fala de depois. O passeio gasta
 * o período: no fim da cena, `onSpent` (o App vai ao mapa, ou ao epílogo e ao fim, como depois de um duelo).
 */
export function EncounterScreen({ s, duelist, chars, profile, afterDuel, firstMeeting, onChange, onDuel, onLeave, onSpent }: {
  s: CampaignState; duelist: string; chars: Record<string, CharInfo>; profile: Profile;
  /** A fala de depois do duelo (o encontro abre nela). */
  afterDuel?: Scene;
  /** Primeiro encontro com o duelista (o App já o marcou como conhecido): toca a saudação de primeiro encontro. */
  firstMeeting?: boolean;
  onChange: (s: CampaignState) => void; onDuel: (kind: DuelKind) => void; onLeave: () => void; onSpent: () => void;
}) {
  const [phase, setPhase] = useState<Phase>(afterDuel ? { k: 'after', scene: afterDuel } : { k: 'greet' });
  const [greeting] = useState(() => greetingScene(s, duelist, firstMeeting));
  // A saudação é a cena de um pedido novo: o pedido fica visto (some o "!") assim que ela começa. No fim da saudação o
  // `Dialogue` mostra o menu sem chamar o `onDone`, então marcar no fim nunca acontecia.
  const [askedRequest] = useState(() => !afterDuel && greeting === activeRequest(s, duelist)?.ask);
  useEffect(() => { if (askedRequest) onChange(markRequestSeen(s, duelist)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const data = duelistData(duelist);
  const name = data.name;
  const stage = { bg: sceneBg(data.scene.bg), period: PERIOD_KEYS[s.period], duelist };
  const wins = s.victories[duelist] ?? 0;
  // Voltar pela barra só fora das falas que levam ao duelo (como o nativo, que esconde o voltar nessas etapas).
  const canLeave = ['greet', 'menu', 'topics', 'talk', 'places', 'gifts', 'giftThen'].includes(phase.k);
  const top = {
    title: data.scene.place,
    subtitle: `${name} · ${wins === 0 ? 'nenhuma vitória' : `${wins} vitória${wins > 1 ? 's' : ''}`}`,
    // Corações e conversa só para quem tem laço (os do Tier 1).
    hearts: data.bond ? hearts(s, duelist) : undefined,
    heartsCount: eventCount(duelist),
    onBack: canLeave ? onLeave : undefined,
  };

  const event = playableEvent(s, duelist);
  const picking = pendingPick(s, duelist);
  const menu = (
    <>
      {picking !== null && (
        <button className="hud-btn primary" onClick={() => setPhase({ k: 'pick', scene: pickScene(s, duelist), back: 'menu' })}>
          <GameIcon name="heart" size={20} /> {eventTitle(duelist, picking)}
        </button>
      )}
      {event !== null && (
        <button className="hud-btn primary" onClick={() => setPhase({ k: 'pre', kind: 'bondEvent', scene: preDuelScene(s, duelist, 'bondEvent') })}>
          <GameIcon name="heart" size={20} /> {eventTitle(duelist, event)}
        </button>
      )}
      {data.bond && (
        // Conversar, Sair com… e Dar presente numa fileira de três (no celular, o menu cabe sem rolar).
        <div className="menurow">
          <button className="hud-btn secondary" disabled={!canTalk(s, duelist)} onClick={() => setPhase({ k: 'topics' })}>
            <GameIcon name="talk" size={20} /> Conversar{talkedToday(s, duelist) && <small>amanhã</small>}
          </button>
          <button className="hud-btn secondary" disabled={!canGoOut(s, duelist)} onClick={() => setPhase({ k: 'places' })}>
            <GameIcon name="outing" size={20} /> Sair com…
          </button>
          <button className="hud-btn secondary" disabled={!canGive(s, duelist)} onClick={() => setPhase({ k: 'gifts' })}>
            <GameIcon name="gift" size={20} /> Dar presente{!canGive(s, duelist) && gaveGiftToday(s, duelist) && <small>amanhã</small>}
          </button>
        </div>
      )}
      <button className={`hud-btn ${event !== null || picking !== null ? 'secondary' : 'primary'}`} disabled={!canDuel(s, duelist, 'regular')}
        onClick={() => setPhase({ k: 'pre', kind: 'regular', scene: preDuelScene(s, duelist, 'regular') })}>
        <GameIcon name="duel" size={20} /> Duelar
      </button>
      <button className="hud-btn secondary" onClick={onLeave}><GameIcon name="campaign" size={20} /> Voltar ao mapa</button>
    </>
  );

  const pickTopic = (t: Topic) => {
    const r = talk(s, duelist, t);
    onChange(r.state);
    setPhase({ k: 'talk', result: r.result });
  };
  const pick = picking !== null ? pickOf(bondEvent(duelist, picking)) : undefined;
  const answer = (i: number, back: 'menu' | 'map') => {
    const r = choosePick(s, duelist, i);
    onChange(r.state);
    setPhase({ k: 'pickThen', scene: r.then, delta: r.after - r.before, back });
  };

  const outing = (place: string) => {
    const r = goOut(s, duelist, place);
    const period = s.period;
    onChange(r.state);
    setPhase({ k: 'outing', result: r.result, period });
  };
  const give = (gift: string) => {
    const r = giveGift(s, duelist, gift);
    onChange(r.state);
    setPhase({ k: 'giftThen', result: r.result });
  };
  const request = activeRequest(s, duelist);

  const common = { stage, chars, profile, top };
  switch (phase.k) {
    case 'greet':
      return <Dialogue {...common} scene={greeting} onDone={() => setPhase({ k: 'menu' })}>{menu}</Dialogue>;
    case 'places':
      return (
        <Dialogue {...common} scene={NONE} onDone={() => {}}>
          <p className="ask">Aonde vocês vão? (gasta o período)</p>
          <div className="choicelist">
            {openPlaces(s).map((p) => {
              const tried = s.outingsTried?.[duelist]?.includes(p.key);
              const taste = tasteOf(duelist, 'places', p.key);
              return (
                <button key={p.key} className="hud-btn secondary" onClick={() => outing(p.key)}>
                  <span className="cname">{p.name}</span>
                  {outingRequestAt(s, duelist, p.key) && <em className="tag request">Pedido</em>}
                  {tried && <em className={`tag taste-${taste}`}>{TASTE_NAMES[taste]}</em>}
                </button>
              );
            })}
          </div>
          {request?.kind === 'outing' && !outingRequestAt(s, duelist, request.place) && <p className="topichint">Pedido: {request.hint}</p>}
          <button className="hud-btn danger" onClick={() => setPhase({ k: 'menu' })}><GameIcon name="close" size={18} /> Deixa pra lá</button>
        </Dialogue>
      );
    case 'outing': {
      // A cena no lugar do passeio (o fundo dele, no tom do período em que saíram), depois a do pedido cumprido.
      const { result } = phase;
      return <Dialogue key="outing" {...common} stage={{ ...stage, bg: sceneBg(result.place.bg), period: PERIOD_KEYS[phase.period] }}
        top={{ ...top, title: result.place.name, onBack: undefined, heartsDelta: result.after - result.before }}
        scene={[...result.scene, ...(result.request ?? [])]} onDone={onSpent} />;
    }
    case 'gifts':
      return (
        <Dialogue {...common} scene={NONE} onDone={() => {}}>
          <p className="ask">Qual presente? (você tem <Dp value={s.dp} />)</p>
          <div className="choicelist">
            {giftOptions(s, duelist).map((o) => {
              const tried = s.giftsTried?.[duelist]?.includes(o.gift.key);
              const taste = tasteOf(duelist, 'gifts', o.gift.key);
              return (
                <button key={o.gift.key} className="hud-btn secondary" disabled={o.disabled} onClick={() => give(o.gift.key)}>
                  <span className="cname">{o.gift.name}</span>
                  {o.request && <em className="tag request">Pedido</em>}
                  {tried && <em className={`tag taste-${taste}`}>{TASTE_NAMES[taste]}</em>}
                  <span className="cprice">{o.missing > 0 ? <>faltam <Dp value={o.missing} /></> : <Dp value={o.gift.price} />}</span>
                </button>
              );
            })}
          </div>
          {gaveGiftToday(s, duelist) && <p className="topichint">O presente de hoje já foi dado. Volte amanhã.</p>}
          <button className="hud-btn danger" onClick={() => setPhase({ k: 'menu' })}><GameIcon name="close" size={18} /> Deixa pra lá</button>
        </Dialogue>
      );
    case 'giftThen': {
      const { result } = phase;
      return <Dialogue key="giftThen" {...common} top={{ ...top, heartsDelta: result.after - result.before }}
        scene={result.scene} onDone={() => setPhase({ k: 'menu' })} />;
    }
    case 'menu':
      return <Dialogue {...common} scene={NONE} onDone={() => {}}>{menu}</Dialogue>;
    case 'topics':
      return (
        <Dialogue {...common} scene={NONE} onDone={() => {}}>
          {/* Como no nativo: os 4 temas em 2 fileiras, a dica dos Boatos e "Deixa pra lá" (volta ao menu). */}
          <p className="ask">Sobre o que conversar?</p>
          <div className="topicgrid">
            {TOPICS.map((t) => <button key={t} className="hud-btn secondary" onClick={() => pickTopic(t)}>{TOPIC_NAMES[t]}</button>)}
          </div>
          <p className="topichint">Boatos nunca desagradam, mas agradam pouco.</p>
          <button className="hud-btn danger" onClick={() => setPhase({ k: 'menu' })}><GameIcon name="close" size={18} /> Deixa pra lá</button>
        </Dialogue>
      );
    case 'talk': {
      // A mudança aparece só como o "+20" animado ao lado dos corações; no fim da fala, volta ao menu (que mostra o
      // evento de laço que tiver aberto como botão principal).
      const r = phase.result;
      return <Dialogue key="talk" {...common} top={{ ...top, heartsDelta: r.after - r.before }}
        scene={conversationScene(duelist, r)} onDone={() => setPhase({ k: 'menu' })} />;
    }
    case 'pre':
      return <Dialogue key="pre" {...common} scene={phase.scene} onDone={() => onDuel(phase.kind)} />;
    case 'after':
      return <Dialogue key="after" {...common} scene={phase.scene}
        onDone={() => (pendingPick(s, duelist) !== null ? setPhase({ k: 'pick', scene: NONE, back: 'map' }) : onLeave())} />;
    case 'pick': {
      // A última fala do evento (ao voltar pelo menu) e um botão por resposta.
      const back = phase.back;
      return (
        <Dialogue key="pick" {...common} scene={phase.scene} onDone={() => {}}>
          {pick ? (
            <>
              {pick.prompt && <p className="ask">{pick.prompt}</p>}
              {pick.options.map((o, i) => <button key={i} className="hud-btn secondary" onClick={() => answer(i, back)}>{o.label}</button>)}
            </>
          ) : <button className="hud-btn secondary" onClick={onLeave}>Voltar ao mapa</button>}
        </Dialogue>
      );
    }
    case 'pickThen': {
      const back = phase.back;
      return <Dialogue key="pickThen" {...common} top={{ ...top, heartsDelta: phase.delta }} scene={phase.scene}
        onDone={() => (back === 'menu' ? setPhase({ k: 'menu' }) : onLeave())} />;
    }
  }
}

const NONE: Scene = [];
