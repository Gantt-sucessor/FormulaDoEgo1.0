// Fórmula do Ego — o que cada nível do personagem (1 a 8) libera. Reúne as regras que já estão espalhadas pelo site
// (perícias, categoria, chama, ótica, catalisador, fluxo, recompensas) numa tabela só, para consulta.
import { CATEGORIAS } from './categorias.js';
import { NIVEL_MINIMO_CATALISADOR, NIVEL_MINIMO_HABILIDADE_CATALISADOR, NIVEL_MINIMO_VISAO_3, NIVEL_MINIMO_RECOMPENSA_6, NIVEL_MINIMO_FLUXO_COMPLEXO } from './fluxo.js';

/** Níveis do personagem em que a categoria sobe (nível de categoria 2, 3, 4 e 5). */
export const NIVEIS_QUE_SOBEM_CATEGORIA = [4, 5, 6, 8];
/** Níveis do personagem que dão +1 ponto de perícia. */
export const NIVEIS_COM_PONTO_DE_PERICIA = [2, 3, 6, 7];

/** Nível de categoria (1 a 5) que o personagem tem em cada nível. */
export function nivelDeCategoria(nivel) {
  return 1 + NIVEIS_QUE_SOBEM_CATEGORIA.filter((n) => nivel >= n).length;
}

/** Pontos de Chama que a categoria dá quando o personagem chega a esse nível (0 se não sobe de categoria nele). */
export function chamasGanhasNoNivel(categoria, nivel) {
  if (!categoria || !NIVEIS_QUE_SOBEM_CATEGORIA.includes(nivel)) return 0;
  const ev = categoria.evolucao.find((e) => e.nivel === nivelDeCategoria(nivel));
  const m = ev?.ganhos.match(/\+\s*(\d+)\s*Pontos? de Chama/i);
  return m ? Number(m[1]) : 0;
}

/** Linhas da tabela: [{ nivel, itens: [{ rotulo, texto, categoria? }] }]. Se vier uma categoria, só ela aparece; senão, as duas. */
export function beneficiosPorNivel(categoriaId) {
  const cats = categoriaId ? CATEGORIAS.filter((c) => c.id === categoriaId) : CATEGORIAS;
  const linhas = [];
  for (let nivel = 1; nivel <= 8; nivel += 1) {
    const itens = [];
    if (nivel === 1) itens.push({ rotulo: 'Criação', texto: 'Criação do personagem: 10 pontos de perícia, atributos 4/3/2/1/0/−1.' });
    if (NIVEIS_COM_PONTO_DE_PERICIA.includes(nivel)) itens.push({ rotulo: 'Perícia', texto: '+1 ponto de perícia (do nível).' });
    const cat = nivelDeCategoria(nivel);
    if (nivel === 1 || NIVEIS_QUE_SOBEM_CATEGORIA.includes(nivel)) {
      cats.forEach((c) => {
        const ev = c.evolucao.find((e) => e.nivel === cat);
        if (ev) itens.push({ rotulo: `${c.nome} · nível de categoria ${cat}`, texto: ev.ganhos, categoria: c.id });
      });
    }
    if (nivel === NIVEL_MINIMO_FLUXO_COMPLEXO) itens.push({ rotulo: 'Fluxo', texto: 'Libera o Fluxo complexo (10 pontos de ápice) e +1 marca de despertar.' });
    if (nivel === NIVEL_MINIMO_CATALISADOR) itens.push({ rotulo: 'Catalisador', texto: 'Libera o catalisador (passiva e potencial) e +1 marca de despertar.' });
    if (nivel === NIVEL_MINIMO_VISAO_3) itens.push({ rotulo: 'Ótica', texto: 'Libera a visão de nível 3 (com a habilidade da ótica).' });
    if (nivel === NIVEL_MINIMO_RECOMPENSA_6) itens.push({ rotulo: 'Recompensa', texto: 'Recompensa de status à escolha: +1 m de distância de chute, +1 m de distância de passe ou +1 fôlego.' });
    if (nivel === NIVEL_MINIMO_HABILIDADE_CATALISADOR) itens.push({ rotulo: 'Catalisador', texto: 'Libera a habilidade exclusiva do catalisador.' });
    if (nivel === 8) itens.push({ rotulo: 'Recompensa', texto: '+1 ação egoísta (automática) e +1 marca de despertar.' });
    linhas.push({ nivel, itens });
  }
  return linhas;
}
