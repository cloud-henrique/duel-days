// Percorre a campanha (changes `campanha-dm`, `campanha-tiers` e `tier3-batalha-da-cidade`) pelo modelo puro, sem tela: muitas campanhas de 30 dias com resultados
// sorteados, conversas, eventos de laço e as respostas. Confere que toda cena sai com falas, que todos os eventos e
// respostas de todos os duelistas são alcançados, que o chefe aparece e é vencido e que a campanha termina no dia 30. Conta
// também os tiers abertos (dentro da janela, depois dela ou nunca: só o tier anterior vencido inteiro abre o próximo,
// change `tier-pelo-chefe`), o tier em que cada campanha termina, os chefes de cada tier vencidos, os pacotes-prêmio, quem de cada
// tier novo apareceu e o DP médio no fim da janela de cada tier. No Tier 4 (change tier4-finais), as campanhas que
// venceram o duelo final e qual cena de campeão tocou (a do amigo do epílogo ou a genérica).
// Uso: npx tsx proto/story-smoke.ts [campanhas=200]
import { BALANCE } from '../src/campaign/balance';
import {
  canTalk, championLines, championScene, choosePick, conversationScene, epilogue, eventCount, eventsDone, hasStory, pendingPick, storyDuelists, pickScene, playableEvent, talk, TOPICS,
} from '../src/campaign/bond';
import type { Scene } from '../src/campaign/data/types';
import { greetingScene, preDuelScene } from '../src/campaign/encounter';
import { beginDuel, meet } from '../src/campaign/flow';
import { present } from '../src/campaign/map';
import { openUnopened, buy, canBuy, collectionPacks, dupeTotal } from '../src/campaign/packs';
import { maxCopiesOf } from '../src/game/decks';
import { buyStructure, canBuyStructure, structureListing } from '../src/campaign/structure';
import { applyDuel, type DuelOutcome } from '../src/campaign/rewards';
import { generator, pick, randInt } from '../src/campaign/rng';
import { newCampaign, type CampaignState } from '../src/campaign/state';
import { DIALOGUE, OUTINGS, TIERS } from '../src/campaign/data/types';
import { currentTier, tierCleared, tierOf, tierOpenDay } from '../src/campaign/tiers';
import { activeRequest, markRequestSeen, requestUnseen } from '../src/campaign/bond';
import { canGive, canGoOut, giftOptions, giveGift, goOut, openPlaces, outingRequestAt } from '../src/campaign/outings';
import { answerMessage, closestFriend, deliverMessages, inbox, markTierSceneSeen, pendingTierScene, tierSceneLines, TIER_SCENE_TIERS } from '../src/campaign/story';
import { isTierOpen } from '../src/campaign/tiers';
import { fillText } from '../src/campaign/text';

const N = Number(process.argv[2] ?? 200);
const seen = new Set<string>();
let scenes = 0, bossWins = 0, ended = 0, epilogues = 0, prizes = 0, withMemories = 0, outings = 0, gifts = 0, requestsDone = 0;
/** Dias entre o pedido passar a valer e ser cumprido (change tempo-e-passeios). */
const requestWait: number[] = [];
/** Os tiers com duelistas além do primeiro. */
const LATER = TIERS.slice(1).filter((t) => t.duelists.length);
const LAST = LATER[LATER.length - 1]?.number ?? 1;
const opened = Object.fromEntries(LATER.map((t) => [t.number, { naJanela: 0, depois: 0, nunca: 0 }]));
const finalTier: Record<number, number> = {};
const dpAtEnd: Record<number, number[]> = {};
const dupeDP: number[] = [];
const structures: Record<number, number> = {};
const bossByTier: Record<number, number> = {};
const metLater = new Set<string>();
const champions: Record<string, number> = {};
const arcDone: Record<string, number> = {};
/** Cenas de grupo tocadas por tier e mensagens respondidas (change cenas-e-mensagens). */
const tierScenes: Record<number, number> = {};
let answered = 0;
const fail = (msg: string) => { throw new Error(msg); };
const check = (scene: Scene, where: string) => {
  if (!scene.length) fail(`cena vazia: ${where}`);
  for (const l of scene) if (/[{}]/.test(fillText(l.text, 'Ana', 'she'))) fail(`marcação sobrando em ${where}: ${l.text}`);
  scenes++;
};

for (let n = 0; n < N; n++) {
  const g = generator(777, n);
  let s: CampaignState = newCampaign(1000 + n);
  // Joga bem ou mal conforme a campanha (metade vence quase sempre, metade perde bastante).
  const skill = n % 2 === 0 ? 0.85 : 0.45;
  // Quanto corre atrás do progresso (em vez de rever amigos) até o último tier: alterna entre as campanhas. No último
  // tier, mais tempo com os amigos (os últimos eventos de laço esperam por ele).
  const drive = [0.85, 0.6, 0.4][n % 3];
  // Repetidas em DP (change pool-e-economia): soma das aberturas e dos decks prontos da campanha.
  let dupes = 0;
  while (s.unopenedPacks.length) { const r = openUnopened(s); dupes += dupeTotal([r.opening]); s = r.state; }
  // Quanto passeia em vez de duelar (change tempo-e-passeios): alterna entre as campanhas.
  const outingRate = [0.1, 0.2, 0.3][n % 3];
  const requestSince: Record<string, number> = {};
  let guard = 0;
  while (!s.concluded) {
    if (++guard > 200) fail(`campanha ${n} não terminou`);
    // Abrir o mapa (change cenas-e-mensagens): a caixa do dia e a cena de grupo de um tier que acabou de abrir.
    s = deliverMessages(s);
    for (let t = pendingTierScene(s); t !== null; t = pendingTierScene(s)) {
      check(tierSceneLines(t, closestFriend(s), s.met), `cena do tier ${t}`);
      s = markTierSceneSeen(s, t);
      tierScenes[t] = (tierScenes[t] ?? 0) + 1;
    }
    for (const m of inbox(s)) {
      if (s.messagesRead?.includes(m.message.id)) fail(`mensagem repetida: ${m.message.id}`);
      if (g() < 0.7) {
        const r = answerMessage(s, m.message.id, g() < 0.6 ? 0 : 1);
        if (!r.then) fail(`mensagem sem volta: ${m.message.id}`);
        s = r.state; answered++;
      }
    }
    const here = present(s);
    for (const d of here) metLater.add(d.key);
    // Nenhum tier abre sem o anterior vencido inteiro (comuns e chefe), e ninguém de tier fechado aparece no mapa.
    const cur = currentTier(s);
    for (const t of TIERS) if (t.number < cur.number && !tierCleared(s, t)) fail(`Tier ${cur.number} aberto sem o Tier ${t.number} vencido`);
    for (const d of here) if (tierOf(d.key).number > cur.number) fail(`${d.key} no mapa com o tier ${cur.number}`);
    for (const t of TIERS) if (s.day === t.lastDay && s.period === 2) (dpAtEnd[t.number] ??= []).push(s.dp);
    if (!here.length) fail(`dia ${s.day} período ${s.period}: ninguém no mapa`);
    // Conversa com todo mundo que der (não gasta período).
    for (const d of here) {
      s = meet(s, d.key);
      check(greetingScene(s, d.key), `saudação ${d.key}`);
      // Resposta no fim do evento (change lacos-ate-o-fim): uma opção por sorteio.
      for (let e = pendingPick(s, d.key); e !== null; e = pendingPick(s, d.key)) {
        check(pickScene(s, d.key), `resposta ${d.key} ${e}`);
        const r = choosePick(s, d.key, Math.floor(g() * 3) % 2);
        check(r.then, `resposta ${d.key} ${e}`);
        s = r.state;
        seen.add(`${d.key}:resposta:${e}`);
      }
      // Pedido novo (change tempo-e-passeios): a cena dele no lugar da saudação; o de item, entregue se der.
      const req = activeRequest(s, d.key);
      if (req) requestSince[`${d.key}:${req.event}`] ??= s.day;
      if (requestUnseen(s, d.key)) { check(req!.ask, `pedido ${d.key} ${req!.event}`); s = markRequestSeen(s, d.key); }
      if (req?.kind === 'item' && canGive(s, d.key) && giftOptions(s, d.key).some((o) => o.request && !o.disabled)) {
        const r = giveGift(s, d.key, req.item.key);
        check(r.result.scene, `pedido cumprido ${d.key} ${req.event}`);
        s = r.state; requestsDone++; seen.add(`${d.key}:pedido:${req.event}`);
        requestWait.push(s.day - requestSince[`${d.key}:${req.event}`]);
      }
      // Presente de vez em quando, um dos que der para pagar.
      const affordable = canGive(s, d.key) ? giftOptions(s, d.key).filter((o) => !o.request && !o.disabled) : [];
      if (affordable.length && g() < 0.15) {
        const r = giveGift(s, d.key, affordable[randInt(g, affordable.length)].gift.key);
        check(r.result.scene, `presente ${d.key}`);
        s = r.state; gifts++;
      }
      if (canTalk(s, d.key)) {
        const r = talk(s, d.key, pick(g, TOPICS)!);
        check(conversationScene(d.key, r.result), `conversa ${d.key}`);
        s = r.state;
      }
    }
    // Passeio no lugar e no período de um pedido em aberto, quase sempre; senão, às vezes, um passeio qualquer (gasta o
    // período, como o duelo).
    const forRequest = here.find((d) => canGoOut(s, d.key) && openPlaces(s).some((p) => outingRequestAt(s, d.key, p.key)));
    const friendsHere = here.filter((d) => canGoOut(s, d.key));
    const outingWith = forRequest && g() < 0.85 ? forRequest : friendsHere.length && g() < outingRate ? friendsHere[randInt(g, friendsHere.length)] : null;
    if (outingWith) {
      const places = openPlaces(s);
      const place = places.find((p) => outingRequestAt(s, outingWith.key, p.key)) ?? places[randInt(g, places.length)];
      const req = outingRequestAt(s, outingWith.key, place.key);
      const r = goOut(s, outingWith.key, place.key);
      check(r.result.scene, `passeio ${outingWith.key} ${place.key}`);
      if (req) {
        check(r.result.request ?? [], `pedido cumprido ${outingWith.key} ${req.event}`);
        requestsDone++; seen.add(`${outingWith.key}:pedido:${req.event}`);
        requestWait.push(s.day - (requestSince[`${outingWith.key}:${req.event}`] ?? s.day));
      }
      s = r.state; outings++;
      continue;
    }
    // Um duelo por período: o evento aberto primeiro; senão, quase sempre quem falta vencer no tier atual (o chefe
    // incluso: é quem abre o próximo tier); senão alguém.
    const withEvent = here.find((d) => playableEvent(s, d.key) !== null);
    const missingHere = here.filter((d) => tierOf(d.key) === cur && !(s.victories[d.key] ?? 0));
    const focus = cur.number >= LAST ? 0.3 : drive;
    const friends = here.filter((d) => hasStory(d) && eventsDone(s, d.key) < eventCount(d.key));
    const foe = withEvent ?? (missingHere.length && g() < focus ? missingHere[0]
      : friends.length && g() < 0.5 ? friends[randInt(g, friends.length)] : here[randInt(g, here.length)]);
    const kind = withEvent ? 'bondEvent' : 'regular';
    if (kind === 'bondEvent') seen.add(`${foe.key}:evento:${playableEvent(s, foe.key)}`);
    s = beginDuel(s, foe.key, kind);
    check(preDuelScene(s, foe.key, kind), `antes ${foe.key} ${kind}`);
    const won = g() < skill;
    const o: DuelOutcome = won ? { result: 'win', turns: 4 + randInt(g, 14), lifePoints: randInt(g, 8001) }
      : { result: pick(g, ['lose', 'lose', 'draw', 'forfeit'] as const)!, turns: 3 + randInt(g, 15), lifePoints: 0 };
    const r = applyDuel(s, foe.key, kind, o);
    check(r.after, `depois ${foe.key} ${o.result}`);
    if (r.reward.defeatedBossForFirstTime) { bossWins++; const t = tierOf(foe.key).number; bossByTier[t] = (bossByTier[t] ?? 0) + 1; }
    if (r.reward.prizePack) prizes++;
    if (r.reward.champion) {
      if (s.champion) fail(`campeão duas vezes na campanha ${n}`);
      if (r.reward.champion !== championScene(s)) fail(`cena de campeão ${r.reward.champion} com o laço de ${championScene(s)}`);
      check(championLines(r.reward.champion), `cena de campeão ${r.reward.champion}`);
      champions[r.reward.champion] = (champions[r.reward.champion] ?? 0) + 1;
    }
    s = r.state;
    if (s.pendingDuel) fail('duelo pendente depois do resultado');
    // Às vezes compra o deck pronto do tier (change pool-e-economia); depois, os pacotes que der. Nenhuma compra põe
    // cópia além do limite (a carta de vitória e a do laço seguem a regra antiga).
    const before = { ...s.collection };
    for (const e of structureListing(s)) {
      if (!canBuyStructure(s, e.deck.key) || g() >= 0.15) continue;
      const decks = s.decks.length;
      const r = buyStructure(s, e.deck.key);
      if (r.purchase.deckId && r.state.decks.length !== decks + 1) fail('deck pronto sem deck novo');
      if (r.state.activeDeck !== s.activeDeck) fail('deck pronto trocou o deck ativo');
      dupes += r.purchase.dupeDP; s = r.state; structures[e.deck.tier] = (structures[e.deck.tier] ?? 0) + 1;
    }
    while (s.unopenedPacks.length && !s.concluded) { const r = openUnopened(s); dupes += dupeTotal([r.opening]); s = r.state; }
    for (const p of collectionPacks(s)) if (canBuy(s, p.key) && g() < 0.5) { const r = buy(s, p.key); dupes += dupeTotal([r.opening]); s = r.state; }
    { const over = Object.entries(s.collection).filter(([id, n]) => n > (before[id] ?? 0) && n > maxCopiesOf(Number(id))); if (over.length) fail(`compra passou do limite: ${JSON.stringify(over)}`); }
  }
  dupeDP.push(dupes);
  if (s.day !== BALANCE.days || s.period !== 2) fail(`campanha ${n} terminou no dia ${s.day}`);
  ended++;
  for (const t of LATER) {
    const day = tierOpenDay(s, t.number), o = opened[t.number];
    if (day === null) o.nunca++; else if (day <= TIERS[t.number - 2].lastDay) o.naJanela++; else o.depois++;
  }
  finalTier[currentTier(s).number] = (finalTier[currentTier(s).number] ?? 0) + 1;
  for (const t of TIER_SCENE_TIERS) {
    const times = (s.tierScenesSeen ?? []).filter((x) => x.tier === t).length;
    // O tier que abre no último duelo (noite do dia 30) não tem mapa depois: a cena não toca.
    const expected = isTierOpen(s, t) && tierOpenDay(s, t) !== BALANCE.days ? 1 : 0;
    if (times > 1 || (times !== expected && !(times === 1 && isTierOpen(s, t)))) fail(`campanha ${n}: cena do tier ${t} tocou ${times} vez(es)`);
  }
  for (const d of storyDuelists()) if (eventsDone(s, d.key) >= eventCount(d.key)) arcDone[d.key] = (arcDone[d.key] ?? 0) + 1;
  const ep = epilogue(s);
  if (ep) { check(ep.scene, `epílogo ${ep.duelist.key}`); epilogues++; seen.add(`${ep.duelist.key}:epilogo`); if (ep.scene.length > (DIALOGUE.duelists[ep.duelist.key].epilogue?.length ?? 0)) withMemories++; }
}

// Todo duelista com laço (change lacos-dos-rivais: a Mai e o Kaiba também), cada um com o seu número de eventos.
const keys = storyDuelists().map((d) => d.key);
const missing: string[] = [];
for (const k of keys) {
  for (let e = 1; e <= eventCount(k); e++) if (!seen.has(`${k}:evento:${e}`)) missing.push(`${k} evento ${e}`);
  for (let e = 1; e <= eventCount(k); e++) if (!seen.has(`${k}:resposta:${e}`)) missing.push(`${k} resposta ${e}`);
  for (const r of OUTINGS.friends[k].requests) if (!seen.has(`${k}:pedido:${r.event}`)) missing.push(`${k} pedido ${r.event}`);
}
console.log(`${ended}/${N} campanhas até o dia 30 | ${scenes} cenas | chefe vencido em ${bossWins} | epílogos ${epilogues} (com lembrança: ${withMemories})`);
for (const t of LATER) {
  const o = opened[t.number];
  console.log(`Tier ${t.number} aberto dentro da janela do anterior em ${o.naJanela}, depois dela em ${o.depois}, nunca em ${o.nunca}`);
}
console.log('tier no fim da campanha:', finalTier);
if (!finalTier[LAST]) { console.log(`nenhuma campanha chegou ao Tier ${LAST}`); process.exitCode = 1; }
console.log('chefes vencidos por tier:', bossByTier, `| pacotes-prêmio ${prizes}`);
const finalKey = TIERS.flatMap((t) => t.duelists).find((d) => d.isFinal)?.key;
if (finalKey) {
  const total = Object.values(champions).reduce((a, b) => a + b, 0);
  console.log(`campeões (duelo final vencido): ${total}/${N} | cena de campeão:`, champions);
  if (!total) { console.log('nenhuma campanha venceu o duelo final'); process.exitCode = 1; }
}
const avg = (xs: number[] = []) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : '-');
console.log(`DP das repetidas por campanha: média ${avg(dupeDP)}, mínimo ${Math.min(...dupeDP)}, máximo ${Math.max(...dupeDP)} | decks prontos comprados por tier:`, structures);
console.log('DP médio na noite do último dia de cada tier:', Object.fromEntries(TIERS.map((t) => [`T${t.number} (dia ${t.lastDay})`, avg(dpAtEnd[t.number])])));
const absent = LATER.flatMap((t) => t.duelists.map((d) => d.key)).filter((k) => !metLater.has(k));
if (absent.length) { console.log('dos tiers novos, nunca apareceram:', absent.join(', ')); process.exitCode = 1; }
console.log('laços completos por duelista:', arcDone);
console.log('cenas de grupo tocadas por tier:', tierScenes, `| mensagens respondidas: ${(answered / N).toFixed(1)} por campanha`);
console.log(`passeios ${outings} | presentes ${gifts} | pedidos cumpridos ${requestsDone} (espera média ${avg(requestWait)} dia(s), máxima ${requestWait.length ? Math.max(...requestWait) : '-'})`);
console.log(`eventos, respostas e pedidos alcançados: ${seen.size}`, missing.length ? `| faltam: ${missing.join(', ')}` : '| todos');
if (missing.length) process.exitCode = 1;
