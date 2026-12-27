import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { som } from '../lib/som.js';

/* ============================================================
   ANIMAÇÃO DO SUPLEMENTO
   1) CLIPE (opcional): `video: { arquivo, inicio, fim, volume }` toca o trecho [inicio, fim] (segundos) COM o som
      do próprio vídeo (respeita o botão ♪ do topo). Se o arquivo não existir, pula direto para os quadros.
   2) QUADROS de mangá: `quadros: [{ imagem, suave, quem, fala, tempo }]` (veja data/cavalaria.js), em sequência.
   O último quadro FICA na tela até o jogador clicar em "Pular" (ou apertar Esc/Enter). Durante o clipe, clique
   não faz nada (evita pular sem querer): use o botão "Pular". Quadro com `suave: true` perde a moldura e funde
   as bordas no fundo. Sem clipe e sem nenhuma imagem existente, nada aparece.
   ============================================================ */

function carregar(url) {
  return new Promise((ok) => {
    const img = new Image();
    const fim = (certo) => ok(certo ? url : null);
    img.onload = () => fim(true);
    img.onerror = () => fim(false);
    setTimeout(() => fim(false), 5000);
    img.src = url;
  });
}

export function AnimacaoSuplemento({ quadros = [], video, aoFim }) {
  const [lista, setLista] = useState(null);
  const [i, setI] = useState(0);
  const [fase, setFase] = useState(video?.arquivo ? 'clipe' : 'quadros');
  const terminou = useRef(false);
  const clipe = useRef(null);

  const encerrar = () => { if (!terminou.current) { terminou.current = true; aoFim?.(); } };

  // Carrega as imagens dos quadros (enquanto o clipe toca)
  useEffect(() => {
    let vivo = true;
    Promise.all(quadros.map((q) => carregar(q.imagem))).then((urls) => {
      if (vivo) setLista(quadros.filter((_, k) => urls[k]));
    });
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Acabou o clipe e não há quadros: encerra
  useEffect(() => { if (fase === 'quadros' && lista && !lista.length) encerrar(); }, [fase, lista]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Clipe ----
  const vol = video?.volume ?? 0.9;
  const inicio = video?.inicio || 0;
  const fimClipe = video?.fim || null;
  const comecarClipe = () => {
    const v = clipe.current;
    if (!v) return;
    try { v.currentTime = inicio; } catch { /* sem metadados ainda */ }
    v.volume = 0; // o som sobe junto com a imagem (fade in), para não assustar
    v.muted = !som.ligado;
    v.play().catch(() => { v.muted = true; v.play().catch(() => setFase('quadros')); }); // navegador barrou o som: segue mudo
  };
  const acompanharClipe = () => {
    const v = clipe.current;
    if (!v) return;
    if (!fimClipe) { v.volume = vol * Math.min(1, Math.max(0, v.currentTime - inicio) / 1.6); return; } // sem fim definido: só o fade in do som
    const falta = fimClipe - v.currentTime;
    if (falta <= 0) { v.pause(); setFase('quadros'); return; }
    // som: sobe devagar no começo (acompanha o fade in da imagem) e some devagar no fim do trecho
    const sobe = Math.min(1, Math.max(0, v.currentTime - inicio) / 1.6);
    v.volume = vol * sobe * Math.min(1, falta / 0.5);
  };

  // ---- Quadros ----
  const ultimo = lista ? i >= lista.length - 1 : true;
  const proximo = () => { if (lista && !ultimo) setI(i + 1); };

  useEffect(() => {
    if (fase !== 'quadros' || !lista || ultimo || !lista.length) return undefined;
    const id = setTimeout(proximo, lista[i].tempo || 4200);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase, lista, i]);

  useEffect(() => {
    const tecla = (e) => {
      if (e.key === 'Escape') { encerrar(); return; }
      if (!['Enter', ' ', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      if (fase === 'clipe') { clipe.current?.pause(); setFase('quadros'); } else if (ultimo) encerrar(); else proximo();
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase, lista, i]);

  if (fase === 'quadros' && (!lista || !lista.length)) return null;
  const q = fase === 'quadros' ? lista[i] : null;

  return createPortal(
    <div className="anim-sup" role="dialog" aria-modal="true" aria-label="Animação do suplemento" onClick={fase === 'quadros' ? proximo : undefined}>
      {fase === 'clipe' ? (
        <figure className="anim-sup-quadro anim-sup-suave anim-sup-fade" style={{ '--dur': '1ms' }}>
          <video
            ref={clipe} className="anim-sup-img anim-sup-clipe" src={`${video.arquivo}#t=${inicio}`} playsInline preload="auto"
            onLoadedMetadata={comecarClipe} onTimeUpdate={acompanharClipe} onEnded={() => setFase('quadros')} onError={() => setFase('quadros')}
          />
        </figure>
      ) : (
        <>
          <figure key={i} className={`anim-sup-quadro ${i % 2 ? 'anim-sup-dir' : 'anim-sup-esq'} ${q.suave ? 'anim-sup-suave' : ''}`} style={{ '--dur': `${q.tempo || 4200}ms` }}>
            <img src={q.imagem} alt="" className="anim-sup-img" />
            {q.fala && (
              <figcaption className="anim-sup-fala">
                {q.quem && <b>{q.quem}</b>}
                <span>{q.fala}</span>
              </figcaption>
            )}
          </figure>
          <div key={`f${i}`} className="anim-sup-flash" aria-hidden />
          {lista.length > 1 && (
            <div className="anim-sup-rodape" aria-hidden>
              <span className="anim-sup-pontos">{lista.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</span>
            </div>
          )}
        </>
      )}
      <button type="button" className="abertura-pular" onClick={(e) => { e.stopPropagation(); encerrar(); }}>Pular</button>
    </div>,
    document.body,
  );
}
