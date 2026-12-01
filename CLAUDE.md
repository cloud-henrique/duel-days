# CLAUDE.md

Jogo pessoal de Yu-Gi-Oh! (era Duel Monsters) para ~4 amigos: visual novel com mapa/hub + duelos no formato **Speed Duel**
(sem Skills) com as cartas oficiais da era. PWA único (Vite + React + TypeScript) para iOS e Android, sem loja e com um backend só: o save na nuvem (`functions/` + D1). Tudo em **português (pt-BR)**:
interface, textos, comentários e conversa com o usuário.

## Comandos

```bash
npm run dev                         # dev server (porta 5173; use --port 5180 se o labeler estiver aberto)
npx tsc --noEmit                    # tipos (rode antes de commitar)
npm test                            # testes de unidade (Vitest; arquivos src/**/*.test.ts(x))
npx vite build                      # build de produção (PWA)
npx vite preview --port 5181 --host 127.0.0.1   # serve o dist/ (é o que o túnel do celular aponta)

npx vite build && npx wrangler pages deploy dist --project-name dueldays --branch main   # produção: https://dueldays.pages.dev (Cloudflare Pages + Access, leva as `functions/`); o push NÃO publica; migração nova? `migrations apply --remote` ANTES
npx vite build && npx wrangler pages dev dist --port 8788 --binding DEV_EMAIL=dev@duel-days.test   # app + /api/save com D1 local (preview_start "cloud")
npx wrangler d1 migrations apply dueldays-saves --local|--remote   # tabelas do save (migrations/)
npx tsx proto/smoke.ts 500          # CPU x CPU com decks aleatórios do pool: travas, laços, erros de Lua (--barata: política da CPU; --deuses: decks densos com os 3 Deuses Egípcios)
npx tsx proto/monkey.ts 100         # mesmo código do Worker (DuelDriver) com os decks da campanha (--cpu=barata|busca[:N])
npx tsx proto/difficulty.ts 40      # dificuldade: cada duelista x deck inicial, CPU nova dos dois lados, contra a meta do tier
npx tsx proto/tier-balance.ts 12    # pares dentro de cada tier, "chefe vence a maioria" e o final vence o chefe (--tier=N: só um tier)
npx tsx proto/story-smoke.ts        # 200 campanhas de 30 dias pelo modelo: cenas, eventos, respostas, passeios, presentes, pedidos, chefe e epílogo
npx tsx proto/economy-smoke.ts      # pacotes da campanha (70/20/10 no slot), decks válidos (inicial e oponentes) e preços dos presentes
npx tsx proto/sort-check.ts         # ordenar o topo do Deck (SORT_CARD) contra o motor real
node proto/shop-e2e.mjs [url] [--reduzir]   # loja no WebKit contra o dev server (?campaign=shop): comprar, abrir, caixa
node proto/deck-e2e.mjs [url] [--reduzir]   # editor no WebKit (dev server): gaveta, ordem, zoom, arrastar, recusa, Coleção
node proto/screens-e2e.mjs [url]     # telas fora do duelo na tela larga (1440×900, 1280×650, 1024×768): editor, Coleção, loja, mapa, Laços
node proto/webkit-e2e.mjs [url] [normal|rápida|desligada] [--reduzir] [--turno]   # fluxo no WebKit (Playwright) contra o preview
node proto/duel-e2e.mjs [url] [--reduzir]   # duelo inteiro no WebKit, na velocidade normal: mede se fica preso numa encenação
npx tsx proto/move-reason.ts        # confere o `reason` do MSG_MOVE (patch do ocgcore-wasm)
npx tsx proto/lockstep/run.ts 10    # protótipo do PvP em lockstep: retransmissor + 2 processos com motor próprio; mesmo vencedor e resumo nos dois lados, quedas com reaplicação (--atraso=ms, --sem-queda, --acaso=0.2, --sabotar: tem de acusar dessincronia)
npx tsx proto/lockstep/interleave.ts 20   # o mesmo duelo sozinho e intercalado com outros no mesmo motor: só a ordem das CARD_HINT muda (--sem-dicas: tudo igual)
```

Pipeline de dados (gera arquivos NÃO versionados; veja README): `npm run fetch-data`, `python3 scripts/import_dm.py` (era DM:
data OCG até 2004-09-30, caixas TCG, português; correções em `raw/overrides/text.pt.json`),
`python3 scripts/export_data.py` (+ relatório `raw/import/report.md`), `.venv/bin/python scripts/fetch_card_art.py` (small/large/cropped + verso), `.venv/bin/python scripts/copy_card_icons.py` (ícones de atributo/tipo do app nativo e propriedades do `cardicons.png` do Tag Force 3 no PPSSPP → `public/card-icons/`), `python3 scripts/copy_sounds.py` (efeitos do duelo do app nativo, do Tag Force, convertidos com `afconvert` → `public/sounds/*.m4a`; macOS), `python3 scripts/copy_brand.py` (logo "Yu-Gi-Oh!" do título → `public/brand/`, fora do git), `.venv/bin/python scripts/copy_coin_sprite.py` (moeda do WCT 2004, folha baixada à mão em `raw/wct2004/coin.png` → strip de 17 quadros em `public/sprites/coin.png`, fora do git; sem ela, a moeda desenhada),
`python3 scripts/copy_campaign_data.py` (Tier 1 do nativo + `tiers.json` + `decks.json` + `dialogue-tier*.json` →
`src/campaign/data/`, versionados; troca arte alternativa pelo id original; as coleções saem do booster filtrado pelo `colecoes.json`, e para com erro em carta fora do booster ou coleção sem lista), `python3 scripts/curate_collections.py [--json]` (só propõe as listas curadas, pela nota de cada carta → `raw/import/colecoes-proposta.json`; a lista que vale é a do `colecoes.json`, ajustada à mão), decks dos duelistas (`python3 scripts/fetch_deck_recipes.py [--only=chave,…]`
→ `python3 scripts/build_decks.py --candidatas` → `npx tsx proto/deck-pick.ts 20` → `python3 scripts/build_decks.py`: receitas "Anime Decks" do YGOPRODeck, cortadas para 30
(`cut`: proporção por tipo, a assinatura e o `KEEP` ficam), escolhidas por torneio contra o deck inicial com a CPU nova, perto da meta do tier; confira com `proto/difficulty.ts`), `.venv/bin/python scripts/copy_tfs_backgrounds.py` (fundos das cenas do zip "Events" do Tag Force Special, baixado à mão
em `raw/tfs/events.zip` → `public/campaign/bg-*.jpg`, fora do git), `python3 scripts/copy_campaign_assets.py` (mapa, fundos dos lugares, capas dos pacotes e as 8
músicas do nativo → `public/campaign/` e `public/music/`, fora do git), `.venv/bin/python scripts/extract_action_icons.py` (recorta o `actions.png` do Tag Force; o ícone de cada ação se escolhe em `npm run icon-labeler`, porta 5174, e fica em `assets/action-icons/labels.json`), `npm run build-characters`, `.venv/bin/python scripts/build_sprites.py` (o Strings não está no conjunto do Spriters Resource: o zip
baixado à mão fica em `raw/zips/Strings.zip`, com só `neutral` e `worried`, entrada manual no `manifest.json`/`labels.json`).
Ícones do PWA (o redemoinho da Polimerização, o `SPIRAL` do `PolyCard`, em ciano sobre o fundo do HUD; o favicon é uma espiral simplificada em `icon-small.svg`; arte própria, os binários são versionados): edite `assets/app-icon/*.svg` e rode `node scripts/build_app_icons.mjs`
(Playwright; se faltar o Chromium da revisão certa, `CHROMIUM_PATH=<chrome-headless-shell>`) → `public/icons/*` e `public/favicon.ico`.
Fundo de colmeia com circuito (arte própria, versionada): `node scripts/build_circuit.mjs` → `src/ui/circuit.svg`, usado
pelo `.hexbg` do `styles.css`.

## Arquitetura

- `src/engine/`: ocgcore (EDOPro) em WASM, **build síncrono** (`ocgcore-wasm`, sem JSPI).
  - **Formato**: `src/game/format.ts` (`FORMAT`, change `speed-duel`) é a fonte única das regras: modo `MODE_SPEED` do
    ocgcore (3 colunas, sem Main Phase 2), LP 4000, mão de 4, colunas em jogo (`mzone`/`szone` 1–3; Campo é a `szone` 5),
    deck 20–30, Extra ≤ 5. Motor, tela, editor e campanha leem dele; nunca fixe 8000, 5 colunas ou 40 cartas.
  - `session.ts` cria o duelo (no modo do `FORMAT`), carrega `constant.lua` e `utility.lua` e **embaralha o deck por conta própria**
    (o core não embaralha; a compra sairia na ordem inversa da lista).
  - `driver.ts` (`DuelDriver`): avança o motor, responde pela CPU (jogador 1, pela busca) e pelos prompts automáticos (pela
    política barata), **registra todas as respostas** (`session.log`, base das cópias), tem orçamento de passos/tempo (o
    tempo de pensar da CPU não conta), manda os steps aos poucos (`onProgress` → mensagem `steps`, antes de cada decisão
    da CPU: a tela encena enquanto ela pensa) e devolve `prompt`/`end`/`error` com os **`steps`**: os beats (acontecimentos visíveis) desde a última
    mensagem, em ordem. O retrato do tabuleiro vai só no **último beat de cada passo do motor** (a consulta só vê o fim do
    passo); o primeiro beat depois de cada jogada da CPU leva `think`. É o mesmo código no Worker e nos testes em Node.
  - `beats.ts` (puro): `toBeats` (mensagem → beat; `MOVE` + `SUMMONING`/`SET` viram um beat só; movimentos seguidos tocam
    juntos), `classifyMove` (pelo `reason` do `MSG_MOVE`), `beatText` (o **único** texto do narrador e do histórico) e
    `locKey` (a chave de lugar `p:zone:seq`, também o `data-loc` da tela).
  - `host.ts` trata as mensagens; `worker.ts` é só o invólucro; `inline.ts` roda o motor na thread principal (`?engine=inline`).
  - A CPU (change `cpu-estrategica`; nenhum tier erra de propósito):
    - `search.ts` (`decide`): em cada decisão com escolha real, simula cada opção numa **cópia do duelo** e fica com a de
      melhor nota; empate fica com passar (sem jogadas inúteis). Perfis em `PROFILES`: `comum` (honesto) e `chefe` (vê a
      mão e as viradas do jogador; teto maior). O perfil vem da mensagem `start` (`cpuFor` da campanha).
    - Cópia = `forkDuel` (`session.ts`): o ocgcore não copia estado, mas é determinístico; recria com a mesma semente e
      reaplica o registro (~12 ms no WebKit). A continuação vai até o fim do turno (ou a próxima jogada livre do oponente),
      nunca até a compra do jogador.
    - **Honestidade do comum é pela forma da simulação**: o jogador nunca responde nas continuações (`honestOpponent`), a
      avaliação só lê o público do lado dele e ataque contra monstro virado tem nota estimada (não simulada).
    - `cpu.ts`: `cpuRespond`, a política barata determinística (prior da busca, continuações e prompts automáticos), e
      `randomRespond`, a antiga aleatória, só para os testes de estresse. `evaluate.ts`: a nota (pesos só no `EVAL`).
      As peças do Exodia (`EXODIA_PIECES` em `view.ts`) valem muito no `cardValue` e no `EVAL.exodiaPiece`: sem isso a CPU
      as descartava (as de menor ATK) e o deck acabava antes de juntar as 5.
      `view.ts`: o tabuleiro lido do motor; `track.ts`: LP/turno/vencedor pelas mensagens.
    - Testes em quebra-cabeças (`src/engine/__testing__/duel.ts`: cartas já nas zonas, o jogador passa o turno 1).
  - `narrator.ts`: orquestra o `beats.ts`, mantém LP/turno/fase e tira a "foto" do tabuleiro para a UI.
- `src/screens/duel/`: a tela de duelo, dividida por responsabilidade.
  - `DuelScreen.tsx` compõe; `useDuelEngine.ts` (Worker/inline, mensagens, watchdog, reinício; as partes `steps` entram numa
    fila, uma encenação depois da outra, e rearmam o watchdog).
  - `prompt.ts` (puro: ações por carta, destaques, botões de fase, chips) com fixtures reais em `__fixtures__/`
    (`npx tsx proto/capture-fixtures.ts` regrava).
  - `Field`, `Piles` (`SideCell`: as pontas das fileiras) + `PileSheet` (a lista de uma pilha), `Hand`, `Slot`, `Plate` (+ `lp.ts`:
    contagem e cor do LP; a placa leva só avatar, nome, LP, barra e a mão), `PhaseBar` (chips + narrador), `DuelMenu`
    (Desistir), `PromptPanel`, `choice.ts` + `ChoicePanels` (escolha de cartas: no tabuleiro quando tudo está no campo/mão,
    senão em fileira; conferência em dev com `?choices`), `SortCards`.
  - Campo **plano como no Duel Links** (change `speed-duel`): 4 fileiras (M/A e monstros de cada um, faixa central no
    meio), cada uma com as 3 zonas em jogo e uma ponta de cada lado (`SIDES` em `Piles.tsx`): jogador com Campo e Extra à
    esquerda, Banidas (ficha) + Cemitério e Deck à direita; o oponente girado 180°. A Zona de Campo continua sendo um
    `Slot` (classe `.fieldzone`, nunca `.field`). A barra de fases ocupa a faixa central inteira, sem o chip M2. O campo avança sobre a margem
    lateral (só `--field-edge` de cada lado) e, quando a altura limita as zonas, as pontas crescem até a largura de uma zona.
    A mão é **reta** (sem arco) e não reserva altura: a carta selecionada sobe por cima da placa. `fieldArt.ts` (`fieldBackdrop`) escolhe a Magia de Campo cuja arte recortada cobre o `.field`
    a 50% (`.fieldart`).
  - **Tela larga** (change `layout-desktop`, `useWide`): o `DuelScreen` monta outra composição com os mesmos componentes
    (`.duel.wide`, grade de 3 colunas). Esquerda: placas e `RecentLog`. Centro: campo e mão. Direita: `CardPanel` (a carta
    sob o mouse, `hover`, ou a fixada, `sheet`), pedidos (`.wpanel`, `ChoiceBar`) e o botão de fase. As ações da carta
    fixada ficam numa fileira sobre ela (`CardActions`, dentro do `.duel`, posição por `actionsPos` em `wide.ts`); Esc
    solta a carta. Sem folha modal, sem "Ver campo". Os tokens ficam no bloco `.duel.wide` do `duel.css`.
  - `duel.css`: **medidas como tokens** no topo (`.duel` é contêiner; `cqw`/`cqh`): a zona tem a proporção da carta e a
    altura é a menor entre a da largura (3 zonas + 2 pontas de `--pile-k`) e a da altura que sobra (4 fileiras, com a mão
    no mínimo de 60); a mão fica com o resto. Mude medidas ali, não com números soltos; `node proto/layout-e2e.mjs` confere a spec
    `duel-hud` em 5 viewports.
  - `anim/`: a encenação (change `animar-duelo`). `pacing.ts` é a **única fonte dos tempos** (`PACING`, teto de 1,5 s por
    trava); `effects.ts` (`effectFor`: efeito, durações, trava e som de cada beat, e a regra de "reduzir movimento");
    `queue.ts` (`runSteps`, pura, testada com relógio falso); `useBeatQueue.ts` (liga a fila à tela: `staging` trava a mão,
    toque acelera, destaque, pilha da corrente e moeda); `play.ts` (o único que conhece o DOM e a Web Animations: voo dos
    fantasmas entre os `data-loc` medidos, pilar, giros, ataque, quebra); `Splash`, `ChainStack`, `Toss`, `Intro`, `Outro`.
  - Lugares na tela: zonas, mãos, as pilhas (deck, cemitério, banidas, Extra) e a placa têm `data-loc` = `locKey`. O
    fantasma pousa na carta pequena da pilha. Sem lugar visível (fora do jogo), a animação sai da placa do dono.
    O retrato do tabuleiro (`PlayerBoard`) traz `removed` e `extra` dos dois lados; a tela não abre o Extra do oponente.
- `src/audio/sfx.ts`: efeitos com Web Audio (buffers decodificados uma vez, anti-repetição de 60 ms, `settings.sound`), os do
  duelo e os da interface (`tap`, `back`, `dialogue`, `purchase`, `tear`/`rare` da abertura de pacote e
  `cardAdd`/`cardRemove` do editor). `buttonSounds.ts`: **todo botão fora do `.duel` toca o
  som de toque** por um ouvinte só no documento (voltar/fechar/cancelar e `.danger` tocam o `back`; `data-sound` troca ou
  cala); não chame `sfx.play('tap')` nas telas.
  `src/audio/music.ts`: uma faixa em laço por tela (`<audio>` com fade cruzado de 1 s, a que sai volta ao começo, o laço
  desce e sobe pelo `loopEnvelope`; no iOS, volume por um `GainNode` do contexto dos
  efeitos; pausa em segundo plano; silêncio sem o arquivo). A faixa sai do `trackFor(screen)` do `App.tsx`; vitória/derrota,
  do `DuelScreen`.
- `src/ui/` (change `visual-base`): o visual compartilhado. `icons.tsx` (`GameIcon`: **um conceito, um ícone**, a tabela
  do `GAME_ICONS` do nativo, Phosphor `fill` + a lápide do MDI; `big` dá o degradê branco → ciano), `Dp.tsx` (o único jeito
  de mostrar dinheiro: ícone de moedas + número + "DP"), `titles.tsx` (`DisplayTitle` para
  DUELO!/VITÓRIA!/DERROTA/EMPATE e o `Wordmark` metálico), `coin.tsx` (`Coin` e `Die` desenhados), `Choice.tsx`
  (`SettingsChoices`, os mesmos ajustes no título e no duelo), `TopBar.tsx` (a `GameTopBar` do nativo: título na fonte
  do jogo com brilho ciano e subtítulo), `BondHearts.tsx` (corações do laço do nativo, enchidos pela fração), `.hud-btn.secondary`. `wide.ts` (change `layout-desktop`): `WIDE_QUERY` (paisagem ≥ 900×600: desktop e tablet deitado; celular deitado fica no retrato), `useWide()` e `useHover()` (ponteiro fino). Fontes: `--font-game` (Chakra Petch, classe
  `.num` para números e `.game-title`/`.sheet h4` para títulos) e `--font-display` (serifada preta itálica).
- Entrada do app (`App.tsx`): sem save → `Welcome` (nome, avatar entre os 14 duelistas genéricos, tratamento); com save →
  `TitleScreen` (Campanha/Continuar com dia, período e DP; Meu deck; perfil e ajustes). O `App` guarda a tela atual
  (`Screen`): mapa, encontro, duelo, loja, deck, laços, status, cena avulsa (rever evento, epílogo), fim e "duelo
  interrompido". O jogador é sempre o avatar do perfil (`src/story/profile.ts`: `profileOf`, `PLAYER_AVATARS`,
  `playerStats`, `say`), nunca o Yugi.
- `src/campaign/` (changes `campanha-dm` e `campanha-tiers`): a campanha Duel Monsters por tiers, **modelo puro** (funções
  que recebem um `CampaignState` e devolvem outro, testadas):
  - `data/` (`campaign.json`, `dialogue.json`, `packs.json` gerados pelo `copy_campaign_data.py`; escritos à mão:
    `tiers.json` (Tier 2+, cenas, pontos do mapa, dias das coleções), `outings.json` (passeios, presentes e pedidos) e `story.json` (cenas de grupo e mensagens), importados
    direto pelo `types.ts`, fora do `copy_campaign_data.py`, e `dialogue-tier*.json` (um por tier, juntados momento a momento: o `dialogue-tier1.json` só corrige cenas do nativo;
    nenhuma fala de vitória entrega carta, a assinatura só chega na 5ª vitória: `data.test.ts`; o `dialogue-tier4.json` traz
    também o `champion`, as cenas de campeão); `decks.json` gerado; `types.ts` com `TIERS`, `DUELISTS`, `duelistByKey`);
  - Tier 4 (change `tier4-finais`), o último: 4 comuns, o chefe Yami Marik e o **duelo final** (`isFinal`: o Yami Yugi,
    liberado pelo chefe vencido; perfil de chefe; fora do "X/N" e do `tierCleared`; o Slifer na **1ª** vitória). A primeira
    vitória sobre ele grava `champion` (dia e cena) no save e toca a cena de campeão do amigo do epílogo (`championScene`) ou
    a genérica; a campanha segue até o dia 30. O Yami Yugi e o Yami Bakura são duelistas à parte do Yugi e do Bakura.
  - `tiers.ts` (tier atual derivado das vitórias e dos chefes, change `tier-pelo-chefe`: o próximo abre só com cada
    duelista do anterior vencido, chefe incluso (`tierCleared`), e só se tiver duelistas; **o dia nunca abre tier**, a
    janela só decide o pacote-prêmio; `bossDefeatedOn` opcional no save; nos testes, `openTo` em `__testing__/tiers.ts`);
  - `state.ts` (o save), `rng.ts` (**todo sorteio sai da semente**: `generator(PURPOSE.x, seed, dia, …)`), `balance.ts`;
  - `calendar.ts` (30 dias × manhã/tarde/noite; **só o duelo e o passeio gastam período**), laços (changes `lacos-ate-o-fim`,
    `lacos-so-amizade` e `lacos-dos-rivais`): **só amizade, sem romance**; 6 eventos por duelista do Tier 1, cada amigo com um problema que o
    jogador ajuda a resolver (Tristan, a moto; Téa, o emprego; Joey, a casa; Bakura, o RPG; Yugi, a loja do vovô); a Mai
    e o Kaiba também têm laço, de 3 eventos com a carta no 3º (`bondEvents`/`bondGiftEvent` do duelista no `tiers.json`;
    `eventCount`/`giftEvent` no `bond.ts`; a cena de campeão continua só dos amigos); o 5º
    espera o Tier 2 e o 6º o Tier 3 (`BALANCE.bondEventTier`), resposta no fim de todo evento (`pick`, gravada em
    `bondPicks`; `remember` toca no epílogo), a saudação de amigo depois do 3º e a carta do laço no 4º. O `bondRoutes` do
    save é legado (gravado `{}`, nunca lido) e o `withFriendsOnly` do `progress.ts` (marca `bondVersion: 2`) grava −1 na
    resposta do 3º de saves antigos; o `dialogue-tier1.json` traz a lista `bondEvents`, as `bondGreetings` e o `epilogue`
    completos (o merge do `copy_campaign_data.py` é por momento), `map.ts` (2 a 4 do tier atual + todos os comuns
    dos tiers anteriores, chefes liberados e o final; T1 nos pontos fixos, depois anéis: tier atual no meio, antigos mais longe, cada chefe no anel do tier dele; no T4, anéis mais estreitos, `RING4`), `encounter.ts` (qual fala toca; a cena de um pedido novo vem antes da saudação), `bond.ts` (afinidade com teto/piso, conversa, eventos, respostas, pedidos, epílogo),
    `outings.ts` (change `tempo-e-passeios`: o "Sair com…" em 8 lugares com períodos, que gasta o período e pode terminar a
    campanha; presentes com DP, um por amigo por dia; gostos fixos (adora/tanto faz/não curte) e o caderninho dos Laços; 2
    pedidos por amigo, de passeio ou de item, travam um evento cada até serem cumpridos; pontos no `BALANCE`),
    `story.ts` (change `cenas-e-mensagens`: a cena de grupo de cada tier, que o `MapEntry` do `App` toca uma vez ao abrir o
    mapa, com a fala do amigo mais próximo; as mensagens do celular, 0 a 2 por manhã do dia 2 em diante, de quem tem laço
    e 1 coração, respondidas com +10/+5 e que somem no dia seguinte),
    `rewards.ts` (`applyDuel`: DP com bônus, carta, assinatura, chefe, laço e o período), `packs.ts` (loja e sorteio 4+1; change `pool-e-economia`: a cópia além do limite do deck, 3 ou 1 nas limitadas, não entra e vira o DP da raridade, `BALANCE.duplicateDP`, pelo `keepOrDP`, com `dupeDP` na puxada; a carta de vitória e a do laço seguem como antes), `structure.ts` (decks prontos: um por tier no `decks-prontos.json`, à venda com o tier aberto, comprado uma vez (`structureBought`); `buyStructure` põe as cartas pelo `keepOrDP` e cria o deck `pronto-<chave>` se houver menos de `MAX_DECKS`, do `game/decks.ts`, sem trocar o ativo),
    `flow.ts` (conhecer, `pendingDuel`), `text.ts` (`{nome}` e `{m|f|n}`), `debug.ts` (`?campaign=last-evening|bond|boss|tier2|pegasus|tier3|kaiba|tier4|yamimarik|final|shop|passeio|rivais|mensagens`
    em dev ou com `?debug=1`).
- `src/screens/campaign/`: `MapScreen` (só as cabeças nos pontos, como no Tag Force Special; barra Deck/Coleção/Laços/Loja e o
  menu do cabeçalho abre as Opções com o Status; o celular no cabeçalho abre o `PhoneSheet`; + `CampaignHeader`, `Hearts`), `CollectionScreen` (totais e a grade da maleta),
  `EncounterScreen` (cena do duelista: fundo e lugar; sem corações nem Conversar para quem não tem laço; com laço, a fileira
  Conversar / Sair com… / Dar presente, desfeita na tela larga; o passeio troca o fundo pelo do lugar e chama `onSpent`), `Dialogue` (o palco do
  nativo: `TopBar` com lugar e subtítulo, placa de corações, fundo desfocado com o filtro do período e o circuito,
  personagem a 60% da altura abaixo da barra (do outro lado do jogador, quem falou por último: a cena de campeão tem vários), folha de baixo com placa do nome e brilho na cor de quem fala, "Pular"), `BondsScreen`, `StatusScreen`, `CampaignEnd`, `chars.ts`
  (chave do nativo → sprite; expressões), `assets.ts` (arte com degradê de reserva), `campaign.css`.
- `src/screens/shop/` (change `loja-nativa`): a loja no visual do nativo. `ShopScreen` (balcão + vitrine em grade de capas, a seção "Decks prontos" com a capa desenhada `StructureCover`,
  pacotes ganhos abertos ali), `StructureDetail` (tela `shop-structure`: a lista do deck pronto pelos grupos do `deckGroups`, "Comprar", o aviso dos 5 decks e o resumo, sem abertura encenada), `PackDetail` (tela `shop-pack` do `App`: raridades, "X de Y", grade com as que faltam
  apagadas, barra de compra e confirmação da caixa), `OpeningFlow` (abertura em tela cheia: rasgar, virar, "Revelar
  tudo", caixa pacote a pacote, "Abrir todos" e resumo), `opening.ts` (**estado puro** da abertura e os sons de cada
  passo), `PackCover` (capa da coleção pelo `pack-<chave>.jpg`; a do pacote de personagem é desenhada: carta-assinatura, rosto num medalhão na cor do duelista e o nome, em `cqw`), `ShopCounter` (o vovô pelo `Sprite`, saldo contando, balão), `useSpeech` + `src/campaign/shopkeeper.ts` (falas
  do `shopkeeper` pela semente), `pacing.ts` (`SHOP_PACING`, os tempos da loja). **A compra grava antes da encenação.**
- `src/screens/deck/` (change `editor-nativo`): o editor "Meu deck" no visual do nativo. `DeckEditor` (cabeçalho com
  PRONTO/problemas, painel do deck agrupado em 6 colunas, maleta numa gaveta de 3 posições), `DeckSheet` (até 5 decks:
  Novo, Renomear, Apagar, "Usar este deck"), `TrunkBar` + `TrunkGrid` + `useTrunk` (a maleta: as 10 ordens do nativo,
  filtros, busca sem acento, cópias uma a uma; também na `CollectionScreen`), `trunk.ts` (**puro**: ordenar, filtrar,
  grupos do deck), `useDrawer` (gaveta), `useCardDrag` (arrastar), `useStored` (ajustes do aparelho no `localStorage`),
  `pacing.ts` (`DECK_PACING`). A recusa com motivo é o `addRefusal` do `game/decks.ts`; a ordem de obtenção é o
  `acquired` do save (gravado no `addCards`).
  Tela larga (change `layout-desktop-telas`): deck | maleta | `DeckCardPanel` (hover mostra, clique fixa, Esc solta;
  "Pôr"/"Tirar" pelo `ZoomActions`, o mesmo do zoom do retrato), sem gaveta e sem `CardZoom`. As colunas saem do tamanho
  P/M/G (`src/ui/cardSize.ts`, `colsFor` no `virtualGrid.ts`; a maleta passa o `--cols` inline e as outras grades usam
  `--card-w`). Com mouse, o `useCardDrag` arma ao mover (`mouseSlopPx`), sem a espera do toque. O happy-dom simula
  1024×768 (paisagem): os testes de tela que dependem do modo fixam o `matchMedia`.
- `src/ui/Modal.tsx`: o diálogo do jogo (véu + `Backdrop` + painel), usado pela loja, pelo editor e pelas Opções do mapa.
- `src/screens/`: `title/`, `profile/`. `src/components/`:
  `CardSheet.tsx` (folha da carta + `Backdrop`) e `CardFace.tsx` (face própria da carta em PT, medidas da carta de
  referência de 320 em `cardface.css`; conferência em dev com `?cardfaces`).
- `src/story/`: `progress.ts` (save em IndexedDB via Dexie: perfil, estatísticas, `settings` de animação/som/música, lidas
  sempre com `withDefaults`, e a `campaign`; `migrate` lê o save da história antiga mantendo o perfil e descarta campanha
  de outra `CAMPAIGN_VERSION`: a 2 é a do Speed Duel, e as de antes recomeçam do dia 1; uma **mais nova** fica intacta) e
  `profile.ts`.
- **Save na nuvem** (change `save-na-nuvem`): a conta é o e-mail do Cloudflare Access (JWT `Cf-Access-Jwt-Assertion`,
  validado com o `jose` contra as chaves da equipe e o `aud` do `wrangler.toml`), sem login novo. O jogo nunca espera a
  rede: tudo grava no IndexedDB, e o registro guarda `baseRev` (revisão da nuvem de origem), `dirty` e `seq`.
  - `server/` (a lógica, testada com o `node:sqlite` em `server/testing/sqliteD1.ts`) e `functions/api/save.ts` (a Pages
    Function, só o invólucro). Contrato em `server/protocol.ts`: GET, PUT/DELETE condicionais à `baseRev` (409 com o que a
    nuvem tem), POST guarda o lado descartado num conflito. D1 `dueldays-saves`: `saves` (uma linha por e-mail, `data`
    nulo = lápide) e `save_history` (10 últimas por e-mail, com `reason`).
  - `src/story/sync.ts` (puro: `reconcile` decide enviar, puxar, conflito ou parar por versão nova; `summarize` dos
    lados), `syncClient.ts` (os pedidos: sem rede, sessão vencida pelo `opaqueredirect`, sem servidor), `syncEngine.ts`
    (quando: abertura com teto de `OPEN_WAIT_MS`, envio 2 s depois de gravar, `keepalive` ao ir para o segundo plano,
    busca na volta e no `online`; durante o duelo não troca o save). UI em `src/screens/sync/` (`SyncBadge` no título e
    no mapa, `ConflictDialog`, `PulledNotice`).
  - **Duelar com amigos** (change `duelo-com-amigos`): `GET /api/friends` (`server/friends.ts`, invólucro em
    `functions/api/friends.ts`, contrato `Friend` no `protocol.ts`) lê o `data` de cada outra linha de `saves` e devolve
    só id, nome, avatar e o deck ativo (saneado: nome cortado, cartas inteiras, ≤ 60/15); nunca o e-mail nem o resto do
    save. O id é da tabela `players` (`migrations/0002_players.sql`): aleatório, criado na primeira listagem, sobrevive ao
    "Apagar progresso". O app (`src/story/friendsClient.ts`, tela `src/screens/friends/`) valida o deck pelo
    `validateDeck` sem a coleção; o duelo é a CPU `comum` com o deck do amigo, DP pelo `applyFriendDuel`
    (`src/campaign/friends.ts`: `duelDP` com o `currentTier`, desistência sem DP, sem período nem limite) e o placar em
    `Progress.friendRecord` (`recordFriendDuel`). Sem servidor: `?friends=demo` (dev ou `?debug=1`) usa a lista fixa de
    `src/story/__testing__/friends.ts`.
  - Campanha de depuração (`?campaign=…`) e `?sync=off` desligam a sincronização; o save mudado pela depuração é gravado
    com `writeDebugProgress` (marcado) e cede ao da conta na próxima sincronização: nunca sobe.
- `src/game/decks.ts`: regras do deck (pelo `FORMAT`: 20–30, Extra ≤ 5, ≤3 cópias, limitadas a 1, limitado à coleção) e `randomDeck`
  (só nos protótipos).
- `src/data/`: carregador de cartas (sobrepõe o texto em português) e rótulos (atributo, raça, tipo, moldura, `formatStat`).
- Estilo: `src/styles.css` (HUD azul: `.hud`, `.hud-btn`, chanfro com `clip-path` + camadas `--cut-tl/--cut-br` que
  desenham a borda diagonal; `--fill` troca o fundo de um `.hud`). Chanfro de outro tamanho (selos, chips, campos,
  balões) é o `.cut` (`--cut`, `--edge`, `--edge-w`, `--fill`; `.cut-alt` corta os outros cantos): **nunca** `clip-path`
  solto com borda, que perde a borda nos cortes.
- **Paleta azul em tokens** (change `paleta-mais-clara`, azul médio para não cansar a vista): a escala `--navy-0…6` no
  `:root` do `styles.css` é a única fonte dos azuis de fundo; as telas usam só os papéis (`--bg`, `--bg-glow`, `--well`,
  `--panel`/`--panel2`, `--btn-a/b`, `--btn-hi-a/b`, `--mat-a/b`/`--mat-hi`, `--line`, `--dim`, `--cyan-text`) e as
  transparências saem de `color-mix(in srgb, var(--papel) N%, transparent)`. Fora da escala, também no `:root`: `--ink`
  (contorno marinho), `--night`/`--veil` (véus que escurecem a tela), `--evening-*` (filtro da noite nas cenas) e
  `--slate-*`. **Nunca** um azul escuro solto num CSS: `src/ui/palette.test.ts` falha (exceto `cardface.css` e
  `.scrim`) e confere que o `theme_color`/`background_color` do `vite.config.ts` e o `<meta theme-color>` do `index.html`
  são o hex do `--bg`. Texto apagado e chips precisam de 4,5:1 sobre o fundo (o `--c-cyan` não dá: texto em ciano usa
  `--cyan-text`).

## Armadilhas conhecidas (não regrida)

- **Worker em arquivo único** (`vite.config.ts` → `worker.rollupOptions.output.inlineDynamicImports`). Com code-splitting,
  o chunk do WASM importava a entrada do Worker e o Safari do iOS reexecutava o módulo, perdendo o duelo após o primeiro
  pedido. O estado do duelo fica em `globalThis.__duel`.
- **Áudio no iOS**: o `AudioContext` só é liberado num gesto do usuário. O `installUnlock()` roda no `main.tsx` (qualquer
  toque no app, já na história); antes disso `sfx.play` não faz nada. A chave de silencioso vale para tudo porque a sessão é `ambient` (`setAmbientSession`, Safari 16.4+): sem isso, com a música (`<audio>`) tocando o iOS passava para "playback" e os efeitos soavam no silencioso. O `sfx.enabled` ("Som" das Opções) é aplicado no `App`, não numa tela.
- **Os sons e a arte são da Konami**: `public/sounds/` (Tag Force) e `public/brand/` (logo), via app nativo, ficam fora do
  git, como `public/cards/`. O título esconde o logo se o arquivo faltar.
- **Nada de caractere fazendo papel de ícone** (◎, ☰, ⋯, ▼, ♥): use o `GameIcon`. Dinheiro é sempre `Dp`; um teste procura
  "moedas" nas telas.
- **Tela larga só pelo `WIDE_QUERY`/`useWide`** (`src/ui/wide.ts`): todo `@media` de tela larga nos CSS usa exatamente a mesma string (`wide.test.ts` falha senão). Fora dela, o retrato não muda.
- **Classe `.field` é o campo do duelo** (`duel.css`): os campos do perfil usam `.pfield`.
- **`filter` numa face 3D quebra o `backface-visibility`** (a moeda mostrava a coroa pela frente): sombra no contêiner.
- **Tempos da encenação só no `PACING`**: as keyframes de CSS não têm duração; quem dispara é a Web Animations com valores
  do `PACING`. A camada dos fantasmas é um portal no `body` (o `.duel` é contêiner e mudaria a referência do `fixed`).
- **iOS só entrega toques confiáveis a `<button>`**: fundos que fecham usam `Backdrop`, a cena usa `.tapzone`. Não use
  `onClick` em `div` para ações importantes.
- O PWA se atualiza sozinho (`registerSW({ immediate: true })`); a arte das cartas (~70 MB) fica fora da pré-carga
  (cache em tempo de execução).
- **ATK/DEF "?"** é −2 no motor, mas a consulta devolve sem sinal (4294967294): o narrador converte (`signed`) e a UI
  formata só com `formatStat`.
- **Unidades de contêiner não valem no próprio contêiner**: em `.cardface`, `--u` só pode ser usado pelos filhos.
- Fichas (tokens) precisam estar em `cards.json` (o export inclui), senão cartas como Scapegoat dão erro de Lua.
- Subtipo de Magia/Armadilha só via `typeLine` (nomes do Manual Oficial: Equipamento, Campo, Rápida, Ritual, Contínua, Resposta);
  use as constantes `OcgType`, nunca máscaras soltas (os bits já estiveram trocados).
- A face da carta usa a Source Serif 4 (`--font-card`, em `public/fonts`, OFL): a Georgia tinha algarismos antigos (o ATK/DEF "caía"); a caixa de texto tem filete na cor da moldura (`--filet-color`) e folga (`--paper-pad-*`, zerada no compacto).
- **`ocgcore-wasm` tem um patch** (`patches/`, aplicado no `postinstall` pelo patch-package): a resposta de SORT_CARD
  levava um byte de tamanho antes da ordem e o motor a recusava (Classificar Livro de Magia não fazia nada); e o
  `MSG_MOVE` passa a trazer o `reason` (o pacote o descartava). Atualizou o pacote? Refaça o patch e rode
  `proto/sort-check.ts` e `proto/move-reason.ts`.
- Botões da tela de duelo que também são `.hud-btn` precisam de seletor com as duas classes: o `styles.css` carrega
  depois do `duel.css` e o padding do `.hud-btn` ganharia.
- Cartas que o motor não aguenta vão em `raw/pool/blocklist.json` (rode `export_data.py` depois).
- **A ordem das `CARD_HINT` depende da memória do motor**: com outros duelos (ou cópias da busca) no mesmo motor, as
  mesmas dicas saem em outra ordem; o estado do jogo não muda. Nunca compare essa ordem entre motores (resumo do PvP).
- **Consulta com `OcgQueryFlags.TYPE` quebra o leitor do `ocgcore-wasm`** (devolve nulo e desalinha o resto): o tipo da
  carta vem da base (`view.ts`).
- **Resposta recusada de um prompt automático ou da CPU virava laço** (o driver devolvia ao jogador o último prompt dele e o
  motor continuava esperando o outro). Agora o driver tenta outra resposta do mesmo pedido (`alternatives` do `cpu.ts`:
  ex. "deve atacar" da Amazoness Archers recusa encerrar a batalha, então ataca; `retry.test.ts`); pedidos sem alternativa
  viram erro visível. Mesmo assim, toda resposta automática precisa ser válida: ex. o `SELECT_SUM` "igual ou maior"
  (Ritual) não aceita carta sobrando.
- **Cartas da campanha usam o id original**, não o da arte alternativa (sem script no ocgcore): o `copy_campaign_data.py`
  troca pelo `alias`, e o `import_dm.py` acrescenta ao pool os ids da campanha que faltam (o `export_data.py` também troca
  ids de arte alternativa pelo original). As coleções do `packs.json` vêm do `public/data/boosters.json` filtrado pelas **listas curadas** do `colecoes.json` (change `pool-e-economia`: 35 a 45 cartas, a raridade é a do booster; escrito à mão, o `name` é só para leitura; nunca edite o `packs.json`).
  Nas caixas (boosters) entram só as cartas da era (e o Monster Reborn, `BOOSTER_EXTRA`): as exceções da campanha e do
  `raw/import/incluir.json` ficam na base, nunca à venda.
- **Deuses Egípcios** (change `tier4-finais`): Obelisco, Slifer e Rá entram pelo `raw/import/incluir.json` (data OCG depois
  do corte), com texto no `raw/overrides/text.pt.json`; são limitados a 1 (`LIMITED`), nunca saem em pacote nem no sorteio
  de vitória e cada um fica só no deck do dono, que o tem como assinatura (Marik, Yami Marik e Yami Yugi: `own_signature`
  do `build_decks.py`). A política barata estima o ATK "?" do Rá e do Slifer (`expectedAtk` no `cpu.ts`); sem isso ela
  nunca os invocava. Teste: `src/engine/gods.test.ts` e `proto/smoke.ts --deuses`.
- **A arte e a música da campanha são da Konami** (`public/campaign/`, `public/music/`, fora do git e da pré-carga do PWA;
  a música usa cache com `rangeRequests`). Sem os arquivos, fundos em degradê e silêncio.
- **Decks dos duelistas são gerados** (`decks.json`, pelo `build_decks.py`): troca de carta vai no `REPLACE`/`TUNE` do
  script e carta que o corte para 30 não pode tirar vai no `KEEP` (ao menos uma cópia) ou no `KEEP_ALL` (todas); deck cuja
  composição o corte não acerta ganha uma lista comentada no `FINAL` (hoje só o Rare Hunter). Nunca à mão no JSON. O deck inicial ativo é o do
  nativo (40, a coleção inicial) sem as 10 cartas do `starterCut` do `tiers.json`. O endpoint de decks do YGOPRODeck não é documentado: só o `fetch_deck_recipes.py` o usa, o jogo nunca.
- **Mapa sem lugares**: os duelistas não têm `location`; a cena do encontro é o `scene` de cada um (`bg-<bg>.jpg`) e as
  cabeças vão nos `mapPoints` do `tiers.json` (pontos no meio do panorama, onde a tela abre).
- **`overflow: clip` na cena** (`.story.campaign-scene`): com `hidden`, o foco num botão rolava o contêiner para o lado.
- Os seletores da campanha que disputam com o `styles.css` (carrega depois) precisam de duas classes (ex.: `.pack.shoppack`).
- **Arrastar no iOS** (`useCardDrag`): só arma depois de segurar 300 ms sem mexer (mexer antes é rolagem); armado, um
  `touchmove` **não passivo** no documento impede a rolagem, e o `click` seguinte é engolido. Os ouvintes do `window`
  saem de uma fábrica criada uma vez (funções novas a cada render não sairiam no `removeEventListener`). A fantasma é
  um portal no `body`. Cartas com `-webkit-touch-callout: none` (senão o iOS abre o menu da imagem).

## Diagnóstico

- Save na nuvem: `npx wrangler d1 execute dueldays-saves --remote --command "select email, rev, device, updated_at from saves"`.
  Devolver uma versão anterior (o lado errado de um conflito, um apagar por engano): ache o `id` com
  `... --command "select id, rev, device, reason, updated_at from save_history where email = 'x@y'"` e rode
  `... --command "update saves set data = (select data from save_history where id = N), rev = rev + 1 where email = 'x@y'"`
  (os aparelhos puxam na próxima abertura).

- `?debug=1` mostra no duelo um painel com as etapas do Worker e manda os logs para o servidor (dev/preview), que grava em
  `/tmp/duel-days-device.log`. Serve para depurar o iPhone físico pelo túnel.
- Simulador de iOS (Safari real) reproduz bugs de WebKit que o Chrome e o Playwright não pegam.

## Regras do projeto

- **Nunca versione material da Konami**: `raw/`, `public/sprites/`, `assets/characters/*/`, `public/{cards,characters,data}`,
  `public/scripts.json` estão no `.gitignore`. Só metadados leves (manifest, labels, characters.json) entram no git.
- Hospedagem só com acesso protegido (ex.: Cloudflare Access); repositório privado. Produção: Cloudflare Pages `dueldays` (conta
  00claudio; perfil `cf` `claudio` ligado a esta pasta), com Access liberando só os e-mails da política "Amigos" (código por e-mail).
  **O deploy é só pelo `wrangler`** (comando em "Comandos"): o projeto do Pages não tem Git ligado ("Git Provider: No") e o
  repositório não tem CI, então `git push` não publica nada. O envio é direto do `dist/` local, porque a arte das cartas
  não vai ao Git; publique depois do push (`npx wrangler pages deployment list --project-name dueldays` mostra o commit
  de cada deploy). O manifest usa `useCredentials` por causa do Access. O túnel `cloudflared` é temporário. Migração nova no
  `migrations/` vai ao D1 de produção (`npx wrangler d1 migrations apply dueldays-saves --remote`) **antes** do
  `pages deploy`. O `wrangler.toml` é a fonte das ligações (D1) e variáveis (`ACCESS_AUD`, `ACCESS_TEAM`) do projeto: o painel não vale
  para elas. Quem joga precisa estar na política "Amigos" para ter save na conta.
- Personagens: só Duel Monsters (e variações como DSoD); sprites do Duel Links, variante `chara007`, rosto 240×240
  sobreposto ao corpo em (260, 120).
- Antes de mudanças grandes ou ambíguas, pergunte. Teste no navegador (viewport de celular) e, para iOS, no simulador.
