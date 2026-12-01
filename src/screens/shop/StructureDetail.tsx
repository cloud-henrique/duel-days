import { useMemo, useState } from 'react';
import { sfx } from '../../audio/sfx';
import { copies, type CampaignState } from '../../campaign/state';
import {
  buyStructure, canBuyStructure, expand, structureByKey, structureListing, type StructurePurchase,
} from '../../campaign/structure';
import { CardFace } from '../../components/CardFace';
import { CardZoom } from '../../components/CardZoom';
import type { GameData } from '../../data/cards';
import { MAX_DECKS } from '../../game/decks';
import type { Profile } from '../../story/profile';
import { Dp } from '../../ui/Dp';
import { GameIcon } from '../../ui/icons';
import { Modal } from '../../ui/Modal';
import { TopBar } from '../../ui/TopBar';
import { useWide } from '../../ui/wide';
import { CARD_SIZES, useCardSize } from '../../ui/cardSize';
import { CardSizeButton } from '../deck/TrunkBar';
import { deckGroups } from '../deck/trunk';
import { useReducedMotion } from '../duel/anim/useReducedMotion';
import type { CharInfo } from '../campaign/chars';
import { StructureCover } from './PackCover';
import { ShopCounter } from './ShopCounter';
import { useSpeech } from './useSpeech';
import './shop.css';

/**
 * O detalhe do deck pronto (tela `shop-structure`, change pool-e-economia): a capa, o tema, a lista agrupada como no
 * editor (as cópias que o jogador não tem apagadas) e "Comprar". A compra grava na hora e mostra um resumo; sem abertura
 * encenada.
 */
export function StructureDetail({ deckKey, campaign: s, data, chars, profile, onChange, onBack }: {
  deckKey: string; campaign: CampaignState; data: GameData; chars: Record<string, CharInfo>; profile: Profile;
  onChange: (s: CampaignState) => void; onBack: () => void;
}) {
  const reduced = useReducedMotion();
  const deck = structureByKey(deckKey);
  const entry = structureListing(s).find((e) => e.deck.key === deckKey);
  const speech = useSpeech(s, profile, deck && !entry?.lock && !entry?.bought && !s.concluded && s.dp < deck.price ? 'noFunds' : null);
  const [done, setDone] = useState<StructurePurchase | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const wide = useWide();
  const [size, setSize] = useCardSize();
  const list = useMemo(() => (deck ? { main: expand(deck.main), extra: expand(deck.extra) } : { main: [], extra: [] }), [deck]);
  const groups = useMemo(() => deckGroups(list, data.cards), [list, data.cards]);

  if (!deck || !entry) {
    return (
      <div className="app hexbg shopscreen">
        <TopBar title="Loja" onBack={onBack} />
        <p className="shopnote">Deck fora da loja.</p>
      </div>
    );
  }

  const all = [...list.main, ...list.extra];
  const total = all.length;
  const ownedCopies = [...new Set(all)].reduce((n, id) => n + Math.min(copies(s, id), all.filter((x) => x === id).length), 0);
  const short = Math.max(0, deck.price - s.dp);
  const full = s.decks.length >= MAX_DECKS;
  const doBuy = () => {
    if (!canBuyStructure(s, deckKey)) { speech.say('noFunds'); return; }
    const r = buyStructure(s, deckKey); sfx.play('purchase'); onChange(r.state); setDone(r.purchase);
  };

  // Cada cópia da lista é uma célula; as que passam do que o jogador tem ficam apagadas.
  const seen: Record<number, number> = {};
  const cell = (id: number, i: number) => {
    seen[id] = (seen[id] ?? 0) + 1;
    const have = done || entry.bought ? true : copies(s, id) >= seen[id];
    return (
      <button key={`${id}-${i}`} className={`cell${have ? '' : ' missing'}`} onClick={() => setZoom(id)}
        aria-label={`${data.cards[String(id)]?.name ?? id}${have ? '' : ', você não tem'}`}>
        <CardFace code={id} card={data.cards[String(id)]} />
      </button>
    );
  };

  return (
    <div className={`app hexbg shopscreen packdetail structdetail${reduced ? ' reduced' : ''}`} style={wide ? { ['--card-w' as string]: `${CARD_SIZES[size]}px` } : undefined}>
      <TopBar title={deck.name} subtitle={`Deck pronto · Tier ${deck.tier}`} onBack={onBack} right={wide ? <CardSizeButton size={size} onSize={setSize} /> : undefined} />
      <div className="shopscroll">
        <section className="hud packsummary">
          <StructureCover card={deck.cover} tier={deck.tier} name={deck.name} />
          <div className="summaryinfo">
            <b>{deck.name}</b>
            <p className="theme">{deck.theme}</p>
            <span className="owned num">{ownedCopies} de {total} cartas</span>
            <span className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={ownedCopies}>
              <span style={{ width: `${(ownedCopies / total) * 100}%` }} />
            </span>
          </div>
        </section>

        <ShopCounter size="compact" balance={s.dp} line={speech.line} onDismiss={speech.dismiss} chars={chars} reduced={reduced} />

        <h4 className="shophead game-title">Cartas do deck</h4>
        {groups.map((g) => (
          <section key={g.title} className="hud structgroup">
            <h5>{g.title} <span className="num">{g.codes.length}</span></h5>
            <div className="packcards">{g.codes.map(cell)}</div>
          </section>
        ))}
      </div>

      {!s.concluded && (
        <div className="buybar">
          {entry.lock ? (
            <p className="locked"><GameIcon name="lock" size={16} /> Chega com o Tier {entry.lock.tier}, depois de vencer {entry.lock.boss}.</p>
          ) : entry.bought ? (
            <p className="locked"><GameIcon name="check" size={16} /> Você já comprou este deck.</p>
          ) : (
            <>
              <p className="saldo">
                <span>Saldo: <Dp value={s.dp} /></span>
                {s.dp >= deck.price && <span className="after">Saldo depois: <Dp value={s.dp - deck.price} /></span>}
              </p>
              {full && <p className="warn"><GameIcon name="warning" size={14} /> Só as cartas entram: você já tem {MAX_DECKS} decks.</p>}
              <div className="acts">
                <button className={`hud-btn primary${short ? ' short' : ''}`} aria-disabled={short > 0} onClick={doBuy}>
                  <b>Comprar o deck</b>
                  <small>{short ? `faltam ${short} DP` : `${deck.price} DP`}</small>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {done && (
        <Modal title="Deck pronto comprado!" onClose={onBack}>
          <div className="structdone">
            <p>{done.newCards === 1 ? '1 carta nova' : `${done.newCards} cartas novas`} na coleção.</p>
            {done.dupeDP > 0 && <p>Repetidas: <Dp value={done.dupeDP} delta /></p>}
            <p>{done.deckId ? `O deck “${deck.name}” já está no Meu deck.` : `Só as cartas entraram: você já tem ${MAX_DECKS} decks.`}</p>
          </div>
          <div className="acts">
            <button className="hud-btn primary" onClick={onBack}><GameIcon name="check" size={18} /> Voltar à loja</button>
          </div>
        </Modal>
      )}
      {zoom != null && <CardZoom code={zoom} cards={data.cards} onClose={() => setZoom(null)} />}
    </div>
  );
}
