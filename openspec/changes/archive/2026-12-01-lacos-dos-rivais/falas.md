# Falas da change lacos-dos-rivais

Para revisar antes do commit. Fontes: `dialogue-tier2.json` (Mai), `dialogue-tier3.json` (Kaiba) e `outings.json`. `{nome}` vira o nome do jogador; `{a|b|c}` escolhe pelo tratamento.

## Números e notas

- **Cartas do laço (sugestão)**: Mai, Egotista Elegante (Elegant Egotist); Kaiba, Controlador de Inimigos (Enemy Controller). Saem no 3º evento.
- **`proto/story-smoke.ts`** (200 campanhas): o arco da Mai fecha em 66 campanhas e o do Kaiba em 19 (ele só aparece no fim do Tier 3). Todos os eventos, respostas e pedidos dos dois são alcançados.
- **Correção que vale também para os amigos**: o pedido novo nunca ficava marcado como visto (o "!" não sumia e a cena do pedido se repetia a cada encontro), porque o fim da saudação com o menu não avisava a tela. Agora o pedido fica visto assim que a cena dele começa. Esse defeito estava em produção desde a `tempo-e-passeios`.

## Mai

### 1º evento: Sozinha no convés

**Antes do duelo**

- **Mai** (neutral): Ah, {nome}. Veio admirar a vista do convés? Ou veio atrás de companhia?
- **Mai** (happy): Aqui todo mundo anda em bando. Eu não. Amigo, num torneio, é só alguém pra te puxar pra baixo.
- **Jogador** (neutral): Então duela comigo. Sozinha contra mim.
- **Mai** (happy): Com prazer. Vou te mostrar por que eu não preciso de ninguém.

**Depois do duelo**

- **Mai** (surprised): Você venceu... de novo.
- **Mai** (neutral): Os seus amigos nem estavam aqui torcendo. Como você joga tão tranquil{o|a|e}?
- **Jogador** (happy): Porque eles estão comigo do mesmo jeito. Mesmo de longe.

**Resposta do jogador**

- *E, se quiser, eu torço por você também, Mai.* (combina (+20))
  - **Mai** (surprised): Por mim? Hm. Ninguém nunca ofereceu isso.
  - Lembrança no epílogo: "Lembra quando você disse que torceria por mim, lá no convés? Eu achei que era conversa. Não era."
- *Cada um joga do seu jeito.* (neutra (+5))
  - **Mai** (neutral): Pelo menos você entende isso. Já é mais do que a maioria.
- *Sozinha você não vai longe, Mai.* (destoa (−10))
  - **Mai** (angry): Eu cheguei até aqui sozinha, {nome}. Não preciso de sermão.

### 2º evento: O perfume das cartas

**Antes do duelo**

- **Mai** (happy): Pronta pra mais uma lição, {nome}? Eu já sei a carta que vou comprar.
- **Jogador** (surprised): Já sabe? Como assim?
- **Mai** (neutral): Segredo de duelista. Vamos logo.

**Depois do duelo**

- **Jogador** (neutral): Mai, cada carta do seu deck tem um perfume diferente, não tem? É assim que você sabe.
- **Mai** (surprised): Você... percebeu.
- **Mai** (sad): Vai contar pra todo mundo? Vão dizer que a Mai Valentine é uma trapaceira.

**Resposta do jogador**

- *Não vou contar. Mas eu sei que você vence sem isso.* (combina (+20))
  - **Mai** (surprised): Sem o perfume? Eu nunca tentei.
  - **Mai** (neutral): ...Talvez esteja na hora.
  - Lembrança no epílogo: "Você guardou o segredo do perfume e ainda disse que eu venceria sem ele. Eu venci, sabia?"
- *O segredo é seu. Eu só queria entender.* (neutra (+5))
  - **Mai** (neutral): Pelo menos você é honest{o|a|e}. Obrigada por não fazer escândalo.
- *É trapaça, Mai. Simples assim.* (destoa (−10))
  - **Mai** (angry): Fácil falar, quando ninguém nunca duvidou de você.

### 3º evento: Um deck sem truque

**Antes do duelo**

- **Mai** (neutral): Deck novo, capas novas, nada de perfume. Estou mais nervosa que no meu primeiro torneio.
- **Mai** (happy): Duela comigo, {nome}. Se eu perder, pelo menos perco de verdade.

**Depois do duelo**

- **Mai** (happy): Foi o duelo mais honesto que eu já joguei. E o mais divertido.
- **Mai** (neutral): Fica com o meu Egotista Elegante. Ele me lembra de quando eu achava que bastava ser bonita e esperta.
- **Jogador** (surprised): Tem certeza, Mai?
- **Mai** (happy): Tenho. Agora eu sei que é bom ter alguém do lado. Mesmo que eu nunca vá admitir isso na frente dos outros.

**Resposta do jogador**

- *Do seu lado, sempre que você deixar.* (combina (+20))
  - **Mai** (happy): Cuidado, {nome}. Desse jeito eu me acostumo.
- *Valeu, Mai. Vou usar bem.* (neutra (+5))
  - **Mai** (neutral): Acho bom. Ele tem estilo, igual à dona.
- *Admite logo que a gente é amigo.* (destoa (−10))
  - **Mai** (angry): Não força, {nome}. Eu disse que nunca vou admitir.

### Pedido (antes do 3º evento): Capas novas

item: Capas de cartas novas (150 DP). Nos Laços: *Dar capas de cartas novas, sem perfume, em "Dar presente".*

Pedido:

- **Mai** (neutral): {nome}, eu pensei no que você disse. Vou tirar o perfume do deck.
- **Mai** (sad): Só que as minhas capas estão encharcadas dele. Preciso de capas novas, sem cheiro nenhum.

Cumprido:

- **Mai** (surprised): Capas novas, sem perfume. Você comprou pra mim?
- **Mai** (happy): Então agora não tem volta. Mai Valentine vai jogar limpo.

### Conversa

**Duelos**

Gosta: Duelo é a única coisa em que eu confio. As cartas não mentem... quase nunca.
Não gosta: Duelos de novo? Eu passo o dia inteiro duelando. Fala de outra coisa.

**Escola**

Gosta: Escola? Eu larguei cedo. Aprendi mais nos navios-cassino do que em qualquer sala.
Não gosta: Não gosto de falar de escola. Eu nunca tive tempo pra isso.

**Hobbies**

Gosta: Perfumes, roupas e uma boa viagem de navio. Eu sei aproveitar a vida, querid{o|a|e}.
Não gosta: Hobby? Os meus são caros demais pra contar.

**Boatos**

Gosta: Dizem que o Bandit Keith rouba as cartas de quem perde pra ele. Fique longe dele, {nome}.

### Saudações de laço

De proximidade (2 corações):

- **Mai** (happy): {nome}. Até que é bom ver um rosto conhecido por aqui.
- **Mai** (neutral): Guardei um lugar no convés. Não se acostume.
- **Mai** (happy): Você de novo? Hm. Pode ficar.

De amigo (laço completo):

- **Mai** (happy): {nome}! Joguei sem perfume a semana inteira. E ganhei quase tudo.
- **Mai** (neutral): Se alguém perguntar, eu não estava te esperando.

### Epílogo

- **Mai** (neutral): O pôr do sol no convés é a minha parte preferida da viagem.
- **Mai** (happy): Sabe, {nome}, eu cheguei aqui achando que amigo era fraqueza.
- **Jogador** (happy): E agora?
- **Mai** (happy): Agora eu acho que é a única coisa que vale a pena levar de volta. Da próxima vez, eu torço por você.

### Gostos

**Adora**: Cais, Palco · Ingresso de cinema, Fita de música  
**Não curte**: Escola Domino · Quebra-cabeça

### Passeios

**Parque**, tanto faz

- **Mai** (neutral): Parque? Muito sol, muita criança. Mas a sombra daquela árvore até que serve.

**Museu**, tanto faz

- **Mai** (neutral): Museu. Joias antigas, ouro egípcio... Bom gosto essa gente tinha.

**Cais**, adora

- **Mai** (happy): O cais! O cheiro do mar me lembra os navios onde eu aprendi a duelar.
- **Mai** (happy): Aqui eu me sinto em casa, {nome}.

**Palco**, adora

- **Mai** (happy): Um show! Finalmente um lugar com um pouco de glamour nesta cidade.
- **Mai** (happy): Vem, vamos pra frente do palco.

**Loja de Jogos do Vovô**, tanto faz

- **Mai** (neutral): A lojinha do vovô do Yugi. Pequena, mas tem charme.

**Escola Domino**, não curte

- **Mai** (sad): Escola? Sério, {nome}? Eu fujo desse cheiro de giz desde os doze anos.

**Praça do Museu**, tanto faz

- **Mai** (neutral): A praça do museu tem umas lojas de perfume ótimas. Não que eu precise de mais.

**Rua de Domino**, tanto faz

- **Mai** (happy): A rua de Domino tem vitrines decentes. Vamos olhar, mas sem pressa.

### Presentes

**Milk-shake**, tanto faz

- **Mai** (neutral): Milk-shake? Hm. Engorda, mas eu aceito. Só desta vez.

**Revista de motos**, tanto faz

- **Mai** (neutral): Revista de motos? Bonitas, as motos. Os pilotos, nem tanto.

**Fita de música**, adora

- **Mai** (happy): Uma fita! Música boa pra ouvir no convés. Você tem bom gosto, {nome}.

**Bolo da padaria**, tanto faz

- **Mai** (neutral): Bolo... Vou dividir com alguém. Não comigo, claro.

**Livro de mistério**, tanto faz

- **Mai** (neutral): Mistério? Eu gosto de descobrir o culpado antes do fim.

**Ingresso de cinema**, adora

- **Mai** (surprised): Ingresso de cinema? Faz anos que ninguém me convida pra nada.
- **Mai** (happy): Tá bom. Mas eu escolho o filme.

**Quebra-cabeça**, não curte

- **Mai** (angry): Quebra-cabeça? Isso é coisa do Yugi. Eu tenho mais o que fazer.

**Kit de tintas**, tanto faz

- **Mai** (neutral): Tintas? Posso pintar as unhas da cor das Harpias. Brincadeira. Ou não.

## Kaiba

### 1º evento: Segundo lugar

**Antes do duelo**

- **Kaiba** (angry): {nome}. Você me venceu uma vez. Uma.
- **Kaiba** (neutral): Eu não aceito ficar em segundo lugar. Nem atrás do Yugi, nem atrás de você. Revanche, agora.

**Depois do duelo**

- **Kaiba** (angry): Hmph. De novo.
- **Kaiba** (neutral): O seu deck nem é grande coisa. Mas você joga como quem não tem medo de perder. Por quê?
- **Jogador** (neutral): Porque perder não é o fim. É só o próximo treino.

**Resposta do jogador**

- *E porque duelar com você me faz melhorar, Kaiba.* (combina (+20))
  - **Kaiba** (neutral): Pelo menos você sabe reconhecer um oponente à altura.
  - Lembrança no epílogo: "Você disse que duelar comigo te fazia melhorar. Eu não esqueci. Nem eu parei de melhorar."
- *Um dia você entende.* (neutra (+5))
  - **Kaiba** (angry): Eu não preciso entender. Preciso vencer.
- *Talvez você só precise relaxar, Kaiba.* (destoa (−10))
  - **Kaiba** (angry): Relaxar é para quem já desistiu de ser o melhor.

### 2º evento: O irmão mais novo

**Antes do duelo**

- **Kaiba** (neutral): Achamos o Mokuba. A pista do cais levou direto a eles.
- **Kaiba** (neutral): Ele está bem. Disse que quer te conhecer.
- **Kaiba** (angry): Não vou dizer obrigado. Mas vou te dar um duelo à altura. É o que eu tenho de melhor.

**Depois do duelo**

- **Kaiba** (neutral): O Mokuba assistiu ao duelo inteiro. Ficou torcendo por você, o traidor.
- **Kaiba** (happy): Hmph. Não importa. Ele estava sorrindo de novo.

**Resposta do jogador**

- *Ele tem o melhor irmão mais velho da cidade.* (combina (+20))
  - **Kaiba** (surprised): ...Ninguém nunca me disse isso.
  - **Kaiba** (neutral): Não espalha.
  - Lembrança no epílogo: "O Mokuba ainda fala daquela noite no cais. Diz que você foi o único que não teve medo."
- *Que bom que ele está bem.* (neutra (+5))
  - **Kaiba** (neutral): Está. E quem fez isso vai se arrepender.
- *Você devia agradecer, Kaiba.* (destoa (−10))
  - **Kaiba** (angry): Eu agradeci. Do meu jeito. Não espere mais.

### 3º evento: O parque das crianças

**Antes do duelo**

- **Kaiba** (neutral): Venha ao museu, {nome}. Tenho uma coisa para mostrar.
- **Kaiba** (neutral): Mas antes, um duelo. Ninguém vê os planos da Kaiba Corp sem me enfrentar.

**Depois do duelo**

- **Kaiba** (neutral): Esta é a planta da Kaiba Land. Um parque de duelos, de graça para as crianças do orfanato.
- **Kaiba** (sad): O Mokuba e eu crescemos lá. Ninguém nunca levou a gente a lugar nenhum.
- **Kaiba** (neutral): Fique com o meu Controlador de Inimigos. Considere um ingresso antecipado.
- **Jogador** (surprised): Kaiba, isso é um presente?
- **Kaiba** (angry): É uma carta. Não faça disso um acontecimento.

**Resposta do jogador**

- *Vai ser o melhor parque do mundo, Kaiba.* (combina (+20))
  - **Kaiba** (happy): É claro que vai. Sou eu que estou fazendo.
- *As crianças vão adorar.* (neutra (+5))
  - **Kaiba** (neutral): Esse é o objetivo. O resto é detalhe.
- *Quem diria, o Kaiba tem coração.* (destoa (−10))
  - **Kaiba** (angry): Se contar isso a alguém, {nome}, eu nego.

### Pedido (antes do 2º evento): O paradeiro do Mokuba

passeio no Cais (noite). Nos Laços: *Procurar pistas do Mokuba no Cais, à noite, com o Kaiba.*

Pedido:

- **Kaiba** (angry): Uns Caçadores Raros levaram o Mokuba. O meu irmão.
- **Kaiba** (neutral): A Kaiba Corp rastreou um sinal perto do cais. Hoje à noite eu vou lá. Você vem, {nome}. Preciso de alguém sem medo.

Cumprido:

- **Jogador** (surprised): Kaiba, olha ali, perto dos contêineres! O boné do Mokuba!
- **Kaiba** (neutral): ...É dele. Eles passaram por aqui. Agora eu sei para onde ir.

### Conversa

**Duelos**

Gosta: Duelos são a única coisa que importa. E eu sou o melhor neles.
Não gosta: Não vou discutir estratégia com você. Descubra sozinho.

**Escola**

Gosta: Escola? Eu já administro uma empresa. As aulas são uma formalidade.
Não gosta: Perda de tempo. Próximo assunto.

**Hobbies**

Gosta: Eu desenho máquinas. Os Discos de Duelo começaram num caderno meu.
Não gosta: Hobby é para quem tem tempo sobrando. Eu não tenho.

**Boatos**

Gosta: Dizem que o Marik controla os Caçadores Raros. Se cruzar com ele, me avise.

### Saudações de laço

De proximidade (2 corações):

- **Kaiba** (neutral): {nome}. Você de novo. ...Tudo bem, pode ficar.
- **Kaiba** (neutral): O Mokuba perguntou de você. Ele pergunta demais.
- **Kaiba** (happy): Hmph. Finalmente apareceu um oponente que vale a pena.

De amigo (laço completo):

- **Kaiba** (neutral): A obra da Kaiba Land começou. Você vai ser convidad{o|a|e}. Não se atrase.
- **Kaiba** (happy): Pronto para perder de novo, {nome}?

### Epílogo

- **Kaiba** (neutral): Do alto da Kaiba Corp dá para ver a cidade inteira.
- **Kaiba** (neutral): O Mokuba insistiu que eu te chamasse. Eu só concordei.
- **Jogador** (happy): Obrigad{o|a|e} pelo convite, Kaiba.
- **Kaiba** (happy): Não se acostume. Mas você é um oponente que vale a pena, {nome}. Para mim, isso é muito.

### Gostos

**Adora**: Museu, Cais · Livro de mistério, Quebra-cabeça  
**Não curte**: Loja de Jogos do Vovô · Milk-shake

### Passeios

**Parque**, tanto faz

- **Kaiba** (neutral): Um parque comum. A Kaiba Land vai ser cem vezes maior.

**Museu**, adora

- **Kaiba** (happy): O museu. As tábuas egípcias daqui guardam a origem dos duelos.
- **Kaiba** (neutral): Pouca gente entende isso. Você parece entender.

**Cais**, adora

- **Kaiba** (neutral): O cais é silencioso. Bom para pensar em estratégia.
- **Kaiba** (happy): E daqui dá para ver a Kaiba Corp acesa.

**Palco**, tanto faz

- **Kaiba** (neutral): Barulho e luzes. Prefiro um telão com um duelo de verdade.

**Loja de Jogos do Vovô**, não curte

- **Kaiba** (angry): A loja do avô do Yugi? Jogos de criança e poeira.
- **Kaiba** (neutral): Cinco minutos, {nome}. Nem um a mais.

**Escola Domino**, tanto faz

- **Kaiba** (neutral): A escola. Eu venho só para as provas. Tiro dez em todas.

**Praça do Museu**, tanto faz

- **Kaiba** (neutral): A praça do museu. Foi aqui que eu anunciei a Batalha da Cidade.

**Rua de Domino**, tanto faz

- **Kaiba** (neutral): A rua de Domino. Metade dessas lojas vende produto da Kaiba Corp.

### Presentes

**Milk-shake**, não curte

- **Kaiba** (angry): Milk-shake? Açúcar é para crianças. ...Vou dar para o Mokuba.

**Revista de motos**, tanto faz

- **Kaiba** (neutral): Motos. A engenharia é razoável. Poderia ser melhor.

**Fita de música**, tanto faz

- **Kaiba** (neutral): Música? Vou ouvir no escritório. Talvez.

**Bolo da padaria**, tanto faz

- **Kaiba** (neutral): Bolo. O Mokuba vai gostar disso mais do que eu.

**Livro de mistério**, adora

- **Kaiba** (neutral): Um livro de mistério. Eu costumo descobrir o culpado na página dez.
- **Kaiba** (happy): Vamos ver se este me desafia.

**Ingresso de cinema**, tanto faz

- **Kaiba** (neutral): Cinema. Talvez eu leve o Mokuba. Talvez.

**Quebra-cabeça**, adora

- **Kaiba** (surprised): Um quebra-cabeça de mil peças?
- **Kaiba** (happy): Vou montar mais rápido do que o Yugi montou o dele. Pode cronometrar.

**Kit de tintas**, tanto faz

- **Kaiba** (neutral): Tintas. Posso usar nas maquetes da Kaiba Land.
