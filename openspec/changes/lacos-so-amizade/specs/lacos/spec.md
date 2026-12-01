## ADDED Requirements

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

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Amizade ou romance

**Reason**: Os laços passam a ser só de amizade, por decisão do usuário.
**Migration**: O 3º evento termina com uma resposta, como os outros. O 4º e o 6º têm uma versão só. Saves com rota
seguem o requisito "Saves com rota".
