import { useEffect, useState } from 'react';
import { ARMAS } from '../data/armas.js';
import { IconeArma } from './ui.jsx';
import { fichaDoBanco, folegoMaximo, iniciativa } from '../lib/ficha.js';
import { buscarEfeito } from '../regras/efeitos.js';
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

// Símbolo de cada efeito (aparece do lado do card; o texto completo vem ao passar o mouse).
const ICONE_EFEITO = {
  exausto: '😮‍💨', caido: '⬇️', lesionado: '🩹', ego_ferido: '💔', ego_quebrado: '💥', estressado: '😰', confuso: '😵',
  inspirado: '✨', adrenalina: '⚡', furtivo: '🥷', no_ar: '☁️', ego_alto: '🔥', ego_inflado: '🎈',
  adaptado: '🧬', subjugado: '⛓️', orbitando: '🪐', enaltecido: '🙌', destruido: '☠️', travesso: '😈',
};

function Efeitos({ efeitos }) {
  if (!efeitos?.length) return null;
  return (
    <div className="flex shrink-0 flex-col gap-1 pt-1">
      {efeitos.map((e) => {
        const def = buscarEfeito(e.id);
        const positivo = def ? (def.tipo ? def.tipo === 'positivo' : (def.nome && ICONE_EFEITO[e.id] && ['inspirado', 'adrenalina', 'furtivo', 'no_ar', 'ego_alto', 'ego_inflado'].includes(e.id))) : false;
        const nome = e.nome || def?.nome || e.id;
        const dura = (e.rodadas || e.turnos) ? ` (${e.rodadas ? `${e.rodadas} rodada(s) ` : ''}${e.turnos ? `${e.turnos} turno(s)` : ''})` : (e.duracao ? ` (${e.duracao})` : '');
        const dica = `${nome}${e.quantidade > 1 ? ` ×${e.quantidade}` : ''}${dura}${def?.texto ? `\n${def.texto}` : ''}`;
        return (
          <span key={e.id} title={dica} aria-label={dica} role="img"
            className={`relative flex h-6 w-6 cursor-help items-center justify-center rounded-full border bg-black/70 text-[13px] leading-none ${positivo ? 'border-ok' : 'border-perigo'}`}>
            {ICONE_EFEITO[e.id] || (positivo ? '▲' : '▼')}
            {e.quantidade > 1 && <b className="absolute -bottom-1 -right-1 rounded-full bg-black px-1 text-[9px] text-texto">{e.quantidade}</b>}
          </span>
        );
      })}
    </div>
  );
}

const chave = (campanhaId) => `fde-campo-${campanhaId}`;
const lerEstado = (campanhaId) => {
  try { const e = JSON.parse(localStorage.getItem(chave(campanhaId)) || 'null'); if (e && e.times) return { nomes: { A: 'Time A', B: 'Time B', ...e.nomes }, times: e.times, pos: e.pos || {} }; } catch { /* sem dados */ }
  return { nomes: { A: 'Time A', B: 'Time B' }, times: {}, pos: {} };
};

function MiniCard({ row, selecionado, aoClicar, mestre, aoMover, valorAtual, nomes }) {
  const timeDele = valorAtual ? nomes[valorAtual.split(':')[0]] : 'Sem time';
  const f = fichaDoBanco(row);
  const arma = ARMAS.find((a) => a.id === f.armaId);
  const overall = overallDe(statsDoCartao(f));
  const fMax = folegoMaximo(f);
  const folego = Math.min(f.folego ?? fMax, fMax);
  const [r, g, b] = corDoCartao(f);
  return (
    <div className="flex shrink-0 items-start gap-1">
      <Efeitos efeitos={f.efeitos} />
      <div className="w-[124px]">
      <button
        type="button"
        onClick={aoClicar}
        aria-pressed={selecionado}
        title={`${f.nome} · ${row.nome_jogador}`}
        className={`relative block w-full rounded-md border-2 p-1.5 text-left shadow-lg transition-transform hover:-translate-y-0.5 ${selecionado ? 'ring-2 ring-ouro' : ''}`}
        style={{ borderColor: `rgb(${r},${g},${b})`, background: `linear-gradient(160deg, rgba(${r},${g},${b},0.38), rgba(8,10,14,0.92) 70%)` }}
      >
        <span className="mb-1 block truncate text-[10px] font-bold uppercase tracking-[0.14em] text-white/60">{timeDele}</span>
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
    </div>
  );
}

/** Times e posições da campanha (salvos neste aparelho). Usado pelo campo e pela ordem de iniciativa. */
export function useCampo(campanhaId) {
  const [estado, setEstado] = useState(() => lerEstado(campanhaId));
  useEffect(() => { setEstado(lerEstado(campanhaId)); }, [campanhaId]);
  const guardar = (novo) => { setEstado(novo); try { localStorage.setItem(chave(campanhaId), JSON.stringify(novo)); } catch { /* sem espaço */ } };
  return { estado, guardar };
}

/** Ordem de iniciativa (Destreza + Momento): do maior para o menor; empates aparecem marcados. */
export function OrdemIniciativa({ fichas, campo }) {
  const lista = fichas.map((row) => { const f = fichaDoBanco(row); return { row, f, valor: iniciativa(f) }; })
    .sort((a, b) => b.valor - a.valor || (b.f.atributos?.destreza || 0) - (a.f.atributos?.destreza || 0) || a.f.nome.localeCompare(b.f.nome));
  const repetidos = new Set(lista.filter((x, i) => lista.some((y, j) => i !== j && y.valor === x.valor)).map((x) => x.valor));
  return (
    <section className="painel !p-3" aria-label="Ordem de iniciativa">
      <div className="legenda mb-2">Ordem de iniciativa</div>
      {lista.length === 0 ? <p className="text-[14px] text-mudo">Sem fichas ainda.</p> : (
        <ol className="space-y-1.5">
          {lista.map((x, i) => {
            const t = campo.estado.times[x.row.id];
            return (
              <li key={x.row.id} className="flex items-center gap-2 rounded border border-linha bg-black/40 px-2 py-1.5 text-[14px]">
                <span className="w-5 text-center font-bold text-ouro">{i + 1}º</span>
                <span className="min-w-0 flex-1 break-words font-bold uppercase tracking-[0.06em]">{x.f.nome}
                  <span className="block text-[11px] font-normal normal-case tracking-normal text-mudo">{['A', 'B'].includes(t) ? campo.estado.nomes[t] : 'sem time'}</span></span>
                <span className="text-right tabular-nums">{x.valor}{repetidos.has(x.valor) && <span title="Empate: o mestre decide (ex.: rolar um dado)" className="ml-1 text-[11px] text-laranja">empate</span>}</span>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-2 text-[12px] text-mudo">Iniciativa = Destreza + Momento. Em empate, a ordem acima usa a maior Destreza.</p>
    </section>
  );
}

export function CampoMestre({ campo, fichas, abertaId, aoAbrir, mestre = true }) {
  const { estado, guardar } = campo;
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
