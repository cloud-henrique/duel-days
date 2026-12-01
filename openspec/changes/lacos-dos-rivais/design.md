# Design

## Context

- **Laço hoje** (`bond.ts`): `hasStory(d)` = `d.bond && d.bondGift`; `storyDuelists()` são os 5 do Tier 1. O número de
  eventos é global (`BALANCE.bondEvents = 6`), e com ele o teto da afinidade (`MAX`), os corações (`BondHearts`, `count`
  padrão 6) e a lista da tela de Laços. A carta do laço sai no `BALANCE.bondGiftEvent = 4` (`rewards.ts`). O 5º e o 6º
  esperam um tier (`BALANCE.bondEventTier`).
- **Dados**: o `copy_campaign_data.py` grava `bond: True` no Tier 1 do nativo e `bond: False` em todo duelista do
  `tiers.json`. O `data.test.ts` confere que o Tier 2 e o Tier 3 não têm laço. As falas de laço (eventos, conversa,
  saudações de laço, epílogo) vêm do `dialogue-tier*.json` (merge por momento). Passeios, presentes e pedidos vêm do
  `outings.json` (change `tempo-e-passeios`), que já é por duelista.
- **Epílogo e campeão**: `epilogueDuelist` escolhe entre os `storyDuelists`; `championScene` usa o mesmo critério e cai
  na cena genérica se a do duelista não existir.
- **Mai** (Tier 2, comum): no mapa em 2 a 4 períodos por dia durante o Tier 2 e em todos depois. **Kaiba** (chefe do
  Tier 3): aparece depois dos comuns do Tier 3 vencidos e continua no mapa daí em diante.

## Goals / Non-Goals

**Goals:**

- Mai e Kaiba com o mesmo laço dos amigos (conversa, passeios, presentes, pedido, eventos com resposta, carta, epílogo),
  em 3 eventos.
- O modelo deixa de supor 6 eventos para todo mundo, sem mudar nada para os amigos.

**Non-Goals:**

- Laço com outros duelistas (Ishizu, Marik, Pegasus…).
- Cena de campeão para rivais (continua dos amigos do Tier 1 ou genérica).
- Rivais nas mensagens e cenas de grupo (change `cenas-e-mensagens`, que trata os duelistas com laço em geral).

## Decisions

### 1. Tamanho do laço por duelista

- `DuelistData` ganha `bondEvents?: number` (padrão `BALANCE.bondEvents`, 6) e `bondGiftEvent?: number` (padrão
  `BALANCE.bondGiftEvent`, 4). Mai e Kaiba: `bondEvents: 3`, `bondGiftEvent: 3`.
- `bond.ts`: `eventCount(key)` e `giftEvent(key)` leem do duelista; o teto (`addAffinity`), o `openBondEvent`, o
  `hearts` e a tela usam o do duelista. O `bondEventTier` (5 → Tier 2, 6 → Tier 3) só vale para quem tem 6 eventos.
- `BondHearts` recebe o `count` do duelista (encontro, Laços, fim do duelo).
- **Alternativa descartada**: dar 6 eventos aos rivais. O usuário escolheu 3; o Kaiba só aparece no fim do Tier 3.

### 2. Dados

- `tiers.json`: Mai e Kaiba com `bond: true`, `bondGift`, `bondEvents: 3`, `bondGiftEvent: 3`.
- `copy_campaign_data.py`: `d['bond'] = d.get('bond', False)` nos tiers do `tiers.json` (e troca o `bondGift` pelo id
  original, como faz com a assinatura).
- `dialogue-tier2.json` (Mai) e `dialogue-tier3.json` (Kaiba): `bondEvents` (3, todos com `pick`), `conversation` (4
  temas, gosta e não gosta), `bondGreetings` (`close` a partir de 2 corações; `friendship` depois do 3º evento, ou seja,
  no laço completo), `epilogue`.
- `outings.json`: os dois em `friends`, com gostos, 8 passeios, 8 reações e 1 pedido. O `data.test.ts` passa a
  conferir "2 pedidos" nos amigos e "1 pedido" nos rivais, entre o 2º e o último evento.

### 3. Cartas do laço

| Rival | Carta            | Id       |
| ----- | ---------------- | -------- |
| Mai   | Elegant Egotist  | 90219263 |
| Kaiba | Enemy Controller | 98045062 |

As duas são da era e estão na base. Elas entram na coleção pelo laço; continuam podendo sair em pacote, como as cartas
do laço dos amigos.

### 4. As histórias

**Mai: um deck sem truque**

| #                  | Título               | O que acontece                                                                                     |
| ------------------ | -------------------- | -------------------------------------------------------------------------------------------------- |
| 1                  | Sozinha no convés    | A Mai diz que amigos são fraqueza num torneio; duela para provar.                                  |
| 2                  | O perfume das cartas | O jogador percebe que ela reconhece as cartas pelo perfume. Não a expõe; sugere vencer sem truque. |
| Pedido (abre o 3º) | Capas novas          | Item: capas de cartas novas, sem perfume (150 DP).                                                 |
| 3                  | Um deck sem truque   | Ela duela com as capas novas e admite que gostou de ter alguém do lado. Carta: Elegant Egotist.    |
| Epílogo            |                      | O convés do navio no pôr do sol; "da próxima vez, eu torço por você".                              |

**Kaiba: o irmão e o parque**

| #                  | Título                | O que acontece                                                                                       |
| ------------------ | --------------------- | ---------------------------------------------------------------------------------------------------- |
| 1                  | Segundo lugar         | Depois de perder para o jogador, o Kaiba exige revanche, com desdém.                                 |
| Pedido (abre o 2º) | O paradeiro do Mokuba | Passeio: procurar pistas do Mokuba no Cais, à Noite (os Caçadores Raros o levaram).                  |
| 2                  | O irmão mais novo     | O Mokuba voltou graças à pista; o Kaiba agradece do jeito dele (um duelo).                           |
| 3                  | O parque das crianças | Ele mostra a planta de um parque para as crianças do orfanato onde cresceu. Carta: Enemy Controller. |
| Epílogo            |                       | No alto da Kaiba Corp; "não se acostume, mas você é um oponente que vale a pena".                    |

O Kaiba é seco e orgulhoso até o fim; a amizade aparece em gestos, não em declarações.

### 5. Gostos

| Rival | Lugares que adora | Não curte             | Presentes que adora                | Não curte     |
| ----- | ----------------- | --------------------- | ---------------------------------- | ------------- |
| Mai   | Cais, Palco       | Escola Domino         | Ingresso de cinema, Fita de música | Quebra-cabeça |
| Kaiba | Museu, Cais       | Loja de Jogos do Vovô | Livro de mistério, Quebra-cabeça   | Milk-shake    |

Os dois têm um lugar adorado aberto em cada período? O Cais abre à tarde e à noite, o Palco só à noite, o Museu de manhã
e à tarde: Mai não tem lugar adorado de manhã. Por isso a regra do `data.test.ts` ("um lugar adorado em cada período")
passa a valer só para os amigos; nos rivais, o passeio da manhã fica no "tanto faz".

### 6. Epílogo e campeão

- `epilogueDuelist` continua entre todos os duelistas com laço (agora 7), na ordem do conteúdo (amigos primeiro, depois
  Mai e Kaiba), então o empate fica com o amigo.
- `championScene` passa a escolher só entre os amigos do Tier 1 (as cenas de campeão são deles); um rival no topo dá a
  cena do amigo seguinte ou a genérica.

### 7. Telas

- `EncounterScreen`: corações com o `count` do duelista; o resto já depende de `data.bond`.
- `BondsScreen`: "N de 7 conhecidos"; a lista de eventos com o tamanho do duelista; rivais depois dos amigos.
- `Outro`: os corações do laço no fim do duelo com o `count` do duelista.

### 8. Ferramentas

- `?campaign=rivais`: Tier 4 aberto (Tier 3 vencido inteiro, Kaiba incluso), a Mai com 1 vitória e 100 de afinidade
  (1º evento aberto) e o Kaiba com o 1º evento respondido (o pedido do Mokuba valendo, ainda não visto).
- `proto/story-smoke.ts`: as chaves conferidas passam a vir dos duelistas com laço, cada um com o seu número de eventos e
  de pedidos.

## Risks / Trade-offs

- **O Kaiba aparece tarde** (fim do Tier 3) → 3 eventos e um pedido cabem nos dias que sobram; o smoke mede em quantas
  campanhas o arco dele termina.
- **Mais um duelista para cuidar a cada período** → o mapa e o menu já aguentam; os rivais só aumentam a escolha.
- **Volume de texto** (2 × 3 eventos com resposta, conversa, saudações, epílogo, 8 passeios, 8 reações, pedido) → o
  usuário revisa no `falas.md` antes do commit.

## Migration Plan

1. Modelo (tamanho por duelista, carta, campeão) com testes.
2. Dados e falas; `copy_campaign_data.py`; `data.test.ts`.
3. Telas.
4. Smoke, revisão, commit e deploy. Sem migração de save.

## Open Questions

- As cartas do laço (Elegant Egotist e Enemy Controller) são sugestão; o usuário pode trocar na revisão do `falas.md`.
