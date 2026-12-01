# Tarefas

## 1. Modelo

- [x] 1.1 `BALANCE`: pontos do passeio (+40/+20/−10) e do presente (+30/+10/−10). `state.ts`: os campos opcionais da
      Decisão 6. `data/types.ts`: os tipos do `outings.json` (lugar, presente, gostos, pedido) e o `OUTINGS` importado.
      Verificar: `npx tsc --noEmit`.
- [x] 1.2 `outings.ts`: `openPlaces(s)`, `canGoOut`, `goOut(s, key, place)` (afinidade pelo gosto, `outingsTried`,
      pedido cumprido se for o lugar e o período, `advancePeriod`; devolve as cenas), `canGive`, `giveGift(s, key, gift)`
      (desconta o DP, `lastGiftDay`, `giftsTried`, afinidade; o item do pedido cumpre o pedido sem contar no limite),
      `tasteOf`, `notebook(s, key)`, `activeRequest(s, key)`, `requestPending`/`markRequestSeen`. Verificar:
      `outings.test.ts` com os cenários das specs `passeios` e `presentes` (palco só à noite, gosto e teto, DP insuficiente,
      um presente por dia, item do pedido fora do limite).
- [x] 1.3 `bond.ts`: `openBondEvent` exige o pedido cumprido nos eventos com pedido; `needsAttention` com pedido não visto.
      `encounter.ts`: `greetingScene` toca o `ask` do pedido não visto antes das faixas. Verificar: testes do cenário "Evento
      espera o pedido", "Pedido visto" e "Pedido novo"; os testes de laço existentes passam (os presets e casos que abrem o
      2º e o 4º evento ganham o pedido cumprido).
- [x] 1.4 `debug.ts`: `?campaign=passeio` (Decisão 8). Verificar: `debug.test.ts`.

## 2. Dados e falas

- [x] 2.1 `src/campaign/data/outings.json`: os 8 lugares, os 8 presentes, os gostos da Decisão 3, os 10 pedidos da
      Decisão 5 e as falas (uma cena de passeio por amigo e lugar, uma reação por amigo e presente, `ask` e `done` de cada
      pedido), no tom das falas de laço, sem romance e com o cuidado do tema do Joey. Verificar: `data.test.ts` (todo amigo
      com laço tem 8 cenas, 8 reações, 2 pedidos com evento entre 2 e 4, 2 lugares adorados e 1 não curtido, um lugar adorado
      aberto em cada período; todo lugar com fundo em `public/campaign` quando a pasta existe; falas até 160 caracteres).
- [x] 2.2 Revisão do usuário: `openspec/changes/tempo-e-passeios/falas.md`, legível, amigo por amigo (passeios,
      presentes, pedidos), mandado antes do commit. Verificar: aprovação do usuário, com as correções aplicadas.

## 3. Telas

- [x] 3.1 `EncounterScreen`: a fileira Conversar / Sair com… / Dar presente no celular; as fases `places`, `outing`,
      `gifts` e `giftThen`; o fundo do lugar no passeio; a marca "Pedido" na lista e no catálogo; `onSpent` no fim do
      passeio. `App.tsx`: o passeio leva ao mapa ou ao epílogo e fim, como o duelo. Verificar: `campaign.test.tsx` com o
      menu, o passeio (período gasto) e o presente (DP descontado).
- [x] 3.2 `BondsScreen`: o pedido em aberto e o caderninho (Lugares, Presentes, com o selo do gosto). `campaign.css`
      com tokens de cor dos selos (sem azul solto: `palette.test.ts`). Verificar: teste de render do caderninho do cenário
      "Caderninho".
- [x] 3.3 No navegador, em 375×667 e 390×844 (`?campaign=passeio`): o menu cabe sem rolar, um passeio da Téa (fundo do
      lugar, "+N", período gasto), um presente, o pedido do Tristan visto e cumprido, e o caderninho nos Laços; em 1440×900, o
      menu e a lista de lugares centralizados. Verificar: capturas de tela.

## 4. Conferência

- [x] 4.1 `proto/story-smoke.ts` com passeios, presentes e pedidos (Decisão 8) e `proto/economy-smoke.ts` com
      presentes; `npm test`, `npx tsc --noEmit` e `npx vite build`. Verificar: tudo passa, todos os pedidos cumpridos em
      alguma campanha e o DP no fim de cada tier anotado no `falas.md` para a revisão.
- [x] 4.2 `CLAUDE.md`: o calendário ("só o duelo gasta período" passa a incluir o passeio), o `outings.ts` e o
      `outings.json` (escrito à mão, fora do `copy_campaign_data.py`). Verificar: o trecho lido.

## Workflow follow-up

- Depois do commit e do deploy, arquivar a change (`/opsx:archive`), que leva as specs `passeios` e `presentes` e as
  deltas de `campanha` e `lacos`.
