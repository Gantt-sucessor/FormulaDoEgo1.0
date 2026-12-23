import { useEffect, useState } from 'react';
import { SUPLEMENTOS } from '../lib/suplementos.js';
import { AnimacaoSuplemento } from './AnimacaoSuplemento.jsx';

// Botão compacto do suplemento (com foto de fundo opcional) + painel com as regras novas quando ligado.
// A foto e os quadros da animação são configurados em data/cavalaria.js (imagemBotao, quadros).
export function BotaoSuplemento({ id = 'cavalaria_inglesa', ativo, alternar, bloqueio = null, avisar }) {
  const [aberto, setAberto] = useState(false);
  const [tocando, setTocando] = useState(false);
  const [foto, setFoto] = useState(null);
  const suplemento = SUPLEMENTOS[id];
  const { imagemBotao, posicaoBotao, quadros = [], video, mecanicas = [], formacoes = [] } = suplemento;
  const temAnimacao = quadros.length > 0 || !!video?.arquivo;

  // Só usa a foto se o arquivo existir (sem ela, o botão fica no fundo liso)
  useEffect(() => {
    if (!imagemBotao) return undefined;
    const img = new Image();
    img.onload = () => setFoto(imagemBotao);
    img.onerror = () => setFoto(null);
    img.src = imagemBotao;
    return () => { img.onload = null; img.onerror = null; };
  }, [imagemBotao]);

  const clicar = () => {
    // A ficha está numa mesa que não habilitou o suplemento: não deixa ligar
    if (!ativo && bloqueio) { avisar?.(bloqueio); return; }
    if (!ativo && temAnimacao) setTocando(true); // a animação toca ao ATIVAR
    alternar();
  };
  const travado = !ativo && !!bloqueio;

  return (
    <div className="mb-3">
      <button
        type="button"
        aria-pressed={ativo}
        aria-disabled={travado || undefined}
        onClick={clicar}
        className={`suplemento-botao ${ativo ? 'suplemento-ativo' : ''} ${travado ? 'suplemento-travado' : ''}`}
        style={foto ? { '--foto': `url("${foto}")`, '--foto-pos': posicaoBotao || 'center' } : undefined}
        title={travado ? bloqueio : 'Ativa as armas, habilidades modulares e regras do suplemento'}
      >
        <span className="suplemento-rotulo">⚔ {suplemento.nome}</span>
        <span className="suplemento-estado">{ativo ? 'ativado' : travado ? '🔒 bloqueado na mesa' : 'ativar'}</span>
      </button>

      {travado && <p className="mt-1 text-[13px] text-mudo">{bloqueio}</p>}
      {ativo && bloqueio && (
        <p role="alert" className="mt-2 rounded border border-laranja/60 bg-laranja/5 p-2 text-[14px] text-laranja">
          ⚠ {bloqueio} Enquanto isso, esta ficha não pode ficar nessa mesa: desative o suplemento aqui ou peça ao mestre para habilitá-lo.
        </p>
      )}
      {ativo && (
        <div className="painel mt-2 p-3!">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="min-w-0 flex-1 text-[14px] text-suave">{suplemento.descricao}</p>
            <div className="flex gap-2">
              {temAnimacao && <button type="button" className="btn btn-mini btn-fantasma" onClick={() => setTocando(true)}>▶ Ver animação</button>}
              <button type="button" className="btn btn-mini btn-fantasma" onClick={() => setAberto((v) => !v)}>{aberto ? 'Esconder regras' : 'Ver regras'}</button>
            </div>
          </div>
          {aberto && mecanicas.map((m) => (
            <div key={m.id} className="mt-3">
              <h3 className="titulo-pagina !text-[16px]">{m.nome}</h3>
              {m.texto.map((p, i) => <p key={i} className="mt-1 text-[14px] text-suave">{p}</p>)}
            </div>
          ))}
          {aberto && formacoes.length > 0 && (
            <div className="mt-3">
              <h3 className="titulo-pagina !text-[16px]">Formações</h3>
              {formacoes.map((fm) => (
                <details key={fm.id} className="retratil mt-2 rounded border border-linha bg-black/30 p-2">
                  <summary className="cursor-pointer text-[14px] font-semibold text-placar">{fm.nome} · {fm.habilidade.nome}</summary>
                  <p className="mt-1 text-[13px] italic text-mudo">“{fm.frase}”</p>
                  <p className="mt-2 text-[13px] text-suave"><strong>Condições:</strong> {fm.condicoes.join(' ')}</p>
                  <p className="mt-1 text-[13px] text-suave"><strong>Habilidade de capitão (1x por partida):</strong> {fm.habilidade.texto}</p>
                </details>
              ))}
            </div>
          )}
        </div>
      )}

      {tocando && <AnimacaoSuplemento quadros={quadros} video={video} aoFim={() => setTocando(false)} />}
    </div>
  );
}
