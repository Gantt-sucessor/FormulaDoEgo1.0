// Fórmula do Ego — tema visual de cada arma.
// cor: "r, g, b" · forma: o que cai/sobe/flutua · mov: 'cai' | 'sobe' | 'flutua' | 'corta' (riscos de velocidade)
// mov 'orbita': números girando ao redor do site (sem forma/imagem).
// imagem (opcional): peça em PNG transparente usada no lugar do desenho (public/assets/temas/).
// Formas disponíveis: puzzle, hex, brasa, risco, orbe, losango, engrenagem, folha, estrela, floco, nota, caco,
//                     pena, cruz, tijolo, quadrado, shuriken.

export const TEMAS_ARMAS = {
  indomito_mutavel: { cor: [59, 130, 246], forma: 'puzzle', mov: 'cai', imagem: '/assets/temas/luck.png' },
  // Números de Fibonacci girando em espiral pelo site, aparecendo e sumindo, em rosa neon.
  regente_inefavel: { cor: [255, 70, 180], mov: 'orbita' },
  // Os temas das outras armas serão adicionados aos poucos, uma linha por arma.
};

export const temaDaArma = (armaId) => TEMAS_ARMAS[armaId] || null;
