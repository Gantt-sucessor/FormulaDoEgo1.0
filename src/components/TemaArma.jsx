import { useEffect, useRef, useState } from 'react';
import { temaDaArma } from '../data/temas-armas.js';

/* ============================================================
   TEMA DA ARMA — muda as cores do site e anima peças temáticas atrás do conteúdo.
   Modos de movimento (tema.mov):
     'cai' | 'sobe' | 'flutua' | 'corta'  — peças (formas ou imagem) atravessando a tela
     'orbita'                              — números girando em espiral ao redor do site, aparecendo e sumindo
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
  // Caveira: crânio redondo + mandíbula; olhos e nariz vazados (desenhados no sentido contrário para furar)
  caveira: (c, s) => {
    c.arc(0, -s * 0.1, s * 0.42, 0, Math.PI * 2);
    c.rect(-s * 0.22, s * 0.2, s * 0.44, s * 0.3);
    c.moveTo(-s * 0.06, -s * 0.1); c.arc(-s * 0.17, -s * 0.1, s * 0.11, 0, Math.PI * 2, true);
    c.moveTo(s * 0.28, -s * 0.1); c.arc(s * 0.17, -s * 0.1, s * 0.11, 0, Math.PI * 2, true);
    c.moveTo(0, s * 0.02); c.lineTo(-s * 0.05, s * 0.14); c.lineTo(s * 0.05, s * 0.14); c.closePath();
  },
  // Respingo de tinta: gota central e gotinhas ao redor
  respingo: (c, s) => {
    c.arc(0, 0, s * 0.22, 0, Math.PI * 2);
    [[0.34, -0.12, 0.08], [-0.3, 0.2, 0.06], [0.12, 0.36, 0.07], [-0.16, -0.34, 0.05], [0.4, 0.22, 0.04]].forEach(([x, y, r]) => { c.moveTo(s * (x + r), s * y); c.arc(s * x, s * y, s * r, 0, Math.PI * 2); });
  },
  // Olho amendoado com pupila vazada
  olho: (c, s) => {
    c.moveTo(-s * 0.62, 0); c.quadraticCurveTo(0, -s * 0.62, s * 0.62, 0); c.quadraticCurveTo(0, s * 0.62, -s * 0.62, 0);
    c.moveTo(s * 0.2, 0); c.arc(0, 0, s * 0.2, 0, Math.PI * 2, true);
  },
  // Pegada de pata: almofada e quatro dedos
  pata: (c, s) => {
    c.ellipse(0, s * 0.2, s * 0.3, s * 0.23, 0, 0, Math.PI * 2);
    [[-0.34, -0.1], [-0.12, -0.32], [0.12, -0.32], [0.34, -0.1]].forEach(([x, y]) => { c.moveTo(s * (x + 0.11), s * y); c.ellipse(s * x, s * y, s * 0.11, s * 0.14, 0, 0, Math.PI * 2); });
  },
  // Diabrete: cabeça com chifres, olhos e sorriso vazados
  diabrete: (c, s) => {
    c.arc(0, s * 0.05, s * 0.42, 0, Math.PI * 2);
    c.moveTo(-s * 0.34, -s * 0.2); c.lineTo(-s * 0.5, -s * 0.72); c.lineTo(-s * 0.08, -s * 0.34); c.closePath();
    c.moveTo(s * 0.34, -s * 0.2); c.lineTo(s * 0.5, -s * 0.72); c.lineTo(s * 0.08, -s * 0.34); c.closePath();
    c.moveTo(-s * 0.1, 0); c.arc(-s * 0.18, 0, s * 0.08, 0, Math.PI * 2, true);
    c.moveTo(s * 0.26, 0); c.arc(s * 0.18, 0, s * 0.08, 0, Math.PI * 2, true);
    c.moveTo(-s * 0.24, s * 0.2); c.quadraticCurveTo(0, s * 0.46, s * 0.24, s * 0.2); c.quadraticCurveTo(0, s * 0.3, -s * 0.24, s * 0.2);
  },
  hex: (c, s) => poligono(c, 6, s * 0.6, 1, 0),
  brasa: (c, s) => { c.arc(0, 0, s * 0.22, 0, Math.PI * 2); },
  orbe: (c, s) => { c.arc(0, 0, s * 0.5, 0, Math.PI * 2); },
  losango: (c, s) => { c.moveTo(0, -s * 0.6); c.lineTo(s * 0.4, 0); c.lineTo(0, s * 0.6); c.lineTo(-s * 0.4, 0); c.closePath(); },
  engrenagem: (c, s) => { poligono(c, 8, s * 0.55, 0.78, 0); c.moveTo(s * 0.18, 0); c.arc(0, 0, s * 0.18, 0, Math.PI * 2, true); },
  folha: (c, s) => { c.moveTo(0, -s * 0.6); c.quadraticCurveTo(s * 0.55, 0, 0, s * 0.6); c.quadraticCurveTo(-s * 0.55, 0, 0, -s * 0.6); },
  pena: (c, s) => { c.moveTo(0, -s * 0.8); c.quadraticCurveTo(s * 0.3, 0, 0, s * 0.8); c.quadraticCurveTo(-s * 0.3, 0, 0, -s * 0.8); },
  estrela: (c, s) => poligono(c, 5, s * 0.6, 0.45),
  shuriken: (c, s) => { poligono(c, 4, s * 0.6, 0.28); c.moveTo(s * 0.09, 0); c.arc(0, 0, s * 0.09, 0, Math.PI * 2, true); },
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

// Carta de baralho (ás) girando: some de lado quando vira. Naipe escolhido por peça.
const NAIPES = ['♥', '♦', '♠', '♣'];
function desenharCarta(ctx, p, alfa, [r, g, b]) {
  const larg = p.s * 0.68;
  ctx.scale(Math.cos(p.fase), 1);
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-larg / 2, -p.s / 2, larg, p.s, p.s * 0.08); else ctx.rect(-larg / 2, -p.s / 2, larg, p.s);
  ctx.fillStyle = `rgba(238,232,226,${Math.min(1, alfa * 0.85)})`; ctx.fill();
  ctx.strokeStyle = `rgba(${r},${g},${b},${Math.min(1, alfa * 1.8)})`; ctx.lineWidth = 1.5; ctx.stroke();
  const vermelho = p.naipe < 2;
  ctx.fillStyle = vermelho ? `rgba(200,30,30,${Math.min(1, alfa * 1.6)})` : `rgba(25,20,22,${Math.min(1, alfa * 1.6)})`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `${p.s * 0.52}px serif`; ctx.fillText(NAIPES[p.naipe], 0, p.s * 0.04);
  ctx.font = `bold ${p.s * 0.2}px serif`; ctx.fillText('A', -larg * 0.3, -p.s * 0.37);
}

// Espada que cai do alto, se crava no chão, vibra e some. t vai de 0 a 1.
function novaEspada(w, h) { return { x: rnd(0.12, 0.88) * w, chao: rnd(0.8, 0.95) * h, t: 0, dur: seg([4.5, 6]), tom: rnd(-0.18, 0.18), tam: Math.min(h * 0.68, 700) }; }
function desenharEspada(ctx, sw, [r, g, b], img) {
  const queda = 0.16; // fração do tempo gasta caindo
  const k = Math.min(1, sw.t / queda), cai = k * k;
  const depois = Math.max(0, (sw.t - queda) / (1 - queda));
  const alfa = sw.t < 0.04 ? sw.t / 0.04 : depois > 0.6 ? Math.max(0, 1 - (depois - 0.6) / 0.4) : 1;
  const vib = depois > 0 ? Math.sin(depois * 60) * 0.09 * Math.exp(-depois * 7) : 0;
  const ponta = sw.chao - (1 - cai) * (sw.chao + sw.tam * 1.4); // y da ponta: vem de cima até o chão
  const L = sw.tam, lam = L * 0.62, larg = L * 0.07;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(sw.x, ponta); ctx.rotate(sw.tom + vib); // origem = ponta da lâmina; a espada sobe (y negativo)
  if (img) { // espada em imagem (ponta no centro da borda de baixo)
    const hh = L * 1.05, ww = (hh * img.naturalWidth) / img.naturalHeight;
    ctx.globalAlpha = Math.min(1, alfa * 0.95); ctx.drawImage(img, -ww / 2, -hh, ww, hh);
  } else {
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(-larg, -lam * 0.12); ctx.lineTo(-larg, -lam); ctx.lineTo(larg, -lam); ctx.lineTo(larg, -lam * 0.12); ctx.closePath();
  const gr = ctx.createLinearGradient(-larg, 0, larg, 0);
  gr.addColorStop(0, `rgba(${r},${g},${b},${0.1 * alfa})`); gr.addColorStop(0.5, `rgba(255,240,215,${0.5 * alfa})`); gr.addColorStop(1, `rgba(${r},${g},${b},${0.1 * alfa})`);
  ctx.fillStyle = gr; ctx.fill();
  ctx.strokeStyle = `rgba(${r},${g},${b},${0.8 * alfa})`; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -lam * 0.1); ctx.lineTo(0, -lam * 0.95); ctx.strokeStyle = `rgba(255,245,230,${0.35 * alfa})`; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = `rgba(${r},${g},${b},${0.7 * alfa})`; // guarda
  ctx.fillRect(-larg * 3, -lam - larg * 0.7, larg * 6, larg * 1.4);
  ctx.fillStyle = `rgba(${r},${g},${b},${0.45 * alfa})`; // empunhadura
  ctx.fillRect(-larg * 0.55, -lam - L * 0.2, larg * 1.1, L * 0.2);
  ctx.beginPath(); ctx.arc(0, -lam - L * 0.22, larg * 0.9, 0, Math.PI * 2); ctx.fillStyle = `rgba(${r},${g},${b},${0.7 * alfa})`; ctx.fill(); // pomo
  }
  ctx.restore();
  // impacto: anel que se abre no chão e faíscas
  if (depois > 0 && depois < 0.35) {
    const f = depois / 0.35;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath(); ctx.ellipse(sw.x, sw.chao, 20 + f * 120, 5 + f * 26, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${r},${g},${b},${0.55 * (1 - f)})`; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i < 8; i += 1) { const an = Math.PI + (i / 7) * Math.PI, d = f * (40 + (i % 3) * 30); ctx.beginPath(); ctx.arc(sw.x + Math.cos(an) * d * 1.6, sw.chao + Math.sin(an) * d, 2, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,225,170,${0.7 * (1 - f)})`; ctx.fill(); }
    ctx.restore();
  }
}

// Planeta em órbita com satélite; a bola faz "uma-dois" entre os dois de tempos em tempos.
function desenharPlaneta(ctx, e, agora, parado, [r, g, b], cfg) {
  const volta = Math.PI * 2, ms = parado ? 9000 : agora;
  const viol = [Math.round(r * 0.62), Math.round(g * 1.2), 255];
  const cx = e.w * 0.5, cy = e.h * 0.5, rx = e.w * 0.44, ry = Math.min(e.h * 0.24, rx * 0.55), inc = -0.32;
  const ponto = (an, ax, ay) => ({ x: cx + Math.cos(an) * ax * Math.cos(inc) - Math.sin(an) * ay * Math.sin(inc), y: cy + Math.cos(an) * ax * Math.sin(inc) + Math.sin(an) * ay * Math.cos(inc) });
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // trilha da órbita
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, inc, 0, volta); ctx.setLineDash([3, 10]); ctx.strokeStyle = `rgba(${r},${g},${b},0.16)`; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
  const P = ponto((ms / 26000) % volta, rx, ry);
  const R = Math.max(26, Math.min(e.w, e.h) * 0.05);
  // anel do planeta (metade de trás)
  const anel = (frente) => { ctx.beginPath(); ctx.ellipse(P.x, P.y, R * 1.9, R * 0.5, -0.35, frente ? 0 : Math.PI, frente ? Math.PI : volta); ctx.strokeStyle = `rgba(${viol[0]},${viol[1]},${viol[2]},${frente ? 0.45 : 0.25})`; ctx.lineWidth = 2; ctx.stroke(); };
  anel(false);
  const gp = ctx.createRadialGradient(P.x - R * 0.35, P.y - R * 0.35, R * 0.1, P.x, P.y, R);
  gp.addColorStop(0, `rgba(255,190,240,0.75)`); gp.addColorStop(0.5, `rgba(${r},${g},${b},0.5)`); gp.addColorStop(1, `rgba(${viol[0]},${viol[1]},${viol[2]},0.12)`);
  ctx.fillStyle = gp; ctx.beginPath(); ctx.arc(P.x, P.y, R, 0, volta); ctx.fill();
  const ha = ctx.createRadialGradient(P.x, P.y, R, P.x, P.y, R * 3); ha.addColorStop(0, `rgba(${r},${g},${b},0.16)`); ha.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = ha; ctx.beginPath(); ctx.arc(P.x, P.y, R * 3, 0, volta); ctx.fill();
  anel(true);
  // satélite roxo girando em volta do planeta
  const sa = (ms / 5200) % volta, rs = R * 3.1;
  const S = { x: P.x + Math.cos(sa) * rs, y: P.y + Math.sin(sa) * rs * 0.5 };
  ctx.beginPath(); ctx.ellipse(P.x, P.y, rs, rs * 0.5, 0, 0, volta); ctx.strokeStyle = `rgba(${viol[0]},${viol[1]},${viol[2]},0.14)`; ctx.lineWidth = 1; ctx.stroke();
  const rr = R * 0.36, gs = ctx.createRadialGradient(S.x - rr * 0.3, S.y - rr * 0.3, 1, S.x, S.y, rr * 2.2);
  gs.addColorStop(0, `rgba(235,215,255,0.8)`); gs.addColorStop(0.4, `rgba(${viol[0]},${viol[1]},${viol[2]},0.55)`); gs.addColorStop(1, `rgba(${viol[0]},${viol[1]},${viol[2]},0)`);
  ctx.fillStyle = gs; ctx.beginPath(); ctx.arc(S.x, S.y, rr * 2.2, 0, volta); ctx.fill();
  // cardume: tubarões circulando o planeta (que também anda na sua órbita), em distâncias, tamanhos e sentidos diferentes.
  // Cada um nada com a cabeça na frente e, ao inverter o sentido na horizontal, achata e vira (a barriga fica sempre para baixo).
  const tub = cfg && cfg.tubarao ? imagemPorSrc(cfg.tubarao) : null;
  if (tub && tub.complete && tub.naturalWidth) {
    const lado = Math.min(e.w, e.h);
    [{ k: 5.6, tam: 0.2, per: 15000, dir: 1, fase: 0.5 }, { k: 4.3, tam: 0.14, per: 9500, dir: -1, fase: 3.2 }, { k: 6.8, tam: 0.1, per: 21000, dir: 1, fase: 4.4 }].forEach((sp) => {
      const at = parado ? sp.fase : (sp.fase + (ms / sp.per) * volta * sp.dir) % volta, rxs = R * sp.k, rys = rxs * 0.5;
      const A = { x: P.x + Math.cos(at) * rxs, y: P.y + Math.sin(at) * rys };
      const dx = -Math.sin(at) * rxs * sp.dir, dy = Math.cos(at) * rys * sp.dir, v = Math.hypot(dx, dy) || 1, sinal = dx >= 0 ? 1 : -1;
      const sx = -Math.max(-1, Math.min(1, dx / (v * 0.4))); // a imagem olha para a esquerda: espelha para ir à direita
      const dh = lado * sp.tam, dw = (dh * tub.naturalWidth) / tub.naturalHeight, atras = Math.sin(at) < 0;
      ctx.save();
      ctx.globalAlpha = atras ? 0.4 : 0.85; ctx.translate(A.x, A.y); ctx.rotate(Math.atan2(dy * sinal, dx * sinal)); ctx.scale(sx, 1);
      ctx.drawImage(tub, -dw * 0.45, -dh * 0.55, dw, dh);
      ctx.restore();
    });
  }
  // uma-dois: a cada ~4,5 s a bola vai do planeta ao satélite e volta
  const ciclo = 4500, f = (ms % ciclo) / ciclo;
  if (f < 0.34) {
    const u = f / 0.34, tri = u < 0.5 ? u * 2 : (1 - u) * 2, k = tri * tri * (3 - 2 * tri);
    const bx = P.x + (S.x - P.x) * k, by = P.y + (S.y - P.y) * k;
    ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(bx, by); ctx.strokeStyle = `rgba(255,220,250,${0.3 * (1 - Math.abs(u - 0.5))})`; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(bx, by, 4.5, 0, volta); ctx.fillStyle = 'rgba(255,240,252,0.9)'; ctx.fill();
  }
  ctx.restore();
}

// Rastro de velocidade: risco que cruza a tela rapidamente, mais forte na frente e sumindo atrás.
function novoRastro(w, h) { const dir = Math.random() < 0.5 ? 1 : -1; return { y: rnd(0.08, 0.92) * h, x: dir > 0 ? -w * 0.5 : w * 1.5, dir, comp: rnd(0.35, 0.7) * w, vel: rnd(0.045, 0.075) * w, esp: rnd(1.5, 4), vida: 1 }; }
function desenharRastro(ctx, rs, [r, g, b]) {
  const x1 = rs.x, x0 = rs.x - rs.dir * rs.comp;
  const gr = ctx.createLinearGradient(x0, 0, x1, 0);
  gr.addColorStop(0, `rgba(${r},${g},${b},0)`); gr.addColorStop(1, `rgba(${Math.min(255, r + 90)},${Math.min(255, g + 20)},${Math.min(255, b + 90)},0.55)`);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = gr; ctx.lineCap = 'round';
  ctx.lineWidth = rs.esp * 3; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.moveTo(x0, rs.y); ctx.lineTo(x1, rs.y); ctx.stroke();
  ctx.lineWidth = rs.esp; ctx.globalAlpha = 1; ctx.stroke();
  ctx.restore();
}

// Trem-bala: vagões com janelas acesas e nariz inclinado, cruzando a tela rápido, com rastro de vento atrás.
function novoTrem(w, h) { const dir = Math.random() < 0.5 ? 1 : -1, vag = 6, comp = w * 0.17; return { dir, y: rnd(0.62, 0.9) * h, alt: Math.max(26, Math.min(h * 0.075, 70)), vag, comp, total: vag * (comp + 6), x: dir > 0 ? 0 : w, vel: w * 0.021, w }; }
function desenharTrem(ctx, tr, [r, g, b]) {
  // espelha para a esquerda quando dir < 0: tudo é desenhado como se fosse para a direita
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.translate(tr.x, tr.y); ctx.scale(tr.dir, 1);
  const { alt, comp, vag } = tr, frente = 0; // a frente está em x = frente; os vagões ficam atrás (x negativo)
  // vento atrás do trem
  const vento = ctx.createLinearGradient(-tr.total - comp, 0, frente, 0);
  vento.addColorStop(0, `rgba(${r},${g},${b},0)`); vento.addColorStop(1, `rgba(${r},${g},${b},0.16)`);
  ctx.fillStyle = vento; ctx.fillRect(-tr.total - comp, -alt * 0.9, tr.total + comp, alt * 1.8);
  for (let i = 0; i < vag; i += 1) {
    const x1 = frente - i * (comp + 6), x0 = x1 - comp;
    ctx.beginPath();
    if (i === 0) { ctx.moveTo(x0, -alt); ctx.lineTo(x1 - alt * 1.6, -alt); ctx.quadraticCurveTo(x1 - alt * 0.3, -alt * 0.9, x1 + alt * 0.5, -alt * 0.15); ctx.lineTo(x1 + alt * 0.5, 0); ctx.lineTo(x0, 0); }
    else ctx.rect(x0, -alt, comp, alt);
    ctx.closePath();
    ctx.fillStyle = `rgba(${r},${g},${b},0.22)`; ctx.fill();
    ctx.strokeStyle = `rgba(${r},${g},${b},0.5)`; ctx.lineWidth = 1.4; ctx.stroke();
    // janelas acesas
    ctx.fillStyle = 'rgba(235,240,250,0.55)';
    const nj = 7, aj = alt * 0.28, lj = (comp - alt * 0.6) / nj;
    for (let j = 0; j < nj; j += 1) { const jx = x0 + alt * 0.3 + j * lj; if (i === 0 && jx + lj * 0.7 > x1 - alt * 1.7) break; ctx.fillRect(jx, -alt * 0.72, lj * 0.7, aj); }
    ctx.fillStyle = `rgba(${r},${g},${b},0.4)`; ctx.fillRect(x0, -alt * 0.18, comp, alt * 0.05); // faixa lateral
  }
  ctx.restore();
}

// Equalizador: barras no pé da tela que pulsam no batimento (~100 bpm), cada uma com seu próprio balanço.
function desenharEqualizador(ctx, e, agora, parado, [r, g, b]) {
  const n = Math.max(24, Math.round(e.w / 26)), larg = e.w / n, maxH = Math.min(e.h * 0.22, 190);
  const bat = parado ? 0.5 : (1 - ((agora % 600) / 600)) ** 2;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i += 1) {
    const ruido = parado ? 0.6 : 0.5 + 0.5 * Math.sin(agora / (230 + (i % 7) * 40) + i * 1.9) * Math.cos(agora / 710 + i * 0.6);
    const altura = maxH * (0.12 + 0.88 * Math.abs(ruido)) * (0.55 + 0.45 * bat);
    const gr = ctx.createLinearGradient(0, e.h, 0, e.h - altura);
    gr.addColorStop(0, `rgba(${r},${g},${b},0.2)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = gr; ctx.fillRect(i * larg + larg * 0.18, e.h - altura, larg * 0.64, altura);
    ctx.fillStyle = `rgba(${r},${g},${b},${0.2 + 0.25 * bat})`; ctx.fillRect(i * larg + larg * 0.18, e.h - altura, larg * 0.64, 2); // topo da barra
  }
  ctx.restore();
}

// Correntes em órbita: elos ao longo de uma elipse inclinada que gira devagar; a parte de trás fica menor e mais apagada.
const ORBITAS = [{ rx: 0.46, ry: 0.3, inc: -0.35, vel: 1 / 14000, fase: 0 }, { rx: 0.34, ry: 0.44, inc: 0.5, vel: -1 / 19000, fase: 2 }];
function desenharCorrentesOrbita(ctx, e, agora, parado, [r, g, b]) {
  const cx = e.w * 0.5, cy = e.h * 0.5;
  ctx.save();
  ORBITAS.forEach((o, oi) => {
    const rx = o.rx * e.w, ry = o.ry * e.h, perim = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
    const n = Math.max(30, Math.round(perim / 22)), giro = parado ? o.fase : agora * o.vel * Math.PI * 2 + o.fase;
    const ci = Math.cos(o.inc), si = Math.sin(o.inc);
    for (let k = 0; k < n; k += 1) {
      const th = (k / n) * Math.PI * 2 + giro, ex = Math.cos(th) * rx, ey = Math.sin(th) * ry;
      const x = cx + ex * ci - ey * si, y = cy + ex * si + ey * ci;
      const dx = -Math.sin(th) * rx, dy = Math.cos(th) * ry;
      const tang = Math.atan2(dx * si + dy * ci, dx * ci - dy * si);
      const prof = 0.5 + 0.5 * Math.sin(th + oi); // 0 = atrás, 1 = na frente
      const tam = 6 + prof * 5, alfa = 0.1 + prof * 0.26;
      ctx.save(); ctx.translate(x, y); ctx.rotate(tang);
      ctx.beginPath(); ctx.ellipse(0, 0, tam * 1.15, k % 2 ? tam * 0.28 : tam * 0.62, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${r},${g},${b},${alfa})`; ctx.lineWidth = 2.2 + prof * 1.4; ctx.stroke();
      ctx.strokeStyle = `rgba(12,10,8,${alfa * 1.6})`; ctx.lineWidth = 1 + prof * 0.6; ctx.stroke();
      ctx.restore();
    }
  });
  ctx.restore();
}

// Figura grande que gira devagar em volta de um ponto da tela (ex.: tubarão circulando, floco de neve gigante).
// cfg: { imagem, tam (fração do menor lado da tela, altura), pivo: [x, y] no PNG (0 a 1), centro: [x, y] na tela, voltaSegundos (negativo = anti-horário), opacidade }
function desenharFigura(ctx, e, agora, parado, cfg) {
  const img = imagemPorSrc(cfg.imagem);
  if (!img || !img.complete || !img.naturalWidth) return;
  const dh = Math.min(e.w, e.h) * (cfg.tam || 0.8), dw = (dh * img.naturalWidth) / img.naturalHeight;
  const pv = cfg.pivo || [0.5, 0.5], ct = cfg.centro || [0.5, 0.5];
  const ang = parado ? 0 : (agora / ((cfg.voltaSegundos || 90) * 1000)) * Math.PI * 2;
  const respira = parado ? 1 : 0.88 + 0.12 * Math.sin(agora / 2300);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (cfg.opacidade ?? 0.5) * respira;
  ctx.translate(e.w * ct[0], e.h * ct[1]); ctx.rotate(ang);
  ctx.drawImage(img, -pv[0] * dw, -pv[1] * dh, dw, dh);
  ctx.restore();
}

// Rosa desabrochada: camadas de pétalas arredondadas que giram um pouco a cada camada, com miolo em espiral.
function desenharRosa(ctx, x, y, s, rot, alfa, [r, g, b]) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const camadas = [[5, 1, 0], [5, 0.72, 0.63], [4, 0.5, 0.2], [3, 0.3, 0.9]];
  camadas.forEach(([n, k, off], l) => {
    const R = s * k;
    for (let i = 0; i < n; i += 1) {
      const a = off + (i * Math.PI * 2) / n, px = Math.cos(a) * R * 0.42, py = Math.sin(a) * R * 0.42;
      ctx.beginPath(); ctx.arc(px, py, R * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${Math.round(r * (0.35 + 0.18 * l))},${Math.round(g * (0.45 + 0.15 * l))},${b},${0.3 * alfa})`; ctx.fill();
      ctx.strokeStyle = `rgba(${Math.min(255, r + 70)},${Math.min(255, g + 70)},255,${0.75 * alfa})`; ctx.lineWidth = 1.2; ctx.stroke();
    }
  });
  ctx.beginPath();
  for (let t = 0; t < 14; t += 0.2) { const rr = (s * 0.17 * t) / 14 * 1.8, px = Math.cos(t * 1.1) * rr, py = Math.sin(t * 1.1) * rr; if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
  ctx.strokeStyle = `rgba(${Math.min(255, r + 110)},${Math.min(255, g + 90)},255,${0.8 * alfa})`; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
}

// Ramo de rosa azul: o caule cresce com espinhos e folhas, as rosas desabrocham e depois tudo se apaga.
function novoRamo(w, h) {
  const lado = Math.floor(rnd(0, 3)); // 0 = embaixo, 1 = esquerda, 2 = direita
  const x0 = lado === 0 ? rnd(0.05, 0.95) * w : lado === 1 ? -10 : w + 10, y0 = lado === 0 ? h + 10 : rnd(0.35, 1) * h;
  let ang = lado === 0 ? -Math.PI / 2 + rnd(-0.5, 0.5) : lado === 1 ? -0.7 : -Math.PI + 0.7;
  const n = 46, passo = Math.max(10, h * 0.024), pts = [], fase = rnd(0, 6.28), deriva = rnd(-0.03, 0.03);
  let x = x0, y = y0;
  for (let i = 0; i < n; i += 1) {
    pts.push({ x, y, ang });
    ang += Math.sin(i * 0.28 + fase) * 0.13 + deriva + (-Math.PI / 2 - ang) * 0.02;
    x += Math.cos(ang) * passo; y += Math.sin(ang) * passo;
  }
  const rosas = [0.28, 0.42, 0.56, 0.7, 0.84, 1].map((f, i) => ({ i: Math.min(n - 1, Math.floor(n * f)), s: rnd(22, 40) * (i === 5 ? 1.15 : 1), rot: rnd(0, 6.28) }));
  return { pts, rosas, t: 0, dur: seg([13, 18]) };
}
function desenharRamo(ctx, rm, [r, g, b]) {
  const t = rm.t, n = rm.pts.length;
  const cresce = Math.min(1, t / 0.45), alfa = t > 0.82 ? Math.max(0, 1 - (t - 0.82) / 0.18) : 1;
  const vis = Math.max(2, Math.floor(cresce * n));
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); rm.pts.slice(0, vis).forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.strokeStyle = `rgba(6,14,50,${0.75 * alfa})`; ctx.lineWidth = 4.2; ctx.stroke();
  ctx.strokeStyle = `rgba(${r},${g},${b},${0.7 * alfa})`; ctx.lineWidth = 1.5; ctx.stroke();
  for (let i = 2; i < vis; i += 1) { // espinhos (todo 3º ponto) e folhas (todo 9º)
    const p = rm.pts[i], lado = i % 2 ? 1 : -1;
    if (i % 3 === 0) {
      const a = p.ang + lado * 1.15;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(a) * 9, p.y + Math.sin(a) * 9); ctx.lineTo(p.x + Math.cos(p.ang) * 4, p.y + Math.sin(p.ang) * 4); ctx.closePath();
      ctx.fillStyle = `rgba(8,18,64,${0.85 * alfa})`; ctx.fill(); ctx.strokeStyle = `rgba(${r},${g},${b},${0.7 * alfa})`; ctx.lineWidth = 0.9; ctx.stroke();
    }
    if (i % 9 === 4) {
      const a = p.ang + lado * 0.9;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + Math.cos(a + 0.5) * 16, p.y + Math.sin(a + 0.5) * 16, p.x + Math.cos(a) * 28, p.y + Math.sin(a) * 28);
      ctx.quadraticCurveTo(p.x + Math.cos(a - 0.5) * 16, p.y + Math.sin(a - 0.5) * 16, p.x, p.y);
      ctx.fillStyle = `rgba(10,30,110,${0.55 * alfa})`; ctx.fill(); ctx.strokeStyle = `rgba(${r},${g},${b},${0.55 * alfa})`; ctx.lineWidth = 0.9; ctx.stroke();
    }
  }
  rm.rosas.forEach((ro) => { // a rosa já nasce aberta: aparece assim que o caule chega no ponto
    const aparece = Math.min(1, (vis - ro.i) / 4);
    if (aparece <= 0) return;
    const p = rm.pts[ro.i];
    desenharRosa(ctx, p.x, p.y, ro.s * (0.75 + 0.25 * aparece), ro.rot, alfa * aparece, [r, g, b]);
  });
  ctx.restore();
}

// Círculo mágico no chão (em perspectiva): anéis, runas, pentagrama; surge, gira e some.
function novoCirculo(w, h) { return { x: rnd(0.15, 0.85) * w, y: rnd(0.55, 0.92) * h, R: rnd(110, 230) * Math.max(0.7, Math.min(w, h) / 700), t: 0, dur: seg([7, 10]), rot: rnd(0, 6.28), vel: rnd(0.15, 0.3) * (Math.random() < 0.5 ? -1 : 1) }; }
function desenharCirculo(ctx, c, [r, g, b], [r2, g2, b2]) {
  const alfa = Math.sin(Math.PI * Math.min(1, c.t)) ** 1.2, R = c.R * (0.88 + 0.12 * Math.min(1, c.t * 3));
  if (alfa < 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.translate(c.x, c.y); ctx.scale(1, 0.34);
  const gl = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 1.15); gl.addColorStop(0, `rgba(${r},${g},${b},${0.16 * alfa})`); gl.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, R * 1.15, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(c.rot + c.t * c.vel * 6);
  ctx.lineWidth = 2.6; ctx.strokeStyle = `rgba(${r},${g},${b},${0.7 * alfa})`;
  [1, 0.62, 0.3].forEach((k) => { ctx.beginPath(); ctx.arc(0, 0, R * k, 0, Math.PI * 2); ctx.stroke(); });
  ctx.lineWidth = 1.4; ctx.strokeStyle = `rgba(${r2},${g2},${b2},${0.65 * alfa})`;
  ctx.beginPath(); ctx.arc(0, 0, R * 0.93, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); for (let i = 0; i < 5; i += 1) { const a = -Math.PI / 2 + ((i * 2) * Math.PI * 2) / 5; const x = Math.cos(a) * R * 0.93, y = Math.sin(a) * R * 0.93; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.closePath(); ctx.stroke();
  for (let i = 0; i < 28; i += 1) { const a = (i * Math.PI * 2) / 28, l = i % 2 ? 0.045 : 0.085; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R); ctx.lineTo(Math.cos(a) * R * (1 + l), Math.sin(a) * R * (1 + l)); ctx.stroke(); }
  for (let i = 0; i < 12; i += 1) { const a = (i * Math.PI * 2) / 12 + 0.2; ctx.beginPath(); ctx.arc(Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78, 3, 0, Math.PI * 2); ctx.fillStyle = `rgba(${r2},${g2},${b2},${0.8 * alfa})`; ctx.fill(); }
  ctx.restore();
}

// Engrenagens grandes engrenadas (os dentes encaixam de verdade): giram em sentidos opostos nos cantos da tela.
function caminhoEngrenagem(ctx, r, n) {
  const passo = (Math.PI * 2) / n, fundo = r * 0.84;
  ctx.beginPath();
  for (let i = 0; i < n; i += 1) {
    const a = i * passo;
    const pts = [[a - passo * 0.27, fundo], [a - passo * 0.13, r], [a + passo * 0.13, r], [a + passo * 0.27, fundo]];
    pts.forEach(([ang, rr], k) => { const x = Math.cos(ang) * rr, y = Math.sin(ang) * rr; if (i === 0 && k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
  }
  ctx.closePath();
}
function desenharEngrenagem(ctx, x, y, r, n, th, [cr, cg, cb]) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(th);
  caminhoEngrenagem(ctx, r, n);
  ctx.fillStyle = `rgba(${cr},${cg},${cb},0.07)`; ctx.fill();
  ctx.strokeStyle = `rgba(${cr},${cg},${cb},0.4)`; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 6; i += 1) { const a = (i * Math.PI) / 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2); ctx.lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); ctx.lineWidth = r * 0.07; ctx.strokeStyle = `rgba(${cr},${cg},${cb},0.22)`; ctx.stroke(); }
  ctx.restore();
}
// Cada trem de engrenagens: a primeira gira livre; a seguinte fica a um ângulo fixo da anterior e gira engrenada (sentido oposto).
const TRENS = [
  { x: 0.07, y: 0.9, gears: [{ r: 170, n: 20 }, { r: 105, n: 12, fi: -0.85 }, { r: 70, n: 8, fi: -0.15 }] },
  { x: 0.94, y: 0.12, gears: [{ r: 150, n: 18 }, { r: 95, n: 11, fi: 2.35 }, { r: 60, n: 7, fi: 1.4 }] },
];
function desenharEngrenagens(ctx, e, agora, parado, cor) {
  const esc = Math.max(0.7, Math.min(e.w, e.h) / 700);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  TRENS.forEach((tr, ti) => {
    let x = e.w * tr.x, y = e.h * tr.y, th = parado ? 0.3 : (agora / 1000) * 0.12 * (ti ? -1 : 1), ant = null;
    tr.gears.forEach((gr, i) => {
      const r = gr.r * esc;
      if (ant) {
        const phi = gr.fi, d = ant.r * 0.92 + r * 0.92;
        x += Math.cos(phi) * d; y += Math.sin(phi) * d;
        th = phi + Math.PI + ((phi - ant.th) * ant.n - Math.PI) / gr.n; // dentes encaixam nos vãos da anterior
      }
      desenharEngrenagem(ctx, x, y, r, gr.n, th, cor);
      ant = { r, n: gr.n, th };
    });
  });
  ctx.restore();
}

// Cobra que atravessa a tela deslizando: o corpo segue uma trilha ondulada (como cobra de verdade), engrossa no meio,
// afina na cauda e tem losangos roxos nas costas; a cabeça tem olho amarelo e língua bifurcada.
function novaCobra(w, h) {
  const dir = Math.random() < 0.5 ? 1 : -1, esc = Math.max(0.7, Math.min(w, h) / 700);
  return { dir, esc, y0: rnd(0.55, 0.9) * h, amp: rnd(28, 60) * esc, onda: rnd(0.009, 0.014) / esc, fase: rnd(0, 6.28), n: 70, passo: (w * 0.0075), x: dir > 0 ? -w * 0.1 : w * 1.1, vel: w * 0.0052, larg: rnd(15, 22) * esc, w, t: 0 };
}
function pontosCobra(c) { // posições do corpo: a cabeça em x, o resto para trás, todos sobre a mesma trilha ondulada
  const pts = [];
  for (let i = 0; i < c.n; i += 1) {
    const x = c.x - c.dir * i * c.passo;
    pts.push({ x, y: c.y0 + Math.sin(x * c.onda + c.fase - c.t * 0.9) * c.amp * (0.55 + 0.45 * Math.sin(i * 0.05 + 1)) });
  }
  return pts;
}
function desenharCobra(ctx, c, [r, g, b], [r2, g2, b2]) {
  const pts = pontosCobra(c), n = pts.length, larg = (i) => c.larg * Math.max(0.1, Math.min(1, 0.6 + (3 * i) / n) * Math.min(1, ((n - i) / n) / 0.6) ** 0.8); // pescoço fino, engrossa no corpo, afina na cauda
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'lighter'; // borda brilhante
  for (let i = n - 2; i >= 0; i -= 1) { ctx.beginPath(); ctx.moveTo(pts[i + 1].x, pts[i + 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.lineWidth = larg(i) + 3; ctx.strokeStyle = `rgba(${r},${g},${b},0.42)`; ctx.stroke(); }
  ctx.globalCompositeOperation = 'source-over'; // miolo escuro (deixa só o contorno brilhando)
  for (let i = n - 2; i >= 0; i -= 1) { ctx.beginPath(); ctx.moveTo(pts[i + 1].x, pts[i + 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.lineWidth = Math.max(1, larg(i) - 1.5); ctx.strokeStyle = `rgba(14,28,20,0.78)`; ctx.stroke(); }
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 3; i < n - 3; i += 1) { // costas: faixa verde fina e losangos roxos
    const p = pts[i], q = pts[i - 1], ang = Math.atan2(q.y - p.y, q.x - p.x), L = larg(i);
    if (i % 3 === 0) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang);
      ctx.beginPath(); ctx.moveTo(L * 0.7, 0); ctx.lineTo(0, -L * 0.38); ctx.lineTo(-L * 0.7, 0); ctx.lineTo(0, L * 0.38); ctx.closePath();
      ctx.fillStyle = `rgba(${r2},${g2},${b2},0.5)`; ctx.fill(); ctx.strokeStyle = `rgba(${r2},${g2},${b2},0.75)`; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.lineWidth = Math.max(1, L * 0.18); ctx.strokeStyle = `rgba(${r},${g},${b},0.35)`; ctx.stroke();
  }
  // cabeça
  const h0 = pts[0], h1 = pts[2], ang = Math.atan2(h0.y - h1.y, h0.x - h1.x), H = c.larg * 1.15;
  ctx.translate(h0.x, h0.y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(H * 1.9, 0); ctx.quadraticCurveTo(H * 1.2, -H * 0.95, -H * 0.4, -H * 0.8); ctx.quadraticCurveTo(-H * 0.9, 0, -H * 0.4, H * 0.8); ctx.quadraticCurveTo(H * 1.2, H * 0.95, H * 1.9, 0); ctx.closePath();
  ctx.fillStyle = `rgba(${r},${g},${b},0.4)`; ctx.fill(); ctx.strokeStyle = `rgba(${r},${g},${b},0.85)`; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(H * 0.75, -H * 0.4, H * 0.2, H * 0.14, 0.3, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,215,80,0.95)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(H * 0.75, H * 0.4, H * 0.2, H * 0.14, -0.3, 0, Math.PI * 2); ctx.fill();
  const lingua = 0.5 + 0.5 * Math.sin(c.t * 9);
  if (lingua > 0.3) { const f = H * (2.9 + lingua * 0.9); ctx.beginPath(); ctx.moveTo(H * 1.9, 0); ctx.lineTo(f, 0); ctx.moveTo(f, 0); ctx.lineTo(f + H * 0.5, -H * 0.3); ctx.moveTo(f, 0); ctx.lineTo(f + H * 0.5, H * 0.3); ctx.strokeStyle = `rgba(${r2},${g2},${b2},0.9)`; ctx.lineWidth = 1.6; ctx.stroke(); }
  ctx.restore();
}

// Mãos de marionete (esquerda e direita, a mesma imagem espelhada) nos cantos de cima, com os fios descendo: quem controla os outros.
function desenharMaos(ctx, e, agora, parado, cfg) {
  const img = imagemPorSrc(cfg.imagem);
  if (!img || !img.complete || !img.naturalWidth) return;
  const dw = Math.min(e.w * 0.36, e.h * 0.7), dh = (dw * img.naturalHeight) / img.naturalWidth;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  [1, -1].forEach((lado, i) => {
    const bal = parado ? 0 : Math.sin(agora / 2800 + i * 1.7) * 0.03, puxa = parado ? 1 : 1 + Math.sin(agora / 1900 + i * 2.4) * 0.015; // balança e "puxa" os fios
    ctx.save();
    ctx.globalAlpha = cfg.opacidade ?? 0.5;
    ctx.translate(lado > 0 ? dw * 0.45 - dw * 0.1 : e.w - dw * 0.45 + dw * 0.1, -dh * 0.1); ctx.rotate(bal); ctx.scale(lado * puxa, puxa);
    ctx.drawImage(img, -dw / 2, 0, dw, dh);
    ctx.restore();
  });
  ctx.restore();
}
// Ondas na água: anéis (elipses) que se abrem a partir de um ponto e somem.
function novaOnda(w, h) { return { x: rnd(0.08, 0.92) * w, y: rnd(0.5, 0.95) * h, t: 0, dur: seg([3, 4.5]), R: rnd(80, 190) * Math.max(0.7, Math.min(w, h) / 700) }; }
function desenharOnda(ctx, o, [r, g, b]) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k += 1) {
    const u = o.t - k * 0.16; if (u <= 0 || u >= 1) continue;
    ctx.beginPath(); ctx.ellipse(o.x, o.y, o.R * u, o.R * u * 0.3, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${r},${g},${b},${0.55 * (1 - u) ** 1.4})`; ctx.lineWidth = 2.2 - k * 0.5; ctx.stroke();
  }
  ctx.restore();
}

// Radar de torre de vigia: anéis, mira, feixe girando com rastro e pontinhos que acendem quando o feixe passa.
function novoBlip() { return { ang: rnd(0, Math.PI * 2), raio: rnd(0.18, 0.95), tam: rnd(2.5, 5) }; }
function desenharRadar(ctx, e, agora, parado, [r, g, b]) {
  const cx = e.w * 0.5, cy = e.h * 0.52, R = Math.min(Math.max(e.w, e.h) * 0.55, Math.max(e.w, e.h) * 0.62);
  const volta = Math.PI * 2, a = parado ? 4.2 : (agora / 5200) % volta; // uma volta a cada ~5 s
  if (!e.blips) e.blips = Array.from({ length: 9 }, novoBlip);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = 1.2;
  for (let k = 1; k <= 4; k += 1) { ctx.beginPath(); ctx.arc(cx, cy, (R * k) / 4, 0, volta); ctx.strokeStyle = `rgba(${r},${g},${b},${k === 4 ? 0.2 : 0.1})`; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.strokeStyle = `rgba(${r},${g},${b},0.08)`; ctx.stroke();
  for (let t = 0; t < 36; t += 1) { const an = (t * volta) / 36, c = t % 3 === 0 ? 0.07 : 0.04; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * R * 0.965, cy + Math.sin(an) * R * 0.965); ctx.lineTo(cx + Math.cos(an) * R, cy + Math.sin(an) * R); ctx.strokeStyle = `rgba(${r},${g},${b},${c * 2})`; ctx.stroke(); }
  // rastro do feixe
  if (ctx.createConicGradient) {
    const rastro = 1.1, gr = ctx.createConicGradient(a - rastro, cx, cy), f = rastro / volta;
    gr.addColorStop(0, `rgba(${r},${g},${b},0)`); gr.addColorStop(f, `rgba(${r},${g},${b},0.2)`); gr.addColorStop(Math.min(0.9999, f + 0.0005), `rgba(${r},${g},${b},0)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, volta); ctx.fill();
  }
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.strokeStyle = `rgba(${r},${g},${b},0.4)`; ctx.lineWidth = 1.6; ctx.stroke();
  // pontinhos: acendem quando o feixe passa e vão apagando; quando apagam, mudam de lugar
  e.blips.forEach((bl, i) => {
    const depois = (((a - bl.ang) % volta) + volta) % volta, f = parado ? 0.6 : Math.max(0, 1 - depois / (volta * 0.75));
    if (f <= 0.02) { if (!parado && depois > volta * 0.9 && Math.random() < 0.05) e.blips[i] = novoBlip(); return; }
    const x = cx + Math.cos(bl.ang) * R * bl.raio, y = cy + Math.sin(bl.ang) * R * bl.raio;
    const gl = ctx.createRadialGradient(x, y, 0, x, y, bl.tam * 4);
    gl.addColorStop(0, `rgba(${r},${g},${b},${0.55 * f})`); gl.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, bl.tam * 4, 0, volta); ctx.fill();
    ctx.fillStyle = `rgba(220,255,245,${0.8 * f})`; ctx.beginPath(); ctx.arc(x, y, bl.tam * 0.6, 0, volta); ctx.fill();
  });
  ctx.restore();
}

// Corrente pendurada do alto da tela, balançando devagar (elos de frente e de lado, alternados).
const CORRENTES = [{ x: 0.025, c: 0.62 }, { x: 0.07, c: 0.4 }, { x: 0.955, c: 0.55 }, { x: 0.915, c: 0.72 }];
function desenharCorrente(ctx, cfg, i, agora, h, w, [r, g, b]) {
  const elo = 24, passo = elo * 0.78, n = Math.floor((h * cfg.c) / passo);
  for (let k = 0; k < n; k += 1) {
    const f = k / n;
    const x = cfg.x * w + Math.sin(agora / 2200 + i * 1.7 + k * 0.1) * (3 + k * 0.45);
    const alfa = 0.34 * (1 - f * 0.75);
    ctx.save(); ctx.translate(x, k * passo); ctx.rotate(Math.sin(agora / 2200 + i * 1.7 + k * 0.1) * 0.05);
    ctx.beginPath(); ctx.ellipse(0, 0, k % 2 ? elo * 0.09 : elo * 0.3, elo * 0.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${r},${g},${b},${alfa})`; ctx.lineWidth = 3.6; ctx.stroke();
    ctx.strokeStyle = `rgba(12,8,8,${alfa * 2})`; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
  }
}

// Imagens dos temas (opcional: tema.imagem). Carregam uma vez e ficam em cache.
const imagens = new Map();
function imagemDo(tema) {
  if (!tema?.imagem) return null;
  if (!imagens.has(tema.imagem)) { const i = new Image(); i.src = tema.imagem; imagens.set(tema.imagem, i); }
  const i = imagens.get(tema.imagem);
  return i.complete && i.naturalWidth ? i : null;
}

// Figura grande (monstro) que surge e some ao fundo de tempos em tempos.
function imagemPorSrc(src) {
  if (!src) return null;
  if (!imagens.has(src)) { const i = new Image(); i.src = src; imagens.set(src, i); }
  const i = imagens.get(src);
  return i.complete && i.naturalWidth ? i : null;
}
// Tempos em SEGUNDOS no tema (cadaSegundos = pausa entre aparições, duracaoSegundos = tempo na tela); o laço usa quadros (60 por segundo).
const seg = ([a, b]) => rnd(a, b) * 60;
function novoMonstro(w, h, agora, cfg = {}) {
  const lado = Math.random() < 0.5 ? -1 : 1;
  return { lado, altura: h * rnd(...(cfg.tamanho || [0.6, 0.9])), t: 0, dur: seg(cfg.duracaoSegundos || [7, 10.5]), espera: agora ? 0 : seg(cfg.cadaSegundos || [4, 10]), gira: rnd(-0.05, 0.05), opac: cfg.opacidade ?? 0.55 };
}
// Desenhos de "objetos" de outras classes feitos no código (quebra-cabeça, números, carta, shuriken…): servem de molde para o camaleão.
const fontesProc = new Map();
function fonteProc(nome) {
  if (fontesProc.has(nome)) return fontesProc.get(nome);
  const S = 640;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d');
  g.translate(S / 2, S / 2); g.lineJoin = 'round'; g.lineCap = 'round';
  const claro = '#ececec', escuro = '#2a2a2a';
  const forma = (nomeForma, tam) => { g.beginPath(); (FORMAS[nomeForma] || FORMAS.orbe)(g, tam); g.fillStyle = claro; g.fill('evenodd'); g.strokeStyle = escuro; g.lineWidth = tam * 0.03; g.stroke(); };
  if (nome === 'puzzle') forma('puzzle', 380);
  else if (nome === 'shuriken') forma('shuriken', 560);
  else if (nome === 'engrenagem') { forma('engrenagem', 620); g.beginPath(); g.arc(0, 0, 70, 0, Math.PI * 2); g.fillStyle = escuro; g.fill(); }
  else if (nome === 'olho') forma('olho', 560);
  else if (nome === 'nota') { g.beginPath(); TRACO.nota(g, 560); g.strokeStyle = claro; g.lineWidth = 34; g.stroke(); }
  else if (nome === 'numeros') {
    g.font = '800 190px Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = escuro; g.fillStyle = claro;
    ['1  1  2', '3  5  8', '13  21'].forEach((t, i) => { g.strokeText(t, 0, (i - 1) * 200); g.fillText(t, 0, (i - 1) * 200); });
  } else if (nome === 'carta') {
    g.beginPath(); if (g.roundRect) g.roundRect(-190, -280, 380, 560, 30); else g.rect(-190, -280, 380, 560);
    g.fillStyle = claro; g.fill(); g.strokeStyle = escuro; g.lineWidth = 12; g.stroke();
    g.fillStyle = escuro; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '300px serif'; g.fillText('♠', 0, 10); g.font = 'bold 80px serif'; g.fillText('A', -130, -220); g.fillText('A', 130, 220);
  } else if (nome === 'circulo') {
    g.strokeStyle = claro; g.lineWidth = 16;
    [300, 255].forEach((r) => { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); });
    g.beginPath(); for (let i = 0; i < 5; i += 1) { const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5; g.lineTo(Math.cos(a) * 255, Math.sin(a) * 255); } g.closePath(); g.stroke();
  } else if (nome === 'radar') {
    g.strokeStyle = claro; g.lineWidth = 12;
    [300, 210, 120].forEach((r) => { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); });
    g.beginPath(); g.moveTo(-300, 0); g.lineTo(300, 0); g.moveTo(0, -300); g.lineTo(0, 300); g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 300, -1.2, -0.3); g.closePath(); g.fillStyle = claro; g.fill();
  } else if (nome === 'trem') {
    g.beginPath(); if (g.roundRect) g.roundRect(-300, -80, 600, 160, [90, 20, 20, 40]); else g.rect(-300, -80, 600, 160);
    g.fillStyle = claro; g.fill(); g.strokeStyle = escuro; g.lineWidth = 10; g.stroke();
    g.fillStyle = escuro; for (let i = 0; i < 6; i += 1) g.fillRect(-230 + i * 78, -40, 54, 46);
    g.fillRect(-300, 50, 600, 8);
  } else if (nome === 'corrente') {
    g.strokeStyle = claro; g.lineWidth = 26;
    for (let i = 0; i < 5; i += 1) { g.save(); g.translate(-190 + i * 95, -190 + i * 95); g.rotate(Math.PI / 4 + (i % 2) * (Math.PI / 2)); g.beginPath(); g.ellipse(0, 0, 80, 42, 0, 0, Math.PI * 2); g.stroke(); g.restore(); }
  } else if (nome === 'rosa') {
    g.strokeStyle = escuro; g.lineWidth = 8; g.fillStyle = claro;
    [[150, 0], [100, 0.6], [55, 1.2]].forEach(([r, rot]) => { for (let i = 0; i < 6; i += 1) { g.save(); g.rotate(rot + (i * Math.PI) / 3); g.beginPath(); g.ellipse(0, -r * 0.7, r * 0.5, r * 0.75, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); } });
    g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(40, 230, 0, 300); g.strokeStyle = claro; g.lineWidth = 16; g.stroke();
  } else if (nome === 'fogofatuo') {
    g.beginPath(); g.moveTo(0, -250); g.quadraticCurveTo(180, 40, 0, 120); g.quadraticCurveTo(-180, 40, 0, -250); g.fillStyle = claro; g.fill();
    g.beginPath(); g.arc(0, 120, 90, 0, Math.PI * 2); g.fill(); g.strokeStyle = escuro; g.lineWidth = 8; g.stroke();
  } else if (nome === 'planeta') {
    g.beginPath(); g.arc(0, 0, 190, 0, Math.PI * 2); g.fillStyle = claro; g.fill(); g.strokeStyle = escuro; g.lineWidth = 10; g.stroke();
    g.beginPath(); g.ellipse(0, 0, 300, 80, -0.35, 0, Math.PI * 2); g.strokeStyle = claro; g.lineWidth = 22; g.stroke();
  }
  c.naturalWidth = S; c.naturalHeight = S;
  fontesProc.set(nome, c);
  return c;
}
const fonteCam = (src) => (src.startsWith('proc:') ? fonteProc(src.slice(5)) : imagemPorSrc(src));

// Aura do camaleão: criaturas nascem do chão; objetos flutuam no meio da tela. fx/fy dizem onde, ao longo de todo o site.
function desenharAuraCam(ctx, m, sprite, w, h) {
  if (m.espera > 0 || !sprite) return;
  const alfa = m.opac * Math.min(1, Math.sin(Math.PI * Math.min(1, m.t)) * 1.7);
  if (alfa < 0.01) return;
  const alt = m.altura * (1 + 0.08 * m.t);
  const larg = (alt * sprite.naturalWidth) / sprite.naturalHeight;
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.globalCompositeOperation = 'screen';
  if (m.objeto) {
    ctx.translate(w * m.fx, h * (m.fy - 0.06 * (m.t - 0.5))); ctx.rotate(m.gira * 3 * (m.t - 0.5)); ctx.scale(m.lado, 1);
    ctx.drawImage(sprite, -larg / 2, -alt / 2, larg, alt);
  } else {
    ctx.translate(w * m.fx, h * 1.04); ctx.rotate(m.gira * (m.t - 0.5)); ctx.scale(m.lado, 1);
    ctx.drawImage(sprite, -larg / 2, -alt, larg, alt);
  }
  ctx.restore();
}

// Camaleão: a aura de outra classe surge em rosa, metade sólida e metade só em linhas (grade vertical e horizontal, como a rede do Reo).
// O sprite (já meio a meio) é montado uma vez por imagem e guardado.
const spritesCam = new Map();
function spriteCamaleao(img, chave, cor) {
  if (spritesCam.has(chave)) return spritesCam.get(chave);
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const esc = Math.min(1, 520 / ih);
  const w = Math.max(2, Math.round(iw * esc)), h = Math.max(2, Math.round(ih * esc));
  const nova = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rosa = `rgb(${cor[0]},${cor[1]},${cor[2]})`;
  // 1) a imagem em tons de cinza tingida de rosa (mantém o desenho, perde a cor da outra classe)
  const A = nova(), a = A.getContext('2d');
  a.filter = 'grayscale(1) brightness(2) contrast(1.1)'; a.drawImage(img, 0, 0, w, h); a.filter = 'none';
  a.globalCompositeOperation = 'multiply'; a.fillStyle = rosa; a.fillRect(0, 0, w, h);
  a.globalCompositeOperation = 'destination-in'; a.drawImage(img, 0, 0, w, h);
  // 2) a mesma figura só nas linhas da grade, em rosa vivo
  const passo = Math.max(9, Math.round(h / 44));
  const G = nova(), g = G.getContext('2d');
  g.fillStyle = '#fff';
  for (let x = 0; x < w; x += passo) g.fillRect(x, 0, 2, h);
  for (let y = 0; y < h; y += passo) g.fillRect(0, y, w, 2);
  const B = nova(), b = B.getContext('2d');
  b.globalAlpha = 0.16; b.drawImage(A, 0, 0); b.globalAlpha = 1; // um fundo bem fraco para a forma não sumir
  const L = nova(), l = L.getContext('2d');
  l.drawImage(A, 0, 0); l.globalCompositeOperation = 'destination-in'; l.drawImage(G, 0, 0);
  l.globalCompositeOperation = 'source-atop'; l.fillStyle = `rgba(${Math.min(255, cor[0] + 20)},${Math.min(255, cor[1] + 60)},${Math.min(255, cor[2])},0.95)`; l.fillRect(0, 0, w, h);
  b.drawImage(L, 0, 0);
  // 3) esquerda sólida, direita em linhas, com uma emenda suave no meio
  const F = nova(), f = F.getContext('2d');
  const corte = (c, de) => { const q = c.getContext('2d'); const gr = q.createLinearGradient(w * 0.42, 0, w * 0.58, 0); gr.addColorStop(0, de ? 'rgba(0,0,0,0)' : '#000'); gr.addColorStop(1, de ? '#000' : 'rgba(0,0,0,0)'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = gr; q.fillRect(0, 0, w, h); };
  corte(A, false); corte(B, true);
  f.drawImage(A, 0, 0); f.drawImage(B, 0, 0);
  F.naturalWidth = w; F.naturalHeight = h;
  spritesCam.set(chave, F);
  return F;
}

function desenharMonstro(ctx, m, img, w, h) {
  if (m.espera > 0 || !img) return;
  const alfa = m.opac * Math.sin(Math.PI * Math.min(1, m.t)) ** 1.5;
  if (alfa < 0.01) return;
  const alt = m.altura * (1 + 0.08 * m.t);
  const larg = (alt * img.naturalWidth) / img.naturalHeight;
  const cx = m.lado < 0 ? w * 0.2 : w * 0.8;
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.globalCompositeOperation = 'screen'; // mistura como luz/fumaça: o escuro do fundo some, só o brilho fica
  ctx.translate(cx, h * 1.04); ctx.rotate(m.gira * (m.t - 0.5)); ctx.scale(m.lado < 0 ? -1 : 1, 1);
  ctx.drawImage(img, -larg / 2, -alt, larg, alt);
  ctx.restore();
}

// Raios: linha quebrada do alto da tela até um ponto qualquer, com alguns ramos. Núcleo preto, contorno na cor do tema.
function ramo(x0, y0, x1, y1, n, jit) {
  const pts = [[x0, y0]];
  for (let i = 1; i <= n; i += 1) {
    const t = i / n, solto = i < n ? 1 : 0;
    pts.push([x0 + (x1 - x0) * t + rnd(-jit, jit) * solto, y0 + (y1 - y0) * t + rnd(-jit * 0.4, jit * 0.4) * solto]);
  }
  return pts;
}
function novoRaio(w, h) {
  const x0 = rnd(0.05, 0.95) * w, x1 = x0 + rnd(-0.22, 0.22) * w, y1 = rnd(0.35, 0.85) * h;
  const pts = ramo(x0, -10, x1, y1, 16, 34);
  const ramos = Array.from({ length: Math.floor(rnd(1, 4)) }, () => {
    const [sx, sy] = pts[Math.floor(rnd(4, 12))];
    return ramo(sx, sy, sx + rnd(-0.18, 0.18) * w, sy + rnd(0.08, 0.28) * h, 7, 20);
  });
  return { sets: [pts, ...ramos], vida: 1 };
}
function desenharRaio(ctx, rz, [r, g, b]) {
  const a = rz.vida ** 1.5 * (rz.vida < 0.8 ? rnd(0.55, 1) : 1); // pisca ao apagar
  rz.sets.forEach((set, k) => {
    const e = k === 0 ? 1 : 0.55;
    ctx.beginPath();
    set.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${r},${g},${b},${0.3 * a})`; ctx.lineWidth = 11 * e; ctx.stroke();
    ctx.strokeStyle = `rgba(${r},${g},${b},${0.85 * a})`; ctx.lineWidth = 5.5 * e; ctx.stroke();
    ctx.strokeStyle = `rgba(8,0,4,${0.96 * a})`; ctx.lineWidth = 2.6 * e; ctx.stroke();
  });
}

// ---- Números (Fibonacci, como no mangá) ----
const FIBONACCI = ['1', '2', '3', '5', '8', '13', '21', '34', '55', '89', '144', '233', '377', '610', '987', '1597', '2584', '4181', '6765', '10946', '17711', '28657', '46368', '75025', '121393'];
const numeroAleatorio = () => {
  if (Math.random() < 0.7) return FIBONACCI[Math.floor(Math.random() * FIBONACCI.length)];
  return Array.from({ length: Math.floor(rnd(3, 8)) }, () => Math.floor(Math.random() * 10)).join('');
};
const FONTE_NUMEROS = 'Georgia, "Times New Roman", serif';

/** Número em órbita: gira numa elipse (inclinada) ao redor do centro da tela, surge e some. */
function novaOrbita(espalhada) {
  const s = rnd(15, 48);
  return {
    orb: true, txt: numeroAleatorio(), s,
    th: rnd(0, Math.PI * 2), w: rnd(0.0012, 0.0034) * (Math.random() < 0.82 ? 1 : -1),
    kx: rnd(0.2, 0.62), ky: rnd(0.2, 0.6), tilt: rnd(-0.55, 0.55), fase: rnd(0, 6.28),
    t: espalhada ? Math.random() : 0, dur: rnd(320, 620),
    amax: 0.3 + ((s - 15) / 33) * 0.5, // os maiores (mais "perto") brilham mais
  };
}

function posicaoOrbita(p, w, h) {
  const resp = 1 + 0.06 * Math.sin(p.fase);
  const rx = p.kx * w * resp, ry = p.ky * h * resp;
  const c = Math.cos(p.tilt), sn = Math.sin(p.tilt);
  const ex = rx * Math.cos(p.th), ey = ry * Math.sin(p.th);
  const dx = -rx * Math.sin(p.th), dy = ry * Math.cos(p.th);
  let ang = Math.atan2(dx * sn + dy * c, dx * c - dy * sn);
  if (p.w < 0) ang += Math.PI;
  const norm = ((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  if (norm > Math.PI / 2 && norm < (3 * Math.PI) / 2) ang += Math.PI; // nunca de cabeça para baixo
  return { x: w / 2 + ex * c - ey * sn, y: h / 2 + ex * sn + ey * c, ang };
}

function nova(tema, w, h, espalhada) {
  if (tema.mov === 'orbita') return novaOrbita(espalhada);
  if (tema.texto) { // texto caindo (ex.: "44°"): os maiores caem mais rápido e brilham mais, como se estivessem mais perto
    const s = rnd(20, 70);
    return { x: rnd(0, w), y: espalhada ? rnd(0, h) : -s * 2, s, rot: rnd(-0.12, 0.12), vr: 0, a: 0.16 + ((s - 20) / 50) * 0.5, vx: rnd(-0.15, 0.15), vy: 0.7 + s / 28, fase: 0, txt: tema.texto, fonte: tema.fonte };
  }
  const { mov } = tema;
  const s = tema.imagem ? rnd(46, 100) : mov === 'corta' ? rnd(6, 14) : rnd(12, 30);
  // Com imagem: as maiores (mais "perto") ficam mais fortes; as menores, mais discretas
  const a = tema.imagem ? 0.14 + ((s - 46) / 54) * 0.26 : rnd(0.08, 0.24);
  const p = { x: rnd(0, w), y: rnd(0, h), s, rot: tema.imagem ? rnd(-0.6, 0.6) : rnd(0, Math.PI * 2), vr: rnd(-0.02, 0.02) * (tema.imagem ? 0.35 : 1), a, vx: 0, vy: 0, fase: rnd(0, 6.28), vida: 0 };
  if (mov === 'cai') { p.vy = rnd(0.5, 1.5); p.vx = rnd(-0.15, 0.15); if (!espalhada) p.y = -s * 2; }
  else if (mov === 'sobe') { p.vy = -rnd(0.5, 1.4); p.vx = rnd(-0.15, 0.15); if (!espalhada) p.y = h + s * 2; }
  else if (mov === 'corta') { p.vx = rnd(9, 20); p.rot = 0; p.vr = 0; p.a = rnd(0.1, 0.3); if (!espalhada) p.x = -s * 6; }
  else { p.vx = rnd(-0.35, 0.35); p.vy = rnd(-0.35, 0.35); }
  if (tema.forma === 'shuriken') { p.s = rnd(16, 40); p.vr = (Math.random() < 0.5 ? -1 : 1) * rnd(0.05, 0.13); p.a = 0.14 + ((p.s - 16) / 24) * 0.22; p.vy = rnd(0.9, 2); p.vx = rnd(-0.25, 0.25); }
  if (tema.forma === 'floco') { p.s = rnd(10, 34); p.a = 0.14 + ((p.s - 10) / 24) * 0.34; p.vy = 0.35 + p.s / 40; p.vx = rnd(-0.2, 0.2); p.vr = rnd(-0.012, 0.012); }
  if (tema.cor2 && Math.random() < 0.5) p.c2 = true; // segunda cor (ex.: verde e roxo)
  if (tema.forma === 'fogofatuo') { p.s = rnd(4, 11); p.a = rnd(0.4, 0.8); p.vx = rnd(-0.9, 0.9); p.vy = rnd(-0.9, 0.5); p.vr = 0; }
  if (tema.forma === 'diabrete') { p.s = rnd(16, 34); p.a = rnd(0.14, 0.34); p.vr = rnd(-0.01, 0.01); }
  if (tema.imagemReta) { p.rot = rnd(-0.08, 0.08); p.vr = 0; p.s = rnd(14, 38); p.a = 0.22 + ((p.s - 14) / 24) * 0.4; p.vy = rnd(1.4, 3); p.vx = rnd(-0.05, 0.05); } // imagem que cai em pé (ex.: gota)
  if (tema.forma === 'carta') { p.s = rnd(26, 52); p.naipe = Math.floor(rnd(0, 4)); p.a = 0.14 + ((p.s - 26) / 26) * 0.2; p.rot = rnd(-0.7, 0.7); p.vr = rnd(-0.008, 0.008); p.vy = rnd(0.6, 1.4); }
  if (tema.forma === 'caveira') { p.rot = rnd(-0.35, 0.35); p.vr = rnd(-0.004, 0.004); p.a = rnd(0.12, 0.3); }
  return p;
}

function explosao(tema, w, h) {
  const cx = w / 2, cy = Math.min(h * 0.4, 320);
  const numeros = tema.mov === 'orbita' || !!tema.texto;
  const n = numeros ? 46 : tema.imagem ? 28 : 70;
  return Array.from({ length: n }, () => {
    const ang = rnd(0, Math.PI * 2), v = rnd(numeros ? 3 : 4, numeros ? 10 : 13);
    return {
      x: cx, y: cy, rot: numeros ? 0 : rnd(0, 6.28), vr: numeros ? 0 : rnd(-0.12, 0.12),
      s: numeros ? rnd(20, 56) : tema.imagem ? rnd(50, 110) : rnd(14, 34),
      a: numeros ? 0.95 : tema.imagem ? 0.9 : 0.7, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, fase: 0, vida: 1, explosao: true,
      txt: numeros ? (tema.texto || numeroAleatorio()) : undefined, fonte: tema.fonte,
    };
  });
}

function desenharNumero(ctx, p, x, y, ang, alfa, [r, g, b]) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.font = p.fonte ? p.fonte.replace('{s}', p.s) : `italic 600 ${p.s}px ${FONTE_NUMEROS}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  // halo largo e suave + traço + núcleo mais claro: brilho rosa sem usar sombra (mais leve)
  ctx.strokeStyle = `rgba(${r},${g},${b},${alfa * 0.45})`; ctx.lineWidth = Math.max(3, p.s * 0.2); ctx.strokeText(p.txt, 0, 0);
  ctx.strokeStyle = `rgba(${r},${g},${b},${Math.min(1, alfa * 1.2)})`; ctx.lineWidth = Math.max(1, p.s * 0.05); ctx.strokeText(p.txt, 0, 0);
  ctx.fillStyle = `rgba(${Math.min(255, r + 70)},${Math.min(255, g + 110)},${Math.min(255, b + 70)},${Math.min(1, alfa)})`;
  ctx.fillText(p.txt, 0, 0);
  ctx.restore();
}

export function TemaArma({ armaId, ativo = true }) {
  const canvas = useRef(null);
  const estado = useRef({ tema: null, pecas: [], w: 0, h: 0, monstro: null, raios: [], proximoRaio: 0 });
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
    const qtd = !tema || tema.semPecas ? 0 : tema.mov === 'orbita' ? 44 : tema.mov === 'corta' ? 14 : tema.forma === 'fumaca' ? 16 : tema.texto ? 26 : tema.imagem ? 20 : 34;
    e.cam = null;
    e.monstro = tema?.monstro ? novoMonstro(e.w, e.h, anterior.current !== undefined && anterior.current !== armaId, tema.monstro) : null;
    e.pecas = Array.from({ length: qtd }, () => nova(tema, e.w, e.h, true));
    e.ramos = null; e.circulos = null; e.ondas = undefined; e.proxOnda = undefined;
    if (tema && !tema.semPecas && anterior.current !== undefined && anterior.current !== armaId) {
      e.pecas.push(...explosao(tema, e.w, e.h));
      setClarao((c) => ({ n: c.n + 1, cor: tema.cor }));
    }
    e.raios = [];
    e.proximoRaio = rnd(1, 2.5) * 60;
    if (tema?.raios && anterior.current !== undefined && anterior.current !== armaId) e.raios.push(novoRaio(e.w, e.h), novoRaio(e.w, e.h), novoRaio(e.w, e.h));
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
      const img = imagemDo(t);
      const traco = TRACO[t.forma];
      const forma = FORMAS[t.forma] || FORMAS.orbe;
      const [r, g, b] = t.cor;
      ctx.globalCompositeOperation = t.mov === 'orbita' || t.texto ? 'lighter' : 'source-over';

      // Raios pretos com contorno colorido: caem de tempos em tempos e se apagam piscando.
      if (t.raios) {
        if (!reduzido) {
          e.proximoRaio -= dt;
          if (e.proximoRaio <= 0) { e.raios.push(novoRaio(e.w, e.h)); e.proximoRaio = seg(t.raios.cadaSegundos || [2, 5]); }
        }
        for (let i = e.raios.length - 1; i >= 0; i -= 1) {
          const rz = e.raios[i];
          rz.vida -= 0.04 * dt;
          if (rz.vida <= 0) { e.raios.splice(i, 1); continue; }
          if (rz.vida > 0.9) { ctx.fillStyle = `rgba(${t.cor[0]},${t.cor[1]},${t.cor[2]},0.05)`; ctx.fillRect(0, 0, e.w, e.h); } // clarão curto
          desenharRaio(ctx, rz, t.cor);
        }
      }

      // Monstro ao fundo (atrás das peças): aparece, fica um pouco e some; depois espera e volta.
      if (t.monstro && e.monstro) {
        const m = e.monstro;
        if (!reduzido) {
          if (m.espera > 0) m.espera -= dt; else { m.t += dt / m.dur; if (m.t >= 1) e.monstro = novoMonstro(e.w, e.h, false, t.monstro); }
        }
        desenharMonstro(ctx, m, imagemPorSrc(t.monstro.imagem), e.w, e.h);
      }

      // Camaleão: duas auras ao mesmo tempo (uma de cada lado da tela), cada uma de uma classe diferente; o sorteio só repete depois de passar por todas.
      if (t.camaleao) {
        const cfg = t.camaleao;
        if (!cfg.todas) cfg.todas = [...cfg.imagens.map((src) => ({ src, objeto: false })), ...(cfg.objetos || []).map((src) => ({ src, objeto: true }))];
        const todas = cfg.todas;
        const proximo = (cam) => {
          if (!cam.saco.length) cam.saco = todas.map((_, i) => i).sort(() => Math.random() - 0.5);
          return todas[cam.saco.pop()];
        };
        const novoSlot = (cam, k, agora0) => {
          const it = proximo(cam);
          const m = novoMonstro(e.w, e.h, agora0, { ...cfg, tamanho: it.objeto ? [0.34, 0.55] : (cfg.tamanho || [0.6, 0.9]) });
          m.objeto = it.objeto; m.src = it.src; m.lado = Math.random() < 0.5 ? -1 : 1;
          m.fx = k === 0 ? rnd(0.14, 0.42) : rnd(0.58, 0.86); m.fy = rnd(0.32, 0.62);
          return m;
        };
        if (!e.cam) { e.cam = { saco: [] }; e.cam.slots = [novoSlot(e.cam, 0, true), novoSlot(e.cam, 1, false)]; }
        const cam = e.cam;
        let construiu = false;
        cam.slots.forEach((m, k) => {
          if (!reduzido) {
            if (m.espera > 0) m.espera -= dt;
            else { m.t += dt / m.dur; if (m.t >= 1) cam.slots[k] = novoSlot(cam, k, false); }
          }
          // montar o desenho (rosa + grade) custa um pouco: no máximo um por quadro, e só quando a aura vai aparecer
          let sprite = spritesCam.get(m.src) || null;
          if (!sprite && m.espera <= 0 && !construiu) { const fonte = fonteCam(m.src); if (fonte) { sprite = spriteCamaleao(fonte, m.src, t.cor); construiu = true; } }
          desenharAuraCam(ctx, m, sprite, e.w, e.h);
        });
      }

      if (t.espadas) {
        if (!e.espadas) { e.espadas = []; e.proxEspada = seg([1, 3]); }
        if (!reduzido) {
          e.proxEspada -= dt;
          if (e.proxEspada <= 0) { e.espadas.push(novaEspada(e.w, e.h)); e.proxEspada = seg(t.espadas.cadaSegundos || [4, 9]); }
        }
        for (let i = e.espadas.length - 1; i >= 0; i -= 1) {
          const sw = e.espadas[i];
          sw.t += dt / sw.dur;
          if (sw.t >= 1) { e.espadas.splice(i, 1); continue; }
          const ie = t.espadas.imagem ? imagemPorSrc(t.espadas.imagem) : null;
          desenharEspada(ctx, sw, t.cor, ie && ie.complete && ie.naturalWidth ? ie : null);
        }
      }
      if (t.figura) desenharFigura(ctx, e, agora, reduzido, t.figura);
      if (t.planeta) desenharPlaneta(ctx, e, agora, reduzido, t.cor, t.planeta);
      if (t.rastros) {
        if (!e.rastros) { e.rastros = []; e.proxRastro = seg([1, 2]); }
        if (!reduzido) {
          e.proxRastro -= dt;
          if (e.proxRastro <= 0) { const n = 1 + (Math.random() < 0.35 ? 1 : 0); for (let k = 0; k < n; k += 1) e.rastros.push(novoRastro(e.w, e.h)); e.proxRastro = seg(t.rastros.cadaSegundos || [3, 7]); }
        }
        for (let i = e.rastros.length - 1; i >= 0; i -= 1) {
          const rs = e.rastros[i];
          rs.x += rs.dir * rs.vel * dt;
          if ((rs.dir > 0 && rs.x - rs.comp > e.w) || (rs.dir < 0 && rs.x + rs.comp < 0)) { e.rastros.splice(i, 1); continue; }
          desenharRastro(ctx, rs, t.cor);
        }
      }
      if (t.trem) {
        if (e.proxTrem === undefined) { e.trens = []; e.proxTrem = seg([1.5, 3]); }
        if (!reduzido) {
          e.proxTrem -= dt;
          if (e.proxTrem <= 0) { e.trens.push(novoTrem(e.w, e.h)); e.proxTrem = seg(t.trem.cadaSegundos || [6, 12]); }
        }
        for (let i = e.trens.length - 1; i >= 0; i -= 1) {
          const tr = e.trens[i];
          tr.x += tr.dir * tr.vel * dt;
          const fora = tr.dir > 0 ? tr.x - tr.total - tr.comp > tr.w : tr.x + tr.total + tr.comp < 0;
          if (fora) { e.trens.splice(i, 1); continue; }
          desenharTrem(ctx, tr, t.cor);
        }
      }
      if (t.equalizador) desenharEqualizador(ctx, e, agora, reduzido, t.cor);
      if (t.circulos) {
        if (!e.circulos) { e.circulos = []; e.proxCirculo = seg([0.5, 2]); }
        if (!reduzido) {
          e.proxCirculo -= dt;
          if (e.proxCirculo <= 0 && e.circulos.length < 3) { e.circulos.push(novoCirculo(e.w, e.h)); e.proxCirculo = seg([3, 6]); }
        } else if (!e.circulos.length) { const c0 = novoCirculo(e.w, e.h); c0.t = 0.5; e.circulos.push(c0); }
        for (let i = e.circulos.length - 1; i >= 0; i -= 1) {
          const c = e.circulos[i];
          if (!reduzido) c.t += dt / c.dur;
          if (c.t >= 1) { e.circulos.splice(i, 1); continue; }
          desenharCirculo(ctx, c, t.cor, t.cor2 || t.cor);
        }
      }
      if (t.rosas) {
        if (!e.ramos) { e.ramos = []; e.proxRamo = 0; }
        if (!reduzido) {
          e.proxRamo -= dt;
          if (e.proxRamo <= 0 && e.ramos.length < (t.rosas.max || 5)) { e.ramos.push(novoRamo(e.w, e.h)); e.proxRamo = seg(t.rosas.cadaSegundos || [2.5, 5]); }
        } else if (!e.ramos.length) { for (let k = 0; k < 3; k += 1) { const rm = novoRamo(e.w, e.h); rm.t = 0.65; e.ramos.push(rm); } }
        for (let i = e.ramos.length - 1; i >= 0; i -= 1) {
          const rm = e.ramos[i];
          if (!reduzido) rm.t += dt / rm.dur;
          if (rm.t >= 1) { e.ramos.splice(i, 1); continue; }
          desenharRamo(ctx, rm, t.cor);
        }
      }
      if (t.engrenagens) desenharEngrenagens(ctx, e, agora, reduzido, t.cor);
      if (t.serpentes) {
        if (e.proxCobra === undefined) { e.cobras = []; e.proxCobra = seg([1.5, 3]); }
        if (!reduzido) {
          e.proxCobra -= dt;
          if (e.proxCobra <= 0) { e.cobras.push(novaCobra(e.w, e.h)); e.proxCobra = seg(t.serpentes.cadaSegundos || [6, 12]); }
        }
        for (let i = e.cobras.length - 1; i >= 0; i -= 1) {
          const c = e.cobras[i];
          c.x += c.dir * c.vel * dt; c.t += dt / 60;
          const fora = c.dir > 0 ? c.x - c.n * c.passo > c.w * 1.05 : c.x + c.n * c.passo < -c.w * 0.05;
          if (fora) { e.cobras.splice(i, 1); continue; }
          desenharCobra(ctx, c, t.cor, t.cor2 || t.cor);
        }
      }
      if (t.maos) desenharMaos(ctx, e, agora, reduzido, t.maos);
      if (t.ondas) {
        if (e.proxOnda === undefined) { e.ondas = []; e.proxOnda = seg([0.3, 1.2]); }
        if (!reduzido) {
          e.proxOnda -= dt;
          if (e.proxOnda <= 0 && e.ondas.length < 6) { e.ondas.push(novaOnda(e.w, e.h)); e.proxOnda = seg([1.2, 2.8]); }
        } else if (!e.ondas.length) { for (let k = 0; k < 3; k += 1) { const o0 = novaOnda(e.w, e.h); o0.t = 0.4; e.ondas.push(o0); } }
        for (let i = e.ondas.length - 1; i >= 0; i -= 1) {
          const o = e.ondas[i];
          if (!reduzido) o.t += dt / o.dur;
          if (o.t >= 1.35) { e.ondas.splice(i, 1); continue; }
          desenharOnda(ctx, o, t.cor);
        }
      }
      if (t.radar) desenharRadar(ctx, e, agora, reduzido, t.cor);
      if (t.correntesOrbita) desenharCorrentesOrbita(ctx, e, agora, reduzido, t.cor);
      if (t.correntes) CORRENTES.forEach((cfg, i) => desenharCorrente(ctx, cfg, i, reduzido ? 0 : agora, e.h, e.w, t.cor));

      for (let i = e.pecas.length - 1; i >= 0; i -= 1) {
        const p = e.pecas[i];
        const [r, g, b] = p.c2 && t.cor2 ? t.cor2 : t.cor; // cor desta peça (alterna com cor2 se o tema tiver)

        // --- Números em órbita ---
        if (p.orb) {
          if (!reduzido) {
            p.th += p.w * dt; p.fase += 0.004 * dt; p.t += dt / p.dur;
            if (p.t >= 1) Object.assign(p, novaOrbita(false));
          }
          const { x, y, ang } = posicaoOrbita(p, e.w, e.h);
          const alfa = p.amax * (reduzido ? 0.6 : Math.sin(Math.PI * Math.min(1, p.t)) ** 1.4);
          if (alfa > 0.01) desenharNumero(ctx, p, x, y, ang, alfa, t.cor);
          continue;
        }

        // --- Números da explosão: saem do centro e vão sumindo ---
        if (p.explosao && p.txt) {
          p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.965; p.vy *= 0.965; p.vida -= 0.012 * dt;
          if (p.vida <= 0) { e.pecas.splice(i, 1); continue; }
          desenharNumero(ctx, p, p.x, p.y, Math.atan2(p.vy, p.vx) * 0.35, p.a * p.vida, t.cor);
          continue;
        }

        // --- Peças e imagens ---
        if (reduzido && !p.explosao) { /* sem movimento: peças ficam paradas */ } else {
          p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          if (t.forma === 'carta') p.fase += 0.012 * dt;
          if ((t.mov === 'flutua' || t.forma === 'fumaca' || t.forma === 'pena' || t.forma === 'floco' || t.imagem === '/assets/temas/pena-verde.png' || t.imagem === '/assets/temas/pena-roxa.png') && !p.explosao) { p.fase += 0.01 * dt; p.vx += Math.cos(p.fase) * 0.004; p.vy += Math.sin(p.fase) * 0.004; }
          if (p.explosao) { p.vx *= 0.96; p.vy *= 0.96; p.vida -= 0.014 * dt; if (p.vida <= 0) { e.pecas.splice(i, 1); continue; } }
          else {
            const m = p.s * 6;
            if (p.x > e.w + m) p.x = -m; else if (p.x < -m) p.x = e.w + m;
            if (p.y > e.h + m) { p.y = -m; if (t.mov === 'cai') p.x = rnd(0, e.w); } else if (p.y < -m) { p.y = e.h + m; if (t.mov === 'sobe') p.x = rnd(0, e.w); }
          }
        }
        if (p.txt) { desenharNumero(ctx, p, p.x, p.y, p.rot, p.a, t.cor); continue; }
        const alfa = p.explosao ? p.a * p.vida : p.a;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.beginPath();
        if (img) {
          ctx.globalAlpha = Math.min(1, alfa);
          ctx.drawImage(img, -p.s / 2, -(p.s * img.naturalHeight) / img.naturalWidth / 2, p.s, (p.s * img.naturalHeight) / img.naturalWidth);
        } else if (t.forma === 'carta') {
          desenharCarta(ctx, p, alfa, t.cor);
        } else if (t.forma === 'fogofatuo') { // fogo-fátuo: núcleo brilhante, halo e rastro de chama atrás
          ctx.rotate(-p.rot + Math.atan2(p.vy, p.vx));
          const comp = p.s * 6, tr = ctx.createLinearGradient(0, 0, -comp, 0);
          tr.addColorStop(0, `rgba(${r},${g},${b},${alfa * 0.7})`); tr.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = tr; ctx.beginPath(); ctx.moveTo(0, -p.s * 0.55); ctx.quadraticCurveTo(-comp * 0.5, -p.s * 0.5, -comp, 0); ctx.quadraticCurveTo(-comp * 0.5, p.s * 0.5, 0, p.s * 0.55); ctx.closePath(); ctx.fill();
          const hl = ctx.createRadialGradient(0, 0, 0, 0, 0, p.s * 3.2);
          hl.addColorStop(0, `rgba(255,235,255,${Math.min(1, alfa * 1.1)})`); hl.addColorStop(0.25, `rgba(${r},${g},${b},${alfa * 0.8})`); hl.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(0, 0, p.s * 3.2, 0, Math.PI * 2); ctx.fill();
        } else if (t.forma === 'fumaca') {
          const raio = p.s * 4;
          const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, raio);
          gr.addColorStop(0, `rgba(${r},${g},${b},${Math.min(1, alfa * 1.6)})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = gr; ctx.arc(0, 0, raio, 0, Math.PI * 2); ctx.fill();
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
