# decks-prontos Specification

## Purpose
Define os decks prontos à venda na loja: um deck temático de 30 cartas por tier, o preço, quando aparece, a compra única
e o que acontece com as cartas e com o deck depois da compra.

## Requirements

### Requirement: Um deck pronto por tier

A loja SHALL vender 4 decks prontos, um por tier, cada um com um tema e 30 cartas válidas no formato Speed Duel (com o
Extra, se tiver). Cada deck SHALL ficar à venda a partir do dia em que o tier dele abre e, antes disso, aparecer
bloqueado com o tier, como as coleções. Os preços SHALL ser: Tier 1, 800 DP; Tier 2, 1.000 DP; Tier 3, 1.200 DP; Tier 4,
1.400 DP.

#### Scenario: Deck do Tier 2 bloqueado

- **WHEN** o tier atual é o Tier 1
- **THEN** o deck pronto do Tier 2 aparece bloqueado com "Tier 2", e o do Tier 1 está à venda por 800 DP

### Requirement: Compra do deck pronto

Comprar um deck pronto SHALL descontar o preço do DP, pôr as 30 cartas na coleção (as que passarem do limite viram DP,
como nos pacotes) e criar um deck novo com a lista e o nome do deck pronto, se o jogador tiver menos de 5 decks. Com 5
decks, só as cartas entram, e a loja SHALL avisar. Cada deck pronto SHALL poder ser comprado uma vez só por campanha.

#### Scenario: Comprar o deck do Tier 1

- **WHEN** o jogador tem 1.000 DP e 2 decks e compra o deck pronto do Tier 1
- **THEN** o DP fica em 200 (mais o das repetidas), as cartas entram na coleção e o editor mostra um terceiro deck com o
  nome do deck pronto, sem mudar o deck ativo

#### Scenario: Já comprado

- **WHEN** o jogador já comprou o deck pronto do Tier 1
- **THEN** a vitrine mostra o deck com "Comprado", e não deixa comprar de novo

### Requirement: Detalhe do deck pronto

Tocar num deck pronto liberado SHALL abrir o detalhe: o nome, o tema numa frase, a carta de capa, a lista das 30 cartas
agrupada como no editor, quantas o jogador já tem, o preço e "Comprar". Tocar numa carta da lista SHALL abrir o detalhe
da carta.

#### Scenario: Ver antes de comprar

- **WHEN** o jogador abre o deck pronto do Tier 1
- **THEN** a lista das 30 cartas aparece com as que ele já tem marcadas e o botão "Comprar" com o preço
