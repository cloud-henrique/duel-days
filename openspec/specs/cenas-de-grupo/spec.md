# cenas-de-grupo Specification

## Purpose
Define as cenas com os amigos do Tier 1 juntos quando a campanha muda de fase: ao abrir o Tier 2, o 3 e o 4, com uma fala
do amigo de laço mais forte, tocadas uma vez e revistas no Status.

## Requirements

### Requirement: Cena ao abrir um tier

Na primeira vez que o jogador abrir o mapa com o Tier 2, o 3 ou o 4 aberto, SHALL tocar antes do mapa a cena de grupo
daquele tier, com os amigos do Tier 1 que já conheceu, num fundo da fase (Tier 2: Cais; Tier 3: Rua de Domino; Tier 4:
Arena do dirigível). Cada cena MUST tocar uma vez só por campanha.

#### Scenario: Reino dos Duelistas

- **WHEN** o jogador vence o Yugi pela primeira vez, abrindo o Tier 2, e volta ao mapa
- **THEN** toca a cena de grupo do Tier 2 no Cais e, depois dela, o mapa aparece

#### Scenario: Uma vez só

- **WHEN** a cena do Tier 2 já tocou e o jogador abre o mapa de novo
- **THEN** o mapa aparece direto

### Requirement: Fala do amigo mais próximo

A cena de grupo SHALL ter uma fala do amigo do Tier 1 de laço mais forte (mais eventos vencidos; no empate, mais
afinidade; depois, a ordem do conteúdo), em que ele comenta a amizade com o jogador, sem romance. Sem nenhum evento
vencido, a cena SHALL tocar sem essa fala.

#### Scenario: Amiga mais próxima

- **WHEN** a cena do Tier 3 toca com 4 eventos vencidos com a Téa e 2 com o Joey
- **THEN** a cena inclui a fala da Téa sobre a amizade com o jogador

### Requirement: Saves já adiantados

Uma campanha salva antes desta mudança MUST NOT tocar as cenas dos tiers que já estavam abertos; a do próximo tier a
abrir SHALL tocar normalmente.

#### Scenario: Save no Tier 3

- **WHEN** um save no Tier 3 é aberto pela primeira vez depois da atualização
- **THEN** o mapa aparece direto; quando o Tier 4 abrir, a cena do Tier 4 toca

### Requirement: Rever as cenas de grupo

A tela de Status SHALL ter um botão para rever cada cena de grupo que já tocou, com a mesma variante de amigo que tocou.
Rever MUST NOT mudar o save.

#### Scenario: Rever no Status

- **WHEN** o jogador já viu a cena do Tier 2 e toca em "Rever" dela no Status
- **THEN** a cena toca de novo e o jogador volta ao Status
