## ADDED Requirements

### Requirement: Coleções curadas

Cada uma das 12 coleções à venda SHALL ter uma lista curada para o Speed Duel, de 35 a 45 cartas, todas do booster
original e com a raridade dele, com ao menos uma Ultra Rara, uma Super Rara e 8 Raras. Os pacotes de personagem MUST NOT
mudar. Cartas que o jogador já tem e que ficaram fora da lista MUST continuar na coleção dele.

#### Scenario: LOB curado

- **WHEN** o jogador abre o detalhe do LOB na loja
- **THEN** a coleção mostra entre 35 e 45 cartas, e o "X de Y" conta só as da lista curada

#### Scenario: Carta que saiu da lista

- **WHEN** o jogador já tinha 2 cópias de uma comum do LOB que ficou fora da lista curada
- **THEN** as 2 cópias continuam na coleção e nos decks dele

### Requirement: Repetidas viram DP

Ao abrir um pacote (comprado, de caixa ou ganho), cada cópia além do limite da carta (3; 1 nas limitadas) SHALL virar
DP na hora, pela raridade com que saiu: comum 10, Rara 30, Super Rara 60, Ultra Rara 100. A coleção MUST NOT passar do
limite. O DP das repetidas SHALL contar como DP ganho.

#### Scenario: Quarta cópia

- **WHEN** o jogador tem 3 cópias de uma comum e ela sai de novo num pacote
- **THEN** a coleção continua com 3, e o DP sobe 10

#### Scenario: Limitada repetida

- **WHEN** o jogador tem 1 cópia de uma carta limitada e ela sai como Super Rara
- **THEN** a coleção continua com 1, e o DP sobe 60

## MODIFIED Requirements

### Requirement: Conteúdo do pacote

Cada pacote SHALL ter 5 cartas da lista curada da coleção: 4 comuns e 1 de raridade, Rara (70%), Super (20%) ou Ultra
(10%). Sem a raridade sorteada, vale a de baixo até a Rara, e então a de cima. O sorteio SHALL sair da semente e do
número de pacotes abertos. As cartas entram na coleção ao abrir, com NOVA nas que o jogador não tinha; as que passarem
do limite viram DP ("Repetidas viram DP").

#### Scenario: Abrir um LOB

- **WHEN** o jogador abre um pacote LOB
- **THEN** aparecem 5 cartas da lista curada do LOB, 4 comuns e 1 Rara, Super ou Ultra, e elas entram na coleção
