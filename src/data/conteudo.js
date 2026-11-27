// Todo o texto do site. Nomes de personagens, lugares e feitiços são os da tradução brasileira.

export const SECOES = [
  ['harry', 'Harry'], ['beco', 'Beco Diagonal'], ['feiticos', 'Feitiços'], ['expresso', '9¾'],
  ['casas', 'Casas'], ['mapa', 'Mapa'], ['anos', '7 anos'], ['quadribol', 'Quadribol'],
];

export const HISTORIA = [
  { rot: '31 de julho de 1980', t: 'Nasce um Potter', d: 'Filho de Tiago e Lílian, dois bruxos que estavam do lado certo de uma guerra que quase ninguém fora do mundo bruxo percebeu.' },
  { rot: "Godric's Hollow", t: 'O feitiço que voltou', d: 'Lorde Voldemort tenta matar o bebê. A maldição bate e volta. Sobra uma cicatriz em forma de raio na testa e um apelido que o mundo bruxo inteiro conhece: o menino que sobreviveu.' },
  { rot: 'Rua dos Alfeneiros, nº 4', t: 'O armário sob a escada', d: 'Dez anos com os tios Válter e Petúnia Dursley e o primo Duda, numa casa onde a palavra magia é proibida. A cama dele fica no armário, junto com as aranhas.' },
  { rot: 'Tinta verde, lacre vermelho', t: 'As cartas', d: 'Chega uma carta endereçada ao armário. O tio queima. Chegam três, depois doze, depois dezenas pela lareira. O tio foge com a família para uma cabana no meio do mar.' },
  { rot: 'Meia-noite, 11 anos', t: 'Alguém derruba a porta', d: 'Um gigante de barba, com um bolo amassado no bolso do casaco, entra na cabana e fala a frase que muda tudo.' },
];

export const LOJAS = [
  { nome: 'Olivaras', ano: 'desde 382 a.C.', d: 'A varinha escolhe o bruxo. A do Harry: azevinho, pena de fênix, 28 centímetros. E a irmã dela tem dono conhecido.' },
  { nome: 'Gringotes', ano: 'banco dos bruxos', d: 'Administrado por duendes, com cofres a quilômetros debaixo da terra. Entrar é fácil. Roubar, dizem, é impossível.' },
  { nome: 'Floreios e Borrões', ano: 'livraria', d: 'Onde se compra a lista de material de cada ano. A do terceiro inclui um livro de monstros que morde.' },
  { nome: 'Empório de Corujas', ano: 'correio vivo', d: 'Foi aqui que Hagrid comprou Edwiges, a coruja branca, de presente de aniversário.' },
  { nome: 'Caldeirão Furado', ano: 'a porta de entrada', d: 'Um bar escuro em Londres que os trouxas nem enxergam. Os fundos dão para um muro de tijolos.' },
];

// gesto: o desenho que o visitante faz. "caminho" é o SVG do gesto no grimório (viewBox 0 0 100 100).
export const FEITICOS = [
  { id: 'lumos', nome: 'Lumos', efeito: 'Acende a ponta da varinha. Diga Nox para apagar.', gesto: 'Segure parado', caminho: '', quem: 'O primeiro feitiço que todo aluno tenta à noite.' },
  { id: 'leviosa', nome: 'Wingardium Leviosa', efeito: 'Faz flutuar o que estiver perto. É girar e sacudir.', gesto: 'Um V, ou um traço para cima', caminho: 'M18 30 L46 78 L84 14', quem: 'Hermione acerta na primeira aula. Rony, não.' },
  { id: 'expelliarmus', nome: 'Expelliarmus', efeito: 'Arranca a varinha da mão do adversário.', gesto: 'Zigue-zague', caminho: 'M16 22 L78 34 L22 60 L84 78', quem: 'O feitiço de assinatura do Harry.' },
  { id: 'patronum', nome: 'Expecto Patronum', efeito: 'Conjura um guardião de luz contra dementadores.', gesto: 'Um círculo', caminho: 'M50 14 C 80 14 88 44 86 54 C 82 80 60 88 48 86 C 24 84 12 64 14 48 C 16 28 32 16 50 14', quem: 'O do Harry é um cervo.' },
  { id: 'accio', nome: 'Accio', efeito: 'Traz um objeto até você.', gesto: 'Um traço para baixo, puxando', caminho: 'M50 12 L50 88', quem: 'Harry treinou uma noite inteira para chamar a vassoura.' },
];

// Cartões de Sapo de Chocolate que o Accio traz
export const FIGURINHAS = [
  { nome: 'Alvo Dumbledore', d: 'Famoso por derrotar o bruxo das trevas Grindelwald em 1945 e descobrir os doze usos do sangue de dragão.' },
  { nome: 'Merlin', d: 'O bruxo mais famoso de todos os tempos. Dá nome à Ordem de Merlin, a maior honraria bruxa.' },
  { nome: 'Nicolau Flamel', d: 'Alquimista, único fabricante conhecido da Pedra Filosofal. Passou dos seiscentos anos.' },
  { nome: 'Helga Hufflepuff', d: 'Fundadora de Hogwarts. Aceitava qualquer aluno que fosse leal e trabalhador.' },
  { nome: 'Morgana', d: 'Feiticeira lendária, rival de Merlin. A figurinha que Rony diz já ter seis.' },
  { nome: 'Rowena Ravenclaw', d: 'Fundadora de Hogwarts. Dizia que o espírito sem limites é o maior tesouro.' },
];

export const CABINES = [
  { t: '11 horas em ponto', d: 'O Expresso de Hogwarts sai de King\'s Cross, Londres, todo dia 1º de setembro. Não espera ninguém.' },
  { t: 'Entre a 9 e a 10', d: 'Para chegar à plataforma é preciso correr direto contra a barreira de tijolos. Com medo, de preferência.' },
  { t: 'O carrinho de doces', d: 'Feijõezinhos de Todos os Sabores, Sapos de Chocolate e uma Varinha de Alcaçuz. Harry compra um de cada.' },
  { t: 'A cabine do fundo', d: 'Um ruivo com terra no nariz pede para sentar. É ali que começa a amizade com Rony Weasley.' },
  { t: 'Alguém viu um sapo?', d: 'Uma menina de cabelo cheio aparece procurando o sapo do Neville. Ela já leu todos os livros da lista.' },
];

export const CASAS = [
  { id: 'grifinoria', nome: 'Grifinória', fundador: 'Godrico Gryffindor', valor: 'Coragem, ousadia e cavalheirismo', cores: 'Escarlate e dourado', animal: 'Leão', diretor: 'Minerva McGonagall', fantasma: 'Nick Quase Sem Cabeça', c1: '#b3262c', c2: '#e3b450' },
  { id: 'sonserina', nome: 'Sonserina', fundador: 'Salazar Slytherin', valor: 'Ambição, astúcia e determinação', cores: 'Verde e prata', animal: 'Serpente', diretor: 'Severo Snape', fantasma: 'Barão Sangrento', c1: '#1d5b43', c2: '#c3cbcf' },
  { id: 'corvinal', nome: 'Corvinal', fundador: 'Rowena Ravenclaw', valor: 'Inteligência, sabedoria e criatividade', cores: 'Azul e bronze', animal: 'Águia', diretor: 'Fílio Flitwick', fantasma: 'Dama Cinzenta', c1: '#1f3f7a', c2: '#c08a52' },
  { id: 'lufalufa', nome: 'Lufa-Lufa', fundador: 'Helga Hufflepuff', valor: 'Lealdade, paciência e trabalho duro', cores: 'Amarelo e preto', animal: 'Texugo', diretor: 'Pomona Sprout', fantasma: 'Frei Gorducho', c1: '#e7b53b', c2: '#1d1b17' },
];

// cada resposta soma ponto para uma casa: g, s, c, l
export const PERGUNTAS = [
  {
    p: 'No Expresso, sai fumaça da cabine ao lado. Você:',
    r: [['Entra primeiro, depois pensa', 'g'], ['Chama todo mundo e organiza a saída', 'l'], ['Quer saber de onde veio a fumaça', 'c'], ['Aproveita e fica com a melhor cabine', 's']],
  },
  {
    p: 'Meia-noite na biblioteca. Você está:',
    r: [['Estudando para a prova de amanhã', 'c'], ['Na Seção Restrita, porque alguém precisa', 'g'], ['Planejando como virar monitor', 's'], ['Ajudando um amigo com a lição', 'l']],
  },
  {
    p: 'Uma porta trancada no terceiro andar. Proibido entrar.',
    r: [['Só vou se meus amigos forem junto', 'l'], ['Quem souber o que tem ali manda no castelo', 's'], ['Alohomora, agora', 'g'], ['Primeiro descubro o que tem lá dentro', 'c']],
  },
];

export const FALAS_CHAPEU = {
  ocioso: 'Mil anos na cabeça de todo aluno de Hogwarts. Senta aí que eu vejo onde você fica.',
  pensando: ['Hum. Difícil. Muito difícil.', 'Tem coragem aqui, isso eu vejo.', 'E uma vontade de provar alguma coisa...'],
  final: 'O Chapéu leva em conta o que você escolhe. Pergunte ao Harry.',
};

// x, y no mapa (viewBox 0 0 1000 1000); "rota" é o caminho que as pegadas fazem
export const PERSONAGENS = [
  { id: 'harry', nome: 'Harry Potter', casa: 'Grifinória', onde: 'Torre da Grifinória', d: 'O menino que sobreviveu. Apanhador da Grifinória, dono da coruja Edwiges e péssimo em ficar quieto quando alguma coisa está errada.', frase: '', rota: 'M690 250 C 640 330 560 360 520 430 S 470 560 430 600' },
  { id: 'hermione', nome: 'Hermione Granger', casa: 'Grifinória', onde: 'Biblioteca', d: 'Filha de dentistas trouxas e a bruxa mais brilhante da turma. Resolve numa tarde o que muita gente leva o ano inteiro para entender.', frase: 'É Levi-ô-sa, não Levio-sá.', rota: 'M300 300 C 330 340 300 380 340 410 S 400 400 420 360' },
  { id: 'rony', nome: 'Rony Weasley', casa: 'Grifinória', onde: 'Salão Principal', d: 'Sexto de sete irmãos, dono do rato Perebas, imbatível no xadrez de bruxo. O primeiro amigo que o Harry fez.', frase: 'Sigam as aranhas? Por que não podiam ser borboletas?', rota: 'M470 470 C 520 500 560 470 600 500 S 640 560 590 600' },
  { id: 'dumbledore', nome: 'Alvo Dumbledore', casa: 'Grifinória', onde: 'Gabinete do diretor', d: 'Diretor de Hogwarts. Dizem que é o único bruxo que Voldemort sempre temeu. Gosta de meias de lã e de doce de limão.', frase: 'É preciso coragem para enfrentar os inimigos, e a mesma coragem para enfrentar os amigos.', rota: 'M520 200 C 540 240 500 270 520 300' },
  { id: 'hagrid', nome: 'Rúbeo Hagrid', casa: 'Grifinória', onde: 'Cabana, na orla da Floresta', d: 'Guarda-caça e guardião das chaves. Meio gigante, com um coração do mesmo tamanho e um fraco por criatura perigosa.', frase: 'Você é um bruxo, Harry.', rota: 'M140 760 C 190 720 230 760 270 720 S 320 660 360 690' },
  { id: 'snape', nome: 'Severo Snape', casa: 'Sonserina', onde: 'Masmorras', d: 'Mestre de Poções e diretor da Sonserina. Não esconde que não suporta o Harry. Talvez esconda outras coisas.', frase: 'Fama não é tudo.', rota: 'M760 640 C 720 680 760 720 720 760 S 640 780 620 740' },
  { id: 'mcgonagall', nome: 'Minerva McGonagall', casa: 'Grifinória', onde: 'Sala de Transfiguração', d: 'Vice-diretora, diretora da Grifinória e animaga: vira uma gata malhada. Rígida, justa e torcedora fanática de quadribol.', frase: '', rota: 'M820 420 C 780 450 800 500 760 520' },
  { id: 'neville', nome: 'Neville Longbottom', casa: 'Grifinória', onde: 'Estufas', d: 'Esquecido, gentil e um gênio em Herbologia. Quase todo mundo subestima o Neville. Quase todo mundo erra.', frase: 'Alguém viu o meu sapo?', rota: 'M180 470 C 220 500 210 540 250 560' },
  { id: 'draco', nome: 'Draco Malfoy', casa: 'Sonserina', onde: 'Sala comunal da Sonserina', d: 'Rival do Harry desde a primeira conversa, no Beco Diagonal. Filho de Lúcio Malfoy e muito orgulhoso disso.', frase: 'Meu pai vai saber disso.', rota: 'M840 760 C 800 720 840 690 800 650' },
  { id: 'sirius', nome: 'Sirius Black', casa: 'Grifinória', onde: 'Perto do Salgueiro Lutador', d: 'Fugiu de Azkaban, a prisão de onde ninguém foge. E, segundo os jornais, está atrás do Harry.', frase: '', rota: 'M90 300 C 120 340 90 380 130 410' },
  { id: 'voldemort', nome: 'Lorde Voldemort', casa: 'Sonserina', onde: 'Fora do mapa', d: 'Aquele-Que-Não-Deve-Ser-Nomeado. Nasceu Tom Servolo Riddle e estudou em Hogwarts. No mapa, as pegadas dele não aparecem.', frase: 'Não existe bem nem mal. Existe o poder.', rota: '' },
];

export const LUGARES_MAPA = [
  { t: 'Torre da Grifinória', x: 690, y: 215 }, { t: 'Biblioteca', x: 300, y: 270 },
  { t: 'Salão Principal', x: 520, y: 455 }, { t: 'Gabinete do diretor', x: 520, y: 175 },
  { t: 'Masmorras', x: 720, y: 800 }, { t: 'Estufas', x: 200, y: 445 },
  { t: 'Transfiguração', x: 835, y: 395 }, { t: 'Cabana do Hagrid', x: 150, y: 800 },
  { t: 'Salgueiro Lutador', x: 95, y: 270 }, { t: 'Floresta Proibida', x: 100, y: 930 },
  { t: 'Sala Precisa', x: 400, y: 640, oculto: true },
];

export const ANOS = [
  { n: 1, livro: 'A Pedra Filosofal', ceu: 'limpo', mom: 'Um trasgo no banheiro', d: 'Harry descobre o mundo bruxo, vira apanhador já no primeiro ano e ganha dois amigos de uma vez. O trasgo no banheiro resolve o que faltava entre Rony e Hermione.', det: 'O Espelho de Ojesed mostra o que você mais deseja.' },
  { n: 2, livro: 'A Câmara Secreta', ceu: 'tempestade', mom: 'Uma voz dentro das paredes', d: 'Só o Harry escuta. Alunos aparecem petrificados pelos corredores, e uma frase escrita na parede avisa que a Câmara foi aberta.', det: 'Dobby, o elfo doméstico, tenta salvar o Harry do jeito mais atrapalhado possível.' },
  { n: 3, livro: 'O Prisioneiro de Azkaban', ceu: 'nevoa', mom: 'Os dementadores chegam', d: 'Um prisioneiro fugiu de Azkaban e os guardas da prisão cercam o castelo. O Harry aprende um feitiço que nem bruxo adulto consegue.', det: 'Desenhe um círculo e lance Expecto Patronum para limpar a neblina.' },
  { n: 4, livro: 'O Cálice de Fogo', ceu: 'neve', mom: 'O Cálice escolhe um quarto nome', d: 'O Torneio Tribruxo deveria ter três campeões, um de cada escola. O Cálice de Fogo solta mais um papel. Nele está escrito Harry Potter.', det: 'Baile de Inverno no Salão Principal, com o teto nevando.' },
  { n: 5, livro: 'A Ordem da Fênix', ceu: 'chumbo', mom: 'Uma armada de alunos', d: 'O Ministério nega tudo e uma professora nova controla o castelo com decretos. O Harry passa a ensinar defesa escondido, na Sala Precisa.', det: 'Moedas falsas avisam a hora do próximo encontro.' },
  { n: 6, livro: 'O Enigma do Príncipe', ceu: 'crepusculo', mom: 'Um livro todo rabiscado', d: 'Um exemplar velho de Poções, cheio de anotações de um tal Príncipe Mestiço, vira o Harry no melhor aluno da sala. Dumbledore começa a mostrar o passado de Tom Riddle.', det: 'Felix Felicis, a sorte líquida, num frasco do tamanho de um dedo.' },
  { n: 7, livro: 'As Relíquias da Morte', ceu: 'escuro', mom: 'Desta vez, sem escola', d: 'Harry, Rony e Hermione partem sozinhos. O que acontece daqui para frente o livro conta muito melhor do que a gente.', det: 'Não vamos estragar. Vá ler.' },
];

export const QUADRIBOL = [
  ['3', 'Artilheiros', 'passam a goles e marcam 10 pontos por aro'],
  ['2', 'Batedores', 'rebatem os balaços para longe do time'],
  ['1', 'Goleiro', 'defende os três aros'],
  ['1', 'Apanhador', 'só tem um trabalho: pegar o Pomo de Ouro'],
];
