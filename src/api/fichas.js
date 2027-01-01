import { supabase } from '../lib/supabase.js';

const SELECAO_COM_CAMPANHA = '*, campanhas(*)'; // (*) inclui `suplementos` da mesa quando a coluna existe

export async function listarTodasFichasDoJogador(jogadorId) {
  const { data, error } = await supabase.from('fichas').select(SELECAO_COM_CAMPANHA).eq('jogador_id', jogadorId).order('criada_em', { ascending: false });
  if (error) throw error;
  return data;
}

export async function buscarFicha(id) {
  const { data, error } = await supabase.from('fichas').select(SELECAO_COM_CAMPANHA).eq('id', id).single();
  if (error) throw error;
  return data;
}

/** Ficha pública (somente leitura): sem embutir campanha. */
export async function buscarFichaPublica(id) {
  const { data, error } = await supabase.from('fichas').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function criarFicha(campos) {
  const { data, error } = await supabase.from('fichas').insert(campos).select(SELECAO_COM_CAMPANHA).single();
  if (error) throw error;
  return data;
}

export async function atualizarFicha(id, campos) {
  const { data, error } = await supabase.from('fichas').update(campos).eq('id', id).select(SELECAO_COM_CAMPANHA).single();
  if (error) throw error;
  return data;
}

/** Guarda a foto do card (data URL) na ficha. Dá erro de coluna se a migração foto-card ainda não foi rodada. */
export async function definirFotoCard(id, foto) {
  const { error } = await supabase.from('fichas').update({ foto_card: foto || null }).eq('id', id);
  if (error) throw error;
}

export async function vincularFichaACampanha(fichaId, campanhaId) {
  return atualizarFicha(fichaId, { campanha_id: campanhaId });
}

/** Tira a ficha da campanha: ela continua existindo, só fica solta (sem mesa). */
export async function tirarFichaDaCampanha(fichaId) {
  return atualizarFicha(fichaId, { campanha_id: null });
}

export async function apagarFicha(id) {
  const { data, error } = await supabase.from('fichas').delete().eq('id', id).select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('Essa ficha não pôde ser apagada (sem permissão).');
}

/** Escuta mudanças feitas nesta ficha por outros aparelhos (ex.: o mestre). Devolve a função que para de escutar. */
export function escutarFicha(id, aoMudar) {
  const canal = supabase
    .channel(`ficha-${id}`)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'fichas', filter: `id=eq.${id}` }, (p) => aoMudar(p.new))
    .subscribe();
  return () => supabase.removeChannel(canal);
}
