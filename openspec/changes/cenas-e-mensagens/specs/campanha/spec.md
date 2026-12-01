## MODIFIED Requirements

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
