import { useEffect, useState } from 'react';
import { ARMAS } from '../data/armas.js';
import { IconeArma } from './ui.jsx';
import { fichaDoBanco, folegoMaximo, iniciativa } from '../lib/ficha.js';
import { CATALOGO_EFEITOS, CATALOGO_EFEITOS_CLASSE, aplicarEfeito, buscarEfeito, removerEfeito } from '../regras/efeitos.js';
import { POSICOES, corDoCartao, overallDe, statsDoCartao } from '../lib/cartaoJogador.js';
import { FORMACOES, avaliarFormacao, buscarFormacao } from '../data/formacoes.js';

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

const EHPOS = ['inspirado', 'adrenalina', 'furtivo', 'no_ar', 'ego_alto', 'ego_inflado'];
const ehPositivo = (id) => { const d = buscarEfeito(id); return d ? (d.tipo ? d.tipo === 'positivo' : EHPOS.includes(id)) : false; };

/** Bolinhas de efeito ao lado do card. Passar o mouse mostra a descrição ao lado; o mestre aplica/remove aqui mesmo. */
function Efeitos({ efeitos, mestre, aoAplicar, aoRemover }) {
  const [menu, setMenu] = useState(false);
  const [dur, setDur] = useState('');
  const [unid, setUnid] = useState('turnos');
  const aplicar = (id) => { aoAplicar(id, dur !== '' && Number(dur) > 0 ? { [unid]: Math.floor(Number(dur)) } : ''); setMenu(false); setDur(''); };
  if (!efeitos?.length && !mestre) return null;
  return (
    <div className="relative flex w-8 shrink-0 flex-col gap-1.5 pt-1">
      {efeitos.map((e) => {
        const def = buscarEfeito(e.id);
        const positivo = ehPositivo(e.id);
        const nome = e.nome || def?.nome || e.id;
        const dura = (e.rodadas || e.turnos) ? [e.rodadas ? `${e.rodadas} rodada(s)` : '', e.turnos ? `${e.turnos} turno(s)` : ''].filter(Boolean).join(' e ') : (e.duracao || '');
        return (
          <div key={e.id} className="group relative">
            <span tabIndex={0} role="img" aria-label={`${nome}. ${def?.texto || ''}`}
              className={`relative flex h-8 w-8 cursor-help items-center justify-center rounded-full border-2 bg-black/70 text-[17px] leading-none ${positivo ? 'border-ok' : 'border-perigo'}`}>
              {ICONE_EFEITO[e.id] || (positivo ? '▲' : '▼')}
              {e.quantidade > 1 && <b className="absolute -bottom-1 -right-1 rounded-full bg-black px-1 text-[10px] text-texto">{e.quantidade}</b>}
            </span>
            <div role="tooltip" className="pointer-events-none absolute left-full top-0 z-40 hidden w-60 pl-2 group-hover:block group-focus-within:block group-hover:pointer-events-auto">
              <div className={`rounded border bg-[#0b0e14] p-2 text-[13px] shadow-xl ${positivo ? 'border-ok' : 'border-perigo'}`}>
                <div className="font-bold uppercase tracking-[0.08em]">{nome}{e.quantidade > 1 ? ` ×${e.quantidade}` : ''}</div>
                {dura && <div className="text-[12px] text-laranja">Dura: {dura}</div>}
                {def?.texto && <p className="mt-1 text-suave">{def.texto}</p>}
                {mestre && <button type="button" className="btn btn-mini btn-perigo mt-2" onClick={() => aoRemover(e.id)}>Remover efeito</button>}
              </div>
            </div>
          </div>
        );
      })}
      {mestre && (
        <div className="relative">
          <button type="button" title="Aplicar efeito" aria-label="Aplicar efeito" aria-expanded={menu} onClick={() => setMenu(!menu)}
            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-dashed border-white/40 bg-black/50 text-[18px] leading-none text-white/70 hover:border-ouro hover:text-ouro">+</button>
          {menu && (
            <div className="absolute left-full top-0 z-50 ml-2 max-h-[340px] w-56 overflow-y-auto rounded border border-ouro/50 bg-[#0b0e14] p-2 shadow-xl">
              <div className="mb-1 flex items-center gap-1 text-[12px] text-suave">
                Duração
                <input type="number" min="1" inputMode="numeric" className="entrada !w-14 !py-0.5 !text-[12px]" value={dur} onChange={(ev) => setDur(ev.target.value)} placeholder="—" aria-label="Duração" />
                <select className="entrada !w-auto !py-0.5 !text-[12px]" value={unid} onChange={(ev) => setUnid(ev.target.value)} aria-label="Unidade"><option value="turnos">turnos</option><option value="rodadas">rodadas</option></select>
              </div>
              {[['Negativos', CATALOGO_EFEITOS.filter((x) => x.tipo === 'negativo')], ['Positivos', CATALOGO_EFEITOS.filter((x) => x.tipo === 'positivo')], ['De classe', CATALOGO_EFEITOS_CLASSE]].map(([titulo, lista]) => (
                <div key={titulo}>
                  <div className="legenda mt-1">{titulo}</div>
                  {lista.map((x) => (
                    <button key={x.id} type="button" title={x.texto} onClick={() => aplicar(x.id)} className="flex w-full items-center gap-2 rounded px-1.5 py-1 text-left text-[13px] hover:bg-white/10">
                      <span className="w-5 text-center">{ICONE_EFEITO[x.id] || (x.tipo === 'positivo' ? '▲' : '▼')}</span>{x.nome}
                    </button>
                  ))}
                </div>
              ))}
              <button type="button" className="btn btn-mini mt-2 w-full" onClick={() => setMenu(false)}>Fechar</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const chave = (campanhaId) => `fde-campo-${campanhaId}`;
const lerEstado = (campanhaId) => {
  try { const e = JSON.parse(localStorage.getItem(chave(campanhaId)) || 'null'); if (e && e.times) return { nomes: { A: 'Time A', B: 'Time B', ...e.nomes }, times: e.times, pos: e.pos || {}, formacoes: e.formacoes || {}, capitaes: e.capitaes || {} }; } catch { /* sem dados */ }
  return { nomes: { A: 'Time A', B: 'Time B' }, times: {}, pos: {}, formacoes: {}, capitaes: {} };
};

/** Formação do time: o mestre escolhe a formação e o capitão; o site confere as condições do livro e mostra a habilidade de capitão. */
function FormacaoDoTime({ formacaoId, capitaoId, jogadores, mestre, aoMudarFormacao, aoMudarCapitao }) {
  const formacao = buscarFormacao(formacaoId);
  const condicoes = avaliarFormacao(formacao, jogadores, capitaoId);
  const valida = formacao && condicoes.every((c) => c.ok === true);
  const [r, g, b] = formacao?.cor || [255, 255, 255];
  return (
    <div className="mb-2 max-w-[420px] rounded border bg-black/55 p-2 text-[13px]" style={{ borderColor: `rgba(${r},${g},${b},0.6)` }}>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1 text-suave">Formação
          <select className="rounded border border-linha bg-black/60 px-1 py-0.5 text-[12px] text-texto" value={formacaoId || ''} disabled={!mestre} onChange={(e) => aoMudarFormacao(e.target.value)} aria-label="Formação do time">
            <option value="">Nenhuma</option>
            {FORMACOES.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </select>
        </label>
        {formacao && (
          <label className="flex items-center gap-1 text-suave">Capitão
            <select className="max-w-[140px] rounded border border-linha bg-black/60 px-1 py-0.5 text-[12px] text-texto" value={capitaoId || ''} disabled={!mestre} onChange={(e) => aoMudarCapitao(e.target.value)} aria-label="Capitão do time">
              <option value="">escolha…</option>
              {jogadores.map((j) => <option key={j.id} value={j.id}>{j.nome}</option>)}
            </select>
          </label>
        )}
        {formacao && <span className={`rounded px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] ${valida ? 'bg-ok/20 text-ok' : 'bg-laranja/20 text-laranja'}`}>{valida ? 'formação válida' : 'condições não cumpridas'}</span>}
      </div>
      {formacao && (
        <details className="mt-1.5" open={!valida}>
          <summary className="cursor-pointer font-bold" style={{ color: `rgb(${r},${g},${b})` }}>Capitão: {formacao.capitao.nome}</summary>
          <p className="mt-1 italic text-mudo">{formacao.frase}</p>
          <p className="mt-1 text-suave"><strong className="text-texto">{formacao.capitao.quando}.</strong> {formacao.capitao.texto}</p>
          <ul className="mt-1 space-y-0.5">
            {condicoes.map((c, i) => <li key={i} className={c.ok === true ? 'text-ok' : c.ok === false ? 'text-laranja' : 'text-mudo'}>{c.ok === true ? '✓' : c.ok === false ? '✗' : '•'} {c.texto}{c.ok === null ? ' (escolha o capitão)' : ''}</li>)}
          </ul>
        </details>
      )}
    </div>
  );
}

function MiniCard({ row, selecionado, aoClicar, mestre, aoMover, valorAtual, nomes, aoSalvar }) {
  const timeDele = valorAtual ? nomes[valorAtual.split(':')[0]] : 'Sem time';
  const f = fichaDoBanco(row);
  const arma = ARMAS.find((a) => a.id === f.armaId);
  const overall = overallDe(statsDoCartao(f));
  const fMax = folegoMaximo(f);
  const folego = Math.min(f.folego ?? fMax, fMax);
  const [r, g, b] = corDoCartao(f);
  return (
    <div className="flex shrink-0 items-start gap-1">
      <Efeitos efeitos={f.efeitos} mestre={mestre}
        aoAplicar={(id, dur) => aoSalvar(row, { ...f, efeitos: aplicarEfeito(f.efeitos, id, dur) })}
        aoRemover={(id) => aoSalvar(row, { ...f, efeitos: removerEfeito(f.efeitos, id) })} />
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
  // Só quem está em campo (Time A ou B) entra na ordem; a reserva não conta até entrar.
  const emCampo = fichas.filter((row) => ['A', 'B'].includes(campo.estado.times[row.id]));
  const reservas = fichas.length - emCampo.length;
  const lista = emCampo.map((row) => { const f = fichaDoBanco(row); return { row, f, valor: iniciativa(f) }; })
    .sort((a, b) => b.valor - a.valor || (b.f.atributos?.destreza || 0) - (a.f.atributos?.destreza || 0) || a.f.nome.localeCompare(b.f.nome));
  const repetidos = new Set(lista.filter((x, i) => lista.some((y, j) => i !== j && y.valor === x.valor)).map((x) => x.valor));
  return (
    <section className="painel !p-3" aria-label="Ordem de iniciativa">
      <div className="legenda mb-2">Ordem de iniciativa</div>
      {lista.length === 0 ? <p className="text-[14px] text-mudo">Ninguém em campo ainda. Coloque os jogadores num time no campo.</p> : (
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
      <p className="mt-2 text-[12px] text-mudo">Iniciativa = Destreza + Momento. Em empate, a ordem acima usa a maior Destreza.{reservas > 0 && ` ${reservas} na reserva não entra${reservas > 1 ? 'm' : ''} na ordem até ir para o campo.`}</p>
    </section>
  );
}

export function CampoMestre({ campo, fichas, abertaId, aoAbrir, aoSalvar, mestre = true }) {
  const { estado, guardar } = campo;
  // valor = '' (reserva) ou 'A:goleiro', 'B:ataque', ...
  const mover = (id, valor) => {
    const times = { ...estado.times }; const pos = { ...estado.pos };
    if (valor) { const [t, p] = valor.split(':'); times[id] = t; pos[id] = p; } else { delete times[id]; delete pos[id]; }
    guardar({ ...estado, times, pos });
  };
  const definirFormacao = (t, id) => guardar({ ...estado, formacoes: { ...estado.formacoes, [t]: id }, capitaes: { ...estado.capitaes, [t]: '' } });
  const definirCapitao = (t, id) => guardar({ ...estado, capitaes: { ...estado.capitaes, [t]: id } });
  const renomear = (t, nome) => guardar({ ...estado, nomes: { ...estado.nomes, [t]: nome } });

  const posDe = (row) => { // posição no campo: a escolhida pelo mestre, ou a da ficha, ou meio-campo
    const p = estado.pos[row.id];
    if (ROTULO_POS[p]) return p;
    return ROTULO_POS[row.posicao] ? row.posicao : 'meio';
  };
  const valorDe = (row) => (['A', 'B'].includes(estado.times[row.id]) ? `${estado.times[row.id]}:${posDe(row)}` : '');
  const reserva = fichas.filter((x) => !['A', 'B'].includes(estado.times[x.id]));
  const card = (row) => <MiniCard key={row.id} row={row} mestre={mestre} nomes={estado.nomes} valorAtual={valorDe(row)} selecionado={abertaId === row.id} aoClicar={() => aoAbrir(row.id)} aoMover={mover} aoSalvar={aoSalvar} />;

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
        <FormacaoDoTime formacaoId={estado.formacoes[t]} capitaoId={doTime.some((x) => x.id === estado.capitaes[t]) ? estado.capitaes[t] : ''} mestre={mestre}
          jogadores={doTime.map((x) => ({ id: x.id, nome: fichaDoBanco(x).nome, pos: posDe(x), ego: fichaDoBanco(x).atributos?.ego }))}
          aoMudarFormacao={(id) => definirFormacao(t, id)} aoMudarCapitao={(id) => definirCapitao(t, id)} />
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
      <div className="relative rounded-lg border border-white/15" style={{ minHeight: "clamp(980px, 130vh, 1300px)", background: 'repeating-linear-gradient(0deg, #1b5e34 0 56px, #1f6b3b 56px 112px)' }}>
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
