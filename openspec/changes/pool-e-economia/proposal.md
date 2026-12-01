# Proposta

## Why

As coleções da loja são as listas inteiras dos boosters da época (de 60 a 143 cartas cada, 1.963 na base). Num deck de
Speed Duel de 20 a 30 cartas, a maior parte das comuns não entra em deck nenhum: no LOB, 57 das 82 comuns são monstros
Normais fracos, e no MRD são 49. Abrir um pacote vira "4 cartas inúteis e uma rara". Além disso, as cartas repetidas
além de 3 cópias não servem para nada, e quem quer mudar de estilo de jogo depende só da sorte dos pacotes.

## What Changes

- **Coleções curadas para o Speed Duel**: cada uma das 12 coleções vira uma lista enxuta de cerca de 40 cartas,
  escolhida à mão (como as caixas de Speed Duel), com as icônicas da coleção, as que montam decks e as que os decks da
  campanha usam, mantendo a raridade de cada carta no booster original. A lista fica num JSON versionado
  (`colecoes.json`), aplicado pelo `copy_campaign_data.py`. O pacote continua com 4 comuns e 1 carta de raridade
  (70/20/10). Os pacotes de personagem não mudam.
- **Repetidas viram DP**: ao abrir um pacote, cada cópia além do limite (3, ou 1 nas limitadas) vira DP na hora, pela
  raridade: comum 10, rara 30, super 60, ultra 100. A abertura mostra o "+N DP" no lugar da carta e o resumo da
  abertura soma o DP das repetidas. A coleção nunca passa do limite.
- **Decks prontos à venda**: um deck temático de 30 cartas por tier, na loja, liberado com o tier, comprado uma vez só.
  As cartas entram na coleção (as que passarem do limite viram DP) e o deck aparece pronto entre os decks do jogador
  (se houver espaço; senão, só as cartas).
- **Save**: um campo novo opcional (os decks prontos comprados). A versão do save não muda. Cartas que o jogador já tem e
  que saíram das coleções continuam na coleção dele.
- **Revisão do usuário** das listas das coleções e dos decks prontos num `colecoes.md` legível, antes do commit.
- Fora desta change: troca de cartas entre amigos e o duelo online (ficam para o PvP).

## Capabilities

### New Capabilities

- `decks-prontos`: os decks temáticos à venda, um por tier, o preço, a compra única e o deck que aparece pronto.

### Modified Capabilities

- `economia-dp`:
  - o conteúdo do pacote passa a sair da coleção curada;
  - requisito novo: coleções curadas;
  - requisito novo: repetidas viram DP.
- `loja-de-pacotes`:
  - a vitrine ganha a seção "Decks prontos";
  - a abertura mostra as repetidas como DP.

## Impact

- **Dados**: `src/campaign/data/colecoes.json` novo (escrito à mão: as listas curadas por coleção) e
  `src/campaign/data/decks-prontos.json` novo (escrito à mão: os 4 decks, com nome, tier, preço e lista);
  `scripts/copy_campaign_data.py` (filtra o booster pela lista curada); `packs.json` regerado; `data.test.ts`.
- **Modelo** (`src/campaign/`): `packs.ts` (a conversão das repetidas na abertura, pacote e caixa); `structure.ts` novo
  (decks prontos: listagem, bloqueio por tier, compra); `balance.ts` (DP por raridade, preços dos decks); `state.ts`
  (campo opcional).
- **Telas**: `ShopScreen` (seção "Decks prontos"), detalhe do deck pronto (a lista e "Comprar"), `OpeningFlow` (o "+N
  DP" na carta repetida e no resumo).
- **Ferramentas**: `proto/economy-smoke.ts` (tamanho e raridades das coleções curadas, os decks prontos válidos pelo
  `FORMAT`); `proto/story-smoke.ts` (o DP das repetidas no fim de cada tier); script de apoio para montar as listas.
- **Specs**: `decks-prontos` nova; `economia-dp` e `loja-de-pacotes` modificadas.
