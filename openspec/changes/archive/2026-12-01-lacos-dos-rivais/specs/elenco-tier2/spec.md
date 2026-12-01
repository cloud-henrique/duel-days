## MODIFIED Requirements

### Requirement: Falas curtas

Cada duelista do Tier 2 SHALL ter falas próprias em português: saudação no primeiro encontro e nos seguintes, fala
antes do duelo e falas depois (vitória e derrota do jogador), com o nome e o tratamento do jogador. Fora a Mai, que tem
laço (capacidade `lacos`), os duelistas do Tier 2 MUST NOT ter corações, conversa, eventos de laço nem epílogo; o menu
deles SHALL oferecer só Duelar e Voltar ao mapa.

#### Scenario: Encontro com o Rex

- **WHEN** o jogador encontra o Rex Raptor pela primeira vez
- **THEN** aparece a saudação de primeiro encontro dele, sem corações, e o menu tem Duelar e Voltar ao mapa

#### Scenario: Encontro com a Mai

- **WHEN** o jogador encontra a Mai pela primeira vez
- **THEN** aparece a saudação de primeiro encontro dela, com 3 corações, e o menu tem Conversar, Sair com…, Dar presente,
  Duelar e Voltar ao mapa
