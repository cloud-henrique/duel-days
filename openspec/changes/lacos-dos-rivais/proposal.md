# Proposta

## Why

Os laços existem só com os 5 amigos do Tier 1. A partir do Reino dos Duelistas, todo personagem novo é só um oponente,
mesmo os que a série transforma em amigos. O usuário escolheu dar laço de amizade a dois rivais: a **Mai** (Tier 2) e o
**Kaiba** (Tier 3). Os dois chegam tarde na campanha, então o arco deles é curto, e reaproveita o que já existe para os
amigos (conversa, passeios, presentes, pedido, caderninho).

## What Changes

- **Laço com a Mai e o Kaiba**, só de amizade, em **3 eventos** cada (3 corações, afinidade de 0 a 300):
  - o 1º evento pede uma vitória contra o rival, como nos amigos (no Kaiba, que é chefe, isso significa vencê-lo uma vez);
  - todo evento termina com uma resposta (2 ou 3 opções, com tom e lembrança, como nos amigos);
  - **1 pedido** por rival, que trava um evento até ser cumprido;
  - a **carta do laço** vem no 3º evento (o último).
- **Histórias de ajuda**, no tom dos amigos e sem romance:
  - **Mai**: diz que amigos são fraqueza e vence com um truque (o perfume nas cartas); o jogador não a expõe, ajuda a
    vencer sem truque e a aceitar ter alguém do lado dela;
  - **Kaiba**: só pensa em vencer o Yugi; o jogador ajuda a procurar o Mokuba (sequestrado durante a Batalha da Cidade) e
    descobre o projeto de parque dele para as crianças do orfanato.
- **Conversa, passeios e presentes** com os dois: 4 temas de conversa, gostos de lugar e de presente próprios, uma cena
  por lugar e uma reação por presente, e o caderninho nos Laços.
- **Saudação de proximidade e de amigo, e epílogo** para cada um. Se um rival tiver mais eventos vencidos que qualquer
  amigo, o epílogo é o dele. A cena de campeão continua sendo só a de um amigo do Tier 1 (ou a genérica).
- **Encontro, mapa e Laços**: corações (3) e o menu completo para os dois; a tela de Laços lista amigos e rivais, cada um
  com a sua quantidade de corações e de eventos.
- **Saves de hoje**: nada a migrar. Quem já venceu a Mai ou o Kaiba começa o laço com eles do zero de afinidade.
- **Falas novas em pt-BR**, escritas por Claude e revisadas pelo usuário num `falas.md` antes do commit.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `lacos`:
  - afinidade, eventos, pedidos e carta do laço passam a valer para os duelistas com laço, não só os amigos do Tier 1;
  - requisito novo: laço com os rivais (Mai e Kaiba, 3 eventos);
  - a tela de Laços lista amigos e rivais.
- `campanha`:
  - o encontro mostra os corações para todo duelista com laço;
  - o epílogo pode ser o de um rival.
- `elenco-tier2`: a Mai ganha laço (exceção ao "sem laço" do Tier 2).
- `elenco-tier3`: o Kaiba ganha laço (exceção ao "sem laço" do Tier 3).

## Impact

- **Modelo** (`src/campaign/`): `bond.ts` (número de eventos e evento da carta por duelista, teto da afinidade por
  duelista; a cena de campeão continua só entre os amigos do Tier 1); `rewards.ts` (carta do laço pelo evento do
  duelista); `balance.ts`; `data/types.ts` (`bondEvents`/`bondGiftEvent` opcionais no `DuelistData`).
- **Dados**: `tiers.json` (Mai e Kaiba com `bond`, `bondGift`, `bondEvents: 3`, `bondGiftEvent: 3`);
  `scripts/copy_campaign_data.py` (lê o `bond` do `tiers.json` em vez de fixar `false` fora do Tier 1);
  `dialogue-tier2.json` e `dialogue-tier3.json` (eventos, conversa, saudações de laço, epílogo); `outings.json` (gostos,
  passeios, presentes e o pedido dos dois); `data.test.ts`.
- **Telas**: `EncounterScreen`, `BondsScreen`, `BondHearts` (quantidade de corações por duelista), `Outro` (o laço no fim
  do duelo).
- **Ferramentas**: `proto/story-smoke.ts` (os dois rivais alcançam todos os eventos, respostas e o pedido); `debug.ts`
  (`?campaign=rivais`).
- **Specs**: `lacos`, `campanha`, `elenco-tier2`, `elenco-tier3`.
