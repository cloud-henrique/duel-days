# lacos Specification

## Purpose
Define o laço de amizade do jogador com cada duelista da campanha: afinidade em corações, os seis eventos de laço com
duelo obrigatório, em que o jogador ajuda o amigo num problema dele, a resposta no fim de cada evento, a carta do laço e
a tela de Laços.

## Requirements

### Requirement: Afinidade em corações
Cada duelista do Tier 1 SHALL ter afinidade de 0 a 600, em 6 corações de 100 pontos. Ela SHALL mudar assim:
- duelo comum: vitória +30, derrota ou empate +10, desistência 0;
- conversa: tema que agrada +20, tema ruim −15, Boatos +5;
- resposta no fim do evento: conforme o tom (ver "Escolha dentro do evento").

A afinidade MUST NOT passar do fim do coração do próximo evento não vencido, nem cair abaixo do começo do coração
atual. O duelo de um evento de laço MUST NOT mudar a afinidade.

#### Scenario: Teto até o evento
- **WHEN** o Tristan tem 95 de afinidade, nenhum evento vencido, e o jogador vence um duelo comum contra ele
- **THEN** a afinidade fica em 100, e não em 125

#### Scenario: Piso do coração
- **WHEN** o Joey tem 105 de afinidade e a conversa cai no tema ruim
- **THEN** a afinidade fica em 100, e não em 90

### Requirement: Eventos de laço

Cada duelista SHALL ter 6 eventos, em ordem. O próximo evento SHALL abrir quando a afinidade chegar ao fim do coração
dele (100, 200, 300, 400, 500, 600). O 1º evento SHALL exigir também ao menos uma vitória contra o duelista; o 5º, o
Tier 2 aberto; o 6º, o Tier 3 aberto. Com um evento aberto:

- o duelista SHALL ter um "!" no mapa;
- o menu do encontro SHALL mostrar o título do evento como botão principal, mantendo o Duelar comum.

#### Scenario: Evento aberto

- **WHEN** a afinidade com a Tea chega a 100 e o jogador já venceu a Tea uma vez
- **THEN** a Tea aparece com "!" no mapa e o encontro oferece o 1º evento dela

#### Scenario: 5º evento espera o Tier 2

- **WHEN** o Joey tem 500 de afinidade e 4 eventos vencidos no dia 5, ainda no Tier 1
- **THEN** o 5º evento não abre e o Joey não tem "!"; no primeiro dia do Tier 2, o evento abre

#### Scenario: 4º evento sem escolha de rota

- **WHEN** o Bakura tem 3 eventos vencidos, a resposta do 3º dada e 400 de afinidade
- **THEN** o 4º evento abre, sem nenhuma escolha entre amizade e romance antes

### Requirement: Duelo do evento
O evento SHALL ser uma cena no lugar seguida de um duelo que precisa ser vencido. Só a vitória fecha o evento e mostra
a cena de depois. Na derrota, no empate ou na desistência, o evento continua aberto, mas o "!" e o botão do evento somem
até o dia seguinte. O duelo do evento SHALL pagar DP e carta como um duelo comum e gastar o período.

#### Scenario: Derrota no evento
- **WHEN** o jogador perde o duelo do 2º evento do Joey no dia 8
- **THEN** o evento continua aberto, mas só volta a aparecer no dia 9

### Requirement: Carta do laço
Vencer o 4º evento SHALL dar a carta do laço do duelista, que entra na coleção:
- Tristan: Cyber Commander;
- Tea: Shining Friendship;
- Joey: Flame Swordsman;
- Bakura: Dian Keto the Cure Master;
- Yugi: Mirror Force.

#### Scenario: Fim da história do Joey
- **WHEN** o jogador vence o duelo do 4º evento do Joey
- **THEN** o Flame Swordsman entra na coleção

### Requirement: Tela de Laços

A tela de Laços SHALL listar os duelistas que o jogador já encontrou, com os 6 corações e os eventos vencidos, sem
rota. Cada evento vencido SHALL poder ser revisto: a cena, sem o duelo e com a resposta que o jogador escolheu.

#### Scenario: Rever evento

- **WHEN** o jogador toca em "Rever" no 1º evento do Tristan
- **THEN** a cena do evento toca de novo, com a resposta escolhida, sem duelo e sem mudar nada no save

#### Scenario: Sem selo de rota

- **WHEN** o jogador abre Laços com a Tea tendo 4 eventos vencidos
- **THEN** o cartão da Tea mostra os corações e os eventos, sem selo de Amizade nem de Romance

### Requirement: Escolha dentro do evento

Todo evento de laço SHALL terminar com uma escolha de resposta do jogador, com 2 ou 3 opções. Cada opção SHALL ter uma
fala de resposta do duelista e mudar a afinidade conforme o tom: a que combina com o personagem +20, a neutra +5 e a
que destoa −10, respeitando o teto e o piso.

#### Scenario: Responder ao Joey

- **WHEN** o jogador vence o duelo do 1º evento do Joey e escolhe a resposta que combina com ele
- **THEN** o Joey responde com a fala daquela opção, a afinidade sobe 20 (até o teto) e a escolha fica salva

#### Scenario: Resposta no 3º evento

- **WHEN** o jogador vence o duelo do 3º evento da Téa
- **THEN** depois da cena aparece a escolha de resposta, como nos outros eventos, e não a de amizade ou romance

### Requirement: Escolha salva
A escolha dentro do evento SHALL ficar salva. Se o app fechar antes dela, o encontro SHALL oferecer a escolha de novo.
Eventos vencidos antes de a escolha existir no save MUST NOT pedir a escolha depois.

#### Scenario: App fechado antes da escolha
- **WHEN** o app fecha depois da vitória no 2º evento da Téa e antes da resposta
- **THEN** no próximo encontro com a Téa, a escolha do 2º evento aparece de novo

### Requirement: Laços na tela larga
Na tela larga, a tela de Laços SHALL mostrar os cartões dos duelistas em 2 colunas, centralizados com largura máxima.

#### Scenario: Laços no desktop
- **WHEN** o jogador abre Laços numa janela de 1440×900
- **THEN** os cartões dos duelistas aparecem em 2 colunas

### Requirement: Ajudar o amigo

Os laços SHALL ser só de amizade. Os 6 eventos de cada amigo do Tier 1 SHALL contar um problema dele que o jogador
ajuda a resolver ao longo da história, nas cenas de antes e de depois do duelo:

- Tristan: a moto quebrada;
- Téa: o emprego que paga pouco e a viagem a Nova York;
- Joey: a situação em casa, com o pai;
- Bakura: o RPG que ele inventou;
- Yugi: a loja do vovô.

O texto MUST NOT ter declaração, encontro a dois nem qualquer outra fala de romance.

#### Scenario: A moto do Tristan

- **WHEN** o jogador vence os 4 primeiros eventos do Tristan
- **THEN** nas cenas, os dois acharam a peça, consertaram a moto juntos e o Tristan deu a primeira volta com ela

#### Scenario: O Joey em casa

- **WHEN** o jogador vê o 4º evento do Joey
- **THEN** o Joey aceita ajuda e vai com o jogador falar com um adulto de confiança (a orientadora da escola ou a
  assistente social), sem violência em cena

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
  afinidade chegar a 400
