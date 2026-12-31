import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { Logo } from '../components/Layout.jsx';

export default function Login() {
  const [cadastro, setCadastro] = useState(false);
  const [esqueci, setEsqueci] = useState(false);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [msg, setMsg] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setOcupado(true); setMsg('');
    if (esqueci) {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
      setOcupado(false);
      setMsg(error && /rate limit/i.test(error.message) ? 'Muitas tentativas com esse e-mail. Espere alguns minutos e tente novamente.' : error ? error.message : 'Se esse e-mail tiver conta, enviamos um link para criar uma senha nova. Olhe também a caixa de spam.');
      return;
    }
    const r = cadastro
      ? await supabase.auth.signUp({ email: email.trim(), password: senha, options: { emailRedirectTo: window.location.origin } })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
    setOcupado(false);
    if (r.error) {
      setMsg(/rate limit/i.test(r.error.message) ? 'Muitas tentativas com esse e-mail. Espere alguns minutos e tente novamente.' : r.error.message);
      return;
    }
    if (cadastro && !r.data.session) { setMsg('Conta criada. Confirme seu e-mail e depois entre.'); setCadastro(false); setSenha(''); }
  };

  return (
    <div className="pt-seguro flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="hero-linhas mb-8 text-center">
        <div className="legenda mb-3">Sistema de RPG · versão 1.0</div>
        <h1 className="marca text-[clamp(48px,14vw,92px)] leading-[0.98]">
          Fórmula<br />do <span className="text-placar glow-placar">Ego</span>
        </h1>
        <i className="faixa" />
      </div>
      <form onSubmit={enviar} className="painel painel-neon w-full max-w-sm space-y-4">
        <div className="titulo-caixa">{esqueci ? 'Esqueci minha senha' : cadastro ? 'Criar conta' : 'Entrar na arena'}</div>
        <label className="block"><span className="campo-label">E-mail</span>
          <input className="entrada" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        {!esqueci && <label className="block"><span className="campo-label">Senha</span>
          <input className="entrada" type="password" autoComplete={cadastro ? 'new-password' : 'current-password'} minLength={8} required value={senha} onChange={(e) => setSenha(e.target.value)} /></label>}
        <button className="btn btn-primario w-full" disabled={ocupado}>{ocupado ? 'Aguarde…' : esqueci ? 'Enviar link por e-mail' : cadastro ? 'Criar conta' : 'Entrar'}</button>
        <button type="button" className="w-full text-center text-[14px] uppercase tracking-[0.14em] text-suave hover:text-placar" onClick={() => { if (esqueci) setEsqueci(false); else setCadastro(!cadastro); setMsg(''); }}>
          {esqueci ? 'Voltar para entrar' : cadastro ? 'Já tenho uma conta' : 'Criar conta'}
        </button>
        {!cadastro && !esqueci && (
          <button type="button" className="w-full text-center text-[14px] uppercase tracking-[0.14em] text-suave hover:text-placar" onClick={() => { setEsqueci(true); setMsg(''); }}>
            Esqueci minha senha
          </button>
        )}
        {msg && <p role="status" className="text-[14px] text-laranja">{msg}</p>}
      </form>
      <div className="mt-8 opacity-60"><Logo /></div>
    </div>
  );
}
