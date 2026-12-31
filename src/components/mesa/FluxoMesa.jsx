import { MARCAS_DESPERTAR, TIPOS_AURA, calcularPercentualFluxoComUsos } from '../../data/fluxo.js';
import { Secao } from '../ui.jsx';
import { Termo } from '../Termo.jsx';
import { som } from '../../lib/som.js';

export function FluxoMesa({ f, atualizar, registrar, toast }) {
  const fl = f.fluxo;
  const aura = TIPOS_AURA.find((t) => t.id === fl.auraTipo);
  const todas = Object.values(MARCAS_DESPERTAR).flat();
  const calculado = calcularPercentualFluxoComUsos(fl.marcasConhecidas, fl.marcasUsos);
  const anotado = typeof fl.percentualAnotado === 'number' ? fl.percentualAnotado : null; // anotado na mão tem prioridade sobre o cálculo das marcas
  const atual = anotado ?? calculado;
  const anotar = (v) => atualizar({ fluxo: { ...fl, percentualAnotado: v === null ? null : Math.max(0, Math.min(999, Math.round(v))) } });
  const necessario = aura ? aura.percentual_necessario : null;
  const pronto = aura && atual >= necessario;

  const usarMarca = (id) => atualizar({ fluxo: { ...fl, marcasUsos: { ...fl.marcasUsos, [id]: (fl.marcasUsos[id] || 0) + 1 } } });
  const desfazer = (id) => atualizar({ fluxo: { ...fl, marcasUsos: { ...fl.marcasUsos, [id]: Math.max(0, (fl.marcasUsos[id] || 0) - 1) } } });

  const alternarFluxo = () => {
    const ligando = !fl.ativo;
    // Ao ligar: usos de marca zeram e as habilidades "uma vez em fluxo" ficam disponíveis de novo.
    atualizar({ fluxo: { ...fl, ativo: ligando, marcasUsos: ligando ? {} : fl.marcasUsos }, usadasFluxo: [] });
    som.tocar(ligando ? 'fluxo' : 'encerrar');
    toast(ligando ? 'Fluxo ativado!' : 'Fluxo desativado.');
    registrar(ligando ? 'Entrou em fluxo' : 'Saiu do fluxo', ligando ? `Aura ${aura?.nome || ''}: ${atual}% (precisava de ${necessario}%).` : '');
  };

  return (
    <Secao titulo="Fluxo" tag={fl.ativo ? '● ativo' : 'inativo'} className={fl.ativo ? 'painel-neon' : ''}>
      {!aura ? (
        <p className="text-[15px] text-mudo">Escolha o tipo de Aura na aba <strong>Talentos &amp; Fluxo</strong> para definir a % necessária.</p>
      ) : (
        <>
          <div className="mb-2 flex items-end justify-between">
            <div><span className="legenda">% atual</span><div className={`text-3xl font-bold ${pronto ? 'text-ok glow-placar' : 'text-texto'}`}>{atual}%</div></div>
            <div className="text-right"><span className="legenda"><Termo id="aura">Aura</Termo> {aura.nome}</span><div className="text-xl text-suave">precisa de {necessario}%</div></div>
          </div>
          <div className="barra mb-4"><i style={{ width: `${Math.min(100, (atual / necessario) * 100)}%` }} /></div>
        </>
      )}
      <div className="mb-4 rounded border border-linha p-3">
        <div className="legenda mb-1">Anotar % de Fluxo na mão</div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-mini" onClick={() => anotar(atual - 10)}>−10</button>
          <button type="button" className="btn btn-mini" onClick={() => anotar(atual - 5)}>−5</button>
          <input type="number" inputMode="numeric" min="0" className="entrada !w-24 !py-1.5" aria-label="Porcentagem de Fluxo" value={anotado ?? ''} placeholder={String(calculado)} onChange={(e) => anotar(e.target.value === '' ? null : Number(e.target.value))} />
          <span className="text-[14px] text-suave">%</span>
          <button type="button" className="btn btn-mini" onClick={() => anotar(atual + 5)}>+5</button>
          <button type="button" className="btn btn-mini" onClick={() => anotar(atual + 10)}>+10</button>
          <button type="button" className="btn btn-mini" title="Sem marcas: todo o time recebe +10% de fluxo quando um aliado marca gol" onClick={() => anotar(atual + 10)}>Gol do time +10%</button>
          <button type="button" className="btn btn-mini" title="Sem marcas: quem teve participação no gol recebe +5% adicional" onClick={() => anotar(atual + 5)}>Participei do gol +5%</button>
          {anotado !== null && <button type="button" className="btn btn-mini btn-fantasma" onClick={() => anotar(null)}>usar o cálculo das marcas ({calculado}%)</button>}
        </div>
        <p className="mt-1 text-[12px] text-mudo">{anotado !== null ? 'Valor anotado por você; vale no lugar do cálculo das marcas.' : 'Sem anotação: o número vem das marcas usadas. Escreva aqui para anotar à mão.'} Fluxo sem marcas: todo o time ganha +10% quando um aliado marca gol, e quem participou do gol ganha +5% a mais.</p>
      </div>
      {fl.marcasConhecidas.length === 0 ? (
        <p className="mb-3 text-[15px] text-mudo">Marque as marcas de despertar que você conhece na aba Talentos &amp; Fluxo.</p>
      ) : (
        <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {fl.marcasConhecidas.map((id) => {
            const m = todas.find((x) => x.id === id);
            if (!m) return null;
            const usos = fl.marcasUsos[id] || 0;
            return (
              <div key={id} className="cartao !p-2">
                <button type="button" className="w-full text-left" onClick={() => usarMarca(id)}>
                  <div className="text-[15px] font-semibold">{m.nome}</div>
                  <div className="text-[13px] text-suave">+{m.recompensa}% · usada {usos}×</div>
                </button>
                {usos > 0 && <button type="button" className="btn btn-mini btn-fantasma mt-1" onClick={() => desfazer(id)}>desfazer 1</button>}
              </div>
            );
          })}
        </div>
      )}
      <button type="button" className={`btn w-full ${fl.ativo ? 'btn-perigo' : 'btn-primario'}`} disabled={!fl.ativo && !pronto} onClick={alternarFluxo}>
        {fl.ativo ? 'Desativar fluxo' : 'Ativar fluxo'}
      </button>
    </Secao>
  );
}
