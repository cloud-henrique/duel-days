## MODIFIED Requirements

### Requirement: Saudação conforme o laço

A saudação SHALL seguir o laço: a de amigo depois do 3º evento vencido, senão a de proximidade a partir de 2 corações,
senão a comum. A variante da fala SHALL ser reproduzível pela semente, pelo dia, pelo período e pelo duelista.

#### Scenario: Dois corações

- **WHEN** o jogador encontra a Tea com 210 de afinidade e 2 eventos vencidos
- **THEN** a saudação é uma das falas de proximidade da Tea

#### Scenario: Depois do 3º evento

- **WHEN** o jogador encontra o Bakura com 3 eventos vencidos
- **THEN** a saudação é uma das falas de amigo do Bakura

### Requirement: Epílogo

Quando a campanha terminar, SHALL tocar o epílogo do duelista com mais eventos de laço vencidos (no empate, o de mais
afinidade; depois, a ordem do conteúdo), na versão única, de amizade. Antes da última fala, o epílogo SHALL incluir as
lembranças das escolhas feitas nos eventos com esse duelista, na ordem dos eventos. Sem nenhum evento vencido, não há
epílogo.

#### Scenario: Epílogo com a Tea

- **WHEN** a campanha termina com 4 eventos vencidos com a Tea e 2 com o Joey
- **THEN** toca o epílogo da Tea e depois a tela de fim

#### Scenario: Epílogo de um save com romance

- **WHEN** a campanha termina no epílogo da Tea e o save tinha a rota de romance com ela
- **THEN** toca o mesmo epílogo de amizade de qualquer outro save

#### Scenario: Epílogo lembra uma escolha

- **WHEN** a campanha termina no epílogo do Joey e, no 5º evento dele, o jogador escolheu uma opção com lembrança
- **THEN** a fala dessa lembrança toca no epílogo, antes da última fala do Joey

### Requirement: Save da campanha

O progresso da campanha SHALL ficar salvo no aparelho a cada mudança (período, DP, coleção, deck, pacotes, vitórias,
afinidade, eventos e respostas dos eventos) e sobreviver a fechar o app. Ele SHALL ir também para a conta do jogador
quando houver rede (capacidade `save-na-nuvem`), sem que o jogo espere por isso. Tudo o que é sorteado (quem aparece,
falas, tema ruim, cartas dos pacotes e da vitória) SHALL sair da semente salva, para o mesmo estado dar o mesmo
resultado, também em outro aparelho.

#### Scenario: Save antigo

- **WHEN** um save da história antiga é carregado
- **THEN** o título mostra o mesmo perfil e "Campanha" começa do dia 1

#### Scenario: Campanha do formato anterior

- **WHEN** o app abre com uma campanha salva antes do formato Speed
- **THEN** o título mostra o mesmo perfil, sem "Continuar", e "Campanha" começa do dia 1 com a coleção e o deck iniciais

#### Scenario: Mesmo sorteio em outro aparelho

- **WHEN** o jogador chega à noite do dia 6 no celular, sincroniza e abre o mapa no notebook
- **THEN** o notebook mostra os mesmos duelistas no mapa que o celular mostraria

#### Scenario: Campanha mais nova que o app

- **WHEN** a conta tem uma campanha gravada por uma versão mais nova do jogo e o aparelho abre com a versão antiga
- **THEN** a campanha da conta não é descartada nem trocada, e continua inteira para quando o app atualizar
