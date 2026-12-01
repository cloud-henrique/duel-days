import { useEffect, useRef, useState, useSyncExternalStore, type ReactElement } from 'react';
import { DeckEditor } from './screens/deck/DeckEditor';
import { CollectionScreen } from './screens/campaign/CollectionScreen';
import { DuelScreen, type DuelSummary } from './screens/duel/DuelScreen';
import type { OutroReward } from './screens/duel/anim/Outro';
import { ShopScreen } from './screens/shop/ShopScreen';
import { PackDetail } from './screens/shop/PackDetail';
import { StructureDetail } from './screens/shop/StructureDetail';
import { loadData, type GameData } from './data/cards';
import { validateDeck } from './game/decks';
import {
  clearProgress, loadLocal, loadProgress, markSynced, newProgress, replaceLocal, withDefaults, writeDebugProgress, writeProgress,
  type Progress,
} from './story/progress';
import { thisDevice } from './story/device';
import { httpApi } from './story/syncClient';
import { createSyncEngine, OPEN_WAIT_MS } from './story/syncEngine';
import { SyncProvider } from './screens/sync/SyncContext';
import { ConflictDialog, PulledNotice } from './screens/sync/ConflictDialog';
import { profileOf, type Profile } from './story/profile';
import { Welcome } from './screens/profile/Welcome';
import { ProfileScreen } from './screens/profile/ProfileScreen';
import { TitleScreen } from './screens/title/TitleScreen';
import { SettingsScreen } from './screens/title/SettingsScreen';
import { GameIcon } from './ui/icons';
import { music, type Track } from './audio/music';
import { sfx } from './audio/sfx';
import { BALANCE } from './campaign/balance';
import { championLines, epilogue, eventReview } from './campaign/bond';
import { closestFriend, deliverMessages, markTierSceneSeen, pendingTierScene, tierSceneLines } from './campaign/story';
import { debugPreset } from './campaign/debug';
import { STORY, DUELISTS, type Scene } from './campaign/data/types';
import { cpuFor, duelist as duelistData, duelistDeck } from './campaign/decks';
import { abandonDuel, beginDuel, meet } from './campaign/flow';
import { packByKey } from './campaign/packs';
import { applyDuel, BONUS_NAMES, type DuelReward } from './campaign/rewards';
import { newSeed } from './campaign/rng';
import { activeDeckOf, CAMPAIGN_VERSION, newCampaign, PERIOD_KEYS, type CampaignState, type DuelKind } from './campaign/state';
import { preloadMaps, sceneBg } from './screens/campaign/assets';
import { CHAR_ID, type CharInfo } from './screens/campaign/chars';
import { Dialogue, StageMemory } from './screens/campaign/Dialogue';
import { EncounterScreen } from './screens/campaign/EncounterScreen';
import { MapScreen } from './screens/campaign/MapScreen';
import { BondsScreen } from './screens/campaign/BondsScreen';
import { StatusScreen } from './screens/campaign/StatusScreen';
import { CampaignEnd } from './screens/campaign/CampaignEnd';
import { FriendsScreen, friendAvatar } from './screens/friends/FriendsScreen';
import { fetchFriends, wantsDemoFriends } from './story/friendsClient';
import { applyFriendDuel } from './campaign/friends';
import { recordFriendDuel } from './story/profile';
import type { Friend } from '../server/protocol';

const BASE = import.meta.env.BASE_URL;

/**
 * A sincronização com a nuvem (change save-na-nuvem) liga sempre, menos com `?sync=off` ou com uma campanha de
 * depuração (`?campaign=…`), que nunca pode chegar à conta do jogador.
 */
function syncMode(): true | 'param' | 'debug' {
  const q = new URLSearchParams(location.search);
  if (q.get('sync') === 'off') return 'param';
  if (q.get('campaign') && (import.meta.env.DEV || q.has('debug'))) return 'debug';
  return true;
}

/** A faixa de cada tela (a do fim do duelo, vitória ou derrota, quem escolhe é o `DuelScreen`). */
function trackFor(s: Screen): Track {
  switch (s.v) {
    case 'map': case 'decks': case 'collection': case 'bonds': case 'status': case 'end': return 'map';
    case 'shop': case 'shop-pack': case 'shop-structure': return 'shop';
    case 'encounter': case 'scene': return 'encounter';
    case 'duel': { const d = duelistData(s.duelist); return d.isBoss || d.isFinal ? 'boss-duel' : 'duel'; }
    case 'friend-duel': return 'duel';
    default: return 'title';
  }
}

type Screen =
  | { v: 'title' } | { v: 'profile' } | { v: 'settings' } | { v: 'nodeck' }
  | { v: 'map' } | { v: 'shop' } | { v: 'shop-pack'; key: string } | { v: 'shop-structure'; key: string } | { v: 'bonds' } | { v: 'status' } | { v: 'end' } | { v: 'resume' }
  | { v: 'decks'; back: Screen }
  | { v: 'collection'; back: Screen }
  | { v: 'encounter'; duelist: string; after?: Scene; first?: boolean; champion?: string }
  | { v: 'duel'; duelist: string; kind: DuelKind }
  /** Duelar com amigos (change duelo-com-amigos): a lista e o duelo contra o deck de um deles (`n`: um duelo novo a cada escolha). */
  | { v: 'friends' } | { v: 'friend-duel'; friend: Friend; n: number }
  /** Uma cena avulsa (rever evento, epílogo) no lugar do duelista; depois, `then`. */
  /** `bg`/`place`: o fundo e o nome do lugar quando não são os do duelista (as cenas de grupo, change cenas-e-mensagens). */
  | { v: 'scene'; duelist: string; scene: Scene; then: Screen; bg?: string; place?: string };

/** O duelo acontece nesta tela (a nuvem não troca o save e os avisos esperam). */
const inDuel = (s: Screen) => s.v === 'duel' || s.v === 'friend-duel';

/** O DP do duelo com amigo no formato do encerramento: sem cartas nem laço. */
export function friendOutroReward(dp: ReturnType<typeof applyFriendDuel>['dp']): OutroReward {
  return {
    baseDP: dp.base, totalDP: dp.total, bonuses: dp.bonuses.map((x) => ({ label: BONUS_NAMES[x.kind], dp: x.dp })),
    cards: [], bond: null, notes: [],
  };
}

/** A lista dos amigos: a da nuvem, ou a fixa de conferência com `?friends=demo` (dev ou `?debug=1`). */
async function loadFriends() {
  const demo = wantsDemoFriends(location.search) ? (await import('./story/__testing__/friends')).demoFriends() : null;
  return fetchFriends({ sync: syncMode(), demo });
}

/** A recompensa do modelo no formato do encerramento do duelo. */
export function outroReward(r: DuelReward, duelistName: string): OutroReward {
  const labels = { drop: undefined, signature: 'Carta-assinatura', bondGift: 'Carta do laço' } as const;
  const notes: string[] = [];
  if (r.prizePack) notes.push(`Pacote ${packByKey(r.prizePack)?.name ?? r.prizePack} ganho (abra na loja)`);
  if (r.unlockedPack) notes.push(`Pacote de ${duelistName} liberado na loja`);
  const b = r.bond;
  const note = b?.completedTitle ? `Evento concluído: ${b.completedTitle}`
    : b?.openedTitle ? `Novo evento: ${b.openedTitle}`
    : b?.pendingTitle && !r.won ? `${b.pendingTitle}: tente de novo amanhã` : undefined;
  return {
    baseDP: r.baseDP, totalDP: r.totalDP,
    bonuses: r.bonuses.map((x) => ({ label: BONUS_NAMES[x.kind], dp: x.dp })),
    cards: r.cards.map((c) => ({ id: c.id, isNew: c.isNew, label: labels[c.kind] })),
    bond: b ? { before: b.before, after: b.after, perHeart: BALANCE.pointsPerHeart, count: b.count, note } : null,
    notes,
  };
}

export function App() {
  const [chars, setChars] = useState<Record<string, CharInfo> | null>(null);
  const [data, setData] = useState<GameData | null>(null);
  const [screen, setScreen] = useState<Screen>({ v: 'title' });
  const [prog, setProg] = useState<Progress | null>(null);
  const [ready, setReady] = useState(false);
  /** O resultado do duelo que acabou, calculado no encerramento e gravado no "Continuar". */
  const applied = useRef<ReturnType<typeof applyDuel> | null>(null);
  const appliedFriend = useRef<ReturnType<typeof applyFriendDuel> | null>(null);
  /** Conta os duelos com amigo: cada escolha monta um duelo novo. */
  const friendDuels = useRef(0);

  // --- Save na nuvem ---
  const screenRef = useRef(screen);
  screenRef.current = screen;
  /** A abertura já liberou a campanha (depois da nuvem ou de `OPEN_WAIT_MS`): daqui em diante, trazer um save avisa. */
  const opened = useRef(false);
  const [opening, setOpening] = useState(true);
  /** O aviso "Progresso atualizado de outro aparelho" (com o rótulo dele), ou `false`. */
  const [notice, setNotice] = useState<string | false>(false);
  const [conflictOpen, setConflictOpen] = useState(true);
  const [engine] = useState(() => createSyncEngine({
    api: httpApi(), store: { load: loadLocal, markSynced, replace: replaceLocal }, device: thisDevice, enabled: syncMode(),
    // A troca espera o fim do duelo: o resultado gravado vira pendência e cai na escolha, se a nuvem andou.
    canPull: () => !inDuel(screenRef.current),
    onPulled: (p, when, device) => {
      setProg(p);
      if (p?.campaign) preloadMaps(PERIOD_KEYS[p.campaign.period]);
      if (when === 'choice' || !opened.current) return;
      setScreen({ v: 'title' });
      setNotice(device);
    },
  }));
  const sync = useSyncExternalStore(engine.subscribe, engine.getState);
  useEffect(() => engine.attach(window, document), [engine]);
  // Uma escolha nova sempre aparece, mesmo que a anterior tenha ficado para depois.
  useEffect(() => { if (sync.status === 'conflict') setConflictOpen(true); }, [sync.status, sync.conflict?.remote.rev]);

  useEffect(() => {
    fetch(`${BASE}characters/index.json`).then((r) => r.json())
      .then((d: { characters: CharInfo[] }) => setChars(Object.fromEntries(d.characters.map((c) => [c.id, c]))))
      .catch(() => setChars({}));
    Promise.all([loadData(), loadProgress()]).then(async ([d, p]) => {
      setData(d);
      // Conferência (dev ou ?debug=1): ?campaign=last-evening|bond|boss|all-cards muda a campanha ao abrir.
      const q = new URLSearchParams(location.search);
      const preset = q.get('campaign');
      if (p && preset && (import.meta.env.DEV || q.has('debug'))) {
        const c = debugPreset(preset, p.campaign, d.poolIds);
        if (c) {
          p = { ...p, campaign: c };
          // Campanha de outra versão (`legacy-v1`): grava e recarrega sem o atalho, para o save passar pelo `migrate`.
          if (c.version !== CAMPAIGN_VERSION) { await writeDebugProgress(p); location.replace(location.pathname); return; }
          void writeDebugProgress(p);
        }
      }
      // O mapa da campanha já começa a ser decodificado na tela de título.
      if (p?.campaign) preloadMaps(PERIOD_KEYS[p.campaign.period]);
      setProg(p); setReady(true);
      // A nuvem: a campanha só libera depois dela (ou do teto), para não jogar sobre um save velho.
      await Promise.race([engine.start(), new Promise((r) => setTimeout(r, OPEN_WAIT_MS))]);
      opened.current = true;
      setOpening(false);
    });
  }, [engine]);

  const save = (p: Progress) => { setProg(p); void writeProgress(p).then(() => engine.notifyWrite()); };
  // Música: a faixa da tela e os ajustes (sem save, as boas-vindas usam a do título).
  useEffect(() => { music.setTrack(trackFor(screen)); }, [screen]);
  const ms = withDefaults(prog?.settings);
  useEffect(() => { music.setSettings(ms.music, ms.musicVolume); }, [ms.music, ms.musicVolume]);
  // Efeitos: a preferência vale no app inteiro desde a abertura (antes só o duelo a aplicava, e os toques da
  // interface tocavam mesmo com o som desligado até o primeiro duelo).
  useEffect(() => { sfx.enabled = ms.sound; }, [ms.sound]);

  const overlays = (
    <>
      {sync.status === 'conflict' && sync.conflict && conflictOpen && !inDuel(screen) && (
        <ConflictDialog local={sync.conflict.local} remote={sync.conflict.remote}
          onChoose={(c) => engine.resolve(c)} onLater={() => setConflictOpen(false)} />
      )}
      {notice !== false && !inDuel(screen) && <PulledNotice device={notice} onClose={() => setNotice(false)} />}
    </>
  );
  return <SyncProvider engine={engine} openConflict={() => setConflictOpen(true)}>{body()}{overlays}</SyncProvider>;

  function body(): ReactElement {
    if (!ready || !chars || !data || (!prog && opening)) return <div className="app hexbg"><div className="stats">Carregando…</div></div>;

    // Primeira abertura: boas-vindas (nome, avatar e tratamento) antes de qualquer outra tela. Sem save no aparelho, mas
    // com um na conta, a abertura já o trouxe e o título aparece direto.
    if (!prog) {
      return <Welcome onDone={(p: Profile) => { save({ ...newProgress(p.name), avatar: p.avatar, address: p.address }); setScreen({ v: 'title' }); }} />;
    }
    const profile = profileOf(prog);
    const settings = withDefaults(prog.settings);
    const c = prog.campaign;
    const setCampaign = (campaign: CampaignState) => save({ ...prog, campaign });
    const go = (s: Screen) => setScreen(s);
    const toTitle = () => go({ v: 'title' });
    const toMap = () => go({ v: 'map' });

    /** Entrar na campanha pelo título: começa uma se não houver; o fim, se acabou; a pergunta do duelo interrompido. */
    const enterCampaign = () => {
      if (!c) { setCampaign(newCampaign(newSeed())); return toMap(); }
      if (c.concluded) return go({ v: 'end' });
      if (c.pendingDuel) return go({ v: 'resume' });
      toMap();
    };

    // --- Fora da campanha ---
    if (screen.v === 'title') {
      return <TitleScreen progress={prog} onPlay={enterCampaign} syncing={opening} onDecks={() => go(c ? { v: 'decks', back: { v: 'title' } } : { v: 'nodeck' })}
        onFriends={() => go(c ? { v: 'friends' } : { v: 'nodeck' })}
        onProfile={() => go({ v: 'profile' })} onSettings={() => go({ v: 'settings' })} />;
    }
    if (screen.v === 'profile') return <ProfileScreen progress={prog} onBack={toTitle} onChange={(p) => save({ ...prog, playerName: p.name, avatar: p.avatar, address: p.address })} />;
    if (screen.v === 'settings') {
      return <SettingsScreen settings={settings} onSettings={(s) => save({ ...prog, settings: s })} onBack={toTitle}
        onErase={async () => { await clearProgress(); setProg(null); engine.notifyWrite(); toTitle(); }} />;
    }
    if (screen.v === 'nodeck' || !c) {
      return (
        <div className="app menu hexbg nodeck">
          <GameIcon name="deck" size={56} big />
          <h1 className="game-title">Meu deck</h1>
          <p>O seu deck nasce na campanha: ao começar, você recebe o deck inicial de 40 cartas e 3 pacotes para abrir.</p>
          <button className="hud-btn primary" onClick={enterCampaign}><GameIcon name="campaign" size={20} /> Começar a campanha</button>
          <button className="hud-btn" onClick={toTitle}>Voltar ao título</button>
        </div>
      );
    }

    // --- Campanha ---
    const restart = () => { setCampaign(newCampaign(newSeed())); toMap(); };
    /** Depois da fala de fim de duelo: o epílogo e o fim, se a campanha acabou; senão, o mapa. */
    const next = (): Screen => {
      if (!c.concluded) return { v: 'map' };
      const ep = epilogue(c);
      return ep ? { v: 'scene', duelist: ep.duelist.key, scene: ep.scene, then: { v: 'end' } } : { v: 'end' };
    };
    /** A cena de campeão (change tier4-finais) toca no palco do duelo final, e depois vale o `then`. */
    const championScreen = (then: Screen): Screen | null => {
      const final = c.champion && DUELISTS.find((d) => d.isFinal);
      return final ? { v: 'scene', duelist: final.key, scene: championLines(c.champion!.scene), then } : null;
    };
    const afterEncounter = (champion?: string) => go((champion && championScreen(next())) || next());
    /** A cena de grupo de um tier (change cenas-e-mensagens), no fundo da fase, com a variante do amigo mais próximo. */
    const tierSceneScreen = (tier: number, closest: string | null, then: Screen): Screen => {
      const sc = STORY.tierScenes[tier];
      return { v: 'scene', duelist: 'yugi', scene: tierSceneLines(tier, closest, c.met), then, bg: sc?.bg, place: sc?.place };
    };

    switch (screen.v) {
      case 'decks':
        return <DeckEditor progress={c} data={data} onChange={setCampaign} onBack={() => go(screen.back)} />;
      case 'collection':
        return <CollectionScreen s={c} data={data} onBack={() => go(screen.back)} />;
      case 'shop':
        return <ShopScreen campaign={c} data={data} chars={chars} profile={profile} onChange={setCampaign} onBack={toMap}
          onPack={(key) => go({ v: 'shop-pack', key })} onStructure={(key) => go({ v: 'shop-structure', key })} />;
      case 'shop-structure':
        return <StructureDetail key={screen.key} deckKey={screen.key} campaign={c} data={data} chars={chars} profile={profile}
          onChange={setCampaign} onBack={() => go({ v: 'shop' })} />;
      case 'shop-pack':
        return <PackDetail key={screen.key} packKey={screen.key} campaign={c} data={data} chars={chars} profile={profile}
          onChange={setCampaign} onBack={() => go({ v: 'shop' })} />;
      case 'bonds':
        return <BondsScreen s={c} onBack={toMap} onReview={(k, n) => go({ v: 'scene', duelist: k, scene: eventReview(c, k, n) ?? [], then: { v: 'bonds' } })} />;
      case 'status':
        return <StatusScreen s={c} onBack={toMap} onRestart={restart} onChampion={() => { const sc = championScreen({ v: 'status' }); if (sc) go(sc); }}
          onTierScene={(tier) => go(tierSceneScreen(tier, c.tierScenesSeen?.find((t) => t.tier === tier)?.closest ?? null, { v: 'status' }))} />;
      case 'scene': {
        const { duelist, scene, then } = screen;
        return (
          <StageMemory key={`${duelist}:${scene.length}`}>
            <Dialogue scene={scene} chars={chars} profile={profile} onDone={() => go(then)}
              top={{ title: screen.place ?? duelistData(duelist).scene.place, subtitle: screen.place ? undefined : duelistData(duelist).name }}
              stage={{ bg: sceneBg(screen.bg ?? duelistData(duelist).scene.bg), period: PERIOD_KEYS[c.period], duelist }} />
          </StageMemory>
        );
      }
      case 'end': {
        const ep = epilogue(c);
        return <CampaignEnd s={c} onTitle={toTitle} onRestart={restart} onCollection={() => go({ v: 'collection', back: { v: 'end' } })}
          onEpilogue={() => ep && go({ v: 'scene', duelist: ep.duelist.key, scene: ep.scene, then: { v: 'end' } })}
          onChampion={() => { const sc = championScreen({ v: 'end' }); if (sc) go(sc); }} />;
      }
      case 'resume': {
        const pd = c.pendingDuel;
        if (!pd) return mapView();
        const d = duelistData(pd.duelist);
        return (
          <div className="app menu hexbg resume">
            <h1 className="game-title">Duelo interrompido</h1>
            <p>O duelo contra <b>{d.name}</b> ficou pela metade. Ele recomeça do início, e o período não foi gasto.</p>
            <button className="hud-btn primary" onClick={() => go({ v: 'duel', duelist: pd.duelist, kind: pd.kind })}><GameIcon name="duel" size={20} /> Duelar com {d.name}</button>
            <button className="hud-btn" onClick={() => { setCampaign(abandonDuel(c)); toMap(); }}><GameIcon name="campaign" size={20} /> Voltar ao mapa</button>
            <button className="hud-btn" onClick={toTitle}>Voltar ao título</button>
          </div>
        );
      }
      case 'encounter':
        return (
          // Uma memória do palco por encontro: cada fase é um `Dialogue` novo, e quem já entrou não entra de novo.
          <StageMemory key={`${screen.duelist}:${screen.after ? 'after' : 'greet'}`}>
            <EncounterScreen s={c} duelist={screen.duelist} chars={chars} profile={profile}
              afterDuel={screen.after} firstMeeting={screen.first} onChange={setCampaign}
              onLeave={screen.after ? () => afterEncounter(screen.champion) : toMap}
              onSpent={() => afterEncounter()}
              onDuel={(kind) => {
                const problems = validateDeck(activeDeckOf(c), data.cards, c.collection);
                if (problems.length) return go({ v: 'decks', back: { v: 'map' } });
                setCampaign(beginDuel(c, screen.duelist, kind));
                go({ v: 'duel', duelist: screen.duelist, kind });
              }} />
          </StageMemory>
        );
      case 'duel': {
        const { duelist, kind } = screen;
        const d = duelistData(duelist);
        const mine = activeDeckOf(c);
        const foeId = CHAR_ID[duelist] ?? duelist;
        return (
          <DuelScreen key={`${c.day}:${c.period}:${duelist}`} cards={data.cards}
            mine={{ main: mine.main, extra: mine.extra }} foe={duelistDeck(duelist)}
            opponent={{ id: foeId, name: d.name }} cpu={cpuFor(duelist)}
            player={{ id: profile.avatar, name: profile.name }}
            settings={settings} onSettings={(s) => save({ ...prog, settings: s })}
            rewardFor={(summary: DuelSummary) => {
              applied.current = applyDuel(c, duelist, kind, summary);
              return outroReward(applied.current.reward, d.name);
            }}
            onEnd={(summary) => {
              const r = applied.current ?? applyDuel(c, duelist, kind, summary);
              applied.current = null;
              const won = summary.result === 'win';
              save({
                ...prog, campaign: r.state,
                wins: won ? { ...prog.wins, [duelist]: (prog.wins[duelist] ?? 0) + 1 } : prog.wins,
                losses: won ? prog.losses : { ...prog.losses, [duelist]: (prog.losses[duelist] ?? 0) + 1 },
              });
              go({ v: 'encounter', duelist, after: r.after, champion: r.reward.champion ?? undefined });
            }} />
        );
      }
      case 'friends':
        return <FriendsScreen progress={prog} cards={data.cards} load={loadFriends} onBack={toTitle}
          onPick={(friend) => {
            // O deck ativo do jogador inválido leva ao editor, como no encontro da campanha.
            if (validateDeck(activeDeckOf(c), data.cards, c.collection).length) return go({ v: 'decks', back: { v: 'friends' } });
            go({ v: 'friend-duel', friend, n: ++friendDuels.current });
          }} />;
      case 'friend-duel': {
        const { friend, n } = screen;
        const mine = activeDeckOf(c);
        return (
          <DuelScreen key={`friend:${friend.id}:${n}`} cards={data.cards}
            mine={{ main: mine.main, extra: mine.extra }} foe={{ main: friend.deck.main, extra: friend.deck.extra }}
            opponent={{ id: friendAvatar(friend), name: friend.name }} cpu="comum"
            player={{ id: profile.avatar, name: profile.name }}
            settings={settings} onSettings={(s) => save({ ...prog, settings: s })}
            rewardFor={(summary: DuelSummary) => {
              appliedFriend.current = applyFriendDuel(c, summary);
              return friendOutroReward(appliedFriend.current.dp);
            }}
            onEnd={(summary) => {
              const r = appliedFriend.current ?? applyFriendDuel(c, summary);
              appliedFriend.current = null;
              // Só o DP e o placar contra o amigo: período, cartas, laços e as estatísticas do perfil ficam.
              save({ ...recordFriendDuel(prog, friend.id, summary.result), campaign: r.state });
              go({ v: 'friends' });
            }} />
        );
      }
      case 'map':
      default:
        return mapView();
    }

    function mapView() {
      return (
        <MapEntry s={c!} onChange={setCampaign} onScene={(tier, closest) => go(tierSceneScreen(tier, closest, { v: 'map' }))}>
        <MapScreen s={c!} profile={profile} onChange={setCampaign} onTitle={toTitle} onShop={() => go({ v: 'shop' })} onDecks={() => go({ v: 'decks', back: { v: 'map' } })}
          onCollection={() => go({ v: 'collection', back: { v: 'map' } })}
          onBonds={() => go({ v: 'bonds' })} onStatus={() => go({ v: 'status' })}
          onMeet={(k) => { setCampaign(meet(c!, k)); go({ v: 'encounter', duelist: k, first: !c!.met.includes(k) }); }} />
        </MapEntry>
      );
    }
  }
}

/**
 * A entrada do mapa (change cenas-e-mensagens): monta a caixa de mensagens do dia e, se a cena de grupo de um tier
 * aberto ainda não tocou, marca como vista (ao começar a tocar: fechar o app no meio não a repete) e vai para ela.
 */
export function MapEntry({ s, onChange, onScene, children }: {
  s: CampaignState; onChange: (s: CampaignState) => void; onScene: (tier: number, closest: string | null) => void; children: ReactElement;
}) {
  const tier = pendingTierScene(s);
  useEffect(() => {
    let next = deliverMessages(s);
    if (tier !== null) {
      const closest = closestFriend(next);
      next = markTierSceneSeen(next, tier);
      onChange(next);
      onScene(tier, closest);
    } else if (next !== s) onChange(next);
  }, [s.day, tier]); // eslint-disable-line react-hooks/exhaustive-deps
  return tier !== null ? null : children;
}
