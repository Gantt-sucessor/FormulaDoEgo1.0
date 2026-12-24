import { useEffect, useRef, useState } from 'react';
import { ARMAS } from '../data/armas.js';
import { definirFotoCard } from '../api/fichas.js';
import { caminhoIconeArma } from '../data/icones-armas.js';
import {
  POSICOES, statsDoCartao, overallDe, raridadeDe, corDoCartao, lerFoto, guardarFoto, prepararFoto, cartaoComoImagem,
} from '../lib/cartaoJogador.js';

/** Número que "rola" até o novo valor (some a animação se o usuário prefere menos movimento). */
function useContagem(alvo) {
  const [mostrado, setMostrado] = useState(alvo);
  const atual = useRef(alvo);
  useEffect(() => {
    const reduzido = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduzido || atual.current === alvo) { atual.current = alvo; setMostrado(alvo); return undefined; }
    const de = atual.current; const t0 = performance.now(); let raf;
    const passo = (t) => {
      const p = Math.min(1, (t - t0) / 450);
      const v = Math.round(de + (alvo - de) * (1 - (1 - p) ** 3));
      atual.current = v; setMostrado(v);
      if (p < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [alvo]);
  return mostrado;
}

function Numero({ valor, className }) {
  const v = useContagem(valor);
  return <span className={className}>{v}</span>;
}

const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
/** Nomes longos usam letra menor para caber no card. */
const nomeTamanho = (nome) => { const n = (nome || '').trim().length; return n <= 12 ? 20 : n <= 18 ? 17 : n <= 26 ? 14 : 12; };
const FORMA = 'polygon(8% 0, 50% 3%, 92% 0, 100% 6%, 100% 90%, 50% 100%, 0 90%, 0 6%)';

/** Card do jogador: os números mudam conforme a ficha é preenchida. A foto é a da arma ou a que o jogador escolher. */
export function CartaoJogador({ f, fichaId, toast, atualizar, somenteLeitura = false }) {
  const arma = ARMAS.find((a) => a.id === f.armaId);
  const stats = statsDoCartao(f);
  const overall = overallDe(stats);
  const raridade = raridadeDe(f.nivel);
  const cor = corDoCartao(f);
  const [fotoLocal, setFotoLocal] = useState(() => lerFoto(fichaId));
  const [armaFalhou, setArmaFalhou] = useState(false);
  const entrada = useRef(null);
  const fotoPropria = f.fotoCard || fotoLocal;

  useEffect(() => { setFotoLocal(lerFoto(fichaId)); }, [fichaId]);
  useEffect(() => { setArmaFalhou(false); }, [f.armaId]);

  const fotoArma = f.armaId && !armaFalhou ? caminhoIconeArma(f.armaId) : null;
  const foto = fotoPropria || fotoArma;
  const mostrarToast = (m, t) => (toast ? toast(m, t) : undefined);
  const semColuna = (e) => /foto_card/i.test(e?.message || '') || /column|coluna/i.test(e?.message || '');

  const gravar = async (url) => {
    guardarFoto(fichaId, url); // cópia neste aparelho (vale mesmo se o banco falhar)
    setFotoLocal(url);
    if (!fichaId) return mostrarToast(url ? 'Foto escolhida. Ela vai para a ficha assim que você criá-la.' : 'Foto removida.');
    try {
      await definirFotoCard(fichaId, url);
      atualizar?.({ fotoCard: url });
      return mostrarToast(url ? 'Foto do card salva na ficha.' : 'Foto do card removida.');
    } catch (e) {
      return mostrarToast(semColuna(e)
        ? 'O banco ainda não tem a coluna da foto (rode supabase/migracao-foto-card.sql). Por enquanto ela fica só neste aparelho.'
        : 'Não consegui salvar a foto na ficha; ela ficou só neste aparelho.', 'erro');
    }
  };

  // Ficha recém-criada com foto escolhida antes: manda para o banco uma vez.
  const enviada = useRef(false);
  useEffect(() => {
    if (somenteLeitura || !fichaId || !fotoLocal || f.fotoCard || enviada.current) return;
    enviada.current = true;
    definirFotoCard(fichaId, fotoLocal).then(() => atualizar?.({ fotoCard: fotoLocal })).catch(() => {});
  }, [fichaId, fotoLocal, f.fotoCard]);

  const escolher = async (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    try { await gravar(await prepararFoto(arquivo)); } catch (err) { mostrarToast(err.message, 'erro'); }
  };
  const voltarFotoDaArma = () => gravar('');

  const baixar = async () => {
    const url = await cartaoComoImagem({
      nome: f.nome, arma: arma?.nome, nivel: f.nivel, posicao: POSICOES[f.posicao], stats, overall, cor, corBorda: raridade.cor, fotoSrc: foto,
    });
    const a = document.createElement('a');
    a.href = url; a.download = `${(f.nome || 'jogador').trim().replace(/\s+/g, '-')}-card.png`; a.click();
  };

  return (
    <div>
      <div className="mx-auto w-full max-w-[260px]" style={{ filter: `drop-shadow(0 0 14px ${rgb(cor, 0.45)})` }}>
        <div style={{ aspectRatio: '3 / 4', clipPath: FORMA, background: rgb(raridade.cor), padding: 3 }}>
          <div className="relative h-full w-full overflow-hidden text-white" style={{
            clipPath: FORMA, background: `linear-gradient(135deg, ${rgb(cor, 0.5)}, #06080f 50%, ${rgb(cor, 0.3)})`,
          }}>
            {foto ? (
              <img src={foto} alt="" className="absolute inset-x-0 top-0 h-[78%] w-full object-cover object-top"
                onError={() => (fotoPropria ? setFotoLocal('') : setArmaFalhou(true))} />
            ) : (
              <div className="absolute inset-x-0 top-[10%] flex justify-center text-[110px] leading-none opacity-30" aria-hidden>👤</div>
            )}
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.92) 78%)' }} />
            <div className="absolute left-[9%] top-[5%] leading-none drop-shadow">
              <Numero valor={overall} className="block text-[46px] font-extrabold tabular-nums" />
              <span className="mt-1 block text-[15px] font-bold">{POSICOES[f.posicao] || '—'}</span>
              <span className="mt-1 block text-[12px] font-bold" style={{ color: rgb(raridade.cor) }}>NV {f.nivel}</span>
            </div>
            <div className="absolute inset-x-0 bottom-[10%] px-[9%] text-center">
              <div className="line-clamp-2 break-words font-extrabold uppercase leading-tight tracking-wide drop-shadow" style={{ fontSize: nomeTamanho(f.nome) }}>{f.nome.trim() || 'Seu jogador'}</div>
              <div className="mb-1.5 mt-0.5 truncate text-[11px] font-semibold uppercase tracking-widest" style={{ color: rgb(cor) }}>{arma?.nome || 'sem arma'}</div>
              <div className="grid grid-cols-3 gap-y-1">
                {stats.map((s) => (
                  <div key={s.id} className="leading-tight">
                    <Numero valor={s.valor} className="block text-[17px] font-extrabold tabular-nums" />
                    <span className="block text-[10px] font-semibold text-white/70">{s.sigla}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {!somenteLeitura && <button type="button" className="btn btn-mini btn-fantasma" onClick={() => entrada.current?.click()}>📷 {fotoPropria ? 'Trocar foto' : fotoArma ? 'Usar outra foto' : 'Escolher foto'}</button>}
        {!somenteLeitura && fotoPropria && fotoArma && <button type="button" className="btn btn-mini btn-fantasma" onClick={voltarFotoDaArma}>Foto da arma</button>}
        <button type="button" className="btn btn-mini btn-fantasma" onClick={baixar}>⬇ Baixar card</button>
        {!somenteLeitura && <input ref={entrada} type="file" accept="image/*" className="hidden" onChange={escolher} />}
      </div>
      <p className="mt-1 text-center text-[12px] text-mudo">Card {raridade.nome}{somenteLeitura ? '' : ' · a foto fica salva na ficha'}.</p>
    </div>
  );
}
