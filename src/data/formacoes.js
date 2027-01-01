// Fórmula do Ego — Formações de time (livro). Cada formação tem uma habilidade de capitão e condições para valer.
// As posições usam os mesmos ids do campo do mestre: goleiro, zaga, lateral, meio, ataque.
//
// Condições (tipo):
//   capitao — o capitão precisa estar nessa posição (pos omitido = qualquer posição)
//   exato   — exatamente n jogadores na posição ("possuir apenas 1 atacante")
//   minimo  — pelo menos n jogadores na posição
//   ego     — exatamente n jogadores com o atributo Ego igual ou maior que min

export const NOME_POSICAO = { goleiro: 'goleiro', zaga: 'zagueiro', lateral: 'lateral', meio: 'meio-campo', ataque: 'atacante' };
export const PLURAL_POSICAO = { goleiro: 'goleiros', zaga: 'zagueiros', lateral: 'laterais', meio: 'meio-campos', ataque: 'atacantes' };

export const FORMACOES = [
  {
    id: 'berserk', nome: 'Berserk', cor: [251, 191, 36], frase: '“...Time avançando e a torcida “oh mamma mia!”',
    capitao: { nome: 'Horda', quando: 'Durante o turno do capitão', texto: 'Com a ativação, por 1 rodada: passes para o atacante do time são garantidos; e o atacante tem +1 vantagem em Potência por aliado dentro do mesmo setor dele.' },
    condicoes: [{ tipo: 'capitao', pos: 'ataque' }, { tipo: 'exato', pos: 'ataque', n: 1 }, { tipo: 'minimo', pos: 'zaga', n: 2 }],
  },
  {
    id: 'britania', nome: 'Britânia', cor: [220, 38, 38], frase: '“Jogador sem vida e sem ego é somente um boneco!”',
    capitao: { nome: 'Eu serei seu cavaleiro', quando: 'Quando um aliado ficar com a posse de bola por mais de 4 turnos', texto: 'O capitão pode ativar: o aliado ganha ego quebrado e todo o time [exceto ele] recebe inspirado por 1 rodada e pode dar uma investida em qualquer direção.' },
    condicoes: [{ tipo: 'capitao', pos: 'lateral' }, { tipo: 'ego', n: 1, min: 3 }, { tipo: 'minimo', pos: 'lateral', n: 2 }],
  },
  {
    id: 'azure', nome: 'Azure', cor: [59, 130, 246], frase: '“Pra descobrir quem vai mudar o país estou criando egos que sentem fome por gol”',
    capitao: { nome: 'Na base do egoísmo', quando: 'Ao estarem perdendo por 1 gol de diferença, no turno do capitão', texto: 'Com a ativação, durante 1 rodada todos os aliados recebem +3 de bônus em qualquer teste por turno em que o time estiver com a posse de bola.' },
    condicoes: [{ tipo: 'capitao', pos: 'ataque' }, { tipo: 'exato', pos: 'meio', n: 1 }, { tipo: 'minimo', pos: 'ataque', n: 2 }],
  },
  {
    id: 'coelho', nome: 'Coelho', cor: [244, 114, 182], frase: '“No meio do campo um maestro egoísta, devorando seus egos de forma linda”',
    capitao: { nome: 'O futebol japonês', quando: 'Durante o turno do capitão', texto: 'Com a ativação, por 1 rodada, estar no meio de campo aliado concede: reações ilimitadas e +1 m de interceptação adicional.' },
    condicoes: [{ tipo: 'capitao', pos: 'zaga' }, { tipo: 'exato', pos: 'meio', n: 1 }, { tipo: 'minimo', pos: 'zaga', n: 2 }],
  },
  {
    id: 'adepta', nome: 'Adepta', cor: [96, 110, 255], frase: '“Allez! Allez! Perguntam quem é que ganha... Allez! Allez! Claro é a seleção da França!”',
    capitao: { nome: 'Lei da sobrevivência', quando: 'Durante o turno do capitão', texto: 'Com a ativação, para cada aliado dentro do setor da posição do capitão, o time inteiro recebe 1x inspirado por 1 rodada.' },
    condicoes: [{ tipo: 'capitao', pos: 'meio' }, { tipo: 'minimo', pos: 'meio', n: 2 }, { tipo: 'exato', pos: 'ataque', n: 1 }],
  },
  {
    id: 'imperio', nome: 'Império', cor: [202, 138, 4], frase: '“Se querem força tão no time certo, fracos não tolero, esse é meu critério”',
    capitao: { nome: 'Caçada à coroa', quando: 'Durante o turno do capitão', texto: 'Com a ativação, o aliado que marcar um gol [exceto o capitão] numa janela de 2 rodadas recebe ego inflado e inspirado por 2 rodadas depois do gol.' },
    condicoes: [{ tipo: 'capitao' }, { tipo: 'minimo', pos: 'ataque', n: 2 }, { tipo: 'exato', pos: 'zaga', n: 1 }],
  },
];

export const buscarFormacao = (id) => FORMACOES.find((f) => f.id === id) || null;

/**
 * Confere as condições da formação para um time.
 * jogadores: [{ id, pos, ego }] (quem está no time, já com a posição que o mestre escolheu); capitaoId pode ser vazio.
 * Devolve [{ texto, ok }] — ok = null quando ainda falta escolher o capitão.
 */
export function avaliarFormacao(formacao, jogadores, capitaoId) {
  if (!formacao) return [];
  const conta = (pos) => jogadores.filter((j) => j.pos === pos).length;
  return formacao.condicoes.map((c) => {
    if (c.tipo === 'capitao') {
      const cap = jogadores.find((j) => j.id === capitaoId);
      const texto = c.pos ? `O capitão deve ser um ${NOME_POSICAO[c.pos]}` : 'O capitão pode ser de qualquer posição';
      return { texto, ok: !c.pos ? (cap ? true : null) : (cap ? cap.pos === c.pos : null) };
    }
    if (c.tipo === 'exato') return { texto: `Possuir apenas ${c.n} ${c.n === 1 ? NOME_POSICAO[c.pos] : PLURAL_POSICAO[c.pos]}`, ok: conta(c.pos) === c.n };
    if (c.tipo === 'minimo') return { texto: `Possuir ao menos ${c.n} ${c.n === 1 ? NOME_POSICAO[c.pos] : PLURAL_POSICAO[c.pos]}`, ok: conta(c.pos) >= c.n };
    const qtd = jogadores.filter((j) => (j.ego ?? -1) >= c.min).length;
    return { texto: `Possuir apenas ${c.n} jogador com o atributo Ego [+${c.min}] ou maior`, ok: qtd === c.n };
  });
}
