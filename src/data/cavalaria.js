// Fórmula do Ego — Suplemento: Cavalaria Inglesa (criado por kuromi_heart).
// Sistema de RPG de mesa não oficial de Blue Lock e sem fins lucrativos.
// Mesmo formato de armas-a.js. As armas daqui são juntadas em data/armas.js (campo `suplemento`
// marca de qual suplemento a arma vem). As habilidades modulares ficam em HABILIDADES_MODULARES_CAVALARIA,
// indexadas pelo id da arma que as recebe, e só valem com o suplemento ativado na ficha.

const PASSIVA_INERTE = 'Desbloqueia uma passiva própria dessa classe. Ela não precisa de ativação e funciona inertemente.';
const CAPACIDADE_TURNO_REACAO = 'Desbloqueia um capacidade ativável própria dessa classe. Ela pode ser usada apenas em seu turno ou em ações reativas.';

export const SUPLEMENTO_CAVALARIA = {
  id: 'cavalaria_inglesa',
  nome: 'Cavalaria Inglesa',
  autor: 'kuromi_heart',
  descricao: '3 armas novas, habilidades modulares para outras armas e a regra de Equilíbrio (desestabilizar).',
  // Foto de fundo do botão (opcional; sem o arquivo o botão fica liso). Veja public/assets/suplementos/LEIA-ME.txt.
  // Se trocar a foto por outra com o MESMO nome, mude o número depois do "?v=" para o navegador buscar a nova.
  imagemBotao: '/assets/suplementos/cavalaria-botao.jpg?v=1',
  // Qual parte da foto aparece no botão (a foto é alta e o botão é baixo): 'center X%' sobe/desce o enquadramento.
  posicaoBotao: 'center 22%',
  // Clipe de vídeo que abre a animação, COM o som do próprio vídeo (opcional; respeita o botão ♪ do topo e para
  // ao clicar em "Pular"). inicio/fim: em SEGUNDOS, para usar só um trecho (fim: null = até acabar). volume: 0 a 1.
  // Depois do clipe, aparecem os quadros abaixo. Sem o arquivo, a animação começa direto nos quadros.
  video: { arquivo: '/assets/suplementos/cavalaria-video.mp4?v=1', inicio: 280, fim: 312, volume: 0.9 },
  // Animação que toca ao ATIVAR o suplemento: um quadro de mangá por item, na ordem.
  // imagem: arquivo em public/assets/suplementos/ · suave: true tira a moldura e dissolve as bordas no fundo
  // quem/fala: balão opcional · tempo: milissegundos na tela antes de passar para o próximo quadro.
  // Quadros sem imagem no lugar são ignorados; se nenhum existir, nada é exibido.
  quadros: [
    { imagem: '/assets/suplementos/cavalaria-1.jpg?v=2', suave: true, quem: '', fala: '', tempo: 4500 }, // Fox falando da Inglaterra
    // Para um 2º quadro: coloque cavalaria-2.jpg na pasta e descomente.
    // { imagem: '/assets/suplementos/cavalaria-2.jpg?v=1', suave: true, quem: '', fala: '', tempo: 4500 },
  ],
};

export const MECANICAS_CAVALARIA = [
  {
    id: 'equilibrio',
    nome: 'Equilíbrio',
    texto: [
      'Um jogador equilibrado tem as forças sobre ele anuladas, o que dá constância à jogada. Para anular a capacidade de jogar sem perder a postura, dá pra desestabilizar o equilíbrio do alvo, atingindo o centro de gravidade dele.',
      'Quando um alvo a até 3 m de você declara Potência, Controle, Passe ou Desarme, você pode gastar 2 reações para avançar até ele e fazer um teste de desestabilizar (você deve estar sem a bola).',
      'Ao declarar um desestabilizar, faça um teste de músculos vs pressão do alvo (resistência). Se ganhar, o efeito depende da perna acertada:',
      'Perna boa: ele executa a ação, porém com 2 desvantagens.',
      'Perna ruim: ocorre um rebote de roubo (exceto em desarmes) e ele fica caído por 2 turnos, sem conseguir executar a ação. Ele recebe +2 de bônus no teste de pressão se tentar contra a perna ruim dele.',
      'Se dois jogadores desestabilizam o mesmo alvo e ambos têm sucesso, o afetado fica caído por d4+2 turnos (o rebote de roubo ainda ocorre).',
    ],
  },
  {
    id: 'modulares',
    nome: 'Habilidades modulares',
    texto: [
      'Conforme o suplemento usado, podem ser adicionadas habilidades modulares a diferentes armas. Uma habilidade modular é um novo uso para uma jogada, como trocar um chute padrão/forte por um chute com a perna fraca, porém imprevisível.',
      'Para ativar a versão modular, siga o pré-requisito dela (ex: para usar o Lefty shot, primeiro tente um Chute direto e seja interrompido por um desestabilizar).',
      'O PdE ganho pela modular se acumula ao PdE da habilidade comum (Chute direto +3 PdE + Lefty shot +2 PdE = +5 PdE).',
    ],
  },
];

export const ARMAS_CAVALARIA = [
  {
    id: 'paladino_cromatico',
    suplemento: 'cavalaria_inglesa',
    nome: 'Paladino Cromático',
    dificuldade: 4,
    tema: 'A marionete em campo não é apenas você, mas todos que ousarem tocar na bola, a única diferença é que você enxerga os seus próprios fios para guiá-los à vitória.',
    desbloqueia: PASSIVA_INERTE,
    mecanica_especial: {
      nome: '0 ao 1',
      texto: 'Gastando 1 reação, escolhe um aliado para impor uma jogada sobre ele. Em uma janela de tempo de 1 rodada, ele recebe +2 de bônus nessa jogada, onde:\n• Caso a execute e ganhe: você e ele retiram -1 PdE.\n• Não execute/falhe: você e ele recebem +1 PdE.\nVocê pode gastar mais de uma reação para escolher mais alvos.',
    },
    passiva: null,
    habilidades: [
      { nome: 'Marionete sem valor', tipo: 'sem bola', simbolo: '❖', frase: 'Soldado desleal morre em campo se não ouvir as ordens!', condicao: 'Apenas pode ser utilizada sem a bola',
        esf: '+3 PdE', dis: 'Todo o time', dur: 'emocional + 2 turnos', tda: 'Ação egoísta + 2 reações',
        texto: 'Ao um aliado ganhar ego alto/ego inflado, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, o efeito é retirado do aliado que o ganhou e todo seu time [exceto o alvo que recebeu ego alto/ego inflado] ganha inspirado por seu emocional + 2 turnos.' },
      { nome: 'Estocada', tipo: 'com bola', frase: 'O cavaleiro arco-íris se apresenta, e a contingência se prepara para o conflito!', condicao: 'Apenas pode ser utilizada com a bola',
        esf: '+2 PdE', dis: '3 m', dur: 'variável', tda: 'Reação',
        texto: 'Ao lhe declararem um desarme, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, avança 3 m para a direita/esquerda e o roubador roda um teste de momento com dj igual sua posse x 4. Caso ganhe: lhe acompanha e faz um desarme, com você tendo 1 desvantagem em driblá-lo. Caso perca: fica caído por d2+2 turnos.' },
      { nome: 'Reerguer soldado', tipo: 'variante', frase: 'Egoísta não, somente um fantoche, entenda...', condicao: 'Variante',
        requisito: 'Pré-requisitos: uma bola voar em até 5 m do aliado alvo e ele possuir um efeito negativo/malefício. Ele deve estar no mesmo setor que você',
        esf: '+5 PdE', dis: 'setor', dur: 'instantâneo', tda: '3 reações',
        texto: 'Ao a bola voar em até 5 m do aliado alvo, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, avança até a bola e faz um domínio contra ela com dj natural. Caso domine, retira o efeito negativo/malefício do aliado alvo e pode impor uma jogada sobre ele com sua mecânica 0 ao 1.' },
      { nome: '1 ao infinito', tipo: 'fluxo', frase: 'A Inglaterra transformará o futebol de 0 a 1, “e nós transformaremos o 1 em infinito!”', condicao: 'Apenas utilizável uma vez em fluxo',
        esf: '+6 PdE', dis: 'todo o time', dur: '2 rodadas', tda: 'Ação egoísta + ação de movimento',
        texto: 'Ao estar com ou sem a bola, pode ativar essa habilidade em seu turno. Com a ativação de tal, impõe uma jogada utilizando sua mecânica de 0 ao 1 em todos seus aliados. Sempre que um deles ganhar na jogada imposta, todo o time retira -1 PdE e você pode atribuir uma nova a ele. Esse modo dura 2 rodadas.' },
    ],
  },
  {
    id: 'ferroso_denodado',
    suplemento: 'cavalaria_inglesa',
    nome: 'Ferroso Denodado',
    dificuldade: 1,
    tema: 'O corpo forjado no puro metal te envolve em calorosos braços da mais pura liga de ferro, tudo isso para você se tornar seu destemido cavaleiro.',
    desbloqueia: CAPACIDADE_TURNO_REACAO,
    mecanica_especial: {
      nome: 'Crânio fundido',
      texto: 'Sempre que declarar um cabeceio [ofensivo], todos os indivíduos adjacentes a você são empurrados 1 m e devem gastar 2 fôlegos adicionais para tentar parar seu cabeceio. Cabeceios [defensivos] se tornam passe longo ao invés de passe curto.',
    },
    passiva: null,
    habilidades: [
      { nome: 'Justa de metal', tipo: 'sem bola', simbolo: '✪', frase: 'O homem de ferro se junta ao batalhão!', condicao: 'Apenas pode ser utilizada sem a bola',
        esf: '+4 PdE', dis: '2 m', dur: '3 turnos', tda: 'Ação tática + 2 reações', gex: '3 fôlegos',
        texto: 'Ao lhe declararem um passe, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, avança 2 m [aumentando também a DdP do passe]. Ao receber a bola, faz um cabeceio [ofensivo] ignorando seus malefícios naturais e todos os alvos adjacentes são empurrados 2 m ao invés de 1 m. Aqueles que forem empurrados ficam lesionados por 3 turnos.' },
      { nome: 'Tranca Cavalgante', tipo: 'com bola', frase: 'Só usa poderzinho quem não se garante no soco!', condicao: 'Apenas pode ser utilizada com a bola',
        esf: '+4 PdE', dis: 'adjacente', dur: 'variável', tda: '2 reações + ação de movimento',
        texto: 'Ao lhe declararem um desarme/em seu turno, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, escolha entre:\n• Alvos adjacentes perderem todos seus fôlegos.\n• Deixar um alvo adjacente caído por 2 turnos e fazer um cabeceio [defensivo].\n• Avançar 3 m e deixar todos os alvos adjacentes lesionados por 4 turnos.' },
      { nome: 'Salto em L', tipo: 'variante', frase: 'Cavaleiros livres no combate, livres na defesa e no ataque, PRONTOS PRA MARCHAR!', condicao: 'Variante',
        esf: '+5 PdE', dis: '4 m → 2 m', dur: '5 turnos', tda: 'Ação de movimento',
        texto: 'Ao estar sem a bola, pode ativar essa habilidade em seu turno. Com a ativação de tal, avança 4 m em uma direção e logo em seguida 2 m para a direita/esquerda. Alvos no caminho ficam lesionados por 5 turnos. Ao fim do avanço, pode pedir um passe, mas, caso o receba, deve fazer um cabeceio [à sua escolha] com +2 de bônus para cada alvo derrubado.' },
      { nome: 'Homem de ferro', tipo: 'fluxo', frase: 'Erradique o egoísmo: LHES FOI DADA UMA ÚNICA MISSÃO!', condicao: 'Apenas utilizável uma vez em fluxo',
        esf: '+5 PdE', dis: 'adjacente', dur: '2 rodadas', tda: 'Ação egoísta + 2 reações',
        texto: 'Ao declarar um desestabilizar, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, ganha automaticamente, deixa ele caído 3 turnos e isola a bola. Após isso, durante 2 rodadas:\n• Cabeceios e desestabilizar têm 1 vantagem.\n• Empurra alvos 1 m sempre que se mover ao lado deles [isola a bola caso eles tenham a posse].' },
    ],
  },
  {
    id: 'perito_medicinal',
    suplemento: 'cavalaria_inglesa',
    nome: 'Perito Medicinal',
    dificuldade: 3,
    tema: 'A análise de cada um dos jogadores em campo junto com as suas prestezas em utilizar as habilidades de seus aliados lhe gera um laudo: vitória.',
    desbloqueia: PASSIVA_INERTE,
    mecanica_especial: {
      nome: 'Doutorado em medicina',
      texto: 'Sempre que fizer uma análise bem-sucedida, recebe +1 laudo. Laudos são utilizados para poder ativar suas habilidades. Laudos não são gastos ao ativar habilidades [apenas em casos específicos] e podem ser acumulados.',
    },
    recurso: { id: 'laudos', nome: 'Laudos', texto: '+1 laudo a cada análise bem-sucedida. São exigidos para ativar as habilidades (G.Ex.), mas só são gastos em casos específicos. Acumuláveis.' },
    passiva: null,
    habilidades: [
      { nome: 'Bisturi', tipo: 'sem bola', simbolo: '❖', frase: 'Vou cortar essa desgraça de time pela raiz, como um tumor!', condicao: 'Apenas pode ser utilizada sem a bola',
        esf: '+3 PdE', dis: 'DdC', dur: 'd4+1 turnos', tda: '2 reações', gex: '3 laudos',
        texto: 'Ao receber um passe, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, fica no ar e faz um passe sem precisar dominar. O alvo que o receber: Pode adicionar o seu posicionamento em qualquer jogada por d4+1 turnos. Caso ele declare um voleio através de seu passe, todos na grande área inimiga são considerados lesionados.' },
      { nome: 'Estetoscópio', tipo: 'com bola', frase: 'Sua consulta médica deu os seguintes resultados: perdedor.', condicao: 'Apenas pode ser utilizada com a bola',
        esf: '+1 PdE', dis: 'análise', dur: '2+ turnos', tda: 'Ação egoísta', gex: '2 laudos',
        texto: 'Ao estar com a bola, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, faz uma análise em um alvo. Ao ganhar [depende do time do alvo]:\n• Inimigo: ele fica lesionado por 2 turnos.\n• Aliado: retira 1 [um] efeito negativo do analisado por 2 turnos.\nPode gastar 1 laudo para cada turno adicional nessa habilidade.' },
      { nome: 'Seringa', tipo: 'variante', frase: 'Agulhas de metal servem apenas para uma coisa: passar substâncias, sejam boas ou...', condicao: 'Variante',
        requisito: 'Pré-requisitos: um aliado em até 10 m de você ganhar um efeito negativo',
        esf: '+4 PdE', dis: '10 m', dur: '2 rodadas', tda: '3 reações', gex: '4 laudos',
        texto: 'Ao um aliado em seu setor ganhar um efeito negativo, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, retira todos os efeitos negativos dele e:\n• Ele e você recebem adrenalina.\n• Efeitos positivos acumulativos têm seus benefícios duplicados.\nDura 2 rodadas.' },
      { nome: 'Maca', tipo: 'fluxo', frase: 'Eu sou um cirurgião... EU sou um CIRURGIÃO... EU SOU UM CIRURGIÃO!', condicao: 'Apenas utilizável uma vez em fluxo',
        esf: '+4 PdE', dis: '-', dur: 'reação química', tda: 'Ação egoísta', gex: '5 laudos',
        texto: 'Ao estar com ou sem a bola, pode ativar essa habilidade em seu turno. Com a ativação de tal, pode escolher um aliado para entrar em reação química. Enquanto esse estado durar:\n• Sua DdP e a DdC do seu aliado têm +4 m.\n• Sempre que ele receber um efeito negativo, pode gastar 1 laudo para retirá-lo automaticamente.' },
    ],
  },
];

// Habilidades modulares: id da arma que RECEBE a modular -> lista. Só valem com o suplemento ativo.
// O PdE de uma modular se soma ao da habilidade comum que a originou.
export const HABILIDADES_MODULARES_CAVALARIA = {
  indomito_mutavel: [
    { nome: 'Lefty shot', tipo: 'modular', frase: 'Então analisa de novo, seu otário, com a esquerda, eu abro o placar nesse jogo!', condicao: 'Habilidade modular: Indômito mutável',
      requisito: 'Pré-requisitos: declarar um Chute direto e um alvo tentar um desestabilizar contra você',
      esf: '+2 PdE', dis: 'DdC', dur: 'instantâneo', tda: '2 reações',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, passa a bola para a perna oposta [ex: perna ruim → perna boa] e faz um chute com 1 vantagem que ignora 2 interceptadores [exceto habilidades].' },
  ],
  abelha_anarquica: [
    { nome: 'Bon!', tipo: 'modular', frase: 'Fecha as pernas que é caneta, ora, ora, pare e veja, se prepara que é hora do show!', condicao: 'Habilidade modular: Abelha anárquica',
      requisito: 'Pré-requisitos: entrar no setor de ataque/lateral através do avanço de sua Hyperspeed scissors',
      esf: '+2 PdE', dis: 'DdP/DdC', dur: 'instantâneo', tda: '2 reações', gex: '3 fôlegos',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, faz um [depende do setor]:\n• Lateral: passe alto utilizando Controle - criatividade.\n• Ataque: chute onde alvos dentro da grande área inimiga não podem o parar.' },
  ],
  tirano_atroz: [
    { nome: 'Tocaia Predatória', tipo: 'modular', frase: 'Devoro os otários, todos sabem que eu sou o vilão do cenário!', condicao: 'Habilidade modular: Tirano atroz',
      requisito: 'Pré-requisitos: receber um passe por meio de Curvem-se enquanto 2+ indivíduos estejam no mesmo setor que você',
      esf: '+4 PdE', dis: 'DdC', dur: 'instantâneo', tda: 'Ação tática + 2 reações',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade em seu turno. Com a ativação de tal, faz um chute de primeira com +4 de bônus onde: goleiro e alvos têm -2 de bônus em pará-lo para cada indivíduo no setor. Aqueles que falharem em parar o chute se tornam subjugados.' },
  ],
  felino_celere: [
    { nome: 'Presas de Pantera', tipo: 'modular', frase: 'Qual foi? Tô rápido demais ou vocês que tão muito lentos?', condicao: 'Habilidade modular: Felino célere',
      requisito: 'Pré-requisitos: ficar adjacente a um alvo durante um Tiro em movimento enquanto no mesmo setor de sua zona dourada',
      esf: '+2 PdE', dis: 'variável', dur: '3 turnos', tda: '3 reações',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, ignora o alvo e avança até sua zona dourada. Oponentes no caminho fazem um teste de momento com dj igual sua constância x 4 onde, caso falhem, ficam caídos por 3 turnos.' },
  ],
  espectro_inanime: [
    { nome: 'Back trap', tipo: 'modular', frase: 'Eu vejo a bola chegando, faço um domínio que o campo fica em silêncio...', condicao: 'Habilidade modular: Espectro inânime',
      requisito: 'Pré-requisitos: declarar Recepção orientada com um alvo adjacente',
      esf: '+1 PdE', dis: '4 m', dur: '2 turnos', tda: '2 reações',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, faz um levantar bola de 4 m. Alvos no caminho ficam confusos por 2 turnos ao tentar pará-lo. Ao avançar até a bola, passa ela para sua perna boa e faz sua Recepção orientada.' },
  ],
  paladino_cromatico: [
    { nome: 'Excalibur', tipo: 'modular', frase: 'E mesmo com ego, porque que vocês continuam um lixo?', condicao: 'Habilidade modular: Paladino cromático',
      requisito: 'Pré-requisitos: deixar um alvo caído com Estocada e, após o avanço, ter 1+ alvos em um raio de 5x5 m de você',
      esf: '+3 PdE', dis: 'DdC/DdP', dur: 'instantâneo', tda: '2 reações',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, faz um [escolha]:\n• Chute: alvos que tentarem o parar são considerados lesionados.\n• Passe: pode ativar 0 ao 1 ao aliado alvo e ele recebe inspirado por 4 turnos.' },
  ],
  ferroso_denodado: [
    { nome: 'The Mightest Header', tipo: 'modular', frase: 'Pra que inteligência se posso usar minha cabeça pra golear vocês?!', condicao: 'Habilidade modular: Ferroso denodado',
      requisito: 'Pré-requisitos: ao fazer um cabeceio [defensivo] através de Tranca cavalgante, pode ativar essa habilidade ao início do turno do aliado que recepcionou o passe',
      esf: '+2 PdE', dis: '2 m/cabeceio [ofensivo]', dur: 'instantâneo', tda: 'Ação egoísta + reação',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, avança 3 m e pede um passe. Ao receber o passe, faz um cabeceio [ofensivo] com +6 de bônus. Aqueles que tentarem pará-lo causam rebote de interceptação caso tenham sucesso.' },
  ],
  perito_medicinal: [
    { nome: 'Bolsa de Sangue', tipo: 'modular', frase: 'Faça com hemoglobina!', condicao: 'Habilidade modular: Perito medicinal',
      requisito: 'Pré-requisitos: ter 2+ aliados com efeitos negativos em seu setor e usar Estetoscópio em um deles',
      esf: '+2 PdE', dis: 'todo o time', dur: 'visão de jogo turnos', tda: 'Ação tática + ação de movimento',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, retira um efeito negativo de todos seus aliados e:\n• Todos ficam imunes a desestabilizar.\n• Todos ficam com adrenalina.\nDura visão de jogo turnos.' },
  ],
};