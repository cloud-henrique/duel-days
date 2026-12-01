# Design

## Context

- **Tiers** (`tiers.ts`): o tier atual sai das vitórias e dos chefes (`currentTier`); o dia em que cada um abriu fica
  em `tierOpenDay`. Não há hoje nenhum aviso de tier novo.
- **Cenas avulsas** (`App.tsx`, tela `scene`): um `Dialogue` com `stage.duelist` e um `then`. O palco aceita várias
  pessoas falando (a cena de campeão tem o Yami Yugi e os cinco amigos).
- **Laços** (`bond.ts`): `addAffinity` com teto e piso; `epilogueDuelist` acha o duelista de laço mais forte;
  `championScene` (com a `lacos-dos-rivais`) acha o amigo do Tier 1 mais forte.
- **Sorteios** saem da semente (`rng.ts`, `PURPOSE`).
- **Mapa** (`MapScreen` + `CampaignHeader`): cabeçalho com dia, período, DP, barra e progresso, e o menu das Opções.
  Diálogos do jogo pelo `Modal`.
- **Dados escritos à mão e importados direto**: `outings.json` (change `tempo-e-passeios`).
- **Depende da `lacos-dos-rivais`**: os duelistas com laço são 7 (amigos, Mai, Kaiba).

## Goals / Non-Goals

**Goals:**

- Um momento da turma em cada virada de fase, com um toque pessoal do amigo mais próximo.
- Um contato diário curto com quem o jogador já criou laço, sem gastar período.
- Nada retroativo nem obrigatório: nenhuma cena antiga toca para quem já passou dela; mensagem esquecida não pune.

**Non-Goals:**

- Mensagens ligadas a eventos específicos ou que destravam algo.
- Mensagens dos duelistas sem laço, do vovô ou do jogador por iniciativa própria.
- Cena de grupo no começo da campanha ou no fim (o fim já tem epílogo e campeão).

## Decisions

### 1. Módulo e dados

- `src/campaign/story.ts` (puro, testado): `pendingTierScene(s)`, `tierSceneLines(s, tier)` (com a fala do amigo mais
  próximo), `markTierSceneSeen`; `deliverMessages(s)`, `inbox(s)`, `answerMessage(s, id, reply)`.
- `src/campaign/data/story.json`, **escrito à mão e importado direto** pelo `types.ts`:

```jsonc
{
  "tierScenes": {
    "2": { "bg": "cais", "place": "Cais", "lines": [/* Scene, com speakers dos amigos */],
           "closest": { "tristan": [/* Line */], "tea": [...], "joey": [...], "bakura": [...], "yugi": [...] },
           "insertAt": 3 },            // a fala do amigo entra antes desta posição
    "3": { "bg": "rua-domino", … }, "4": { "bg": "arena-dirigivel", … }
  },
  "messages": {
    "joey": [
      { "id": "joey-1", "stage": "early", "lines": ["Tá acordad{o|a|e}? Bati o recorde da máquina às 7 da manhã!"],
        "replies": [ { "label": "…", "warm": true, "then": "…" }, { "label": "…", "warm": false, "then": "…" } ] },
      …
    ], …
  }
}
```

### 2. Cenas de grupo

- **Quando**: `pendingTierScene(s)` = o menor tier de 2 a 4 já aberto (`tierOpenDay !== null`) que não está em
  `tierScenesSeen`. O `App`, ao ir para o mapa (`toMap` e o `next()` depois de duelo ou passeio), troca o mapa pela tela
  `scene` da cena pendente com `then: map`, e marca a cena como vista ao começar a tocar (fechar o app no meio não a
  repete; ela continua revisível no Status).
- **Quem**: os amigos do Tier 1 já encontrados aparecem nas falas; as falas de quem ainda não foi encontrado saem da cena
  (a cena é escrita para funcionar sem qualquer um deles, menos o Yugi, que é o chefe do Tier 1 e sempre foi encontrado).
- **Amigo mais próximo**: o mesmo critério do epílogo, só entre os amigos do Tier 1; a fala dele entra em `insertAt`. A
  variante usada fica gravada (`tierScenesSeen` guarda `{ tier, closest }`), para o Status rever igual.
- **Fundos**: Tier 2 `cais` (o navio para o Reino dos Duelistas sai do porto); Tier 3 `rua-domino` (a cidade virou
  arena); Tier 4 `arena-dirigivel`. Sem o arquivo, o degradê de sempre.
- **Tom**: a fala do amigo comenta a amizade ("eu não teria chegado aqui sem você"), sem romance.

### 3. Mensagens

- **Entrega** (`deliverMessages`, chamada pelo `App` ao abrir o mapa): se `inbox.day !== s.day` e `s.day >= 2`, monta a
  caixa do dia: sorteio `generator(PURPOSE.messages, seed, day)` decide 0 (30%), 1 (50%) ou 2 (20%) mensagens; os
  remetentes possíveis são os duelistas com laço encontrados e com afinidade ≥ 100, que ainda têm mensagem não lida no
  estágio deles; sorteia sem repetir remetente. A caixa do dia anterior some (as não respondidas não marcam nada).
- **Estágio**: `early` com menos da metade dos eventos do duelista vencidos; `late` a partir da metade. 3 mensagens por
  estágio por duelista (42 no total). Dentro do estágio, a ordem é a do conteúdo (a 1ª não lida).
- **Resposta** (`answerMessage`): `warm` +10, leve +5, pelo `addAffinity`; grava o id em `messagesRead`; devolve o
  `then` (uma fala do remetente). Não mexe no período.
- **Save** (campos opcionais): `tierScenesSeen?: { tier: number; closest: string | null }[]`,
  `inbox?: { day: number; ids: string[] }`, `messagesRead?: string[]`.
- **Saves antigos**: na leitura (`progress.ts`, junto do `withFriendsOnly`), uma campanha sem `tierScenesSeen` ganha os
  tiers já abertos como vistos (com `closest: null`; o Status revê sem a fala do amigo).

### 4. Telas

- **Cabeçalho do mapa**: botão `phone` (`DeviceMobile`, ícone novo no `GAME_ICONS`) com o número de mensagens sem
  resposta numa bolinha (`.badge`), ao lado das Opções.
- **`PhoneSheet`** (sobre o `Modal`): o celular. Cada mensagem é um cartão com o rosto (`faceOf`) e o nome; os textos em
  balões; as duas respostas como botões; depois da resposta, o balão do jogador e o da volta, com o "+N" dos corações. Sem
  mensagens: "Nenhuma mensagem hoje." O som de toque vem do ouvinte global; o balão novo pode tocar o `dialogue`.
- **Status**: uma seção "Cenas da turma" com "Rever" para cada cena já vista.

### 5. Ferramentas

- `?campaign=mensagens`: dia 9 de manhã, Tier 2 aberto, a cena do Tier 2 ainda não vista, 2 corações com o Joey e 1 com
  a Téa (as duas mensagens do dia saem garantidas pela escolha da semente no preset).
- `proto/story-smoke.ts`: abre o mapa em todo período (entrega as mensagens; toca a cena pendente), responde algumas e
  confere: cada cena de tier aberto toca uma vez; nenhuma mensagem se repete; nenhuma resposta passa do teto.

## Risks / Trade-offs

- **Cena que interrompe o mapa** → toca uma vez por tier (3 na campanha) e pode ser pulada como qualquer cena.
- **Afinidade fácil demais** → no máximo +20 por dia pelas mensagens, sempre dentro do teto do coração (não abre evento
  sozinha além do que o teto permite).
- **Volume de texto** (3 cenas × 5 variantes e 42 mensagens com 2 respostas) → o usuário revisa no `falas.md`.
- **Ordem das changes** → aplicar depois da `lacos-dos-rivais`; sem ela, as mensagens da Mai e do Kaiba ficam sem uso
  (os dois não teriam laço), e o `data.test.ts` acusa.

## Migration Plan

1. Modelo (`story.ts`, `state.ts`, `progress.ts`, `rng.ts`) com testes.
2. `story.json` e `data.test.ts`.
3. Telas (App, cabeçalho, `PhoneSheet`, Status).
4. Smoke, revisão das falas, commit e deploy.

## Open Questions

- Os textos finais saem na implementação e passam pela revisão do usuário no `falas.md`.
