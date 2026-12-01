## ADDED Requirements

### Requirement: Pedido do amigo

Cada amigo do Tier 1 SHALL ter 2 pedidos, cada um ligado a um evento dele, que só abre com o pedido cumprido. O pedido
SHALL ser de um destes tipos:

- passear com o amigo num lugar e num período (capacidade `passeios`);
- dar ao amigo um item do pedido, comprado com DP (capacidade `presentes`).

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

### Requirement: Cena do pedido

Quando um pedido passar a valer, o primeiro encontro com o amigo SHALL tocar a cena do pedido no lugar da saudação, e o
amigo SHALL ter um "!" no mapa até o jogador ver essa cena. Depois, o pedido em aberto SHALL aparecer no cartão do amigo
na tela de Laços e marcado na lista de "Sair com…" ou no catálogo de "Dar presente".

#### Scenario: Pedido visto

- **WHEN** o jogador responde o 1º evento do Tristan e o encontra no período seguinte
- **THEN** a saudação é a cena do pedido do manual; depois dela, o "!" some e o cartão do Tristan nos Laços mostra o
  pedido

## MODIFIED Requirements

### Requirement: Afinidade em corações

Cada duelista do Tier 1 SHALL ter afinidade de 0 a 600, em 6 corações de 100 pontos. Ela SHALL mudar assim:

- duelo comum: vitória +30, derrota ou empate +10, desistência 0;
- conversa: tema que agrada +20, tema ruim −15, Boatos +5;
- passeio: lugar adorado +40, tanto faz +20, não curte −10 (capacidade `passeios`);
- presente: adorado +30, tanto faz +10, não curte −10 (capacidade `presentes`);
- resposta no fim do evento: conforme o tom (ver "Escolha dentro do evento").

A afinidade MUST NOT passar do fim do coração do próximo evento não vencido, nem cair abaixo do começo do coração
atual. O duelo de um evento de laço MUST NOT mudar a afinidade.

#### Scenario: Teto até o evento

- **WHEN** o Tristan tem 95 de afinidade, nenhum evento vencido, e o jogador vence um duelo comum contra ele
- **THEN** a afinidade fica em 100, e não em 125

#### Scenario: Piso do coração

- **WHEN** o Joey tem 105 de afinidade e a conversa cai no tema ruim
- **THEN** a afinidade fica em 100, e não em 90

#### Scenario: Passeio no teto

- **WHEN** a Téa tem 190 de afinidade, 1 evento vencido, e o jogador a leva ao Palco, que ela adora
- **THEN** a afinidade fica em 200, e não em 230

### Requirement: Eventos de laço

Cada duelista SHALL ter 6 eventos, em ordem. O próximo evento SHALL abrir quando a afinidade chegar ao fim do coração
dele (100, 200, 300, 400, 500, 600). O 1º evento SHALL exigir também ao menos uma vitória contra o duelista; o 5º, o
Tier 2 aberto; o 6º, o Tier 3 aberto; os 2 eventos com pedido, o pedido cumprido. Com um evento aberto:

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

### Requirement: Tela de Laços

A tela de Laços SHALL listar os duelistas que o jogador já encontrou, com os 6 corações e os eventos vencidos, sem
rota. Cada evento vencido SHALL poder ser revisto: a cena, sem o duelo e com a resposta que o jogador escolheu. O cartão
de cada amigo SHALL mostrar também:

- o pedido em aberto, se houver (o que fazer e, no de passeio, o lugar e o período);
- o caderninho: os lugares e presentes já experimentados com ele, cada um com o gosto descoberto (Adora, Tanto faz, Não
  curte). O que ainda não foi experimentado MUST NOT aparecer.

#### Scenario: Rever evento

- **WHEN** o jogador toca em "Rever" no 1º evento do Tristan
- **THEN** a cena do evento toca de novo, com a resposta escolhida, sem duelo e sem mudar nada no save

#### Scenario: Sem selo de rota

- **WHEN** o jogador abre Laços com a Tea tendo 4 eventos vencidos
- **THEN** o cartão da Tea mostra os corações e os eventos, sem selo de Amizade nem de Romance

#### Scenario: Caderninho

- **WHEN** o jogador levou o Bakura ao Museu e ao Palco e deu a ele um Milk-shake
- **THEN** o caderninho do Bakura mostra Museu (Adora), Palco (Não curte) e Milk-shake (Tanto faz), e nada mais

### Requirement: Saves com rota

Uma campanha salva com uma rota escolhida (amizade ou romance) SHALL continuar do mesmo ponto, com a mesma afinidade,
os mesmos eventos vencidos, as mesmas respostas e a carta do laço já ganha. Os eventos e o epílogo SHALL ser os da
versão única. O 3º evento vencido antes desta mudança MUST NOT pedir a resposta nova, e um 3º evento vencido com a
escolha de rota ainda pendente MUST NOT travar o 4º.

#### Scenario: Save com romance

- **WHEN** um save tem a Tea com a rota de romance e 4 eventos vencidos
- **THEN** a Tea continua com 4 eventos vencidos, a saudação é a de amiga e o 5º evento é o da versão única

#### Scenario: Escolha de rota pendente

- **WHEN** um save tem o Joey com 3 eventos vencidos e sem rota escolhida
- **THEN** o encontro com o Joey não pede escolha de rota nem a resposta do 3º evento, e o 4º evento abre quando a
  afinidade chegar a 400 e o pedido do 4º (a sala da orientadora) for cumprido
