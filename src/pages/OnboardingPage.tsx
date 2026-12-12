import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, ArrowRight, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';

export function OnboardingPage() {
  const { completeWorkspaceSetup, userEmail, signOut } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [storeName, setStoreName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName.trim()) {
      notify('Informe o nome da sua churrascaria.', 'error');
      return;
    }

    setSaving(true);
    try {
      await completeWorkspaceSetup({
        name: storeName.trim(),
        whatsapp_number: whatsapp.trim(),
        address: address.trim(),
      });
      notify('Sua churrascaria foi criada com sucesso!', 'success');
      navigate('/app', { replace: true });
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Não foi possível criar o espaço da loja.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--ink)] flex items-center justify-center p-5">
      <div className="bv-card max-w-md w-full p-7 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-[var(--ink)]">Configure sua Churrascaria</h1>
              <p className="text-xs text-[var(--ink-3)]">{userEmail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => signOut().then(() => navigate('/login'))}
            aria-label="Sair"
            className="w-9 h-9 rounded-xl bg-[var(--card-2)] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--bad)] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[var(--ink-2)] leading-relaxed">
          Falta só um passo! Informe o nome da sua loja para gerar automaticamente seu cardápio
          público, fluxo de atendimento IA e painel de pedidos.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--ink-2)] mb-1">
              Nome da Churrascaria / Espetinho *
            </label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="Ex: Espetinho Brasa Nobre"
              className="bv-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink-2)] mb-1">
              WhatsApp de atendimento (opcional)
            </label>
            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="(11) 99999-1234"
              className="bv-input font-mono-tabular"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink-2)] mb-1">
              Endereço para retirada (opcional)
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Rua, número e bairro"
              className="bv-input"
            />
          </div>

          <button type="submit" disabled={saving} className="bv-btn-primary w-full py-3 mt-2">
            <span>{saving ? 'Preparando seu painel...' : 'Entrar no Painel'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
