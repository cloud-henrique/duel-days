import { useState } from 'react';
import { duelist as duelistData } from '../../campaign/decks';
import type { CampaignState } from '../../campaign/state';
import { answerMessage, inbox } from '../../campaign/story';
import { fillText } from '../../campaign/text';
import type { Profile } from '../../story/profile';
import { Modal } from '../../ui/Modal';
import { faceOf } from './assets';

interface Answered {
  id: string;
  sender: string;
  lines: string[];
  reply: string;
  then: string;
  delta: number;
}

/**
 * O celular (change cenas-e-mensagens): as mensagens do dia ainda sem resposta, cada uma com o rosto e o nome de quem
 * mandou, o texto em balões e as duas respostas. Respondida, a mensagem fica até fechar o celular, com o balão do
 * jogador, a volta e o "+N". Ler e responder não gasta período.
 */
export function PhoneSheet({
  s,
  profile,
  onChange,
  onClose,
}: {
  s: CampaignState;
  profile: Profile;
  onChange: (s: CampaignState) => void;
  onClose: () => void;
}) {
  const [answered, setAnswered] = useState<Answered[]>([]);
  const fill = (t: string) => fillText(t, profile.name, profile.address);
  const pending = inbox(s);
  const reply = (id: string, i: number) => {
    const m = pending.find(x => x.message.id === id)!;
    const r = answerMessage(s, id, i);
    onChange(r.state);
    setAnswered(a => [
      ...a,
      {
        id,
        sender: r.sender,
        lines: m.message.lines,
        reply: m.message.replies[i].label,
        then: r.then,
        delta: r.after - r.before,
      },
    ]);
  };
  const Head = ({ sender }: { sender: string }) => (
    <header className='phonehead'>
      <img src={faceOf(sender)} alt='' />
      <b>{duelistData(sender).name}</b>
    </header>
  );
  return (
    <Modal title='Celular' onClose={onClose} className='phonesheet'>
      {pending.length === 0 && answered.length === 0 && <p className='phoneempty'>Nenhuma mensagem hoje.</p>}
      {answered.map(a => (
        <section key={a.id} className='phonemsg cut'>
          <Head sender={a.sender} />
          {a.lines.map((l, i) => (
            <p key={i} className='bubble them'>
              {fill(l)}
            </p>
          ))}
          <p className='bubble me'>{fill(a.reply)}</p>
          <p className='bubble them'>{fill(a.then)}</p>
          {a.delta !== 0 && (
            <span className={`phonedelta num ${a.delta > 0 ? 'up' : 'down'}`}>
              {a.delta > 0 ? `+${a.delta}` : a.delta}
            </span>
          )}
        </section>
      ))}
      {pending.map(({ sender, message }) => (
        <section key={message.id} className='phonemsg cut'>
          <Head sender={sender} />
          {message.lines.map((l, i) => (
            <p key={i} className='bubble them'>
              {fill(l)}
            </p>
          ))}
          <div className='phonereplies'>
            {message.replies.map((r, i) => (
              <button key={i} className='hud-btn secondary' onClick={() => reply(message.id, i)}>
                {fill(r.label)}
              </button>
            ))}
          </div>
        </section>
      ))}
      <button className='hud-btn danger' onClick={onClose}>
        Fechar
      </button>
    </Modal>
  );
}
