# Falas da change cenas-e-mensagens

Para revisar antes do commit. Fonte: `src/campaign/data/story.json`. `{nome}` vira o nome do jogador; `{a|b|c}` escolhe pelo tratamento.

## Números e notas

- **`proto/story-smoke.ts`** (200 campanhas): a cena do Tier 2 tocou em 199, a do 3 em 134 e a do 4 em 83 (uma vez por tier aberto; o tier que abre no último duelo do dia 30 não tem mapa depois, então a cena não toca). Cerca de 23 mensagens respondidas por campanha; nenhuma se repete.
- **Cabeçalho do mapa no celular**: com o botão do celular, o selo da nuvem passa a mostrar só o ícone (o estado continua na cor e na leitura de tela; na tela larga, o texto volta), e "Dia N" não quebra mais de linha.
- **Saves em andamento**: as cenas dos tiers já abertos contam como vistas; no Status, elas aparecem para rever, sem a fala do amigo mais próximo.

## Cena do Tier 2: Reino dos Duelistas (Cais)

- **Yugi** (sad): O Pegasus prendeu a alma do vovô numa carta. Eu vou para o Reino dos Duelistas buscar ele.
- **Joey** (angry): E eu vou junto! Não tem discussão. O prêmio paga a cirurgia da Serenity.
- **Tristan** (neutral): Vocês dois não vão sozinhos. Eu dou um jeito de entrar nesse navio.
- **Téa** (sad): Eu fico. Alguém precisa segurar as coisas por aqui. Mas desenhei o símbolo da amizade na mão de cada um.
- **Bakura** (neutral): Eu acompanho vocês até o navio. Tenho um pressentimento estranho sobre essa ilha.
- *(aqui entra a fala do amigo mais próximo, abaixo)*
- **Yugi** (happy): {nome}, você também vai duelar na ilha? Com você lá, eu fico mais tranquilo.
- **Jogador** (happy): Vou. Ninguém fica para trás.
- **Joey** (happy): É isso aí! Rumo ao Reino dos Duelistas!

**Fala do amigo mais próximo** (uma delas, ou nenhuma sem evento vencido):

- **Tristan** (happy): Ei, {nome}. Se alguém mexer com você naquela ilha, vai ter que passar por mim primeiro.
- **Téa** (happy): {nome}, cuida deles por mim, tá? E de você também. Você virou parte do grupo.
- **Joey** (happy): {nome}! Melhores amigos de duelo, lembra? Na ilha a gente vai junto até o fim!
- **Bakura** (neutral): {nome}... Obrigado por ter ficado do meu lado. Nesta viagem, eu fico do seu.
- **Yugi** (happy): {nome}, antes do Enigma eu não tinha amigos. Agora eu tenho você do lado. Isso me dá coragem.

## Cena do Tier 3: Batalha da Cidade (Rua de Domino)

- **Joey** (surprised): Olha os telões! A cidade inteira virou uma arena!
- **Tristan** (neutral): A Batalha da Cidade do Kaiba. E dizem que os Caçadores Raros tomam as cartas de quem perde.
- **Yugi** (neutral): O Marik tem as cartas dos deuses egípcios. Eu preciso vencer, pelo Faraó.
- **Téa** (happy): Então a gente fica junto. Ninguém duela sozinho nesta cidade.
- **Bakura** (sad): Eu vou tentar não atrapalhar. O Anel anda mais pesado esses dias.
- *(aqui entra a fala do amigo mais próximo, abaixo)*
- **Jogador** (happy): Vamos com tudo, pessoal. A cidade é nossa.
- **Joey** (happy): Falou bonito! Bora atrás desses localizadores!

**Fala do amigo mais próximo** (uma delas, ou nenhuma sem evento vencido):

- **Tristan** (neutral): {nome}, eu não duelo no torneio, mas vou estar em cada beco onde você passar. Pode contar.
- **Téa** (happy): Sabe, {nome}? Desde que você chegou, o grupo ficou mais forte. Eu sinto isso.
- **Joey** (neutral): {nome}, lá do fliperama até aqui... Eu não teria chegado sem você. Só queria dizer isso.
- **Bakura** (happy): Com você por perto, {nome}, a voz do Anel fica quieta. Vamos juntos?
- **Yugi** (happy): {nome}, o Faraó disse que você joga com o coração. Eu concordo com ele.

## Cena do Tier 4: Finais (Arena do dirigível)

- **Yugi** (neutral): O dirigível do Kaiba. Daqui de cima só saem os finalistas da Batalha da Cidade.
- **Joey** (happy): E a gente chegou! Todo mundo junto, até o fim!
- **Téa** (neutral): Lá de cima a cidade parece tão pequena... Eu nunca imaginei que a gente ia tão longe.
- **Tristan** (angry): E o Marik está a bordo. Eu fico de olho nele o tempo todo.
- **Bakura** (neutral): O outro eu ficou para trás. Hoje eu sou só eu, e estou aqui com vocês.
- *(aqui entra a fala do amigo mais próximo, abaixo)*
- **Jogador** (happy): Seja qual for o resultado, a gente já venceu chegando aqui juntos.
- **Yugi** (happy): Então vamos terminar isso como começamos. Como amigos.

**Fala do amigo mais próximo** (uma delas, ou nenhuma sem evento vencido):

- **Tristan** (happy): {nome}, aconteça o que acontecer na arena, você é {um irmão|uma irmã|da família} pra mim.
- **Téa** (happy): {nome}, obrigada por esses dias. Você me ajudou a não desistir de nada.
- **Joey** (happy): {nome}, quando a gente descer desse dirigível, vamos comemorar no fliperama. Prometido?
- **Bakura** (happy): {nome}, você nunca desistiu de mim. Nem quando eu mesmo desisti. Obrigado.
- **Yugi** (happy): {nome}, o meu pedido no Enigma era ter amigos de verdade. Você é um deles.

## Mensagens

Cada uma tem duas respostas: a calorosa (+10) e a leve (+5). "Começo" vale antes da metade dos eventos do laço; "amizade", depois.

### Tristan

**Começo**: Ei! Tô no ferro-velho de novo. Achei um retrovisor quase novo por dois trocados!
- *Que achado! Me mostra depois?* (calorosa, +10) → Mostro! Já tá pendurado no meu quarto.
- *Boa. Só não enche a garagem de tralha.* (leve, +5) → Tarde demais, haha.

**Começo**: O Joey disse que me vence de olhos fechados. Treina comigo pra eu calar a boca dele?
- *Treino! E ainda torço por você.* (calorosa, +10) → Fechado! Hoje vou treinar até tarde.
- *Treino, mas sem apostar nada, hein.* (leve, +5) → Tá bom, tá bom. Sem aposta.

**Começo**: Fiquei de castigo por chegar tarde. Treino amanhã depois da aula?
- *Combinado. Eu levo umas cartas novas.* (calorosa, +10) → Valeu! Você é {o melhor parceiro|a melhor parceira|a melhor dupla} de treino.
- *Pode ser, se der tempo.* (leve, +5) → Beleza, me avisa.

**Amizade**: A moto roncou o caminho todo até a escola hoje. Todo mundo olhou! Valeu de novo.
- *Ela merece. Você também.* (calorosa, +10) → Para, que eu fico sem graça. Mas valeu.
- *Que bom que ela aguentou.* (leve, +5) → Aguentou e vai aguentar mais.

**Amizade**: Pensei em montar um deck novo de máquinas. Me ajuda a escolher as cartas?
- *Ajudo! Vamos montar o melhor deck de máquinas da cidade.* (calorosa, +10) → É disso que eu tô falando!
- *Me manda a lista que eu olho.* (leve, +5) → Mando à noite.

**Amizade**: Ei, {nome}. Só queria dizer que esse mês foi o melhor do ano. Até amanhã.
- *Pra mim também, Tristan.* (calorosa, +10) → Então tá combinado: o próximo vai ser melhor ainda.
- *Que bom! Até amanhã.* (leve, +5) → Até!

### Téa

**Começo**: Turno das seis da manhã de novo... Me deseja sorte?
- *Boa sorte! E guarda um milk-shake pra mim.* (calorosa, +10) → Guardo! De morango, né?
- *Sorte! Não dorme no balcão.* (leve, +5) → Vou tentar, haha.

**Começo**: Ensaiei uma coreografia nova no estoque. Ninguém viu. Só você vai saber.
- *Me mostra no intervalo?* (calorosa, +10) → Mostro! Mas sem rir, hein.
- *Seu segredo está seguro.* (leve, +5) → Eu sei. É por isso que eu te contei.

**Começo**: Juntei mais um pouquinho no pote da passagem hoje.
- *Cada moeda é um passo até Nova York!* (calorosa, +10) → É isso! Um passo de cada vez.
- *Boa, Tea.* (leve, +5) → Obrigada!

**Amizade**: As crianças da escola de dança me deram um desenho. Eu tô quase chorando.
- *Você é a professora favorita delas!* (calorosa, +10) → Você acha? Ai, ganhei o dia.
- *Que fofo.* (leve, +5) → Muito! Vou pendurar na parede.

**Amizade**: Chegou uma carta de Nova York. Ainda não abri. Fica comigo no telefone enquanto eu abro?
- *Fico. Pode abrir, eu tô aqui.* (calorosa, +10) → ...Era um folheto. Mas eu tava tremendo igual. Obrigada por ficar.
- *Abre logo e me conta!* (leve, +5) → Era só um folheto, haha. Mas valeu.

**Amizade**: Obrigada por esse mês, {nome}. Sério. Você mudou muita coisa pra mim.
- *Você mudou muita coisa pra mim também, Tea.* (calorosa, +10) → Então a gente fica quite. E a amizade fica pra sempre.
- *Que bom que ajudei!* (leve, +5) → Ajudou demais.

### Joey

**Começo**: BATI O RECORDE! Tá, não bati. Mas cheguei perto. Fliperama depois da aula?
- *Bora! Hoje eu levo as fichas.* (calorosa, +10) → Você é demais! Te espero lá.
- *Se der, eu passo lá.* (leve, +5) → Vou guardar um lugar!

**Começo**: O professor me pegou dormindo de novo. Me empresta o caderno de história?
- *Empresto. E te ajudo a estudar.* (calorosa, +10) → Sério? Valeu, {nome}. Te devo uma.
- *Empresto, mas devolve!* (leve, +5) → Devolvo! Palavra de Wheeler.

**Começo**: Hoje o dia tá meio pesado. Mas tudo bem. Duela comigo amanhã?
- *Duelo. E se quiser conversar, eu tô aqui.* (calorosa, +10) → Valeu. Só saber disso já ajuda.
- *Duelo, sim. Amanhã cedo.* (leve, +5) → Fechado.

**Amizade**: A Serenity me ligou hoje. Ela quer saber quem é {o amigo|a amiga|a pessoa} de quem eu tanto falo.
- *Manda um oi pra ela por mim!* (calorosa, +10) → Mandei! Ela disse que quer te conhecer logo.
- *Diz que eu mandei um oi.* (leve, +5) → Pode deixar!

**Amizade**: Em casa tá mais tranquilo. Meu pai fez café hoje de manhã. Fazia tempo que isso não acontecia.
- *Fico muito feliz por você, Joey.* (calorosa, +10) → Eu também. Valeu por ter me empurrado a pedir ajuda.
- *Que notícia boa!* (leve, +5) → É! Um dia de cada vez.

**Amizade**: Melhores amigos de duelo, hoje e sempre. Só pra lembrar.
- *Hoje e sempre, Joey!* (calorosa, +10) → É isso aí!
- *Não esqueço, pode deixar.* (leve, +5) → Acho bom, haha.

### Bakura

**Começo**: Terminei uma miniatura de dragão esta noite. Os olhos ficaram vermelhos. Gostaria de ver?
- *Quero! Leva amanhã?* (calorosa, +10) → Levo, sim. Vou embrulhar com cuidado.
- *Manda uma foto.* (leve, +5) → Vou tentar. A câmera não ajuda muito.

**Começo**: Desculpe a hora. Não consegui dormir. Você estava acordad{o|a|e}?
- *Estava. Quer conversar um pouco?* (calorosa, +10) → Obrigado. Só de responder, você já ajudou.
- *Tô quase dormindo, mas oi!* (leve, +5) → Durma bem, {nome}. Até amanhã.

**Começo**: Inventei um enigma para o RPG: o que tem teclas, mas não abre portas?
- *Um piano! Acertei?* (calorosa, +10) → Acertou! Você é {o primeiro|a primeira|a primeira pessoa} a acertar.
- *Não faço ideia!* (leve, +5) → Um piano. Eu conto na próxima sessão.

**Amizade**: A turma toda veio para a mesa de RPG hoje. Eu nunca tive tantos amigos ao mesmo tempo.
- *Você merece cada um deles.* (calorosa, +10) → Obrigado, {nome}. Foi você que começou tudo isso.
- *Que legal, Bakura!* (leve, +5) → Foi mesmo.

**Amizade**: A voz do Anel ficou quieta a semana toda. Acho que é por causa de vocês.
- *A gente não vai te deixar sozinho.* (calorosa, +10) → Eu sei. E isso muda tudo.
- *Que bom, Bakura.* (leve, +5) → É. Muito bom.

**Amizade**: Pintei a capa do nosso livro de aventuras. Tem o seu nome nela.
- *Que honra! Mal posso esperar pra ver.* (calorosa, +10) → Vou levar amanhã, então.
- *Sério? Que legal!* (leve, +5) → Sério!

### Yugi

**Começo**: Chegou uma caixa de cartas nova na loja! O vovô deixou eu abrir primeiro. Quer vir ver?
- *Quero! Já tô indo.* (calorosa, +10) → Eba! Vou esperar para abrir junto.
- *Mais tarde eu passo aí.* (leve, +5) → Combinado!

**Começo**: Montei um quebra-cabeça de mil peças hoje. Em três horas! O vovô não acreditou.
- *Você é incrível, Yugi!* (calorosa, +10) → Que nada! Mas fiquei feliz.
- *Três horas? Rápido!* (leve, +5) → Treino de oito anos, haha.

**Começo**: O vovô perguntou se você gosta de torta de maçã. Acho que ele quer te convidar para jantar.
- *Adoro! Diz que eu aceito.* (calorosa, +10) → Ele vai ficar todo feliz!
- *Gosto, sim. Agradece a ele.* (leve, +5) → Pode deixar!

**Amizade**: A loja está cheia desde o torneio. O vovô cantou enquanto fechava o caixa.
- *Vocês merecem, Yugi.* (calorosa, +10) → A gente merece. Você também ajudou muito.
- *Que bom que deu certo!* (leve, +5) → Deu muito certo!

**Amizade**: Às vezes eu sinto o Faraó sorrindo quando você aparece. É estranho dizer isso?
- *Não é. Eu gosto dos dois.* (calorosa, +10) → Ele disse que gosta de você também. Do jeito dele.
- *Um pouquinho estranho, haha.* (leve, +5) → Haha, eu sei!

**Amizade**: Obrigado por esses dias, {nome}. Acho que o meu pedido foi atendido de novo.
- *O meu também, Yugi.* (calorosa, +10) → Então é um pedido bem atendido!
- *Que bom!* (leve, +5) → Muito bom!

### Mai

**Começo**: Não se acostume, mas o seu duelo de ontem foi bom.
- *Vindo de você, é um elogio enorme.* (calorosa, +10) → É mesmo. Guarde bem.
- *Obrigad{o|a|e}, Mai.* (leve, +5) → Hm.

**Começo**: O café deste navio é terrível. Me recomenda algum lugar decente na cidade?
- *O Burger World! O milk-shake de lá é ótimo.* (calorosa, +10) → Vou testar. Se for ruim, a culpa é sua.
- *Tenta a rua de Domino.* (leve, +5) → Hm, pode ser.

**Começo**: Alguém mexeu no meu deck ontem. Ninguém mais toca nas minhas Harpias.
- *Quer ajuda pra descobrir quem foi?* (calorosa, +10) → ...Talvez. Não conta pra ninguém que eu pedi.
- *Que chato! Cuida bem delas.* (leve, +5) → Sempre.

**Amizade**: Joguei sem perfume de novo. Venci três seguidas. Só achei que você devia saber.
- *Eu sabia que você conseguia, Mai!* (calorosa, +10) → Eu também. Mas é bom ouvir.
- *Parabéns!* (leve, +5) → Obrigada.

**Amizade**: O Joey me chamou pra torcer por ele no próximo torneio. Eu disse que vou pensar.
- *Vai! Torcer por um amigo é bom.* (calorosa, +10) → Talvez eu vá. Só talvez.
- *Pensa com carinho.* (leve, +5) → Hm. Vou pensar.

**Amizade**: Se um dia você passar pelo cais, eu pago o café. Só desta vez.
- *Combinado. E eu levo as cartas.* (calorosa, +10) → Então está marcado. Um duelo e um café.
- *Pode deixar, eu passo.* (leve, +5) → Vou ver se é verdade.

### Kaiba

**Começo**: O seu Disco de Duelo é de um lote com defeito. Leve à Kaiba Corp para trocar.
- *Obrigad{o|a|e}, Kaiba. Gentileza sua.* (calorosa, +10) → Não é gentileza. É controle de qualidade.
- *Valeu pelo aviso.* (leve, +5) → Hmph.

**Começo**: O Mokuba quer saber qual é a sua carta favorita. Não pergunte por quê.
- *Diz que é segredo, mas que eu conto pessoalmente.* (calorosa, +10) → Ele vai insistir. Prepare-se.
- *Manda ele adivinhar.* (leve, +5) → Ele vai errar. Sempre erra.

**Começo**: Você vai estar no torneio desta semana? Quero um oponente à altura.
- *Vou. E vou te dar trabalho.* (calorosa, +10) → É o que eu espero.
- *Talvez. Ainda não sei.* (leve, +5) → Decida logo.

**Amizade**: O Mokuba montou um deck sozinho. Ele quer duelar com você. Pegue leve. Ou não.
- *Vou duelar com tudo. Ele merece.* (calorosa, +10) → Bom. Ele odeia quando pegam leve.
- *Pode deixar, eu pego leve.* (leve, +5) → Ele vai perceber. Ele sempre percebe.

**Amizade**: A primeira montanha-russa da Kaiba Land saiu do papel. Você anda logo depois do Mokuba.
- *Que honra! Mal posso esperar.* (calorosa, +10) → Hmph. Não se atrase.
- *Legal! Tô dentro.* (leve, +5) → Ótimo.

**Amizade**: Não costumo dizer isso. Foi um bom mês de duelos, {nome}.
- *Foi o melhor, Kaiba. Obrigad{o|a|e}.* (calorosa, +10) → Não se acostume.
- *Concordo!* (leve, +5) → Claro que concorda.
