# passeios Specification

## Purpose
Define o passeio com um duelista com laço (os amigos do Tier 1, a Mai e o Kaiba): o "Sair com…" no encontro, os lugares e os períodos em que abrem, a cena do
passeio, os gostos de lugar de cada amigo e o quanto o passeio muda a afinidade.

## Requirements

### Requirement: Sair com o amigo

O encontro com um duelista que tem laço SHALL oferecer "Sair com…", que abre a lista dos lugares abertos no período
atual. Escolher um lugar SHALL tocar a cena do amigo naquele lugar, com o fundo do lugar, e gastar o período, como um
duelo. O passeio MUST NOT dar DP nem carta. Duelistas sem laço MUST NOT ter "Sair com…".

#### Scenario: Passeio no parque

- **WHEN** o jogador encontra o Joey na manhã do dia 4, toca em "Sair com…" e escolhe o Parque
- **THEN** toca a cena do Joey no parque e, ao voltar ao mapa, é a tarde do dia 4

#### Scenario: Sem laço

- **WHEN** o jogador encontra o Weevil
- **THEN** o menu do encontro não tem "Sair com…"

### Requirement: Lugares e períodos

O passeio SHALL ter 8 lugares: Parque, Museu, Cais, Palco, Loja de Jogos do Vovô, Escola Domino, Praça do Museu e Rua de
Domino. Cada lugar SHALL abrir só nos períodos dele: o Palco só à Noite; a Escola e o Museu só de Manhã e à Tarde; o Cais
só à Tarde e à Noite; os outros em qualquer período. A lista MUST NOT mostrar um lugar fechado no período atual.

#### Scenario: Palco à noite

- **WHEN** o jogador abre "Sair com…" com a Téa à tarde
- **THEN** o Palco não aparece na lista; à noite, aparece

### Requirement: Gostos de lugar

Cada amigo SHALL adorar 2 lugares e não curtir 1, sempre os mesmos, em qualquer campanha. Os outros lugares SHALL valer
"tanto faz". O passeio SHALL mudar a afinidade pelo gosto: adora +40, tanto faz +20, não curte −10, respeitando o teto e
o piso dos corações (capacidade `lacos`).

#### Scenario: Lugar adorado

- **WHEN** o Bakura tem 110 de afinidade, nenhum evento vencido além do 1º, e o jogador o leva ao Museu, que ele adora
- **THEN** a afinidade sobe 40 e fica em 150, e a cena mostra o Bakura feliz no museu

#### Scenario: Lugar que não curte

- **WHEN** o jogador leva o Tristan ao Museu, que ele não curte
- **THEN** a afinidade cai 10 (sem passar do piso do coração atual) e a cena mostra o Tristan entediado

### Requirement: Cena do passeio

Cada amigo SHALL ter uma cena curta (1 a 3 falas) em cada um dos 8 lugares, no tom do gosto dele pelo lugar. A cena
SHALL mostrar o "+N" ou "−N" ao lado dos corações, como a conversa.

#### Scenario: Cena da Téa no palco

- **WHEN** o jogador leva a Téa ao Palco à noite
- **THEN** toca a cena dela no palco, com o fundo do palco e o "+40" ao lado dos corações
