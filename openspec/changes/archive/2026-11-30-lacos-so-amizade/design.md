# Design

## Context

- **Modelo** (`src/campaign/bond.ts`, change `lacos-ate-o-fim`):
  - 6 eventos por amigo do Tier 1; o 5º espera o Tier 2 e o 6º, o Tier 3 (`bondEventTier`);
  - o 3º termina com a escolha de rota (`BondEventChoice`, `isChoicePending`, `chooseRoute`), e o 4º só abre com ela
    feita;
  - o 4º e o 6º têm uma versão por rota (`BondEventRoutes`);
  - os outros eventos terminam com uma resposta (`pick`), gravada em `bondPicks`; `bondPicksFrom` marca os eventos
    vencidos antes de a resposta existir, que nunca a pedem;
  - saudação por faixa (`greetingBand`): rota escolhida, senão "próximos" a partir de 2 corações;
  - epílogo do amigo com mais eventos, na versão da rota, com as lembranças (`remember`) antes da última fala.
- **Dados**: os eventos, as saudações de laço e o epílogo dos 5 amigos vêm do `dialogue-tier1.json`, que substitui o
  momento inteiro do nativo no `copy_campaign_data.py` (o merge é por momento). Saída: `dialogue.json`.
- **Save**: `CampaignState.bondRoutes: Record<string, Route>` é obrigatório no tipo e sempre criado (`{}`). O save vai à
  nuvem e pode ser lido por um aparelho com o app ainda antigo até o PWA se atualizar.
- **Telas**: `EncounterScreen` tem a fase `choice` (os dois botões de rota); `BondsScreen` mostra o selo de rota
  (`.route.friendship`/`.route.romance` no `campaign.css`).

## Goals / Non-Goals

**Goals:**

- Nenhum vestígio de romance no jogo: dados, telas, specs e campanhas de depuração.
- Cada amigo com um problema concreto que o jogador ajuda a resolver ao longo dos 6 eventos.
- Os 6 eventos iguais na forma: cena de antes, duelo, cena de depois e resposta.
- Saves de hoje continuam do mesmo ponto, sem pedir nada novo sobre eventos já vencidos.

**Non-Goals:**

- Ajudar como ação no mapa (ir a um lugar, gastar período, levar um item comprado com DP): change `tempo-e-passeios`.
- Laços com os rivais: change à parte, depois desta.
- Mudar afinidade, pontos, carta do laço, tiers de abertura ou a economia.
- Conversas (os 4 temas) e saudações comuns: ficam como estão, só revisadas para não ter tom romântico.

## Decisions

### 1. Um tipo só de evento

`BondEventChoice` e `BondEventRoutes` saem. Todo evento passa a ser:

```ts
interface BondEvent {
  title: string;
  before: Scene;
  after: Scene;
  pick: BondPick;
}
```

- `pick` vira obrigatório: o 3º ganha resposta como os outros, e o `data.test.ts` confere 2 ou 3 opções em todos.
- `eventScenes(ev)` some (era só para escolher a rota); quem usava lê `ev.before`/`ev.after`.
- Saem de `bond.ts`: `isChoicePending`, `bondChoiceScene`, `chooseRoute`, `choiceOf`, `ROUTE_NAMES`. O
  `openBondEvent` perde a trava do 4º (escolha de rota); o `needsAttention` fica com evento jogável ou resposta
  pendente.
- `BALANCE.bondChoiceEvent` sai.

**Alternativa descartada**: manter os tipos e só apagar o lado de romance dos dados. Deixaria código morto e uma
escolha de uma opção só no 3º.

### 2. Saudação e epílogo sem rota

- `bondGreetings?: { close: Scene[]; friendship: Scene[] }`. A faixa `friendship` passa a valer **depois do 3º evento
  vencido** (era "rota amizade escolhida"), e `close` a partir de 2 corações antes disso. `GreetingBand` fica
  `'close' | 'friendship' | null`. Assim os saves com romance caem direto na faixa de amigo.
- `epilogue?: Scene` (antes `{ friendship; romance }`). `epilogue(s)` devolve `{ duelist, scene }`, sem `route`.
- `CampaignEnd` e o `App`, que liam a rota do epílogo, deixam de ler.

### 3. Save: o campo legado e a resposta do 3º

- **`bondRoutes` fica no tipo como campo legado** (`bondRoutes?: Record<string, string>`, comentado como não usado) e o
  `createCampaign` continua gravando `{}`. Motivo: um aparelho com o app antigo que puxe o save da nuvem antes de se
  atualizar lê `s.bondRoutes[key]` sem checar; sem o campo, ele quebraria. Nada no código novo lê o campo.
- **A resposta nova do 3º evento não pode aparecer em save antigo.** Na leitura (`campaignOf` em
  `src/story/progress.ts`), uma campanha sem a marca `bondVersion: 2` passa por `withFriendsOnly`:
  - para cada amigo com 3 ou mais eventos vencidos e sem resposta gravada no 3º, grava `bondPicks[key][3] = -1`
    ("sem resposta, save antigo");
  - grava `bondVersion: 2`, para a migração não rodar de novo (sem a marca, um 3º evento vencido depois, com a
    resposta pendente porque o app fechou, levaria o −1 por engano).
- `pendingPick` já trata como respondido o que não é `undefined`, então o −1 não pede nada. `eventReview` e `epilogue`
  leem `options[-1]` como ausente: o rever mostra a cena sem resposta e o epílogo não ganha lembrança. Um teste cobre
  isso.
- O 4º evento perde a trava da rota, então um save parado na escolha de rota (3 eventos, sem rota) segue: o 4º abre
  com 400 de afinidade.
- `CAMPAIGN_VERSION` não muda: a campanha não recomeça.

**Alternativa descartada**: usar o `bondPicksFrom` (subir para os eventos vencidos). Ele apagaria respostas pendentes
legítimas do 4º em diante de quem fechou o app antes de responder.

### 4. As histórias de ajuda

Cada amigo tem um problema que atravessa os 6 eventos. O 5º e o 6º continuam na história da série (Reino dos
Duelistas e Batalha da Cidade) e amarram o problema a ela. O duelo continua sendo contra o próprio amigo, com um
motivo na cena. Títulos e falas que já servem ficam; o resto é reescrito. Roteiro:

**Tristan: a moto**

| #       | Título (provisório)   | O que acontece                                                                                                          |
| ------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 1       | A moto que não pega   | O Tristan empurra a moto até a escola; sem dinheiro para a oficina. Duelo para esfriar a cabeça.                        |
| 2       | O ferro-velho         | Os dois procuram a peça no ferro-velho; quem perder o duelo carrega as peças.                                           |
| 3       | Graxa até o cotovelo  | Consertam juntos na garagem; ele conta que sempre é o amigo que só entra na briga. O jogador oferece ajuda até o fim.   |
| 4       | A primeira volta      | A moto pega. Antes da volta, o "último teste" antes de desafiar o Joey. Carta: Cyber Commander.                         |
| 5       | Uma carta da Serenity | (Tier 2) Com o Joey no Reino, o Tristan cuida da família dele de moto; o jogador ajuda a responder a carta da Serenity. |
| 6       | Na linha de frente    | (Tier 3) A moto leva a Serenity até a Batalha da Cidade; os dois montam o plano.                                        |
| Epílogo |                       | Uma volta de moto pela cidade; o empate com o Joey.                                                                     |

**Téa: o emprego e Nova York**

| #       | Título (provisório)         | O que acontece                                                                                                                                                |
| ------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1       | O segredo do Burger World   | Fica: o emprego escondido, a promessa e o milk-shake.                                                                                                         |
| 2       | Passos depois do expediente | Fica, com uma fala nova: o salário mal cobre a passagem.                                                                                                      |
| 3       | O pote da passagem          | O pote não enche; o jogador promete achar um trabalho que pague melhor.                                                                                       |
| 4       | A indicação                 | O jogador conseguiu uma indicação (o vovô do Yugi conhece uma escola de dança que precisa de monitora). Duelo antes da entrevista. Carta: Shining Friendship. |
| 5       | O símbolo da amizade        | (Tier 2) Fica: deixada para trás; o emprego novo deixa ela ir ver os amigos.                                                                                  |
| 6       | A audição ao vivo           | (Tier 3) A versão de amizade: a audição no dia da final; o jogador ajuda a decidir.                                                                           |
| Epílogo |                             | A fita mandada, o pote cheio; "vou continuar tentando".                                                                                                       |

**Joey: em casa** (com cuidado: o problema é dito, não mostrado; nada de violência em cena; o Joey decide no tempo
dele; a ajuda vem de adultos de confiança)

| #       | Título (provisório)    | O que acontece                                                                                                                        |
| ------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1       | O recorde da máquina   | Fica; uma fala nova: ele não tem pressa de ir para casa.                                                                              |
| 2       | O torneio do fliperama | Fica; ele anda dormindo na casa do Tristan "de vez em quando".                                                                        |
| 3       | Depois da final        | Ele conta: o pai bebe, a luz foi cortada, ele dá conta sozinho. O jogador diz que dá para pedir ajuda.                                |
| 4       | A conversa na escola   | O Joey aceita: os dois vão falar com a orientadora, que chama a assistente social. Duelo antes, para acalmar. Carta: Flame Swordsman. |
| 5       | A promessa da Serenity | (Tier 2) Fica; com a casa mais tranquila, ele vai ao Reino pela irmã.                                                                 |
| 6       | Antes do Marik         | (Tier 3) A versão de amizade; as coisas em casa melhorando.                                                                           |
| Epílogo |                        | A revanche do fliperama; "melhores amigos de duelo".                                                                                  |

**Bakura: o RPG**

| #       | Título (provisório)           | O que acontece                                                                                           |
| ------- | ----------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1       | Miniaturas no banco do parque | Fica.                                                                                                    |
| 2       | Uma partida de RPG            | Fica; o jogo dele não tem história ainda, e ele pede ajuda.                                              |
| 3       | Os amigos que se afastaram    | Fica; o jogador propõe escrever a aventura junto, para chamar a turma.                                   |
| 4       | A aventura no gramado         | A turma joga a aventura que os dois escreveram. Duelo "pela tradição". Carta: Dian Keto the Cure Master. |
| 5       | A voz do Anel                 | (Tier 2) Fica; o jogador escreve com ele uma regra nova: "ninguém joga sozinho".                         |
| 6       | O outro Bakura                | (Tier 3) A versão de amizade: "o meu jogo ainda é meu".                                                  |
| Epílogo |                               | A miniatura do jogador para a mesa de RPG.                                                               |

**Yugi: a loja do vovô**

| #       | Título (provisório)          | O que acontece                                                                             |
| ------- | ---------------------------- | ------------------------------------------------------------------------------------------ |
| 1       | A vitrine da loja            | Fica.                                                                                      |
| 2       | O quebra-cabeça de oito anos | Fica.                                                                                      |
| 3       | Depois de fechar a loja      | A loja vende pouco desde que abriu uma grande no centro; o jogador sugere um torneio.      |
| 4       | O torneio da loja            | Os dois organizam o torneio, a loja enche e a final é entre eles. Carta: Mirror Force.     |
| 5       | A outra voz do Enigma        | (Tier 2) O vovô foi levado; o jogador promete cuidar da loja enquanto o Yugi vai ao Reino. |
| 6       | O nome do Faraó              | (Tier 3) A versão de amizade.                                                              |
| Epílogo |                              | O tabuleiro para três; "a amizade é o melhor jogo que existe".                             |

- Cada evento tem uma resposta (2 ou 3 opções, tons `good`/`neutral`/`bad`) que fala da ajuda; cerca de 2 por amigo
  com `remember` para o epílogo.
- As falas seguem o tom das atuais: frases curtas, `{nome}`, `{m|f|n}` quando o tratamento importa, as expressões que
  o `chars.ts` conhece.
- A saudação de amigo (`friendship`) e a de proximidade (`close`) são revistas para tirar o que soar como flerte.

### 5. Regras do `data.test.ts`

- Todo amigo com laço tem 6 eventos, todos com `before`, `after` e `pick` de 2 ou 3 opções, com um `good` ao menos.
- Nenhum evento tem `friendship`, `romance` ou `choice`; `bondGreetings` tem só `close` e `friendship`; `epilogue` é uma
  cena.
- Nenhuma chave `romance` em todo o `dialogue.json`.
- Nenhuma fala de evento entrega carta (a do laço vem do modelo), como hoje.

## Risks / Trade-offs

- **App antigo lendo o save novo** → fica o `bondRoutes: {}`. Com ele vazio e 3 eventos vencidos, o app antigo
  mostraria a escolha de rota até se atualizar. É raro (o PWA se atualiza ao abrir) e não estraga o save: a rota
  gravada lá é ignorada aqui.
- **O tema do Joey é sensível** → o texto não mostra violência, não culpa o Joey e mostra a ajuda vinda de adultos de
  confiança. O usuário revisa essas falas com atenção.
- **Volume de texto** (5 amigos × 6 eventos, saudações e epílogos) → reaproveitar as falas que já servem e mandar ao
  usuário um `falas.md` legível, evento por evento, antes do commit.
- **Jogadores com eventos já vencidos** não veem as cenas novas desses eventos (só pelo "Rever"). Aceito.

## Migration Plan

1. Modelo e tipos sem rota, com a migração do save (Decisão 3) e os testes.
2. Falas reescritas no `dialogue-tier1.json`, `copy_campaign_data.py` e revisão do usuário pelo `falas.md`.
3. Telas sem a escolha e sem o selo.
4. Deploy normal pelo `wrangler`. Voltar atrás é reverter o commit; o `bondVersion` e os −1 no save não quebram a
   versão anterior (campos extras e um índice que ela lê como ausente).

## Open Questions

- Os títulos e as falas finais saem na implementação e passam pela revisão do usuário no `falas.md`.
