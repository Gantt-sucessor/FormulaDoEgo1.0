import { useEffect, useRef, useState } from 'react';

/* ============================================================
   ANIMAÇÃO DO SUPLEMENTO — quadros de mangá em sequência (corte diagonal, zoom lento, balão de fala).
   Os quadros vêm de `quadros: [{ imagem, quem, fala, tempo }]` (veja data/cavalaria.js).
   Só mostra os quadros cuja imagem existe; se nenhuma carregar, não aparece nada.
   Clique, Enter, espaço ou → avançam; Esc ou "Pular" encerram.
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

export function AnimacaoSuplemento({ quadros = [], aoFim }) {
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

  const proximo = () => {
    if (!lista) return;
    if (i >= lista.length - 1) encerrar(); else setI(i + 1);
  };

  // Avança sozinho depois do tempo do quadro
  useEffect(() => {
    if (!lista) return undefined;
    const id = setTimeout(proximo, lista[i].tempo || 4200);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lista, i]);

  useEffect(() => {
    const tecla = (e) => {
      if (e.key === 'Escape') encerrar();
      else if (['Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); proximo(); }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lista, i]);

  if (!lista) return null;
  const q = lista[i];
  return (
    <div className="anim-sup" role="dialog" aria-modal="true" aria-label="Animação do suplemento" onClick={proximo}>
      <figure key={i} className={`anim-sup-quadro ${i % 2 ? 'anim-sup-dir' : 'anim-sup-esq'}`} style={{ '--dur': `${q.tempo || 4200}ms` }}>
        <img src={q.imagem} alt="" className="anim-sup-img" />
        {q.fala && (
          <figcaption className="anim-sup-fala">
            {q.quem && <b>{q.quem}</b>}
            <span>{q.fala}</span>
          </figcaption>
        )}
      </figure>
      <div key={`f${i}`} className="anim-sup-flash" aria-hidden />
      <div className="anim-sup-rodape" onClick={(e) => e.stopPropagation()}>
        <span className="anim-sup-pontos" aria-hidden>{lista.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</span>
        <button type="button" className="btn btn-mini btn-fantasma" onClick={encerrar}>Pular ✕</button>
      </div>
    </div>
  );
}
