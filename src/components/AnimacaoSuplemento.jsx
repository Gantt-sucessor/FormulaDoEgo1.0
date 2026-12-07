import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { som } from '../lib/som.js';

/* ============================================================
   ANIMAÇÃO DO SUPLEMENTO — quadros de mangá em sequência (corte diagonal, zoom lento, balão de fala).
   Os quadros vêm de `quadros: [{ imagem, quem, fala, tempo }]` (veja data/cavalaria.js).
   Só mostra os quadros cuja imagem existe; se nenhuma carregar, não aparece nada.
   O último quadro FICA na tela até o jogador clicar em "Pular" (ou apertar Esc/Enter); entre quadros, avança
   sozinho depois de `tempo` ou ao clicar. Quadro com `suave: true` perde a moldura e funde as bordas no fundo.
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

export function AnimacaoSuplemento({ quadros = [], audio, aoFim }) {
  const [lista, setLista] = useState(null);
  const [i, setI] = useState(0);
  const terminou = useRef(false);

  const encerrar = () => { if (!terminou.current) { terminou.current = true; aoFim?.(); } };

  useEffect(() => {
    let vivo = true;
    Promise.all(quadros.map((q) => carregar(q.imagem))).then((urls) => {
      if (!vivo) return;
      const ok = quadros.filter((_, k) => urls[k]);
      if (!ok.length) encerrar(); else setLista(ok);
    });
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Trecho de áudio (opcional): toca junto com a animação, respeita o botão ♪ do topo e para ao pular
  useEffect(() => {
    if (!audio?.arquivo || !som.ligado) return undefined;
    const a = new Audio(audio.arquivo);
    const volume = audio.volume ?? 0.9;
    const inicio = audio.inicio || 0;
    a.volume = volume;
    a.loop = !!audio.repetir && !audio.fim;
    const posicionar = () => { try { a.currentTime = inicio; } catch { /* ainda sem metadados */ } };
    const acompanhar = () => {
      if (!audio.fim) return;
      const falta = audio.fim - a.currentTime;
      if (falta <= 0) a.pause();
      else if (falta < 0.5) a.volume = volume * (falta / 0.5); // some devagar no fim do trecho
    };
    a.addEventListener('loadedmetadata', posicionar);
    a.addEventListener('timeupdate', acompanhar);
    a.play().catch(() => { /* navegador recusou ou o arquivo não existe: segue sem som */ });
    return () => { a.removeEventListener('loadedmetadata', posicionar); a.removeEventListener('timeupdate', acompanhar); a.pause(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ultimo = lista ? i >= lista.length - 1 : true;
  const proximo = () => { if (lista && !ultimo) setI(i + 1); };

  // Avança sozinho depois do tempo do quadro (o último não some: espera o "Pular")
  useEffect(() => {
    if (!lista || ultimo) return undefined;
    const id = setTimeout(proximo, lista[i].tempo || 4200);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lista, i]);

  useEffect(() => {
    const tecla = (e) => {
      if (e.key === 'Escape') encerrar();
      else if (['Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); if (ultimo) encerrar(); else proximo(); }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lista, i]);

  if (!lista) return null;
  const q = lista[i];
  return createPortal(
    <div className="anim-sup" role="dialog" aria-modal="true" aria-label="Animação do suplemento" onClick={proximo}>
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
      <button type="button" className="abertura-pular" onClick={(e) => { e.stopPropagation(); encerrar(); }}>Pular</button>
    </div>,
    document.body,
  );
}
