# Proposta

## Why

Os laços acontecem um amigo de cada vez, dentro do encontro. Falta o que amarra a turma: nenhum momento junta os amigos
quando a história muda de fase (Reino dos Duelistas, Batalha da Cidade, Finais), e entre um encontro e outro os amigos
não existem. Esta é a terceira parte da visual novel (depois de `lacos-so-amizade`, `tempo-e-passeios` e
`lacos-dos-rivais`): **cenas de grupo na passagem de tier** e **mensagens no celular** na manhã de cada dia.

## What Changes

- **Cena de grupo ao abrir um tier**: na primeira vez que o jogador abre o mapa com o Tier 2, o 3 ou o 4 aberto, toca uma
  cena com os amigos do Tier 1 juntos, contando a nova fase (o Yugi indo ao Reino dos Duelistas pelo vovô; a Batalha da
  Cidade começando; as Finais no dirigível). Uma fala da cena é do amigo de laço mais forte, que comenta a amizade com o
  jogador (sem romance). Cada cena toca uma vez só e pode ser revista no Status.
- **Mensagens no celular**: na manhã de cada dia (do dia 2 em diante), chegam de 0 a 2 mensagens curtas de duelistas com
  laço que o jogador já encontrou e com quem tem ao menos 1 coração (amigos e, com a change `lacos-dos-rivais`, a Mai e o
  Kaiba). Cada mensagem tem 2 respostas: a calorosa dá +10 de afinidade, a leve +5, respeitando o teto e o piso. Uma
  mensagem respondida não volta; as não respondidas somem no fim do dia.
- **Celular no mapa**: um botão no cabeçalho do mapa com o número de mensagens do dia ainda sem resposta. Abre o celular
  (lista de conversas, balões, respostas). Ler e responder não gasta período.
- **Saves de hoje**: a campanha já em andamento não vê as cenas dos tiers que já abriram; a do próximo tier toca
  normalmente. Campos novos opcionais, sem mudar a versão do save.
- **Falas novas em pt-BR** (3 cenas de grupo com as variantes do amigo mais próximo e ~42 mensagens), escritas por Claude
  e revisadas pelo usuário num `falas.md` antes do commit.
- Depende da `lacos-dos-rivais` (aplicada antes) para as mensagens da Mai e do Kaiba.

## Capabilities

### New Capabilities

- `cenas-de-grupo`: a cena dos amigos ao abrir o Tier 2, o 3 e o 4, a fala do amigo mais próximo e o rever no Status.
- `mensagens`: as mensagens da manhã (quem manda, quantas, sem repetir), as respostas e a afinidade, o celular no mapa.

### Modified Capabilities

- `campanha`: o cabeçalho do mapa ganha o botão do celular com o número de mensagens do dia.

## Impact

- **Modelo** (`src/campaign/`): `story.ts` novo (cena de grupo pendente e a variante do amigo; entrega das mensagens do
  dia, resposta, expiração); `rng.ts` (propósito novo `messages`); `state.ts` (campos opcionais); `src/story/progress.ts`
  (save antigo marca como vistas as cenas dos tiers já abertos); `debug.ts` (`?campaign=mensagens`).
- **Dados**: `src/campaign/data/story.json` novo, escrito à mão e importado direto (cenas de grupo e mensagens);
  `data.test.ts`.
- **Telas**: `App.tsx` (a cena de grupo antes do mapa); `MapScreen`/`CampaignHeader` (botão do celular);
  `PhoneSheet` novo (o celular, sobre o `Modal`); `StatusScreen` (rever as cenas de grupo); `icons.tsx` (`phone`).
- **Ferramentas**: `proto/story-smoke.ts` (cenas de grupo uma vez por tier aberto; mensagens sem repetir).
- **Specs**: `cenas-de-grupo` e `mensagens` novas; `campanha` modificada.
