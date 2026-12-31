// Fórmula do Ego — Tendências
// Escolhe 1 tendência principal (dá o Dom + escolha de perícia) e 1 secundária (dá uma passiva).
// A secundária pode ser igual ou diferente da principal.

export const TENDENCIAS = [
  {
    id: 'ambidestro',
    nome: 'Ambidestro',
    tema: 'Controla ambas as pernas de maneira dominante.',
    dom: {
      nome: 'Controle simultâneo',
      texto: '+1 PdE no turno para trocar sua perna dominante pela oposta pelo resto da partida (repetível). Com ângulo cortado, pode usar a perna boa mesmo assim.',
    },
    pericia_adicional: ['posse', 'momento', 'trajetoria'],
    passiva_secundaria: {
      nome: 'Semi-balanceado',
      texto: 'Chutar com a perna ruim não reduz mais distâncias de passe e chute.',
    },
  },
  {
    id: 'acrobatico',
    nome: 'Acrobático',
    tema: 'Mobilidade anormal, corpo flexível como um ginasta.',
    dom: {
      nome: 'Proporções aéreas',
      texto: 'Gasta 3 fôlegos para "saltar": fica Constância+1 turnos com efeito no ar, +1m em interceptações sem gastar PdE.',
    },
    pericia_adicional: ['agilidade', 'pressao', 'precisao'],
    passiva_secundaria: {
      nome: 'Propulsão calculada',
      texto: 'Gastar todos os fôlegos em um turno faz você ficar no ar por 2 turnos.',
    },
  },
  {
    id: 'corpulento',
    nome: 'Corpulento',
    tema: 'Corpo robusto, forte, potente.',
    dom: {
      nome: 'Pivô de pura fibra',
      texto: '+1 PdE e 2 fôlegos num teste de Drible troca o atributo por Robustez (mais 1 fôlego troca também a perícia).',
    },
    pericia_adicional: ['musculos', 'escudo', 'agressividade'],
    passiva_secundaria: {
      nome: 'Tanque de guerra',
      texto: 'Jogo de corpo retira -6 fôlegos do alvo (em vez de -5); +1 bônus para segurar em marcação.',
    },
  },
  {
    id: 'incansavel',
    nome: 'Incansável',
    tema: 'Músculos que não cansam, mente acelerada.',
    dom: {
      nome: 'Corpo adaptado',
      texto: '+2 PdE troca ação tática por ação de movimento + metade dos fôlegos máximos (ou o inverso).',
    },
    pericia_adicional: ['constancia', 'musculos', 'especializacao'],
    passiva_secundaria: {
      nome: 'Katchau!',
      texto: 'Recebe +2 fôlegos máximos permanentemente.',
    },
  },
  {
    id: 'trombadinha',
    nome: 'Trombadinha',
    tema: 'Joga pra irritar e se divertir vendo os outros estressados.',
    dom: {
      nome: 'Ragebait',
      texto: 'Ao ganhar J vs J, pode receber +1 PdE para fazer um trash talk contra um alvo diferente em até 5 m, sem gastar outra ação [1 vez por rodada]; +1 bônus em trash talk nesse dom por indivíduo estressado em campo (dobra contra aliados).',
    },
    pericia_adicional: ['criatividade', 'emocional', 'posse'],
    passiva_secundaria: {
      nome: 'Faz careta!',
      texto: '+2 bônus em qualquer teste contra alvos já estressados.',
    },
  },
  {
    id: 'algoz',
    nome: 'Algoz',
    tema: 'Um executor cruel que chega sem ser percebido.',
    dom: {
      nome: 'Jack, o estripador',
      texto: 'Ação egoísta + 2 PdE fica furtivo por Agilidade+1 turnos; enquanto furtivo, +2 bônus em roubos e +2 fôlegos.',
    },
    pericia_adicional: ['agilidade', 'instintos', 'momento'],
    passiva_secundaria: {
      nome: 'Última medida',
      texto: '+1 bônus em roubar/interceptar o alvo por cada aliado que ele venceu em J vs J na última rodada.',
    },
  },
  {
    id: 'antagonista',
    nome: 'Antagonista',
    tema: 'Se eles querem ser heróis, você é o vilão.',
    dom: {
      nome: 'Incendiando Roma',
      texto: 'Ao ganhar em um devorar, +2 PdE pra escolher: a) inspirado por consumir + 1 turnos; b) +1 ação egoísta adicional neste turno [uma vez por rodada]; c) +3 fôlegos nessa rodada; d) +2m de DdC por 1 rodada.',
    },
    pericia_adicional: ['consumir', 'especializacao', 'agressividade'],
    passiva_secundaria: {
      nome: 'AINDA TÁ POUCO?!',
      texto: '1 vantagem no próximo devorar se o alvo já marcou gol ou já te devorou antes.',
    },
  },
  {
    id: 'hedonista',
    nome: 'Hedonista',
    tema: 'Futebol é só um meio de atingir seus prazeres.',
    dom: {
      nome: 'Fiz um banquete!',
      texto: 'Ao vencer J vs J, +2 PdE pra "prazer" = inspirado por Emocional+2 turnos (vitórias seguidas dão mais).',
    },
    pericia_adicional: ['determinacao', 'criatividade', 'emocional'],
    passiva_secundaria: {
      nome: 'Insaciável',
      texto: '+1 turno de adrenalina por cada jogada bem-sucedida em seguida.',
    },
  },
  {
    id: 'maestro',
    nome: 'Maestro',
    tema: 'O campo é um tabuleiro e você move as peças.',
    dom: {
      nome: 'Roque',
      texto: 'Análise bem-sucedida + 1 PdE faz aliados em 8x8m se moverem 3m; pode gastar 2 reações pra passe +5 pro que se moveu.',
    },
    pericia_adicional: ['visao_de_jogo', 'posicionamento', 'pressao'],
    passiva_secundaria: {
      nome: 'En Passant',
      texto: 'Ao analisar aliado adjacente, ele avança 2m e +2 bônus no próximo teste (só nessa rodada).',
    },
  },
  {
    id: 'apatico',
    nome: 'Apático',
    tema: 'O sentimento dos outros pouco importa.',
    dom: {
      nome: 'Você é deplorável...',
      texto: 'Ação egoísta+2 reações testa Emocional vs Determinação de alvo adjacente; ganha = +2 PdE e ego ferido+confuso pro alvo.',
    },
    pericia_adicional: ['emocional', 'visao_de_jogo', 'agilidade'],
    passiva_secundaria: {
      nome: "P#rra nenhuma",
      texto: 'Alvos com ego ferido/quebrado têm -2 bônus em J vs J contra você.',
    },
  },
  {
    id: 'idealista',
    nome: 'Idealista',
    tema: 'Motivos nobres movem seu futebol.',
    dom: {
      nome: 'Fardo de Deus',
      texto: 'Ao falhar teste com perícia própria, +2 PdE+1 reação pra rerolar com +3 bônus.',
    },
    pericia_adicional: ['determinacao', 'trajetoria', 'pressao'],
    passiva_secundaria: {
      nome: 'No escuro eu sigo!',
      texto: 'Ao acabar duração de ego ferido/quebrado, ganha ego alto/inflado por 2 turnos.',
    },
  },
  {
    id: 'coringa',
    nome: 'Coringa',
    tema: 'Não se encaixa em nada e se encaixa em tudo.',
    dom: {
      nome: 'Sem ocasiões ruins',
      texto: 'Ao entrar em um novo setor no campo, recebe +1 PdE e pode gastar uma reação para ganhar, por d4+1 turnos: Zaga: +2 bônus em roubo e interceptações; Ataque: +2 bônus em dribles e chutes; Lateral/Meio-campo: +2 em Cognição.',
    },
    pericia_adicional: ['posicionamento', 'precisao', 'constancia'],
    passiva_secundaria: {
      nome: 'Naipe indefinido',
      texto: 'Ao ganhar em uma jogada, recebe +1 de bônus na próxima jogada se ela for de um atributo diferente do usado. O bônus se acumula, mas os atributos não podem se repetir em sequência.',
    },
  },
  {
    id: 'rebelde',
    nome: 'Rebelde',
    tema: 'Limites não existem — evolui derrubando os mais fortes com sorte.',
    dom: {
      nome: 'Duelo de sorte',
      texto: 'Ao declarar ou um alvo declarar um teste de J vs J contra você, pode ativar essa habilidade recebendo +2 PdE e gastando 1 PdS. Com a ativação, role d2: Resultado 1 = falha garantida; Resultado 2 = vitória garantida.',
    },
    pericia_adicional: ['determinacao', 'posicionamento', 'instintos'],
    passiva_secundaria: {
      nome: 'Contra destino',
      texto: 'Gasta 1 PdS pra remover efeito negativo de inimigo por 2 rodadas; começa toda partida com 1 PdS.',
    },
  },
];