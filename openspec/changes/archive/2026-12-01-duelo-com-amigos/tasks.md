# Tarefas

## 1. Servidor

- [x] 1.1 `migrations/0002_players.sql` (tabela `players`, Decisão 2) e `server/testing/sqliteD1.ts` aplicando as
      migrações em ordem. Verificar: `npx wrangler d1 migrations apply dueldays-saves --local` roda e os testes do
      `handler.test.ts` continuam passando.
- [x] 1.2 `server/protocol.ts` (`Friend`, `FriendDeck`) e `server/friends.ts` (`listFriends`, `handleFriends`): recorte e
      saneamento da Decisão 1, ids da Decisão 2, sem a própria conta, 401 sem identidade, 405 fora do GET, `no-store`.
      Verificar: `server/friends.test.ts` com os cenários "Três amigos com campanha", "Amigo sem campanha ou com o
      progresso apagado", "Pedido sem identidade", "Resposta sem e-mail e sem o resto do save" (nenhum valor da resposta
      contém `@`), id estável entre pedidos e após trocar o nome, JSON inválido ignorado, listas de cartas cortadas.
- [x] 1.3 `functions/api/friends.ts` (invólucro). Verificar: com `npx vite build && npx wrangler pages dev dist --port 8788
    --binding DEV_EMAIL=dev@duel-days.test` e dois saves locais no D1, `curl http://localhost:8788/api/friends` devolve o
      outro save recortado.

## 2. Modelo: prêmio e placar

- [x] 2.1 `src/campaign/friends.ts` (`applyFriendDuel`, pelo `duelDP` com o `currentTier`, desistência sem DP).
      Verificar: `friends.test.ts` com "Vitória no Tier 2", "Vitórias repetidas no mesmo dia", "Derrota", "Desistência" e
      "Período intacto" (dia, período, coleção, laços e vitórias iguais).
- [x] 2.2 `Progress.friendRecord?`, copiado no `migrate`, e `recordFriendDuel` (empate e desistência como derrota).
      Verificar: teste do `migrate` mantendo o campo e "Derrota no placar" (estatísticas do perfil iguais).

## 3. Cliente da lista

- [x] 3.1 `src/story/friendsClient.ts` (`fetchFriends`, falhas como no `syncClient`, `off` sem pedir) e a lista fixa do
      `?friends=demo` (dev ou `?debug=1`) com três amigos válidos e um com 4 cópias. Verificar: teste com `fetch` falso
      para 200, sem rede, `opaqueredirect` e sincronização desligada.

## 4. Telas

- [x] 4.1 `TitleScreen`: botão "Duelar com amigos" (`GameIcon` existente, sem caractere como ícone); sem campanha vai ao
      `nodeck`. Verificar: `title.test.tsx` com "Duelar com amigos" e "Sem campanha".
- [x] 4.2 `src/screens/friends/FriendsScreen.tsx` (+ CSS): carregando, falha com "Tentar de novo", vazio e lista com
      avatar, nome, nome do deck e placar; deck inválido `disabled` com o motivo. Verificar: teste de render com "Lista
      com placar", "Sem rede", "Nenhum amigo", "Deck com carta desconhecida" e "Deck com 4 cópias".
- [x] 4.3 `App.tsx`: telas `friends` e `friend-duel`, `trackFor`, `canPull` recusando durante `friend-duel`, duelo com
      perfil `comum`, deck do jogador inválido levando ao editor, encerramento com o DP e os bônus,
      gravação no "Continuar" e volta à lista. Verificar: teste do `App` (ou do fluxo) para "Começar o duelo" e a volta à
      lista com o placar atualizado.
- [x] 4.4 No navegador (`preview_start "dev"`, origem `127.0.0.1:5180/?friends=demo`), em 390×844 e 1440×900: título →
      lista → duelo contra um amigo até o fim (desistir serve) → encerramento → lista com o placar. Verificar: capturas de
      tela e console sem erros.

## 5. Fechamento

- [x] 5.1 CLAUDE.md: a rota `/api/friends`, a tabela `players`, `?friends=demo` e o `migrations apply --remote` antes do
      deploy. Verificar: o trecho cita os arquivos que existem.
- [x] 5.2 `npx tsc --noEmit`, `npm test` e `openspec validate duelo-com-amigos --strict`. Verificar: tudo passa (os
      avisos "animation was canceled" já conhecidos do `IntroOutro.test.tsx`/`Toss.test.tsx` não contam).

## Workflow follow-up

- Mandar o material de revisão (capturas e resumo) pelo SendUserFile antes do commit.
- Commit, migração remota (`npx wrangler d1 migrations apply dueldays-saves --remote`), deploy, arquivar e push só
  quando o usuário pedir, cada um separado.
