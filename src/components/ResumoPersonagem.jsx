/** "Seu personagem": o que já foi escolhido e o que falta. Cada linha leva à etapa correspondente. */
function Linhas({ itens, aoIr }) {
  return (
    <ul className="space-y-1">
      {itens.map((i) => (
        <li key={i.id}>
          <button type="button" onClick={() => aoIr(i.id)}
            className="flex w-full items-start gap-2.5 rounded px-2 py-1.5 text-left hover:bg-white/5">
            <span className={`mt-0.5 text-[15px] leading-none ${i.feito ? 'text-ok' : 'text-mudo'}`} aria-hidden>{i.feito ? '✓' : '○'}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] text-mudo">{i.rotulo}</span>
              <span className={`block truncate text-[15px] ${i.valor ? 'font-semibold text-texto' : 'text-mudo'}`}>{i.valor || 'falta definir'}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Cabecalho({ feitos, total }) {
  return (
    <div className="mb-2">
      <div className="flex items-baseline justify-between">
        <strong className="text-[16px]">{feitos === total ? 'Ficha completa ✓' : 'Seu personagem'}</strong>
        <span className="text-[14px] text-mudo">{feitos}/{total}</span>
      </div>
      <div className="barra mt-1.5"><i style={{ width: `${(feitos / total) * 100}%` }} /></div>
    </div>
  );
}

export function ResumoMovel({ itens, aoIr }) {
  const feitos = itens.filter((i) => i.feito).length;
  return (
    <details className="painel">
      <summary className="cursor-pointer list-none">
        <Cabecalho feitos={feitos} total={itens.length} />
        <span className="text-[13px] text-placar">Ver o que já escolhi ▾</span>
      </summary>
      <div className="mt-2"><Linhas itens={itens} aoIr={aoIr} /></div>
    </details>
  );
}

export function ResumoLateral({ itens, aoIr, existe }) {
  const feitos = itens.filter((i) => i.feito).length;
  return (
    <aside className="painel" aria-label="Resumo do personagem">
      <Cabecalho feitos={feitos} total={itens.length} />
      <Linhas itens={itens} aoIr={aoIr} />
      {!existe && <p className="mt-2 border-t border-linha pt-2 text-[13px] text-mudo">Tudo é salvo sozinho depois que a ficha é criada.</p>}
    </aside>
  );
}
