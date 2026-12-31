import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { Logo } from '../components/Layout.jsx';

/** Tela aberta pelo link do e-mail de "Esqueci minha senha": o jogador escolhe a senha nova. */
export default function NovaSenha() {
  const { terminarRecuperacao } = useAuth();
  const [senha, setSenha] = useState('');
  const [confirma, setConfirma] = useState('');
  const [msg, setMsg] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setMsg('');
    if (senha !== confirma) { setMsg('As duas senhas não são iguais.'); return; }
    setOcupado(true);
    const { error } = await supabase.auth.updateUser({ password: senha });
    setOcupado(false);
    if (error) { setMsg(error.message); return; }
    window.history.replaceState(null, '', '/');
    terminarRecuperacao();
  };

  return (
    <div className="pt-seguro flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <form onSubmit={enviar} className="painel painel-neon w-full max-w-sm space-y-4">
        <div className="titulo-caixa">Escolha uma senha nova</div>
        <label className="block"><span className="campo-label">Senha nova</span>
          <input className="entrada" type="password" autoComplete="new-password" minLength={8} required value={senha} onChange={(e) => setSenha(e.target.value)} /></label>
        <label className="block"><span className="campo-label">Repita a senha nova</span>
          <input className="entrada" type="password" autoComplete="new-password" minLength={8} required value={confirma} onChange={(e) => setConfirma(e.target.value)} /></label>
        <button className="btn btn-primario w-full" disabled={ocupado}>{ocupado ? 'Aguarde…' : 'Salvar senha e entrar'}</button>
        {msg && <p role="status" className="text-[14px] text-laranja">{msg}</p>}
      </form>
      <div className="mt-8 opacity-60"><Logo /></div>
    </div>
  );
}
