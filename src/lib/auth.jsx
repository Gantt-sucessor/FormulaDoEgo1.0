import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase.js';

// O supabase apaga o #access_token da barra de endereço logo ao iniciar, antes de a tela aparecer. Por isso a pergunta
// "veio do link de redefinir senha?" é feita já aqui, na hora em que este arquivo carrega, e guardada para sobreviver a um recarregamento.
const CHAVE_RECUPERACAO = 'fde-recuperando-senha';
if (typeof window !== 'undefined' && /type=recovery/.test(window.location.hash)) window.sessionStorage.setItem(CHAVE_RECUPERACAO, '1');
const veioDoLinkDeSenha = () => typeof window !== 'undefined' && window.sessionStorage.getItem(CHAVE_RECUPERACAO) === '1';

const AuthCtx = createContext({ usuario: null, carregando: true, recuperando: false, terminarRecuperacao: () => {}, sair: async () => {} });

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  // Link do e-mail "Esqueci minha senha": o supabase já cria a sessão, mas o jogador ainda precisa escolher a senha nova.
  const [recuperando, setRecuperando] = useState(veioDoLinkDeSenha);

  useEffect(() => {
    let vivo = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!vivo) return;
      setUsuario(data.session?.user ?? null);
      setCarregando(false);
    });
    const { data: assinatura } = supabase.auth.onAuthStateChange((evento, sessao) => {
      if (evento === 'PASSWORD_RECOVERY') { window.sessionStorage.setItem(CHAVE_RECUPERACAO, '1'); setRecuperando(true); }
      setUsuario(sessao?.user ?? null);
    });
    return () => { vivo = false; assinatura.subscription.unsubscribe(); };
  }, []);

  const sair = async () => { window.sessionStorage.removeItem(CHAVE_RECUPERACAO); await supabase.auth.signOut(); setUsuario(null); setRecuperando(false); };
  return <AuthCtx.Provider value={{ usuario, carregando, recuperando, terminarRecuperacao: () => { window.sessionStorage.removeItem(CHAVE_RECUPERACAO); setRecuperando(false); }, sair }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
