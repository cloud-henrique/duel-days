# Proposta

## Why

O usuário decidiu que os laços do jogo são **só de amizade**: o romance sai. Além disso, os eventos de hoje falam dos
sonhos de cada amigo, mas o jogador só duela e diz uma frase de apoio, sem fazer nada por ninguém. O que dá peso a um
laço de amizade é **ajudar o amigo num problema concreto**. Esta change vem antes da `tempo-e-passeios` (passeios que
gastam período, lugares no mapa, presentes) e dos laços com os rivais, que já nascem só de amizade.

## What Changes

- **BREAKING (conteúdo e save)** Sai o romance:
  - a escolha entre amizade e romance no fim do 3º evento;
  - as duas versões do 4º e do 6º evento (fica uma só);
  - a saudação de romance;
  - o epílogo de romance;
  - o selo de rota na tela de Laços e o subtítulo "Amizade e romance".
- **Um problema por amigo, que atravessa os 6 eventos** e que o jogador ajuda a resolver, só na história (cenas,
  resposta e duelo, como hoje):
  - **Tristan**: a moto quebrada (a peça no ferro-velho, o conserto juntos, a primeira volta);
  - **Téa**: o emprego que paga pouco e a viagem a Nova York (o jogador consegue a indicação de um emprego melhor);
  - **Joey**: a situação em casa, com o pai (o jogador convence o Joey a aceitar ajuda e vai com ele falar com a
    orientadora da escola e a assistente social), tratada com cuidado: sem violência em cena, o Joey decide no tempo
    dele;
  - **Bakura**: o RPG que ele inventou (o jogador escreve a aventura com ele, e a turma joga);
  - **Yugi**: a loja do vovô vendendo pouco e, depois, sem o vovô (o jogador ajuda a organizar o torneio da loja e
    cuida dela quando o Yugi vai ao Reino dos Duelistas).
- O 5º e o 6º evento continuam presos ao Tier 2 e ao Tier 3, com a história da série (Serenity, Anel, Faraó, Batalha
  da Cidade), agora amarrada ao problema de cada amigo.
- **O 3º evento ganha uma resposta** (como os outros) no lugar da escolha de rota. Os 6 eventos passam a ter resposta.
- **Saudação de laço**: a de proximidade a partir de 2 corações e a de amigo depois do 3º evento (era a de amizade).
- **A carta do laço continua no 4º evento**, a mesma de hoje.
- **Saves**: quem escolheu romance passa a ver a única versão, sem perder eventos, afinidade nem a carta do laço. A
  campanha não recomeça e a versão do save não muda.
- **Falas novas em pt-BR**, no tom das atuais (com `{nome}` e `{m|f|n}`), escritas por Claude e revisadas pelo usuário
  num `falas.md` antes do commit.
- Fora desta change: ajudar como ação no mapa (ir a um lugar, gastar período, levar um item comprado com DP). Isso vem
  na `tempo-e-passeios`.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `lacos`:
  - sai o requisito "Amizade ou romance";
  - o 4º evento deixa de pedir a escolha de rota;
  - a escolha de resposta passa a valer para os 6 eventos;
  - a tela de Laços deixa de mostrar a rota;
  - requisito novo: a história de ajuda de cada amigo;
  - requisito novo: saves com rota (romance ou amizade) continuam valendo.
- `campanha`:
  - a saudação conforme o laço passa a ter só proximidade e amigo;
  - o epílogo tem uma versão só;
  - o save da campanha guarda as escolhas, não as rotas.

## Impact

- **Modelo da campanha**:
  - `src/campaign/bond.ts`: sai `chooseRoute`, `isChoicePending`, `bondChoiceScene`, `choiceOf`, `ROUTE_NAMES`;
    `eventScenes`, `eventReview` e `epilogue` sem rota;
  - `encounter.ts`: `greetingBand` sem rota;
  - `state.ts`: o tipo `Route` sai; `bondRoutes` fica só como campo legado, ignorado;
  - `data/types.ts`: um tipo só de evento (com `pick` obrigatório), saudação de laço e epílogo sem romance;
  - `src/story/progress.ts`: leitura do save antigo (escolhas pendentes do 3º evento);
  - `debug.ts`: as campanhas de depuração sem rota.
- **Dados**: `src/campaign/data/dialogue-tier1.json` (os 6 eventos, as saudações e o epílogo dos 5 amigos, reescritos);
  `dialogue.json` regerado pelo `copy_campaign_data.py`; `data.test.ts` com as regras novas (sem romance em nenhum
  lugar).
- **Telas**: `EncounterScreen` (sem a fase de escolha de rota), `BondsScreen` e `campaign.css` (sem o selo de rota).
- **Testes e ferramentas**: `bond.test.ts`, `bond-picks.test.ts`, `dialogue.test.ts`, `campaign.test.tsx`,
  `proto/story-smoke.ts`.
- **Specs**: `lacos` e `campanha`.
