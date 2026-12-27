// Fórmula do Ego — Suplemento: Ápice da Mente (criado por kuromi_heart).
// Sistema de RPG de mesa não oficial de Blue Lock e sem fins lucrativos.
// Mesmo formato de cavalaria.js: as armas daqui são juntadas em data/armas.js (campo `suplemento` marca de qual
// suplemento a arma vem) e as habilidades modulares ficam em HABILIDADES_MODULARES_APICE, indexadas pelo id da
// arma que as recebe, valendo só com o suplemento ativado na ficha.

const CAPACIDADE_REACAO = 'Desbloqueia um capacidade ativável própria dessa classe. Ela pode ser usada apenas através de reações.';

export const SUPLEMENTO_APICE = {
  id: 'apice_da_mente',
  nome: 'Ápice da Mente',
  autor: 'kuromi_heart',
  descricao: '2 armas novas, habilidades modulares para outras armas, a jogada Jiu-jitsu e as formações de time.',
  // Foto do botão e vídeo da animação: arquivos em public/assets/suplementos/ (como na Cavalaria Inglesa).
  // posicaoBotao escolhe qual parte da foto (alta) aparece no botão (baixo). O vídeo toca inteiro (36 s) com som.
  imagemBotao: '/assets/suplementos/apice-botao.jpg?v=1',
  posicaoBotao: 'center 20%',
  video: { arquivo: '/assets/suplementos/apice-video.mp4?v=1', inicio: 0, fim: null, volume: 0.9 },
  quadros: [],
};

export const MECANICAS_APICE = [
  {
    id: 'formacoes',
    nome: 'Formações',
    texto: [
      'Uma equipe de futebol não é apenas 11 jogadores desorganizados e sem propósito: dentro de uma equipe, as formações são necessárias para manter um jogo forte e estável.',
      'Ao início de um jogo, você e seu time podem escolher uma formação para seguir. Cada uma delas possui uma habilidade própria, a qual apenas o capitão do time [o qual é decidido pelo time] pode ativar uma vez por partida. Porém, para poder escolher uma formação, o time antes deve cumprir os requisitos dela.',
      'As seis formações estão listadas abaixo, na lista "Formações".',
    ],
  },
  {
    id: 'modulares',
    nome: 'Habilidades modulares',
    texto: [
      'De acordo com o(s) suplemento(s) utilizado(s), eles podem adicionar habilidades modulares em diferentes armas. Uma habilidade modular significa um novo uso para uma jogada, como cancelar um chute padrão e forte por um chute com sua perna fraca, porém imprevisível.',
      'Para ativar a versão modular de uma habilidade, deve seguir um pré-requisito dado por tal [ex: para utilizar o Royal flush, primeiro deve tentar um Deus ex machina contra um alvo que recepcione um passe].',
      'Ao utilizar uma habilidade modular, o PdE recebido através dela se acumula ao PdE ganho anteriormente pela habilidade comum [Deus ex machina: 3 PdE + Royal flush: 2 PdE = +5 de PdE].',
    ],
  },
];

// As seis formações do suplemento. `condicoes`: o que o time precisa cumprir para poder escolhê-la.
export const FORMACOES_APICE = [
  { id: 'berserk', nome: 'Berserk', frase: '...Time avançando e a torcida "oh mamma mia!"',
    condicoes: ['O capitão do time deve ser um atacante.', 'Possuir apenas 1 atacante.', 'Possuir ao menos 2 zagueiros.'],
    habilidade: { nome: 'Horda', texto: 'Durante o turno do capitão, ele pode ativar essa habilidade. Com a ativação de tal, por 1 rodada: passes para o atacante do time são garantidos. O atacante possui +1 vantagem em Potência por aliado dentro do mesmo setor dele.' } },
  { id: 'britania', nome: 'Britânia', frase: 'Jogador sem vida e sem ego é somente um boneco!',
    condicoes: ['O capitão do time deve ser um lateral.', 'Possuir apenas 1 jogador com o atributo Ego com valor [+3] ou maior.', 'Possuir ao menos 2 laterais.'],
    habilidade: { nome: 'Eu serei seu cavaleiro', texto: 'Ao um aliado ficar com posse de bola por mais de 4 turnos, o capitão pode ativar essa habilidade. Com a ativação de tal, o aliado ganha ego quebrado e todo o time [exceto ele] recebe inspirado por 1 rodada e pode dar uma investida em qualquer direção.' } },
  { id: 'azure', nome: 'Azure', frase: 'Pra descobrir quem vai mudar o país estou criando egos que sentem fome por gol',
    condicoes: ['O capitão do time deve ser um atacante.', 'Possuir apenas 1 meio-campo.', 'Possuir ao menos 2 atacantes.'],
    habilidade: { nome: 'Na base do egoísmo', texto: 'Ao estarem perdendo por 1 gol de diferença, o capitão pode ativar essa habilidade em seu turno. Com a ativação de tal, durante 1 rodada todos seus aliados recebem +1 de bônus em qualquer teste por turno que o seu time estiver com a posse de bola.' } },
  { id: 'coelho', nome: 'Coelho', frase: 'No meio do campo um maestro egoísta, devorando seus egos de forma linda',
    condicoes: ['O capitão do time deve ser um zagueiro.', 'Possuir apenas 1 meio-campo.', 'Possuir ao menos 2 zagueiros.'],
    habilidade: { nome: 'O futebol japonês', texto: 'Durante o turno do capitão, ele pode ativar essa habilidade. Com a ativação de tal, por 1 rodada, estar no meio de campo aliado concede: reações ilimitadas e +1 m de interceptação adicional.' } },
  { id: 'adepta', nome: 'Adepta', frase: 'Allez! Allez! Perguntam quem é que ganha... Allez! Allez! Claro é a seleção da França!',
    condicoes: ['O capitão do time deve ser um meio-campo.', 'Possuir ao menos 2 meio-campos.', 'Possuir apenas 1 atacante.'],
    habilidade: { nome: 'Lei da sobrevivência', texto: 'Durante o turno do capitão, ele pode ativar essa habilidade. Com a ativação de tal, para cada aliado dentro do setor de sua posição o time inteiro recebe 1x inspirado por 1 rodada.' } },
  { id: 'imperio', nome: 'Império', frase: 'Se querem força tão no time certo, fracos não tolero, esse é meu critério',
    condicoes: ['O capitão pode ser de qualquer posição.', 'Possuir ao menos 2 atacantes.', 'Possuir apenas 1 zagueiro.'],
    habilidade: { nome: 'Caçada à coroa', texto: 'Durante o turno do capitão, ele pode ativar essa habilidade. Com a ativação de tal, o aliado que marcar um gol [exceto capitão] em uma janela de tempo de 2 rodadas receberá ego inflado e inspirado por 2 rodadas pós-gol.' } },
];

export const ARMAS_APICE = [
  {
    id: 'autoridade_lugubre',
    suplemento: 'apice_da_mente',
    nome: 'Autoridade Lúgubre',
    dificuldade: 4,
    tema: 'Os fios que conduzem esse time estão na palma da sua mão, o controle desse campo de batalha é apenas um fruto da sua visão além daqueles que tentam a compreender.',
    desbloqueia: CAPACIDADE_REACAO,
    mecanica_especial: {
      nome: 'Show de marionetes',
      texto: 'Durante seu turno, pode gastar uma ação egoísta para adicionar 1 “fio” a um aliado. Em seu turno, pode receber +1 PdE por alvo para escolher uma ação para cada um fazer [fios não são gastos]:\n• 1 fio: ele se move 2 m.\n• 2 fios: ele faz uma ação tática.\n• 3+ fios: ele faz uma habilidade à sua escolha.',
    },
    recurso: { id: 'fios', nome: 'Fios', texto: 'Gaste uma ação egoísta no seu turno para dar +1 fio a um aliado. Fios não são gastos. Em seu turno, +1 PdE por alvo para escolher a ação dele: 1 fio = move 2 m; 2 fios = ação tática; 3+ fios = uma habilidade à sua escolha.' },
    passiva: null,
    habilidades: [
      { nome: 'Passou vergonha', tipo: 'sem bola', frase: '‘Cê nem sabe como seu olho funciona, tá passando vergonha, só pode ser piada...', condicao: 'Apenas pode ser utilizada sem a bola',
        esf: '+3 PdE', dis: '5 m', dur: 'd4+2 turnos', tda: 'Ação egoísta + 2 reações',
        texto: 'Ao inimigo com a bola se mover em um raio de 5 m de você, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, faz um teste de visão de jogo vs emocional do alvo todo início de turno por d4+2 turnos. Sempre que ele falhar, você se move 1 m e obriga ele a se mover 1 m em uma direção escolhida. Caso ele falhe 4 vezes, pode avançar e fazer um roubo com visão de jogo.' },
      { nome: 'Parabolic curve', tipo: 'com bola', simbolo: '✪', frase: 'Vou me tornar o melhor do mundo, e você vai tá comigo me assistindo!', condicao: 'Apenas pode ser utilizada com a bola',
        esf: '+4 PdE', dis: 'DdC [x2]', dur: 'd4+2 turnos', tda: 'Ação egoísta + ação tática',
        texto: 'Ao estar com a bola, pode ativar essa habilidade em seu turno. Com a ativação de tal, faz um chute curvo que curva duas vezes: uma curva deve ser ao início e outra ao final da trajetória. As curvas devem ter direções contrárias. Fazer esse chute em uma lateral lhe concede 2x DdC e 1 vantagem.' },
      { nome: 'Campo de batalha', tipo: 'variante', frase: 'Vocês deram as costas para um soldado com uma arma!', condicao: 'Variante',
        esf: '+6 PdE', dis: 'setor', dur: 'até perder a bola', tda: 'Ação egoísta',
        texto: 'Ao estar com a bola, pode ativar essa habilidade em seu turno. Com a ativação de tal, o setor que estiver vira um campo de batalha [até perder a bola]:\n• Aliados no setor durante a ativação ganham 1 fio.\n• Inimigos possuem estressado até saírem do setor.\n• Ao ficar sozinho no setor, pode gastar 1 reação no início de qualquer turno para fazer um chute com 3 vantagens.' },
      { nome: 'Possibilidades incontáveis', tipo: 'fluxo', frase: 'O que será que vou fazer? Esse monstro vai chutar? Driblar? Ou passar?', condicao: 'Apenas utilizável três vezes em fluxo',
        esf: '+3 PdE', dis: 'variável', dur: 'instantâneo', tda: 'Ação egoísta + reação',
        texto: 'Ao estar com a bola e declararem um teste contra você, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, escolha a forma como reagir ao teste [pode ser uma forma diferente da qual a jogada pede]:\n• Driblar o alvo utilizando visão de jogo.\n• Fazer um passe onde o aliado alvo ganha 1 fio.\n• Fazer um chute que o alvo não pode parar.' },
    ],
  },
  {
    id: 'emissario_aureo',
    suplemento: 'apice_da_mente',
    nome: 'Emissário Áureo',
    dificuldade: 4,
    tema: 'A visão de jogo transforma aquele grande e complexo jogo em apenas um tabuleiro de xadrez, e é a sua missão de jogar todas as peças na caixa de “derrotadas”.',
    desbloqueia: 'Desbloqueia a jogada “Jiu-jitsu” dessa classe.',
    mecanica_especial: { nome: 'Salud la familia', texto: 'Desbloqueia a jogada “Jiu-jitsu” dessa classe.' },
    jogada: { id: 'jiu_jitsu', nome: 'Jiu-jitsu', pericia: 'visao_de_jogo', atributo: 'cognicao', dj: 'J vs J', distancia: 'adjacente', acao: 'Reação',
      anormalidade: 'utiliza essa jogada no lugar de dribles. Caso ganhe, pode fazer um passe para um aliado e deixa o roubador caído por 1 turno.' },
    passiva: null,
    habilidades: [
      { nome: 'Currículo recusado', tipo: 'sem bola', simbolo: '❖', frase: 'Vocês são só bastardos contra a fênix em campo!', condicao: 'Apenas pode ser utilizada sem a bola',
        esf: '+4 PdE', dis: '4 m', dur: 'variável', tda: 'Ação egoísta + reação',
        texto: 'Ao o alvo com a bola se mover em até 4 m de você, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, avança até ele e faz um roubo/jogo de corpo utilizando Cognição. Caso ganhe [escolha]:\n• Desabilita uma habilidade do alvo ativa no momento por d2+1 turnos.\n• Faz um passe. A próxima habilidade que o receptor ativar recebe apenas ½ dos PdEs.' },
      { nome: 'Aumento de salário', tipo: 'com bola', frase: 'Sabe que eu não te controlaria, vai me desobedecer?', condicao: 'Apenas pode ser utilizada com a bola',
        esf: '+3 PdE', dis: 'adjacente', dur: 'variável', tda: 'Ação egoísta + ação tática',
        texto: 'Ao estar com a bola e um alvo adjacente, pode ativar essa habilidade em seu turno. Com a ativação de tal, força um jiu-jitsu contra ele. Caso suceda, no momento do passe [escolha]:\n• Aumentar em +2 m a DdP ou DdC do receptor por 1 rodada.\n• Diminuir um atributo do alvo driblado em uma patente [ex: +3 → +2] por 1 rodada.\n• Fintar o passe e avançar 5 m.' },
      { nome: 'Trabalho total', tipo: 'variante', frase: 'Futebol são só negócios, ouviu, nada além...', condicao: 'Variante',
        esf: '+5 PdE', dis: 'DdP', dur: 'variável', tda: 'Ação egoísta + 2 reações',
        requisito: 'fazer um passe utilizando jiu-jitsu enquanto flanqueado',
        texto: 'Ao fazer um passe utilizando jiu-jitsu enquanto flanqueado, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, ao o alvo recepcionar, você tem 3 turnos [início de um deles] para obrigar ele a passar a bola para outro aliado, transferindo o efeito de reação química. A condição reinicia a cada novo receptor.' },
      { nome: 'Negócios da horda', tipo: 'fluxo', frase: 'Não se esqueça que isso aqui é uma organização mafiosa!', condicao: 'Apenas utilizável uma vez em fluxo',
        esf: '+6 PdE', dis: 'todo o time', dur: 'visão de jogo ÷ 2 rodadas', tda: 'Ação egoísta',
        texto: 'Ao estar com a bola, pode ativar essa habilidade em seu turno. Com a ativação de tal, por sua visão de jogo ÷ 2 rodadas, você e todo o seu time podem escolher um atributo que não seja [+4] para aumentá-lo à patente máxima [ex: +2 → +4]. Durante esse modo, todos seus passes e de seus aliados podem ser feitos no lugar de dribles e custam apenas 1 reação [exceto habilidades].' },
    ],
  },
];

// Habilidades modulares: id da arma que RECEBE a modular -> lista. Só valem com o suplemento ativo.
// O PdE de uma modular se soma ao da habilidade comum que a originou.
export const HABILIDADES_MODULARES_APICE = {
  camaleao_mimetico: [
    { nome: 'Meu papel nessa partida', tipo: 'modular', frase: 'Você não notou que tem uma serpente rondando o ambiente?', condicao: 'Habilidade modular: Camaleão mimético',
      requisito: 'Pré-requisitos: estar com sua forma defensiva/ofensiva ativa ao copiar uma habilidade com Cópia 99%',
      esf: '+3 PdE', dis: 'pessoal', dur: 'até ativar', tda: 'Ação egoísta',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade em seu turno. Com a ativação de tal, troca a habilidade copiada por esta. Ao ativar, faz uma interceptação/voleio por apenas 1 reação que tem 1 vantagem e, caso ganhe, copia o valor da maior perícia de um alvo escolhido até o fim do jogo.' },
  ],
  carrasco_sintetico: [
    { nome: 'Royal flush', tipo: 'modular', frase: 'E eu abdiquei de todo meu ego aguardando esse momento...', condicao: 'Habilidade modular: Carrasco sintético',
      requisito: 'Pré-requisitos: utilizar Deus ex Machina contra um alvo que esteja recepcionando um passe',
      esf: '+2 PdE', dis: 'Cabeceio [defensivo]', dur: 'instantâneo', tda: 'Ação egoísta + reação',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, faz um cabeceio [defensivo] utilizando músculos contra a bola antes do alvo recepcionar. Logo em seguida, executa o Deus ex Machina mesmo sem o alvo declarar uma jogada.' },
  ],
  guardiao_selvatico: [
    { nome: 'Medidas de sobrevivência', tipo: 'modular', frase: 'Já aguentei até um urso, e tu ainda acha que eu não te aguento?', condicao: 'Habilidade modular: Guardião selvático',
      requisito: 'Pré-requisitos: zerar suas reações durante a realização de um Garra de urso e o aliado alvo recepcionar o passe',
      esf: '+2 PdE', dis: 'setor', dur: 'instantâneo', tda: 'Ação egoísta',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade gastando as ações necessárias. Com a ativação de tal, você recupera 2 reações e, caso seja goleiro, ergue a base por 2 rodadas sem aumentar a dj. Sempre que o recepcionador ganhar em uma jogada pela próxima 1 rodada, você recupera 1 reação.' },
  ],
  muralha_tenaz: [
    { nome: 'VAI JOGAR, P#RRA!', tipo: 'modular', frase: 'EU NÃO MANDEI NINGUÉM FICAR PARADO, VAI JOGAR C#RALHO!!', condicao: 'Habilidade modular: Muralha tenaz',
      requisito: 'Pré-requisitos: um aliado deve pedir um passe para você enquanto estiver com 0 espaço pessoal ativo',
      esf: '+2 PdE', dis: 'DdP', dur: '5 turnos', tda: '2 reações',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, todos os alvos que estiverem marcados pela sua habilidade ficam exaustos por 5 turnos e você faz um passe utilizando músculos para o aliado que pediu [cancelando 0 espaço pessoal].' },
  ],
  arauto_vigilante: [
    { nome: 'Torre central', tipo: 'modular', frase: 'Entraram na roda, então vão ser rondados...', condicao: 'Habilidade modular: Arauto vigilante',
      requisito: 'Pré-requisitos: utilizar Redirecionamento tático com 2+ inimigos no mesmo setor de ativação e não fazer o passe da habilidade',
      esf: '+1 PdE por turno', dis: 'todo seu time', dur: '-', tda: 'Reação',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, todo novo turno você pode receber +1 PdE para o seu time [exceto você] se mover 2 m em qualquer direção. Essa habilidade acaba ao não desejar mais receber os PdEs, perder a posse de bola ou se mover.' },
  ],
  autoridade_lugubre: [
    { nome: 'Medo estampado', tipo: 'modular', frase: 'Frieza é arte, poesia em corte, não dou espaço pra erro, eu que crio minha sorte...', condicao: 'Habilidade modular: Autoridade lúgubre',
      requisito: 'Pré-requisitos: ganhar no roubo recorrente de Passou vergonha',
      esf: '+3 PdE', dis: 'visão de jogo m', dur: 'instantâneo', tda: '2 reações',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal:\n• Pode se mover sua visão de jogo metros utilizando os fôlegos do roubado.\n• Aliados que fiquem em até 2 m de você durante o avanço recebem +1 fio.' },
  ],
  emissario_aureo: [
    { nome: 'Máfia italiana', tipo: 'modular', frase: 'Tão querendo saber quem é o chefe...', condicao: 'Habilidade modular: Emissário áureo',
      requisito: 'Pré-requisitos: fintar um passe utilizando Aumento de salário e encontrar outro oponente durante o avanço',
      esf: '+3 PdE', dis: 'visão de jogo m', dur: 'instantâneo', tda: '2 reações',
      texto: 'Ao concluir os pré-requisitos, pode ativar essa habilidade gastando as reações necessárias. Com a ativação de tal, faz outro jiu-jitsu com +5 de bônus. Caso ganhe, deixa o alvo caído por 2 turnos e obriga um aliado fora da sua DdP a se mover até dentro dela, logo em seguida fazendo o passe para ele.' },
  ],
};
