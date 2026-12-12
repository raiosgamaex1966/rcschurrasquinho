import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Workspace } from '../types';
import { isSupabaseConfigured, supabaseAuth } from '../services/supabaseClient';
import { createApiClient, resetDemoState } from '../services/api';

interface AuthContextValue {
  loading: boolean;
  isAuthenticated: boolean;
  isDemo: boolean;
  userEmail: string;
  workspace: Workspace | null;
  needsOnboarding: boolean;
  api: ReturnType<typeof createApiClient>;
  signIn: (email: string, password: string) => Promise<void>;
  signUpWithWorkspace: (params: {
    email: string;
    password: string;
    storeName: string;
    whatsapp?: string;
  }) => Promise<{ requiresEmailConfirmation: boolean }>;
  completeWorkspaceSetup: (params: {
    name: string;
    whatsapp_number?: string;
    address?: string;
  }) => Promise<void>;
  enterDemoMode: () => void;
  signOut: () => Promise<void>;
  refreshWorkspace: () => Promise<void>;
  setWorkspaceLocal: (ws: Workspace) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const DEMO_KEY = 'rcs_demo_mode';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem(DEMO_KEY) === '1';
  });
  const [userEmail, setUserEmail] = useState('');
  const [hasSession, setHasSession] = useState(false);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  const api = useMemo(() => createApiClient(isDemo), [isDemo]);

  const refreshWorkspace = useCallback(async () => {
    if (isDemo) {
      const demoApi = createApiClient(true);
      const res = await demoApi.getWorkspace();
      setWorkspace(res.workspace);
      setNeedsOnboarding(false);
      return;
    }

    const { data } = await supabaseAuth.auth.getSession();
    const session = data.session;
    if (!session) {
      setHasSession(false);
      setUserEmail('');
      setWorkspace(null);
      setNeedsOnboarding(false);
      return;
    }

    setHasSession(true);
    setUserEmail(session.user.email ?? '');

    try {
      const realApi = createApiClient(false);
      const res = await realApi.getWorkspace();
      setWorkspace(res.workspace);
      setNeedsOnboarding(Boolean(res.needs_onboarding || !res.workspace));
    } catch {
      setWorkspace(null);
      setNeedsOnboarding(true);
    }
  }, [isDemo]);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        await refreshWorkspace();
      } finally {
        if (mounted) setLoading(false);
      }
    };
    init();

    const { data: sub } = supabaseAuth.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session) {
        setIsDemo(false);
        window.sessionStorage.removeItem(DEMO_KEY);
        setHasSession(true);
        setUserEmail(session.user.email ?? '');
        refreshWorkspace();
      } else if (!window.sessionStorage.getItem(DEMO_KEY)) {
        setHasSession(false);
        setUserEmail('');
        setWorkspace(null);
        setNeedsOnboarding(false);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [refreshWorkspace]);

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      throw new Error(
        'Modo demonstrativo ativo: o banco Supabase ainda não está conectado. Clique em "Explorar Demonstração" abaixo para acessar o painel.',
      );
    }
    setIsDemo(false);
    window.sessionStorage.removeItem(DEMO_KEY);
    const { data, error } = await supabaseAuth.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error || !data.session) {
      throw new Error('E-mail ou senha incorretos. Confira seus dados e tente novamente.');
    }
    setHasSession(true);
    setUserEmail(data.user?.email ?? email.trim());
    const realApi = createApiClient(false);
    const res = await realApi.getWorkspace();
    setWorkspace(res.workspace);
    setNeedsOnboarding(Boolean(res.needs_onboarding || !res.workspace));
  };

  const signUpWithWorkspace = async (params: {
    email: string;
    password: string;
    storeName: string;
    whatsapp?: string;
  }) => {
    if (!isSupabaseConfigured) {
      throw new Error(
        'Modo demonstrativo ativo: o banco Supabase ainda não está conectado. Clique em "Explorar Demonstração" abaixo para testar todas as telas.',
      );
    }
    setIsDemo(false);
    window.sessionStorage.removeItem(DEMO_KEY);
    const { data, error } = await supabaseAuth.auth.signUp({
      email: params.email.trim(),
      password: params.password,
      options: {
        data: { store_name: params.storeName.trim() },
      },
    });
    if (error) {
      throw new Error(
        error.message.includes('already registered')
          ? 'Este e-mail já possui cadastro. Faça login para entrar.'
          : 'Não foi possível criar sua conta agora. Verifique os dados informados.',
      );
    }

    if (!data.session) {
      return { requiresEmailConfirmation: true };
    }

    setHasSession(true);
    setUserEmail(data.user?.email ?? params.email.trim());
    const realApi = createApiClient(false);
    const created = await realApi.createWorkspace({
      name: params.storeName.trim(),
      whatsapp_number: params.whatsapp?.trim() || '',
    });
    setWorkspace(created.workspace);
    setNeedsOnboarding(false);
    return { requiresEmailConfirmation: false };
  };

  const completeWorkspaceSetup = async (params: {
    name: string;
    whatsapp_number?: string;
    address?: string;
  }) => {
    const created = await api.createWorkspace(params);
    setWorkspace(created.workspace);
    setNeedsOnboarding(false);
  };

  const enterDemoMode = () => {
    resetDemoState();
    window.sessionStorage.setItem(DEMO_KEY, '1');
    setIsDemo(true);
    setHasSession(true);
    setUserEmail('demonstracao@rcschurrasquinho.com.br');
    const demoApi = createApiClient(true);
    demoApi.getWorkspace().then((res) => {
      setWorkspace(res.workspace);
      setNeedsOnboarding(false);
    });
  };

  const signOut = async () => {
    window.sessionStorage.removeItem(DEMO_KEY);
    setIsDemo(false);
    setHasSession(false);
    setUserEmail('');
    setWorkspace(null);
    setNeedsOnboarding(false);
    await supabaseAuth.auth.signOut().catch(() => {});
  };

  const isAuthenticated = isDemo || hasSession;

  return (
    <AuthContext.Provider
      value={{
        loading,
        isAuthenticated,
        isDemo,
        userEmail,
        workspace,
        needsOnboarding,
        api,
        signIn,
        signUpWithWorkspace,
        completeWorkspaceSetup,
        enterDemoMode,
        signOut,
        refreshWorkspace,
        setWorkspaceLocal: setWorkspace,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  return ctx;
}
