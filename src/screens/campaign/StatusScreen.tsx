import { useState } from 'react';
import { epilogueDuelist } from '../../campaign/bond';
import { daysLeft } from '../../campaign/calendar';
import { finalStatus } from '../../campaign/map';
import { PERIOD_NAMES, type CampaignState } from '../../campaign/state';
import { bossBeaten, bossOf, currentTier, hasContent, nextTier, openTiers } from '../../campaign/tiers';
import { TIERS } from '../../campaign/data/types';
import { Dp } from '../../ui/Dp';
import { TopBar } from '../../ui/TopBar';
import { GameIcon } from '../../ui/icons';

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <li><span>{label}</span><b className="num">{children}</b></li>
);

/** O próximo tier: o que falta para abri-lo (vencer o chefe do atual), ou o aviso de que chega numa atualização. */
function nextTierText(s: CampaignState): string | null {
  const next = nextTier(s);
  if (!next) return null;
  if (!hasContent(next)) return `Tier ${next.number} · numa atualização`;
  return `Tier ${next.number} · vença ${bossOf(currentTier(s))?.name ?? 'o chefe'}`;
}

/**
 * Status da campanha: dia, dias restantes, o tier atual, os abertos, os chefes vencidos e o que abre o próximo tier;
 * vitórias, derrotas e DP; e a opção de recomeçar.
 */
export function StatusScreen({ s, onRestart, onBack, onChampion, onTierScene }: {
  s: CampaignState; onRestart: () => void; onBack: () => void; onChampion?: () => void;
  /** Rever uma cena de grupo já vista (change cenas-e-mensagens). */
  onTierScene?: (tier: number) => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const cur = currentTier(s);
  const bosses = openTiers(s).filter((t) => bossBeaten(s, t)).map((t) => bossOf(t)?.name).filter(Boolean);
  const next = nextTierText(s);
  const final = finalStatus(s);
  return (
    <div className="app deckb hexbg status">
      <TopBar title="Status" onBack={onBack} subtitle={`Tier ${cur.number}: ${cur.name} · dia ${s.day}`} />
      <ul className="statlist hud">
        <Row label="Dia">{s.day} · {PERIOD_NAMES[s.period]}</Row>
        <Row label="Dias restantes">{s.concluded ? 0 : daysLeft(s)}</Row>
        <Row label="Tier atual">{cur.number}: {cur.name}</Row>
        <Row label="Tiers abertos">{openTiers(s).map((t) => t.number).join(', ')}</Row>
        <Row label="Chefes vencidos">{bosses.length ? bosses.join(', ') : 'nenhum'}</Row>
        {next && <Row label="Próximo tier">{next}</Row>}
        {final && <Row label="Final">{final}</Row>}
        <Row label="Vitórias">{s.wins}</Row>
        <Row label="Derrotas">{s.losses}</Row>
        <Row label="DP"><Dp value={s.dp} /></Row>
        <Row label="Cartas diferentes">{Object.keys(s.collection).length}</Row>
      </ul>
      {s.champion && onChampion && <button className="hud-btn gold" onClick={onChampion}><GameIcon name="trophy" size={18} /> Rever cena de campeão</button>}
      {onTierScene && (s.tierScenesSeen ?? []).length > 0 && (
        <section className="tierscenes hud">
          <h5 className="game-title">Cenas da turma</h5>
          {[...(s.tierScenesSeen ?? [])].sort((a, b) => a.tier - b.tier).map((t) => (
            <button key={t.tier} className="hud-btn" onClick={() => onTierScene(t.tier)}>
              <GameIcon name="skip" size={16} /> Rever: {TIERS.find((x) => x.number === t.tier)?.name ?? `Tier ${t.tier}`}
            </button>
          ))}
        </section>
      )}
      {!confirm
        ? <button className="hud-btn" onClick={() => setConfirm(true)}><GameIcon name="newGame" size={18} /> Nova campanha</button>
        : (
          <div className="confirm hud">
            <p>Recomeçar do dia 1? A coleção, os decks, o DP e os laços desta campanha {epilogueDuelist(s) ? 'e o epílogo ' : ''}serão perdidos.</p>
            <div className="acts">
              <button className="hud-btn" onClick={() => setConfirm(false)}>Cancelar</button>
              <button className="hud-btn primary" onClick={onRestart}>Recomeçar</button>
            </div>
          </div>
        )}
    </div>
  );
}
