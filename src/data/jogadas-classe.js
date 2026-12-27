// Fórmula do Ego — contas das jogadas exclusivas de cada classe (a "jogada" que a arma desbloqueia).
// A jogada em si (perícia, atributo, Dj, ação) está na arma; aqui ficam as perguntas antes de rolar e as contas
// que antes o jogador fazia na mão: Dj variável, desvantagens, fôlego gasto e lembretes do que acontece se ganhar.
//   pergunta: { tipo: 'numero' | 'escolha', rotulo, min?, padrao?, opcoes?: [{ rotulo, valor }] }
//   aplicar(f, resposta) → { notas?, vantagens?, desvantagens?, bonus?, custoFolego? }

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

export const MECANICA_CLASSE = {
  // Espectro Inânime
  dominio_acrobatico: {
    pergunta: { tipo: 'numero', rotulo: 'Oponentes em 3x3 m', min: 0, padrao: 0 },
    aplicar: (f, n) => ({
      notas: [
        `Dj ${20 + n} (20 + ${plural(n, 'oponente', 'oponentes')} em 3x3 m).`,
        'Só em passe aliado/levantar bola. Se ganhar: fica no ar por 2 turnos e pode fazer um voleio que dá confuso em quem tentar interceptá-lo.',
      ],
    }),
  },
  // Vândalo Duelista
  corte: {
    aplicar: () => ({
      custoFolego: 1,
      notas: ['Gasta 1 fôlego. J vs J: se ganhar, avança 2 m em qualquer direção e o driblado fica caído por 1 turno. Ignora os malefícios de perna ruim quando não flanqueado.'],
    }),
  },
  // Astro Inabalável
  motivar: {
    pergunta: { tipo: 'numero', rotulo: 'Efeitos negativos acumulados do aliado alvo', min: 0, padrao: 0 },
    aplicar: (f, n) => {
      const det = f.pericias?.determinacao || 0;
      return {
        notas: [
          `Dj ${15 + 3 * n} (15 + 3 × ${n} efeito${n === 1 ? '' : 's'} negativo${n === 1 ? '' : 's'}). Alcance 8 m.`,
          `Se ganhar: o aliado recebe inspirado e retira 1 efeito negativo por turno durante ${det} turnos (Determinação ${det}); acumulável.`,
        ],
      };
    },
  },
  // Sadista Frígido
  passe_sadico: {
    aplicar: () => ({
      notas: [
        'Dj 20. Distância: DdP + 2 m (e mais 2 m se você estiver flanqueado).',
        'O receptor tem 1 desvantagem em dominar a bola, mas se recepcionar recebe adrenalina por 3 turnos.',
      ],
    }),
  },
  // Ímpio Lascivo
  bicicleta: {
    pergunta: {
      tipo: 'escolha', rotulo: 'Você está no ar?',
      opcoes: [{ rotulo: 'No ar', valor: 1 }, { rotulo: 'Fora do ar (2 desvantagens)', valor: 0 }],
      padrao: (f) => ((f.efeitos || []).some((e) => e.id === 'no_ar') ? 1 : 0),
    },
    aplicar: (f, noAr) => ({
      desvantagens: noAr ? 0 : 2,
      notas: [
        'Só como reação a um passe aliado. Distância: DdC − 3 m. Quem quiser parar a bicicleta gasta +1 reação.',
        noAr ? 'No ar: sem desvantagem.' : 'Fora do ar: 2 desvantagens aplicadas.',
      ],
    }),
  },
  // Soberano Virtuoso
  impacto: {
    pergunta: { tipo: 'numero', rotulo: 'Metros que o chute vai percorrer', min: 0, padrao: 3 },
    aplicar: (f, m) => {
      const pen = Math.max(0, m - 2);
      return {
        notas: [`Chute de ${m} m: interceptadores têm −${pen} de bônus (−1 acumulativo por metro a partir do 3º).`],
      };
    },
  },
  // Emissário Áureo
  jiu_jitsu: {
    aplicar: () => ({
      notas: ['Usada no lugar de dribles (J vs J). Se ganhar: pode fazer um passe para um aliado e o roubador fica caído por 1 turno.'],
    }),
  },
};
