// Texto do site. Nomes de personagens, lugares e feitiços seguem a tradução brasileira.
// Cada capítulo ocupa um trecho da rolagem; cada "batida" entra e sai num intervalo do capítulo (0 a 1).

export const CAPITULOS = [
  {
    id: 'alfeneiros', nav: 'Alfeneiros', peso: 3.2,
    batidas: [
      { a: [-1, 0, 0.07, 0.11], olho: 'Capítulo I · Rua dos Alfeneiros, nº 4', h1: ['O menino', 'que sobreviveu'], p: 'Um site de fã sobre Harry Potter. Role a página para fazer a viagem até Hogwarts.' },
      { a: [0.14, 0.17, 0.3, 0.33], olho: '31 de julho de 1980', h: 'Uma cicatriz em forma de raio', p: 'Lorde Voldemort tentou matar o bebê Harry Potter. O feitiço voltou contra ele. Sobrou uma cicatriz na testa e um apelido que todo o mundo bruxo conhece.' },
      { a: [0.36, 0.39, 0.5, 0.53], olho: 'Dez anos depois', h: 'O armário sob a escada', p: 'Harry cresce com os tios Válter e Petúnia Dursley e o primo Duda, numa casa onde a palavra magia é proibida. Ninguém conta a ele quem ele é.' },
      { a: [0.56, 0.59, 0.74, 0.77], olho: 'Tinta verde, lacre vermelho', h: 'As cartas', p: 'Chega uma carta endereçada ao armário. O tio queima. Chegam três, depois doze, depois dezenas pela lareira. As corujas não desistem.' },
      { a: [0.81, 0.84, 0.94, 0.97], fala: 'Você é um bruxo, Harry.', cite: 'Rúbeo Hagrid, na noite do aniversário de 11 anos' },
    ],
  },
  {
    id: 'beco', nav: 'Beco Diagonal', peso: 3,
    batidas: [
      { a: [0.04, 0.07, 0.2, 0.24], olho: 'Capítulo II · Londres, nos fundos do Caldeirão Furado', h: 'Três para cima, dois para o lado', p: 'Hagrid bate a ponta do guarda-chuva num tijolo do muro. Os tijolos se mexem, encolhem e abrem um arco.' },
      { a: [0.42, 0.45, 0.56, 0.59], olho: 'Olivaras, desde 382 a.C.', h: 'A varinha escolhe o bruxo', p: 'A do Harry: azevinho, pena de fênix, 28 centímetros. A fênix deu mais uma pena, para uma única outra varinha. O dono dela é conhecido.' },
      { a: [0.62, 0.65, 0.76, 0.79], olho: 'Madame Malkin, Floreios e Borrões, Empório de Corujas', h: 'A lista do primeiro ano', p: 'Vestes pretas, um chapéu pontudo, um caldeirão de estanho, livros de feitiços. E uma coruja branca como neve, presente do Hagrid: Edwiges.' },
      { a: [0.82, 0.85, 0.94, 0.97], olho: 'No fim da rua', h: 'Gringotes', p: 'O banco dos bruxos, administrado por duendes, com cofres a quilômetros debaixo da terra. É lá que Harry descobre que os pais deixaram uma fortuna para ele.' },
    ],
  },
  {
    id: 'kingscross', nav: '9¾', peso: 2.6,
    batidas: [
      { a: [0.02, 0.05, 0.14, 0.17], olho: 'Capítulo III · King\'s Cross, 1º de setembro', h: 'Plataforma nove e três quartos', p: 'Entre a plataforma 9 e a 10 há uma barreira de tijolos. É só correr direto contra ela, de preferência sem medo.' },
      { a: [0.3, 0.34, 0.5, 0.53], olho: 'No carrinho do Harry', h: 'Um malão e uma coruja', p: 'Edwiges vai na gaiola, o malão vai em cima. Quem ensina o caminho é uma família de ruivos com pressa: os Weasley.' },
      { a: [0.58, 0.62, 0.8, 0.84], olho: '11 horas em ponto', h: 'O Expresso de Hogwarts', p: 'Escarlate, com fumaça e apito. Sai todo ano no dia 1º de setembro e não espera ninguém.' },
    ],
  },
  {
    id: 'viagem', nav: 'A viagem', peso: 2.6,
    batidas: [
      { a: [0.04, 0.08, 0.24, 0.28], olho: 'Capítulo IV · a viagem', h: 'O carrinho de doces', p: 'Feijõezinhos de Todos os Sabores, Sapos de Chocolate, Varinhas de Alcaçuz. Harry compra um pouco de tudo e divide com o Rony, o primeiro amigo que ele faz.' },
      { a: [0.32, 0.36, 0.52, 0.56], olho: 'Alguém viu um sapo?', h: 'Hermione Granger', p: 'Uma menina de cabelo cheio aparece na cabine procurando o sapo do Neville. Já decorou todos os livros da lista.' },
      { a: [0.62, 0.66, 0.86, 0.9], olho: 'Ao anoitecer', h: 'Vistam as vestes', p: 'As montanhas ficam roxas, o céu escurece e, lá longe, aparece um castelo com todas as janelas acesas.' },
    ],
  },
  {
    id: 'lago', nav: 'O lago', peso: 2.6,
    batidas: [
      { a: [0.04, 0.08, 0.26, 0.3], olho: 'Capítulo V · o lago', h: 'Primeiro ano? Pelo lago.', p: 'Os alunos novos atravessam o lago de barco, com lanterna. É assim que eles veem Hogwarts pela primeira vez.' },
      { a: [0.36, 0.4, 0.58, 0.62], olho: 'Escola de Magia e Bruxaria', h: 'Mil anos de pedra', p: 'Fundada por Godrico Gryffindor, Helga Hufflepuff, Rowena Ravenclaw e Salazar Slytherin. São 142 escadas, e algumas mudam de lugar quando querem.' },
      { a: [0.68, 0.72, 0.88, 0.92], olho: 'A porta de carvalho', h: 'Três batidas', p: 'Hagrid bate três vezes. A professora McGonagall abre a porta, e lá dentro o Salão Principal espera.' },
    ],
  },
  {
    id: 'salao', nav: 'O Salão', peso: 5,
    batidas: [
      { a: [0.02, 0.05, 0.16, 0.19], olho: 'Capítulo VI · o Salão Principal', h: 'Velas no ar, céu no teto', p: 'Centenas de velas flutuam sobre quatro mesas compridas. O teto é enfeitiçado para mostrar o céu lá fora.' },
      { a: [0.22, 0.25, 0.33, 0.36], olho: 'Grifinória, Lufa-Lufa, Corvinal e Sonserina', h: 'Quatro casas', p: 'Coragem, lealdade, inteligência e ambição. Tem um Pomo de Ouro voando por aqui: pegue e ganhe 150 pontos para a sua casa.' },
      { a: [0.38, 0.41, 0.55, 0.58], selecao: true },
      { a: [0.6, 0.62, 2, 3], anos: true },
    ],
  },
  {
    id: 'mapa', nav: 'O Mapa', peso: 2.8,
    batidas: [
      { a: [0.02, 0.05, 0.22, 0.26], olho: 'Capítulo VII · Aluado, Rabicho, Almofadinhas e Pontas apresentam', h: 'O Mapa do Maroto', p: 'Mostra cada pessoa dentro de Hogwarts e onde ela está agora. A tinta só aparece para quem diz a frase.', jurar: true },
      { a: [0.28, 0.32, 0.9, 0.93], mapa: true },
      { a: [0.93, 0.96, 2, 3], fala: 'Malfeito feito.', cite: 'E o pergaminho volta a ficar em branco' },
    ],
  },
];

export const FEITICOS = [
  { id: 'lumos', nome: 'Lumos', efeito: 'Acende a ponta da varinha. Segure de novo para Nox.', gesto: 'Segure parado', caminho: '' },
  { id: 'leviosa', nome: 'Wingardium Leviosa', efeito: 'Faz flutuar cartas, velas, barcos e até o Chapéu.', gesto: 'Um V ou um traço para cima', caminho: 'M18 30 L46 78 L84 14' },
  { id: 'expelliarmus', nome: 'Expelliarmus', efeito: 'O raio vermelho que desarma. O feitiço de assinatura do Harry.', gesto: 'Zigue-zague', caminho: 'M16 22 L78 34 L22 60 L84 78' },
  { id: 'patronum', nome: 'Expecto Patronum', efeito: 'Um cervo de luz contra os dementadores. O do Harry é um cervo.', gesto: 'Um círculo', caminho: 'M50 14 C 80 14 88 44 86 54 C 82 80 60 88 48 86 C 24 84 12 64 14 48 C 16 28 32 16 50 14' },
  { id: 'accio', nome: 'Accio', efeito: 'Traz um objeto até você. Aqui, uma figurinha de Sapo de Chocolate.', gesto: 'Um traço para baixo', caminho: 'M50 12 L50 88' },
];

export const FIGURINHAS = [
  { nome: 'Alvo Dumbledore', d: 'Famoso por derrotar o bruxo das trevas Grindelwald em 1945 e descobrir os doze usos do sangue de dragão.' },
  { nome: 'Merlin', d: 'O bruxo mais famoso de todos os tempos. Dá nome à Ordem de Merlin, a maior honraria bruxa.' },
  { nome: 'Nicolau Flamel', d: 'Alquimista, único fabricante conhecido da Pedra Filosofal. Passou dos seiscentos anos.' },
  { nome: 'Helga Hufflepuff', d: 'Fundadora de Hogwarts. Aceitava qualquer aluno que fosse leal e trabalhador.' },
  { nome: 'Morgana', d: 'Feiticeira lendária. A figurinha que Rony diz já ter umas seis.' },
  { nome: 'Rowena Ravenclaw', d: 'Fundadora de Hogwarts. Para ela, o espírito sem limites era o maior tesouro.' },
];

export const CASAS = [
  { id: 'grifinoria', nome: 'Grifinória', valor: 'Coragem e ousadia', c1: '#c8202c' },
  { id: 'sonserina', nome: 'Sonserina', valor: 'Ambição e astúcia', c1: '#1a8a5a' },
  { id: 'corvinal', nome: 'Corvinal', valor: 'Inteligência e criatividade', c1: '#2a5ad0' },
  { id: 'lufalufa', nome: 'Lufa-Lufa', valor: 'Lealdade e trabalho duro', c1: '#f0b42a' },
];

export const PERGUNTAS = [
  { p: 'No Expresso, sai fumaça da cabine ao lado. Você:', r: [['Entra primeiro, depois pensa', 'g'], ['Chama todo mundo e organiza a saída', 'l'], ['Quer saber de onde veio a fumaça', 'c'], ['Aproveita e fica com a melhor cabine', 's']] },
  { p: 'Meia-noite na biblioteca. Você está:', r: [['Estudando para a prova de amanhã', 'c'], ['Na Seção Restrita, porque alguém precisa', 'g'], ['Planejando como virar monitor', 's'], ['Ajudando um amigo com a lição', 'l']] },
  { p: 'Uma porta trancada no terceiro andar. Proibido entrar.', r: [['Só vou se meus amigos forem junto', 'l'], ['Quem souber o que tem ali manda no castelo', 's'], ['Alohomora, agora', 'g'], ['Primeiro descubro o que tem lá dentro', 'c']] },
];

export const ANOS = [
  { n: 1, livro: 'a Pedra Filosofal', mom: 'Um trasgo no banheiro', d: 'Harry vira apanhador já no primeiro ano e ganha dois amigos de uma vez. O trasgo resolve o que faltava entre Rony e Hermione.' },
  { n: 2, livro: 'a Câmara Secreta', mom: 'Uma voz dentro das paredes', d: 'Só o Harry escuta. Alunos aparecem petrificados, e uma frase escrita na parede avisa que a Câmara foi aberta.' },
  { n: 3, livro: 'o Prisioneiro de Azkaban', mom: 'Os dementadores chegam', d: 'A neblina toma o castelo. Desenhe um círculo para lançar Expecto Patronum e limpar o teto.' },
  { n: 4, livro: 'o Cálice de Fogo', mom: 'O Cálice escolhe um quarto nome', d: 'O Torneio Tribruxo deveria ter três campeões. O Cálice de Fogo solta mais um papel. Nele está escrito Harry Potter.' },
  { n: 5, livro: 'a Ordem da Fênix', mom: 'Uma armada de alunos', d: 'O Ministério nega tudo e uma professora nova controla o castelo com decretos. Harry ensina defesa escondido, na Sala Precisa.' },
  { n: 6, livro: 'o Enigma do Príncipe', mom: 'Um livro todo rabiscado', d: 'Um exemplar velho de Poções, cheio de anotações de um tal Príncipe Mestiço, vira o Harry no melhor aluno da sala.' },
  { n: 7, livro: 'as Relíquias da Morte', mom: 'Desta vez, sem escola', d: 'Harry, Rony e Hermione partem sozinhos. O que acontece daqui para frente, o livro conta muito melhor do que a gente.' },
];

export const PERSONAGENS = [
  { id: 'harry', nome: 'Harry Potter', casa: 'Grifinória', d: 'O menino que sobreviveu. Apanhador da Grifinória, dono da coruja Edwiges e péssimo em ficar quieto quando alguma coisa está errada.' },
  { id: 'hermione', nome: 'Hermione Granger', casa: 'Grifinória', d: 'Filha de dentistas trouxas e a bruxa mais brilhante da turma. Vive na biblioteca e quase sempre tem razão.' },
  { id: 'rony', nome: 'Rony Weasley', casa: 'Grifinória', d: 'Sexto de sete irmãos, dono do rato Perebas, imbatível no xadrez de bruxo. O primeiro amigo que o Harry fez.' },
  { id: 'dumbledore', nome: 'Alvo Dumbledore', casa: 'Grifinória', d: 'Diretor de Hogwarts. Dizem que é o único bruxo que Voldemort sempre temeu.' },
  { id: 'hagrid', nome: 'Rúbeo Hagrid', casa: 'Grifinória', d: 'Guarda-caça e guardião das chaves. Meio gigante, com um coração do mesmo tamanho e um fraco por criatura perigosa.' },
  { id: 'snape', nome: 'Severo Snape', casa: 'Sonserina', d: 'Mestre de Poções e diretor da Sonserina. Não esconde que não suporta o Harry. Talvez esconda outras coisas.' },
  { id: 'mcgonagall', nome: 'Minerva McGonagall', casa: 'Grifinória', d: 'Vice-diretora, diretora da Grifinória e animaga: vira uma gata malhada. Talvez você já tenha visto uma no muro da Rua dos Alfeneiros.' },
  { id: 'neville', nome: 'Neville Longbottom', casa: 'Grifinória', d: 'Esquecido, gentil e um gênio em Herbologia. Quase todo mundo subestima o Neville. Quase todo mundo erra.' },
  { id: 'draco', nome: 'Draco Malfoy', casa: 'Sonserina', d: 'Rival do Harry desde a primeira conversa. Filho de Lúcio Malfoy e muito orgulhoso disso.' },
  { id: 'sirius', nome: 'Sirius Black', casa: 'Grifinória', d: 'Fugiu de Azkaban, a prisão de onde ninguém foge. E, segundo os jornais, está atrás do Harry.' },
  { id: 'voldemort', nome: 'Lorde Voldemort', casa: 'Sonserina', d: 'Aquele-Que-Não-Deve-Ser-Nomeado. Nasceu Tom Servolo Riddle e estudou em Hogwarts. No mapa, as pegadas dele não aparecem.' },
];
