## ADDED Requirements

### Requirement: Laço com os rivais

A Mai (Tier 2) e o Kaiba (Tier 3) SHALL ter laço de amizade, com 3 eventos e 3 corações (afinidade de 0 a 300). Cada um
SHALL ter conversa, passeios, presentes, 1 pedido, saudação de proximidade e de amigo, epílogo e uma história de ajuda:

- Mai: vencer sem o truque do perfume e aceitar ter alguém do lado dela;
- Kaiba: procurar o Mokuba na Batalha da Cidade e o projeto do parque para as crianças.

#### Scenario: Primeiro evento da Mai

- **WHEN** o jogador já venceu a Mai uma vez e a afinidade com ela chega a 100
- **THEN** a Mai tem "!" no mapa e o encontro oferece o 1º evento dela

#### Scenario: Laço do Kaiba depois da vitória

- **WHEN** o jogador encontra o Kaiba no mapa e ainda não o venceu
- **THEN** o encontro mostra 3 corações vazios, Conversar, Sair com… e Dar presente, e nenhum evento abre até a primeira
  vitória sobre ele

## MODIFIED Requirements

### Requirement: Afinidade em corações

A afinidade SHALL ir em corações de 100: de 0 a 600 nos amigos do Tier 1, de 0 a 300 nos rivais. Ela muda assim:

- duelo comum: vitória +30, derrota ou empate +10;
- conversa: agrada +20, tema ruim −15, Boatos +5;
- passeio: +40/+20/−10; presente: +30/+10/−10 (pelo gosto);
- resposta do evento: pelo tom.

Ela MUST NOT passar do fim do coração do próximo evento nem cair abaixo do começo do atual. O duelo do evento MUST NOT
mudá-la.

#### Scenario: Teto até o evento

- **WHEN** o Tristan tem 95 de afinidade, nenhum evento vencido, e o jogador vence um duelo comum contra ele
- **THEN** a afinidade fica em 100, e não em 125

#### Scenario: Piso do coração

- **WHEN** o Joey tem 105 de afinidade e a conversa cai no tema ruim
- **THEN** a afinidade fica em 100, e não em 90

#### Scenario: Passeio no teto

- **WHEN** a Téa tem 190 de afinidade, 1 evento vencido, e o jogador a leva ao Palco, que ela adora
- **THEN** a afinidade fica em 200, e não em 230

#### Scenario: Teto do rival

- **WHEN** a Mai tem os 3 eventos vencidos e 300 de afinidade, e o jogador vence um duelo comum contra ela
- **THEN** a afinidade continua em 300

### Requirement: Eventos de laço

Cada duelista com laço SHALL ter os seus eventos em ordem (6 nos amigos, 3 nos rivais), cada um aberto quando a
afinidade chega ao fim do coração dele. O 1º SHALL exigir uma vitória contra o duelista; o 5º e o 6º dos amigos, o Tier 2
e o Tier 3 abertos; os com pedido, o pedido cumprido. Com um evento aberto:

- o duelista SHALL ter um "!" no mapa;
- o menu do encontro SHALL mostrar o título do evento como botão principal, mantendo o Duelar comum.

#### Scenario: Evento aberto

- **WHEN** a afinidade com a Tea chega a 100 e o jogador já venceu a Tea uma vez
- **THEN** a Tea aparece com "!" no mapa e o encontro oferece o 1º evento dela

#### Scenario: 5º evento espera o Tier 2

- **WHEN** o Joey tem 500 de afinidade e 4 eventos vencidos no dia 5, ainda no Tier 1
- **THEN** o 5º evento não abre e o Joey não tem "!"; no primeiro dia do Tier 2, o evento abre

#### Scenario: 4º evento sem escolha de rota

- **WHEN** o Bakura tem 3 eventos vencidos, a resposta do 3º dada, o pedido do 4º cumprido e 400 de afinidade
- **THEN** o 4º evento abre, sem nenhuma escolha entre amizade e romance antes

#### Scenario: Evento espera o pedido

- **WHEN** o Tristan tem 1 evento vencido e respondido, 200 de afinidade e o pedido do manual em aberto
- **THEN** o 2º evento não abre; depois do passeio à Escola à tarde, abre

#### Scenario: Fim do arco do rival

- **WHEN** o jogador vence o 3º evento do Kaiba
- **THEN** o laço com o Kaiba está completo: nenhum evento novo abre e o cartão dele nos Laços mostra os 3 eventos

### Requirement: Carta do laço

Vencer o evento da carta SHALL dar a carta do laço do duelista, que entra na coleção. Nos amigos é o 4º evento; nos
rivais, o 3º:

- Tristan: Cyber Commander;
- Tea: Shining Friendship;
- Joey: Flame Swordsman;
- Bakura: Dian Keto the Cure Master;
- Yugi: Mirror Force;
- Mai: Elegant Egotist;
- Kaiba: Enemy Controller.

#### Scenario: Fim da história do Joey

- **WHEN** o jogador vence o duelo do 4º evento do Joey
- **THEN** o Flame Swordsman entra na coleção

#### Scenario: Carta da Mai

- **WHEN** o jogador vence o duelo do 3º evento da Mai
- **THEN** o Elegant Egotist entra na coleção

### Requirement: Tela de Laços

A tela de Laços SHALL listar os duelistas com laço já encontrados (amigos, depois rivais), com os seus corações e
eventos. Cada evento vencido SHALL poder ser revisto, sem duelo e com a resposta escolhida. O cartão SHALL mostrar
também:

- o pedido em aberto, se houver (o que fazer; no de passeio, o lugar e o período);
- o caderninho: o que já foi experimentado, com o gosto (Adora, Tanto faz, Não curte); o resto MUST NOT aparecer.

#### Scenario: Rever evento

- **WHEN** o jogador toca em "Rever" no 1º evento do Tristan
- **THEN** a cena do evento toca de novo, com a resposta escolhida, sem duelo e sem mudar nada no save

#### Scenario: Sem selo de rota

- **WHEN** o jogador abre Laços com a Tea tendo 4 eventos vencidos
- **THEN** o cartão da Tea mostra os corações e os eventos, sem selo de Amizade nem de Romance

#### Scenario: Caderninho

- **WHEN** o jogador levou o Bakura ao Museu e ao Palco e deu a ele um Milk-shake
- **THEN** o caderninho do Bakura mostra Museu (Adora), Palco (Não curte) e Milk-shake (Tanto faz), e nada mais

#### Scenario: Rival nos Laços

- **WHEN** o jogador já encontrou a Mai e abre Laços
- **THEN** o cartão da Mai aparece depois dos amigos, com 3 corações e 3 eventos

### Requirement: Pedido do amigo

Cada duelista com laço SHALL ter pedidos, cada um ligado a um evento dele, que só abre com o pedido cumprido: 2 nos
amigos do Tier 1, 1 nos rivais. O pedido SHALL ser de um destes tipos:

- passear com o duelista num lugar e num período (capacidade `passeios`);
- dar ao duelista um item do pedido, comprado com DP (capacidade `presentes`).

O pedido SHALL valer depois que o evento anterior for vencido e respondido, e cumpri-lo SHALL tocar uma cena curta.

#### Scenario: Pedido de passeio

- **WHEN** o Tristan pediu para procurar o manual da moto na Escola, à tarde, e o jogador sai com ele para a Escola à
  tarde
- **THEN** toca a cena do pedido cumprido, o passeio vale como passeio comum (período gasto e afinidade pelo gosto) e o
  pedido fica cumprido

#### Scenario: Pedido no período errado

- **WHEN** o mesmo pedido está em aberto e o jogador leva o Tristan à Escola de manhã
- **THEN** o passeio é um passeio comum e o pedido continua em aberto

#### Scenario: Pedido de item

- **WHEN** o Tristan pediu o kit do carburador e o jogador o compra e entrega em "Dar presente"
- **THEN** o DP cai o preço do kit, toca a cena do pedido cumprido e o pedido fica cumprido, sem gastar o presente do
  dia

#### Scenario: Pedido do Kaiba

- **WHEN** o jogador respondeu o 1º evento do Kaiba
- **THEN** o pedido de procurar o Mokuba no Cais, à noite, passa a valer, e o 2º evento do Kaiba só abre depois dele
