## ADDED Requirements

### Requirement: Repetida na abertura

Na abertura de um pacote, uma carta que passou do limite SHALL aparecer virada com o selo "+N DP" (o DP em que virou) no
lugar do NOVA. O resumo da abertura SHALL mostrar, além das cartas novas, o DP total das repetidas; na caixa, a soma de
todos os pacotes.

#### Scenario: Repetida no LOB

- **WHEN** o jogador vira uma comum de que já tinha 3 cópias
- **THEN** a carta mostra "+10 DP", e o resumo diz "Repetidas: +10 DP"

## MODIFIED Requirements

### Requirement: Vitrine

Abaixo do balcão, a loja SHALL mostrar, nesta ordem: "Pacotes ganhos" (só quando houver pacotes ganhos fechados, com o
número deles e o botão "Abrir pacote grátis"), "À venda" (as coleções), "Decks prontos" e "Pacotes de personagem", em
grade de capas com o nome e o preço em DP. Sem DP, o preço SHALL vir com "faltam N DP"; um pacote recém-liberado SHALL
ter o selo NOVA. Tocar numa capa liberada SHALL abrir o detalhe.

#### Scenario: Coleção do próximo tier

- **WHEN** o tier atual é o Tier 1 no dia 4
- **THEN** a vitrine mostra LON, LOD e PGD apagados com "Tier 2", e tocar neles não abre nada e mostra "Chega com o
  Tier 2, depois de vencer Yugi"

#### Scenario: Sem pacotes ganhos

- **WHEN** o jogador já abriu todos os pacotes ganhos
- **THEN** a seção "Pacotes ganhos" não aparece

#### Scenario: Decks prontos na vitrine

- **WHEN** o jogador abre a loja no Tier 1
- **THEN** a seção "Decks prontos" mostra o deck do Tier 1 à venda e os dos Tiers 2, 3 e 4 bloqueados
