import { useEffect, useState } from 'react';
import { ARMAS } from '../data/armas.js';
import { IconeArma } from './ui.jsx';
import { fichaDoBanco, folegoMaximo } from '../lib/ficha.js';
import { POSICOES, corDoCartao, overallDe, statsDoCartao } from '../lib/cartaoJogador.js';

// Campo de futebol do mestre: um time em cima, outro embaixo, cada personagem como um mini card.
// Quem está em qual time fica salvo só neste aparelho (localStorage), por campanha — não mexe no banco.
const chave = (campanhaId) => `fde-campo-${campanhaId}`;
const lerEstado = (campanhaId) => {
  try { const e = JSON.parse(localStorage.getItem(chave(campanhaId)) || 'null'); if (e && e.times) return { nomes: { A: 'Time A', B: 'Time B', ...e.nomes }, times: e.times }; } catch { /* sem dados */ }
  return { nomes: { A: 'Time A', B: 'Time B' }, times: {} };
};

function MiniCard({ row, selecionado, aoClicar, mestre, aoMover }) {
  const f = fichaDoBanco(row);
  const arma = ARMAS.find((a) => a.id === f.armaId);
  const overall = overallDe(statsDoCartao(f));
  const fMax = folegoMaximo(f);
  const folego = Math.min(f.folego ?? fMax, fMax);
  const [r, g, b] = corDoCartao(f);
  return (
    <div className="w-[118px] shrink-0">
      <button
        type="button"
        onClick={aoClicar}
        aria-pressed={selecionado}
        title={`${f.nome} · ${row.nome_jogador}`}
        className={`relative block w-full rounded-md border-2 p-1.5 text-left shadow-lg transition-transform hover:-translate-y-0.5 ${selecionado ? 'ring-2 ring-ouro' : ''}`}
        style={{ borderColor: `rgb(${r},${g},${b})`, background: `linear-gradient(160deg, rgba(${r},${g},${b},0.38), rgba(8,10,14,0.92) 70%)` }}
      >
        <span className="flex items-start justify-between">
          <span>
            <span className="block text-[26px] font-extrabold leading-none tabular-nums">{overall}</span>
            <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-suave">{POSICOES[f.posicao] || 'JOG'}</span>
          </span>
          <IconeArma id={arma?.id} nome={arma?.nome || f.nome} tamanho={34} />
        </span>
        <span className="mt-1 block break-words text-[12px] font-bold uppercase leading-tight tracking-[0.06em]">{f.nome}</span>
        <span className="block text-[11px] text-mudo">nív. {f.nivel}{f.comBola ? ' · ● bola' : ''}</span>
        <span className="mt-1 block h-1 rounded bg-black/60"><i className="block h-full rounded bg-placar" style={{ width: `${fMax ? (folego / fMax) * 100 : 0}%` }} /></span>
      </button>
      {mestre && (
        <div className="mt-1 flex justify-center gap-1 text-[11px]">
          {['A', 'B', ''].map((t) => (
            <button key={t || 'r'} type="button" className="rounded border border-linha bg-black/50 px-1.5 py-0.5 text-suave hover:text-texto" onClick={() => aoMover(row.id, t)}>{t ? `→ ${t}` : 'reserva'}</button>
          ))}
        </div>
      )}
    </div>
  );
}

export function CampoMestre({ campanhaId, fichas, abertaId, aoAbrir, mestre = true }) {
  const [estado, setEstado] = useState(() => lerEstado(campanhaId));
  useEffect(() => { setEstado(lerEstado(campanhaId)); }, [campanhaId]);

  const guardar = (novo) => { setEstado(novo); try { localStorage.setItem(chave(campanhaId), JSON.stringify(novo)); } catch { /* sem espaço */ } };
  const mover = (id, time) => { const times = { ...estado.times }; if (time) times[id] = time; else delete times[id]; guardar({ ...estado, times }); };
  const renomear = (t, nome) => guardar({ ...estado, nomes: { ...estado.nomes, [t]: nome } });

  const doTime = (t) => fichas.filter((x) => estado.times[x.id] === t);
  const reserva = fichas.filter((x) => !['A', 'B'].includes(estado.times[x.id]));

  const metade = (t) => (
    <div className="px-3 py-3">
      <input
        className="mb-2 w-full max-w-[220px] rounded border border-white/10 bg-black/40 px-2 py-1 text-[13px] font-bold uppercase tracking-[0.14em] text-texto"
        value={estado.nomes[t]} onChange={(e) => renomear(t, e.target.value)} aria-label={`Nome do time ${t}`} readOnly={!mestre}
      />
      <div className="flex min-h-[110px] flex-wrap items-start justify-center gap-3">
        {doTime(t).length === 0
          ? <p className="self-center text-[14px] text-white/50">Ninguém aqui ainda. Use “→ {t}” nos cards da reserva.</p>
          : doTime(t).map((row) => <MiniCard key={row.id} row={row} mestre={mestre} selecionado={abertaId === row.id} aoClicar={() => aoAbrir(row.id)} aoMover={mover} />)}
      </div>
    </div>
  );

  return (
    <section className="mb-5" aria-label="Campo">
      <div className="relative overflow-hidden rounded-lg border border-white/15" style={{ background: 'repeating-linear-gradient(0deg, #1b5e34 0 56px, #1f6b3b 56px 112px)' }}>
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <g fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.35" vectorEffect="non-scaling-stroke">
            <rect x="2" y="2" width="96" height="96" />
            <line x1="2" y1="50" x2="98" y2="50" />
            <rect x="30" y="2" width="40" height="14" />
            <rect x="40" y="2" width="20" height="6" />
            <rect x="30" y="84" width="40" height="14" />
            <rect x="40" y="92" width="20" height="6" />
          </g>
          <ellipse cx="50" cy="50" rx="11" ry="9" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.35" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="relative">
          {metade('A')}
          <div className="mx-3 border-t border-white/0 py-1 text-center text-[11px] uppercase tracking-[0.3em] text-white/40">meio de campo</div>
          {metade('B')}
        </div>
      </div>
      {reserva.length > 0 && (
        <div className="mt-3 rounded border border-linha bg-painel-2 p-3">
          <div className="legenda mb-2">Reserva (sem time) · {reserva.length}</div>
          <div className="flex flex-wrap gap-3">
            {reserva.map((row) => <MiniCard key={row.id} row={row} mestre={mestre} selecionado={abertaId === row.id} aoClicar={() => aoAbrir(row.id)} aoMover={mover} />)}
          </div>
        </div>
      )}
    </section>
  );
}
