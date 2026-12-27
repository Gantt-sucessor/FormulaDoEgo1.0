// Fórmula do Ego — tema visual de cada arma.
// cor: "r, g, b" · forma: o que cai/sobe/flutua · mov: 'cai' | 'sobe' | 'flutua' | 'corta' (riscos de velocidade)
// mov 'orbita': números girando ao redor do site (sem forma/imagem).
// monstro também aceita: cadaSegundos: [min, max] (pausa entre aparições), duracaoSegundos: [min, max] (tempo na tela), opacidade (0 a 1).
// raios aceita true ou { cadaSegundos: [min, max] }.
// texto: '44°' (opcional, com mov 'cai'): texto caindo no lugar das peças; fonte: '800 italic {s}px Impact' ({s} = tamanho).
// forma 'carta': ases de baralho girando · correntes: true (opcional): correntes balançando nas bordas da tela.
// radar: true (opcional): radar girando ao fundo (anéis, feixe e pontinhos que acendem quando o feixe passa).
// espadas: true ou { cadaSegundos: [min, max] } (opcional): uma espada cai do alto e se crava no chão, vibra e some.
// planeta: true (opcional): planeta em órbita elíptica com um satélite e a bola trocando passes (uma-dois) entre eles.
// rastros: true ou { cadaSegundos: [min, max] } (opcional): riscos de velocidade que cruzam a tela de lado a lado.
// trem: true ou { cadaSegundos: [min, max] } (opcional): um trem-bala (silhueta com janelas) cruza a tela em alta velocidade.
// equalizador: true (opcional): barras de equalizador pulsando no ritmo (~100 bpm) na parte de baixo da tela.
// correntesOrbita: true (opcional): duas correntes em volta da tela, girando em órbita (elos de frente e de lado).
// figura: { imagem, tam, pivo, centro, voltaSegundos, opacidade } (opcional): figura grande girando devagar em volta de um ponto (tubarão, floco gigante).
// espadas também aceita imagem: '/assets/temas/espada-3.png' (PNG com a ponta no meio da borda de baixo; sem fundo).
// monstro.tamanho: [min, max] (opcional): altura da figura em fração da altura da tela (padrão [0.6, 0.9]).
// cor2: [r, g, b] (opcional): segunda cor; metade das peças usa cada uma (ex.: verde e roxo).
// serpentes: true ou { cadaSegundos } (opcional): uma cobra desenhada no código atravessa a tela deslizando (verde com losangos roxos; usa cor2).
// maos: { imagem, opacidade } (opcional): a mesma imagem de mão, espelhada, nos dois cantos de cima. imagemReta: true: a imagem das peças cai em pé. ondas: true (opcional): ondas de água (anéis) se abrindo.
// engrenagens: true (opcional): dois trens de engrenagens grandes e engrenadas girando nos cantos da tela.
// circulos: true (opcional): círculos mágicos (anéis, runas e pentagrama) surgem no chão, giram e somem. Formas novas: fogofatuo, diabrete.
// rosas: true ou { max, cadaSegundos } (opcional): ramos de rosas com caule, espinhos e folhas crescendo pelas bordas e as rosas desabrochando.
// camaleao: { imagens: [...criaturas], objetos: [...] ('proc:puzzle', 'proc:numeros', 'proc:carta'… desenhados no código, ou PNG), cadaSegundos, duracaoSegundos, opacidade, tamanho } (opcional): a cada aparição, a aura de uma imagem diferente, tingida de rosa: metade sólida e metade só em linhas (grade).
// semPecas: true (opcional): tira as peças caindo (fica só o monstro/efeitos).
// raios: true (opcional): raios pretos de contorno colorido caindo do alto de tempos em tempos.
// monstro: { imagem } (opcional): figura grande que aparece e some ao fundo, de tempos em tempos.
// imagem (opcional): peça em PNG transparente usada no lugar do desenho (public/assets/temas/).
// Formas disponíveis: puzzle, hex, brasa, risco, orbe, losango, engrenagem, folha, estrela, floco, nota, caco,
//                     pena, cruz, tijolo, quadrado, shuriken, caveira, carta, olho, pata, respingo.

export const TEMAS_ARMAS = {
  indomito_mutavel: { cor: [59, 130, 246], forma: 'puzzle', mov: 'cai', imagem: '/assets/temas/luck.png' },
  // Números de Fibonacci girando em espiral pelo site, aparecendo e sumindo, em rosa neon.
  regente_inefavel: { cor: [255, 70, 180], mov: 'orbita' },
  // Soberano Virtuoso: ramos de rosas azuis (caule com espinhos, folhas e rosas desabrochando) crescendo pelas bordas, em azul vivo (as rosas já nascem abertas).
  soberano_virtuoso: { cor: [35, 120, 255], semPecas: true, rosas: { max: 9, cadaSegundos: [1.2, 2.8] } },
  // Bachira: fumaça âmbar subindo e o monstro aparecendo e sumindo ao fundo (recorte em public/assets/temas/).
  abelha_anarquica: { cor: [214, 140, 50], forma: 'fumaca', mov: 'sobe', monstro: { imagem: '/assets/temas/bachira-monstro-2.png', cadaSegundos: [4, 10], duracaoSegundos: [7, 10.5], opacidade: 0.55 } },
  // Barou: raios pretos com contorno vermelho caindo do alto, brasas e o leão rugindo ao fundo.
  tirano_atroz: { cor: [225, 30, 45], forma: 'brasa', mov: 'sobe', raios: { cadaSegundos: [2, 5] }, monstro: { imagem: '/assets/temas/tirano-leao-3.png', cadaSegundos: [4, 10], duracaoSegundos: [7, 10.5], opacidade: 0.75 } },
  // Chigiri: "44°" em rosa magenta caindo (o ângulo da zona dourada dele) e a pantera surgindo ao fundo.
  felino_celere: { cor: [255, 45, 200], mov: 'cai', texto: '44°', fonte: '800 italic {s}px "Barlow Condensed", Impact, sans-serif', monstro: { imagem: '/assets/temas/felino-pantera.png', cadaSegundos: [5, 12], duracaoSegundos: [6, 9], opacidade: 0.7 } },
  // Nagi: caveirinhas azul-ciano subindo devagar (almas) e a caveira da aura dele surgindo ao fundo.
  espectro_inanime: { cor: [70, 200, 235], forma: 'caveira', mov: 'sobe', monstro: { imagem: '/assets/temas/espectro-caveira-3.png', cadaSegundos: [5, 12], duracaoSegundos: [6, 9], opacidade: 0.7 } },
  // Kunigami: cartas de baralho (ases) caindo e girando, e correntes balançando pelas bordas, em vermelho-alaranjado de coringa.
  carrasco_sintetico: { cor: [232, 92, 38], forma: 'carta', mov: 'cai', correntes: true },
  // Isagi (Arauto Vigilante): radar de torre de vigia varrendo a tela com pontinhos que acendem ao ser "vistos", e fagulhas verdes caindo.
  arauto_vigilante: { cor: [40, 225, 190], forma: 'brasa', mov: 'cai', radar: true },
  // Vândalo Duelista: respingos de tinta (grafite de rua) caindo em laranja claro e, de tempos em tempos, uma espada (imagem) que cai e se crava no chão.
  vandalo_duelista: { cor: [255, 175, 85], forma: 'respingo', mov: 'cai', espadas: { cadaSegundos: [4, 9], imagem: '/assets/temas/espada-3.png' } },
  // Esqualo Sideral (Kurona): um cardume de tubarões rosa e roxos circulando o planeta rosa (que anda na sua órbita) junto com um satélite roxo; a bola faz "uma-dois" entre os dois. Estrelas ao fundo.
  esqualo_sideral: { cor: [236, 72, 200], forma: 'brasa', mov: 'flutua', planeta: { tubarao: '/assets/temas/tubarao.png' } },
  // Karasu (Corvo Pejorativo): penas roxas caindo e balançando, e o corvo da aura dele surgindo ao fundo.
  corvo_pejorativo: { cor: [150, 85, 240], mov: 'cai', imagem: '/assets/temas/pena-roxa.png', monstro: { imagem: '/assets/temas/corvo-corvo.png', cadaSegundos: [5, 12], duracaoSegundos: [6, 9], opacidade: 0.7 } },
  // Eita (Shinobi Absconso): shurikens verdes girando e caindo; de vez em quando um rastro de velocidade cruza a tela (ele "rouba gols das sombras").
  shinobi_absconso: { cor: [90, 235, 45], forma: 'shuriken', mov: 'cai', rastros: { cadaSegundos: [3, 7] } },
  // Trem Sônico: riscos de velocidade cinza claro e, de tempos em tempos, um trem-bala passa disparado pela tela.
  trem_sonico: { cor: [205, 210, 222], forma: 'risco', mov: 'corta', trem: { cadaSegundos: [6, 12] } },
  // Sadista Frígido: flocos de neve azul-gelo caindo e balançando devagar, com um floco gigante girando bem devagar no meio.
  sadista_frigido: { cor: [80, 175, 255], forma: 'floco', mov: 'cai', figura: { imagem: '/assets/temas/floco-grande.png', tam: 0.8, voltaSegundos: 160, opacidade: 0.25 } },
  // Ritmista Limítrofe (breakdance): notas musicais subindo e um equalizador pulsando no batimento no pé da tela.
  ritmista_limitrofe: { cor: [255, 205, 45], forma: 'nota', mov: 'sobe', equalizador: true },
  // Igarashi (Devoto Iluminado): correntes pálidas girando em órbita pela tela como no mangá, correntes penduradas nas bordas e faíscas de luz subindo.
  devoto_iluminado: { cor: [235, 218, 160], forma: 'brasa', mov: 'sobe', correntes: true, correntesOrbita: true },
  // Shidou (Ímpio Lascivo): brasas rosas subindo e os dois dragões (cabeça e corpo) surgindo bem grandes ao fundo.
  impio_lascivo: { cor: [245, 70, 185], forma: 'brasa', mov: 'sobe', monstro: { imagem: '/assets/temas/impio-dragao.png', cadaSegundos: [5, 12], duracaoSegundos: [6, 9], opacidade: 0.6, tamanho: [0.95, 1.25] } },
  // Amálgamo Lúgubre: verde escuro, olhos soltos flutuando e piscando e o emaranhado de bocas e olhos surgindo ao fundo, sem forma.
  amalgamo_lugubre: { cor: [40, 170, 90], forma: 'olho', mov: 'flutua', monstro: { imagem: '/assets/temas/amalgamo-bocas.png', cadaSegundos: [4, 9], duracaoSegundos: [7, 11], opacidade: 0.75, tamanho: [0.8, 1.1] } },
  // Hiena Impertinente: pegadas de pata laranja (PNG sem fundo) caindo pela ficha e a hiena surgindo ao fundo.
  hiena_impertinente: { cor: [238, 125, 35], forma: 'pata', mov: 'cai', imagem: '/assets/temas/pata.png', monstro: { imagem: '/assets/temas/hiena.png', cadaSegundos: [5, 12], duracaoSegundos: [6, 9], opacidade: 0.6, tamanho: [0.7, 1] } },
  // Serpente Sentinela: a serpente da imagem (verde e roxa) surgindo ao fundo e, de tempos em tempos, uma cobra que atravessa a tela deslizando (como o trem).
  serpente_sentinela: { cor: [95, 225, 110], cor2: [175, 95, 255], semPecas: true, serpentes: { cadaSegundos: [5, 10] }, monstro: { imagem: '/assets/temas/serpente-cabeca.png', cadaSegundos: [1.5, 4], duracaoSegundos: [5, 8], opacidade: 0.65, tamanho: [0.28, 0.42] } },
  // Bruxo Dissidente: fogos-fátuos rosa e roxos voando e círculos mágicos surgindo no chão.
  bruxo_dissidente: { cor: [238, 72, 205], cor2: [150, 95, 255], forma: 'fogofatuo', mov: 'flutua', circulos: true },
  // Diabrete Arruaceiro: diabretes amarelos (cabeça com chifres) flutuando e o demoniozinho da imagem surgindo ao fundo.
  diabrete_arruaceiro: { cor: [255, 214, 40], mov: 'cai', imagem: '/assets/temas/diabrete-icone.png', imagemReta: true, monstro: { imagem: '/assets/temas/diabrete.png', cadaSegundos: [4, 10], duracaoSegundos: [6, 9], opacidade: 0.65, tamanho: [0.5, 0.75] } },
  // Nêmesis Cadavérico: fumaça roxa de zumbi subindo e as bocas-fantasma defeituosas da aura dele surgindo ao fundo.
  nemesis_cadaverico: { cor: [170, 82, 235], forma: 'fumaca', mov: 'sobe', monstro: { imagem: '/assets/temas/nemesis-bocas.png', cadaSegundos: [3, 8], duracaoSegundos: [6, 9], opacidade: 0.75, tamanho: [0.6, 0.9] } },
  // Autômato Cético: engrenagens grandes engrenadas girando nos cantos, engrenagens pequenas caindo e o olho mecânico surgindo ao fundo.
  automata_cetico: { cor: [222, 188, 105], forma: 'engrenagem', mov: 'cai', engrenagens: true, monstro: { imagem: '/assets/temas/automata-olho.png', cadaSegundos: [5, 11], duracaoSegundos: [6, 9], opacidade: 0.6, tamanho: [0.55, 0.8] } },
  // Autoridade Lúgubre: controle e calma em ciano e água: gotas (PNG) caindo, ondas se abrindo, duas mãos de marionete (a mesma imagem espelhada) nos cantos de cima e a aura de água dele ao fundo.
  autoridade_lugubre: { cor: [60, 215, 235], mov: 'cai', imagem: '/assets/temas/gota.png', imagemReta: true, maos: { imagem: '/assets/temas/mao-marionete.png', opacidade: 0.5 }, ondas: true, monstro: { imagem: '/assets/temas/autoridade-aura.png', cadaSegundos: [4, 9], duracaoSegundos: [7, 10], opacidade: 0.65, tamanho: [0.6, 0.9] } },
  // Emissário Áureo: só a fênix de chamas verdes surgindo ao fundo (sem peças caindo); a cabeça foi reforçada para aparecer bem.
  emissario_aureo: { cor: [70, 225, 130], mov: 'cai', imagem: '/assets/temas/pena-verde.png', monstro: { imagem: '/assets/temas/fenix.png', cadaSegundos: [4, 9], duracaoSegundos: [7, 10], opacidade: 0.7, tamanho: [0.6, 0.9] } },
  // Reo (Camaleão Mimético): estilhaços rosa flutuando e, a cada tempo, a aura de outra classe aparece — metade em rosa sólido, metade só em linhas (grade vertical e horizontal).
  camaleao_mimetico: { cor: [232, 92, 245], forma: 'losango', mov: 'flutua', camaleao: { imagens: ['/assets/temas/bachira-monstro-2.png', '/assets/temas/tirano-leao-3.png', '/assets/temas/espectro-caveira-3.png', '/assets/temas/felino-pantera.png', '/assets/temas/corvo-corvo.png', '/assets/temas/tubarao.png', '/assets/temas/impio-dragao.png', '/assets/temas/hiena.png', '/assets/temas/serpente-cabeca.png', '/assets/temas/fenix.png', '/assets/temas/amalgamo-bocas.png', '/assets/temas/nemesis-bocas.png', '/assets/temas/automata-olho.png', '/assets/temas/autoridade-aura.png', '/assets/temas/diabrete.png'], objetos: ['/assets/temas/luck.png', 'proc:puzzle', 'proc:numeros', 'proc:carta', 'proc:radar', 'proc:shuriken', 'proc:engrenagem', 'proc:nota', 'proc:circulo', 'proc:planeta', 'proc:trem', 'proc:corrente', 'proc:rosa', 'proc:fogofatuo', '/assets/temas/espada-3.png', '/assets/temas/floco-grande.png', '/assets/temas/pena-roxa.png', '/assets/temas/pata.png', '/assets/temas/gota.png', '/assets/temas/mao-marionete.png'], cadaSegundos: [0.5, 2], duracaoSegundos: [7, 10], opacidade: 0.9, tamanho: [0.65, 0.95] } },
  // Os temas das outras armas serão adicionados aos poucos, uma linha por arma.
};

export const temaDaArma = (armaId) => TEMAS_ARMAS[armaId] || null;
