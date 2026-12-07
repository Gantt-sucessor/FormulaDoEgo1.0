import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { PATCHES, TIPOS_PATCH } from '../data/patchnotes.js';

const CHAVE = 'fde-patch-visto';
const lerVisto = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
const dataBR = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

/** Botão "Novidades" do topo: abre a lista de atualizações. Bolinha enquanto houver patch não visto. */
export function PatchNotes() {
  const [aberto, setAberto] = useState(false);
  const [visto, setVisto] = useState(lerVisto);
  const novo = PATCHES.length > 0 && visto !== PATCHES[0].id;

  const abrir = () => {
    setAberto(true);
    try { localStorage.setItem(CHAVE, PATCHES[0].id); } catch { /* sem storage */ }
    setVisto(PATCHES[0].id);
  };

  useEffect(() => {
    if (!aberto) return undefined;
    const tecla = (e) => { if (e.key === 'Escape') setAberto(false); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [aberto]);

  return (
    <>
      <button type="button" onClick={abrir} aria-haspopup="dialog" title="Ver o que foi atualizado"
        className="relative px-2.5 py-1.5 text-[13px] font-semibold uppercase tracking-[0.16em] text-suave hover:text-texto">
        Novidades
        {novo && <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-placar" aria-label="há novidades" />}
      </button>

      {aberto && createPortal(
        <div className="fixed inset-0 z-[150] flex items-start justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-8" onClick={() => setAberto(false)}>
          <div role="dialog" aria-modal="true" aria-label="Patch notes" className="painel entra relative my-auto w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="titulo-pagina !text-[clamp(20px,4vw,28px)]">Patch notes</h2>
                <p className="text-[14px] text-mudo">Versão atual {PATCHES[0]?.versao} · atualizado em {PATCHES[0] && dataBR(PATCHES[0].data)}</p>
              </div>
              <button type="button" className="btn btn-mini btn-fantasma" onClick={() => setAberto(false)} aria-label="Fechar">✕ Fechar</button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
              {PATCHES.map((p, idx) => (
                <article key={p.id} className={`rounded border p-3 ${idx === 0 ? 'border-placar/50 bg-white/[0.03]' : 'border-linha'}`}>
                  <header className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className="text-[17px] font-bold">
                      <span className="mr-2 text-placar">v{p.versao}</span>{p.titulo}
                      {idx === 0 && <span className="chip ml-2 !border-placar !text-placar">mais recente</span>}
                    </h3>
                    <time dateTime={p.data} className="text-[14px] text-mudo">{dataBR(p.data)}</time>
                  </header>
                  <ul className="space-y-1.5">
                    {p.itens.map((it, i) => {
                      const t = TIPOS_PATCH[it.tipo] || TIPOS_PATCH.melhoria;
                      return (
                        <li key={i} className="flex items-start gap-2 text-[15px] text-suave">
                          <span className={`chip mt-0.5 shrink-0 !text-[12px] ${t.cor}`}>{t.rotulo}</span>
                          <span>{it.texto}</span>
                        </li>
                      );
                    })}
                  </ul>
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
