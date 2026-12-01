# mensagens Specification

## Purpose
Define as mensagens no celular: quem manda e quantas chegam na manhã de cada dia, as respostas e o quanto mudam a
afinidade, o que acontece com as não respondidas e o celular no mapa.

## Requirements

### Requirement: Mensagens da manhã

Na manhã de cada dia, do dia 2 ao 30, SHALL chegar de 0 a 2 mensagens, sorteadas pela semente e pelo dia. Cada uma SHALL
vir de um duelista com laço que o jogador já encontrou e com quem tem ao menos 100 de afinidade, no máximo uma por
duelista por dia. O conteúdo SHALL depender do laço: mensagens do começo antes da metade dos eventos, mensagens de
amigo depois. Uma mensagem respondida MUST NOT voltar na mesma campanha.

#### Scenario: Duas mensagens

- **WHEN** amanhece o dia 9, o jogador tem 2 corações com o Joey e 1 com a Téa, e o sorteio dá duas mensagens
- **THEN** o celular mostra uma mensagem do Joey e uma da Téa

#### Scenario: Sem laço, sem mensagem

- **WHEN** o jogador não tem ao menos 100 de afinidade com ninguém
- **THEN** não chega mensagem

### Requirement: Responder

Cada mensagem SHALL ter 2 respostas: a calorosa dá +10 de afinidade e a leve +5, respeitando o teto e o piso dos
corações (capacidade `lacos`). Depois da resposta, o duelista SHALL mandar uma fala curta de volta. Ler e responder MUST
NOT gastar período.

#### Scenario: Resposta calorosa

- **WHEN** o jogador responde a mensagem do Joey com a opção calorosa, com o Joey em 150 de afinidade e 1 evento vencido
- **THEN** a afinidade do Joey vai a 160, aparece a resposta dele e o período continua o mesmo

### Requirement: Mensagens não respondidas

As mensagens do dia que não forem respondidas SHALL sumir na manhã seguinte, sem mudar a afinidade, e PODEM voltar em
outro dia.

#### Scenario: Esquecida

- **WHEN** o jogador não responde a mensagem da Téa no dia 9
- **THEN** no dia 10 ela não está mais no celular

### Requirement: Celular no mapa

O mapa SHALL ter um botão de celular no cabeçalho, com o número de mensagens do dia ainda sem resposta. Tocar nele SHALL
abrir o celular: as mensagens do dia, cada uma com o rosto e o nome do duelista, o texto em balões e as duas respostas.
Sem mensagens, o celular SHALL dizer que não há mensagens hoje.

#### Scenario: Abrir o celular

- **WHEN** há uma mensagem do Bakura sem resposta e o jogador toca no celular
- **THEN** abre o celular com a mensagem do Bakura e as duas respostas; o número no botão era 1
