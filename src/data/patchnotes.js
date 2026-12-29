// Fórmula do Ego — Patch notes (aparecem no botão "Novidades" do topo do site).
//
// COMO ATUALIZAR: a cada atualização publicada, adicione uma entrada NO COMEÇO da lista PATCHES.
//   id      — único e estável (ex.: '2026-12-06-suplemento'); é ele que marca "já vi" no navegador.
//   versao  — número exibido (ex.: '2.6')
//   data    — 'AAAA-MM-DD'
//   titulo  — resumo curto
//   itens   — [{ tipo: 'novo' | 'melhoria' | 'correcao', texto: '...' }]

export const TIPOS_PATCH = {
  novo: { rotulo: 'Novo', cor: 'text-ok border-ok/50' },
  melhoria: { rotulo: 'Melhoria', cor: 'text-placar border-placar/50' },
  correcao: { rotulo: 'Correção', cor: 'text-laranja border-laranja/50' },
};

export const PATCHES = [
  {
    id: '2026-12-23-apice-da-mente',
    versao: '2.17',
    data: '2026-12-23',
    titulo: 'Novo suplemento: Ápice da Mente',
    itens: [
      { tipo: 'novo', texto: 'Suplemento Ápice da Mente (kuromi_heart), com botão próprio na ficha: ative para liberar as armas Autoridade Lúgubre e Emissário Áureo, as habilidades modulares e as 6 formações de time.' },
      { tipo: 'novo', texto: 'Emissário Áureo traz a jogada Jiu-jitsu. Autoridade Lúgubre usa fios (Show de marionetes). O mestre precisa habilitar o suplemento na mesa.' },
    ],
  },
  {
    id: '2026-12-21-livro-1-1',
    versao: '2.16',
    data: '2026-12-21',
    titulo: 'Livro 1.1: regras e classes atualizadas',
    itens: [
      { tipo: 'novo', texto: 'Nova classe Hiena Impertinente (Degustar os restos, Esse é o meu momento!, Contato forçado, Último recurso, Adapt or die).' },
      { tipo: 'melhoria', texto: 'Soberano Virtuoso agora tem a jogada Impacto e as habilidades Efeito Magnus, Execução, Com licença! e You’re f#cking blind.' },
      { tipo: 'melhoria', texto: 'Nêmesis Cadavérico: IT’S MINE NOW!, Impact cancelado e YO BRO! reescritos. Arauto, Vândalo, Muralha, Serpente, Guardião, Devoto, Tirano e outras classes com números e textos ajustados.' },
      { tipo: 'melhoria', texto: 'Cabeceio usa a perícia Agilidade nas duas formas. Chute de poder: DdC −3 m, sem diagonais. Domínio com dj natural 16. Passe antecipado com distância DdP. Marcação impede ações táticas e reações.' },
      { tipo: 'correcao', texto: 'Passe alto voltou ao livro 1.1: DJ 20 + 2 por alvo no caminho. Limite de PdE: +2 turnos de malefício por PdE acima do limite.' },
      { tipo: 'melhoria', texto: 'Lesionado (3ª vez) dá +1 PdE por jogada. Furtivo exige +1 reação do inimigo. Visões Monstruosa (Rainbow flick) e Somática (Tankar) trocadas. Trombadinha, Coringa e o talento Move it! atualizados.' },
    ],
  },
  {
    id: '2026-12-21-dribles',
    versao: '2.15',
    data: '2026-12-21',
    titulo: 'Dribles conforme o livro e Cópia 99%',
    itens: [
      { tipo: 'novo', texto: 'Quem usa um suplemento com habilidade modular na arma agora pode marcar "Abrir mão das habilidades modulares" (na aba Personagem, na seção da arma): as modulares somem e o personagem ganha os +2 Pontos de Chama da regra de quem não tem modular. Sem modular disponível, os +2 já vêm sozinhos.' },
      { tipo: 'correcao', texto: 'Marcas de despertar: faltava a marca que o personagem ganha já no nível 1. Agora são +1 nos níveis 1, 4, 5 e 8 (o limite no Fluxo já conta isso).' },
      { tipo: 'novo', texto: 'Botão "Benefícios por nível" ao lado do nível, na aba Personagem: uma telinha com o que cada nível de 1 a 8 libera (perícias, categoria, Pontos de Chama, marcas de despertar, zona dourada, fluxo, catalisador e recompensas, como na tabela do livro), destacando o seu nível e somando as suas chamas.' },
      { tipo: 'novo', texto: 'Pontos de Chama automáticos: o site soma as chamas do nível (nível 2: +2, nível 4: +1, nível 7: +2), as da categoria e +2 para quem não tem nenhuma habilidade modular, desconta as dos talentos guardados e mostra "sobram / ganhas" na barra de recursos, na ficha de leitura e na aba de Talentos. Antes o limite usava o nível do personagem como se fosse o da categoria.' },
      { tipo: 'novo', texto: 'Catalisador: dá para anotar o potencial na mão (− / +) e escrever anotações. Fluxo: dá para anotar a % de Fluxo na mão (campo com −10, −5, +5 e +10); o valor anotado vale no lugar do cálculo das marcas, e um botão volta ao cálculo.' },
      { tipo: 'correcao', texto: 'Visão Monstruosa corrigida conforme o livro: o Nível 1 é só o Rainbow flick; o Nível 2 é o benefício adicional (+2 m); o Nível 3 é a melhora (drible garantido com um alvo adjacente e 2 m → 3 m). A habilidade "Transformei minha maldição em benção!" ganhou o texto completo do livro.' },
      { tipo: 'melhoria', texto: 'A abertura com vídeo agora só toca quando a página inicial é carregada ou recarregada. Se o site travar e você recarregar dentro de uma ficha, sala ou painel do mestre, ele volta direto para onde estava, sem a introdução.' },
      { tipo: 'correcao', texto: 'Habilidades com preparação (ex.: Área de aceleração, Ninguém segura!, Brutalidade exercida): a duração e os bônus não começam mais na hora. Ao ativar aparece só "Preparando" com os turnos de preparo; quando eles acabam, o efeito entra com a duração cheia e só passa a descontar a partir do desconto seguinte (preparo de 2 turnos: o efeito entra no 2º desconto e começa a contar no 3º). Cancelar o "Preparando" cancela a habilidade.' },
      { tipo: 'correcao', texto: 'Efeitos que já tinham acabado voltavam (e efeitos novos do mestre sumiam): a ficha do jogador guardava a lista antiga e a salvava por cima. Agora a ficha aberta acompanha na hora o que o mestre muda (efeitos, PdE, fôlego, PdS e ações) e não desfaz mais.' },
      { tipo: 'melhoria', texto: 'Diabrete Arruaceiro: agora os diabinhos amarelos que caem usam a imagem enviada (sem fundo), no lugar dos desenhados no código.' },
      { tipo: 'melhoria', texto: 'Camaleão Mimético: entraram também o trem-bala, a corrente, a rosa e o fogo-fátuo, completando os símbolos de todas as classes com tema. O efeito foi otimizado (desenhos menores, montados um por vez e guardados) para não pesar.' },
      { tipo: 'melhoria', texto: 'Camaleão Mimético: agora são duas auras ao mesmo tempo, espalhadas pela tela, mais fortes e mais frequentes, passando por todas as classes sem repetir até acabar a lista. Entraram também os símbolos das outras classes: quebra-cabeça, números, carta de baralho, shuriken, engrenagem, radar, círculo mágico, planeta, espada, floco, pena, pata, gota e a mão de marionete.' },
      { tipo: 'novo', texto: 'Tema do Camaleão Mimético: estilhaços rosa flutuando e, de tempos em tempos, a aura de outra classe (leão, caveira, corvo, dragão, tubarão, serpente, fênix e mais) surge ao fundo em rosa, metade sólida e metade só em linhas verticais e horizontais, como a rede do Reo.' },
      { tipo: 'correcao', texto: 'Tanque Neurótico: os fôlegos máximos agora são calculados com a perícia Músculos (6 + Músculos) em vez de Constância, como diz a capacidade "Lunático por estamina".' },
      { tipo: 'correcao', texto: 'Ordem de iniciativa do mestre: quem está na reserva não conta mais. A iniciativa só vale para quem está em campo; ao entrar entra na ordem, e ao voltar para o banco sai dela.' },
      { tipo: 'novo', texto: 'Jogadas exclusivas de classe agora rolam sozinhas na aba Mesa, num bloco "Jogada da sua classe" (só aparece para quem tem a arma): Domínio acrobático (Espectro Inânime), Corte (Vândalo Duelista), Motivar (Astro Inabalável), Passe sádico (Sadista Frígido), Bicicleta (Ímpio Lascivo), Impacto (Soberano Virtuoso) e Jiu-jitsu (Emissário Áureo). Cada uma usa a perícia e o atributo certos e já faz as contas que antes eram na mão: Dj variável, desvantagens, fôlego gasto e o resumo do que acontece se ganhar.' },
      { tipo: 'melhoria', texto: 'Campo do mestre: as bolinhas de efeito ficaram maiores e ao passar o mouse aparece a descrição ao lado. O mestre agora aplica efeitos direto no personagem do campo (botão + ao lado do card, com duração opcional em turnos ou rodadas) e remove pela própria bolinha, sem precisar abrir a ficha.' },
      { tipo: 'novo', texto: 'Painel do mestre: os mini cards do campo agora mostram o nome do time e, ao lado, um símbolo para cada efeito do personagem (passe o mouse para ver qual é, a duração e o que faz). Também há uma caixa de ordem de iniciativa (Destreza + Momento), que se atualiza sozinha com as fichas da mesa.' },
      { tipo: 'novo', texto: 'Painel do mestre: agora tem um campo de futebol com um time em cima e outro embaixo, cada personagem como um mini card (overall, posição, arma, fôlego). O mestre escolhe, em cada card, o time e a posição (goleiro, zagueiro, lateral, meio-campo ou atacante) e o personagem vai para o lugar certo do campo, que é grande o bastante para um 4x4. Dá para renomear os times; clicar no card abre a ficha logo abaixo. Fica salvo neste aparelho.' },
      { tipo: 'melhoria', texto: 'Card do jogador: o overall agora cresce de verdade com o nível (cerca de 56 no nível 1 e acima de 80 no nível 8 numa ficha comum), em vez de ficar parado perto dos 65. Os números dos atributos também usam o nível.' },
      { tipo: 'melhoria', texto: 'Corvo Pejorativo e Emissário Áureo: agora as penas que caem usam a imagem de pena enviada (roxa no Corvo, verde no Emissário).' },
      { tipo: 'melhoria', texto: 'Temas retocados: o leão do Tirano Atroz está mais bem desenhado (rosto, olho e presas), a espada do Vândalo Duelista agora é uma imagem, o Esqualo Sideral ganhou um cardume de tubarões circulando o planeta e o Sadista Frígido um floco de neve gigante e transparente no meio.' },
      { tipo: 'melhoria', texto: 'Tema do Soberano Virtuoso: muitos ramos de rosas azuis (caule com espinhos, folhas e rosas já abertas) crescendo pelas bordas da ficha, em azul vivo, sem as bolinhas caindo.' },
      { tipo: 'novo', texto: 'Tema do Bruxo Dissidente: fogos-fátuos rosa e roxos voando e círculos mágicos surgindo, girando e sumindo no chão da ficha.' },
      { tipo: 'novo', texto: 'Tema do Diabrete Arruaceiro: diabretes amarelos flutuando e o demoniozinho da imagem surgindo ao fundo.' },
      { tipo: 'melhoria', texto: 'Vídeos dos suplementos (Cavalaria Inglesa e Ápice da Mente): agora entram com fade in suave, imagem e som subindo juntos, para ninguém se assustar ao abrir.' },
      { tipo: 'melhoria', texto: 'Serpente Sentinela: além da foto ao fundo, uma cobra verde com losangos roxos agora atravessa a tela deslizando de tempos em tempos, como o trem do Trem Sônico.' },
      { tipo: 'novo', texto: 'Tema do Emissário Áureo: a fênix de chamas verdes surgindo ao fundo de tempos em tempos, com a cabeça bem visível e sem efeitos caindo.' },
      { tipo: 'novo', texto: 'Tema da Autoridade Lúgubre: gotas ciano caindo, ondas de água se abrindo, duas mãos de marionete (direita e esquerda) nos cantos de cima com os fios descendo e a aura de água dele surgindo ao fundo.' },
      { tipo: 'novo', texto: 'Tema do Nêmesis Cadavérico: fumaça roxa de zumbi subindo e as bocas-fantasma da aura dele surgindo ao fundo.' },
      { tipo: 'novo', texto: 'Tema do Autômato Cético: engrenagens grandes e engrenadas girando nos cantos (os dentes encaixam), engrenagens pequenas caindo e o olho mecânico surgindo ao fundo.' },
      { tipo: 'novo', texto: 'Tema da Serpente Sentinela: a serpente verde e roxa surgindo menor e com frequência ao fundo da ficha.' },
      { tipo: 'novo', texto: 'Tema da Hiena Impertinente: pegadas de pata laranja (em imagem, sem fundo) caindo pela ficha e a hiena surgindo ao fundo de tempos em tempos.' },
      { tipo: 'novo', texto: 'Tema do Amálgamo Lúgubre: olhos soltos em verde escuro flutuando e o emaranhado de bocas e olhos surgindo ao fundo, sem forma definida.' },
      { tipo: 'novo', texto: 'Tema do Ímpio Lascivo: brasas rosas subindo e os dois dragões (cabeça e corpo) surgindo bem grandes ao fundo de tempos em tempos.' },
      { tipo: 'novo', texto: 'Tema do Devoto Iluminado: correntes pálidas girando em órbita pela tela, correntes penduradas nas bordas e faíscas de luz subindo.' },
      { tipo: 'novo', texto: 'Tema do Ritmista Limítrofe: notas musicais amarelas subindo e um equalizador pulsando no ritmo no pé da tela.' },
      { tipo: 'novo', texto: 'Tema do Sadista Frígido: flocos de neve azul-gelo caindo e balançando devagar pela ficha.' },
      { tipo: 'novo', texto: 'Tema do Trem Sônico: riscos de velocidade em cinza claro e, de tempos em tempos, um trem-bala que cruza a tela disparado, com janelas acesas.' },
      { tipo: 'novo', texto: 'Tema do Shinobi Absconso: shurikens verdes girando e caindo, e rastros de velocidade cruzando a tela de vez em quando.' },
      { tipo: 'novo', texto: 'Tema do Corvo Pejorativo: penas roxas caindo e balançando, e o corvo da aura dele surgindo ao fundo da ficha.' },
      { tipo: 'novo', texto: 'Tema do Esqualo Sideral: um planeta rosa em órbita com um satélite roxo, onde a bola faz uma-dois entre os dois, e estrelas flutuando ao fundo.' },
      { tipo: 'novo', texto: 'Tema do Vândalo Duelista: respingos de tinta de grafite caindo em laranja claro e, de tempos em tempos, uma espada que cai do alto e se crava no chão.' },
      { tipo: 'novo', texto: 'Tema do Arauto Vigilante: radar de torre de vigia girando ao fundo, com pontinhos que acendem quando o feixe passa, e fagulhas verdes caindo.' },
      { tipo: 'novo', texto: 'Tema do Carrasco Sintético: ases de baralho caindo e girando, e correntes balançando nas bordas da ficha, em vermelho-alaranjado.' },
      { tipo: 'novo', texto: 'Tema do Espectro Inânime: caveirinhas azul-ciano subindo como almas e a caveira da aura dele surgindo ao fundo da ficha.' },
      { tipo: 'novo', texto: 'Tema do Felino Célere: "44°" em rosa magenta caindo pela ficha e a pantera surgindo como névoa ao fundo.' },
      { tipo: 'novo', texto: 'Tema do Tirano Atroz: raios pretos com contorno vermelho caindo do alto, brasas subindo e o leão rugindo ao fundo da ficha.' },
      { tipo: 'novo', texto: 'Tema da Abelha Anárquica: fumaça âmbar subindo e o monstro do Bachira surgindo como névoa ao fundo da ficha, com as bordas dissolvidas no ambiente (botão "Tema ligado").' },
      { tipo: 'novo', texto: 'Card do jogador na criação do personagem: os 6 números mudam conforme você preenche atributos e perícias, a moldura muda com o nível e as cores seguem a arma. Foto da arma ou a sua (salva na ficha e visível na ficha pública), e dá para baixar como imagem (nomes longos encolhem para caber).' },
      { tipo: 'correcao', texto: 'Percepção espacial: no modo de percepção total vale qualquer perícia de Cognição (antes dizia só Visão de jogo).' },
      { tipo: 'correcao', texto: 'Talento Move it! corrigido: agora é o 5º turno do mesmo aliado com a bola no seu setor, com devorar de desarme (antes mostrava o texto do antigo Judas).' },
      { tipo: 'melhoria', texto: 'Os botões dos suplementos ficam lado a lado na ficha (e quebram de linha em telas estreitas).' },
      { tipo: 'novo', texto: 'Suplemento Ápice da Mente ganhou foto no botão e vídeo de abertura ao clicar.' },
      { tipo: 'correcao', texto: 'Investida agora mostra a distância "Agilidade + 1 m" na ficha.' },
      { tipo: 'correcao', texto: 'Visão Soberana nível 1 troca a perícia pedida pela sua maior (antes dizia atributo); o maior atributo só entra no nível 3.' },
      { tipo: 'correcao', texto: 'Passe alto agora tem DJ 16 (antes 20).' },
      { tipo: 'correcao', texto: 'A habilidade da ótica (visão nível 3) só aparece e só pode ser marcada a partir do nível 6.' },
      { tipo: 'correcao', texto: 'A recompensa de status do nível 6 (+1 m de chute/passe ou +1 fôlego) só pode ser escolhida e só vale a partir do nível 6.' },
      { tipo: 'correcao', texto: 'Elástico agora rola Criatividade, Caneta rola Pressão e Chapéu rola Posse, com as anormalidades do livro.' },
      { tipo: 'correcao', texto: 'Pedalada virou ação tática: rola Pressão, força um desarme em alvo adjacente e avança 3 m se ganhar.' },
      { tipo: 'correcao', texto: 'Cópia 99% (Camaleão Mimético) não tem mais preparação.' },
    ],
  },
  {
    id: '2026-12-19-dominio',
    versao: '2.14',
    data: '2026-12-19',
    titulo: 'Correção da jogada Domínio',
    itens: [
      { tipo: 'correcao', texto: 'A jogada Domínio agora rola Controle + Posse (antes rolava Destreza + Agilidade).' },
    ],
  },

  {
    id: '2026-12-16-regras-iniciativa-coringa',
    versao: '2.13',
    data: '2026-12-16',
    titulo: 'Correção de iniciativa e do Coringa',
    itens: [
      { tipo: 'correcao', texto: 'Iniciativa agora é Destreza + Momento (antes o site usava 5 + Momento).' },
      { tipo: 'correcao', texto: 'Tendência Coringa como secundária (Naipe indefinido): o bônus de PdE ao ativar a zona dourada em outro setor é +3, e não +2.' },
    ],
  },

  {
    id: '2026-12-14-rolagens',
    versao: '2.12',
    data: '2026-12-14',
    titulo: 'Correção do painel de rolagens',
    itens: [
      { tipo: 'correcao', texto: 'O painel de Rolagens abria no topo da página e rolava junto com ela, escondendo o resultado. Agora ele fica fixo na tela, por cima do site, e o resultado aparece na hora.' },
    ],
  },

  {
    id: '2026-12-06-so-video',
    versao: '2.11',
    data: '2026-12-06',
    titulo: 'Animação do suplemento só com o vídeo',
    itens: [
      { tipo: 'melhoria', texto: 'A animação da Cavalaria Inglesa agora é só o clipe de vídeo; a tela fecha sozinha quando ele termina (ou ao clicar em "Pular").' },
    ],
  },
  {
    id: '2026-12-06-clipe-suplemento',
    versao: '2.10',
    data: '2026-12-06',
    titulo: 'Clipe de vídeo na animação do suplemento',
    itens: [
      { tipo: 'melhoria', texto: 'A animação da Cavalaria Inglesa agora abre com um clipe de vídeo (com o som do próprio vídeo), seguido do quadro de mangá. O botão ♪ do topo silencia e "Pular" encerra tudo.' },
    ],
  },
  {
    id: '2026-12-06-audio-suplemento',
    versao: '2.9',
    data: '2026-12-06',
    titulo: 'Áudio na animação do suplemento',
    itens: [
      { tipo: 'novo', texto: 'A animação da Cavalaria Inglesa pode tocar um trecho de áudio. Ele respeita o botão ♪ do topo e para ao pular.' },
    ],
  },
  {
    id: '2026-12-06-suplemento-por-mesa',
    versao: '2.8',
    data: '2026-12-06',
    titulo: 'Suplementos por mesa',
    itens: [
      { tipo: 'novo', texto: 'O mestre escolhe, no painel da campanha, quais suplementos valem na mesa (ex.: Cavalaria Inglesa).' },
      { tipo: 'novo', texto: 'Ficha com um suplemento ativo só entra em mesa que o habilitou. Em mesa sem o suplemento, o botão da ficha fica bloqueado.' },
      { tipo: 'melhoria', texto: 'O mestre não consegue tirar da mesa um suplemento que ainda tem ficha usando; o site mostra quais fichas.' },
      { tipo: 'melhoria', texto: 'A animação do suplemento mostra por enquanto só o primeiro quadro.' },
    ],
  },
  {
    id: '2026-12-06-ajustes-suplemento',
    versao: '2.7',
    data: '2026-12-06',
    titulo: 'Ajustes nos patch notes e na animação do suplemento',
    itens: [
      { tipo: 'correcao', texto: 'A janela de patch notes abria por trás do topo do site, cortada; agora abre por cima de tudo.' },
      { tipo: 'melhoria', texto: 'A animação da Cavalaria Inglesa agora fica na tela até você clicar em "Pular" e cobre o site inteiro.' },
      { tipo: 'melhoria', texto: 'Primeiro quadro da animação sem moldura, com as bordas dissolvidas no fundo, para ficar mais suave.' },
      { tipo: 'novo', texto: 'Fotos do botão e do primeiro quadro da Cavalaria Inglesa.' },
    ],
  },
  {
    id: '2026-12-06-patchnotes',
    versao: '2.6',
    data: '2026-12-06',
    titulo: 'Patch notes e botão do suplemento',
    itens: [
      { tipo: 'novo', texto: 'Botão "Novidades" no topo do site: mostra o que mudou em cada atualização e quando. Uma bolinha avisa quando há novidade que você ainda não viu.' },
      { tipo: 'melhoria', texto: 'Botão da Cavalaria Inglesa menor, com espaço para uma foto de fundo, e sem o crédito do autor.' },
      { tipo: 'novo', texto: 'Ao ativar o suplemento, toca uma animação em quadros de mangá (2 quadros). Dá para rever pelo painel do suplemento e pular com um clique.' },
    ],
  },
  {
    id: '2026-12-06-suplemento',
    versao: '2.5',
    data: '2026-12-06',
    titulo: 'Suplemento Cavalaria Inglesa',
    itens: [
      { tipo: 'novo', texto: 'Suplemento Cavalaria Inglesa: 3 armas novas, habilidades modulares para outras armas e a regra de Equilíbrio (desestabilizar).' },
      { tipo: 'novo', texto: 'Botão na ficha para ativar ou desativar o suplemento. O estado fica salvo na ficha.' },
    ],
  },
  {
    id: '2026-12-06-temas',
    versao: '2.4',
    data: '2026-12-06',
    titulo: 'Temas por arma',
    itens: [
      { tipo: 'novo', texto: 'Indômito Mutável: peças de quebra-cabeça LUCK caindo pelo site, com explosão e clarão azul ao escolher a arma.' },
      { tipo: 'novo', texto: 'Regente Inefável: aura de números (Fibonacci) em rosa neon girando em espiral pelo site, aparecendo e sumindo.' },
      { tipo: 'novo', texto: 'Botão "Tema ligado/desligado" no topo da ficha. A ficha pública também usa o tema da arma.' },
    ],
  },
  {
    id: '2026-12-06-ficha',
    versao: '2.3',
    data: '2026-12-06',
    titulo: 'Montagem da ficha mais clara',
    itens: [
      { tipo: 'novo', texto: 'Modo passo a passo para montar o personagem, com opção de ver tudo de uma vez.' },
      { tipo: 'novo', texto: 'Painel "Seu personagem" mostrando o que já foi escolhido e o que falta.' },
      { tipo: 'melhoria', texto: 'Arma, ótica, tendências e categoria escolhidas por cartões em vez de lista suspensa.' },
      { tipo: 'melhoria', texto: 'Textos longos (detalhes da arma, Dom, passiva, evolução) ficam recolhidos até você abrir.' },
      { tipo: 'melhoria', texto: 'Hexágono de atributos redimensionado, com os contadores ao lado no passo a passo.' },
    ],
  },
  {
    id: '2026-11-29-abertura',
    versao: '2.2',
    data: '2026-11-29',
    titulo: 'Nova abertura e visual',
    itens: [
      { tipo: 'novo', texto: 'Tela de abertura com vídeo a cada carregamento, som ao clicar e botão de pular.' },
      { tipo: 'melhoria', texto: 'Visual redesenhado: fontes Anton e Barlow, ícones novos, pulso nos contadores e paleta azul e branca.' },
    ],
  },
  {
    id: '2026-11-29-categorias',
    versao: '2.1',
    data: '2026-11-29',
    titulo: 'Correção de Gênio e Aprendiz',
    itens: [
      { tipo: 'correcao', texto: 'A evolução de Gênio e Aprendiz estava trocada; agora está certa.' },
      { tipo: 'novo', texto: '+1 ótica no nível 2 do Aprendiz.' },
    ],
  },
  {
    id: '2026-10-19-revisao',
    versao: '2.0',
    data: '2026-10-19',
    titulo: 'Revisão geral contra o livro',
    itens: [
      { tipo: 'correcao', texto: 'Revisão de evolução de Gênio/Aprendiz, óticas, talentos, jogadas, iniciativa, DdC/DdP e glossário conforme o livro.' },
      { tipo: 'melhoria', texto: 'Goleiro bot: todos os atributos e perícias editáveis; pênalti com dados iguais (Potência do chutador), como no livro.' },
    ],
  },
];
