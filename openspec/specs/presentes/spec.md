# presentes Specification

## Purpose
Define o presente que o jogador compra com DP e entrega a um duelista com laço (os amigos do Tier 1, a Mai e o Kaiba) no encontro: o catálogo e os preços, o
limite de um por amigo por dia, os gostos de presente de cada amigo e o quanto o presente muda a afinidade.

## Requirements

### Requirement: Dar presente

O encontro com um duelista que tem laço SHALL oferecer "Dar presente", que abre o catálogo com o preço de cada presente
em DP. Escolher um presente SHALL descontar o preço do DP e entregar na hora, com a reação do amigo. Dar presente MUST
NOT gastar período. Um presente que custa mais que o DP do jogador SHALL aparecer desabilitado, com quanto falta.

#### Scenario: Presente comprado e entregue

- **WHEN** o jogador tem 500 DP e dá o Kit de tintas (250 DP) ao Bakura
- **THEN** o DP fica em 250, o Bakura reage ao presente e o dia e o período continuam os mesmos

#### Scenario: DP insuficiente

- **WHEN** o jogador tem 80 DP e abre "Dar presente"
- **THEN** todos os presentes aparecem desabilitados, cada um com o DP que falta

### Requirement: Catálogo de presentes

O catálogo SHALL ter 8 presentes: Milk-shake (100 DP), Revista de motos (150), Fita de música (150), Bolo da padaria
(150), Livro de mistério (150), Ingresso de cinema (200), Quebra-cabeça (200) e Kit de tintas (250). Com um pedido de
item em aberto com aquele amigo, o item do pedido SHALL aparecer no topo do catálogo, com o preço dele.

#### Scenario: Item do pedido

- **WHEN** o Tristan pediu o kit do carburador e o jogador abre "Dar presente" com ele
- **THEN** o kit do carburador aparece no topo, marcado como pedido, antes dos 8 presentes

### Requirement: Um presente por dia

O jogador SHALL poder dar um presente por amigo por dia. Depois do presente, "Dar presente" SHALL ficar desabilitado com
esse amigo até o dia seguinte. O item de um pedido MUST NOT contar para esse limite.

#### Scenario: Segundo presente no mesmo dia

- **WHEN** o jogador deu um Milk-shake ao Joey na manhã do dia 5 e o encontra de novo à tarde
- **THEN** "Dar presente" aparece desabilitado ("volte amanhã")

### Requirement: Gostos de presente

Cada amigo SHALL adorar 2 presentes e não curtir 1, sempre os mesmos. Os outros SHALL valer "tanto faz". O presente SHALL
mudar a afinidade pelo gosto: adora +30, tanto faz +10, não curte −10, respeitando o teto e o piso dos corações. A
reação SHALL mostrar o "+N" ou "−N" ao lado dos corações.

#### Scenario: Presente adorado

- **WHEN** o jogador dá a Fita de música à Téa, que adora
- **THEN** a afinidade sobe 30 (até o teto) e a Téa agradece animada
