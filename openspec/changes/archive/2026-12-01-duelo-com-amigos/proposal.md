# Proposta

## Why

Os ~4 amigos montam decks diferentes na campanha, mas nenhum vê o deck do outro: o jogo é só cada um contra a CPU com
os decks dos duelistas. Duelar contra o deck de um amigo (pilotado pela CPU) é o primeiro passo social e prepara o PvP
online do futuro: a conta de cada amigo ganha uma identidade que não expõe o e-mail e os decks passam a circular como
dados entre aparelhos, validados por quem recebe.

## What Changes

- **Rota `/api/friends`** (Pages Function em `functions/` + lógica em `server/`, lendo o D1 `dueldays-saves`): devolve,
  de cada outra conta com save na nuvem e campanha começada, só o id opaco, o nome do perfil, o avatar e o deck ativo
  (nome, principal e Extra). Nunca o save inteiro e nunca o e-mail. A conta de quem pede fica de fora.
- **Id opaco por conta**: uma tabela nova no D1 (`players`) dá a cada e-mail um id aleatório fixo, criado na primeira
  vez que a conta aparece na lista. É a chave do placar e servirá de endereço no PvP. Sem nome de
  usuário novo: a tela mostra o nome e o avatar do perfil.
- **"Duelar com amigos" no título**: um botão novo na tela de título abre a lista dos amigos (avatar, nome, nome do deck
  e o placar contra ele). Tocar num amigo começa o duelo: o deck ativo do jogador contra o deck do amigo, pilotado pela
  CPU de sempre no perfil `comum`. Sem campanha, o botão leva à mesma tela "sem deck" do "Meu deck".
- **Deck validado por quem recebe**: o deck do amigo passa pelo `validateDeck` (sem a coleção); um deck inválido aparece
  apagado na lista, com o motivo, e não pode ser escolhido.
- **DP como na campanha, sem limite**: cada duelo com amigo dá DP pela mesma regra dos duelos da campanha (a base do
  tier atual do jogador e os bônus de vida sobrando, vitória rápida e sem arranhão; derrota e empate dão a consolação).
  A desistência não dá DP. O duelo não gasta período, não dá carta, não mexe em laço nem em tier.
- **Placar à parte**: vitórias e derrotas contra cada amigo ficam num registro próprio do save, pelo id opaco, fora das
  estatísticas do perfil e do Status da campanha.
- **Save**: um campo novo opcional (o placar no `Progress`). A versão do save não muda.
- Fora desta change: PvP em tempo real, troca de cartas, escolher quais amigos aparecem (todos da política "Amigos" com
  save aparecem).

## Capabilities

### New Capabilities

- `duelo-com-amigos`: a lista dos amigos pela rota `/api/friends` (o que ela devolve e o que nunca devolve), o id opaco,
  a validação do deck recebido, o duelo contra o deck do amigo, o DP do duelo e o placar à parte.

### Modified Capabilities

- `tela-de-titulo`: a entrada "Duelar com amigos" passa a fazer parte das entradas do título.

## Impact

- `server/` (`friends.ts` novo, `protocol.ts` com o contrato da lista) e `functions/api/friends.ts`; migração nova em
  `migrations/` (tabela `players`), aplicada local e remota.
- `src/story/` (cliente da lista, o placar no `Progress`), `src/campaign/` (o DP do duelo com amigo pela regra do
  `duelDP`), `src/App.tsx` (telas `friends` e o duelo com amigo), `src/screens/title/TitleScreen.tsx` e uma
  tela nova em `src/screens/friends/`.
- O `DuelScreen` não muda: recebe o deck do amigo como `foe` e o perfil `comum` como `cpu`.
- Sem rede, sem Access (dev sem `wrangler pages dev`) ou com `?sync=off`, a lista mostra o aviso e "Tentar de novo".
