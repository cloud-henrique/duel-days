# Design

## Context

O save na nuvem (change `save-na-nuvem`) guarda uma linha por e-mail na tabela `saves` do D1 (`data` é o `Progress`
inteiro em JSON; nulo é a lápide). A identidade é o e-mail do JWT do Access (`server/auth.ts`, `identify`); em dev,
`DEV_EMAIL` só para `localhost`. O Access já deixa entrar só quem está na política "Amigos", então "os amigos" são as
contas com linha em `saves`: o servidor não precisa (nem consegue sem token da API) ler a política.

No cliente, o deck ativo mora na campanha (`campaign.decks` + `activeDeck`, `activeDeckOf`). O `DuelScreen` já aceita
qualquer `foe`, `opponent` (id do avatar e nome) e `cpu`. O `migrate` do `progress.ts` copia campo a campo: campo novo do
`Progress` precisa entrar nele, senão some na próxima leitura.

## Goals / Non-Goals

**Goals:**

- Uma rota só de leitura, que recorta o save no servidor e nunca devolve o e-mail.
- Um id de conta estável que sirva depois de endereço no PvP.
- Conferir no navegador sem o `wrangler pages dev` e sem os saves dos amigos.

**Non-Goals:**

- Escrever no save de outra conta (troca de cartas, PvP).
- Guardar o deck do amigo no aparelho: a lista é buscada a cada abertura.
- Esconder alguém da lista (sem opt-in nesta change).

## Decisions

### 1. O recorte é feito no servidor, lendo o `data` de cada linha

`GET /api/friends` faz um `SELECT` de `saves` com `players` (abaixo), faz `JSON.parse` de cada `data` não nulo e monta
`{ id, name, avatar, deck: { name, main, extra } }` com `campaign.decks`/`activeDeck` (mesma regra do `activeDeckOf`: o
deck do `activeDeck` ou o primeiro). Contas sem `campaign`, com JSON inválido ou sem deck ficam de fora; a do próprio
e-mail também.

- O servidor só **saneia** (não valida regras de carta): nome cortado em 20, avatar como texto, cartas como inteiros
  positivos, no máximo 60 no principal e 15 no Extra. As regras do deck ficam no cliente (`validateDeck` com o `cards.json`
  do aparelho), porque o servidor não tem a base de cartas.
- Alternativa descartada: uma coluna/tabela "deck público" gravada a cada PUT. Duplicaria o dado e exigiria mexer no
  contrato do `/api/save`; com ~4 linhas, ler o JSON a cada pedido custa nada.

### 2. Tabela `players` com id aleatório

Migração `0002_players.sql`: `players (email TEXT PRIMARY KEY, id TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL)`.
No pedido da lista, para cada e-mail de `saves` sem linha em `players`, `INSERT OR IGNORE` com um id de 16 bytes
aleatórios em base64url (`crypto.getRandomValues`), num `batch`, e lê de novo. O `OR IGNORE` resolve dois pedidos
simultâneos. A linha de `players` não é apagada com o "Apagar progresso": o id sobrevive (o placar dos outros também).

- Alternativa descartada: hash (HMAC) do e-mail. Com só ~4 e-mails conhecidos, um hash sem segredo seria revertido por
  tentativa; com segredo, viraria mais uma variável a guardar. O id aleatório não carrega nada do e-mail.
- Alternativa descartada: nome de usuário único (decisão do usuário): mais uma tela e mais um passo na entrada.

### 3. Contrato em `server/protocol.ts`

```ts
export interface FriendDeck {
  name: string;
  main: number[];
  extra: number[];
}
export interface Friend {
  id: string;
  name: string;
  avatar: string;
  deck: FriendDeck;
}
// GET /api/friends → 200 { friends: Friend[] } | 401
```

`server/friends.ts` (`listFriends(db, email)` e `handleFriends(req, env)`), testado com o `sqliteD1.ts`;
`functions/api/friends.ts` é só o invólucro, como o `save.ts`. Métodos que não são GET: 405. `Cache-Control: no-store`.

### 4. Cliente: `src/story/friendsClient.ts`

`fetchFriends()` usa o mesmo `fetch` com `redirect: 'manual'` do `syncClient.ts` e devolve `{ ok: true, friends }` ou
`{ ok: false, failure }` com as mesmas falhas (`offline`, `session`, `server`), reaproveitando a classificação do
`syncClient` (extrair a função que lê a resposta, se preciso). Com a sincronização desligada (o `syncMode()` do `App` diferente de `true`, passado como opção:
`?sync=off`, campanha de depuração), devolve falha `off` sem pedir nada.

Para conferir sem servidor: em dev ou com `?debug=1`, `?friends=demo` devolve uma lista fixa de `src/story/__testing__`
com três amigos (decks válidos montados dos decks de duelistas do Tier 1 e um inválido com 4 cópias). A conferência no
navegador usa `127.0.0.1:5180/?friends=demo`.

### 5. Telas e fluxo no `App`

- `Screen` ganha `{ v: 'friends' }` e `{ v: 'friend-duel'; friend: Friend }`. O `trackFor` dá `title` à lista e `duel` ao
  duelo. O `canPull` do motor de sincronização passa a recusar também durante `friend-duel`.
- `src/screens/friends/FriendsScreen.tsx`: `GameTopBar` "Duelar com amigos", estados carregando / falha com "Tentar de
  novo" / vazio / lista. Cada linha é um `<button>` (iOS) com o avatar (`Sprite` do perfil), nome, nome do deck e o
  placar `"2 V · 1 D"`; deck inválido fica `disabled` com o primeiro motivo do `validateDeck`. Na tela larga, a lista
  centralizada com largura máxima, sem composição própria.
- O duelo: `mine` = `activeDeckOf(c)` (inválido → editor, como no encontro), `foe` = deck do amigo, `opponent` =
  `{ id: friend.avatar, name: friend.name }`, `cpu` = `'comum'`. `key` com o id do amigo e um contador, para um duelo
  novo a cada escolha.
- Sem campanha, o botão do título faz o mesmo que o "Meu deck" (`nodeck`).

### 6. Prêmio e placar como funções puras

- `src/campaign/friends.ts`: `applyFriendDuel(state, summary)` → `{ state, dp }`, com o `duelDP` do `rewards.ts` e o
  tier de `currentTier(state)` (o amigo não tem tier; o do jogador acompanha o quanto a economia dele já anda). Vitória:
  base e bônus; derrota e empate: a consolação; desistência: 0 (diferente da campanha, onde ela gasta o período: aqui
  desistir na hora renderia DP sem fim). Não toca em período, coleção, laços nem vitórias. Sem campo novo na campanha.
  Alternativa descartada: valor fixo (100 DP) uma vez por dia por amigo (decisão do usuário).
- `Progress.friendRecord?: Record<string, { wins: number; losses: number }>`, copiado no `migrate`.
  `recordFriendDuel(progress, id, result)` (em `src/story/profile.ts` ou módulo próprio): empate e desistência contam
  como derrota, como no `playerStats`.
- O encerramento usa o `outroReward` com `baseDP`, os bônus e o `totalDP`, sem cartas nem laço. Tudo é gravado no "Continuar" do encerramento, como no duelo da campanha.

## Risks / Trade-offs

- [O deck do amigo é o da última sincronização dele] → aceitável; a lista mostra o que a nuvem tem. Sem data na tela
  nesta change.
- [Save de um amigo com app mais novo e formato de campanha diferente] → o servidor só lê `playerName`, `avatar`,
  `campaign.decks`/`activeDeck`; se não achar, a conta fica fora da lista. O cliente ainda valida o deck.
- [Cartas que este aparelho não conhece] → `validateDeck` acusa "Carta desconhecida" e o amigo fica apagado.
- [Farmar DP repetindo o duelo, que não gasta período] → decisão do usuário: sem limite. Cada vitória ainda exige jogar um
  duelo inteiro contra um deck de verdade, e a desistência não rende. Se a economia desandar, um teto diário entra no
  `BALANCE` sem mudar o resto.
- [Dev sem Access] → `?friends=demo`; o teste da rota usa o `sqliteD1.ts`.

## Migration Plan

1. `npx wrangler d1 migrations apply dueldays-saves --local` e conferir com `wrangler pages dev` (preview "cloud").
2. No deploy: `npx wrangler d1 migrations apply dueldays-saves --remote` **antes** do `wrangler pages deploy`. A tabela
   nova não afeta o `/api/save`.
3. Volta atrás: publicar o deploy anterior; a tabela `players` pode ficar (nada a lê fora da rota nova).
