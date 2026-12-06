import { useEffect, useRef, useState } from 'react';
import { temaDaArma } from '../data/temas-armas.js';

/* ============================================================
   TEMA DA ARMA — muda as cores do site e faz cair/subir/flutuar peças temáticas.
   Ao trocar de arma: explosão de peças + clarão na cor nova.
   Fica atrás do conteúdo (z-index 0; o <main> fica acima) e nunca captura cliques.
   ============================================================ */

const misturar = ([r, g, b], alvo, t) => [r, g, b].map((c) => Math.round(c + (alvo - c) * t)).join(' ');

function aplicarCores(cor) {
  const raiz = document.documentElement.style;
  if (!cor) {
    ['--color-selo', '--color-placar', '--tema-rgb'].forEach((v) => raiz.removeProperty(v));
    return;
  }
  const rgb = (s) => `rgb(${s.split(' ').join(',')})`;
  raiz.setProperty('--color-selo', rgb(misturar(cor, 0, 0.22)));
  raiz.setProperty('--color-placar', rgb(misturar(cor, 255, 0.5)));
  raiz.setProperty('--tema-rgb', cor.join(' '));
}

// ---- Formas: cada uma monta um único caminho (para o preenchimento não dobrar nas sobreposições) ----
function poligono(ctx, n, raio, interno = 1, giro = -Math.PI / 2) {
  for (let i = 0; i < n * (interno === 1 ? 1 : 2); i += 1) {
    const r = interno === 1 || i % 2 === 0 ? raio : raio * interno;
    const a = giro + (i * Math.PI) / (interno === 1 ? n / 2 : n);
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
}

const FORMAS = {
  puzzle: (c, s) => { c.rect(-s / 2, -s / 2, s, s); c.moveTo(s * 0.2, -s / 2); c.arc(0, -s / 2, s * 0.2, 0, Math.PI * 2); c.moveTo(s / 2 + s * 0.2, 0); c.arc(s / 2, 0, s * 0.2, 0, Math.PI * 2); },
  hex: (c, s) => poligono(c, 6, s * 0.6, 1, 0),
  brasa: (c, s) => { c.arc(0, 0, s * 0.22, 0, Math.PI * 2); },
  orbe: (c, s) => { c.arc(0, 0, s * 0.5, 0, Math.PI * 2); },
  losango: (c, s) => { c.moveTo(0, -s * 0.6); c.lineTo(s * 0.4, 0); c.lineTo(0, s * 0.6); c.lineTo(-s * 0.4, 0); c.closePath(); },
  engrenagem: (c, s) => { poligono(c, 8, s * 0.55, 0.78, 0); c.moveTo(s * 0.18, 0); c.arc(0, 0, s * 0.18, 0, Math.PI * 2, true); },
  folha: (c, s) => { c.moveTo(0, -s * 0.6); c.quadraticCurveTo(s * 0.55, 0, 0, s * 0.6); c.quadraticCurveTo(-s * 0.55, 0, 0, -s * 0.6); },
  pena: (c, s) => { c.moveTo(0, -s * 0.8); c.quadraticCurveTo(s * 0.3, 0, 0, s * 0.8); c.quadraticCurveTo(-s * 0.3, 0, 0, -s * 0.8); },
  estrela: (c, s) => poligono(c, 5, s * 0.6, 0.45),
  shuriken: (c, s) => poligono(c, 4, s * 0.6, 0.28),
  caco: (c, s) => { c.moveTo(-s * 0.5, s * 0.4); c.lineTo(-s * 0.1, -s * 0.6); c.lineTo(s * 0.55, s * 0.2); c.closePath(); },
  cruz: (c, s) => { c.rect(-s * 0.12, -s * 0.5, s * 0.24, s); c.rect(-s * 0.5, -s * 0.12, s, s * 0.24); },
  tijolo: (c, s) => { c.rect(-s * 0.8, -s * 0.4, s * 1.6, s * 0.8); },
  quadrado: (c, s) => { c.rect(-s * 0.4, -s * 0.4, s * 0.8, s * 0.8); },
};
// Formas desenhadas só com traço
const TRACO = {
  risco: (c, s) => { c.moveTo(-s * 2.5, 0); c.lineTo(s * 2.5, 0); },
  floco: (c, s) => { for (let i = 0; i < 3; i += 1) { const a = (i * Math.PI) / 3; c.moveTo(-Math.cos(a) * s * 0.55, -Math.sin(a) * s * 0.55); c.lineTo(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55); } },
  nota: (c, s) => { c.moveTo(s * 0.25, s * 0.3); c.lineTo(s * 0.25, -s * 0.6); c.lineTo(s * 0.6, -s * 0.35); c.moveTo(s * 0.25 + s * 0.05, s * 0.3); c.arc(0, s * 0.3, s * 0.25, 0, Math.PI * 2); },
};

const rnd = (a, b) => a + Math.random() * (b - a);

// Imagens dos temas (opcional: tema.imagem). Carregam uma vez e ficam em cache.
const imagens = new Map();
function imagemDo(tema) {
  if (!tema?.imagem) return null;
  if (!imagens.has(tema.imagem)) { const i = new Image(); i.src = tema.imagem; imagens.set(tema.imagem, i); }
  const i = imagens.get(tema.imagem);
  return i.complete && i.naturalWidth ? i : null;
}

function nova(tema, w, h, espalhada) {
  const { mov } = tema;
  const s = tema.imagem ? rnd(46, 100) : mov === 'corta' ? rnd(6, 14) : rnd(12, 30);
  // Com imagem: as maiores (mais "perto") ficam mais fortes; as menores, mais discretas
  const a = tema.imagem ? 0.14 + ((s - 46) / 54) * 0.26 : rnd(0.08, 0.24);
  const p = { x: rnd(0, w), y: rnd(0, h), s, rot: tema.imagem ? rnd(-0.6, 0.6) : rnd(0, Math.PI * 2), vr: rnd(-0.02, 0.02) * (tema.imagem ? 0.35 : 1), a, vx: 0, vy: 0, fase: rnd(0, 6.28), vida: 0 };
  if (mov === 'cai') { p.vy = rnd(0.5, 1.5); p.vx = rnd(-0.15, 0.15); if (!espalhada) p.y = -s * 2; }
  else if (mov === 'sobe') { p.vy = -rnd(0.5, 1.4); p.vx = rnd(-0.15, 0.15); if (!espalhada) p.y = h + s * 2; }
  else if (mov === 'corta') { p.vx = rnd(9, 20); p.rot = 0; p.vr = 0; p.a = rnd(0.1, 0.3); if (!espalhada) p.x = -s * 6; }
  else { p.vx = rnd(-0.35, 0.35); p.vy = rnd(-0.35, 0.35); }
  return p;
}

function explosao(tema, w, h, n = tema.imagem ? 28 : 70) {
  const cx = w / 2, cy = Math.min(h * 0.4, 320);
  return Array.from({ length: n }, () => {
    const ang = rnd(0, Math.PI * 2), v = rnd(4, 13);
    return { x: cx, y: cy, s: tema.imagem ? rnd(50, 110) : rnd(14, 34), rot: rnd(0, 6.28), vr: rnd(-0.12, 0.12), a: tema.imagem ? 0.9 : 0.7, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, fase: 0, vida: 1, explosao: true };
  });
}

export function TemaArma({ armaId, ativo = true }) {
  const canvas = useRef(null);
  const estado = useRef({ tema: null, pecas: [], w: 0, h: 0 });
  const anterior = useRef(undefined);
  const [clarao, setClarao] = useState({ n: 0, cor: null });
  const tema = ativo ? temaDaArma(armaId) : null;
  const corChave = tema ? tema.cor.join(',') : '';

  // Cores do site + recomeço das peças (e explosão ao trocar de arma)
  useEffect(() => {
    aplicarCores(tema?.cor);
    const e = estado.current;
    if (!e.w) { e.w = window.innerWidth; e.h = window.innerHeight; }
    e.tema = tema;
    e.pecas = tema ? Array.from({ length: tema.mov === 'corta' ? 14 : tema.imagem ? 20 : 34 }, () => nova(tema, e.w, e.h, true)) : [];
    if (tema && anterior.current !== undefined && anterior.current !== armaId) {
      e.pecas.push(...explosao(tema, e.w, e.h));
      setClarao((c) => ({ n: c.n + 1, cor: tema.cor }));
    }
    anterior.current = armaId;
    return () => aplicarCores(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [armaId, ativo]);

  // Laço de desenho
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return undefined;
    const ctx = cv.getContext('2d');
    const reduzido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const e = estado.current;
    const ajustar = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      e.w = window.innerWidth; e.h = window.innerHeight;
      cv.width = e.w * d; cv.height = e.h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    ajustar();
    window.addEventListener('resize', ajustar);

    let raf = 0, ultimo = performance.now();
    const quadro = (agora) => {
      raf = requestAnimationFrame(quadro);
      const dt = Math.min(50, agora - ultimo) / 16.67;
      ultimo = agora;
      ctx.clearRect(0, 0, e.w, e.h);
      const t = e.tema;
      if (!t || document.hidden) return;
      const [r, g, b] = t.cor;
      const img = imagemDo(t);
      const traco = TRACO[t.forma];
      const forma = FORMAS[t.forma] || FORMAS.orbe;
      for (let i = e.pecas.length - 1; i >= 0; i -= 1) {
        const p = e.pecas[i];
        if (reduzido && !p.explosao) { /* sem movimento: peças ficam paradas */ } else {
          p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          if (t.mov === 'flutua' && !p.explosao) { p.fase += 0.01 * dt; p.vx += Math.cos(p.fase) * 0.004; p.vy += Math.sin(p.fase) * 0.004; }
          if (p.explosao) { p.vx *= 0.96; p.vy *= 0.96; p.vida -= 0.014 * dt; if (p.vida <= 0) { e.pecas.splice(i, 1); continue; } }
          else {
            const m = p.s * 6;
            if (p.x > e.w + m) p.x = -m; else if (p.x < -m) p.x = e.w + m;
            if (p.y > e.h + m) { p.y = -m; if (t.mov === 'cai') p.x = rnd(0, e.w); } else if (p.y < -m) { p.y = e.h + m; if (t.mov === 'sobe') p.x = rnd(0, e.w); }
          }
        }
        const alfa = p.explosao ? p.a * p.vida : p.a;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.beginPath();
        if (img) {
          ctx.globalAlpha = Math.min(1, alfa);
          ctx.drawImage(img, -p.s / 2, -(p.s * img.naturalHeight) / img.naturalWidth / 2, p.s, (p.s * img.naturalHeight) / img.naturalWidth);
        } else if (traco) {
          traco(ctx, p.s); ctx.strokeStyle = `rgba(${r},${g},${b},${alfa})`; ctx.lineWidth = Math.max(1.5, p.s * 0.14); ctx.lineCap = 'round'; ctx.stroke();
        } else {
          forma(ctx, p.s); ctx.fillStyle = `rgba(${r},${g},${b},${alfa * 0.55})`; ctx.fill();
          ctx.strokeStyle = `rgba(${r},${g},${b},${Math.min(1, alfa * 1.6)})`; ctx.lineWidth = 1.5; ctx.stroke();
        }
        ctx.restore();
      }
    };
    raf = requestAnimationFrame(quadro);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', ajustar); };
  }, []);

  return (
    <>
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" data-tema={corChave} />
      {clarao.n > 0 && clarao.cor && (
        <div key={clarao.n} aria-hidden className="tema-clarao" style={{ '--c': clarao.cor.join(' ') }} />
      )}
    </>
  );
}
