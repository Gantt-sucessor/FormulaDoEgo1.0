import { CATEGORIAS } from '../data/categorias.js';
import { TENDENCIAS } from '../data/tendencias.js';
import { OTICAS } from '../data/oticas.js';
import { CATALISADORES } from '../data/catalisadores.js';
import { PERICIAS } from '../data/pericias.js';
import { ATRIBUTOS } from '../data/atributos.js';
import { chamasGanhasNoNivel, CHAMAS_POR_NIVEL, CHAMAS_SEM_MODULARES, NIVEIS_QUE_SOBEM_CATEGORIA } from '../data/niveis.js';
import { ARMAS } from '../data/armas.js';
import { habilidadesModulares } from './suplementos.js';
import { custoTalento } from '../data/talentos.js';
import { calcularFolegos, calcularIniciativa, calcularDdC, calcularDdP, MAX_PDS_PADRAO } from '../regras/calculos.js';
import { acoesVazias, normalizarAcoes, modificadorFolegoMaximo } from '../regras/habilidades.js';
import { modDistancia } from '../regras/modificadores.js';

export const NIVEL_MAXIMO = 8;

export function fluxoVazio() {
  return { tipo: 'basico', auraTipo: '', pontosApice: {}, apiceComplexo: {}, jogadasBonus: [], efeitosAuraSelecionados: [], marcasConhecidas: [], marcasUsos: {}, ativo: false };
}

export function fichaVazia() {
  return {
    nome: '', atributos: {}, pericias: {},
    armaId: '', oticaId: '', tendPrincipal: '', tendSecundaria: '', categoriaId: '', arquetipoId: '',
    nivel: 1, folego: null, pde: 0, chama: 0, pds: 0,
    talentos: [], talentosNiveis: {}, habilidadesCategoria: [], visoes: [],
    recompensa6: '', recompensa8: '', posicao: '', perna: '', tendPericia: '',
    efeitos: [], acoes: acoesVazias(), comBola: true, usadasFluxo: [], turno: 0, rodada: 1,
    fluxo: fluxoVazio(), catalisador: { id: '', potencial: 0 },
    periciaChute: 'precisao', periciaPasse: 'visao_de_jogo',
    suplementos: [], fotoCard: '', abrirMaoModulares: false,
  };
}

/** Linha do banco → estado do editor. */
export function fichaDoBanco(r) {
  const base = fichaVazia();
  const extras = r.acoes_gastas || {};
  const cat = r.catalisador || {};
  const folegoMax = folegoMaximo({ ...base, pericias: r.pericias || {}, recompensa6: r.recompensa_nivel_6 || '', nivel: r.nivel ?? 1, efeitos: r.efeitos_ativos || [] });
  return {
    ...base,
    nome: r.nome_personagem || '',
    atributos: r.atributos || {},
    pericias: r.pericias || {},
    armaId: r.arma_id || '',
    oticaId: r.otica_id || '',
    tendPrincipal: r.tendencia_principal_id || '',
    tendSecundaria: r.tendencia_secundaria_id || '',
    categoriaId: r.categoria_id || '',
    arquetipoId: r.arquetipo_id || '',
    nivel: r.nivel ?? 1,
    folego: r.folego_atual ?? folegoMax,
    pde: r.pde_atual ?? 0,
    chama: r.pontos_chama ?? 0,
    pds: r.pontos_sorte ?? 0,
    talentos: r.talentos || [],
    talentosNiveis: r.talentos_niveis || {},
    habilidadesCategoria: r.habilidades_categoria || [],
    visoes: r.visoes_desbloqueadas || [],
    recompensa6: r.recompensa_nivel_6 || '',
    recompensa8: r.recompensa_nivel_8 || '',
    posicao: r.posicao || '',
    perna: r.perna_dominante || '',
    tendPericia: r.tendencia_pericia_escolhida || '',
    efeitos: (r.efeitos_ativos || []).map((e) => ({ ...e })),
    acoes: normalizarAcoes(extras),
    comBola: extras.comBola ?? true,
    usadasFluxo: extras.usadasFluxo || [],
    turno: extras.turno || 0,
    rodada: extras.rodada || 1,
    fluxo: { ...fluxoVazio(), ...(r.fluxo || {}) },
    catalisador: { id: cat.id || '', potencial: cat.potencial || 0, ...(cat.nota ? { nota: cat.nota } : {}) },
    abrirMaoModulares: !!cat.abrirMaoModulares,
    periciaChute: cat.periciaChute || 'precisao',
    periciaPasse: cat.periciaPasse || 'visao_de_jogo',
    suplementos: r.suplementos || [],
    fotoCard: r.foto_card || '',
  };
}

/** Estado do editor → colunas do banco. */
export function camposParaBanco(f) {
  return {
    nome_personagem: f.nome.trim(),
    atributos: f.atributos,
    pericias: f.pericias,
    arma_id: f.armaId || null,
    otica_id: f.oticaId || null,
    tendencia_principal_id: f.tendPrincipal || null,
    tendencia_secundaria_id: f.tendSecundaria || null,
    categoria_id: f.categoriaId || null,
    arquetipo_id: f.arquetipoId || null,
    nivel: f.nivel,
    folego_atual: f.folego ?? folegoMaximo(f),
    pde_atual: f.pde,
    pontos_chama: f.chama,
    pontos_sorte: f.pds,
    talentos: f.talentos,
    talentos_niveis: f.talentosNiveis,
    habilidades_categoria: f.habilidadesCategoria,
    visoes_desbloqueadas: f.visoes,
    recompensa_nivel_6: f.recompensa6 || null,
    recompensa_nivel_8: f.recompensa8 || null,
    posicao: f.posicao || null,
    perna_dominante: f.perna || null,
    tendencia_pericia_escolhida: f.tendPericia || null,
    efeitos_ativos: f.efeitos,
    acoes_gastas: { ...f.acoes, comBola: f.comBola, usadasFluxo: f.usadasFluxo, turno: f.turno, rodada: f.rodada },
    fluxo: f.fluxo,
    // (guardado dentro do jsonb do catalisador, que já leva outros ajustes da ficha; só aparece quando ligado)
    catalisador: { ...f.catalisador, periciaChute: f.periciaChute, periciaPasse: f.periciaPasse, ...(f.abrirMaoModulares ? { abrirMaoModulares: true } : {}) },
    suplementos: f.suplementos || [],
  };
}

// ---------------------------------------------------------------------------
// Derivados
// ---------------------------------------------------------------------------

/** A recompensa de status do nível 6 só conta a partir do nível 6. */
export const recompensa6Vale = (f) => (f.nivel ?? 1) >= 6;

/** Perícia que define os fôlegos: Constância, ou Músculos para o Tanque Neurótico ("Lunático por estamina"). */
export const periciaDosFolegos = (f) => (f.armaId === 'tanque_neurotico' ? 'musculos' : 'constancia');

export const folegoMaximo = (f) =>
  Math.max(0, calcularFolegos(f.pericias?.[periciaDosFolegos(f)] || 0) + (recompensa6Vale(f) && f.recompensa6 === 'folego' ? 1 : 0) + (f.tendSecundaria === 'incansavel' ? 2 : 0) /* Katchau! */ + modificadorFolegoMaximo(f.efeitos));

// Livro: DdC = 6 + Precisão; DdP = 6 + Visão de jogo; iniciativa = Destreza + Momento.
export const distanciaChute = (f) => calcularDdC(f.pericias?.precisao || 0, (recompensa6Vale(f) && f.recompensa6 === 'distancia_chute' ? 1 : 0) + modDistancia(f.efeitos, 'chute'));
export const distanciaPasse = (f) => calcularDdP(f.pericias?.visao_de_jogo || 0, (recompensa6Vale(f) && f.recompensa6 === 'distancia_passe' ? 1 : 0) + modDistancia(f.efeitos, 'passe'));
export const iniciativa = (f) => calcularIniciativa(f.atributos?.destreza || 0, f.pericias?.momento || 0);
export const pdsMaximo = () => MAX_PDS_PADRAO;

/** Nível de categoria (1-5): sobe nos níveis de personagem 4, 5, 6 e 8. */
export function nivelCategoria(nivel) {
  let n = 1;
  [4, 5, 6, 8].forEach((x) => { if (nivel >= x) n += 1; });
  return Math.min(5, n);
}

/**
 * Pontos de Chama ganhos até o nível do personagem, separados por origem:
 * pelo nível (2: +2, 4: +1, 7: +2), pela categoria (Gênio: +2 nos níveis de categoria 2, 4 e 5) e
 * +2 se o personagem não tem nenhuma habilidade modular (regra especial) e, por cima, o ajuste do mestre
 * (f.chama: pontos extras que ele deu, ou negativo para tirar), que o painel ao vivo grava e o jogador recebe na hora.
 */
export function detalheChamas(f) {
  const cat = CATEGORIAS.find((c) => c.id === f.categoriaId);
  const nivel = f.nivel || 1;
  const doNivel = Object.entries(CHAMAS_POR_NIVEL).filter(([n]) => nivel >= Number(n)).reduce((soma, [, v]) => soma + v, 0);
  const daCategoria = cat ? NIVEIS_QUE_SOBEM_CATEGORIA.filter((n) => nivel >= n).reduce((soma, n) => soma + chamasGanhasNoNivel(cat, n), 0) : 0;
  const arma = ARMAS.find((a) => a.id === f.armaId);
  // A regra dos +2 só vale depois de escolher a arma: ficha sem arma começa com 0.
  const semModulares = arma && habilidadesModulares(arma, f).length === 0 ? CHAMAS_SEM_MODULARES : 0;
  const doMestre = Math.round(f.chama || 0);
  return { doNivel, daCategoria, semModulares, doMestre, total: Math.max(0, doNivel + daCategoria + semModulares + doMestre) };
}
export const chamasGanhas = (f) => detalheChamas(f).total;
export const chamasGastas = (f) => (f.talentos || []).reduce((soma, id) => soma + custoTalento(id, f.talentosNiveis?.[id] || 1), 0);
/** Chamas que ainda sobram para gastar em talentos. */
export function chamasDisponiveis(f) {
  return chamasGanhas(f) - chamasGastas(f);
}

export const categoriaDe = (f) => CATEGORIAS.find((c) => c.id === f.categoriaId) || null;
export const oticaDe = (f) => OTICAS.find((o) => o.id === f.oticaId) || null;
export const tendenciaPrincipalDe = (f) => TENDENCIAS.find((t) => t.id === f.tendPrincipal) || null;
export const tendenciaSecundariaDe = (f) => TENDENCIAS.find((t) => t.id === f.tendSecundaria) || null;

export function limiteHabilidadesCategoria(f) {
  const cat = categoriaDe(f);
  if (!cat) return 0;
  const nc = nivelCategoria(f.nivel);
  let total = 0;
  cat.evolucao.forEach((e) => {
    if (nc < e.nivel) return;
    (e.ganhos.match(/\+\s*(\d+)\s*habilidades?\s+de\s+categoria/gi) || []).forEach((m) => {
      total += Number(m.match(/\+\s*(\d+)/)[1]);
    });
  });
  return total;
}

export function pontosPericiaMaximos(f) {
  let total = 10;
  [2, 3, 6, 7].forEach((n) => { if (f.nivel >= n) total += 1; }); // livro: níveis 2, 3, 6 e 7 dão +1 ponto de perícia
  const cat = categoriaDe(f);
  if (cat) {
    const nc = nivelCategoria(f.nivel);
    cat.evolucao.forEach((e) => {
      if (nc >= e.nivel) {
        const m = e.ganhos.match(/\+\s*(\d+)\s*pontos?\s+de\s+perícia/i);
        if (m) total += Number(m[1]);
      }
    });
  }
  if (tendenciaPrincipalDe(f) && f.tendPericia) total += 2;
  return total;
}

export const pontosPericiaUsados = (f) => Object.values(f.pericias || {}).reduce((a, b) => a + (b || 0), 0);

export function catalisadoresDaOtica(f) {
  const otica = oticaDe(f);
  if (!otica) return [];
  const texto = otica.catalisadores.toLowerCase();
  if (texto.includes('qualquer um')) return CATALISADORES;
  return CATALISADORES.filter((c) => texto.includes(c.nome.toLowerCase()));
}

export function valorPericiaDaJogada(f, jogada) {
  if (jogada.pericias_compostas) {
    const soma = jogada.pericias_compostas.reduce((acc, id) => acc + (f.pericias?.[id] || 0), 0);
    return Math.ceil(soma / jogada.divisor) + (jogada.bonus_pericia || 0); // livro: resultado com vírgula arredonda para cima; bonus_pericia ex.: Bicicleta (−3)
  }
  const def = PERICIAS.find((p) => p.id === jogada.pericia);
  return def ? (f.pericias?.[def.id] || 0) : 0;
}

export const nomeAtributo = (id) => ATRIBUTOS.find((a) => a.id === id)?.nome || id;
export const nomePericia = (id) => PERICIAS.find((p) => p.id === id)?.nome || id;
export const sinal = (v) => (v > 0 ? `+${v}` : `${v}`);

/** Estado no formato que o motor de habilidades espera. */
export function estadoDoMotor(f) {
  return {
    pde: f.pde, folego: f.folego ?? folegoMaximo(f), folegoMax: folegoMaximo(f),
    pds: f.pds, pdsMax: MAX_PDS_PADRAO, nivel: f.nivel, comBola: f.comBola,
    fluxoAtivo: !!f.fluxo?.ativo, acoes: f.acoes, efeitos: f.efeitos,
    usadasFluxo: f.usadasFluxo, turno: f.turno, rodada: f.rodada,
  };
}

/** Aplica de volta o que o motor devolveu. */
export function aplicarEstadoDoMotor(f, e) {
  return {
    ...f, pde: e.pde, folego: e.folego, pds: e.pds, acoes: e.acoes, efeitos: e.efeitos,
    usadasFluxo: e.usadasFluxo || [], turno: e.turno ?? f.turno, rodada: e.rodada ?? f.rodada,
  };
}