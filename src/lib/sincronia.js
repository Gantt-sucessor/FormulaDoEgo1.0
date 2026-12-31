// Fórmula do Ego — sincronia da ficha aberta com o que o mestre muda ao vivo (efeitos, PdE, fôlego, PdS, ações).
// Sem isso, a ficha do jogador guardava a lista antiga e, no próximo salvamento, "desfazia" o que o mestre fez.

// Campos do banco que o mestre também mexe durante a partida.
export const CAMPOS_AO_VIVO = ['folego_atual', 'pde_atual', 'pontos_sorte', 'pontos_chama', 'efeitos_ativos', 'acoes_gastas'];

/** JSON com as chaves em ordem fixa (o banco guarda jsonb, que reordena as chaves). */
export function chaveEstavel(valor) {
  if (Array.isArray(valor)) return `[${valor.map(chaveEstavel).join(',')}]`;
  if (valor && typeof valor === 'object') return `{${Object.keys(valor).sort().map((k) => `${JSON.stringify(k)}:${chaveEstavel(valor[k])}`).join(',')}}`;
  return JSON.stringify(valor === undefined ? null : valor);
}

/** Só os campos "ao vivo" de uma linha do banco (ou dos campos montados para salvar), em forma comparável. */
export const chaveAoVivo = (linha) => chaveEstavel(Object.fromEntries(CAMPOS_AO_VIVO.map((c) => [c, linha?.[c] ?? null])));

/** Guarda os últimos valores que ESTE aparelho enviou, para reconhecer o eco do próprio salvamento. */
export function lembrar(lista, chave, max = 8) {
  lista.push(chave);
  while (lista.length > max) lista.shift();
}
