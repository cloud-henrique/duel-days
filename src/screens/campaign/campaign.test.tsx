// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { CardRecord } from '../../engine/session';
import type { GameData } from '../../data/cards';
import { CAMPAIGN, PACKS } from '../../campaign/data/types';
import { newCampaign, type CampaignState } from '../../campaign/state';
import { ShopScreen } from '../shop/ShopScreen';
import { PackDetail } from '../shop/PackDetail';
import { OpeningFlow } from '../shop/OpeningFlow';
import { StructureDetail } from '../shop/StructureDetail';
import { STRUCTURES } from '../../campaign/structure';
import { packByKey, packStats } from '../../campaign/packs';
import { CollectionScreen } from './CollectionScreen';
import { expressionFor } from './chars';
import { MapScreen } from './MapScreen';
import { StatusScreen } from './StatusScreen';
import { CampaignEnd } from './CampaignEnd';
import { TIERS } from '../../campaign/data/types';
import { EncounterScreen } from './EncounterScreen';
import { MapEntry } from '../../App';
import { BondsScreen } from './BondsScreen';
import { Dialogue, Sprite, StageMemory } from './Dialogue';
import type { CharInfo } from './chars';
import { openTo } from '../../campaign/__testing__/tiers';
import { present } from '../../campaign/map';

afterEach(cleanup);

/** Banco de cartas de mentira com todo id da campanha (monstro normal, nível 4). */
function fakeData(): GameData {
  const ids = new Set<number>();
  CAMPAIGN.starterDeck.main.forEach(e => ids.add(e.id));
  PACKS.forEach(p => p.cards.forEach(c => ids.add(c.id)));
  STRUCTURES.forEach(d => [...d.main, ...d.extra].forEach(e => ids.add(e.id)));
  const cards: Record<string, CardRecord> = {};
  for (const id of ids)
    cards[id] = {
      code: id,
      alias: 0,
      setcodes: [],
      type: 0x11,
      level: 4,
      attribute: 1,
      race: '1',
      attack: 1000,
      defense: 1000,
      lscale: 0,
      rscale: 0,
      link_marker: 0,
      name: `Carta ${id}`,
      desc: '',
    } as unknown as CardRecord;
  return { cards, tiers: {}, poolIds: [...ids] };
}

describe('expressões', () => {
  it('traduz as do nativo e cai para neutral', () => {
    expect(expressionFor(['neutral', 'laugh', 'embarrassed'], 'happy')).toBe('laugh');
    expect(expressionFor(['neutral', 'happy', 'laugh'], 'happy')).toBe('happy');
    expect(expressionFor(['neutral', 'embarrassed'], 'blushing')).toBe('embarrassed');
    // Strings: só `neutral` e `worried`
    expect(expressionFor(['neutral', 'worried'], 'sad')).toBe('worried');
    expect(expressionFor(['neutral', 'worried'], 'angry')).toBe('neutral');
    expect(expressionFor(['neutral', 'sad', 'worried'], 'sad')).toBe('sad');
    expect(expressionFor(['neutral'], 'angry')).toBe('neutral');
  });
});

describe('ShopScreen', () => {
  const base = (extra: Partial<CampaignState> = {}): CampaignState => ({ ...newCampaign(5), ...extra });
  const profile = { name: 'Ana', avatar: 'x', address: 'she' as const };
  const shop = (s: CampaignState, extra: { onChange?: () => void; onPack?: (k: string) => void; onStructure?: (k: string) => void } = {}) =>
    render(
      <ShopScreen
        campaign={s}
        data={fakeData()}
        chars={{}}
        profile={profile}
        onChange={extra.onChange ?? vi.fn()}
        onBack={vi.fn()}
        onPack={extra.onPack ?? vi.fn()}
        onStructure={extra.onStructure ?? vi.fn()}
      />,
    );
  const cell = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) });

  it('balcão com o saldo e a fala, pacotes ganhos, vitrine com os bloqueios', () => {
    shop(base({ day: 2 }));
    expect(screen.getByText('3 pacotes esperando por você.')).toBeTruthy();
    expect(document.querySelector('.shopcounter .speech')).toBeTruthy();
    expect(cell('Spell Ruler').textContent).toContain('Dia 3');
    expect(cell('Labyrinth of Nightmare').textContent).toContain('Tier 2');
    expect(cell('Ferro e Músculo').textContent).toContain('0/5');
  });

  it('sem DP: a capa diz quanto falta; tocar abre o detalhe', () => {
    const onPack = vi.fn();
    shop(base({ dp: 120, unopenedPacks: [] }), { onPack });
    expect(cell('Legend of Blue Eyes').textContent).toContain('faltam 30 DP');
    fireEvent.click(cell('Legend of Blue Eyes'));
    expect(onPack).toHaveBeenCalledWith('lob');
  });

  it('bloqueado só balança e mostra o motivo', () => {
    const onPack = vi.fn();
    shop(base({ day: 2, unopenedPacks: [] }), { onPack });
    fireEvent.click(cell('Spell Ruler'));
    expect(onPack).not.toHaveBeenCalled();
    expect(screen.getByRole('status').textContent).toContain('Chega à loja no dia 3');
  });

  it('abrir um pacote ganho: rasgar, revelar tudo e pronto', () => {
    const onChange = vi.fn();
    shop(base(), { onChange });
    fireEvent.click(screen.getByRole('button', { name: /Abrir pacote grátis/ }));
    expect(onChange.mock.calls[0][0].unopenedPacks).toHaveLength(2);
    expect(screen.getByText('Toque no pacote para abrir')).toBeTruthy();
  });
});

describe('PackDetail', () => {
  const profile = { name: 'Ana', avatar: 'x', address: 'she' as const };
  const detail = (s: CampaignState, onChange = vi.fn()) =>
    render(
      <PackDetail
        packKey='lob'
        campaign={s}
        data={fakeData()}
        chars={{}}
        profile={profile}
        onChange={onChange}
        onBack={vi.fn()}
      />,
    );

  it('mostra o progresso e as cartas que faltam apagadas', () => {
    const s = newCampaign(5);
    detail(s);
    const st = packStats(s, packByKey('lob')!);
    expect(screen.getByText(`${st.owned} de ${st.total} cartas`)).toBeTruthy();
    expect(document.querySelectorAll('.packcards .cell')).toHaveLength(st.total);
    expect(document.querySelectorAll('.packcards .cell.missing')).toHaveLength(st.total - st.owned);
  });

  it('sem DP: "faltam" e não compra', () => {
    const onChange = vi.fn();
    detail({ ...newCampaign(5), dp: 60 }, onChange);
    fireEvent.click(screen.getByRole('button', { name: /Comprar 1 pacote/ }));
    expect(screen.getByRole('button', { name: /Comprar 1 pacote/ }).textContent).toContain('faltam 90 DP');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('comprar desconta e abre o pacote', () => {
    const onChange = vi.fn();
    detail({ ...newCampaign(5), dp: 500 }, onChange);
    fireEvent.click(screen.getByRole('button', { name: /Comprar 1 pacote/ }));
    expect(onChange.mock.calls[0][0].dp).toBe(350);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir o pacote' }));
  });

  it('a caixa pede confirmação; cancelar não gasta', () => {
    const onChange = vi.fn();
    detail({ ...newCampaign(5), dp: 5000 }, onChange);
    fireEvent.click(screen.getByRole('button', { name: /Caixa · 20 pacotes/ }));
    expect(screen.getByText('Comprar a caixa?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByText('Comprar a caixa?')).toBeNull();
  });
});

describe('CollectionScreen', () => {
  it('totais e cada cópia uma miniatura; o zoom não põe no deck', () => {
    const s = newCampaign(5);
    const total = Object.values(s.collection).reduce((a, n) => a + n, 0);
    const { container } = render(<CollectionScreen s={s} data={fakeData()} onBack={vi.fn()} />);
    expect(container.querySelector('.colltotals')!.textContent).toContain(
      `${Object.keys(s.collection).length}Cartas diferentes`,
    );
    expect(container.querySelector('.colltotals')!.textContent).toContain(`${total}No total`);
    fireEvent.click(container.querySelector('.trunkgrid .cell')!);
    expect(screen.queryByRole('button', { name: /Pôr no deck/ })).toBeNull();
  });
});

describe('MapScreen', () => {
  const noop = () => {};
  const props = { onShop: noop, onDecks: noop, onCollection: noop, onBonds: noop, onStatus: noop, onTitle: noop,
    profile: { name: 'Ana', avatar: 'x', address: 'she' as const }, onChange: noop };

  it('só as cabeças, sem nome de lugar; tocar numa cabeça vai direto ao encontro', () => {
    const s = newCampaign(5);
    const here = present(s);
    const onMeet = vi.fn();
    render(<MapScreen s={s} onMeet={onMeet} {...props} />);
    expect(document.querySelectorAll('.pinhead')).toHaveLength(here.length);
    expect(screen.queryByText('Fliperama')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: `Encontrar ${here[0].name}` }));
    expect(onMeet).toHaveBeenCalledWith(here[0].key);
  });

  it('chefe com a moldura dourada (sem coroa); a loja fica no atalho de baixo', () => {
    const s = { ...newCampaign(5), victories: { tristan: 1, tea: 1, joey: 1, bakura: 1 } };
    const onShop = vi.fn();
    render(<MapScreen s={s} onMeet={vi.fn()} {...props} onShop={onShop} />);
    expect(document.querySelector('.pinhead.boss')).toBeTruthy();
    expect(document.querySelector('.pinhead.boss svg')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Loja/ }));
    expect(onShop).toHaveBeenCalled();
  });

  it('Coleção na barra; Status pelas Opções do menu', () => {
    const onCollection = vi.fn(),
      onStatus = vi.fn();
    render(
      <MapScreen s={newCampaign(5)} onMeet={vi.fn()} {...props} onCollection={onCollection} onStatus={onStatus} />,
    );
    expect(screen.queryByRole('button', { name: /^Status$/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Coleção/ }));
    expect(onCollection).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    fireEvent.click(screen.getByRole('button', { name: /Status da campanha/ }));
    expect(onStatus).toHaveBeenCalled();
  });
});

describe('EncounterScreen sem laço', () => {
  const profile = { name: 'Ana', avatar: 'x', address: 'she' as const };
  it('Rex (Tier 2): cena da ilha, sem corações nem Conversar; depois da saudação, Duelar e Voltar', () => {
    const s = { ...newCampaign(5), day: 9 };
    render(
      <EncounterScreen
        s={s}
        duelist='rex'
        chars={{}}
        profile={profile}
        onChange={vi.fn()}
        onDuel={vi.fn()}
        onSpent={vi.fn()}
        onLeave={vi.fn()}
      />,
    );
    expect(screen.getByText('Reino dos Duelistas')).toBeTruthy();
    expect(document.querySelector('.scene-hearts')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Pular/ }));
    expect(screen.queryByRole('button', { name: /Conversar/ })).toBeNull();
    expect(screen.getByRole('button', { name: /Duelar/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Voltar ao mapa/ })).toBeTruthy();
  });
});

describe('EncounterScreen: passeios e presentes (change tempo-e-passeios)', () => {
  const profile = { name: 'Ana', avatar: 'x', address: 'she' as const };
  const friendDay = (extra: Partial<CampaignState> = {}) => {
    const open = openTo(2);
    return { ...newCampaign(5), ...open, day: 8, period: 0 as const, dp: 500, ...extra };
  };
  const mount = (s: CampaignState, onChange = vi.fn(), onSpent = vi.fn()) =>
    render(<EncounterScreen s={s} duelist='bakura' chars={{}} profile={profile} onChange={onChange} onDuel={vi.fn()}
      onLeave={vi.fn()} onSpent={onSpent} />);

  it('o menu tem a fileira Conversar / Sair com… / Dar presente', () => {
    mount(friendDay());
    fireEvent.click(screen.getByRole('button', { name: /Pular/ }));
    const row = document.querySelector('.menurow')!;
    expect(within(row as HTMLElement).getAllByRole('button').map(b => b.textContent?.trim())).toEqual(['Conversar', 'Sair com…', 'Dar presente']);
  });

  it('passeio: a lista de lugares abertos, a cena com o fundo do lugar e o período gasto', () => {
    const onChange = vi.fn(), onSpent = vi.fn();
    mount(friendDay(), onChange, onSpent);
    fireEvent.click(screen.getByRole('button', { name: /Pular/ }));
    fireEvent.click(screen.getByRole('button', { name: /Sair com/ }));
    expect(screen.queryByRole('button', { name: /^Palco/ })).toBeNull(); // só à noite
    fireEvent.click(screen.getByRole('button', { name: /^Museu/ }));
    const saved = onChange.mock.calls[0][0] as CampaignState;
    expect(saved.period).toBe(1);
    expect(saved.affinity.bakura).toBe(40);
    expect(document.querySelector('.heartsdelta.up')?.textContent).toBe('+40');
    expect(screen.getByText('Museu')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Pular/ }));
    expect(onSpent).toHaveBeenCalled();
  });

  it('presente: o preço em DP, o DP descontado e a reação', () => {
    const onChange = vi.fn();
    mount(friendDay(), onChange);
    fireEvent.click(screen.getByRole('button', { name: /Pular/ }));
    fireEvent.click(screen.getByRole('button', { name: /Dar presente/ }));
    fireEvent.click(screen.getByRole('button', { name: /Kit de tintas/ }));
    const saved = onChange.mock.calls[0][0] as CampaignState;
    expect(saved.dp).toBe(250);
    expect(saved.period).toBe(0);
    expect(document.querySelector('.heartsdelta.up')?.textContent).toBe('+30');
  });
});

describe('BondsScreen: caderninho e pedido (change tempo-e-passeios)', () => {
  it('mostra só o experimentado, com o gosto, e o pedido em aberto', () => {
    const s = {
      ...newCampaign(5), met: ['bakura', 'tristan'],
      outingsTried: { bakura: ['palco', 'museu'] }, giftsTried: { bakura: ['milkshake'] },
      bondEventsDone: { tristan: 1 }, victories: { tristan: 1 }, affinity: { tristan: 150 }, bondPicks: { tristan: { 1: 0 } },
    };
    render(<BondsScreen s={s} onBack={vi.fn()} onReview={vi.fn()} />);
    const card = (name: string) => screen.getByText(name).closest('section')!;
    const bakura = within(card('Bakura'));
    expect(bakura.getByText('Museu').closest('li')?.textContent).toContain('Adora');
    expect(bakura.getByText('Palco').closest('li')?.textContent).toContain('Não curte');
    expect(bakura.getByText('Milk-shake').closest('li')?.textContent).toContain('Tanto faz');
    expect(bakura.queryByText('Parque')).toBeNull();
    expect(within(card('Tristan')).getByText(/manual da moto/)).toBeTruthy();
  });
});

describe('rivais com laço (change lacos-dos-rivais)', () => {
  const profile = { name: 'Ana', avatar: 'x', address: 'she' as const };
  it('a Mai: 3 corações no encontro, menu completo, e o cartão nos Laços com 3 eventos', () => {
    const open = openTo(4);
    const s = { ...newCampaign(5), ...open, day: 23, met: ['mai'], affinity: { mai: 100 } };
    render(<EncounterScreen s={s} duelist='mai' chars={{}} profile={profile} onChange={vi.fn()} onDuel={vi.fn()}
      onLeave={vi.fn()} onSpent={vi.fn()} />);
    expect(screen.getByRole('img', { name: /1 de 3 corações/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Pular/ }));
    expect(screen.getByRole('button', { name: /Sair com/ })).toBeTruthy();
    cleanup();
    render(<BondsScreen s={s} onBack={vi.fn()} onReview={vi.fn()} />);
    const card = within(screen.getByText('Mai Valentine').closest('section')!);
    expect(card.getByRole('img', { name: /de 3 corações/ })).toBeTruthy();
    expect(card.getAllByRole('listitem').filter(li => /^\d\./.test(li.textContent ?? '') || li.textContent?.includes('???'))).toHaveLength(3);
  });
});

describe('pedido novo no encontro', () => {
  it('a cena do pedido toca na saudação e o pedido fica visto (o "!" some)', () => {
    const open = openTo(2);
    const s = { ...newCampaign(5), ...open, day: 8, affinity: { tristan: 200 }, bondEventsDone: { tristan: 1 },
      bondPicks: { tristan: { 1: 0 } }, victories: { ...open.victories, tristan: 2 } };
    const onChange = vi.fn();
    render(<EncounterScreen s={s} duelist='tristan' chars={{}} profile={{ name: 'Ana', avatar: 'x', address: 'she' }}
      onChange={onChange} onDuel={vi.fn()} onLeave={vi.fn()} onSpent={vi.fn()} />);
    expect(screen.getByText(/manual/)).toBeTruthy();
    expect((onChange.mock.calls[0][0] as CampaignState).requestsSeen?.tristan).toEqual([2]);
  });
});

describe('cenas de grupo e celular (change cenas-e-mensagens)', () => {
  const noop = () => {};
  const profile = { name: 'Ana', avatar: 'x', address: 'she' as const };
  const tier2 = (extra: Partial<CampaignState> = {}) => {
    const open = openTo(2);
    return { ...newCampaign(5), ...open, day: 9, met: ['tristan', 'tea', 'joey', 'bakura', 'yugi'], tierScenesSeen: [], ...extra };
  };

  it('a entrada do mapa toca a cena do Tier 2 uma vez e marca como vista', () => {
    const onChange = vi.fn(), onScene = vi.fn();
    const { rerender } = render(<MapEntry s={tier2()} onChange={onChange} onScene={onScene}><p>mapa</p></MapEntry>);
    expect(onScene).toHaveBeenCalledWith(2, null);
    const saved = onChange.mock.calls.at(-1)![0] as CampaignState;
    expect(saved.tierScenesSeen).toEqual([{ tier: 2, closest: null }]);
    rerender(<MapEntry s={saved} onChange={onChange} onScene={onScene}><p>mapa</p></MapEntry>);
    expect(screen.getByText('mapa')).toBeTruthy();
    expect(onScene).toHaveBeenCalledTimes(1);
  });

  it('o celular: o número no cabeçalho, responder grava e baixa o número', () => {
    const s = tier2({ tierScenesSeen: [{ tier: 2, closest: null }], affinity: { joey: 150 }, bondEventsDone: { joey: 1 },
      inbox: { day: 9, ids: ['joey-1', 'tea-1'] } });
    const onChange = vi.fn();
    const { rerender } = render(<MapScreen s={s} profile={profile} onChange={onChange} onMeet={vi.fn()} onShop={noop} onDecks={noop}
      onCollection={noop} onBonds={noop} onStatus={noop} onTitle={noop} />);
    fireEvent.click(screen.getByRole('button', { name: /Celular: 2 mensagens/ }));
    fireEvent.click(screen.getByRole('button', { name: /Bora! Hoje eu levo as fichas/ }));
    const saved = onChange.mock.calls[0][0] as CampaignState;
    expect(saved.messagesRead).toEqual(['joey-1']);
    expect(saved.affinity.joey).toBe(160);
    rerender(<MapScreen s={saved} profile={profile} onChange={onChange} onMeet={vi.fn()} onShop={noop} onDecks={noop}
      onCollection={noop} onBonds={noop} onStatus={noop} onTitle={noop} />);
    expect(screen.getByRole('button', { name: /Celular: 1 mensagem$/ })).toBeTruthy();
    expect(screen.getByText(/Você é demais! Te espero lá/)).toBeTruthy();
  });

  it('sem mensagens, o celular avisa', () => {
    render(<MapScreen s={tier2({ tierScenesSeen: [{ tier: 2, closest: null }] })} profile={profile} onChange={noop} onMeet={vi.fn()}
      onShop={noop} onDecks={noop} onCollection={noop} onBonds={noop} onStatus={noop} onTitle={noop} />);
    fireEvent.click(screen.getByRole('button', { name: /^Celular$/ }));
    expect(screen.getByText('Nenhuma mensagem hoje.')).toBeTruthy();
  });

  it('o Status revê as cenas já vistas', () => {
    const onTierScene = vi.fn();
    render(<StatusScreen s={tier2({ tierScenesSeen: [{ tier: 2, closest: 'joey' }] })} onBack={noop} onRestart={noop} onTierScene={onTierScene} />);
    fireEvent.click(screen.getByRole('button', { name: /Rever: Reino dos Duelistas/ }));
    expect(onTierScene).toHaveBeenCalledWith(2);
  });
});

describe('EncounterScreen: resposta no fim do evento (change lacos-ate-o-fim)', () => {
  const profile = { name: 'Ana', avatar: 'x', address: 'she' as const };
  it('depois da cena do evento vencido, as opções; escolher grava, mostra o "+20" e volta ao mapa', () => {
    const s = { ...newCampaign(5), affinity: { tea: 100 }, victories: { tea: 1 }, bondEventsDone: { tea: 1 } };
    const onChange = vi.fn(),
      onLeave = vi.fn();
    const { rerender } = render(
      <EncounterScreen
        s={s}
        duelist='tea'
        chars={{}}
        profile={profile}
        afterDuel={[{ speaker: 'tea', expression: 'happy', text: 'Fim do evento.' }]}
        onChange={onChange}
        onDuel={vi.fn()}
        onSpent={vi.fn()}
        onLeave={onLeave}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Pular/ }));
    const good = screen.getByRole('button', { name: /dois segredos/ });
    fireEvent.click(good);
    const saved = onChange.mock.calls[0][0] as CampaignState;
    expect(saved.bondPicks?.tea?.[1]).toBe(0);
    expect(saved.affinity.tea).toBe(120);
    rerender(
      <EncounterScreen
        s={saved}
        duelist='tea'
        chars={{}}
        profile={profile}
        afterDuel={[]}
        onChange={onChange}
        onDuel={vi.fn()}
        onSpent={vi.fn()}
        onLeave={onLeave}
      />,
    );
    expect(document.querySelector('.heartsdelta.up')?.textContent).toBe('+20');
    fireEvent.click(screen.getByRole('button', { name: /Pular/ }));
    expect(onLeave).toHaveBeenCalled();
  });

  it('resposta pendente (app fechado): o menu oferece a escolha de novo', () => {
    const s = {
      ...newCampaign(5),
      affinity: { joey: 200 },
      victories: { joey: 2 },
      bondEventsDone: { joey: 2 },
      bondPicks: { joey: { 1: 0 } },
    };
    render(
      <EncounterScreen
        s={s}
        duelist='joey'
        chars={{}}
        profile={profile}
        onChange={vi.fn()}
        onDuel={vi.fn()}
        onSpent={vi.fn()}
        onLeave={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Pular/ }));
    fireEvent.click(screen.getByRole('button', { name: /O torneio do fliperama/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Avançar' })); // a última fala do evento, de novo
    expect(screen.getByRole('button', { name: /turno a mais/ })).toBeTruthy();
  });
});

describe('Dialogue: mudança de afinidade', () => {
  const profile = { name: 'Ana', avatar: 'x', address: 'she' as const };
  const stage = { bg: 'none', period: 'morning' as const, duelist: 'tea' };
  it('mostra o "+20" ao lado dos corações e, no fim da fala, volta sem botão de continuar', () => {
    const onDone = vi.fn();
    render(
      <Dialogue
        scene={[{ speaker: 'tea', expression: 'happy', text: 'Oi!' }]}
        stage={stage}
        chars={{}}
        profile={profile}
        top={{ title: 'Rua', hearts: 1.2, heartsDelta: 20 }}
        onDone={onDone}
      />,
    );
    expect(document.querySelector('.scene-hearts-wrap .heartsdelta.up')?.textContent).toBe('+20');
    expect(screen.queryByText(/de afinidade/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Avançar' }));
    expect(onDone).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: /Continuar/ })).toBeNull();
  });

  it('vários falantes (cena de campeão): a placa e a cor seguem quem fala, e o jogador continua com o nome dele', () => {
    const scene = [
      { speaker: 'yamiyugi', expression: 'happy' as const, text: 'Parabéns.' },
      { speaker: 'joey', expression: 'happy' as const, text: 'Eu sabia!' },
      { speaker: 'player', expression: 'happy' as const, text: 'Valeu!' },
    ];
    render(
      <Dialogue
        scene={scene}
        stage={{ ...stage, duelist: 'yamiyugi' }}
        chars={{}}
        profile={profile}
        onDone={vi.fn()}
      />,
    );
    const plate = () => document.querySelector('.nameplate')?.textContent;
    expect(plate()).toBe('');
    fireEvent.click(screen.getByRole('button', { name: 'Avançar' }));
    expect(plate()).toBe('Joey');
    fireEvent.click(screen.getByRole('button', { name: 'Avançar' }));
    expect(plate()).toBe('Ana');
  });

  it('sem mudança, nada ao lado dos corações', () => {
    render(
      <Dialogue
        scene={[]}
        stage={stage}
        chars={{}}
        profile={profile}
        top={{ title: 'Rua', hearts: 1, heartsDelta: 0 }}
        onDone={vi.fn()}
      >
        <p>menu</p>
      </Dialogue>,
    );
    expect(document.querySelector('.heartsdelta')).toBeNull();
  });
});

describe('palco: entrada esmaecendo só na primeira aparição (change sprites-esmaecer)', () => {
  // O happy-dom não carrega imagens: aqui toda imagem "carrega" na hora seguinte, e o personagem fica pronto.
  class LoadingImage {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    set src(_v: string) {
      setTimeout(() => this.onload?.(), 0);
    }
  }
  const rex: CharInfo = {
    id: 'rex_raptor',
    name: 'Rex',
    body: { w: 760, h: 800 },
    face: { x: 260, y: 120, w: 240, h: 240 },
    expressions: ['neutral', 'happy'],
  };
  const profile = { name: 'Ana', avatar: 'x', address: 'she' as const };
  const actor = () => document.querySelector('.actor') as HTMLElement | null;
  const shown = () => waitFor(() => expect(actor()?.classList.contains('loading')).toBe(false));

  it('sem memória, todo personagem entra', async () => {
    vi.stubGlobal('Image', LoadingImage);
    render(<Sprite c={rex} expr='neutral' side='solo' lit />);
    await shown();
    expect(actor()?.classList.contains('enter')).toBe(true);
    vi.unstubAllGlobals();
  });

  it('com memória, quem já apareceu não entra de novo; a troca de expressão só troca o rosto', async () => {
    vi.stubGlobal('Image', LoadingImage);
    const first = render(
      <StageMemory>
        <Sprite c={rex} expr='neutral' side='solo' lit />
      </StageMemory>,
    );
    await shown();
    expect(actor()?.classList.contains('enter')).toBe(true);
    const el = actor();
    first.rerender(
      <StageMemory>
        <Sprite c={rex} expr='happy' side='solo' lit />
      </StageMemory>,
    );
    await waitFor(() => expect(actor()?.querySelector('img.face')?.getAttribute('src')).toMatch(/happy\.webp$/));
    expect(actor()).toBe(el); // o mesmo elemento: nada desmontou nem animou de novo
    first.unmount();
    // Uma memória compartilhada entre duas montagens (como duas fases do encontro).
    const Both = ({ phase }: { phase: number }) => (
      <StageMemory>
        {phase === 1 ? (
          <div key='a'>
            <Sprite c={rex} expr='neutral' side='solo' lit />
          </div>
        ) : (
          <p key='b'>
            <Sprite c={rex} expr='happy' side='solo' lit />
          </p>
        )}
      </StageMemory>
    );
    const r = render(<Both phase={1} />);
    await shown();
    r.rerender(<Both phase={2} />);
    // Já monta visível, com o último rosto (em cache): nem piscada escondido, nem entrada.
    expect(actor()?.classList.contains('loading')).toBe(false);
    expect(actor()?.querySelector('img.face')?.getAttribute('src')).toMatch(/neutral\.webp$/);
    expect(actor()?.classList.contains('enter')).toBe(false);
    await waitFor(() => expect(actor()?.querySelector('img.face')?.getAttribute('src')).toMatch(/happy\.webp$/));
    vi.unstubAllGlobals();
  });

  it('encontro: da saudação para a fala de antes do duelo, o duelista não entra de novo', async () => {
    vi.stubGlobal('Image', LoadingImage);
    const s = { ...newCampaign(5), day: 9, ...openTo(2) };
    render(
      <StageMemory>
        <EncounterScreen
          s={s}
          duelist='rex'
          chars={{ rex_raptor: rex }}
          profile={profile}
          onChange={vi.fn()}
          onDuel={vi.fn()}
          onSpent={vi.fn()}
          onLeave={vi.fn()}
        />
      </StageMemory>,
    );
    await shown();
    expect(actor()?.classList.contains('enter')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: /Pular/ }));
    const before = actor();
    fireEvent.click(screen.getByRole('button', { name: /Duelar/ }));
    await shown();
    expect(actor()).not.toBe(before); // a fase nova montou outro palco...
    expect(actor()?.classList.contains('enter')).toBe(false); // ...mas sem a entrada
    vi.unstubAllGlobals();
  });
});

describe('duelo final e campeão (change tier4-finais)', () => {
  const noop = () => {};
  /** Tier 4 com o Yami Marik vencido no dia 26 (o Yami Yugi liberado). */
  const finalOpen = (extra: Partial<CampaignState> = {}): CampaignState => ({
    ...newCampaign(5),
    day: 26,
    victories: Object.fromEntries(TIERS.flatMap(t => t.duelists.filter(d => !d.isFinal).map(d => [d.key, 1]))),
    defeatedBosses: [1, 2, 3, 4],
    bossDefeatedOn: { 1: 5, 2: 12, 3: 20, 4: 26 },
    ...extra,
  });

  it('mapa: o Yami Yugi com a moldura de chefe e o cabeçalho com "4/4" e o final, sem aviso de atualização', () => {
    render(
      <MapScreen
        s={finalOpen()}
        profile={{ name: 'Ana', avatar: 'x', address: 'she' }}
        onChange={noop}
        onMeet={vi.fn()}
        onShop={noop}
        onDecks={noop}
        onCollection={noop}
        onBonds={noop}
        onStatus={noop}
        onTitle={noop}
      />,
    );
    expect(screen.getByRole('button', { name: 'Encontrar Yami Yugi' }).className).toContain('boss');
    const line = document.querySelector('.tierline')!.textContent!;
    expect(line).toContain('4/4');
    expect(line).toContain('Final · vença Yami Yugi');
    expect(line).not.toContain('atualização');
  });

  it('status: "Final · vença" antes; depois, o título e "Rever cena de campeão"', () => {
    const { unmount } = render(<StatusScreen s={finalOpen()} onBack={noop} onRestart={noop} onChampion={noop} />);
    expect(screen.getByText('Final · vença Yami Yugi')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Rever cena de campeão/ })).toBeNull();
    unmount();
    const onChampion = vi.fn();
    render(
      <StatusScreen
        s={finalOpen({ champion: { day: 27, scene: 'joey' } })}
        onBack={noop}
        onRestart={noop}
        onChampion={onChampion}
      />,
    );
    expect(screen.getByText('Campeão da Batalha da Cidade · dia 27')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Rever cena de campeão/ }));
    expect(onChampion).toHaveBeenCalled();
  });

  it('tela de fim: "Rever cena de campeão" só com o título', () => {
    const props = { onEpilogue: noop, onCollection: noop, onRestart: noop, onTitle: noop };
    const { unmount } = render(<CampaignEnd s={{ ...finalOpen(), concluded: true }} {...props} onChampion={noop} />);
    expect(screen.queryByRole('button', { name: /Rever cena de campeão/ })).toBeNull();
    unmount();
    const onChampion = vi.fn();
    render(
      <CampaignEnd
        s={{ ...finalOpen({ champion: { day: 27, scene: 'generic' } }), concluded: true }}
        {...props}
        onChampion={onChampion}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Rever cena de campeão/ }));
    expect(onChampion).toHaveBeenCalled();
  });
});

describe('OpeningFlow: repetidas em DP (change pool-e-economia)', () => {
  const pulls = [
    { id: 1, rarity: 'common' as const, isNew: true },
    { id: 2, rarity: 'common' as const, isNew: false, dupeDP: 10 },
    { id: 3, rarity: 'common' as const, isNew: false },
    { id: 4, rarity: 'common' as const, isNew: false },
    { id: 5, rarity: 'super' as const, isNew: false, dupeDP: 60 },
  ];
  const cards = fakeData().cards;

  it('um pacote: a repetida mostra "+N DP" no lugar do NOVA e o rodapé soma as repetidas', async () => {
    render(<OpeningFlow openings={[{ packKey: 'lob', pulls }]} packName='LOB' cards={cards} reduced onDone={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir o pacote' }));
    await waitFor(() => screen.getByRole('button', { name: /Revelar tudo/ }));
    fireEvent.click(screen.getByRole('button', { name: /Revelar tudo/ }));
    const badges = [...document.querySelectorAll('.revealcard .nova')].map(e => e.textContent);
    expect(badges).toEqual(['NOVA', '+10DP', '+60DP']);
    expect(document.querySelector('.dupesum')?.textContent).toBe('Repetidas: +70DP');
  });

  it('caixa: o resumo soma as repetidas de todos os pacotes', () => {
    const openings = Array.from({ length: 2 }, () => ({ packKey: 'lob', pulls }));
    render(<OpeningFlow openings={openings} packName='LOB' cards={cards} reduced onDone={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Abrir todos/ }));
    expect(screen.getByText('Resumo da caixa')).toBeTruthy();
    expect(document.querySelectorAll('.summarygrid .nova.dupe')).toHaveLength(4);
    expect(screen.getByLabelText('+140 DP')).toBeTruthy();
  });

  it('sem repetidas, sem a linha', () => {
    render(<OpeningFlow openings={[{ packKey: 'lob', pulls: pulls.map(p => ({ ...p, dupeDP: undefined })) }]} packName='LOB' cards={cards} reduced onDone={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Revelar tudo|Abrir o pacote/ }));
    expect(document.querySelector('.dupesum')).toBeNull();
  });
});

describe('decks prontos na loja (change pool-e-economia)', () => {
  const profile = { name: 'Ana', avatar: 'x', address: 'she' as const };
  const base = (extra: Partial<CampaignState> = {}): CampaignState => ({ ...newCampaign(5), unopenedPacks: [], ...extra });
  const t1 = STRUCTURES[0];

  it('vitrine: o do Tier 1 com o preço, o do Tier 2 bloqueado; tocar abre o detalhe', () => {
    const onStructure = vi.fn();
    render(<ShopScreen campaign={base({ dp: 900 })} data={fakeData()} chars={{}} profile={profile} onChange={vi.fn()} onBack={vi.fn()}
      onPack={vi.fn()} onStructure={onStructure} />);
    expect(screen.getByText('Decks prontos')).toBeTruthy();
    const cell = screen.getByRole('button', { name: new RegExp(`^${t1.name}`) });
    expect(cell.textContent).toContain('800');
    expect(screen.getByRole('button', { name: new RegExp(`^${STRUCTURES[1].name}, bloqueado`) }).textContent).toContain('Tier 2');
    fireEvent.click(cell);
    expect(onStructure).toHaveBeenCalledWith(t1.key);
  });

  const detail = (s: CampaignState, onChange = vi.fn(), onBack = vi.fn()) =>
    render(<StructureDetail deckKey={t1.key} campaign={s} data={fakeData()} chars={{}} profile={profile} onChange={onChange} onBack={onBack} />);

  it('detalhe: a lista agrupada e comprar cria o deck, com o resumo', () => {
    const onChange = vi.fn(), onBack = vi.fn();
    detail(base({ dp: 1000 }), onChange, onBack);
    expect(screen.getByText('Cartas do deck')).toBeTruthy();
    expect(document.querySelectorAll('.structgroup .cell')).toHaveLength(30);
    fireEvent.click(screen.getByRole('button', { name: /Comprar o deck/ }));
    const saved: CampaignState = onChange.mock.calls[0][0];
    expect(saved.decks.map(d => d.id)).toContain(`pronto-${t1.key}`);
    expect(saved.dp).toBeLessThanOrEqual(1000 - 800 + 300);
    expect(screen.getByText('Deck pronto comprado!')).toBeTruthy();
    expect(screen.getByText(/já está no Meu deck/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Voltar à loja/ }));
    expect(onBack).toHaveBeenCalled();
  });

  it('com 5 decks, o aviso de que só as cartas entram', () => {
    const s = base({ dp: 1000 });
    for (let i = 2; i <= 5; i++) s.decks.push({ id: `d${i}`, name: `D${i}`, main: [], extra: [] });
    detail(s);
    expect(screen.getByText(/Só as cartas entram: você já tem 5 decks/)).toBeTruthy();
  });

  it('comprado: sem botão de compra', () => {
    detail(base({ dp: 1000, structureBought: [t1.key] }));
    expect(screen.queryByRole('button', { name: /Comprar o deck/ })).toBeNull();
    expect(screen.getByText('Você já comprou este deck.')).toBeTruthy();
  });
});
