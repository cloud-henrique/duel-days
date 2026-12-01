# Tarefas

## 1. Modelo

- [x] 1.1 `data/types.ts`: um tipo só de evento (`title`, `before`, `after`, `pick` obrigatório; saem
      `BondEventChoice` e `BondEventRoutes`); `bondGreetings` com `close` e `friendship`; `epilogue` como `Scene`.
      `balance.ts`: sai `bondChoiceEvent`. `state.ts`: sai o tipo `Route`; `bondRoutes` fica como campo legado comentado
      (o `createCampaign` continua gravando `{}`); entra `bondVersion?: number`. Verificar: `npx tsc --noEmit` aponta só os
      usos que as tarefas seguintes removem.
- [x] 1.2 `bond.ts`: saem `isChoicePending`, `bondChoiceScene`, `chooseRoute`, `choiceOf`, `ROUTE_NAMES` e
      `eventScenes`; `openBondEvent` sem a trava da rota no 4º; `needsAttention` com evento jogável ou resposta pendente;
      `pickScene`, `eventReview` e `epilogue` sem rota (`epilogue` devolve `{ duelist, scene }`). `encounter.ts`:
      `greetingBand` dá `friendship` com 3 eventos vencidos, senão `close` a partir de 2 corações; `eventFor` lê o evento
      direto. Verificar: `bond.test.ts`, `bond-picks.test.ts` e `dialogue.test.ts` ajustados (sem rota) e com casos novos:
      4º abre sem rota, resposta no 3º, saudação de amigo depois do 3º.
- [x] 1.3 `src/story/progress.ts`: `withFriendsOnly` na leitura da campanha sem `bondVersion: 2` (−1 na resposta do 3º
      de quem tem 3 ou mais eventos vencidos sem ela; grava a marca). Verificar: teste com um save de romance e 4 eventos
      (nada pendente, saudação de amigo, epílogo sem lembrança do 3º, rever sem resposta) e com um save parado na escolha
      de rota (o 4º abre com 400); e um save já marcado com o 3º vencido e a resposta pendente continua pedindo a resposta.
- [x] 1.4 `debug.ts`: `last-evening`, `bond`, `bond-late` e as outras sem `bondRoutes` (a Tea passa a ser uma amiga
      com eventos vencidos). Verificar: `debug.test.ts`.

## 2. Falas

- [x] 2.1 `dialogue-tier1.json`: para Tristan, Téa, Joey, Bakura e Yugi, a lista `bondEvents` completa (6 eventos com
      `pick`, seguindo o roteiro da Decisão 4), `bondGreetings` (`close` e `friendship`, revistas sem flerte) e
      `epilogue` (uma cena). Cerca de 2 respostas com `remember` por amigo. O tema do Joey segue as regras de cuidado do
      design. Rodar `python3 scripts/copy_campaign_data.py`. Verificar: `data.test.ts` com as regras da Decisão 5
      (inclusive nenhuma chave `romance` no `dialogue.json`).
- [x] 2.2 Revisar as conversas (os 4 temas) dos 5 amigos atrás de falas com tom de flerte, e trocar as que tiver.
      Verificar: lista das trocadas no `falas.md`.
- [x] 2.3 Revisão do usuário: `openspec/changes/lacos-so-amizade/falas.md` com todas as falas novas e mudadas, legível,
      amigo por amigo e evento por evento (respostas com o tom e as lembranças), mandado ao usuário antes do commit.
      Verificar: aprovação do usuário, com as correções aplicadas. (aprovado sem correções)

## 3. Telas

- [x] 3.1 `EncounterScreen`: sai a fase `choice` (os dois botões de rota) e o botão do 3º evento pendente; o menu
      oferece só o evento aberto ou a resposta pendente. `BondsScreen`: sem o selo de rota e com o subtítulo sem "Amizade e
      romance"; `campaign.css` sem `.route.*`. `App.tsx` e `CampaignEnd.tsx` usam o `epilogue` sem rota. Verificar:
      `campaign.test.tsx` ajustado e `npx tsc --noEmit` limpo.
- [x] 3.2 No navegador (viewport de celular, `?campaign=bond`): um evento do 3º com a resposta nova, a tela de Laços sem
      selo e o `?campaign=last-evening` até o epílogo. Verificar: capturas de tela.

## 4. Conferência

- [x] 4.1 `npx tsx proto/story-smoke.ts` sem rota (200 campanhas: eventos, respostas e epílogo), `npm test`,
      `npx tsc --noEmit` e `npx vite build`. Verificar: tudo passa.
- [x] 4.2 `grep -ri romance src openspec/specs` sem ocorrências fora de comentários de histórico; `CLAUDE.md` atualizado
      (a frase dos laços cita a rota). Verificar: saída do grep.

## Workflow follow-up

- Depois do commit e do deploy, arquivar a change (`/opsx:archive`), que leva as specs delta para `lacos` e `campanha`.
