# duelo-com-amigos Specification

## Purpose
Deixa o jogador duelar contra o deck ativo de cada amigo (pilotado pela CPU), lido da nuvem sem expor o e-mail nem o
save dos outros, com DP pela regra dos duelos da campanha e um placar à parte.

## Requirements

### Requirement: Lista dos amigos pela conta

O servidor SHALL devolver a quem tem identidade do acesso a lista das outras contas com save na nuvem e campanha começada.
Cada item traz só um id da conta, o nome do perfil, o avatar, o nome do deck ativo e as cartas dele (principal e Extra).
A conta de quem pede MUST NOT aparecer. Sem identidade, o pedido é recusado.

#### Scenario: Três amigos com campanha

- **WHEN** quatro contas têm save com campanha e uma delas pede a lista
- **THEN** a resposta traz três amigos, cada um com id, nome, avatar e deck ativo, e nenhum é a conta que pediu

#### Scenario: Amigo sem campanha ou com o progresso apagado

- **WHEN** uma conta tem save sem campanha começada, ou apagou o progresso
- **THEN** ela não aparece na lista

#### Scenario: Pedido sem identidade

- **WHEN** a lista é pedida sem a identidade do acesso
- **THEN** o pedido é recusado como não autorizado e nada é devolvido

### Requirement: Nada além do necessário sai do servidor

A lista MUST NOT conter o e-mail de nenhuma conta, nem nenhuma outra parte do save (coleção, DP, laços, estatísticas,
outros decks, ajustes). A resposta MUST NOT ficar em cache.

#### Scenario: Resposta sem e-mail e sem o resto do save

- **WHEN** a lista é devolvida
- **THEN** nenhum campo contém um e-mail, e só id, nome, avatar e deck ativo aparecem de cada amigo

### Requirement: Id fixo e opaco por conta

Cada conta SHALL ter um id aleatório, criado na primeira vez que ela aparece na lista e nunca mais trocado. O id MUST NOT
ser derivável do e-mail. Trocar o nome ou o avatar do perfil não muda o id.

#### Scenario: Amigo troca de nome

- **WHEN** um amigo muda o nome do perfil de "Ana" para "Aninha" e a lista é pedida de novo
- **THEN** ele aparece com o mesmo id e o nome novo, e o placar contra ele continua o mesmo

### Requirement: Entrada pelo título

A tela "Duelar com amigos" SHALL listar cada amigo com o avatar, o nome, o nome do deck e o placar do jogador contra ele.
Sem campanha começada, a entrada leva à mesma tela "sem deck" do "Meu deck".

#### Scenario: Lista com placar

- **WHEN** o jogador com campanha abre "Duelar com amigos" e já venceu o Bruno 2 vezes e perdeu 1
- **THEN** o Bruno aparece com o avatar, o nome, o nome do deck dele e "2 V · 1 D"

#### Scenario: Sem campanha

- **WHEN** o jogador sem campanha toca em "Duelar com amigos"
- **THEN** aparece a tela de "sem deck", como no "Meu deck"

### Requirement: Lista sem rede

Quando a lista não pode ser obtida (sem rede, sessão do acesso vencida, servidor indisponível ou sincronização
desligada), a tela SHALL dizer que não conseguiu buscar os amigos e oferecer "Tentar de novo". Lista vazia mostra que
nenhum amigo tem deck na nuvem ainda.

#### Scenario: Sem rede

- **WHEN** o jogador abre "Duelar com amigos" sem conexão
- **THEN** a tela mostra o aviso e "Tentar de novo", e nenhum duelo pode começar

#### Scenario: Nenhum amigo

- **WHEN** a lista vem vazia
- **THEN** a tela diz que nenhum amigo tem deck na nuvem ainda

### Requirement: Deck do amigo validado por quem recebe

O deck de cada amigo SHALL passar pelas regras do deck do formato (tamanho, Extra, cópias, limitadas, cartas
conhecidas), sem conferir a coleção. Um deck inválido aparece apagado, com o primeiro motivo, e MUST NOT poder ser
escolhido.

#### Scenario: Deck com carta desconhecida

- **WHEN** o deck de um amigo traz um código de carta que este aparelho não conhece
- **THEN** o amigo aparece apagado com o motivo e tocar nele não começa duelo

#### Scenario: Deck com 4 cópias

- **WHEN** o deck de um amigo tem 4 cópias de uma carta
- **THEN** ele aparece apagado com o motivo das cópias

### Requirement: Duelo contra o deck do amigo

Escolher um amigo SHALL começar um duelo no formato de sempre: o deck ativo do jogador contra o deck do amigo, jogado
pela CPU no perfil comum (sem ver a mão do jogador), com o nome e o avatar do amigo na placa e na entrada. O deck ativo
do jogador inválido leva ao editor, como na campanha.

#### Scenario: Começar o duelo

- **WHEN** o jogador toca no Bruno, cujo deck é válido
- **THEN** o duelo começa contra o deck do Bruno, com o nome e o avatar do Bruno do lado do oponente

### Requirement: O duelo com amigo não mexe na campanha

O duelo com amigo MUST NOT gastar período, dar carta, mudar laço, afinidade, tier, vitórias sobre duelistas ou as
estatísticas do perfil. Ao terminar, o jogador volta à lista dos amigos.

#### Scenario: Período intacto

- **WHEN** o jogador na manhã do dia 5 duela com um amigo e vence
- **THEN** a campanha continua na manhã do dia 5, sem carta nova e sem mudança nas estatísticas do perfil

### Requirement: DP do duelo com amigo
Cada duelo com amigo SHALL dar DP pela mesma regra dos duelos da campanha, usando a base do tier atual do jogador: na
vitória, a base e os bônus (vida sobrando, vitória rápida, sem arranhão, com o mesmo teto); na derrota e no empate, a
consolação. A desistência MUST NOT dar DP. Não há limite de duelos nem de DP por dia. O encerramento mostra o DP e os
bônus como no duelo da campanha.

#### Scenario: Vitória no Tier 2
- **WHEN** o jogador no Tier 2 vence um amigo em 8 turnos com o LP cheio
- **THEN** recebe a base do Tier 2 mais os bônus de vida sobrando, vitória rápida e sem arranhão (com o teto), e o encerramento mostra cada bônus

#### Scenario: Vitórias repetidas no mesmo dia
- **WHEN** o jogador vence o mesmo amigo duas vezes na manhã do dia 5
- **THEN** recebe o DP das duas vitórias, e a campanha continua na manhã do dia 5

#### Scenario: Derrota
- **WHEN** o jogador perde para um amigo
- **THEN** recebe a consolação dos duelos da campanha

#### Scenario: Desistência
- **WHEN** o jogador desiste de um duelo com amigo
- **THEN** não recebe DP

### Requirement: Placar contra cada amigo

O jogo SHALL guardar no save, pelo id do amigo, as vitórias e as derrotas contra ele (empate e desistência contam como
derrota). O placar vai para a nuvem com o resto do save e sobrevive a uma campanha nova.

#### Scenario: Derrota no placar

- **WHEN** o jogador desiste de um duelo contra a Carla
- **THEN** o placar contra a Carla ganha uma derrota e as estatísticas do perfil não mudam
