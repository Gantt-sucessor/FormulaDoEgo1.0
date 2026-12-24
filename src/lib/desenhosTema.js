// Fórmula do Ego — figuras desenhadas no código para os temas (não pesam nada, ao contrário de uma imagem).
// Cada função devolve um <canvas> pronto para o TemaArma desenhar ao fundo.

/** Caveira de frente, de pé (testa em cima, mandíbula embaixo), em traço e brilho na cor do tema. */
export function gerarCaveira([r, g, b]) {
  const W = 480; const H = 560;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const claro = `rgb(${Math.min(255, r + 120)},${Math.min(255, g + 50)},${Math.min(255, b + 20)})`;
  const cor = (a) => `rgba(${r},${g},${b},${a})`;

  // contorno do crânio + mandíbula
  const cranio = new Path2D();
  cranio.moveTo(240, 36);
  cranio.bezierCurveTo(365, 36, 432, 130, 426, 240);
  cranio.bezierCurveTo(423, 292, 408, 318, 392, 336);
  cranio.lineTo(360, 378);
  cranio.lineTo(346, 452);
  cranio.bezierCurveTo(342, 486, 318, 506, 286, 506);
  cranio.lineTo(194, 506);
  cranio.bezierCurveTo(162, 506, 138, 486, 134, 452);
  cranio.lineTo(120, 378);
  cranio.lineTo(88, 336);
  cranio.bezierCurveTo(72, 318, 57, 292, 54, 240);
  cranio.bezierCurveTo(48, 130, 115, 36, 240, 36);
  cranio.closePath();

  // órbitas (gota apontando para o centro, como na aura do mangá) e nariz
  const buracos = new Path2D();
  const orbita = (lado) => {
    const x = 240 + lado * 92;
    buracos.moveTo(x - lado * 8, 196);
    buracos.bezierCurveTo(x + lado * 56, 214, x + lado * 62, 300, x + lado * 6, 322);
    buracos.bezierCurveTo(x - lado * 48, 336, x - lado * 70, 268, x - lado * 8, 196);
    buracos.closePath();
  };
  orbita(-1); orbita(1);
  buracos.moveTo(240, 330);
  buracos.lineTo(214, 392);
  buracos.quadraticCurveTo(240, 380, 266, 392);
  buracos.closePath();

  // preenchimento com degradê (mais claro no alto), furando os buracos
  const all = new Path2D(); all.addPath(cranio); all.addPath(buracos);
  const gr = c.createLinearGradient(0, 30, 0, 510);
  gr.addColorStop(0, cor(0.85)); gr.addColorStop(0.55, cor(0.5)); gr.addColorStop(1, cor(0.22));
  c.save();
  c.shadowColor = cor(0.9); c.shadowBlur = 36;
  c.fillStyle = gr; c.fill(all, 'evenodd');
  c.restore();

  // contorno claro, rachaduras e dentes
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = claro; c.lineWidth = 3.5; c.stroke(cranio); c.stroke(buracos);
  c.strokeStyle = cor(0.8); c.lineWidth = 2;
  [[240, 40, 228, 120, 244, 170], [128, 96, 150, 150, 138, 196], [352, 96, 330, 148, 346, 190]].forEach(([x0, y0, x1, y1, x2, y2]) => {
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  });
  c.strokeStyle = claro; c.lineWidth = 3;
  c.beginPath(); c.moveTo(168, 430); c.lineTo(312, 430); c.stroke(); // linha dos dentes
  for (let x = 178; x <= 302; x += 24) { c.beginPath(); c.moveTo(x, 430); c.lineTo(x, 498); c.stroke(); }

  // hachuras no alto da testa (traço de nanquim do mangá)
  c.strokeStyle = cor(0.45); c.lineWidth = 1.5;
  for (let i = 0; i < 34; i += 1) {
    const x = 120 + i * 7.6; const topo = 60 + Math.abs(i - 17) * 3;
    c.beginPath(); c.moveTo(x, topo); c.lineTo(x + (i - 17) * 0.8, topo + 60 + (i % 5) * 9); c.stroke();
  }

  // bordas se dissolvendo no ambiente
  c.globalCompositeOperation = 'destination-in';
  const v = c.createRadialGradient(W / 2, H * 0.48, H * 0.18, W / 2, H * 0.48, H * 0.62);
  v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);
  return cv;
}

export const DESENHOS_TEMA = { caveira: gerarCaveira };
