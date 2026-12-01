# Tarefas

## 1. Modelo

- [x] 1.1 `data/types.ts`: `bondEvents?` e `bondGiftEvent?` no `DuelistData`. `bond.ts`: `eventCount(key)` e
      `giftEvent(key)` (padrões do `BALANCE`); o teto da afinidade, o `openBondEvent`, o `hearts` e o `pendingPick` pelo
      tamanho do duelista; o `bondEventTier` só para quem tem 6 eventos; `championScene` só entre os amigos do Tier 1.
      `rewards.ts`: a carta do laço no `giftEvent` do duelista. Verificar: testes com um rival de 3 eventos (teto em 300, 3º
      evento dá a carta, nenhum evento depois do 3º, epílogo de rival, empate fica com o amigo, campeão nunca é rival) e os
      testes de laço existentes passando.
- [x] 1.2 `debug.ts`: `?campaign=rivais` (Decisão 8). Verificar: `debug.test.ts`.

## 2. Dados e falas

- [x] 2.1 `tiers.json` (Mai e Kaiba com `bond`, `bondGift`, `bondEvents: 3`, `bondGiftEvent: 3`) e
      `copy_campaign_data.py` (lê o `bond` e troca o `bondGift` pelo id original). Rodar o script. Verificar: o
      `campaign.json` gerado tem os dois com laço e as cartas certas; `data.test.ts` ajustado (Tier 2 e Tier 3 sem laço, fora
      a Mai e o Kaiba).
- [x] 2.2 Falas no `dialogue-tier2.json` (Mai) e no `dialogue-tier3.json` (Kaiba): 3 eventos com `pick` (com ao menos
      uma lembrança), 4 temas de conversa, `bondGreetings` (`close` e `friendship`) e `epilogue`, seguindo a Decisão 4. No
      `outings.json`: gostos (Decisão 5), 8 passeios, 8 reações e 1 pedido de cada. Rodar o `copy_campaign_data.py`.
      Verificar: `data.test.ts` (todo duelista com laço tem os eventos do tamanho dele, todos com resposta; rivais com 1
      pedido; nenhum romance; falas até 160 caracteres).
- [x] 2.3 Revisão do usuário: `openspec/changes/lacos-dos-rivais/falas.md`, legível, um rival de cada vez, com as cartas
      do laço; mandado antes do commit. Verificar: aprovação do usuário, com as correções aplicadas.

## 3. Telas

- [x] 3.1 `BondHearts` com o `count` do duelista no `EncounterScreen`, no `BondsScreen` e no `Outro`; `BondsScreen` com
      os rivais depois dos amigos e os eventos do tamanho de cada um. Verificar: testes de render (3 corações na Mai, cartão
      dela nos Laços com 3 eventos).
- [x] 3.2 No navegador, em 390×844 (`?campaign=rivais`): o encontro com a Mai (3 corações, menu completo), o 1º evento
      dela até a resposta, o pedido do Kaiba visto e o cartão dos dois nos Laços. Verificar: capturas de tela.

## 4. Conferência

- [x] 4.1 `proto/story-smoke.ts` com os duelistas com laço lidos dos dados (Decisão 8); `npm test`, `npx tsc --noEmit` e
      `npx vite build`. Verificar: tudo passa, os eventos, respostas e pedidos da Mai e do Kaiba alcançados, e em quantas
      campanhas o arco do Kaiba termina anotado no `falas.md`.
- [x] 4.2 `CLAUDE.md`: os laços agora incluem a Mai e o Kaiba (3 eventos, `bondEvents`/`bondGiftEvent` no duelista).
      Verificar: o trecho lido.

## Workflow follow-up

- Depois do commit e do deploy, arquivar a change (`/opsx:archive`).
