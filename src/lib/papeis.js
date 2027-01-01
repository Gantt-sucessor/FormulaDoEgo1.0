// Fórmula do Ego — quem é quem numa mesa: o dono (mestre que criou), os "staffs" que ele escolheu e os jogadores.
// Staffs veem e mexem nas coisas de mestre (painel ao vivo, turno, efeitos, PdE…); só o dono apaga a mesa, muda suplementos e escolhe staffs/privacidade.

export const ehDono = (campanha, usuario) => !!(campanha?.criador_id && usuario?.id && campanha.criador_id === usuario.id);
export const ehStaff = (campanha, usuario) => !!(usuario?.id && Array.isArray(campanha?.staffs) && campanha.staffs.includes(usuario.id));
export const ehMestreOuStaff = (campanha, usuario) => ehDono(campanha, usuario) || ehStaff(campanha, usuario);

/** Mesas antigas, criadas sem dono registrado, continuam abertas como sempre foram. */
export const podeMestrar = (campanha, usuario) => !campanha?.criador_id || ehMestreOuStaff(campanha, usuario);

/** Com as fichas privadas, jogador só vê a própria; dono e staffs veem todas. */
export function fichaVisivel(campanha, usuario, linha) {
  if (!campanha?.fichas_privadas) return true;
  if (ehMestreOuStaff(campanha, usuario)) return true;
  return !!(usuario?.id && linha?.jogador_id === usuario.id);
}
