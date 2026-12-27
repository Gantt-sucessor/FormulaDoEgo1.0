import { useEffect, useState } from 'react';
import { ARMAS } from '../data/armas.js';
import { IconeArma } from './ui.jsx';
import { fichaDoBanco, folegoMaximo } from '../lib/ficha.js';
import { POSICOES, corDoCartao, overallDe, statsDoCartao } from '../lib/cartaoJogador.js';

// Campo de futebol do mestre: um time em cima, outro embaixo, cada personagem como um mini card.
// Quem está em qual time fica salvo só neste aparelho (localStorage), por campanha — não mexe no banco.
// Linhas do campo, do gol até o ataque (o time de baixo é espelhado). Zaga e lateral dividem a linha da defesa.
const LINHAS = [
  { id: 'goleiro', rotulo: 'Goleiro', pos: ['goleiro'] },
  { id: 'defesa', rotulo: 'Defesa', pos: ['lateral', 'zaga'] },
  { id: 'meio', rotulo: 'Meio-campo', pos: ['meio'] },
  { id: 'ataque', rotulo: 'Ataque', pos: ['ataque'] },
];
const ROTULO_POS = { goleiro: 'Goleiro', zaga: 'Zagueiro', lateral: 'Lateral', meio: 'Meio-campo', ataque: 'Atacante' };

const chave = (campanhaId) => `fde-campo-${campanhaId}`;
const lerEstado = (campanhaId) => {
  try { const e = JSON.parse(localStorage.getItem(chave(campanhaId)) || 'null'); if (e && e.times) return { nomes: { A: 'Time A', B: 'Time B', ...e.nomes }, times: e.times, pos: e.pos || {} }; } catch { /* sem dados */ }
  return { nomes: { A: 'Time A', B: 'Time B' }, times: {}, pos: {} };
};

function MiniCard({ row, selecionado, aoClicar, mestre, aoMover, valorAtual, nomes }) {
  const f = fichaDoBanco(row);
  const arma = ARMAS.find((a) => a.id === f.armaId);
  const overall = overallDe(statsDoCartao(f));
  const fMax = folegoMaximo(f);
  const folego = Math.min(f.folego ?? fMax, fMax);
  const [r, g, b] = corDoCartao(f);
  return (
    <div className="w-[124px] shrink-0">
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
        <select
          className="mt-1 w-full rounded border border-linha bg-black/60 px-1 py-0.5 text-[11px] text-suave"
          value={valorAtual} onChange={(e) => aoMover(row.id, e.target.value)} aria-label={`Time e posição de ${f.nome}`}
        >
          <option value="">Reserva (sem time)</option>
          {['A', 'B'].map((t) => (
            <optgroup key={t} label={nomes[t]}>
              {Object.entries(ROTULO_POS).map(([p, r]) => <option key={t + p} value={`${t}:${p}`}>{r}</option>)}
            </optgroup>
          ))}
        </select>
      )}
    </div>
  );
}

export function CampoMestre({ campanhaId, fichas, abertaId, aoAbrir, mestre = true }) {
  const [estado, setEstado] = useState(() => lerEstado(campanhaId));
  useEffect(() => { setEstado(lerEstado(campanhaId)); }, [campanhaId]);

  const guardar = (novo) => { setEstado(novo); try { localStorage.setItem(chave(campanhaId), JSON.stringify(novo)); } catch { /* sem espaço */ } };
  // valor = '' (reserva) ou 'A:goleiro', 'B:ataque', ...
  const mover = (id, valor) => {
    const times = { ...estado.times }; const pos = { ...estado.pos };
    if (valor) { const [t, p] = valor.split(':'); times[id] = t; pos[id] = p; } else { delete times[id]; delete pos[id]; }
    guardar({ ...estado, times, pos });
  };
  const renomear = (t, nome) => guardar({ ...estado, nomes: { ...estado.nomes, [t]: nome } });

  const posDe = (row) => { // posição no campo: a escolhida pelo mestre, ou a da ficha, ou meio-campo
    const p = estado.pos[row.id];
    if (ROTULO_POS[p]) return p;
    return ROTULO_POS[row.posicao] ? row.posicao : 'meio';
  };
  const valorDe = (row) => (['A', 'B'].includes(estado.times[row.id]) ? `${estado.times[row.id]}:${posDe(row)}` : '');
  const reserva = fichas.filter((x) => !['A', 'B'].includes(estado.times[x.id]));
  const card = (row) => <MiniCard key={row.id} row={row} mestre={mestre} nomes={estado.nomes} valorAtual={valorDe(row)} selecionado={abertaId === row.id} aoClicar={() => aoAbrir(row.id)} aoMover={mover} />;

  // Um time: 4 linhas (gol, defesa, meio, ataque). O time A joga para baixo (gol em cima); o B é espelhado.
  const metade = (t) => {
    const doTime = fichas.filter((x) => estado.times[x.id] === t);
    const linhas = t === 'A' ? LINHAS : [...LINHAS].reverse();
    return (
      <div className="flex flex-1 flex-col px-3 py-3">
        <input
          className="mb-1 w-full max-w-[240px] rounded border border-white/10 bg-black/40 px-2 py-1 text-[13px] font-bold uppercase tracking-[0.14em] text-texto"
          value={estado.nomes[t]} onChange={(e) => renomear(t, e.target.value)} aria-label={`Nome do time ${t}`} readOnly={!mestre}
        />
        <div className="flex flex-1 flex-col justify-around gap-2">
          {linhas.map((l) => {
            const na = doTime.filter((x) => l.pos.includes(posDe(x)));
            return (
              <div key={l.id} className="relative flex min-h-[64px] flex-wrap items-center justify-center gap-3">
                <span className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[11px] uppercase tracking-[0.25em] text-white/25">{l.rotulo}</span>
                {na.map(card)}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section className="mb-5" aria-label="Campo">
      <div className="relative overflow-hidden rounded-lg border border-white/15" style={{ minHeight: "clamp(980px, 130vh, 1300px)", background: 'repeating-linear-gradient(0deg, #1b5e34 0 56px, #1f6b3b 56px 112px)' }}>
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <g fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.35" vectorEffect="non-scaling-stroke">
            <rect x="2" y="2" width="96" height="96" />
            <line x1="2" y1="50" x2="98" y2="50" />
            <rect x="24" y="2" width="52" height="15" />
            <rect x="38" y="2" width="24" height="6" />
            <rect x="24" y="83" width="52" height="15" />
            <rect x="38" y="92" width="24" height="6" />
          </g>
          <ellipse cx="50" cy="50" rx="12" ry="6" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.35" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="relative flex flex-col" style={{ minHeight: 'clamp(980px, 130vh, 1300px)' }}>
          {metade('A')}
          <div className="py-1 text-center text-[11px] uppercase tracking-[0.3em] text-white/40">meio de campo</div>
          {metade('B')}
        </div>
      </div>
      {reserva.length > 0 && (
        <div className="mt-3 rounded border border-linha bg-painel-2 p-3">
          <div className="legenda mb-2">Reserva (sem time) · {reserva.length}</div>
          <div className="flex flex-wrap gap-3">
            {reserva.map(card)}
          </div>
        </div>
      )}
    </section>
  );
}
