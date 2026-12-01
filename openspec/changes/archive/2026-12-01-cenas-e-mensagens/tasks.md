# Tarefas

## 1. Modelo

- [x] 1.1 `state.ts`: `tierScenesSeen?`, `inbox?`, `messagesRead?`. `rng.ts`: `PURPOSE.messages`. `data/types.ts`: os
      tipos do `story.json` e o `STORY` importado. Verificar: `npx tsc --noEmit`.
- [x] 1.2 `story.ts`: `pendingTierScene`, `tierSceneLines` (sem as falas de quem não foi encontrado, com a fala do amigo
      mais próximo), `markTierSceneSeen`; `deliverMessages`, `inbox`, `answerMessage`. Verificar: `story.test.ts` com os
      cenários das specs `cenas-de-grupo` e `mensagens` (uma vez só, amiga mais próxima, sem evento sem fala, duas
      mensagens, sem laço sem mensagem, resposta calorosa +10 no teto, esquecida some, sem repetir).
- [x] 1.3 `src/story/progress.ts`: save sem `tierScenesSeen` ganha os tiers já abertos como vistos. `debug.ts`:
      `?campaign=mensagens` (Decisão 5). Verificar: teste do "Save no Tier 3" e `debug.test.ts`.

## 2. Dados e falas

- [x] 2.1 `src/campaign/data/story.json`: as 3 cenas de grupo (Decisão 2) com as 5 variantes do amigo mais próximo e as
      mensagens (3 `early` e 3 `late` por duelista com laço, 2 respostas cada), no tom dos laços, sem romance. Verificar:
      `data.test.ts` (toda cena com fundo e falas; 5 variantes; 6 mensagens por duelista com laço, ids únicos, uma resposta
      calorosa e uma leve; falas até 160 caracteres nos 3 tratamentos).
- [x] 2.2 Revisão do usuário: `openspec/changes/cenas-e-mensagens/falas.md`, legível (as cenas com cada variante, as
      mensagens por duelista), mandado antes do commit. Verificar: aprovação do usuário, com as correções aplicadas.

## 3. Telas

- [x] 3.1 `App.tsx`: a cena de grupo pendente antes do mapa (marca vista ao começar) e a entrega das mensagens ao abrir o
      mapa. Verificar: teste de render (abrir o mapa com o Tier 2 aberto toca a cena uma vez).
- [x] 3.2 Cabeçalho do mapa com o botão do celular e a bolinha; `PhoneSheet` (mensagens, respostas, "+N", "Nenhuma
      mensagem hoje"); `GAME_ICONS.phone`; Status com "Cenas da turma". Verificar: testes de render do celular (responder
      grava e baixa o número) e do Status.
- [x] 3.3 No navegador, em 390×844 e 1440×900 (`?campaign=mensagens`, origem `127.0.0.1:5180`): a cena do Tier 2, o
      celular com as duas mensagens, uma resposta e o número baixando, e o rever no Status. Verificar: capturas de tela.

## 4. Conferência

- [x] 4.1 `proto/story-smoke.ts` (Decisão 5); `npm test`, `npx tsc --noEmit` e `npx vite build`. Verificar: tudo passa,
      com a média de mensagens respondidas por campanha anotada no `falas.md`.
- [x] 4.2 `CLAUDE.md`: o `story.ts`, o `story.json` (escrito à mão, fora do `copy_campaign_data.py`), o `PhoneSheet` e
      o `?campaign=mensagens`. Verificar: o trecho lido.

## Workflow follow-up

- Aplicar depois da `lacos-dos-rivais`. Depois do commit e do deploy, arquivar (`/opsx:archive`).
