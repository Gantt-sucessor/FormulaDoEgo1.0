import { useCallback } from 'react';
import { ARMAS } from '../data/armas.js';
import { SUPLEMENTO_CAVALARIA, MECANICAS_CAVALARIA, HABILIDADES_MODULARES_CAVALARIA } from '../data/cavalaria.js';
import { SUPLEMENTO_APICE, MECANICAS_APICE, FORMACOES_APICE, HABILIDADES_MODULARES_APICE } from '../data/apice-da-mente.js';

// Registro dos suplementos. Para criar outro no futuro, é só adicionar uma entrada aqui.
export const SUPLEMENTOS = {
  [SUPLEMENTO_CAVALARIA.id]: { ...SUPLEMENTO_CAVALARIA, mecanicas: MECANICAS_CAVALARIA, modulares: HABILIDADES_MODULARES_CAVALARIA },
  [SUPLEMENTO_APICE.id]: { ...SUPLEMENTO_APICE, mecanicas: MECANICAS_APICE, formacoes: FORMACOES_APICE, modulares: HABILIDADES_MODULARES_APICE },
};

/** Suplementos ligados na ficha (ignora ids desconhecidos). */
export const suplementosAtivos = (f) => (f?.suplementos || []).filter((id) => SUPLEMENTOS[id]);

/** Suplementos que a mesa habilitou (ignora ids desconhecidos). */
export const suplementosDaCampanha = (campanha) => (campanha?.suplementos || []).filter((id) => SUPLEMENTOS[id]);

/** A mesa habilitou esse suplemento? (Ficha sem mesa não tem restrição.) */
export const campanhaPermite = (campanha, id) => !campanha || (campanha.suplementos || []).includes(id);

/** Suplementos que a ficha usa e a mesa NÃO habilitou. Sem mesa, nada falta. */
export const suplementosFaltando = (usados, campanha) => (campanha ? (usados || []).filter((id) => SUPLEMENTOS[id] && !campanhaPermite(campanha, id)) : []);

export const nomeSuplemento = (id) => SUPLEMENTOS[id]?.nome || id;

/** Armas que podem ser ESCOLHIDAS: as base + as dos suplementos ativos (+ a que a ficha já tem). */
export const armasDisponiveis = (f) => {
  const ativos = suplementosAtivos(f);
  return ARMAS.filter((a) => !a.suplemento || ativos.includes(a.suplemento) || a.id === f?.armaId);
};

/** Habilidades modulares que a arma recebe dos suplementos ativos da ficha. */
export const modularesDisponiveis = (arma, f) => {
  if (!arma) return [];
  return suplementosAtivos(f).flatMap((id) => SUPLEMENTOS[id].modulares?.[arma.id] || []);
};

/** As que valem de fato: se o jogador abriu mão das modulares (para ganhar +2 Pontos de Chama), nenhuma vale. */
export const habilidadesModulares = (arma, f) => (f?.abrirMaoModulares ? [] : modularesDisponiveis(arma, f));

/** Arma + modulares ativas, na ordem em que devem aparecer. */
export const habilidadesDaArma = (arma, f) => (arma ? [...(arma.habilidades || []), ...habilidadesModulares(arma, f)] : []);

/** Liga/desliga suplementos; o estado vive na ficha (f.suplementos) e salva sozinho. */
export function useSuplementos(ficha) {
  const { f, atualizar } = ficha;
  const ativos = suplementosAtivos(f);
  const alternar = useCallback((id) => {
    atualizar((atual) => {
      const lista = atual.suplementos || [];
      return { suplementos: lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id] };
    });
  }, [atualizar]);
  return { ativos, ativo: (id) => ativos.includes(id), alternar };
}