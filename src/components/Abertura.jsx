import { useEffect, useRef, useState } from 'react';

/* ============================================================
   TELA DE ABERTURA — vídeo de fundo até o jogador clicar para entrar.
   Coloque o vídeo em:  public/abertura/abertura.mp4
   (sem o arquivo, aparece só o fundo escuro com o título.)
   Aparece uma vez por visita (ao fechar e abrir o navegador, volta).
   ============================================================ */
const VIDEO = '/abertura/abertura.mp4';
const CHAVE = 'fde-abertura-vista';

export function deveAbrirAbertura() {
  try {
    if (window.location.pathname.startsWith('/publica/')) return false;
    return sessionStorage.getItem(CHAVE) !== '1';
  } catch { return false; }
}

export default function Abertura({ aoFim }) {
  const [saindo, setSaindo] = useState(false);
  const [temVideo, setTemVideo] = useState(true);
  const video = useRef(null);
  const fim = useRef(false);

  const entrar = () => {
    if (fim.current) return;
    fim.current = true;
    try { sessionStorage.setItem(CHAVE, '1'); } catch { /* sem armazenamento: só não lembra */ }
    setSaindo(true);
    setTimeout(aoFim, 600);
  };

  useEffect(() => {
    const tecla = (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); entrar(); } };
    window.addEventListener('keydown', tecla);
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', tecla); document.body.style.overflow = antes; };
  }, []);

  return (
    <div className={`abertura ${saindo ? 'abertura-saindo' : ''}`} role="dialog" aria-label="Tela inicial" onClick={entrar}>
      {temVideo && (
        <video ref={video} className="abertura-video" src={VIDEO} autoPlay muted loop playsInline onError={() => setTemVideo(false)} />
      )}
      <div className="abertura-vinheta" />
      <div className="abertura-conteudo">
        <div className="legenda mb-3">Sistema de RPG · Fórmula do Ego 1.0</div>
        <h1 className="marca text-[clamp(52px,16vw,120px)] leading-[0.98]">Fórmula<br />do <span className="text-placar glow-placar">Ego</span></h1>
        <i className="faixa" />
        <button type="button" className="abertura-iniciar" autoFocus>Clique para iniciar</button>
      </div>
    </div>
  );
}
