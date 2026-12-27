// Fórmula do Ego — contas do "card do jogador" (só visual: não muda nenhuma regra do jogo).
import { ATRIBUTOS } from '../data/atributos.js';
import { temaDaArma } from '../data/temas-armas.js';

export const SIGLAS = { potencia: 'POT', drible: 'CTL', destreza: 'DES', robustez: 'ROB', cognicao: 'COG', ego: 'EGO' };
export const POSICOES = { goleiro: 'GOL', zaga: 'ZAG', lateral: 'LAT', meio: 'MEI', ataque: 'ATA' };

// Raridade pelo nível do personagem.
export const RARIDADES = [
  { ate: 2, nome: 'Bronze', cor: [205, 127, 50] },
  { ate: 4, nome: 'Prata', cor: [190, 200, 215] },
  { ate: 6, nome: 'Ouro', cor: [240, 190, 60] },
  { ate: 7, nome: 'Elite', cor: [59, 130, 246] },
  { ate: 99, nome: 'Lendário', cor: [190, 90, 255] },
];
export const raridadeDe = (nivel) => RARIDADES.find((r) => (nivel || 1) <= r.ate);

/** Número de 1 a 99 de cada atributo: base que sobe com o nível (45 no nível 1, +3,5 por nível) + 5 por ponto de atributo + 2 por ponto nas 3 perícias dele.
 *  Assim o overall evolui de verdade: ~56 no nível 1 e ~80+ no nível 8 numa ficha comum, sem o 0 e o -1 dos atributos "travarem" o número. */
export function statsDoCartao(f) {
  return ATRIBUTOS.map((a) => {
    const v = f.atributos?.[a.id] ?? 0;
    const soma = a.pericias.reduce((s, p) => s + (f.pericias?.[p] || 0), 0);
    const base = 45 + 3.5 * ((f.nivel || 1) - 1);
    const valor = Math.min(99, Math.max(1, Math.round(base + 5 * v + 2 * soma)));
    return { id: a.id, sigla: SIGLAS[a.id], valor };
  });
}

export const overallDe = (stats) => Math.round(stats.reduce((s, x) => s + x.valor, 0) / (stats.length || 1));

/** Cor de destaque: a da arma (se tiver tema) ou a da raridade. */
export const corDoCartao = (f) => temaDaArma(f.armaId)?.cor || raridadeDe(f.nivel).cor;

// ---- foto do jogador (fica só neste aparelho; não mexe no banco) ----
const chaveFoto = (id) => `fde-foto-${id || 'nova'}`;
export const lerFoto = (id) => { try { return localStorage.getItem(chaveFoto(id)) || ''; } catch { return ''; } };
export const guardarFoto = (id, dataUrl) => {
  try { if (dataUrl) localStorage.setItem(chaveFoto(id), dataUrl); else localStorage.removeItem(chaveFoto(id)); return true; } catch { return false; }
};

/** Lê um arquivo de imagem, recorta em 3:4 (centro) e reduz para caber no armazenamento do navegador. */
export function prepararFoto(arquivo, largura = 360) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error('Não consegui ler o arquivo.'));
    leitor.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Esse arquivo não parece uma imagem.'));
      img.onload = () => {
        const altura = Math.round((largura * 4) / 3);
        const escala = Math.max(largura / img.width, altura / img.height);
        const w = img.width * escala; const h = img.height * escala;
        const c = document.createElement('canvas');
        c.width = largura; c.height = altura;
        c.getContext('2d').drawImage(img, (largura - w) / 2, (altura - h) / 3, w, h);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}

const carregar = (src) => new Promise((resolve) => {
  if (!src) return resolve(null);
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = src;
});

/** Desenha o card num canvas 600x800 e devolve a imagem PNG (para baixar). */
export async function cartaoComoImagem({ nome, arma, nivel, posicao, stats, overall, cor, corBorda, fotoSrc }) {
  const W = 600; const H = 800;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const rgb = (a, al = 1) => `rgba(${a[0]},${a[1]},${a[2]},${al})`;
  const forma = (m) => {
    g.beginPath();
    [[.08, 0], [.5, .03], [.92, 0], [1, .06], [1, .9], [.5, 1], [0, .9], [0, .06]].forEach(([x, y], i) => {
      const px = m + x * (W - 2 * m); const py = m + y * (H - 2 * m);
      if (i) g.lineTo(px, py); else g.moveTo(px, py);
    });
    g.closePath();
  };
  forma(0); g.fillStyle = rgb(corBorda); g.fill();
  forma(8); g.save(); g.clip();
  const fundo = g.createLinearGradient(0, 0, W, H);
  fundo.addColorStop(0, rgb(cor, 0.55)); fundo.addColorStop(0.5, '#06080f'); fundo.addColorStop(1, rgb(cor, 0.35));
  g.fillStyle = fundo; g.fillRect(0, 0, W, H);
  const foto = await carregar(fotoSrc);
  if (foto) {
    const esc = Math.max(W / foto.width, H / foto.height);
    const w = foto.width * esc; const h = foto.height * esc;
    g.drawImage(foto, (W - w) / 2, 0, w, h);
  }
  const veu = g.createLinearGradient(0, H * 0.45, 0, H);
  veu.addColorStop(0, 'rgba(0,0,0,0)'); veu.addColorStop(0.75, 'rgba(0,0,0,.92)');
  g.fillStyle = veu; g.fillRect(0, H * 0.45, W, H * 0.55);
  g.textAlign = 'left'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 10;
  g.font = '800 120px sans-serif'; g.fillText(String(overall), 40, 150);
  g.font = '700 38px sans-serif'; g.fillText(posicao || '—', 46, 200);
  g.fillStyle = rgb(corBorda); g.font = '700 28px sans-serif'; g.fillText(`NV ${nivel}`, 46, 240);
  // Texto que encolhe até caber na largura (nomes e armas longos não ficam cortados).
  const caber = (texto, tamanho, peso, largura) => {
    let t = tamanho;
    do { g.font = `${peso} ${t}px sans-serif`; t -= 2; } while (g.measureText(texto).width > largura && t > 14);
  };
  g.textAlign = 'center'; g.fillStyle = '#fff';
  const nomeTxt = (nome || 'SEU JOGADOR').toUpperCase();
  caber(nomeTxt, 54, 800, 500); g.fillText(nomeTxt, W / 2, 530);
  const armaTxt = (arma || 'sem arma').toUpperCase();
  g.fillStyle = rgb(cor, 1); caber(armaTxt, 24, 600, 480); g.fillText(armaTxt, W / 2, 566);
  g.fillStyle = '#fff';
  stats.forEach((s, i) => {
    const x = 120 + (i % 3) * 180; const y = 626 + Math.floor(i / 3) * 72;
    g.font = '800 40px sans-serif'; g.fillText(String(s.valor), x, y);
    g.font = '600 20px sans-serif'; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText(s.sigla, x, y + 24); g.fillStyle = '#fff';
  });
  g.restore();
  return c.toDataURL('image/png');
}
