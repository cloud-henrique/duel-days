import { BALANCE } from '../../campaign/balance';
import { activeRequest, eventCount, eventsDone, eventTitle, hearts, needsAttention, storyDuelists } from '../../campaign/bond';
import { notebook, TASTE_NAMES, type NotebookEntry } from '../../campaign/outings';
import type { CampaignState } from '../../campaign/state';
import { GameIcon } from '../../ui/icons';
import { faceOf } from './assets';
import { TopBar } from '../../ui/TopBar';
import { Hearts } from './MapScreen';

/**
 * Laços: os duelistas já encontrados, com corações, os eventos vencidos (que dá para rever), o pedido em aberto e o
 * caderninho dos lugares e presentes já experimentados (change tempo-e-passeios).
 */
export function BondsScreen({ s, onReview, onBack }: { s: CampaignState; onReview: (duelist: string, n: number) => void; onBack: () => void }) {
  const met = storyDuelists().filter((d) => s.met.includes(d.key));
  return (
    <div className="app deckb hexbg bonds">
      <TopBar title="Laços" onBack={onBack}
        subtitle={met.length ? `${met.length} de ${storyDuelists().length} laços conhecidos` : 'Amizades'} />
      {met.length === 0 && <p className="stats empty">Encontre os duelistas pela cidade para começar um laço.</p>}
      <div className="bondlist">
        {met.map((d) => {
          const done = eventsDone(s, d.key);
          const req = activeRequest(s, d.key);
          const notes = notebook(s, d.key);
          return (
            <section key={d.key} className="bondcard hud">
              <header>
                <img src={faceOf(d.key)} alt="" />
                <span><b>{d.name}</b><Hearts value={hearts(s, d.key)} count={eventCount(d.key)} size={16} /></span>
                {needsAttention(s, d.key) && <b className="bondalert">!</b>}
              </header>
              <ol>
                {Array.from({ length: eventCount(d.key) }, (_, i) => i + 1).map((n) => (
                  <li key={n} className={n <= done ? 'done' : ''}>
                    <span>{n <= done ? eventTitle(d.key, n) : '???'}</span>
                    {n <= done && <button className="hud-btn" onClick={() => onReview(d.key, n)}>Rever</button>}
                  </li>
                ))}
              </ol>
              {req && <p className="bondrequest"><em className="tag request">Pedido</em> {req.hint}</p>}
              {(notes.places.length > 0 || notes.gifts.length > 0) && (
                <div className="notebook">
                  <Notes title="Lugares" list={notes.places} />
                  <Notes title="Presentes" list={notes.gifts} />
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** Uma coluna do caderninho: o que já foi experimentado, com o gosto descoberto. */
function Notes({ title, list }: { title: string; list: NotebookEntry[] }) {
  if (!list.length) return null;
  return (
    <div className="notes">
      <h5>{title}</h5>
      <ul>
        {list.map((e) => <li key={e.key}>{e.name} <em className={`tag taste-${e.taste}`}>{TASTE_NAMES[e.taste]}</em></li>)}
      </ul>
    </div>
  );
}
