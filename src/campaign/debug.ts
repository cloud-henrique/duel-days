/**
 * Atalhos de conferência (só em dev ou com `?debug=1`): `?campaign=<preset>` muda a campanha ao abrir, como os argumentos
 * `-campaignBondCheck` e `-campaignLastEvening` do nativo.
 * - `last-evening`: noite do dia 30, com a Tea com 4 eventos e o Joey com 2: o próximo duelo encerra.
 * - `bond`: cada duelista num ponto do laço (Tristan com o 1º evento aberto, Tea com a resposta do 3º pendente, Joey
 *   com o 4º aberto).
 * - `boss`: os 4 comuns vencidos (o Yugi aparece) no dia 6, com 900 DP.
 * - `tier2`: dia 8, Tier 2 aberto (Tier 1 vencido inteiro), com 1500 DP.
 * - `pegasus`: dia 10 com os 5 comuns do Tier 2 vencidos (o Pegasus aparece).
 * - `tier3`: dia 15, Tier 3 aberto (Tiers 1 e 2 vencidos inteiros), com 2000 DP.
 * - `kaiba`: dia 18 com os 4 comuns do Tier 3 vencidos (o Kaiba aparece).
 * - `tier4` (change tier4-finais): dia 23, Tier 4 aberto (Tiers 1 a 3 vencidos inteiros), com 3000 DP.
 * - `yamimarik`: dia 26 com os 4 comuns do Tier 4 vencidos (o Yami Marik aparece).
 * - `final`: dia 27 com o Yami Marik vencido (o Yami Yugi aparece) e o Joey com 5 eventos de laço (a cena de campeão
 *   dele toca na primeira vitória sobre o Yami Yugi).
 * - `shop`: dia 4 do Tier 1 com 6000 DP (dá para a caixa) e os 3 pacotes ganhos, para conferir a loja.
 * - `all-cards`: a coleção com 3 cópias de cada carta da base (`poolIds`), para medir a grade do editor cheia.
 * - `bond-late` (change lacos-ate-o-fim): dia 15 (Tier 3); o Joey com 5 eventos e a resposta do 5º pendente, o 6º
 *   pronto para abrir; a Tea com o 6º aberto. O `last-evening` traz uma resposta lembrada da Tea.
 * - `speed-check` (change speed-duel): deck ativo de 20 com Polimerização + materiais (Flame Swordsman no Extra), Umi e
 *   cartas que banem (D.D. Warrior Lady, Soul Release, Bottomless Trap Hole), para conferir Fusão, Campo e banimento.
 * - `passeio` (change tempo-e-passeios): dia 8, Tier 2 aberto (os amigos do Tier 1 ficam no mapa em todo período),
 *   2000 DP; o Tristan com o 1º evento respondido (o pedido do manual valendo, ainda não visto) e a Téa com o 3º
 *   respondido (o pedido do vovô valendo, já visto).
 * - `rivais` (change lacos-dos-rivais): dia 23, Tier 4 aberto; a Mai com o 1º evento aberto e o Kaiba com o 1º
 *   respondido (o pedido do Mokuba valendo, ainda não visto).
 * - `mensagens` (change cenas-e-mensagens): dia 9 de manhã, Tier 2 aberto e a cena dele ainda não vista; 2 corações
 *   com o Joey e 1 com a Téa, e as duas mensagens deles na caixa do dia.
 * - `legacy-v1`: grava a campanha como versão 1 (a de antes do Speed Duel) e o app recarrega: o `migrate` a descarta.
 */
import { TIERS } from './data/types';
import { clone, newCampaign, type CampaignState } from './state';

export function debugPreset(name: string, s0: CampaignState | null, poolIds: readonly number[] = []): CampaignState | null {
  const s = clone(s0 ?? newCampaign(12345));
  const beatAll = () => { for (const k of ['tristan', 'tea', 'joey', 'bakura']) s.victories[k] = Math.max(s.victories[k] ?? 0, 1); };
  /** Abre o Tier `n`: cada duelista dos tiers anteriores vencido uma vez, chefes no dia atual. */
  const openThrough = (n: number) => {
    for (const t of TIERS.filter((t) => t.number < n)) {
      for (const d of t.duelists) s.victories[d.key] = Math.max(s.victories[d.key] ?? 0, 1);
      if (!s.defeatedBosses.includes(t.number)) s.defeatedBosses.push(t.number);
      s.bossDefeatedOn = { ...s.bossDefeatedOn, [t.number]: s.bossDefeatedOn?.[t.number] ?? s.day };
    }
    // As cenas de grupo dos tiers abertos pelo atalho contam como vistas (change cenas-e-mensagens): o mapa abre direto.
    const seen = new Set((s.tierScenesSeen ?? []).map((x) => x.tier));
    for (let tier = 2; tier <= n; tier++) if (!seen.has(tier)) s.tierScenesSeen = [...(s.tierScenesSeen ?? []), { tier, closest: null }];
  };
  switch (name) {
    case 'last-evening':
      Object.assign(s, { day: 30, period: 2, dp: 1200 });
      beatAll();
      s.met = ['tristan', 'tea', 'joey', 'bakura'];
      Object.assign(s.affinity, { tea: 400, joey: 200 });
      Object.assign(s.bondEventsDone, { tea: 4, joey: 2 });
      s.bondPicks = { ...s.bondPicks, tea: { 1: 0, 2: 0, 3: 0, 4: 0 }, joey: { 1: 0, 2: 0 } }; // a do 2º tem lembrança no epílogo
      return s;
    case 'bond':
      beatAll();
      s.met = ['tristan', 'tea', 'joey', 'bakura'];
      Object.assign(s.affinity, { tristan: 100, tea: 300, joey: 400, bakura: 210 });
      Object.assign(s.bondEventsDone, { tea: 3, joey: 3 });
      s.bondPicks = { ...s.bondPicks, tea: { 1: 0, 2: 0 }, joey: { 1: 0, 2: 0, 3: 0 } };
      s.requestsDone = { ...s.requestsDone, tea: [2], joey: [2, 4] };
      return s;
    case 'boss':
      beatAll();
      Object.assign(s, { day: 6, dp: 900, concluded: false });
      return s;
    case 'tier2':
      // Tier 2 aberto (Tier 1 vencido inteiro no dia 8), com DP para a loja.
      Object.assign(s, { day: 8, period: 0, dp: 1500, concluded: false });
      openThrough(2);
      return s;
    case 'pegasus':
      // Os 5 comuns do Tier 2 vencidos: o Pegasus no mapa.
      Object.assign(s, { day: 10, period: 0, dp: 1500, concluded: false });
      openThrough(2);
      for (const k of ['weevil', 'rex', 'mako', 'keith', 'mai']) s.victories[k] = Math.max(s.victories[k] ?? 0, 1);
      return s;
    case 'tier3':
      // Tier 3 aberto (Tiers 1 e 2 vencidos inteiros no dia 15), com DP para a loja.
      Object.assign(s, { day: 15, period: 0, dp: 2000, concluded: false });
      openThrough(3);
      return s;
    case 'kaiba':
      // Os 4 comuns do Tier 3 vencidos: o Kaiba no mapa.
      Object.assign(s, { day: 18, period: 0, dp: 2000, concluded: false });
      openThrough(3);
      for (const k of ['espa', 'rarehunter', 'arkana', 'strings']) s.victories[k] = Math.max(s.victories[k] ?? 0, 1);
      return s;
    case 'tier4':
      Object.assign(s, { day: 23, period: 0, dp: 3000, concluded: false });
      openThrough(4);
      return s;
    case 'yamimarik':
    case 'final': {
      Object.assign(s, { day: name === 'final' ? 27 : 26, period: 0, dp: 3000, concluded: false });
      openThrough(4);
      const t4 = TIERS.find((t) => t.number === 4)!;
      for (const d of t4.duelists.filter((d) => !d.isBoss && !d.isFinal)) s.victories[d.key] = Math.max(s.victories[d.key] ?? 0, 1);
      if (name === 'final') {
        const boss = t4.duelists.find((d) => d.isBoss)!;
        s.victories[boss.key] = Math.max(s.victories[boss.key] ?? 0, 1);
        if (!s.defeatedBosses.includes(4)) s.defeatedBosses.push(4);
        s.bossDefeatedOn = { ...s.bossDefeatedOn, 4: s.bossDefeatedOn?.[4] ?? s.day };
        s.met = [...new Set([...s.met, 'tristan', 'tea', 'joey', 'bakura'])];
        Object.assign(s.affinity, { joey: 500 });
        Object.assign(s.bondEventsDone, { joey: 5 });
        s.bondPicksFrom = { ...s.bondPicksFrom, joey: 5 };
      }
      return s;
    }
    case 'shop':
      Object.assign(s, { day: 4, period: 0, dp: 6000, concluded: false, unopenedPacks: ['lob', 'lob', 'lob'] });
      return s;
    case 'bond-late':
      Object.assign(s, { day: 15, period: 0, dp: 2000, concluded: false });
      openThrough(3);
      s.met = ['tristan', 'tea', 'joey', 'bakura'];
      Object.assign(s.victories, { joey: 6, tea: 6 });
      Object.assign(s.affinity, { joey: 600, tea: 600 });
      Object.assign(s.bondEventsDone, { joey: 5, tea: 5 });
      s.bondPicks = { ...s.bondPicks, joey: { 1: 0, 2: 0, 3: 0, 4: 0 }, tea: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } };
      s.bondPicksFrom = { ...s.bondPicksFrom, joey: 0, tea: 0 };
      return s;
    case 'speed-check': {
      const deck = [[24094653, 3], [34460851, 3], [44287299, 3], [22702055, 3], [7572887, 3], [5758500, 2], [29401950, 3]]
        .flatMap(([id, n]) => Array<number>(n).fill(id));
      const extra = [45231177, 45231177];
      for (const id of [...deck, ...extra]) s.collection[String(id)] = (s.collection[String(id)] ?? 0) + 1;
      s.decks = [...s.decks.filter((d) => d.id !== 'speed-check'), { id: 'speed-check', name: 'Conferência Speed', main: deck, extra }];
      s.activeDeck = 'speed-check';
      return s;
    }
    case 'passeio':
      Object.assign(s, { day: 8, period: 0, dp: 2000, concluded: false });
      openThrough(2);
      s.met = [...new Set([...s.met, 'tristan', 'tea', 'joey', 'bakura', 'yugi'])];
      Object.assign(s.affinity, { tristan: 200, tea: 380 });
      Object.assign(s.bondEventsDone, { tristan: 1, tea: 3 });
      s.bondPicks = { ...s.bondPicks, tristan: { 1: 0 }, tea: { 1: 0, 2: 0, 3: 0 } };
      s.bondPicksFrom = { ...s.bondPicksFrom, tristan: 0, tea: 0 };
      s.requestsDone = { ...s.requestsDone, tea: [2] };
      s.requestsSeen = { ...s.requestsSeen, tea: [2, 4] };
      return s;
    case 'rivais':
      Object.assign(s, { day: 23, period: 0, dp: 2000, concluded: false });
      openThrough(4);
      s.met = [...new Set([...s.met, 'tristan', 'tea', 'joey', 'bakura', 'yugi', 'mai', 'kaiba'])];
      Object.assign(s.affinity, { mai: 100, kaiba: 200 });
      Object.assign(s.bondEventsDone, { kaiba: 1 });
      s.bondPicks = { ...s.bondPicks, kaiba: { 1: 0 } };
      s.bondPicksFrom = { ...s.bondPicksFrom, mai: 0, kaiba: 0 };
      return s;
    case 'mensagens':
      Object.assign(s, { day: 9, period: 0, dp: 1500, concluded: false });
      openThrough(2);
      s.met = [...new Set([...s.met, 'tristan', 'tea', 'joey', 'bakura', 'yugi'])];
      Object.assign(s.affinity, { joey: 200, tea: 100 });
      Object.assign(s.bondEventsDone, { joey: 1 });
      s.bondPicks = { ...s.bondPicks, joey: { 1: 0 } };
      s.bondPicksFrom = { ...s.bondPicksFrom, joey: 0, tea: 0 };
      s.tierScenesSeen = (s.tierScenesSeen ?? []).filter((t) => t.tier !== 2);
      s.messagesRead = (s.messagesRead ?? []).filter((id) => id !== 'joey-1' && id !== 'tea-1');
      s.inbox = { day: 9, ids: ['joey-1', 'tea-1'] };
      return s;
    case 'legacy-v1':
      return { ...s, version: 1 } as unknown as CampaignState;
    case 'all-cards':
      for (const id of poolIds) s.collection[String(id)] = 3;
      return s;
    default:
      return null;
  }
}
