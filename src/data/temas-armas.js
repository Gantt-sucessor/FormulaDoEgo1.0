// Fórmula do Ego — tema visual de cada arma.
// cor: "r, g, b" · forma: o que cai/sobe/flutua · mov: 'cai' | 'sobe' | 'flutua' | 'corta' (riscos de velocidade)
// mov 'orbita': números girando ao redor do site (sem forma/imagem).
// monstro também aceita: cadaSegundos: [min, max] (pausa entre aparições), duracaoSegundos: [min, max] (tempo na tela), opacidade (0 a 1).
// raios aceita true ou { cadaSegundos: [min, max] }.
// raios: true (opcional): raios pretos de contorno colorido caindo do alto de tempos em tempos.
// monstro: { imagem } (opcional): figura grande que aparece e some ao fundo, de tempos em tempos.
// imagem (opcional): peça em PNG transparente usada no lugar do desenho (public/assets/temas/).
// Formas disponíveis: puzzle, hex, brasa, risco, orbe, losango, engrenagem, folha, estrela, floco, nota, caco,
//                     pena, cruz, tijolo, quadrado, shuriken.

export const TEMAS_ARMAS = {
  indomito_mutavel: { cor: [59, 130, 246], forma: 'puzzle', mov: 'cai', imagem: '/assets/temas/luck.png' },
  // Números de Fibonacci girando em espiral pelo site, aparecendo e sumindo, em rosa neon.
  regente_inefavel: { cor: [255, 70, 180], mov: 'orbita' },
  // Bachira: fumaça âmbar subindo e o monstro aparecendo e sumindo ao fundo (recorte em public/assets/temas/).
  abelha_anarquica: { cor: [214, 140, 50], forma: 'fumaca', mov: 'sobe', monstro: { imagem: '/assets/temas/bachira-monstro-2.png', cadaSegundos: [4, 10], duracaoSegundos: [7, 10.5], opacidade: 0.55 } },
  // Barou: raios pretos com contorno vermelho caindo do alto, brasas e o leão rugindo ao fundo.
  tirano_atroz: { cor: [225, 30, 45], forma: 'brasa', mov: 'sobe', raios: { cadaSegundos: [2, 5] }, monstro: { imagem: '/assets/temas/tirano-leao-2.png', cadaSegundos: [4, 10], duracaoSegundos: [7, 10.5], opacidade: 0.75 } },
  // Os temas das outras armas serão adicionados aos poucos, uma linha por arma.
};

export const temaDaArma = (armaId) => TEMAS_ARMAS[armaId] || null;
