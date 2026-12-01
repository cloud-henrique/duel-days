# Design

## Context

- **Calendário** (`calendar.ts`): `advancePeriod` só é chamado pelo `applyDuel` (`rewards.ts`). Depois do duelo, o `App`
  decide entre o mapa e o fim (`next()`: epílogo e tela de fim quando `concluded`).
- **Laços** (`bond.ts`, change `lacos-so-amizade`): afinidade com teto (fim do coração do próximo evento) e piso
  (começo do coração atual) pelo `addAffinity`; `openBondEvent` abre o próximo evento por afinidade, vitória (1º) e tier
  (5º e 6º); `needsAttention` dá o "!" do mapa; a conversa é grátis, uma por dia (`lastConversationDay`), com o tema ruim
  sorteado por dia (`dislikedTopic`).
- **Encontro** (`EncounterScreen`): máquina de fases (`greet`, `menu`, `topics`, `talk`, `pre`, `after`, `pick`,
  `pickThen`), sobre o `Dialogue` (palco, `top.heartsDelta` para o "+N").
- **Mapa**: os amigos do Tier 1 estão no mapa em 2 a 4 períodos de cada 3 no Tier 1 e em todos a partir do Tier 2
  (`present`).
- **Fundos de cena** em `public/campaign/bg-*.jpg` (fora do git): parque, museu, cais, palco, loja-de-jogos, escola,
  praca-museu, rua-domino, entre outros. Sem o arquivo, degradê (`sceneBg`).
- **Dados escritos à mão** que passam pelo `copy_campaign_data.py`: `tiers.json` e `dialogue-tier*.json`.

## Goals / Non-Goals

**Goals:**

- O período vira escolha: duelar (DP e carta) ou passear (afinidade maior, sem DP).
- Gostos fixos que o jogador aprende e anota, no lugar do chute.
- Um segundo uso para o DP (presentes e itens de pedido).
- A ajuda aos amigos vira ação: 2 eventos por amigo pedem algo feito no mapa.
- Saves de hoje continuam valendo, sem migração obrigatória.

**Non-Goals:**

- Laços com os rivais (change à parte, que vai reaproveitar passeios, presentes e pedidos).
- Lugares como pontos no mapa; passeio com duelistas sem laço.
- Mudar a conversa (continua grátis e sorteada por dia).
- Inventário de presentes (compra e entrega são o mesmo passo).

## Decisions

### 1. Um módulo e um arquivo de dados

- `src/campaign/outings.ts` (puro, testado): lugares abertos no período, passeio, presente, gosto e caderninho. Os
  pedidos (em aberto, visto, cumprido) ficam no `bond.ts`, que o `openBondEvent` consulta; o `outings.ts` importa do
  `bond.ts` e reexporta, sem importação circular.
- `src/campaign/data/outings.json`, **escrito à mão e importado direto** pelo `types.ts` (fora do
  `copy_campaign_data.py`, que não tem nada a juntar do nativo):

```jsonc
{
  "places": [{ "key": "parque", "name": "Parque", "bg": "parque", "periods": [0, 1, 2] }, …],
  "gifts":  [{ "key": "milkshake", "name": "Milk-shake", "price": 100 }, …],
  "friends": {
    "tristan": {
      "places": { "loves": ["cais", "rua-domino"], "dislikes": ["museu"] },
      "gifts":  { "loves": ["revista-motos", "bolo"], "dislikes": ["quebra-cabeca"] },
      "outings": { "parque": [/* Scene */], … },        // uma cena por lugar (8)
      "giftLines": { "milkshake": [/* Scene */], … },  // uma reação por presente (8)
      "requests": [
        { "event": 2, "title": "O manual da moto", "kind": "outing", "place": "escola", "periods": [1],
          "ask": [/* Scene */], "done": [/* Scene */] },
        { "event": 4, "title": "O kit do carburador", "kind": "item",
          "item": { "key": "kit-carburador", "name": "Kit do carburador", "price": 250 },
          "ask": [/* Scene */], "done": [/* Scene */] }
      ]
    }, …
  }
}
```

- **Alternativa descartada**: pôr as falas no `dialogue-tier1.json`. Passeios e presentes não existem no nativo, e o
  catálogo (preços, períodos, gostos) não é fala; um arquivo só deixa tudo junto e fora do merge por momento.

### 2. Lugares, períodos e presentes

| Lugar                 | Fundo           | Períodos     |
| --------------------- | --------------- | ------------ |
| Parque                | `parque`        | todos        |
| Museu                 | `museu`         | Manhã, Tarde |
| Cais                  | `cais`          | Tarde, Noite |
| Palco                 | `palco`         | Noite        |
| Loja de Jogos do Vovô | `loja-de-jogos` | todos        |
| Escola Domino         | `escola`        | Manhã, Tarde |
| Praça do Museu        | `praca-museu`   | todos        |
| Rua de Domino         | `rua-domino`    | todos        |

Presentes: Milk-shake 100, Revista de motos 150, Fita de música 150, Bolo da padaria 150, Livro de mistério 150, Ingresso
de cinema 200, Quebra-cabeça 200, Kit de tintas 250.

### 3. Gostos (fixos, nos dados)

| Amigo   | Lugares que adora            | Lugar que não curte | Presentes que adora                | Presente que não curte |
| ------- | ---------------------------- | ------------------- | ---------------------------------- | ---------------------- |
| Tristan | Cais, Rua de Domino          | Museu               | Revista de motos, Bolo da padaria  | Quebra-cabeça          |
| Téa     | Palco, Rua de Domino         | Escola Domino       | Fita de música, Ingresso de cinema | Revista de motos       |
| Joey    | Parque, Rua de Domino        | Escola Domino       | Bolo da padaria, Milk-shake        | Livro de mistério      |
| Bakura  | Museu, Parque                | Palco               | Kit de tintas, Livro de mistério   | Fita de música         |
| Yugi    | Loja de Jogos do Vovô, Museu | Cais                | Quebra-cabeça, Milk-shake          | Revista de motos       |

- Todo amigo tem ao menos um lugar adorado aberto em cada período (o `data.test.ts` confere).
- O gosto não é sorteado: é o mesmo em toda campanha, para o caderninho valer como conhecimento do jogador.

### 4. Pontos e tempo (`BALANCE`)

- Passeio: adora +40, tanto faz +20, não curte −10. Gasta o período (`advancePeriod`), sem DP nem carta.
- Presente: adora +30, tanto faz +10, não curte −10. Um por amigo por dia (`lastGiftDay`). Não gasta período.
- Tudo pelo `addAffinity` (teto e piso de hoje). Comparação: uma vitória comum dá +30 de laço e DP; o passeio adorado dá
  +40 sem DP. Os números ficam no `BALANCE` (`outingLoved`, `outingNeutral`, `outingDisliked`, `giftLoved`, …).
- O item do pedido não muda a afinidade (só cumpre o pedido) e não conta para o presente do dia.

### 5. Pedidos

| Amigo   | Evento | Tipo    | Pedido                                                                        |
| ------- | ------ | ------- | ----------------------------------------------------------------------------- |
| Tristan | 2º     | passeio | Procurar o manual da moto na biblioteca da Escola, à Tarde                    |
| Tristan | 4º     | item    | Kit do carburador (250 DP)                                                    |
| Téa     | 2º     | item    | Sapatilha de ensaio (200 DP): a dela rasgou                                   |
| Téa     | 4º     | passeio | Falar com o vovô Solomon sobre o emprego, na Loja de Jogos (qualquer período) |
| Joey    | 2º     | item    | Fichas do fliperama (100 DP) para treinar pro torneio                         |
| Joey    | 4º     | passeio | Ir com ele à sala da orientadora, na Escola, de Manhã                         |
| Bakura  | 2º     | item    | Pincéis finos (150 DP) para as miniaturas                                     |
| Bakura  | 4º     | passeio | Escrever a aventura no banco do Parque, à Tarde                               |
| Yugi    | 3º     | passeio | Ajudar o vovô no inventário da Loja de Jogos, à Noite                         |
| Yugi    | 4º     | item    | Cartolina e canetas para os cartazes do torneio (100 DP)                      |

- **Quando vale**: depois que o evento anterior ao do pedido foi vencido e respondido (sem resposta pendente). O 1º
  evento não tem pedido.
- **Vista** (`requestsSeen`): o primeiro encontro depois que o pedido passa a valer toca a cena `ask` no lugar da
  saudação (`greetingScene` olha primeiro o pedido não visto). Até ser visto, o pedido dá "!" no mapa
  (`needsAttention`).
- **Cumprido** (`requestsDone: Record<string, number[]>`, os números dos eventos): passeio no lugar e num período do
  pedido, ou o item entregue em "Dar presente". Toca a cena `done` (depois da cena do passeio, se for passeio). Um
  passeio no lugar certo e período errado é um passeio comum.
- **`openBondEvent`** exige `requestsDone` para o evento com pedido.
- **Saves de hoje**: nenhum tem pedido cumprido, então o próximo evento com pedido de quem está no meio passa a pedir.
  Não há migração: eventos já vencidos não pedem nada, e o pedido aparece normalmente.

### 6. Save (campos opcionais, lidos com `?? {}`)

```ts
outingsTried?: Record<string, string[]>;   // amigo → lugares já experimentados (caderninho)
giftsTried?: Record<string, string[]>;     // amigo → presentes já dados (caderninho)
lastGiftDay?: Record<string, number>;
requestsSeen?: Record<string, number[]>;   // amigo → eventos cujo pedido já foi visto
requestsDone?: Record<string, number[]>;   // amigo → eventos cujo pedido foi cumprido
```

`CAMPAIGN_VERSION` não muda. Um aparelho com o app antigo ignora os campos novos (passeio e presente só existem no novo).

### 7. Telas

- **Menu do encontro** (quem tem laço): no celular, evento (se houver), uma fileira de 3 botões menores (Conversar, Sair
  com…, Dar presente), Duelar e Voltar ao mapa. A fileira usa o `GameIcon` (um ícone por conceito; ícones novos no
  `GAME_ICONS` se faltar). Na tela larga, o `.scene-menu` já quebra linha (`flex-wrap`).
- **Sair com…**: fase `places`, a lista dos lugares abertos no período; o lugar de um pedido em aberto ganha a marca
  "Pedido". Escolher troca o fundo do palco para o do lugar (o `stage.bg`) e toca a fase `outing` (cena do lugar com o
  "+N"; depois a cena `done` do pedido, se for o caso). No fim, o encontro chama `onSpent()` e o `App` faz o mesmo que
  depois de um duelo (mapa, ou epílogo e fim se a campanha terminou).
- **Dar presente**: fase `gifts`, o catálogo com o `Dp` de cada preço; desabilitado sem DP (com quanto falta) ou com o
  presente do dia dado; o item do pedido no topo. Escolher toca a reação (fase `giftThen`, "+N") e volta ao menu.
- **Laços**: no cartão de cada amigo, o pedido em aberto (texto curto) e o caderninho em duas listas (Lugares,
  Presentes), cada item com o selo do gosto.
- Botões novos são `<button>` (iOS) e tocam o som de toque pelo ouvinte global (`buttonSounds.ts`).

### 8. Ferramentas

- `?campaign=passeio`: dia 8, Tier 2 aberto (no Tier 1 os amigos não ficam no mapa em todo período), 2000 DP, o Tristan
  com o 1º evento respondido (pedido do manual valendo, ainda não visto) e a Téa com o 3º respondido (pedido do vovô
  valendo, já visto).
- `proto/story-smoke.ts`: a política sorteia entre duelar, passear (às vezes no lugar de um pedido) e dar presente;
  confere que todo pedido é alcançado e cumprido, que nenhum evento fica preso para sempre e que os 30 dias terminam.
- `proto/economy-smoke.ts`: o DP médio no fim de cada tier com uma política que dá presentes.

## Risks / Trade-offs

- **Menos duelos por campanha** → menos DP e cartas. O passeio não dá DP de propósito (é a troca). O `story-smoke`
  mede o DP no fim de cada tier; se cair demais, ajustar preços no `BALANCE`, não os pontos.
- **Pedido de passeio em período raro** (ex.: Escola à tarde) com o amigo ausente nesse período no Tier 1 → o amigo
  aparece em 2 a 4 períodos por dia no Tier 1 e em todos depois; o smoke confere que todo pedido é cumprido em alguma
  campanha e que a média de dias até cumprir é razoável.
- **Menu do encontro cheio no celular** → a fileira de 3 botões menores; conferir em 375×667 (o menor).
- **Volume de texto** (40 cenas de passeio, 40 reações, 10 pedidos × 2 cenas) → frases curtas; o usuário revisa num
  `falas.md` antes do commit, como nas changes de laço.
- **Fundos ausentes** (fora do git) → degradê, como as outras cenas.

## Migration Plan

1. Modelo (`outings.ts`, `BALANCE`, `state.ts`, `bond.ts`, `encounter.ts`) com testes.
2. `outings.json` com catálogo, gostos, pedidos e falas; `data.test.ts`.
3. Telas (encontro, Laços) e `App` (o passeio gasta o período e pode terminar a campanha).
4. Smoke, revisão das falas pelo usuário e deploy pelo `wrangler`. Voltar atrás é reverter o commit: os campos novos no
   save não quebram a versão anterior.

## Open Questions

- Os textos finais (cenas, reações, pedidos) saem na implementação e passam pela revisão do usuário no `falas.md`.
