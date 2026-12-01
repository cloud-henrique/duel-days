# Proposta

## Why

Hoje só o duelo gasta período, então o tempo nunca pesa: o jogador duela em todo período e conversa de graça com todo
mundo. O que dá graça a um jogo de laços é **escolher com quem passar o tempo**. Além disso, a conversa é um chute (o
tema ruim é sorteado a cada dia) e a ajuda aos amigos da change `lacos-so-amizade` acontece só dentro das cenas: o
jogador nunca faz nada no mapa por ninguém. O DP também só tem um uso, os pacotes.

## What Changes

- **Passeio ("Sair com…")** no encontro com um amigo do Tier 1: o jogador escolhe um lugar numa lista (parque, museu,
  cais, palco, loja do vovô, escola, praça do museu, rua de Domino), com os fundos de cena que já existem. Alguns
  lugares só abrem em certos períodos (o palco só à noite, a escola só de manhã e à tarde). O passeio **gasta o
  período**, como o duelo, e toca uma cena curta do amigo naquele lugar. Não dá DP nem carta.
- **Gostos fixos**: cada amigo adora 2 lugares e 2 presentes e não curte 1 de cada, sempre os mesmos. O passeio e o
  presente mudam a afinidade pelo gosto (adora, tanto faz, não curte), respeitando o teto e o piso de hoje.
- **Presentes comprados com DP** ("Dar presente" no encontro): 8 presentes de 100 a 250 DP, comprados e entregues na
  hora, um por amigo por dia. Não gasta período.
- **Caderninho** no cartão de cada amigo na tela de Laços: os lugares e presentes já experimentados, com o gosto
  descoberto ("Adora", "Tanto faz", "Não curte"). O que ainda não foi tentado não aparece.
- **Pedidos que travam eventos**: 2 eventos de cada amigo só abrem depois de um pedido cumprido, ligado à história de
  ajuda dele. Um pedido é **passear num lugar num período** (ex.: procurar o manual da moto na escola, à tarde, com o
  Tristan) ou **levar um item** comprado com DP (ex.: o kit do carburador). O pedido aparece depois do evento anterior;
  a primeira vez que o jogador encontra o amigo, a saudação é a cena do pedido. Cumprido, toca uma cena curta.
- **A conversa continua** grátis, uma por dia, com o tema ruim sorteado por dia.
- **Save**: campos novos opcionais (lugares e presentes tentados, último presente do dia, pedidos vistos e cumpridos).
  A versão do save não muda e nenhuma campanha recomeça.
- **Falas novas em pt-BR** (cenas de passeio, reações aos presentes, cenas dos pedidos), escritas por Claude e
  revisadas pelo usuário num `falas.md` antes do commit.
- Fora desta change: laços com os rivais (outra change), lugares como pontos no mapa e passeios com duelistas sem laço.

## Capabilities

### New Capabilities

- `passeios`: o "Sair com…" no encontro, os lugares e seus períodos, a cena do passeio, os gostos de lugar e a
  afinidade do passeio.
- `presentes`: o "Dar presente" no encontro, o catálogo com preços em DP, um por amigo por dia, os gostos de presente e
  a afinidade do presente.

### Modified Capabilities

- `campanha`:
  - o calendário: o passeio também gasta período;
  - o encontro: o menu ganha "Sair com…" e "Dar presente" para quem tem laço (no celular, numa fileira de três com
    Conversar; na tela larga, o menu pode quebrar em duas linhas);
  - a saudação: a cena do pedido novo vem antes da saudação de laço.
- `lacos`:
  - a afinidade ganha o passeio e o presente como fontes;
  - os eventos de laço: 2 por amigo exigem o pedido cumprido;
  - a tela de Laços: o caderninho e o pedido em aberto;
  - requisito novo: pedido do amigo.

## Impact

- **Modelo da campanha** (`src/campaign/`): `outings.ts` novo (lugares, passeio, presente, gostos, pedidos, caderninho);
  `bond.ts` (`openBondEvent` exige o pedido; `needsAttention` com pedido novo); `encounter.ts` (saudação do pedido);
  `calendar.ts` (passeio avança o período); `balance.ts` (pontos e limites); `state.ts` (campos novos opcionais);
  `rng.ts` sem propósito novo (nada sorteado); `debug.ts` (`?campaign=passeio`).
- **Dados**: `src/campaign/data/outings.json` novo, escrito à mão (lugares, presentes, gostos, pedidos e as falas deles),
  importado direto (fora do `copy_campaign_data.py`); `data.test.ts` com as regras dele.
- **Telas**: `EncounterScreen` (fases "Sair com", passeio, presente e pedido); `BondsScreen` (caderninho e pedido);
  `campaign.css`; o DP gasto aparece com o `Dp`.
- **Ferramentas**: `proto/story-smoke.ts` (passeios, presentes e pedidos nas 200 campanhas; nenhum evento fica preso);
  `proto/economy-smoke.ts` (DP no fim de cada tier com presentes).
- **Specs**: `passeios` e `presentes` novas; `campanha` e `lacos` modificadas.
