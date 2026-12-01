## MODIFIED Requirements

### Requirement: Calendário de 30 dias

A campanha SHALL durar 30 dias, cada um com três períodos: Manhã, Tarde e Noite. Cada duelo da campanha SHALL gastar um
período, qualquer que seja o resultado (vitória, derrota, empate ou desistência), e cada passeio também (capacidade
`passeios`). Conversar, dar presente, entrar na loja, abrir pacotes, editar o deck, ver os laços ou o status e voltar ao
mapa MUST NOT gastar período. Depois do duelo ou do passeio da noite do dia 30, a campanha SHALL terminar. Vencer o duelo
final MUST NOT terminar a campanha antes disso.

#### Scenario: Duelo gasta o período

- **WHEN** o jogador duela na manhã do dia 3
- **THEN** ao voltar ao mapa é a tarde do dia 3

#### Scenario: Noite vira manhã

- **WHEN** o jogador duela na noite do dia 3
- **THEN** ao voltar ao mapa é a manhã do dia 4

#### Scenario: Conversar não gasta

- **WHEN** o jogador conversa com um duelista e volta ao mapa
- **THEN** o dia e o período continuam os mesmos

#### Scenario: Passeio gasta o período

- **WHEN** o jogador sai com a Téa na tarde do dia 6
- **THEN** ao voltar ao mapa é a noite do dia 6

#### Scenario: Fim

- **WHEN** o jogador termina um duelo na noite do dia 30
- **THEN** a campanha termina e o mapa não aceita mais duelos

#### Scenario: Fim depois de um passeio

- **WHEN** o jogador sai com o Yugi na noite do dia 30
- **THEN** depois da cena do passeio a campanha termina, com o epílogo e a tela de fim

#### Scenario: Campeão antes do fim

- **WHEN** o jogador vence o Yami Yugi na tarde do dia 26
- **THEN** depois da cena de campeão ele volta ao mapa na noite do dia 26, com todos os duelistas, a loja e os laços
  disponíveis

### Requirement: Encontro

Ao encontrar um duelista, o jogo SHALL mostrar a cena dele: o fundo do lugar dele (no tom do período; sem o arquivo, um
degradê) e o nome do lugar no topo, o duelista de corpo inteiro e a saudação na caixa de fala, com o botão Pular. Os
duelistas com laço (Tier 1) SHALL mostrar os corações. Depois da saudação, o menu SHALL ter:

- o título do evento de laço aberto, como botão principal, quando houver;
- Conversar (só para quem tem laço);
- Sair com… (só para quem tem laço; capacidade `passeios`);
- Dar presente (só para quem tem laço; capacidade `presentes`);
- Duelar;
- Voltar ao mapa (sem gastar período).

#### Scenario: Primeiro encontro

- **WHEN** o jogador encontra o Joey pela primeira vez
- **THEN** aparece o Joey na cena dele, com uma saudação comum, e depois o menu com Conversar, Sair com…, Dar presente,
  Duelar e Voltar

#### Scenario: Cena do Tier 2

- **WHEN** o jogador encontra o Pegasus
- **THEN** o fundo é o do castelo do Pegasus, o topo mostra o nome do lugar e o menu tem só Duelar e Voltar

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

### Requirement: Saudação conforme o laço

A saudação SHALL seguir o laço: a cena de um pedido novo, ainda não vista (capacidade `lacos`, "Cena do pedido"); senão
a de amigo depois do 3º evento vencido; senão a de proximidade a partir de 2 corações; senão a comum. A variante da fala
SHALL ser reproduzível pela semente, pelo dia, pelo período e pelo duelista.

#### Scenario: Dois corações

- **WHEN** o jogador encontra a Tea com 210 de afinidade e 2 eventos vencidos
- **THEN** a saudação é uma das falas de proximidade da Tea

#### Scenario: Depois do 3º evento

- **WHEN** o jogador encontra o Bakura com 3 eventos vencidos
- **THEN** a saudação é uma das falas de amigo do Bakura

#### Scenario: Pedido novo

- **WHEN** o jogador encontra o Tristan com o pedido do manual valendo e ainda não visto
- **THEN** a saudação é a cena do pedido, e não a de proximidade

### Requirement: Encontro na tela larga

Em tela larga, os botões do menu do encontro SHALL ficar lado a lado, com a mesma altura, quebrando em duas linhas quando
não couberem numa só. A caixa de fala, o menu e as listas de escolha (tópicos de conversa, respostas, lugares do passeio,
presentes) SHALL ter largura máxima e ficar centralizados, sem atravessar a tela inteira.

#### Scenario: Menu na tela larga

- **WHEN** o jogador encontra um duelista numa tela larga
- **THEN** os botões do menu ficam lado a lado com a mesma altura, e a caixa de fala e o menu ficam centralizados com largura máxima

#### Scenario: Lista de lugares na tela larga

- **WHEN** o jogador abre "Sair com…" numa janela de 1440×900
- **THEN** a lista de lugares fica centralizada, com a mesma largura máxima do menu
