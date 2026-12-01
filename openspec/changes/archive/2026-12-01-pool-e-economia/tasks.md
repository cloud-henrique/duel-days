# Tarefas

## 1. Coleções curadas

- [x] 1.1 `scripts/curate_collections.py`: a proposta de lista de cada coleção pela nota da Decisão 1, gravada como
      rascunho. Verificar: o script roda e mostra, por coleção, o total e as raridades da proposta.
- [x] 1.2 `src/campaign/data/colecoes.json`: as 12 listas ajustadas à mão (35 a 45 cartas, ao menos 1 Ultra, 1 Super e
      8 Raras, as icônicas da coleção). `copy_campaign_data.py` filtra o booster pela lista e para com erro em carta fora do
      booster ou coleção sem lista. Rodar o script. Verificar: `data.test.ts` (tamanho e raridades de cada coleção, pacotes
      de personagem iguais) e `proto/economy-smoke.ts` (70/20/10 no slot).

## 2. Repetidas

- [x] 2.1 `BALANCE.duplicateDP`; `packs.ts` (`open`): a cópia além do limite vira DP (`dp` e `totalDPEarned`), com
      `dupeDP` na puxada. Verificar: `economy.test.ts` com os cenários "Quarta cópia", "Limitada repetida", a 3ª e a 4ª
      cópia no mesmo pacote e a caixa.
- [x] 2.2 `opening.ts` e `OpeningFlow`: o selo "+N DP" na carta repetida e "Repetidas: +N DP" no resumo (pacote e
      caixa). Verificar: teste de render da abertura com uma repetida.

## 3. Decks prontos

- [x] 3.1 `src/campaign/data/decks-prontos.json` com os 4 decks da Decisão 3; `MAX_DECKS` no `game/decks.ts`;
      `structure.ts` (listagem com bloqueio por tier, `buyStructure`); `state.ts` (`structureBought?`). Verificar:
      `structure.test.ts` (bloqueado antes do tier, compra com 2 decks cria o terceiro sem trocar o ativo, com 5 decks só as
      cartas, comprado uma vez, repetidas em DP) e `data.test.ts` (as regras da lista).
- [x] 3.2 Loja: seção "Decks prontos" na vitrine, tela `shop-structure` com a lista agrupada, "Comprar", o aviso dos 5
      decks e o resumo. Verificar: teste de render da vitrine e da compra.
- [x] 3.3 No navegador, em 390×844 e 1440×900 (`?campaign=shop`, origem `127.0.0.1:5180`): o detalhe de um pacote com a
      coleção curada, a abertura de uma caixa com repetidas em DP e a compra de um deck pronto até o deck aparecer no
      editor. Verificar: capturas de tela.

## 4. Conferência e revisão

- [x] 4.1 `proto/economy-smoke.ts` e `proto/story-smoke.ts` (Decisão 5); `npm test`, `npx tsc --noEmit` e
      `npx vite build`. Verificar: tudo passa, com o DP das repetidas por campanha e o DP no fim de cada tier anotados.
- [x] 4.2 Revisão do usuário: `openspec/changes/pool-e-economia/colecoes.md`, legível (cada coleção com as cartas por
      raridade e as que saíram; cada deck pronto com a lista e o tema), com os números dos smokes, mandado antes do commit.
      Verificar: aprovação do usuário, com as correções aplicadas.
- [x] 4.3 `CLAUDE.md`: o `colecoes.json` e o `decks-prontos.json` (escritos à mão), o filtro no `copy_campaign_data.py`,
      as repetidas em DP e o `structure.ts`. Verificar: o trecho lido.

## Workflow follow-up

- Depois do commit e do deploy, arquivar a change (`/opsx:archive`).
