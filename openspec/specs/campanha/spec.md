# campanha Specification

## Purpose
Define a campanha Duel Monsters (Tier 1) portada do app nativo: o calendário de 30 dias, o mapa da Cidade de Domino com
quem aparece em cada período, o encontro com falas, conversa e duelo, o chefe, o status e o fim da campanha.

## Requirements

### Requirement: Calendário de 30 dias

A campanha SHALL durar 30 dias de três períodos (Manhã, Tarde e Noite). Só o duelo, em qualquer resultado, e o passeio
(capacidade `passeios`) SHALL gastar um período; nada mais MUST gastar (conversa, presente, loja, deck, laços, status,
mapa). Depois do duelo ou do passeio da noite do dia 30, a campanha SHALL terminar; vencer o duelo final MUST NOT
terminá-la antes.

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

### Requirement: Mapa da Cidade de Domino
O mapa SHALL mostrar o panorama da Cidade de Domino em todos os tiers, sem lugares fixos nem nomes de lugar: só as
cabeças de quem está por perto, cada uma num ponto do panorama. O mapa SHALL rolar na horizontal e ter um tom diferente
para Manhã, Tarde e Noite.

#### Scenario: Cabeçalho
- **WHEN** o jogador abre o mapa na tarde do dia 5 com 450 DP e 2 duelistas do Tier 1 já vencidos
- **THEN** o cabeçalho mostra "Dia 5", "Tarde", "450 DP" e "2/4 vencidos"

#### Scenario: Noite
- **WHEN** é noite
- **THEN** o mapa e o fundo do encontro aparecem com o tom azulado da noite

#### Scenario: Sem nomes de lugar
- **WHEN** o jogador abre o mapa
- **THEN** aparecem só as cabeças dos duelistas, sem nome de lugar nem contador

#### Scenario: Status pelas Opções
- **WHEN** o jogador toca no menu do cabeçalho e em "Status da campanha"
- **THEN** abre a tela de Status, e Fechar volta ao mapa sem sair dele

### Requirement: Cabeçalho e barra do mapa

O cabeçalho do mapa SHALL mostrar o dia, o período, o DP, a barra dos dias, o progresso do tier atual ("X/N vencidos",
com N o número de duelistas comuns do tier, e a situação do chefe dele) e o botão do celular com o número de mensagens
do dia sem resposta (capacidade `mensagens`). A barra de baixo SHALL dar acesso a Deck, Coleção, Laços e Loja. O botão
de menu do cabeçalho SHALL abrir as Opções, com Status da campanha, Voltar ao título e Fechar.

#### Scenario: Opções pelo menu

- **WHEN** o jogador toca no botão de menu do cabeçalho do mapa
- **THEN** abrem as Opções, com Status da campanha, Voltar ao título e Fechar

#### Scenario: Celular no cabeçalho

- **WHEN** chegaram 2 mensagens hoje e o jogador respondeu uma
- **THEN** o botão do celular no cabeçalho mostra 1

### Requirement: Quem aparece em cada período

Em cada período, SHALL aparecer de 2 a 4 dos duelistas comuns do tier atual. Depois que um tier abrir, todos os comuns
dos tiers anteriores SHALL continuar aparecendo (no Tier 3, os comuns dos Tiers 1 e 2). Os chefes já liberados SHALL
aparecer em todo período. O sorteio de quem aparece e dos pontos MUST ser reproduzível pela semente da campanha, pelo
dia e pelo período: fechar e abrir o app no mesmo período mostra os mesmos duelistas nos mesmos pontos.

#### Scenario: Mesmo período, mesma gente

- **WHEN** o jogador fecha o app de manhã no dia 2 e o abre de novo
- **THEN** o mapa mostra os mesmos duelistas nos mesmos pontos

#### Scenario: Tocar na cabeça

- **WHEN** o jogador toca na cabeça do Joey
- **THEN** o encontro com o Joey começa, sem painel intermediário

#### Scenario: Amigos no Tier 2

- **WHEN** o tier atual é o Tier 2
- **THEN** o mapa mostra de 2 a 4 duelistas do Tier 2 perto do centro e os 4 amigos do Tier 1 mais para os lados, e o
  evento de laço aberto da Téa continua com "!"

#### Scenario: Mapa cheio no Tier 3

- **WHEN** o tier atual é o Tier 3, os quatro comuns dele estão no período e Yugi, Pegasus e Kaiba estão liberados
- **THEN** o mapa mostra as 16 cabeças sem nenhuma encostada em outra: o Tier 3 perto do centro, os comuns do Tier 2
  mais para os lados e os amigos do Tier 1 mais longe ainda

#### Scenario: Mapa cheio no Tier 4

- **WHEN** o tier atual é o Tier 4, os quatro comuns dele estão no período e Yugi, Pegasus, Kaiba, Yami Marik e Yami Yugi
  estão liberados
- **THEN** o mapa mostra as 22 cabeças sem nenhuma encostada em outra, todos os comuns dos Tiers 1 a 3 entre elas

### Requirement: Pontos do panorama

Cada duelista SHALL ocupar um ponto diferente do panorama, sem cabeças sobrepostas, mesmo com todos os comuns dos tiers
anteriores e todos os chefes no mapa: no Tier 1, sorteado entre os pontos do mapa; depois, espalhado pelo panorama, com o
tier atual perto do centro (a parte que a tela mostra ao abrir) e cada tier anterior mais longe dele. O chefe de um tier
anterior SHALL ficar na mesma faixa dos comuns do tier dele; o chefe do tier atual e o Yami Yugi ficam perto do centro.

#### Scenario: Mapa cheio no Tier 3

- **WHEN** o tier atual é o Tier 3, com os comuns dos Tiers 1 e 2 e os três chefes no mapa
- **THEN** cada cabeça fica num ponto diferente, sem sobreposição; as do Tier 3 ficam perto do centro e as dos tiers anteriores mais longe

#### Scenario: Chefes antigos no Tier 4

- **WHEN** o tier atual é o Tier 4, com o Yugi, o Pegasus e o Kaiba vencidos
- **THEN** o Kaiba fica na faixa dos comuns do Tier 3, o Pegasus na do Tier 2 e o Yugi na do Tier 1, e o Yami Marik
  fica perto do centro

### Requirement: Cabeças no mapa
Tocar numa cabeça SHALL abrir o encontro com aquele duelista. Um duelista com evento de laço aberto SHALL ter um "!" na
cabeça; um chefe SHALL ter moldura dourada larga, com um anel dourado girando em volta (sem coroa).

#### Scenario: Evento aberto no mapa
- **WHEN** a Tea tem um evento de laço aberto e está no mapa
- **THEN** a cabeça dela tem um "!", e tocar nela abre o encontro com a Tea

### Requirement: Chefe Yugi
O Yugi SHALL aparecer no mapa em todo período depois que o jogador vencer cada um dos 4 duelistas comuns do Tier 1 ao
menos uma vez, e SHALL continuar aparecendo nos tiers seguintes. Antes disso, o progresso do tier SHALL dizer que é
preciso vencer todos para desafiá-lo. No mapa, o Yugi aparece com a moldura dourada de chefe.

#### Scenario: Liberar o chefe
- **WHEN** o jogador vence o último dos 4 duelistas comuns que ainda não tinha vencido
- **THEN** no período seguinte a cabeça do Yugi aparece no mapa, com coroa, e o progresso diz que ele está esperando

### Requirement: Falas e prêmio do chefe
Enquanto o Yugi não for vencido, o duelo com ele SHALL começar com a fala de entrada do chefe, e a primeira vitória SHALL
mostrar a fala de derrota do chefe. Vencer o Yugi MUST NOT encerrar a campanha. Se a primeira vitória contra ele vier
até o último dia da janela do Tier 1 (dia 7), o jogador SHALL ganhar um pacote fechado da coleção mais recente à venda,
e o Tier 2 abre no período seguinte (ver `progressao-por-tiers`).

#### Scenario: Yugi vencido no dia 6
- **WHEN** o jogador vence o Yugi pela primeira vez no dia 6
- **THEN** aparece a fala de derrota do chefe, um pacote fechado entra na loja, a campanha continua e o Tier 2 abre no
  período seguinte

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

### Requirement: Falas da campanha
As falas SHALL vir do conteúdo do nativo, com:
- o nome do jogador no lugar de `{nome}`;
- o trecho certo pelo tratamento escolhido (ele, ela ou neutro);
- a expressão do personagem em cada fala.

Quando quem fala é o jogador, o avatar do perfil SHALL entrar em cena e o personagem que não fala SHALL ficar
escurecido.

#### Scenario: Tratamento
- **WHEN** uma fala tem um trecho para cada tratamento e o jogador escolheu "Ela"
- **THEN** a fala mostra o trecho feminino

#### Scenario: Fala do jogador
- **WHEN** a cena de primeira vitória tem uma fala do jogador
- **THEN** o avatar do jogador aparece em cena com o nome dele, e o duelista fica escurecido

### Requirement: Entrada dos personagens em cena
Um personagem SHALL entrar em cena só esmaecendo, sem se deslocar na vertical, e só na primeira aparição dele no
encontro (ou na cena avulsa); nas fases seguintes ele SHALL já estar em cena. A troca de expressão SHALL trocar só o
rosto, sem animação. Quando o jogador entra em cena, o duelista SHALL continuar deslizando do centro para o lado dele.

#### Scenario: Entrada esmaecendo
- **WHEN** o jogador encontra a Tea
- **THEN** a Tea aparece no palco esmaecendo, no lugar final dela, sem subir de baixo

#### Scenario: Troca de expressão
- **WHEN** a fala seguinte do Joey tem outra expressão
- **THEN** só o rosto do Joey muda, sem animação, e o corpo fica parado

#### Scenario: Mudança de fase do encontro
- **WHEN** o jogador escolhe Conversar depois da saudação, ou a fala de antes do duelo começa depois do menu
- **THEN** o duelista continua em cena sem sumir nem entrar de novo, mesmo que a nova fala tenha outra expressão

#### Scenario: Jogador entra em cena
- **WHEN** a primeira fala do jogador aparece numa cena em que o duelista estava sozinho
- **THEN** o avatar do jogador aparece esmaecendo e o duelista desliza do centro para o lado dele

### Requirement: Conversa
Conversar SHALL oferecer 4 temas: Duelos, Escola, Hobbies e Boatos. O duelista SHALL responder conforme gosta ou não do
tema, e os corações SHALL mostrar a mudança. Por dia e por duelista, um entre Duelos, Escola e Hobbies SHALL ser o tema
ruim; Boatos nunca é ruim. Cada duelista SHALL aceitar uma conversa por dia; depois dela, Conversar fica indisponível
com esse duelista até o dia seguinte.

#### Scenario: Uma por dia
- **WHEN** o jogador já conversou com a Tea hoje e a encontra de novo à noite
- **THEN** o botão Conversar está indisponível

### Requirement: Duelo da campanha
Duelar SHALL mostrar a fala de antes do duelo na cena do duelista e então abrir o duelo contra o deck do duelista, com
o deck ativo do jogador. O deck de cada duelista SHALL ser a receita escolhida para ele (ver o requisito "Receita do
deck"), não um deck aleatório. Um deck inválido do jogador MUST impedir o duelo e levar ao editor.

#### Scenario: Deck do oponente
- **WHEN** o jogador duela contra o Joey
- **THEN** o Joey usa o deck da receita escolhida para ele

#### Scenario: Deck inválido
- **WHEN** o deck ativo tem 38 cartas e o jogador toca em Duelar
- **THEN** o duelo não começa e o jogo leva ao editor de deck

### Requirement: Falas depois do duelo
Depois do duelo, SHALL aparecer o resultado e a fala de depois, de volta no lugar:
- na derrota, a fala de derrota do jogador;
- na vitória, a primeira que valer: o fim do evento de laço (se for o duelo do evento), a derrota do chefe (primeira
  vitória contra o Yugi), a cena de primeira vitória (primeira contra o duelista) ou a fala de vitória comum.

Depois disso, o jogo volta ao mapa no período seguinte.

#### Scenario: Primeira vitória
- **WHEN** o jogador vence o Bakura pela primeira vez
- **THEN** depois do resultado aparece a cena de primeira vitória, e então o mapa no período seguinte

### Requirement: Duelo interrompido
Se o app fechar durante um duelo da campanha, o período MUST NOT ser gasto. Ao voltar, o jogo SHALL perguntar se o
jogador quer duelar de novo (o duelo recomeça do início) ou voltar ao mapa. A desistência SHALL contar como derrota e
gastar o período.

#### Scenario: App fechado no meio
- **WHEN** o app fecha durante um duelo na manhã do dia 4 e é aberto de novo
- **THEN** ainda é a manhã do dia 4 e o jogo pergunta se quer retomar o duelo

### Requirement: Status da campanha
A tela de Status SHALL mostrar o dia, os dias restantes, as vitórias, as derrotas e o DP.

#### Scenario: Status no dia 10
- **WHEN** o jogador abre o status na manhã do dia 10 com 12 vitórias e 5 derrotas
- **THEN** a tela mostra Dia 10, 21 dias restantes, 12 vitórias e 5 derrotas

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

### Requirement: Tela de fim
Depois do epílogo, SHALL aparecer a tela "Fim da campanha" com vitórias, derrotas, DP ganho, cartas diferentes e chefes
vencidos, e os botões Rever epílogo, Ver a coleção e Nova campanha. Uma campanha terminada MUST NOT aceitar mais duelos.
Nova campanha SHALL pedir confirmação e recomeçar do dia 1.

#### Scenario: Continuar depois do fim
- **WHEN** o jogador abre a campanha terminada pelo título
- **THEN** aparece a tela de fim, com Rever epílogo, Ver a coleção e Nova campanha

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

### Requirement: Saves de versões antigas
Um save da história antiga SHALL abrir no título com o perfil intacto e a campanha por começar. Uma campanha salva no
formato anterior (duelos de 5 zonas e decks de 40) SHALL ser descartada da mesma forma: o perfil, as estatísticas e os
ajustes ficam, e a campanha recomeça do dia 1. Uma campanha de uma versão mais nova que a do app MUST NOT ser
descartada.

#### Scenario: Campanha do formato anterior
- **WHEN** o jogador abre um save com a campanha no formato de 5 zonas e decks de 40
- **THEN** o perfil, as estatísticas e os ajustes ficam e a campanha recomeça do dia 1

#### Scenario: Campanha de versão mais nova
- **WHEN** o app abre um save cuja campanha é de uma versão mais nova que a dele
- **THEN** a campanha fica intacta, sem ser descartada

### Requirement: Receita do deck
O deck de cada duelista da campanha SHALL sair de uma receita "Anime Decks" do YGOPRODeck para o personagem. São
candidatas as receitas com ao menos 85% das cartas do Main no pool do jogo; as cartas fora do pool SHALL ser trocadas
por cartas da era com o mesmo papel, cada troca comentada. A receita SHALL ser cortada para o tamanho do formato
(até 30 no principal e 5 no Extra), mantendo as cartas de assinatura e as de vitória do duelista; ajustes fora da regra
do corte SHALL ter comentário.

#### Scenario: Chefe mais forte
- **WHEN** o deck do chefe de um tier enfrenta os decks dos comuns do mesmo tier na simulação
- **THEN** o chefe vence a maioria dos duelos

#### Scenario: Perto da meta
- **WHEN** a medida de dificuldade roda depois de gerar os decks
- **THEN** cada duelista fica a no máximo 10 pontos da meta de vitória do seu tier contra o deck inicial

### Requirement: Escolha da receita
Entre as candidatas, a receita final SHALL ser a que mais vence numa simulação CPU × CPU no formato do duelo, jogada
pela CPU estratégica (não pela aleatória). Se a taxa de vitória do duelista contra o deck inicial ficar mais de 10
pontos longe da meta do tier, a receita SHALL ser trocada por outra candidata ou ajustada por trocas comentadas, até
ficar perto da meta.

#### Scenario: Receita longe da meta
- **WHEN** a receita escolhida vence o deck inicial 15 pontos acima da meta do tier
- **THEN** ela é trocada por outra candidata ou ajustada por trocas comentadas até ficar a até 10 pontos da meta

### Requirement: Decks válidos e locais
Todo deck de duelista MUST passar na validação do formato (20 a 30 cartas, Extra até 5, até 3 cópias, limitadas a 1) e
ter só cartas que o motor joga. O jogo MUST NOT consultar o YGOPRODeck: as receitas são buscadas por um script e só os
ids das cartas ficam versionados.

#### Scenario: Deck válido
- **WHEN** o jogo carrega os decks dos duelistas
- **THEN** cada um passa na validação de deck e todas as cartas existem na base

### Requirement: Mapa na tela larga
Na tela larga, as cabeças dos duelistas no mapa SHALL ser maiores (até ~72px), e a barra de atalhos (Deck, Coleção,
Laços, Loja) SHALL ficar centralizada com largura máxima. Ao redimensionar a janela, o mapa SHALL voltar a se
centralizar, a não ser que o jogador o tenha rolado.

#### Scenario: Mapa no desktop
- **WHEN** o jogador abre o mapa numa janela de 1440×900
- **THEN** as cabeças ficam maiores que no celular e os 4 atalhos ficam centralizados, sem ocupar a largura toda

### Requirement: Telas de lista da campanha na tela larga
Na tela larga, o status da campanha, a tela de fim e a tela de duelo interrompido SHALL ficar numa coluna central com
largura máxima (cerca de 640px), com os rótulos perto dos valores e os botões na largura da coluna.

#### Scenario: Duelo interrompido no desktop
- **WHEN** a tela de duelo interrompido aparece numa janela de 1440×900
- **THEN** o texto e os botões ficam numa coluna central com no máximo ~640px de largura

### Requirement: Cena de campeão

A primeira vitória sobre o Yami Yugi SHALL tocar, logo depois da fala de derrota dele, a cena de campeão do amigo do
Tier 1 de laço mais forte, escolhido como no epílogo (mais eventos vencidos; no empate, mais afinidade; depois, a ordem
do conteúdo). Sem nenhum evento vencido, SHALL tocar a cena genérica, com o Yami Yugi e os cinco amigos. A cena toca uma
vez só.

#### Scenario: Campeão com o Joey

- **WHEN** o jogador vence o Yami Yugi pela primeira vez com 5 eventos vencidos com o Joey e 3 com a Téa
- **THEN** depois da fala de derrota do Yami Yugi toca a cena de campeão do Joey

#### Scenario: Campeão sem laço

- **WHEN** o jogador vence o Yami Yugi pela primeira vez sem nenhum evento de laço vencido
- **THEN** toca a cena genérica, com o Yami Yugi e os cinco amigos

#### Scenario: Segunda vitória

- **WHEN** o jogador vence o Yami Yugi pela segunda vez
- **THEN** não toca cena de campeão

### Requirement: Rever a cena de campeão

Depois de tocada, a cena de campeão SHALL poder ser revista na tela de Status e na tela de fim, sempre na versão que
tocou da primeira vez.

#### Scenario: Rever no fim

- **WHEN** a campanha terminou e o jogador tinha vencido o Yami Yugi
- **THEN** a tela de fim mostra "Rever cena de campeão", que toca a mesma versão da primeira vez
