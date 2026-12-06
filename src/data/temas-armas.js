// Fórmula do Ego — tema visual de cada arma.
// cor: "r, g, b" · forma: o que cai/sobe/flutua · mov: 'cai' | 'sobe' | 'flutua' | 'corta' (riscos de velocidade)
// Formas disponíveis: puzzle, hex, brasa, risco, orbe, losango, engrenagem, folha, estrela, floco, nota, caco,
//                     pena, cruz, tijolo, quadrado, shuriken.

export const TEMAS_ARMAS = {
  indomito_mutavel: { cor: [59, 130, 246], forma: 'puzzle', mov: 'cai' },
  abelha_anarquica: { cor: [245, 185, 40], forma: 'hex', mov: 'flutua' },
  tirano_atroz: { cor: [225, 70, 40], forma: 'brasa', mov: 'sobe' },
  felino_celere: { cor: [250, 220, 60], forma: 'risco', mov: 'corta' },
  espectro_inanime: { cor: [190, 170, 255], forma: 'orbe', mov: 'flutua' },
  camaleao_mimetico: { cor: [60, 210, 170], forma: 'losango', mov: 'flutua' },
  carrasco_sintetico: { cor: [210, 70, 70], forma: 'engrenagem', mov: 'cai' },
  guardiao_selvatico: { cor: [110, 200, 90], forma: 'folha', mov: 'cai' },
  muralha_tenaz: { cor: [165, 175, 195], forma: 'tijolo', mov: 'cai' },
  arauto_vigilante: { cor: [225, 230, 245], forma: 'quadrado', mov: 'cai' },
  vandalo_duelista: { cor: [255, 90, 160], forma: 'caco', mov: 'cai' },
  esqualo_sideral: { cor: [70, 160, 230], forma: 'estrela', mov: 'flutua' },
  corvo_pejorativo: { cor: [140, 115, 190], forma: 'pena', mov: 'cai' },
  shinobi_absconso: { cor: [150, 155, 170], forma: 'shuriken', mov: 'cai' },
  trem_sonico: { cor: [255, 150, 50], forma: 'risco', mov: 'corta' },
  astro_inabalavel: { cor: [255, 215, 90], forma: 'estrela', mov: 'sobe' },
  sadista_frigido: { cor: [150, 220, 255], forma: 'floco', mov: 'cai' },
  ritmista_limitrofe: { cor: [255, 110, 200], forma: 'nota', mov: 'flutua' },
  astro_ascendente: { cor: [255, 175, 215], forma: 'estrela', mov: 'sobe' },
  tanque_neurotico: { cor: [235, 125, 50], forma: 'engrenagem', mov: 'cai' },
  devoto_iluminado: { cor: [255, 235, 150], forma: 'cruz', mov: 'sobe' },
  impio_lascivo: { cor: [215, 55, 130], forma: 'brasa', mov: 'sobe' },
  amalgamo_lugubre: { cor: [140, 85, 190], forma: 'caco', mov: 'cai' },
  regente_inefavel: { cor: [200, 170, 255], forma: 'nota', mov: 'flutua' },
  serpente_sentinela: { cor: [90, 200, 110], forma: 'losango', mov: 'cai' },
  soberano_virtuoso: { cor: [235, 190, 70], forma: 'losango', mov: 'sobe' },
  bruxo_dissidente: { cor: [170, 105, 255], forma: 'estrela', mov: 'flutua' },
  diabrete_arruaceiro: { cor: [255, 105, 60], forma: 'caco', mov: 'flutua' },
  nemesis_cadaverico: { cor: [150, 175, 165], forma: 'caco', mov: 'cai' },
  baluarte_primitivo: { cor: [195, 145, 95], forma: 'tijolo', mov: 'cai' },
  automata_cetico: { cor: [120, 200, 225], forma: 'engrenagem', mov: 'flutua' },
};

export const temaDaArma = (armaId) => TEMAS_ARMAS[armaId] || null;
