# Falas da change tempo-e-passeios

Para revisar antes do commit. A fonte é `src/campaign/data/outings.json`. `{nome}` vira o nome do jogador; `{a|b|c}` escolhe pelo tratamento (ele, ela, neutro).

## Números medidos

- **Preços** (`proto/economy-smoke.ts`): presentes de 100 a 250 DP e itens de pedido de 100 a 250 DP. Todos cabem no DP de uma vitória do Tier 1 (300).
- **`proto/story-smoke.ts`** (200 campanhas; a política passeia em 10 a 30% dos períodos, cumpre os pedidos e dá presente em ~15% dos encontros):
  - DP médio na noite do último dia de cada tier: T1 111, T2 111, T3 97, T4 111 (antes da change: 171, 117, 116, 104);
  - todos os 10 pedidos cumpridos, com espera média de 1 dia entre o pedido valer e ser cumprido (máxima 25);
  - menos duelos por campanha: chegaram ao Tier 4 97 de 200 campanhas (antes 157), e 26 venceram o duelo final (antes 90). É a troca prevista no design (passear em vez de duelar); jogadores de verdade escolhem quanto passear.

## Lugares

| Lugar | Abre |
|---|---|
| Parque | qualquer período |
| Museu | manhã, tarde |
| Cais | tarde, noite |
| Palco | noite |
| Loja de Jogos do Vovô | qualquer período |
| Escola Domino | manhã, tarde |
| Praça do Museu | qualquer período |
| Rua de Domino | qualquer período |

## Presentes

| Presente | Preço |
|---|---|
| Milk-shake | 100 DP |
| Revista de motos | 150 DP |
| Fita de música | 150 DP |
| Bolo da padaria | 150 DP |
| Livro de mistério | 150 DP |
| Ingresso de cinema | 200 DP |
| Quebra-cabeça | 200 DP |
| Kit de tintas | 250 DP |

## Tristan

**Adora**: Cais, Rua de Domino · Revista de motos, Bolo da padaria  
**Não curte**: Museu · Quebra-cabeça

### Passeios

**Parque**, tanto faz (+20)

- **Tristan** (neutral): Parque, é? Dá pra jogar uma bola ali no gramado. Não é moto, mas serve.

**Museu**, não curte (−10)

- **Tristan** (sad): Museu... {nome}, essas estátuas olham pra mim igual o professor de matemática.
- **Tristan** (angry): Tô contando os minutos pra sair daqui. Sem ofensa.

**Cais**, adora (+40)

- **Tristan** (happy): O cais! Daqui dá pra ouvir as motos passando na avenida.
- **Tristan** (happy): Um dia eu venho até aqui de moto. Com você na garupa, claro.

**Palco**, tanto faz (+20)

- **Tristan** (neutral): Show de rock no palco da praça? Até que o barulho é legal.

**Loja de Jogos do Vovô**, tanto faz (+20)

- **Tristan** (neutral): A loja do vovô do Yugi. Eu sempre fico olhando as caixas de cartas de máquina.

**Escola Domino**, tanto faz (+20)

- **Tristan** (neutral): Escola fora do horário de aula? Tá, mas só porque é com você.

**Praça do Museu**, tanto faz (+20)

- **Tristan** (happy): A praça do museu é boa pra comer um espetinho e ver o movimento.

**Rua de Domino**, adora (+40)

- **Tristan** (happy): A rua de Domino! Passa cada moto aqui que eu fico até tonto.
- **Tristan** (happy): Ó aquela ali, {nome}! Um dia a minha vai brilhar igual.

### Presentes

**Milk-shake**, tanto faz (+10)

- **Tristan** (happy): Milk-shake? Valeu! Gelado é sempre bem-vindo.

**Revista de motos**, adora (+30)

- **Tristan** (surprised): Revista de motos?! A edição desse mês!
- **Tristan** (happy): Vou ler de capa a capa. Duas vezes!

**Fita de música**, tanto faz (+10)

- **Tristan** (neutral): Fita de música? Boa pra ouvir enquanto mexo na moto. Valeu.

**Bolo da padaria**, adora (+30)

- **Tristan** (happy): Bolo da padaria da esquina? Você me conhece demais, {nome}!

**Livro de mistério**, tanto faz (+10)

- **Tristan** (neutral): Livro de mistério... Vou tentar. Se eu dormir no capítulo um, a culpa é dele.

**Ingresso de cinema**, tanto faz (+10)

- **Tristan** (happy): Ingresso de cinema? Filme de ação, espero!

**Quebra-cabeça**, não curte (−10)

- **Tristan** (sad): Quebra-cabeça de mil peças? {nome}, eu não tenho a paciência do Yugi...

**Kit de tintas**, tanto faz (+10)

- **Tristan** (neutral): Tinta? Dá pra pintar uma listra na moto. Quem sabe.

### Pedidos

**Antes do 2º evento: O manual da moto** (passeio na Escola Domino (tarde))

Nos Laços: *Procurar o manual da moto na biblioteca da Escola, à tarde.*

Pedido (no lugar da saudação):

- **Tristan** (neutral): {nome}, pra descobrir o que essa moto tem, eu preciso do manual dela.
- **Tristan** (happy): A biblioteca da escola tem um! Vem comigo procurar? Ela só abre à tarde.

Cumprido:

- **Tristan** (happy): Achei! E olha só a página 42: o defeito tem cara de ser a bobina de ignição.
- **Tristan** (happy): Amanhã eu confiro na moto. Valeu por vir caçar livro comigo, {nome}!

**Antes do 4º evento: O kit do carburador** (item: Kit do carburador (250 DP))

Nos Laços: *Comprar o kit do carburador em "Dar presente".*

Pedido (no lugar da saudação):

- **Tristan** (sad): A moto tossiu, mas não pegou. É o carburador, {nome}. Precisa de um kit novo.
- **Tristan** (neutral): Eu tô juntando, mas vai demorar... Será que você me ajuda nessa?

Cumprido:

- **Tristan** (surprised): O kit do carburador?! Você comprou mesmo?
- **Tristan** (happy): Hoje à noite eu monto. Amanhã você vai ouvir essa moto roncar!


## Téa

**Adora**: Palco, Rua de Domino · Fita de música, Ingresso de cinema  
**Não curte**: Escola Domino · Revista de motos

### Passeios

**Parque**, tanto faz (+20)

- **Téa** (happy): O parque tem espaço de sobra pra ensaiar uns passos. Segura a minha bolsa?

**Museu**, tanto faz (+20)

- **Téa** (neutral): O museu é bonito. Silencioso demais pra mim, mas bonito.

**Cais**, tanto faz (+20)

- **Téa** (neutral): O vento do cais bagunça o cabelo, mas a vista compensa.

**Palco**, adora (+40)

- **Téa** (happy): O palco da praça! Olha essas luzes, {nome}!
- **Téa** (happy): Um dia eu subo num palco assim. E você vai estar na primeira fila.

**Loja de Jogos do Vovô**, tanto faz (+20)

- **Téa** (neutral): A loja do vovô. O Yugi fica tão feliz quando alguém aparece aqui.

**Escola Domino**, não curte (−10)

- **Téa** (sad): Escola de novo? Eu passo o dia inteiro aqui e ainda tenho que esconder o emprego...

**Praça do Museu**, tanto faz (+20)

- **Téa** (happy): Na praça sempre tem alguém tocando violão. Dá vontade de dançar.

**Rua de Domino**, adora (+40)

- **Téa** (happy): A rua de Domino! Vitrines, música, gente andando... Eu adoro essa rua.
- **Téa** (happy): E o Burger World é bem ali. Hoje eu tô de folga, então hoje eu sou cliente!

### Presentes

**Milk-shake**, tanto faz (+10)

- **Téa** (happy): Milk-shake de outro lugar? Não conta pro meu gerente. Obrigada!

**Revista de motos**, não curte (−10)

- **Téa** (sad): Revista de motos? Acho que você me confundiu com o Tristan...

**Fita de música**, adora (+30)

- **Téa** (happy): Uma fita de música! Já sei a coreografia que eu vou montar com ela!

**Bolo da padaria**, tanto faz (+10)

- **Téa** (happy): Bolo? Ai, a dieta de bailarina... Tá, um pedacinho só.

**Livro de mistério**, tanto faz (+10)

- **Téa** (neutral): Livro de mistério! Vou ler no trem. Obrigada, {nome}.

**Ingresso de cinema**, adora (+30)

- **Téa** (happy): Ingresso de cinema! Faz tanto tempo que eu não tenho uma tarde livre pra isso!

**Quebra-cabeça**, tanto faz (+10)

- **Téa** (neutral): Quebra-cabeça? Vou montar com o Yugi. Ele vai adorar me ensinar.

**Kit de tintas**, tanto faz (+10)

- **Téa** (neutral): Tintas? Posso pintar o cenário do próximo ensaio. Boa ideia!

### Pedidos

**Antes do 2º evento: A sapatilha rasgada** (item: Sapatilha de ensaio (200 DP))

Nos Laços: *Dar uma sapatilha de ensaio nova em "Dar presente".*

Pedido (no lugar da saudação):

- **Téa** (sad): Olha só, {nome}: a minha sapatilha de ensaio rasgou bem na ponta.
- **Téa** (neutral): Uma nova custa quase uma semana de gorjeta. Vou ter que ensaiar de meia...

Cumprido:

- **Téa** (surprised): Uma sapatilha nova?! E é do meu número!
- **Téa** (happy): Hoje, depois do expediente, o salão vira palco de novo. Você vem ver?

**Antes do 4º evento: Uma palavra com o vovô** (passeio na Loja de Jogos do Vovô (qualquer período))

Nos Laços: *Ir com a Téa à Loja de Jogos falar com o vovô Solomon sobre o emprego.*

Pedido (no lugar da saudação):

- **Téa** (neutral): {nome}, você disse que ia falar com o vovô do Yugi sobre um emprego pra mim...
- **Téa** (sad): Eu fico sem jeito de pedir sozinha. Vai comigo até a loja?

Cumprido:

- **Jogador** (neutral): Vovô, a Téa dança muito. O senhor conhece alguém que precise dela?
- **Téa** (happy): Ele conhece a dona da escola de dança da estação! Vai ligar pra ela amanhã!


## Joey

**Adora**: Parque, Rua de Domino · Bolo da padaria, Milk-shake  
**Não curte**: Escola Domino · Livro de mistério

### Passeios

**Parque**, adora (+40)

- **Joey** (happy): O parque! Aqui eu treino arremesso, duelo, cochilo... Tudo!
- **Joey** (happy): Valeu por me tirar de casa hoje, {nome}. Sério.

**Museu**, tanto faz (+20)

- **Joey** (neutral): Museu? Tem umas espadas antigas ali. Isso até que é maneiro.

**Cais**, tanto faz (+20)

- **Joey** (neutral): A Serenity adorava ver os barcos daqui quando a gente era pequeno.

**Palco**, tanto faz (+20)

- **Joey** (happy): Show de rock! Se ninguém olhar, eu toco guitarra no ar.

**Loja de Jogos do Vovô**, tanto faz (+20)

- **Joey** (happy): A loja do vovô! Vou só olhar as cartas... Só olhar, juro.

**Escola Domino**, não curte (−10)

- **Joey** (angry): Escola fora do horário? {nome}, isso é tortura!
- **Joey** (sad): Tá, eu fico. Mas só porque é você.

**Praça do Museu**, tanto faz (+20)

- **Joey** (neutral): A praça tem um carrinho de pipoca. Já é motivo suficiente.

**Rua de Domino**, adora (+40)

- **Joey** (happy): A rua do fliperama! Bora, que a máquina de luta tá chamando o meu nome!

### Presentes

**Milk-shake**, adora (+30)

- **Joey** (happy): Milk-shake de chocolate! Você é {o melhor amigo|a melhor amiga|a melhor pessoa} do mundo!

**Revista de motos**, tanto faz (+10)

- **Joey** (neutral): Revista de motos? Vou ler e depois passo pro Tristan. Valeu!

**Fita de música**, tanto faz (+10)

- **Joey** (happy): Fita de rock? Vou ouvir no último volume!

**Bolo da padaria**, adora (+30)

- **Joey** (happy): Bolo inteiro?! Pra mim?! Hoje eu janto que nem rei!

**Livro de mistério**, não curte (−10)

- **Joey** (sad): Livro? Sem figura? {nome}, eu durmo na primeira página...

**Ingresso de cinema**, tanto faz (+10)

- **Joey** (happy): Cinema! Bora ver um filme de luta juntos!

**Quebra-cabeça**, tanto faz (+10)

- **Joey** (neutral): Quebra-cabeça... Vou dar pro Yugi montar. Eu fico com a caixa.

**Kit de tintas**, tanto faz (+10)

- **Joey** (neutral): Tinta? Vou pintar um dragão na minha caixa de deck. De olhos vermelhos, claro.

### Pedidos

**Antes do 2º evento: Fichas pro treino** (item: Fichas do fliperama (100 DP))

Nos Laços: *Dar fichas do fliperama em "Dar presente".*

Pedido (no lugar da saudação):

- **Joey** (neutral): O torneio do fliperama tá chegando, mas eu tô sem ficha pra treinar na máquina.
- **Joey** (sad): E pedir em casa não dá. Você me arruma umas? Eu pago quando puder.

Cumprido:

- **Joey** (surprised): Um saquinho inteiro de fichas?!
- **Joey** (happy): Não precisa pagar? Então eu pago em vitórias, {nome}. Pode cobrar!

**Antes do 4º evento: A sala da orientadora** (passeio na Escola Domino (manhã))

Nos Laços: *Ir com o Joey à sala da orientadora, na Escola, de manhã.*

Pedido (no lugar da saudação):

- **Joey** (neutral): {nome}... Eu pensei no que você falou. Sobre pedir ajuda.
- **Joey** (sad): De manhã, antes da aula, você vai comigo até a sala da orientadora? Só pra marcar a conversa.

Cumprido:

- **Joey** (neutral): Marcado. Ela foi legal, nem perguntou nada na frente dos outros.
- **Joey** (happy): Valeu por ficar do meu lado na porta, {nome}. Sozinho eu tinha dado meia-volta.


## Bakura

**Adora**: Museu, Parque · Kit de tintas, Livro de mistério  
**Não curte**: Palco · Fita de música

### Passeios

**Parque**, adora (+40)

- **Bakura** (happy): O banco da sombra, no parque. É o meu lugar preferido para pintar.
- **Bakura** (happy): Com companhia, ele fica ainda melhor.

**Museu**, adora (+40)

- **Bakura** (happy): O museu! Olhe estas peças egípcias, {nome}. Cada uma guarda uma história.
- **Bakura** (neutral): Eu poderia passar o dia inteiro aqui. Obrigado por vir comigo.

**Cais**, tanto faz (+20)

- **Bakura** (neutral): O cais é calmo. O barulho da água me ajuda a pensar.

**Palco**, não curte (−10)

- **Bakura** (sad): É... alto demais aqui. Desculpe, {nome}, a multidão me deixa nervoso.

**Loja de Jogos do Vovô**, tanto faz (+20)

- **Bakura** (happy): A loja do vovô do Yugi tem dados de RPG lindos. Só vou olhar.

**Escola Domino**, tanto faz (+20)

- **Bakura** (neutral): A escola vazia é tranquila. Quase parece um cenário de aventura.

**Praça do Museu**, tanto faz (+20)

- **Bakura** (neutral): A praça do museu tem pombos demais. Mas a fonte é bonita.

**Rua de Domino**, tanto faz (+20)

- **Bakura** (neutral): A rua de Domino é cheia de vitrines. Aquela loja ali vende tintas, sabia?

### Presentes

**Milk-shake**, tanto faz (+10)

- **Bakura** (happy): Milk-shake de morango? Obrigado, {nome}. É muito gentil.

**Revista de motos**, tanto faz (+10)

- **Bakura** (neutral): Motos? Posso usar como referência para uma miniatura nova. Obrigado.

**Fita de música**, não curte (−10)

- **Bakura** (sad): Música alta... Eu agradeço, mas não costumo ouvir isso.

**Bolo da padaria**, tanto faz (+10)

- **Bakura** (happy): Bolo! Vou dividir com a turma na próxima sessão de RPG.

**Livro de mistério**, adora (+30)

- **Bakura** (surprised): Um livro de mistério! Eu adoro esses!
- **Bakura** (happy): Já estou pensando em usar a trama na nossa próxima aventura.

**Ingresso de cinema**, tanto faz (+10)

- **Bakura** (neutral): Cinema... Se for um filme de suspense, eu vou com prazer.

**Quebra-cabeça**, tanto faz (+10)

- **Bakura** (neutral): Um quebra-cabeça. O Yugi diria que é um ótimo presente. Obrigado.

**Kit de tintas**, adora (+30)

- **Bakura** (surprised): Um kit de tintas? Com o dourado e o prateado!
- **Bakura** (happy): As próximas miniaturas vão ficar lindas. Obrigado, {nome}!

### Pedidos

**Antes do 2º evento: Pincéis finos** (item: Pincéis finos (150 DP))

Nos Laços: *Dar pincéis finos em "Dar presente".*

Pedido (no lugar da saudação):

- **Bakura** (sad): Os meus pincéis finos quebraram. Sem eles, não consigo pintar os olhos das miniaturas.
- **Bakura** (neutral): A loja da rua de Domino tem, mas... está um pouco caro para mim agora.

Cumprido:

- **Bakura** (surprised): Pincéis finos! Do tamanho certo!
- **Bakura** (happy): Vou pintar o dragão da nossa próxima partida hoje mesmo. Obrigado, {nome}.

**Antes do 4º evento: O banco do parque** (passeio na Parque (tarde))

Nos Laços: *Escrever a aventura com o Bakura no banco do Parque, à tarde.*

Pedido (no lugar da saudação):

- **Bakura** (neutral): {nome}, já desenhei o mapa da aventura. Falta escrever a história.
- **Bakura** (happy): Escreve comigo no banco do parque, à tarde? A luz lá é perfeita para pensar.

Cumprido:

- **Bakura** (happy): Três capítulos, um vilão e um dragão no final. Está pronta!
- **Bakura** (happy): Agora é chamar a turma. Pela primeira vez, eu vou ter uma mesa cheia.


## Yugi

**Adora**: Loja de Jogos do Vovô, Museu · Quebra-cabeça, Milk-shake  
**Não curte**: Cais · Revista de motos

### Passeios

**Parque**, tanto faz (+20)

- **Yugi** (happy): O parque! O Joey diz que aqui é o melhor lugar pra duelar ao ar livre.

**Museu**, adora (+40)

- **Yugi** (happy): O museu! Tem uma exposição egípcia nova. Você sente? O Enigma ficou quentinho.
- **Yugi** (happy): Obrigado por vir comigo, {nome}. Eu sempre quis ver essa ala.

**Cais**, não curte (−10)

- **Yugi** (sad): O cais me dá um arrepio... Parece que tem alguém olhando lá da água.

**Palco**, tanto faz (+20)

- **Yugi** (neutral): Um show? É barulhento, mas o pessoal parece feliz.

**Loja de Jogos do Vovô**, adora (+40)

- **Yugi** (happy): Você veio passar o tempo na loja comigo? O vovô vai adorar!
- **Yugi** (happy): Vamos testar aquele jogo novo da prateleira de cima!

**Escola Domino**, tanto faz (+20)

- **Yugi** (neutral): A escola depois da aula... Dá pra ouvir o clube de xadrez lá em cima.

**Praça do Museu**, tanto faz (+20)

- **Yugi** (happy): Tem um senhor que joga xadrez aqui na praça. Um dia eu ainda ganho dele.

**Rua de Domino**, tanto faz (+20)

- **Yugi** (neutral): A rua de Domino fica bonita com as luzes das vitrines.

### Presentes

**Milk-shake**, adora (+30)

- **Yugi** (happy): Milk-shake! O vovô nunca deixa eu tomar antes do jantar. Obrigado!

**Revista de motos**, não curte (−10)

- **Yugi** (sad): Revista de motos? Acho que essa era pro Tristan, {nome}...

**Fita de música**, tanto faz (+10)

- **Yugi** (neutral): Uma fita! Vou ouvir enquanto arrumo a vitrine.

**Bolo da padaria**, tanto faz (+10)

- **Yugi** (happy): Bolo! Vou dividir com o vovô depois de fechar a loja.

**Livro de mistério**, tanto faz (+10)

- **Yugi** (neutral): Um livro de mistério. Parece um jogo, só que com páginas.

**Ingresso de cinema**, tanto faz (+10)

- **Yugi** (happy): Cinema! Faz tempo que eu não saio da loja pra isso.

**Quebra-cabeça**, adora (+30)

- **Yugi** (surprised): Um quebra-cabeça novo?!
- **Yugi** (happy): Esse eu monto em uma semana. Não em oito anos, prometo!

**Kit de tintas**, tanto faz (+10)

- **Yugi** (neutral): Tintas? Dá pra pintar os cartazes da loja com elas. Obrigado.

### Pedidos

**Antes do 3º evento: O inventário do vovô** (passeio na Loja de Jogos do Vovô (noite))

Nos Laços: *Ajudar no inventário da Loja de Jogos, à noite.*

Pedido (no lugar da saudação):

- **Yugi** (sad): {nome}, o vovô vai fazer o inventário da loja hoje à noite. Ele anda cansado, e as vendas estão fracas...
- **Yugi** (neutral): Você me ajuda a contar as caixas depois que a loja fechar?

Cumprido:

- **Yugi** (neutral): Duzentas e doze caixas. E quase nenhuma saiu este mês.
- **Yugi** (sad): O vovô disse que está tudo bem. Mas eu vi a cara dele quando fechou o caderno.

**Antes do 4º evento: Cartazes do torneio** (item: Cartolina e canetas (100 DP))

Nos Laços: *Dar cartolina e canetas em "Dar presente".*

Pedido (no lugar da saudação):

- **Yugi** (happy): O torneio da loja está confirmado! Agora falta avisar a cidade inteira.
- **Yugi** (neutral): Se a gente tivesse cartolina e canetas, dava pra fazer os cartazes hoje mesmo.

Cumprido:

- **Yugi** (happy): Cartolina e canetas coloridas! Vamos fazer o cartaz mais bonito de Domino!
- **Jogador** (happy): E eu espalho pela escola inteira amanhã cedo.
