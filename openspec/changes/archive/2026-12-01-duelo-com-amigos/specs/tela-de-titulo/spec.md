# Spec Delta

## MODIFIED Requirements

### Requirement: Entradas do título

A tela de título SHALL oferecer:

- **Campanha**, num botão grande. Sem campanha começada, ele diz "Campanha" e começa uma do dia 1. Com uma campanha em
  andamento, ele diz "Continuar", mostra o dia e o período ("Dia 5 · Tarde") e o saldo em DP, e leva ao mapa. Com a
  campanha terminada, leva à tela de fim;
- **Meu deck**, que abre o editor de deck;
- **Duelar com amigos**, que abre a lista dos amigos.

Entradas de recursos que ainda não existem (duelo rápido, histórico) MUST NOT aparecer.

#### Scenario: Jogo em andamento

- **WHEN** o jogador tem uma campanha na tarde do dia 5 com 450 DP e abre o app
- **THEN** o botão principal diz "Continuar", "Dia 5 · Tarde" e "450 DP" e, ao tocar, abre o mapa da campanha

#### Scenario: Sem duelo rápido

- **WHEN** a tela de título é exibida
- **THEN** não há botões de "Duelo rápido" nem de "Histórico"

#### Scenario: Duelar com amigos

- **WHEN** o jogador toca em "Duelar com amigos" no título
- **THEN** abre a lista dos amigos
