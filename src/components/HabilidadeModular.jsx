// Cartão de uma habilidade modular (suplementos). Mostra pré-requisito, siglas do livro e texto.
export function HabilidadeModular({ h }) {
  const siglas = [['Esf.', h.esf], ['Dis.', h.dis], ['Dur.', h.dur], ['TdA', h.tda], ['G.Ex.', h.gex]].filter(([, v]) => v);
  return (
    <div className="cartao">
      <div className="flex flex-wrap items-center gap-2">
        <strong className="text-[16px]">{h.nome}</strong>
        <span className="chip">modular</span>
      </div>
      {h.frase && <p className="mt-1 text-[14px] italic text-mudo">{h.frase}</p>}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {siglas.map(([k, v]) => <span key={k} className="chip"><strong>{k}</strong>&nbsp;{v}</span>)}
      </div>
      {h.requisito && <p className="mt-2 text-[14px] text-placar">{h.requisito}</p>}
      <p className="mt-2 whitespace-pre-line text-[14px] text-suave">{h.texto}</p>
    </div>
  );
}