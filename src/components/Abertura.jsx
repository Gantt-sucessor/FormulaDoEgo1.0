import { useEffect, useRef, useState } from 'react';

/* ============================================================
   TELA DE ABERTURA — vídeo de fundo até o jogador clicar para entrar.
   Coloque o vídeo em:  public/abertura/abertura.mp4
   (sem o arquivo, aparece só o fundo escuro com o título.)
   Aparece só ao carregar ou recarregar a página inicial (/).
   Fluxo: vídeo mudo em loop → clique → o vídeo recomeça COM SOM e, quando
   termina, o site abre. Um novo clique (ou Esc/Enter) pula o resto.
   ============================================================ */
const VIDEO = '/abertura/abertura.mp4';

export function deveAbrirAbertura() {
  try {
    // Só quando a página INICIAL é carregada ou recarregada. Se o site travar e for recarregado dentro de uma ficha,
    // sala ou painel do mestre, volta direto para onde estava, sem abertura.
    const caminho = window.location.pathname.replace(/\/+$/, '') || '/';
    return caminho === '/';
  } catch { return false; }
}

export default function Abertura({ aoFim }) {
  const [saindo, setSaindo] = useState(false);
  const [temVideo, setTemVideo] = useState(true);
  const [tocando, setTocando] = useState(false);
  const video = useRef(null);
  const fim = useRef(false);

  const iniciar = () => {
    const v = video.current;
    // Sem vídeo, ou clicou de novo durante a reprodução: entra direto
    if (!temVideo || !v || tocando) return entrar();
    v.loop = false;
    v.muted = false;
    v.currentTime = 0;
    setTocando(true);
    v.play().catch(() => { v.muted = true; v.play().catch(entrar); }); // se o navegador barrar o som, segue mudo
  };

  const entrar = () => {
    if (fim.current) return;
    fim.current = true;
    setSaindo(true);
    setTimeout(aoFim, 600);
  };

  useEffect(() => {
    const tecla = (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); iniciar(); } };
    window.addEventListener('keydown', tecla);
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', tecla); document.body.style.overflow = antes; };
  }, []);

  return (
    <div className={`abertura ${saindo ? 'abertura-saindo' : ''}`} role="dialog" aria-label="Tela inicial" onClick={iniciar}>
      {temVideo && (
        <video ref={video} className="abertura-video" src={VIDEO} autoPlay muted loop playsInline onEnded={entrar} onError={() => setTemVideo(false)} />
      )}
      <div className="abertura-vinheta" />
      <div className={`abertura-conteudo ${tocando ? 'abertura-oculto' : ''}`}>
        <div className="legenda mb-3">Sistema de RPG · Fórmula do Ego 1.0</div>
        <h1 className="marca text-[clamp(52px,16vw,120px)] leading-[0.98]">Fórmula<br />do <span className="text-placar glow-placar">Ego</span></h1>
        <i className="faixa" />
        <button type="button" className="abertura-iniciar" autoFocus>Clique para iniciar</button>
      </div>
      {tocando && <button type="button" className="abertura-pular" onClick={(e) => { e.stopPropagation(); entrar(); }}>Pular abertura ›</button>}
    </div>
  );
}
