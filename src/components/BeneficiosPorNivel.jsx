import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { beneficiosPorNivel, CHAMAS_SEM_MODULARES } from '../data/niveis.js';
import { chamasDisponiveis, chamasGastas, detalheChamas } from '../lib/ficha.js';

/** Botão + telinha com o que cada nível libera. Destaca o nível atual da ficha e usa a categoria dela (ou mostra as duas). */
export function BeneficiosPorNivel({ f }) {
  const { nivel, categoriaId } = f;
  const ch = detalheChamas(f);
  const [aberto, setAberto] = useState(false);
  useEffect(() => {
    if (!aberto) return undefined;
    const tecla = (e) => { if (e.key === 'Escape') setAberto(false); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [aberto]);
  const linhas = beneficiosPorNivel(categoriaId);
  return (
    <>
      <button type="button" className="btn btn-mini mt-1" onClick={() => setAberto(true)} aria-haspopup="dialog">Benefícios por nível</button>
      {aberto && createPortal(
        <div className="fixed inset-0 z-[150] flex items-start justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-8" onClick={() => setAberto(false)}>
          <div role="dialog" aria-modal="true" aria-label="Benefícios por nível" className="painel entra relative my-auto w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h2 className="titulo-pagina !text-[clamp(20px,4vw,28px)]">Benefícios por nível</h2>
                <p className="text-[14px] text-mudo">{categoriaId ? 'Mostrando a categoria da sua ficha.' : 'Escolha uma categoria na ficha para ver só a sua.'} Seu nível: {nivel}.</p>
              </div>
              <button type="button" className="btn btn-mini btn-fantasma" onClick={() => setAberto(false)} aria-label="Fechar">✕ Fechar</button>
            </div>
            <div className="mb-3 rounded border border-ouro/40 bg-ouro/5 p-3 text-[14px] text-suave">
              <div className="legenda mb-1 !text-ouro">Seus Pontos de Chama (automático)</div>
              <p>{ch.doNivel} do nível + {ch.daCategoria} da categoria{ch.semModulares ? ` + ${ch.semModulares} por não ter habilidade modular` : ''}{ch.doMestre ? ` ${ch.doMestre > 0 ? '+' : '−'} ${Math.abs(ch.doMestre)} do mestre` : ''} = <strong className="text-texto">{ch.total}</strong> · gastas nos talentos: {chamasGastas(f)} · <strong className="text-texto">sobram {chamasDisponiveis(f)}</strong></p>
              <p className="mt-1 text-[13px] text-mudo">Regra especial: personagem sem nenhuma habilidade modular (arma sem modular, ou quem abre mão dela na seção da arma) recebe +{CHAMAS_SEM_MODULARES} Pontos de Chama extra.</p>
            </div>
            <div className="max-h-[60vh] space-y-2 overflow-y-auto pr-1">
              {linhas.map((l) => (
                <article key={l.nivel} className={`rounded border p-3 ${l.nivel === nivel ? 'border-placar bg-placar/5' : l.nivel < nivel ? 'border-linha opacity-70' : 'border-linha'}`}>
                  <h3 className="mb-1 text-[16px] font-bold"><span className="mr-2 text-placar">Nível {l.nivel}</span>{l.nivel === nivel && <span className="chip !border-placar !text-placar">você está aqui</span>}</h3>
                  {l.itens.length === 0 ? <p className="text-[14px] text-mudo">Sem novidade neste nível.</p> : (
                    <ul className="space-y-1">
                      {l.itens.map((it, i) => (
                        <li key={i} className="text-[14px] text-suave"><strong className="text-texto">{it.rotulo}:</strong> {it.texto}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
