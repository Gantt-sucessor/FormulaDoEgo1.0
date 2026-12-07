import { useState } from 'react';
import { SUPLEMENTO_CAVALARIA, MECANICAS_CAVALARIA } from '../data/cavalaria.js';

// Botão-banner ativável do suplemento + painel com as regras novas quando ligado.
export function BotaoSuplemento({ ativo, alternar }) {
  const [aberto, setAberto] = useState(false);
  return (
    <div className="mb-3">
      <button
        type="button"
        aria-pressed={ativo}
        onClick={alternar}
        className={`btn w-full justify-between ${ativo ? '' : 'btn-fantasma'}`}
        title="Ativa as armas, habilidades modulares e regras do suplemento"
      >
        <span>⚔ {SUPLEMENTO_CAVALARIA.nome}</span>
        <span className="text-[12px] uppercase tracking-[0.12em]">{ativo ? 'ativado' : 'desativado'}</span>
      </button>

      {ativo && (
        <div className="painel mt-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="legenda">Suplemento ativo · por {SUPLEMENTO_CAVALARIA.autor}</div>
              <p className="text-[13px] text-suave">{SUPLEMENTO_CAVALARIA.descricao}</p>
            </div>
            <button type="button" className="btn btn-mini btn-fantasma" onClick={() => setAberto((v) => !v)}>{aberto ? 'Esconder regras' : 'Ver regras'}</button>
          </div>
          {aberto && MECANICAS_CAVALARIA.map((m) => (
            <div key={m.id} className="mt-3">
              <h3 className="titulo-pagina !text-[16px]">{m.nome}</h3>
              {m.texto.map((p, i) => <p key={i} className="mt-1 text-[13px] text-suave">{p}</p>)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}