## MODIFIED Requirements

### Requirement: Encontro sem laço no Tier 3

Fora o Kaiba, que tem laço (capacidade `lacos`), os duelistas do Tier 3 MUST NOT ter corações, conversa, eventos de
laço nem epílogo; o menu do encontro deles SHALL oferecer só Duelar e Voltar ao mapa.

#### Scenario: Encontro com o Arkana

- **WHEN** o jogador encontra o Arkana pela primeira vez
- **THEN** a cena é o Palco, sem corações, e o menu tem Duelar e Voltar ao mapa

#### Scenario: Encontro com o Kaiba

- **WHEN** o jogador encontra o Kaiba
- **THEN** a cena mostra 3 corações e o menu tem Conversar, Sair com…, Dar presente, Duelar e Voltar ao mapa
