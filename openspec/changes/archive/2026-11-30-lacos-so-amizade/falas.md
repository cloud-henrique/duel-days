# Falas da change lacos-so-amizade

Para revisar antes do commit. A fonte é `src/campaign/data/dialogue-tier1.json`. As falas marcadas com ✱ são novas ou mudaram; as outras já existiam (só perderam a versão de romance).

`{nome}` vira o nome do jogador; `{a|b|c}` escolhe pelo tratamento (ele, ela, neutro). "Lembrança" é a fala que toca no epílogo se aquela resposta foi a escolhida. O tom da resposta muda a afinidade: combina +20, neutra +5, destoa −10.

## O que saiu

- A escolha amizade ou romance no fim do 3º evento (agora ele tem uma resposta como os outros).
- As versões de romance do 4º e do 6º eventos, da saudação e do epílogo.
- Conversas (os 4 temas): revistas, nenhuma tinha tom de flerte; não mudaram.
- Saudação de proximidade da Téa trocada: "Ainda bem que você veio. As horas passam mais rápido quando você aparece." virou "Ainda bem que você veio. O turno tava um tédio sem ninguém pra conversar."

## Tristan: a moto quebrada

### 1º evento: A moto que não pega (título novo)

**Antes do duelo**

- **Tristan** (sad): {nome}, me dá uma mão aqui? Essa lata velha morreu no meio da rua e eu tô empurrando desde a esquina. ✱
- **Jogador** (surprised): Você tem uma moto?! ✱
- **Tristan** (neutral): Tenho uma moto parada, que é diferente. Comprei de um vizinho com cada moeda que eu juntei. E agora ela não pega. ✱
- **Tristan** (angry): A oficina quer um dinheiro que eu não tenho. Bora duelar, que eu preciso esfriar a cabeça. ✱

**Depois do duelo**

- **Tristan** (happy): Ufa. Perder pra você ainda é melhor que ficar olhando pra essa moto. ✱
- **Jogador** (neutral): E se a gente tentar consertar? Deve ter algum jeito. ✱
- **Tristan** (surprised): A gente? Você entende de moto? ✱

**Resposta do jogador**

- *Não entendo nada. Mas aprendo junto com você.* ✱ (combina (+20))
  - **Tristan** (happy): Ha! Então somos dois. Amanhã eu trago a caixa de ferramentas do meu pai. ✱
  - Lembrança no epílogo: "Lembra quando você disse que não entendia nada de moto, mas aprendia comigo? A gente aprendeu mesmo." ✱
- *Não. Mas dá pra procurar um manual.* ✱ (neutra (+5))
  - **Tristan** (neutral): Manual... Boa. Deve ter um na biblioteca, perto dos livros que eu nunca peguei. ✱
- *Vende ela e compra outra, ué.* ✱ (destoa (−10))
  - **Tristan** (sad): Vender? Ela é a primeira coisa que eu comprei sozinho, {nome}. ✱

### 2º evento: O ferro-velho (título novo)

**Antes do duelo**

- **Tristan** (happy): Achei o problema! É a bobina de ignição. E o ferro-velho do seu Hiroshi tem uma igualzinha. ✱
- **Tristan** (neutral): Só que tem que cavar no meio da pilha pra achar. Vem comigo? ✱
- **Jogador** (happy): Vou. Mas quem perder o duelo carrega a peça. ✱
- **Tristan** (angry): Fechado! Vai ser você carregando, pode escrever. ✱

**Depois do duelo**

- **Tristan** (sad): Tá, tá. Eu carrego. Perdi justo, mas carrego reclamando. ✱
- **Jogador** (happy): Olha ali, embaixo daquela porta de carro! Não é a bobina? ✱
- **Tristan** (happy): É ela! E o seu Hiroshi fez pela metade do preço quando viu a gente cavando juntos. ✱

**Resposta do jogador**

- *A outra metade eu pago. Sócio de moto divide tudo.* ✱ (combina (+20))
  - **Tristan** (happy): Sócio de moto! Isso merece um adesivo no tanque. ✱
  - Lembrança no epílogo: "Ainda tem o adesivo de sócio no tanque, viu? Metade dessa moto é sua." ✱
- *Sorte a nossa. Agora é só instalar.* ✱ (neutra (+5))
  - **Tristan** (neutral): Só instalar... Você fala como se fosse fácil. Mas com você fica. ✱
- *Peça de ferro-velho? Vai quebrar de novo.* ✱ (destoa (−10))
  - **Tristan** (angry): Ei, peça velha também funciona! Olha eu aqui, funcionando. ✱

### 3º evento: Graxa até o cotovelo (título novo)

**Antes do duelo**

- **Tristan** (neutral): Peça no lugar, manual aberto... e eu sem coragem de girar a chave. ✱
- **Tristan** (sad): Sabe, a vida toda eu fui o amigo que entra na briga. Mas quando é pra fazer alguma coisa por mim, eu travo. ✱
- **Jogador** (neutral): Você não tá sozinho. Duela comigo e depois a gente gira essa chave junto. ✱

**Depois do duelo**

- **Tristan** (surprised): Perdi, mas fiquei com a cabeça leve. Que esquisito. ✱
- **Tristan** (happy): Segura a lanterna, {nome}? Eu giro a chave. ✱
- **Jogador** (happy): Pode girar. Tô aqui. ✱
- **Tristan** (surprised): Ela tossiu! Ela tossiu, {nome}! Ainda não pegou, mas tossiu! ✱

**Resposta do jogador**

- *Tossir já é meio caminho. Amanhã ela ronca.* ✱ (combina (+20))
  - **Tristan** (happy): Amanhã ela ronca! Vou dormir abraçado no manual. ✱
- *Deve faltar regular alguma coisa.* ✱ (neutra (+5))
  - **Tristan** (neutral): O carburador, aposto. Amanhã eu olho com calma. ✱
- *Ou ela só tá pedindo pra se aposentar.* ✱ (destoa (−10))
  - **Tristan** (sad): Não fala assim perto dela. Ela escuta. ✱

### 4º evento: A primeira volta (título novo)

**Antes do duelo**

- **Tristan** (happy): {nome}! Ouviu esse ronco? É ela! Pegou de primeira hoje de manhã! ✱
- **Tristan** (neutral): E amanhã eu chego de moto e desafio o Joey na frente da turma toda. Mas antes, um último teste. Duela comigo como se fosse a final? ✱
- **Jogador** (happy): Pode vir. Sem pegar leve.

**Depois do duelo**

- **Tristan** (happy): Esse foi o melhor duelo que eu já joguei, mesmo perdendo.
- **Tristan** (neutral): Toma. É o meu Comandante Cibernético, a primeira peça da minha máquina.
- **Jogador** (surprised): Mas ele é o coração do seu deck!
- **Tristan** (happy): Por isso mesmo. Sem você, a moto ainda tava parada e eu ainda tava travado. Agora sobe aí, que a primeira volta é nossa! ✱

**Resposta do jogador**

- *Vou cuidar dele como a gente cuidou da moto.* ✱ (combina (+20))
  - **Tristan** (happy): Então ele tá em boas mãos. As mãos mais sujas de graxa da cidade. ✱
  - Lembrança no epílogo: "Sabe aquele Comandante Cibernético? Eu sempre soube que você ia cuidar bem dele, igual cuidou da moto." ✱
- *Valeu, Tristan. Vou usar no próximo duelo.* (neutra (+5))
  - **Tristan** (happy): Então me chama pra ver! Quero ver ele brilhando no seu campo.
- *Tem certeza? Ele não combina muito com o meu deck.* (destoa (−10))
  - **Tristan** (sad): Ah... Bom, então guarda ele de lembrança. Pelo menos isso, vai.

### 5º evento: Uma carta da Serenity (Tier 2) (título novo)

**Antes do duelo**

- **Tristan** (neutral): {nome}, o Joey foi pro Reino dos Duelistas. Ele quer o prêmio pra pagar a cirurgia da irmã dele, a Serenity.
- **Tristan** (sad): Eu queria ter ido junto. Mas fiquei pra levar a mãe deles no hospital de moto, toda semana. Alguém tinha que ficar. ✱
- **Tristan** (neutral): E a Serenity me mandou uma carta perguntando do irmão. Não sei o que responder. Duela comigo? No meio do duelo, as palavras aparecem. ✱

**Depois do duelo**

- **Tristan** (happy): Valeu. Duelar com você me deixa com a cabeça no lugar.
- **Jogador** (neutral): Escreve o que você me contou: que o Joey tá lutando por ela. ✱
- **Tristan** (neutral): Então tá. Escrevi que o Joey vai voltar campeão. Será que eu fiz bem? ✱

**Resposta do jogador**

- *Fez. Ela precisa de alguém que acredite tanto quanto você.* (combina (+20))
  - **Tristan** (happy): É isso! Quando o Joey voltar, a gente faz uma festa pros dois.
  - Lembrança no epílogo: "A Serenity mandou outra carta, sabia? Disse que guardou a minha resposta. E que eu tinha razão sobre o Joey."
- *Fez, mas manda notícias de verdade também.* (neutra (+5))
  - **Tristan** (neutral): Boa. Vou contar do torneio, das ruas, de tudo. Assim ela se sente aqui com a gente.
- *Prometer vitória é arriscado, Tristan.* (destoa (−10))
  - **Tristan** (sad): Eu sei... Mas às vezes uma promessa é o que segura a pessoa de pé.

### 6º evento: Na linha de frente (Tier 3) (título novo)

**Antes do duelo**

- **Tristan** (angry): A Batalha da Cidade tá cheia desses Caçadores Raros, {nome}. Eles roubam as cartas raras de quem perde.
- **Tristan** (neutral): E a Serenity chegou hoje pra ver o Joey nas finais. Eu vou buscar ela de moto no hospital e levar até o dirigível. ✱
- **Tristan** (happy): Só que antes quero ter certeza de que o meu deck aguenta, caso algum Caçador cruze o caminho. Um duelo pra valer? ✱
- **Jogador** (happy): Pra valer. Vem.

**Depois do duelo**

- **Tristan** (happy): Isso! Se aparecer um Caçador Raro na minha frente, ele vai ter uma surpresa.
- **Jogador** (happy): Você mudou muito desde aquela moto empurrada no meio da rua. ✱
- **Tristan** (neutral): Mudei. Antes eu só entrava na briga. Agora eu sei consertar as coisas. E sei por quem eu luto: pelos meus amigos. Por você também. ✱

**Resposta do jogador**

- *Então a gente segue junto até o fim do torneio.* (combina (+20))
  - **Tristan** (happy): Até o fim! E a garupa tá reservada pra você. ✱
  - Lembrança no epílogo: "E pensar que tudo começou com uma moto parada no meio da rua... Lado a lado até aqui." ✱
- *Cuidado nos becos, tá? Não quero te ver machucado.* (neutra (+5))
  - **Tristan** (neutral): Pode deixar. Eu volto inteiro. E com histórias pra contar.
- *Deixa os duelistas resolverem, Tristan.* (destoa (−10))
  - **Tristan** (sad): Eu não consigo, {nome}. Ficar parado vendo os amigos em perigo não é comigo.

### Saudações de laço

**De proximidade** (a partir de 2 corações)

- **Tristan** (happy): Aí está {o meu parceiro de treino|a minha parceira de treino|quem treina comigo}! O Joey já tá desconfiado, viu?
- **Tristan** (neutral): {nome}! Guardei um lugar pra você no banco do pátio. Senta aí.
- **Tristan** (happy): Chegou quem eu queria ver. Hoje o deck tá afiado, {nome}.

**De amigo** (depois do 3º evento)

- **Tristan** (happy): E aí, {nome}! Amizade pra valer não tira folga. Se alguém te incomodar, é só me chamar.
- **Tristan** (neutral): Contei pro Joey do nosso treino. Ele riu, mas depois pediu pra treinar junto.
- **Tristan** (happy): Ó o meu sócio de moto! Quando quiser uma carona, o tanque tá cheio. ✱

### Epílogo

- **Tristan** (happy): {nome}! Sobe na garupa, que a última volta do mês é nossa. ✱
- **Tristan** (happy): Ah, e adivinha? Duelei com o Joey hoje e deu empate! ✱
- **Jogador** (happy): Empate com o Joey? Isso é enorme!
- **Tristan** (neutral): Ele disse que nunca suou tanto num duelo. E eu sei quem me ensinou a jogar assim. E a consertar moto. ✱
- **Tristan** (happy): Valeu por esses trinta dias. Do lado de dentro da arena é bem melhor.

## Téa: o emprego que paga pouco e a viagem a Nova York

### 1º evento: O segredo do Burger World (título novo)

**Antes do duelo**

- **Téa** (surprised): {nome}?! Não acredito que você me viu de uniforme...
- **Téa** (sad): A escola não permite que os alunos tenham emprego fora das férias. Se descobrirem, eu tô encrencada.
- **Jogador** (neutral): Relaxa, eu não vou contar pra ninguém.
- **Téa** (happy): Então vamos selar a promessa com um duelo. Quem perder paga o milk-shake!

**Depois do duelo**

- **Téa** (happy): Promessa selada! E o milk-shake é por minha conta, que funcionária tem desconto.
- **Jogador** (happy): Seu segredo está seguro comigo.
- **Téa** (happy): Obrigada, {nome}. Fazia tempo que eu não dividia um segredo com alguém.

**Resposta do jogador**

- *Então agora são dois segredos: o seu emprego e que eu adoro milk-shake.* (combina (+20))
  - **Téa** (happy): Ha ha! Esse segundo eu já tinha percebido pelo canudinho.
- *Se precisar de ajuda pra disfarçar, é só chamar.* (neutra (+5))
  - **Téa** (neutral): Vou lembrar. Ter alguém do meu lado nessa já ajuda muito.
- *Mas por que esconder? Não é crime trabalhar.* (destoa (−10))
  - **Téa** (sad): Pra escola, quase é. Por favor, não faz pouco caso disso, {nome}.

### 2º evento: Passos depois do expediente (título novo)

**Antes do duelo**

- **Téa** (surprised): Ah! {nome}! Eu achei que o salão já estava vazio...
- **Téa** (happy): Eu tava ensaiando. Quando o Burger World fecha, o salão vira o meu palco.
- **Jogador** (happy): Dança mais um pouco? Depois a gente duela.
- **Téa** (happy): Só se você duelar no ritmo da música!

**Depois do duelo**

- **Téa** (neutral): Posso te contar uma coisa? Eu quero dançar em Nova York. Numa escola de dança de verdade.
- **Téa** (neutral): É por isso que eu trabalho aqui. Cada plantão é um pedacinho da passagem.
- **Téa** (sad): Só que o Burger World paga pouco. No ritmo de hoje, eu chego lá com trinta anos. ✱
- **Jogador** (happy): É um sonho lindo, Tea. E dá pra chegar antes. ✱
- **Téa** (happy): Você é a primeira pessoa que não riu quando eu contei.

**Resposta do jogador**

- *E eu vou ser a primeira pessoa a comprar ingresso pro seu show.* (combina (+20))
  - **Téa** (happy): Promessa anotada! Primeiro ingresso, primeira fila.
  - Lembrança no epílogo: "Lembra que você prometeu comprar o primeiro ingresso do meu show? Eu não esqueci, viu?"
- *Por que alguém riria? É um sonho de verdade.* (neutra (+5))
  - **Téa** (neutral): Porque sonho grande assusta. Mas com você parece menos assustador.
- *Nova York é longe, hein... Já pensou em algo mais perto?* (destoa (−10))
  - **Téa** (sad): Já. Todo mundo me pergunta isso. Achei que você ia ser diferente.

### 3º evento: O pote da passagem (título novo)

**Antes do duelo**

- **Téa** (sad): Olha quanto eu já juntei de gorjeta neste pote, {nome}. Seis meses aqui, e ainda falta tanto...
- **Téa** (sad): Às vezes eu penso que é bobagem. Que Nova York é longe demais pra mim.
- **Jogador** (neutral): Duela comigo. Depois a gente conversa sobre isso.

**Depois do duelo**

- **Téa** (surprised): Você não desistiu nem quando eu tava ganhando. Como você faz isso?
- **Jogador** (happy): Do mesmo jeito que você vai chegar em Nova York: um passo de cada vez.
- **Jogador** (neutral): E o primeiro passo é um emprego que pague melhor. Deixa comigo, eu vou perguntar por aí. ✱
- **Téa** (surprised): Você faria isso por mim? ✱

**Resposta do jogador**

- *Já tô fazendo. Amanhã começo pelo vovô do Yugi, ele conhece a cidade inteira.* ✱ (combina (+20))
  - **Téa** (happy): O vovô Solomon! Ele conhece mesmo todo mundo. Ai, {nome}, nem acredito. ✱
  - Lembrança no epílogo: "Foi você que bateu na porta do vovô Solomon por mim. Eu nunca ia ter coragem sozinha." ✱
- *Posso tentar. Não prometo nada.* ✱ (neutra (+5))
  - **Téa** (neutral): Tentar já é mais do que todo mundo fez. Obrigada. ✱
- *Mas aí você teria que largar o Burger World...* ✱ (destoa (−10))
  - **Téa** (sad): E daí? Eu gosto do milk-shake, não do salário, {nome}. ✱

### 4º evento: A indicação (título novo)

**Antes do duelo**

- **Téa** (surprised): {nome}! O vovô do Yugi falou com a dona da escola de dança da estação. Ela precisa de monitora pras turmas das crianças! ✱
- **Téa** (happy): Paga o dobro do Burger World. E eu ainda danço o dia inteiro! ✱
- **Téa** (sad): A entrevista é hoje e eu tô tremendo inteira. Um duelo antes, pra acalmar? ✱
- **Jogador** (happy): Um duelo e depois a entrevista. Combinado. ✱

**Depois do duelo**

- **Téa** (happy): Consegui! Começo segunda! E ela disse que eu posso usar a sala pra gravar a fita da audição! ✱
- **Téa** (neutral): Toma a minha Amizade Brilhante. É a minha carta favorita, porque ela fala da gente.
- **Jogador** (surprised): Tem certeza, Tea?
- **Téa** (happy): Absoluta. Você abriu essa porta pra mim. Onde eu estiver, quero que você lembre que a nossa amizade brilha. ✱

**Resposta do jogador**

- *Vou guardar ela no meu deck, bem na frente.* (combina (+20))
  - **Téa** (happy): Assim ela vai ser a primeira coisa que você vê quando abrir o deck. Gostei!
- *{Obrigado|Obrigada|Valeu}, Tea. Prometo usar bem.* (neutra (+5))
  - **Téa** (happy): Eu sei que vai. Você sempre usa tudo bem.
- *Carta de amizade não combina muito comigo.* (destoa (−10))
  - **Téa** (sad): Ah... Bom, combina comigo. E eu queria que ela ficasse com você.

### 5º evento: O símbolo da amizade (Tier 2) (título novo)

**Antes do duelo**

- **Téa** (neutral): {nome}, o Yugi foi pro Reino dos Duelistas pra salvar o avô. O Joey e o Tristan foram atrás.
- **Téa** (sad): Eu fiquei. Não dava pra faltar logo na primeira semana do emprego novo... mas eu me sinto deixada pra trás. ✱
- **Téa** (neutral): Eles mandam notícias pelo telefone. Disseram que o Yugi já venceu três duelistas.
- **Jogador** (happy): E você aqui, torcendo por todos eles.
- **Téa** (happy): Torcer cansa! Duela comigo, que eu preciso gastar essa energia.

**Depois do duelo**

- **Téa** (happy): Ah, agora sim. Parece que eu tô duelando junto com eles.
- **Téa** (neutral): Sabe o que eu fiz? Desenhei um símbolo de amizade na mão de cada um antes de irem. Pra lembrarem que não estão sozinhos.

**Resposta do jogador**

- *Desenha um na minha mão também?* (combina (+20))
  - **Téa** (happy): Claro! Aqui, ó. Agora você faz parte do grupo oficialmente.
  - Lembrança no epílogo: "Ainda dá pra ver o símbolo que eu desenhei na sua mão? Eu desenharia de novo, todo dia."
- *Eles vão lembrar, Tea. Com certeza.* (neutra (+5))
  - **Téa** (neutral): Espero que sim. Às vezes um desenho de caneta segura mais que muita coisa.
- *Sério? Caneta na mão sai no primeiro banho.* (destoa (−10))
  - **Téa** (angry): {nome}! Não é a tinta que importa, é o que ela significa!

### 6º evento: A audição ao vivo (Tier 3) (título novo)

**Antes do duelo**

- **Téa** (happy): {nome}! A escola de dança respondeu a minha fita: eles querem me ver dançar ao vivo!
- **Téa** (sad): Só que a audição é no mesmo dia da final da Batalha da Cidade. Eu não quero deixar o Yugi sem torcida.
- **Jogador** (neutral): Duela comigo. Às vezes a resposta aparece no meio do duelo.

**Depois do duelo**

- **Téa** (neutral): Decidi. Vou na final do Yugi de manhã e pego o trem pra audição de tarde. Vai ser corrido, mas dá.
- **Téa** (happy): E a passagem do trem saiu do salário novo. Ninguém fica pra trás: nem os meus amigos, nem o meu sonho. ✱

**Resposta do jogador**

- *Eu vou estar lá, torcendo pelos dois sonhos.* (combina (+20))
  - **Téa** (happy): Com você na torcida, eu danço até de olhos fechados.
  - Lembrança no epílogo: "Naquele dia corrido, entre a final e a audição, você esteve comigo o tempo todo. Eu nunca vou esquecer."
- *Vai dar tudo certo, Tea. Você ensaiou muito.* (neutra (+5))
  - **Téa** (neutral): Ensaiei. Agora é confiar nos passos.
- *Talvez fosse melhor esperar a próxima audição.* (destoa (−10))
  - **Téa** (sad): Esperar de novo? Eu já esperei demais, {nome}.

### Saudações de laço

**De proximidade** (a partir de 2 corações)

- **Téa** (happy): {nome}! Guardei a mesa perto da janela pra você.
- **Téa** (happy): Ainda bem que você veio. O turno tava um tédio sem ninguém pra conversar. ✱
- **Téa** (happy): Quer provar o milk-shake novo? É segredo da casa, igual a mim.

**De amigo** (depois do 3º evento)

- **Téa** (happy): Oi, {nome}! Ensaiei uma coreografia nova. Depois você vê e me diz a verdade, tá?
- **Téa** (neutral): O pote da passagem tá mais cheio. E foi você que me lembrou de não desistir.

### Epílogo

- **Téa** (neutral): A escola de dança já fechou. Último dia da sua maratona de duelos, né? ✱
- **Téa** (happy): O pote da passagem encheu, sabia? Com o salário novo, ainda sobrou pra um milk-shake. ✱
- **Téa** (happy): Ainda não sei a resposta da audição, mas sabe de uma coisa? Eu vou continuar tentando. ✱
- **Jogador** (happy): E eu vou continuar torcendo.
- **Téa** (happy): Eu sei. É por isso que eu não tenho mais medo, {nome}.

## Joey: a situação em casa, com o pai

### 1º evento: O recorde da máquina (título novo)

**Antes do duelo**

- **Joey** (happy): {nome}! Aposto que você não bate o meu recorde nessa máquina.
- **Jogador** (happy): Aposto que bato.
- **Joey** (surprised): ...Empatou?! Isso não pode ficar assim. Desempate no duelo, agora!

**Depois do duelo**

- **Joey** (sad): Perdi o recorde E o duelo. Hoje não é o meu dia.
- **Jogador** (happy): Foi por pouco nos dois. Mas já tá tarde, você não vai pra casa? ✱
- **Joey** (neutral): Casa? Daqui a pouco. Lá não tem nada pra fazer mesmo. ✱
- **Joey** (happy): Sabe de uma coisa? Gostei de você. Amanhã tem revanche! ✱

**Resposta do jogador**

- *Revanche aceita. Mas o recorde da máquina é meu.* (combina (+20))
  - **Joey** (happy): Ah, é? Então amanhã é revanche dupla! Prepara as fichas!
- *Pode ser. Se eu tiver tempo.* (neutra (+5))
  - **Joey** (neutral): Tempo a gente arruma. Eu fico aqui esperando, sem pressa... tá, com um pouco de pressa.
- *Revanche? Você perdeu nos dois, Joey.* (destoa (−10))
  - **Joey** (angry): Ei! Pisar em quem tá caído não vale, hein!

### 2º evento: O torneio do fliperama (título novo)

**Antes do duelo**

- **Joey** (happy): Olha esse cartaz! O fliperama vai ter um torneio de Duel Monsters no fim do mês!
- **Joey** (neutral): Eu me inscrevi. Mas preciso treinar com alguém forte de verdade. Topa?
- **Jogador** (happy): Topo. Mostra o que você tem.

**Depois do duelo**

- **Joey** (surprised): Caramba, {nome}, você viu aquela jogada que eu quase fiz?
- **Jogador** (neutral): Vi. Se você esperar mais um turno, ela funciona.
- **Joey** (neutral): Vou treinar isso hoje à noite no sofá do Tristan. Ando dormindo lá de vez em quando. ✱
- **Joey** (happy): Esperar um turno... Paciência nunca foi o meu forte, mas eu vou tentar!

**Resposta do jogador**

- *Vou te cobrar esse turno a mais em todo treino.* (combina (+20))
  - **Joey** (happy): Fechado! A partir de hoje, você é quem me treina oficialmente.
  - Lembrança no epílogo: "Lembra quando você me cobrava esperar um turno a mais em todo treino? Eu fazia careta, mas valeu cada um."
- *Paciência se treina, igual o deck.* (neutra (+5))
  - **Joey** (neutral): Então vou treinar as duas coisas. Uma de cada vez, com paciência... viu? Já tô aprendendo.
- *Ou você só joga no ataque mesmo. Também funciona.* (destoa (−10))
  - **Joey** (surprised): Funciona até não funcionar, né? Achei que você ia me ensinar alguma coisa, {nome}.

### 3º evento: Depois da final (título novo)

**Antes do duelo**

- **Joey** (sad): Oi, {nome}. Senta aqui na escada comigo.
- **Joey** (sad): Cheguei na final do torneio. E perdi feio, na frente de todo mundo.
- **Jogador** (neutral): Então duela comigo agora. Sem plateia, só por diversão.

**Depois do duelo**

- **Joey** (neutral): Sabe que funcionou? Pela primeira vez hoje, eu me diverti de novo.
- **Joey** (sad): Não foi só o torneio, sabe. Em casa tá difícil. O meu pai bebe, e quando bebe esquece de tudo. Conta de luz, mercado... de mim. ✱
- **Joey** (sad): Cortaram a luz semana passada. Mas eu tô me virando, não precisa se preocupar. ✱
- **Jogador** (neutral): Joey, você não precisa dar conta disso sozinho. Dá pra pedir ajuda. ✱

**Resposta do jogador**

- *A orientadora da escola ajuda nessas coisas. Eu vou junto, se você quiser.* ✱ (combina (+20))
  - **Joey** (surprised): Junto? Você iria comigo? ✱
  - **Joey** (neutral): Deixa eu pensar um pouco. Mas... valeu por não fazer cara de pena. ✱
  - Lembrança no epílogo: "Sabe aquela escada do fliperama? Foi ali que você disse que eu não precisava dar conta de tudo sozinho. Eu ainda penso nisso." ✱
- *Enquanto isso, pode jantar lá em casa quando quiser.* ✱ (neutra (+5))
  - **Joey** (happy): Jantar de graça? Isso eu aceito sem pensar duas vezes! ✱
  - **Joey** (neutral): Valeu, {nome}. Sério. ✱
- *Isso é problema da sua família, Joey. Não é da minha conta.* ✱ (destoa (−10))
  - **Joey** (sad): É... Tem razão. Esquece que eu falei. ✱

### 4º evento: A conversa na escola (título novo)

**Antes do duelo**

- **Joey** (neutral): {nome}... Pensei no que você disse. Marquei uma conversa com a orientadora, depois da aula. ✱
- **Joey** (sad): Ela disse que vai chamar uma assistente social. Pra ajudar a minha família, não pra brigar com ninguém. ✱
- **Joey** (neutral): Você vai comigo, né? Mas antes um duelo. Eu tô tremendo mais do que na final. ✱
- **Jogador** (happy): Vou com você. Um duelo e depois a conversa. ✱

**Depois do duelo**

- **Joey** (happy): Pronto, falei tudo. E ninguém me olhou torto. ✱
- **Joey** (neutral): A assistente social vai visitar a gente semana que vem. Vão ajudar com as contas, e ela vai conversar com o meu pai sobre a bebida. ✱
- **Joey** (neutral): Ele não prometeu nada. Mas aceitou a visita, e isso já é muito. ✱
- **Joey** (neutral): Toma, é o meu Espadachim das Chamas. O meu parceiro de batalha desde o começo.
- **Jogador** (surprised): Joey, ele é o seu favorito!
- **Joey** (happy): Por isso mesmo. Parceiro de batalha a gente divide com quem luta do nosso lado. E hoje você lutou do meu. ✱

**Resposta do jogador**

- *Ele vai lutar do meu lado como lutou do seu.* (combina (+20))
  - **Joey** (happy): É assim que se fala! Um espadachim, dois parceiros.
- *Valeu, Joey. Vou cuidar bem dele.* (neutra (+5))
  - **Joey** (happy): Eu sei que vai. Senão ele me conta, hein!
- *Ele não vai fazer falta no seu deck? Fica com ele.* (destoa (−10))
  - **Joey** (sad): Ah... Eu queria que ele ficasse com você. Mas tudo bem, se você não quer.

### 5º evento: A promessa da Serenity (Tier 2) (título novo)

**Antes do duelo**

- **Joey** (angry): {nome}, eu vou pro Reino dos Duelistas. Não tem discussão.
- **Joey** (sad): A minha irmã, a Serenity, tá perdendo a visão. O prêmio do torneio paga a cirurgia dela.
- **Joey** (neutral): Em casa tá mais tranquilo, com a assistente social acompanhando. Então eu posso ir sem medo. ✱
- **Joey** (neutral): Antes de embarcar, quero um último duelo. Contra a pessoa mais forte que eu conheço.
- **Jogador** (happy): Então vem com tudo.

**Depois do duelo**

- **Joey** (happy): Esse deck tá afiado! O Pegasus que se prepare.
- **Joey** (neutral): Liguei pra Serenity ontem. Prometi que ela vai me ver duelar numa final. Com os próprios olhos.

**Resposta do jogador**

- *Ela vai ver. E eu vou estar torcendo junto dela.* (combina (+20))
  - **Joey** (happy): Sério? Isso vale mais que o prêmio inteiro, {nome}.
  - Lembrança no epílogo: "A Serenity me contou que você ligou pra ela durante o torneio. Ela disse que nunca se sentiu tão perto de mim."
- *Você vai conseguir. Você é teimoso demais pra perder.* (neutra (+5))
  - **Joey** (happy): Teimoso é o meu nome do meio! Valeu!
- *E se você não ganhar? Já pensou num plano B?* (destoa (−10))
  - **Joey** (angry): Não existe plano B! Existe a Serenity enxergando, e ponto.

### 6º evento: Antes do Marik (Tier 3) (título novo)

**Antes do duelo**

- **Joey** (happy): {nome}! Cheguei nas finais da Batalha da Cidade! E a Serenity veio assistir, enxergando tudo!
- **Joey** (neutral): E o meu pai ligou pra desejar boa sorte. Ele tá indo nas conversas, tá tentando. Faz tempo que eu não ouvia ele assim. ✱
- **Joey** (neutral): O próximo é o Marik. Dizem que ele controla as pessoas com aquele Bastão do Milênio. Eu tô com medo, e não tenho vergonha de dizer.
- **Joey** (happy): Por isso eu preciso de um duelo com você. Pra lembrar quem eu sou.

**Depois do duelo**

- **Joey** (happy): É isso! Eu sou o Joey Wheeler, e eu não desisto nunca!
- **Joey** (neutral): Lá do fliperama até as finais... Você esteve em cada passo. Isso eu não esqueço nunca.

**Resposta do jogador**

- *Você vai vencer porque nunca desiste, Joey.* (combina (+20))
  - **Joey** (happy): Nunca! E com você na torcida, menos ainda.
  - Lembrança no epílogo: "E na final da Batalha da Cidade, quando apertou, eu lembrei do que você disse: eu nunca desisto."
- *Cuidado com o Marik. Joga com a cabeça fria.* (neutra (+5))
  - **Joey** (neutral): Cabeça fria, coração quente. Pode deixar.
- *Talvez seja melhor desistir dessa final...* (destoa (−10))
  - **Joey** (angry): Desistir? Eu? Nunca, {nome}! Achei que você me conhecia.

### Saudações de laço

**De proximidade** (a partir de 2 corações)

- **Joey** (happy): {nome}! Chegou bem na hora, tô quase batendo o recorde. Dessa vez é sério!
- **Joey** (neutral): Guardei uma ficha pra você. Só uma, que o dinheiro tá curto.
- **Joey** (happy): Ei, {nome}! Já pensou numa jogada nova pra me ensinar hoje?

**De amigo** (depois do 3º evento)

- **Joey** (happy): Aí está {o meu melhor amigo|a minha melhor amiga|a minha melhor amizade} de duelo! Bora jogar?
- **Joey** (neutral): Tô treinando a paciência. Hoje eu já esperei um turno inteiro. Um recorde!

### Epílogo

- **Joey** (neutral): O fliperama tá fechando. Último dia da sua maratona, né?
- **Joey** (happy): Ganhei a revanche, {nome}! E na final eu esperei um turno, igual você falou.
- **Jogador** (happy): Eu sabia que você ia conseguir.
- **Joey** (neutral): E sabe o melhor? Hoje eu tô com vontade de ir pra casa. Faz tempo que isso não acontecia. ✱
- **Joey** (happy): Toca aqui! Melhores amigos de duelo, hoje e sempre!

## Bakura: o RPG que ele inventou

### 1º evento: Miniaturas no banco do parque (título novo)

**Antes do duelo**

- **Bakura** (surprised): Ah! Você me pegou pintando... São miniaturas para um jogo de RPG.
- **Jogador** (happy): São lindas! Foi você que fez?
- **Bakura** (blushing): Fui. Ninguém nunca tinha elogiado. Você... gostaria de duelar comigo?

**Depois do duelo**

- **Bakura** (happy): Foi divertido. Há muito tempo eu não me divertia assim.
- **Jogador** (happy): Então vamos repetir.
- **Bakura** (happy): Eu gostaria muito, {nome}.

**Resposta do jogador**

- *E da próxima vez você me ensina a pintar uma miniatura.* (combina (+20))
  - **Bakura** (happy): Ensino, sim! Vou separar um pincel só para você.
- *Combinado. Aqui no parque, então.* (neutra (+5))
  - **Bakura** (neutral): No mesmo banco. Vai ser o nosso ponto de encontro. ✱
- *Só se for rapidinho, tá? Eu tenho mais o que fazer.* (destoa (−10))
  - **Bakura** (sad): Ah... Claro. Desculpe por tomar o seu tempo.

### 2º evento: Uma partida de RPG (título novo)

**Antes do duelo**

- **Bakura** (happy): {nome}, eu inventei um jogo de RPG. Você aceitaria {ser o primeiro aventureiro|ser a primeira aventureira|jogar a primeira aventura}?
- **Jogador** (happy): Claro! Mas como a gente começa?
- **Bakura** (neutral): Com um duelo, para decidir quem começa. É a regra da casa.

**Depois do duelo**

- **Bakura** (happy): Você venceu, então é você quem começa a aventura. O dragão está esperando.
- **Jogador** (happy): Pode mandar o dragão.
- **Bakura** (happy): Ha ha! Fazia tempo que eu não ria assim, {nome}.
- **Bakura** (neutral): Só tem um problema: depois do dragão, eu não sei o que vem. Tenho as regras e as miniaturas, mas a história nunca sai do papel. ✱

**Resposta do jogador**

- *O meu aventureiro enfrenta o dragão de frente!* (combina (+20))
  - **Bakura** (happy): Que coragem! O dragão vai tremer nas escamas.
  - Lembrança no epílogo: "O seu aventureiro ainda é o herói mais corajoso da nossa mesa. Enfrentou o dragão de frente, lembra?"
- *Vou tentar negociar com o dragão.* (neutra (+5))
  - **Bakura** (neutral): Negociar? Interessante... Ninguém nunca tentou isso. Vou ter que inventar as regras.
- *RPG é meio infantil, não acha?* (destoa (−10))
  - **Bakura** (sad): Infantil? Eu... achei que você estava gostando.

### 3º evento: Os amigos que se afastaram (título novo)

**Antes do duelo**

- **Bakura** (sad): Posso te contar uma coisa? Nas outras escolas, os meus amigos... se afastaram.
- **Bakura** (sad): Coisas estranhas acontecem perto de mim. E eu tenho medo de que aconteça de novo.
- **Jogador** (neutral): Eu não vou a lugar nenhum. Duela comigo e esquece isso um pouco.

**Depois do duelo**

- **Bakura** (neutral): Você não foi embora. Mesmo depois do que eu contei.
- **Jogador** (happy): E não vou. Que tal a gente escrever a história do seu RPG juntos? Aí a gente chama a turma toda pra jogar. ✱
- **Bakura** (surprised): Juntos? Uma aventura de verdade, com todo mundo na mesa? ✱

**Resposta do jogador**

- *Com todo mundo. E o Joey vai querer ser o rei, pode apostar.* ✱ (combina (+20))
  - **Bakura** (happy): Ha ha! Então ele vai ter que conquistar o trono. Vou começar o mapa hoje à noite. ✱
  - Lembrança no epílogo: "Foi você que disse que a gente devia escrever a aventura juntos. Eu nunca tinha tido uma mesa cheia antes." ✱
- *Começa pequeno: só nós dois. Depois a gente chama os outros.* ✱ (neutra (+5))
  - **Bakura** (neutral): Só nós dois primeiro... É menos assustador assim. Combinado. ✱
- *Escrever dá trabalho. Melhor jogar um pronto.* ✱ (destoa (−10))
  - **Bakura** (sad): Um pronto... Mas os prontos não têm as minhas miniaturas. ✱

### 4º evento: A aventura no gramado (título novo)

**Antes do duelo**

- **Bakura** (happy): {nome}! A aventura está pronta: três capítulos, um mapa e um dragão no final. Escrevemos tudo! ✱
- **Bakura** (neutral): Chamei todo mundo para jogar aqui no gramado. O Joey já quer ser o rei, como você disse. ✱
- **Bakura** (neutral): Mas antes, um duelo entre nós dois. Pela tradição.
- **Jogador** (happy): Pela tradição!

**Depois do duelo**

- **Bakura** (happy): Olha só a mesa cheia... Eu nunca tive isso antes.
- **Bakura** (neutral): Fique com o meu Dian Keto, Mestre da Cura. Para cuidar de você quando eu não puder.
- **Jogador** (surprised): {Obrigado|Obrigada|Valeu}, Bakura. De verdade.
- **Bakura** (happy): Eu é que agradeço. Agora vamos, que o dragão que a gente escreveu não vai se derrotar sozinho. ✱

**Resposta do jogador**

- *E eu cuido de você também, Bakura.* (combina (+20))
  - **Bakura** (happy): Ninguém nunca me disse isso. Obrigado, {nome}.
- *Vou deixar ele no meu deck.* (neutra (+5))
  - **Bakura** (happy): Que bom. Assim ele está sempre por perto.
- *Cura não é muito o meu estilo de jogo...* (destoa (−10))
  - **Bakura** (sad): Entendo. Mesmo assim, fique com ele. Por mim.

### 5º evento: A voz do Anel (Tier 2) (título novo)

**Antes do duelo**

- **Bakura** (sad): {nome}... Eu tive aquele sonho de novo. Uma voz que não é minha, falando de um jogo das sombras.
- **Bakura** (neutral): Começou quando o meu pai me deu este Anel do Milênio. Às vezes eu acordo em lugares aonde não lembro de ter ido.
- **Jogador** (surprised): E por que você ainda usa ele?
- **Bakura** (sad): Porque eu tentei tirar, e ele sempre volta. Duela comigo? Quando eu duelo com você, a voz fica quieta.

**Depois do duelo**

- **Bakura** (neutral): Ficou tudo em silêncio. Só a sua voz e as cartas.
- **Bakura** (sad): Se um dia eu agir de um jeito estranho... promete que não vai desistir de mim?

**Resposta do jogador**

- *Prometo. E vou escrever no livro de regras da nossa mesa: ninguém joga sozinho.* ✱ (combina (+20))
  - **Bakura** (happy): Regra número um. Essa promessa vale mais que qualquer item do milênio. ✱
  - Lembrança no epílogo: "Teve dias em que a voz do Anel falou mais alto. Mas você sempre me chamou de volta, como prometeu."
- *A gente conta pro Yugi. Ele entende dessas coisas.* (neutra (+5))
  - **Bakura** (neutral): O Yugi... É, talvez ele saiba o que fazer. Vou pensar nisso.
- *Talvez seja só cansaço, Bakura.* (destoa (−10))
  - **Bakura** (sad): Eu queria que fosse. Mas eu sei que não é.

### 6º evento: O outro Bakura (Tier 3) (título novo)

**Antes do duelo**

- **Bakura** (neutral): Na Batalha da Cidade, o outro eu apareceu. Ele quase machucou os nossos amigos, {nome}.
- **Bakura** (sad): O Yugi conseguiu me trazer de volta. Mas eu fiquei com medo de mim mesmo.
- **Bakura** (happy): Só que hoje eu acordei e pensei: o meu jogo ainda é meu. Duela comigo, do jeito de sempre?

**Depois do duelo**

- **Bakura** (happy): Fui eu que joguei. Cada carta. Eu senti.
- **Bakura** (neutral): Enquanto eu tiver amigos assim, a escuridão do Anel não me leva. Obrigado por ficar, {nome}.

**Resposta do jogador**

- *Você é mais forte que o Anel, Bakura.* (combina (+20))
  - **Bakura** (happy): Com você por perto, eu começo a acreditar nisso.
- *Se ele voltar, a gente enfrenta junto.* (neutra (+5))
  - **Bakura** (neutral): Junto. Igual na nossa mesa. Ninguém joga sozinho. ✱
- *Talvez fosse melhor jogar esse Anel no rio.* (destoa (−10))
  - **Bakura** (sad): Eu já tentei, {nome}. Ele sempre volta.

### Saudações de laço

**De proximidade** (a partir de 2 corações)

- **Bakura** (happy): {nome}! Eu guardei o banco da sombra para você.
- **Bakura** (neutral): Terminei mais uma miniatura. Queria mostrar para você primeiro.
- **Bakura** (happy): Que bom que você veio. O parque fica menos solitário assim.

**De amigo** (depois do 3º evento)

- **Bakura** (happy): Amizade de verdade fica, lembra? Por isso eu sabia que você ia aparecer.
- **Bakura** (neutral): O Joey quer jogar RPG de novo. Você vem também, não vem, {nome}?
- **Bakura** (happy): Escrevi mais duas páginas da aventura. Lê comigo? Preciso da sua opinião sobre o dragão. ✱

### Epílogo

- **Bakura** (neutral): O parque à noite é tão calmo... Eu queria te mostrar uma coisa.
- **Bakura** (happy): É uma miniatura sua. Pintei para a mesa do nosso RPG. ✱
- **Jogador** (surprised): Ficou incrível!
- **Bakura** (neutral): A turma já pediu um segundo capítulo. Você escreve comigo de novo? ✱
- **Bakura** (happy): Assim você nunca sai da aventura, {nome}. Nem quando o mês acabar.

## Yugi: a loja do vovô

### 1º evento: A vitrine da loja (título novo)

**Antes do duelo**

- **Yugi** (happy): {nome}, olha só a vitrine! O vovô deixou eu arrumar os jogos novos.
- **Yugi** (neutral): Cada caixa aqui tem uma história. Quer conhecer a minha favorita? Ela se joga com cartas.
- **Jogador** (happy): Duel Monsters, imagino.
- **Yugi** (happy): Acertou! Vamos jogar?

**Depois do duelo**

- **Yugi** (happy): Que duelo! O vovô até parou de varrer a loja pra assistir.
- **Jogador** (happy): A sua loja é incrível, Yugi.
- **Yugi** (happy): Volta sempre, tá? Eu gosto de mostrar os jogos pra quem entende.

**Resposta do jogador**

- *Volto amanhã. Quero conhecer todas as caixas da vitrine.* (combina (+20))
  - **Yugi** (happy): Todas?! Então vou separar uma por dia. O vovô vai adorar.
- *Volto, sim. Quando sair carta nova.* (neutra (+5))
  - **Yugi** (neutral): Combinado. Eu aviso você primeiro.
- *Ah, eu prefiro comprar pela internet.* (destoa (−10))
  - **Yugi** (sad): Ah... É que a loja do vovô é meio pequena mesmo.

### 2º evento: O quebra-cabeça de oito anos (título novo)

**Antes do duelo**

- **Yugi** (neutral): Sabe este pingente? É o Enigma do Milênio. Eu levei oito anos pra montar.
- **Jogador** (surprised): Oito anos?!
- **Yugi** (happy): Eu fiz um pedido enquanto montava. Duela comigo, que depois eu conto qual foi.

**Depois do duelo**

- **Yugi** (blushing): Prometi contar, né? Eu pedi amigos de verdade. Alguém com quem dividir as coisas.
- **Jogador** (happy): E o pedido se realizou?
- **Yugi** (happy): Acho que sim. O Joey, a Tea, o Tristan... e agora você, {nome}.

**Resposta do jogador**

- *Então o seu pedido também realizou o meu.* (combina (+20))
  - **Yugi** (happy): Assim eu fico sem palavras, {nome}.
  - Lembrança no epílogo: "Sabe o pedido do Enigma? Você disse que ele realizou o seu também. Eu penso nisso toda vez que olho pra ele."
- *Oito anos montando... você tem muita paciência.* (neutra (+5))
  - **Yugi** (happy): Paciência e um pouco de teimosia! Igual nos duelos.
- *Pedido em quebra-cabeça? Isso não existe, Yugi.* (destoa (−10))
  - **Yugi** (sad): Talvez não. Mas os meus amigos existem. Pra mim, basta.

### 3º evento: Depois de fechar a loja (título novo)

**Antes do duelo**

- **Yugi** (neutral): O vovô já foi dormir. A loja fica diferente com as luzes baixas, né?
- **Yugi** (sad): Ultimamente ela fica vazia o dia todo. Desde que abriram aquela loja enorme no centro, quase ninguém entra aqui. ✱
- **Yugi** (sad): O vovô diz que tá tudo bem, mas eu vi ele fazendo contas de madrugada. ✱
- **Jogador** (neutral): Duela comigo. Às vezes uma ideia aparece no meio do duelo. ✱

**Depois do duelo**

- **Yugi** (surprised): Espera... É isso! Duelo chama gente. E se a loja fizer um torneio? ✱
- **Jogador** (happy): Com inscrição barata, pacote de prêmio e a turma toda ajudando. ✱
- **Yugi** (happy): Você me ajuda a organizar? Cartaz, chaves, tudo? ✱

**Resposta do jogador**

- *Ajudo. Eu faço os cartazes e espalho pela escola inteira.* ✱ (combina (+20))
  - **Yugi** (happy): A escola inteira! O vovô vai ter que comprar cadeira nova. ✱
  - Lembrança no epílogo: "Ainda tem um cartaz do torneio colado na vitrine. O vovô não deixa ninguém tirar. Diz que foi você que fez." ✱
- *Ajudo no que der. Mas chama o Joey também.* ✱ (neutra (+5))
  - **Yugi** (neutral): O Joey vai querer jogar, não organizar. Mas tudo bem: quanto mais gente, melhor. ✱
- *Torneio dá trabalho demais pra uma loja pequena.* ✱ (destoa (−10))
  - **Yugi** (sad): Talvez... Mas eu não quero ficar parado vendo a loja do vovô esvaziar. ✱

### 4º evento: O torneio da loja (título novo)

**Antes do duelo**

- **Yugi** (happy): {nome}, olha essa fila! A loja nunca teve tanta gente. O torneio foi um sucesso! ✱
- **Yugi** (happy): E adivinha quem chegou na final? Nós dois! Vamos fazer dessa final o melhor duelo do mês. ✱
- **Jogador** (happy): O melhor do mês. Combinado.

**Depois do duelo**

- **Yugi** (happy): Foi o melhor duelo do mês, sem dúvida. O vovô vendeu tanto pacote que até chorou um pouquinho. ✱
- **Yugi** (neutral): Toma, é a minha Força do Espelho. Ela me protegeu em muitos duelos.
- **Jogador** (surprised): Yugi, essa carta é rara demais!
- **Yugi** (happy): Amizade de verdade é mais rara. Você ajudou a salvar a loja do vovô. Agora ela vai te proteger por mim. ✱

**Resposta do jogador**

- *E eu vou proteger você também, Yugi.* (combina (+20))
  - **Yugi** (happy): Então a gente se protege. Combinado de verdade.
- *Vou colocar ela no meu deck hoje mesmo.* (neutra (+5))
  - **Yugi** (happy): Que bom! Ela gosta de entrar em ação.
- *Carta rara assim? Vou guardar no fichário, longe dos duelos.* (destoa (−10))
  - **Yugi** (sad): Ah... Carta foi feita pra duelar, {nome}. Mas tudo bem.

### 5º evento: A outra voz do Enigma (Tier 2) (título novo)

**Antes do duelo**

- **Yugi** (neutral): {nome}, posso te contar uma coisa que eu nunca contei pra ninguém?
- **Yugi** (sad): Quando eu duelo sério, parece que outra pessoa duela comigo. Uma voz dentro do Enigma do Milênio.
- **Yugi** (neutral): O Pegasus prendeu a alma do vovô numa carta, e eu vou pro Reino dos Duelistas buscar ele. Essa voz vai comigo.
- **Jogador** (surprised): Outra pessoa... dentro do quebra-cabeça?
- **Yugi** (happy): Eu sei que parece loucura. Duela comigo, que talvez você sinta também.

**Depois do duelo**

- **Yugi** (surprised): No fim do duelo, você sentiu? A voz disse que você joga com o coração.
- **Yugi** (sad): Só que, sem o vovô e sem mim, a loja fica fechada. Logo agora que ela tinha voltado a encher. ✱
- **Jogador** (happy): Pode ir tranquilo. Eu cuido da loja até vocês voltarem. ✱
- **Yugi** (surprised): Você faria isso? ✱

**Resposta do jogador**

- *Faço. Abro de manhã, fecho de noite e guardo o caixa pro vovô.* ✱ (combina (+20))
  - **Yugi** (happy): Assim eu vou com o coração leve. Obrigado, {nome}. De nós dois. ✱
  - Lembrança no epílogo: "Enquanto eu estava no Reino dos Duelistas, você cuidou da loja do vovô. Ele conta essa história pra todo cliente que entra." ✱
- *Faço. Mas me ensina a usar a caixa registradora antes.* ✱ (neutra (+5))
  - **Yugi** (neutral): É fácil! Só não aperta o botão vermelho. Ninguém sabe o que ele faz. ✱
- *Hmm... Posso abrir só no fim de semana?* ✱ (destoa (−10))
  - **Yugi** (sad): Ah... Tudo bem. Já é alguma coisa. ✱

### 6º evento: O nome do Faraó (Tier 3) (título novo)

**Antes do duelo**

- **Yugi** (neutral): {nome}, o Marik tem as cartas dos deuses egípcios. Dizem que elas guardam as memórias do Faraó.
- **Yugi** (happy): Se eu vencer a Batalha da Cidade, ele pode lembrar quem é. Eu e ele vamos até o fim.
- **Yugi** (neutral): Mas antes, quero um duelo só nosso. Sem deuses, sem destino. Só cartas e amigos.

**Depois do duelo**

- **Yugi** (happy): É disso que eu precisava. Lembrar por que eu comecei a jogar.
- **Yugi** (neutral): Quando o Faraó lembrar o nome dele, eu quero que você esteja lá. Você faz parte dessa história.

**Resposta do jogador**

- *Eu vou estar do seu lado na final. Dos dois lados do Enigma.* (combina (+20))
  - **Yugi** (happy): Com você ali, nenhum deus egípcio me assusta.
  - Lembrança no epílogo: "Na final da Batalha da Cidade, eu olhei pra arquibancada e lá estava você. Do lado de nós dois." ✱
- *Vai dar tudo certo. Vocês dois são o melhor time.* (neutra (+5))
  - **Yugi** (neutral): O melhor time. E você é a nossa melhor carta.
- *E se o Faraó for embora? Não seria melhor ele não lembrar?* (destoa (−10))
  - **Yugi** (sad): Eu já pensei nisso. Mas ele merece saber quem é, {nome}.

### Saudações de laço

**De proximidade** (a partir de 2 corações)

- **Yugi** (happy): {nome}! O vovô perguntou de você hoje. Acho que ele gosta mais de você do que de mim.
- **Yugi** (neutral): Separei uns jogos novos pra te mostrar. Você é a primeira pessoa a ver.
- **Yugi** (happy): Que bom te ver! A loja fica mais animada quando você chega.

**De amigo** (depois do 3º evento)

- **Yugi** (happy): Oi, {nome}! Já arrumei a mesa do fundo. Hoje tem jogo novo!
- **Yugi** (neutral): O Joey disse que agora o nosso grupo tem cinco. Eu concordo com ele.

### Epílogo

- **Yugi** (happy): Último dia, {nome}! O vovô montou o tabuleiro pra gente jogar em três.
- **Yugi** (neutral): Ele disse que nunca viu a loja tão cheia de risada quanto neste mês. Nem tão cheia de cliente. ✱
- **Jogador** (happy): Foi um mês incrível.
- **Yugi** (happy): Sabe o que eu aprendi? A amizade é o melhor jogo que existe.
