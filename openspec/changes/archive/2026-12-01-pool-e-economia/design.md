# Design

## Context

- **Coleções**: o `copy_campaign_data.py` monta o `packs.json` a partir do `public/data/boosters.json` (as listas TCG
  inteiras, com a raridade de cada carta; só cartas da era, mais o Monster Reborn do `BOOSTER_EXTRA`). São 12 coleções,
  de 60 a 143 cartas, e 5 pacotes de personagem (Tier 1). O `draw` (`packs.ts`) sorteia 4 comuns e 1 de raridade
  (70/20/10), com repetição.
- **Números de hoje**: o LOB tem 82 comuns, 57 delas monstros Normais; o MRD tem 49 Normais entre 100 comuns; só de 5 a
  38 cartas de cada coleção aparecem nos decks dos oponentes.
- **Coleção do jogador**: `addCards` soma cópias sem limite; o editor recusa a 4ª cópia num deck (`maxCopiesOf`: 3, ou 1
  nas `LIMITED`). O sorteio da carta de vitória (`drawCard`) já evita o que o jogador tem 3 vezes.
- **Decks**: até 5 por jogador (`MAX_DECKS`, hoje no `DeckSheet`), cada um `{ id, name, main, extra }`; o deck ativo é
  `activeDeck`. Regras pelo `FORMAT` (20 a 30, Extra até 5).
- **Loja**: `ShopScreen` (vitrine com "Pacotes ganhos", "À venda", "Pacotes de personagem"), `PackDetail`,
  `OpeningFlow` (abertura com o resumo), estado da abertura puro em `opening.ts`. A compra grava antes da encenação.

## Goals / Non-Goals

**Goals:**

- Todo pacote com chance real de trazer cartas jogáveis no Speed Duel.
- Nada desperdiçado: a repetida vira DP.
- Um caminho garantido para um estilo de jogo, sem depender da sorte (o deck pronto).
- Nenhum save perde cartas.

**Non-Goals:**

- Mudar os pacotes de personagem, os preços das coleções, as chances 70/20/10 ou o DP dos duelos.
- Fabricar cartas com pó, trocas entre amigos, PvP.
- Mudar o deck inicial ou os decks dos oponentes.

## Decisions

### 1. Lista curada por coleção (`colecoes.json`)

- Arquivo escrito à mão em `src/campaign/data/colecoes.json`: `{ "<chave>": [{ "id", "name" }, …] }`, de 35 a 45 cartas por
  coleção (o `name` é só para leitura). A raridade vem do booster (não se repete no arquivo).
- O `copy_campaign_data.py` filtra o booster pela lista: carta da lista que não está no booster da coleção (ou sem
  raridade) para o script com erro. Coleção sem lista no arquivo também.
- **Como montar**: um script de apoio (`scripts/curate_collections.py`) propõe a lista de cada coleção a partir do
  booster, com nota por carta: usada nos decks da campanha; monstro de efeito, Magia ou Armadilha; monstro Normal só com
  ATK ≥ 1.600 ou que seja material de Fusão/Ritual da coleção; e fica com as 4 melhores Ultra, as 6 melhores Super e
  as 10 melhores Raras pela nota (manter todas as Ultra e Super deixava só 12 comuns por coleção). A proposta é ajustada
  à mão (as icônicas entram mesmo com nota baixa) e passa pela revisão do usuário no `colecoes.md`.
- **Forma alvo**: cerca de 22 comuns, 10 Raras, 5 Super e 3 Ultra (o que o booster tiver). Com menos comuns, a mesma
  carta comum sai mais vezes, o que as repetidas compensam virando DP.

### 2. Repetidas viram DP

- `BALANCE.duplicateDP = { common: 10, rare: 30, super: 60, ultra: 100 }`.
- No `open` (`packs.ts`): para cada carta, se a coleção já está no limite (`maxCopiesOf`), não soma cópia, soma o DP da
  raridade em `dp` e em `totalDPEarned`, e marca a puxada com `dupeDP`. Vale para pacote, caixa e pacote ganho, na ordem
  das cartas (a 3ª cópia entra; a 4ª, no mesmo pacote, vira DP).
- `Pull` ganha `dupeDP?: number`; `isNew` continua (uma carta não é nova e repetida ao mesmo tempo).
- A carta de vitória (`drawCard`) e a carta do laço não mudam: a de vitória já evita o limite; a do laço é uma por
  laço.
- **Saves**: quem já tem 4 ou mais cópias de uma carta continua com elas; a regra vale só daqui para a frente.

### 3. Decks prontos (`decks-prontos.json` e `structure.ts`)

- Arquivo escrito à mão em `src/campaign/data/decks-prontos.json`:
  `[{ "key", "tier", "name", "theme", "cover": id, "price", "main": [{ "id", "count" }], "extra": [...] }]`.
- **Temas propostos** (as listas saem na implementação e passam pela revisão do usuário):

| Tier | Nome                 | Tema                      | Preço    |
| ---- | -------------------- | ------------------------- | -------- |
| 1    | Fúria do Dragão      | Dragões e apoio a Dragões | 800 DP   |
| 2    | Lâminas da Ilha      | Guerreiros                | 1.000 DP |
| 3    | Magia do Caos        | Magos e Magias            | 1.200 DP |
| 4    | Exército de Máquinas | Máquinas                  | 1.400 DP |

- **Regras da lista**: 30 cartas válidas no `FORMAT`; só cartas da base (podem ser de fora das coleções curadas, como
  os decks estruturais de verdade); nenhuma carta-assinatura de duelista, Deus Egípcio ou carta do laço; limitadas no
  máximo 1. O `economy-smoke` e o `data.test.ts` conferem.
- **Liberação**: à venda a partir do dia em que o tier abre (`tierOpenDay`), sem escalonamento por dia; antes, bloqueado
  com "Tier N" e o motivo, como as coleções.
- **Compra** (`buyStructure`): desconta o preço; põe as cartas pela mesma rotina das repetidas (o que passar do limite
  vira DP, pelo valor da Comum); se `decks.length < MAX_DECKS`, cria `{ id: 'pronto-<chave>', name, main, extra }` sem trocar o
  `activeDeck`; grava a chave em `structureBought?: string[]`. Comprado, a vitrine mostra "Comprado".
- `MAX_DECKS` sai do `DeckSheet` para o `game/decks.ts`, para o modelo usar.

### 4. Telas

- **Vitrine**: seção "Decks prontos" entre "À venda" e "Pacotes de personagem", em capas com a arte da carta de capa
  (`cover`) e o nome, como os pacotes de personagem (desenhadas, sem arquivo novo).
- **Detalhe do deck pronto** (tela `shop-structure` do `App`): nome, tema, a lista agrupada como no editor (os grupos
  do `trunk.ts`), quantas o jogador já tem e "Comprar" com o preço; com 5 decks, o aviso "Só as cartas entram: você já
  tem 5 decks". Depois da compra, um resumo (cartas novas, repetidas em DP, o deck criado) e volta à loja. Sem abertura
  encenada.
- **Abertura de pacote** (`OpeningFlow`, `opening.ts`): a carta repetida vira com o selo "+N DP" no lugar do NOVA; o
  resumo soma "Repetidas: +N DP" (na caixa, de todos os pacotes).

### 5. Ferramentas

- `proto/economy-smoke.ts`: cada coleção curada com 35 a 45 cartas, raridades mínimas e o 70/20/10 do slot; cada deck
  pronto válido pelo `validateDeck` e com as regras da Decisão 3.
- `proto/story-smoke.ts`: a política compra o deck pronto do tier às vezes; mede o DP das repetidas por campanha e o DP
  no fim de cada tier.

## Risks / Trade-offs

- **Coleção menor, mais repetidas** → as repetidas viram DP, que volta para a loja. O smoke mede quanto DP elas rendem.
- **Lista à mão pode tirar uma carta querida** → a revisão do usuário no `colecoes.md`, coleção por coleção, antes do
  commit. As cartas fora da lista continuam na base (carta de vitória, decks prontos).
- **Deck pronto forte demais** → preço alto (perto de 4 a 6 pacotes) e só do tier aberto; a revisão confere o poder.
- **`colecoes.json` e boosters fora de sincronia** (o pipeline regera os boosters) → o script para com erro em vez de
  gerar coleção incompleta.

## Migration Plan

1. Listas (`colecoes.json`) com o script de apoio, `copy_campaign_data.py` e `data.test.ts`.
2. Repetidas no `packs.ts` e na abertura.
3. Decks prontos (dados, `structure.ts`, loja).
4. Smokes, revisão do usuário no `colecoes.md`, commit e deploy. Nenhum save muda; voltar atrás é reverter o commit.

## Open Questions

- As listas finais das coleções e dos decks prontos saem na implementação e passam pela revisão do usuário.
