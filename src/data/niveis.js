// Fórmula do Ego — o que cada nível do personagem (1 a 8) libera, conforme a tabela de progressão do livro.
// Reúne regras que também estão espalhadas pelo site (perícias, categoria, chama, marcas, catalisador, fluxo, recompensas).
import { CATEGORIAS } from './categorias.js';
import { NIVEL_MINIMO_VISAO_3, NIVEIS_COM_MARCA } from './fluxo.js';

/** Níveis do personagem em que a categoria sobe (nível de categoria 2, 3, 4 e 5). */
export const NIVEIS_QUE_SOBEM_CATEGORIA = [4, 5, 6, 8];
/** Níveis do personagem que dão +1 ponto de perícia. */
export const NIVEIS_COM_PONTO_DE_PERICIA = [2, 3, 6, 7];
/** Pontos de Chama que o próprio nível dá (livro): nível 2: +2, nível 4: +1, nível 7: +2. */
export const CHAMAS_POR_NIVEL = { 2: 2, 4: 1, 7: 2 };
/** Regra especial: personagem sem nenhuma habilidade modular recebe +2 Pontos de Chama. */
export const CHAMAS_SEM_MODULARES = 2;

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

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/** Linhas da tabela: [{ nivel, itens: [{ rotulo, texto }] }]. Com categoria, só a dela aparece; sem, as duas. */
export function beneficiosPorNivel(categoriaId) {
  const cats = categoriaId ? CATEGORIAS.filter((c) => c.id === categoriaId) : CATEGORIAS;
  const linhas = [];
  for (let nivel = 1; nivel <= 8; nivel += 1) {
    const itens = [];
    if (nivel === 1) itens.push({ rotulo: 'Criação', texto: 'Criação de personagem (mais informações no Guia do zero, pág. 78): 10 pontos de perícia, atributos 4/3/2/1/0/−1.' });
    if (CHAMAS_POR_NIVEL[nivel]) itens.push({ rotulo: 'Pontos de Chama', texto: `+${plural(CHAMAS_POR_NIVEL[nivel], 'ponto', 'pontos')} de chama (do nível).` });
    if (NIVEIS_COM_PONTO_DE_PERICIA.includes(nivel)) itens.push({ rotulo: 'Perícia', texto: '+1 ponto de perícia.' });
    if (nivel === 3) itens.push({ rotulo: 'Zona dourada', texto: 'Liberação da sua zona dourada.' });
    if (nivel === 1 || NIVEIS_QUE_SOBEM_CATEGORIA.includes(nivel)) {
      const nc = nivelDeCategoria(nivel);
      cats.forEach((c) => {
        const ev = c.evolucao.find((e) => e.nivel === nc);
        if (ev) itens.push({ rotulo: `${c.nome} · ${nivel === 1 ? 'categoria nível 1' : `+1 nível de categoria (agora ${nc})`}`, texto: ev.ganhos });
      });
    }
    if (NIVEIS_COM_MARCA.includes(nivel)) itens.push({ rotulo: 'Marca de despertar', texto: '+1 marca de despertar.' });
    if (nivel === 4) itens.push({ rotulo: 'Fluxo', texto: 'Libera o Fluxo complexo (10 pontos de ápice).' });
    if (nivel === 5) itens.push({ rotulo: 'Catalisador', texto: 'Escolha do catalisador e a passiva dele.' });
    if (nivel === NIVEL_MINIMO_VISAO_3) itens.push({ rotulo: 'Ótica', texto: 'Libera a visão de nível 3 (com a habilidade da ótica).' });
    if (nivel === 6) itens.push({ rotulo: 'Recompensa', texto: 'Escolha entre: a) +1 m de distância de passe; b) +1 m de distância de chute; c) +1 fôlego máximo.' });
    if (nivel === 7) itens.push({ rotulo: 'Catalisador', texto: 'Libera a habilidade do catalisador escolhido.' });
    if (nivel === 8) itens.push({ rotulo: 'Recompensa', texto: '+1 ação egoísta adicional.' });
    linhas.push({ nivel, itens });
  }
  return linhas;
}
