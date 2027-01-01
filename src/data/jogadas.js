// Fórmula do Ego — Jogadas base (livro, páginas 12–40)
// Cada jogada tem: perícia usada, dj (dificuldade da jogada), distância, ação gasta, anormalidade.
// Campos extras: pericias_compostas + divisor (soma ÷ divisor, arredondado para cima), atributo (fixo) ou
// atributo_opcoes (o jogador escolhe), usa (perícias que entram na jogada sem rolagem comum, só para as dicas).

export const JOGADAS = {
  chutes: [
    { id: 'chute_curvo', nome: 'Chute curvo', pericia: 'trajetoria', dj: 'J vs G', distancia: 'DdC', acao: 'Ação tática', anormalidade: 'Com a bola no ar, pode curvá-la, desviando metros para a esquerda, direita ou diagonal [diagonais não contam em dobro]. Dentro de 6 m do gol inimigo, o chute precisa ser curvo.' },
    { id: 'chute_regular', nome: 'Chute regular', pericia: 'precisao', dj: 'J vs G', distancia: 'DdC', acao: 'Ação tática', anormalidade: 'Nenhuma.' },
    { id: 'chute_de_poder', nome: 'Chute de poder', pericia: 'especializacao', dj: 'J vs G', distancia: 'DdC − 3 m', acao: 'Ação tática', anormalidade: 'DdC −3 m. Ignora o primeiro interceptador (exceto contra habilidades). Não pode ser feito em diagonais.' },
    { id: 'voleio', nome: 'Voleio', pericia: 'instintos + precisao ÷ 2', pericias_compostas: ['instintos', 'precisao'], divisor: 2, atributo: 'potencia', dj: 'J vs G', distancia: 'DdC', acao: '2 reações', anormalidade: 'Apenas como reação a um passe aliado; 2 desvantagens se não estiver no ar. Atributo: Potência.' },
  ],
  passes: [
    { id: 'passe_longo', nome: 'Passe longo', pericia: 'visao_de_jogo', dj: 14, distancia: 'DdP', acao: 'Ação tática', anormalidade: 'Nenhuma.' },
    { id: 'passe_curto', nome: 'Passe curto', pericia: 'momento', dj: 8, distancia: '3m', acao: 'Ação tática', anormalidade: 'Nenhuma.' },
    { id: 'passe_alto', nome: 'Passe alto', pericia: 'posicionamento', dj: '20 + 2 por alvo no caminho', distancia: 'DdP', acao: 'Ação tática', anormalidade: 'Não é interceptável.' },
    { id: 'passe_antecipado', nome: 'Passe antecipado', pericia: 'momento', dj: 16, distancia: 'DdP', acao: 'Ação tática', anormalidade: 'Todos em 3 m do final do passe avançam até ele como reação e podem reagir a ele; não precisa de alvo. [Reação] Se mais de um jogador quiser dominar o passe, quem tiver o maior resultado ganha a posse.' },
  ],
  dribles: [
    { id: 'roubo', nome: 'Roubo', pericia: 'agilidade', dj: 'J vs J', distancia: 'Adjacente', acao: 'Ação tática OU reação (se o alvo gastar fôlego ao lado)', anormalidade: 'Se ganhar, recebe a posse e recupera a ação tática.' },
    { id: 'jogo_de_corpo', nome: 'Jogo de corpo', pericia: 'agressividade', dj: 'J vs J', distancia: 'Adjacente', acao: 'Ação tática OU reação', anormalidade: 'Se ganhar, recebe a posse e o alvo perde os 5 fôlegos da rodada.' },
    { id: 'elastico', nome: 'Elástico', pericia: 'criatividade', dj: 'J vs J', distancia: 'Adjacente', acao: 'Reação', anormalidade: 'Se move 1 metro para a direita/esquerda e seu oponente se move 1 m para o lado oposto.' },
    { id: 'caneta', nome: 'Caneta', pericia: 'pressao', dj: 'J vs J', distancia: 'Adjacente', acao: '2 reações', anormalidade: 'Se move para trás do alvo e pode andar +1 m em seguida.' },
    { id: 'chapeu', nome: 'Chapéu', pericia: 'posse', dj: 'J vs J', distancia: 'Adjacente', acao: 'Reação', anormalidade: 'Joga a bola 2 metros e avança com ela. Alvos adjacentes trocam seus testes de desarme por interceptação [não funciona contra habilidades].' },
    { id: 'pedalada', nome: 'Pedalada', pericia: 'pressao', dj: 'J vs J', distancia: 'Adjacente', acao: 'Ação tática', anormalidade: 'Você avança rodando seus pés na frente da bola: força um teste de desarme a um alvo adjacente, avançando 3 m caso ganhe.' },
  ],
  defesa: [
    { id: 'dominio', nome: 'Domínio', pericia: 'posse', dj: 'dj do passe aliado x2 − resultado do passador (dj natural 16)', distancia: 'pessoal', acao: 'Reação', anormalidade: 'Pega a bola em posse via passe aliado.' },
    { id: 'jogo_sujo', nome: 'Jogo sujo', pericia: 'determinacao', dj: 'J vs J', distancia: 'Adjacente', acao: 'Ação tática', anormalidade: 'Determinação vs Determinação (resistência); se ganhar, o alvo recebe "lesionado" por d2+1 turnos (só o efeito acumula).' },
    { id: 'interceptacao', nome: 'Interceptação', pericia: 'instintos', dj: 'resultado do passe/chute', distancia: '1m', acao: '2 reações', anormalidade: 'Para o passe/chute no meio e toma a posse; pode aumentar a distância em +1m, mas é obrigado a fazer rebote.' },
    { id: 'marcacao', nome: 'Marcação', pericia: 'escudo', dj: 'J vs J', distancia: 'Adjacente', acao: 'Ação tática', anormalidade: 'Você segue o alvo, que fica com metade dos fôlegos e não pode fazer reações [exceto ações reativas]. Para escapar, o alvo gasta ação tática e vence Agilidade OU Músculos vs Escudo (resistência). [Reação] Só marca alvos sem a posse de bola.' },
    { id: 'analise', nome: 'Análise', pericia: 'visao_de_jogo', dj: '12+ (aumenta +1 por metro de distância do alvo)', distancia: '10m', acao: 'Ação tática', anormalidade: 'Contra oponente: +3 de bônus na próxima jogada contra ele (não acumulativo). Contra aliado: +1 vantagem na próxima jogada para com ele (não acumulativo).' },
    { id: 'trash_talk', nome: 'Trash talk', pericia: 'emocional', dj: 'J vs J', distancia: '5m', acao: 'Ação egoísta', anormalidade: 'Emocional vs Determinação (resistência); se ganhar, o alvo fica estressado por 1 rodada (acumula o efeito, não a duração).' },
    { id: 'corta_angulo', nome: 'Corta-ângulo', pericia: 'escudo', dj: 'J vs J', distancia: 'Adjacente', acao: 'Ação tática', anormalidade: 'Acompanha o alvo, que só pode agir com a perna ruim enquanto cortado; escape: Escudo vs Momento (resistência). Pode cortar o ângulo de alvos com ou sem a posse de bola.' },
  ],
  goleiro: [
    { id: 'defesa_de_goleiro', nome: 'Defesa de goleiro', pericia: 'agilidade', dj: 'chute inimigo', distancia: 'Adjacente', acao: '3 reações', anormalidade: 'Para a trajetória do chute antes que entre e toma posse; obriga um passe logo em seguida. Só na posição de goleiro.' },
    { id: 'espalmar', nome: 'Espalmar', pericia: 'instintos', dj: 'chute inimigo', distancia: 'Adjacente', acao: '2 reações', anormalidade: 'Defende e a bola volta metade da trajetória, ficando livre. Só goleiro.' },
    { id: 'erguer_base', nome: 'Erguer base', pericia: 'constancia + posicionamento ÷ 2', pericias_compostas: ['constancia', 'posicionamento'], divisor: 2, atributo: 'cognicao', dj: 10, distancia: 'pessoal', acao: 'Ação de movimento', anormalidade: 'Pode fazer defesa de goleiro/espalmar gastando 1 reação a menos; a dj aumenta +2 por turno seguido usado, e deve ser rerolada a cada início de turno.' },
  ],
  outras: [
    { id: 'investida', nome: 'Investida', pericia: null, efeito: 'investida', usa: ['agilidade'], dj: null, distancia: 'Agilidade + 1 m', acao: 'Ação tática', anormalidade: 'Avança metros iguais a Agilidade + 1, em qualquer direção.' },
    { id: 'pedir_passe', nome: 'Pedir passe', pericia: null, efeito: 'pedir_passe', dj: null, distancia: '—', acao: 'Ação egoísta', anormalidade: 'O aliado com a posse pode passar para você gastando 1 reação. [Reação]' },
    { id: 'descansar', nome: 'Descansar', pericia: null, efeito: 'descansar', usa: ['constancia'], dj: null, distancia: '—', acao: 'Ação tática + ação de movimento + reação', anormalidade: 'Retira PdE iguais a 1 + (Constância ÷ 2, arredondado para cima).' },
    { id: 'levantar_bola', nome: 'Levantar bola', pericia: null, efeito: 'levantar_bola', custoFolego: 3, dj: null, distancia: '1m', acao: '3 fôlegos', anormalidade: 'Joga a bola 1m em qualquer direção, avança até ela e faz voleio/cabeceio/domínio mesmo sem receber passe. Se a bola for interceptada, você faz um teste de Especialização contra.' },
    {
      id: 'cabeceio', nome: 'Cabeceio', pericia: null, dj: 'variável', distancia: 'Adjacente', acao: 'Reação',
      anormalidade: 'Duas formas, perícia Agilidade nas duas. Ofensivo: no lugar de um voleio, com 1 desvantagem e −3 m na DdC; o goleiro só pode espalmar. Defensivo: no lugar de uma interceptação, com −3 de bônus e sem aumentar a distância com rebote; se interceptar, passe curto com +3 de bônus para o aliado mais próximo, feito com a mesma perícia e atributo do teste (Agilidade/Destreza), não com Momento (sem aliado próximo, rebote de cabeceio obrigatório).',
      variantes: [
        { id: 'ofensivo', nome: 'Ofensivo', pericia: 'agilidade', atributo: 'destreza', desvantagens: 1, bonus: 0, nota: 'Cabeceio ofensivo (no lugar de um voleio): 1 desvantagem e −3 m na DdC; o goleiro só pode espalmar.' },
        { id: 'defensivo', nome: 'Defensivo', pericia: 'agilidade', atributo: 'destreza', desvantagens: 0, bonus: -3, nota: 'Cabeceio defensivo (no lugar de uma interceptação): −3 de bônus, sem aumentar a distância com rebote. Se interceptar: passe curto com +3 de bônus para o aliado mais próximo, feito com a mesma perícia e atributo do teste (Agilidade/Destreza), não com Momento (sem aliado, rebote de cabeceio obrigatório).' },
      ],
    },
    {
      id: 'devorar', nome: 'Devorar', pericia: null, dj: 'J vs J', distancia: 'variável', acao: 'variável',
      anormalidade: 'Só contra aliados: rouba o protagonismo (Consumir + perícia do método ÷ 2). Ao devorar: você recebe "ego alto" e o alvo "ego ferido" por Ego × 2 turnos (acumulam em turnos e em quantidade). Se falhar, quem fica com ego ferido por Ego × 2 turnos é você.',
      variantes: [
        { id: 'interceptacao', nome: 'Interceptação', pericias_compostas: ['consumir', 'instintos'], divisor: 2, atributo: 'ego', nota: 'Devorar por interceptação: chute/passe de um aliado, 1 m (+1 m com rebote). Você devora o receptor do passe, não o passador.' },
        { id: 'roubo', nome: 'Roubo / Jogo de corpo', pericias_compostas: ['consumir', 'agilidade'], divisor: 2, atributo: 'ego', nota: 'Devorar por roubo/jogo de corpo: aliado com a posse, adjacente.' },
        { id: 'nao_passar', nome: 'Não passar', pericia: 'consumir', atributo: 'ego', ganhaPde: 1, nota: 'Devorar por não passar: ao pedirem passe, você não passa e recebe +1 PdE; teste de Consumir vs Determinação do alvo.' },
        { id: 'trash_talk', nome: 'Trash talk', pericias_compostas: ['consumir', 'emocional'], divisor: 2, atributo: 'ego', nota: 'Devorar por trash talk: distância 5 m.' },
      ],
    },
  ],
};