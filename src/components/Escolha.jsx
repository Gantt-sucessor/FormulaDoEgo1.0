import { useState } from 'react';

function CartaoEscolha({ o, ativo, onClick, icone, extra, className = '' }) {
  const resumo = o.resumo ?? o.tema ?? o.descricao;
  return (
    <button type="button" aria-pressed={ativo} onClick={onClick} className={`cartao flex items-start gap-3 ${ativo ? 'cartao-ativo' : ''} ${className}`}>
      {icone && <span className="mt-0.5 shrink-0">{icone(o)}</span>}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center justify-between gap-x-2">
          <strong className="text-[16px] font-semibold">{o.nome}</strong>
          {extra && <span className="text-[13px]">{extra(o)}</span>}
        </span>
        {resumo && <span className={`mt-0.5 block text-[14px] leading-snug text-suave ${ativo ? '' : 'line-clamp-3'}`}>{resumo}</span>}
      </span>
    </button>
  );
}

/**
 * Escolha por cartões no lugar da lista suspensa: dá para comparar as opções de relance.
 * Depois de escolher, só o cartão escolhido fica visível, com "Trocar" e "Limpar".
 */
export function Escolha({ valor, onChange, opcoes, icone, extra, aviso }) {
  const [aberto, setAberto] = useState(false);
  const sel = opcoes.find((o) => o.id === valor);

  if (!opcoes.length) return <p className="text-[14px] text-mudo">{aviso || 'Sem opções disponíveis.'}</p>;

  if (sel && !aberto) {
    return (
      <div className="flex flex-wrap items-start gap-2">
        <CartaoEscolha o={sel} ativo icone={icone} extra={extra} className="!w-auto min-w-[220px] flex-1" />
        <div className="flex gap-2">
          <button type="button" className="btn btn-mini" onClick={() => setAberto(true)}>Trocar</button>
          <button type="button" className="btn btn-mini btn-fantasma" onClick={() => onChange('')}>Limpar</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {opcoes.map((o) => (
          <CartaoEscolha key={o.id} o={o} ativo={o.id === valor} icone={icone} extra={extra}
            onClick={() => { onChange(o.id); setAberto(false); }} />
        ))}
      </div>
      {sel && <button type="button" className="btn btn-mini btn-fantasma mt-2" onClick={() => setAberto(false)}>Manter a escolha atual</button>}
    </div>
  );
}
