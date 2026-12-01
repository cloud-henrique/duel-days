## MODIFIED Requirements

### Requirement: Encontro

O encontro SHALL mostrar a cena do duelista: o fundo do lugar (no tom do período; sem o arquivo, um degradê), o nome
do lugar no topo, o duelista de corpo inteiro e a saudação, com Pular. Quem tem laço SHALL mostrar os corações. Depois
da saudação, o menu SHALL ter:

- o evento de laço aberto, como botão principal, quando houver;
- Conversar, Sair com… e Dar presente (só com laço; capacidades `passeios` e `presentes`);
- Duelar;
- Voltar ao mapa (sem gastar período).

#### Scenario: Primeiro encontro

- **WHEN** o jogador encontra o Joey pela primeira vez
- **THEN** aparece o Joey na cena dele, com uma saudação comum, e depois o menu com Conversar, Sair com…, Dar presente,
  Duelar e Voltar

#### Scenario: Cena do Tier 2

- **WHEN** o jogador encontra o Pegasus
- **THEN** o fundo é o do castelo do Pegasus, o topo mostra o nome do lugar e o menu tem só Duelar e Voltar

#### Scenario: Rival com laço

- **WHEN** o jogador encontra a Mai
- **THEN** a cena mostra 3 corações e o menu tem Conversar, Sair com…, Dar presente, Duelar e Voltar

#### Scenario: Pular falas

- **WHEN** o jogador toca em "Pular" durante a saudação
- **THEN** o menu do encontro aparece

#### Scenario: Menu em tela larga

- **WHEN** o jogador encontra o Joey numa janela de 1440×900
- **THEN** os botões do menu aparecem lado a lado, quebrando em mais de uma linha se não couberem, e a caixa de fala não
  ocupa a largura toda da tela

#### Scenario: Menu no celular

- **WHEN** o jogador encontra o Joey num viewport de 390×844
- **THEN** o evento (se houver), Duelar e Voltar ao mapa ficam um embaixo do outro, e Conversar, Sair com… e Dar presente
  ficam numa fileira de três botões menores, sem o menu passar da altura da tela

### Requirement: Epílogo

Quando a campanha terminar, SHALL tocar o epílogo do duelista com laço com mais eventos vencidos (amigo ou rival; no
empate, o de mais afinidade; depois, a ordem do conteúdo, com os amigos primeiro), na versão única, de amizade. Antes da
última fala, o epílogo SHALL incluir as lembranças das escolhas feitas nos eventos com esse duelista, na ordem dos
eventos. Sem nenhum evento vencido, não há epílogo.

#### Scenario: Epílogo com a Tea

- **WHEN** a campanha termina com 4 eventos vencidos com a Tea e 2 com o Joey
- **THEN** toca o epílogo da Tea e depois a tela de fim

#### Scenario: Epílogo de um save com romance

- **WHEN** a campanha termina no epílogo da Tea e o save tinha a rota de romance com ela
- **THEN** toca o mesmo epílogo de amizade de qualquer outro save

#### Scenario: Epílogo lembra uma escolha

- **WHEN** a campanha termina no epílogo do Joey e, no 5º evento dele, o jogador escolheu uma opção com lembrança
- **THEN** a fala dessa lembrança toca no epílogo, antes da última fala do Joey

#### Scenario: Epílogo de um rival

- **WHEN** a campanha termina com os 3 eventos da Mai vencidos e 2 eventos com o Joey
- **THEN** toca o epílogo da Mai

#### Scenario: Empate entre amigo e rival

- **WHEN** a campanha termina com 3 eventos vencidos com o Kaiba e 3 com o Yugi, os dois com 300 de afinidade
- **THEN** toca o epílogo do Yugi
