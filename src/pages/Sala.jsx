import { useEffect, useState } from 'react';
import { useAuth } from '../lib/auth.jsx';
import { useToast } from '../lib/toast.jsx';
import { Link, useRouter } from '../lib/router.jsx';
import { Pagina } from '../components/Layout.jsx';
import { PainelAoVivo } from '../components/PainelAoVivo.jsx';
import { entrarNaCampanha, escutarCampanha } from '../api/campanhas.js';
import { ehMestreOuStaff } from '../lib/papeis.js';
import { nomeSuplemento, suplementosDaCampanha } from '../lib/suplementos.js';
import { getUltimoCodigoSalvo, setUltimoCodigoSalvo } from '../lib/local.js';

/** Sala compartilhada: todo mundo vê as fichas e as rolagens, em tempo real. */
export default function Sala({ codigo }) {
  const { usuario } = useAuth();
  const toast = useToast();
  const { ir } = useRouter();
  const [campanha, setCampanha] = useState(null);
  const [digitado, setDigitado] = useState(getUltimoCodigoSalvo());
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!codigo) { setCampanha(null); return; }
    entrarNaCampanha(codigo).then((c) => { setCampanha(c); setUltimoCodigoSalvo(c.codigo); setErro(''); }).catch((e) => setErro(e.message));
  }, [codigo]);

  // Privacidade e staffs podem mudar com a sala aberta: o jogador vê na hora.
  useEffect(() => {
    if (!campanha?.id) return undefined;
    return escutarCampanha(campanha.id, (nova) => setCampanha((c) => (c ? { ...c, ...nova } : c)));
  }, [campanha?.id]);

  if (!codigo || !campanha) {
    return (
      <Pagina>
        <div className="painel mx-auto max-w-md space-y-3">
          <span className="titulo-caixa">Sala</span>
          <p className="text-[15px] text-suave">Aqui todo mundo vê as fichas e as rolagens de todo mundo, em tempo real.</p>
          <label className="block"><span className="campo-label">Código da sala</span>
            <input className="entrada text-center text-lg uppercase tracking-[0.3em]" maxLength={6} value={digitado} onChange={(e) => setDigitado(e.target.value.toUpperCase())} placeholder="EX: 7K2QXP" /></label>
          <button type="button" className="btn btn-primario w-full" onClick={() => digitado && ir(`/sala/${digitado}`)}>Entrar</button>
          {erro && <p className="text-[15px] text-perigo" role="alert">{erro}</p>}
          <p className="text-[14px] text-mudo">Ainda não tem uma sala? <Link para="/fichas" className="text-placar">Crie uma na tela de fichas</Link>.</p>
        </div>
      </Pagina>
    );
  }

  const souMestre = ehMestreOuStaff(campanha, usuario);
  return (
    <Pagina larga>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="legenda">Sala aberta</div>
          <h1 className="titulo-pagina">{campanha.nome}</h1>
          {campanha.fichas_privadas && <div className="mt-1"><span className="chip">🔒 fichas privadas{souMestre ? '' : ': você só vê a sua'}</span></div>}
          {suplementosDaCampanha(campanha).length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1.5">{suplementosDaCampanha(campanha).map((id) => <span key={id} className="chip">⚔ {nomeSuplemento(id)}</span>)}</div>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right"><div className="legenda">Código</div><div className="text-xl font-bold tracking-[0.3em] text-placar">{campanha.codigo}</div></div>
          <button type="button" className="btn btn-mini" onClick={() => { navigator.clipboard?.writeText(`${window.location.origin}/sala/${campanha.codigo}`).then(() => toast('Link da sala copiado!')); }}>Copiar link</button>
          {souMestre && <Link para={`/mestre/${campanha.codigo}`} className="btn btn-mini btn-ouro">Painel do mestre</Link>}
        </div>
      </div>
      <PainelAoVivo campanha={campanha} mestre={false} />
    </Pagina>
  );
}
