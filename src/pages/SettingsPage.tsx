import React, { useEffect, useState } from 'react';
import {
  Radio,
  RefreshCw,
  Save,
  Plus,
  Trash2,
  Upload,
  Store,
  Copy,
  Check,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import type { DeliveryZone, EvolutionConfig, EvolutionInstance } from '../types';

export function SettingsPage() {
  const { api, workspace, setWorkspaceLocal } = useAuth();
  const { notify } = useToast();

  // Evolution API Config (READ-ONLY instance list)
  const [evo, setEvo] = useState<EvolutionConfig | null>(null);
  const [newEvoKey, setNewEvoKey] = useState('');
  const [instances, setInstances] = useState<EvolutionInstance[]>([]);
  const [loadingInstances, setLoadingInstances] = useState(false);
  const [savingEvo, setSavingEvo] = useState(false);

  // Store Profile & Delivery Zones
  const [storeName, setStoreName] = useState(workspace?.name ?? '');
  const [description, setDescription] = useState(workspace?.description ?? '');
  const [whatsapp, setWhatsapp] = useState(workspace?.whatsapp_number ?? '');
  const [address, setAddress] = useState(workspace?.address ?? '');
  const [openingHours, setOpeningHours] = useState(workspace?.opening_hours ?? '');
  const [logoUrl, setLogoUrl] = useState(workspace?.logo_url ?? '');
  const [bannerUrl, setBannerUrl] = useState(workspace?.banner_url ?? '');
  const [deliveryDefault, setDeliveryDefault] = useState(String(workspace?.delivery_fee_default ?? 7));
  const [freeAbove, setFreeAbove] = useState(
    workspace?.free_delivery_above !== null && workspace?.free_delivery_above !== undefined
      ? String(workspace.free_delivery_above)
      : '',
  );
  const [minOrder, setMinOrder] = useState(String(workspace?.min_order_value ?? 20));
  const [zones, setZones] = useState<DeliveryZone[]>(workspace?.delivery_zones ?? []);
  const [savingStore, setSavingStore] = useState(false);
  const [uploadingField, setUploadingField] = useState<'logo' | 'banner' | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    api
      .getEvolutionConfig()
      .then((cfg) => setEvo(cfg))
      .catch((err) => notify(err instanceof Error ? err.message : 'Erro ao carregar Evolution API.', 'error'));
  }, [api]);

  useEffect(() => {
    if (!workspace) return;
    setStoreName(workspace.name);
    setDescription(workspace.description);
    setWhatsapp(workspace.whatsapp_number);
    setAddress(workspace.address);
    setOpeningHours(workspace.opening_hours);
    setLogoUrl(workspace.logo_url);
    setBannerUrl(workspace.banner_url);
    setDeliveryDefault(String(workspace.delivery_fee_default));
    setFreeAbove(workspace.free_delivery_above !== null ? String(workspace.free_delivery_above) : '');
    setMinOrder(String(workspace.min_order_value));
    setZones(workspace.delivery_zones ?? []);
  }, [workspace]);

  const handleListInstances = async () => {
    if (!evo) return;
    setLoadingInstances(true);
    try {
      const res = await api.listEvolutionInstances({
        base_url: evo.base_url.trim() || undefined,
        api_key: newEvoKey.trim() || undefined,
      });
      setInstances(res.instances);
      notify(
        res.instances.length > 0
          ? `${res.instances.length} instância(s) encontrada(s) na Evolution API.`
          : 'Conexão concluída, nenhuma instância encontrada.',
        res.instances.length > 0 ? 'success' : 'info',
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Falha ao listar instâncias.', 'error');
    } finally {
      setLoadingInstances(false);
    }
  };

  const handleSaveEvolution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evo) return;
    setSavingEvo(true);
    try {
      const saved = await api.saveEvolutionConfig({
        base_url: evo.base_url.trim(),
        api_key: newEvoKey.trim() || undefined,
        selected_instance: evo.selected_instance,
      });
      setEvo(saved);
      setNewEvoKey('');
      notify('Configuração da Evolution API e instância ativa salvas no banco.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao salvar Evolution API.', 'error');
    } finally {
      setSavingEvo(false);
    }
  };

  const handleUploadStoreAsset = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'logo' | 'banner',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    try {
      const { url } = await api.uploadMedia(file, 'store');
      if (field === 'logo') setLogoUrl(url);
      else setBannerUrl(url);
      notify('Mídia enviada para o bucket Supabase bv-media.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Falha no upload de imagem.', 'error');
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStore(true);
    try {
      const { workspace: updated } = await api.updateWorkspace({
        name: storeName.trim(),
        description: description.trim(),
        whatsapp_number: whatsapp.trim(),
        address: address.trim(),
        opening_hours: openingHours.trim(),
        logo_url: logoUrl.trim(),
        banner_url: bannerUrl.trim(),
        delivery_fee_default: Math.max(0, Number(deliveryDefault.replace(',', '.')) || 0),
        free_delivery_above: freeAbove.trim()
          ? Math.max(0, Number(freeAbove.replace(',', '.')) || 0)
          : null,
        min_order_value: Math.max(0, Number(minOrder.replace(',', '.')) || 0),
        delivery_zones: zones.filter((z) => z.name.trim()),
      });
      setWorkspaceLocal(updated);
      notify('Perfil da loja e taxas por bairro atualizados (sincronizados com a IA).', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao salvar loja.', 'error');
    } finally {
      setSavingStore(false);
    }
  };

  const publicLink = `${window.location.origin}${window.location.pathname}#/loja/${workspace?.slug || 'brasa-demo'}`;

  const copyPublicLink = async () => {
    await navigator.clipboard.writeText(publicLink).catch(() => {});
    setCopiedLink(true);
    notify('Link público da loja copiado!', 'success');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* SECTION 1: EVOLUTION API (LIST & SELECT ONLY — STRICTLY READ-ONLY) */}
      <section className="bv-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--line)]">
          <div className="flex items-center gap-2.5">
            <Radio className="w-5 h-5 text-[var(--accent)]" />
            <div>
              <h2 className="text-base font-bold text-[var(--ink)]">
                Integração Evolution API (v2 / v1)
              </h2>
              <p className="text-xs text-[var(--ink-3)]">
                Credenciais salvas no banco por workspace. Instâncias são estritamente somente leitura (listar e selecionar).
              </p>
            </div>
          </div>
          {evo?.has_api_key && (
            <span className="text-xs font-mono-tabular font-semibold text-[var(--good)]">
              API Key salva: {evo.api_key_masked}
            </span>
          )}
        </div>

        {evo && (
          <form onSubmit={handleSaveEvolution} className="space-y-5">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--ink-2)]">
                  Base URL da Evolution API
                </label>
                <input
                  type="url"
                  value={evo.base_url}
                  onChange={(e) => setEvo({ ...evo, base_url: e.target.value })}
                  placeholder="https://api.suaevolution.com.br"
                  className="bv-input font-mono-tabular text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--ink-2)] flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>API Key Global</span>
                </label>
                <input
                  type="password"
                  value={newEvoKey}
                  onChange={(e) => setNewEvoKey(e.target.value)}
                  placeholder={
                    evo.has_api_key
                      ? 'Deixe vazio para manter a chave atual'
                      : 'Informe sua Global API Key'
                  }
                  className="bv-input font-mono-tabular text-xs"
                />
              </div>
            </div>

            {/* Read-Only Instances Listing Panel */}
            <div className="bv-card-sub p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[var(--ink)]">
                    Instâncias Disponíveis (Somente Leitura)
                  </h3>
                  <p className="text-xs text-[var(--ink-3)]">
                    Consulta <code className="font-mono-tabular">GET /instance/fetchInstances</code> via Edge Function para escolher a instância de disparo.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loadingInstances}
                  onClick={handleListInstances}
                  className="bv-btn-secondary text-xs py-2"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingInstances ? 'animate-spin' : ''}`} />
                  <span>{loadingInstances ? 'Buscando...' : 'Listar instâncias'}</span>
                </button>
              </div>

              {instances.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {instances.map((inst) => {
                    const selected = evo.selected_instance === inst.instanceName;
                    return (
                      <button
                        key={inst.instanceName}
                        type="button"
                        onClick={() => setEvo({ ...evo, selected_instance: inst.instanceName })}
                        className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                          selected
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                            : 'bg-[var(--card)] border-[var(--line)] hover:border-[var(--ink-4)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tabular text-xs font-bold text-[var(--ink)] truncate">
                            {inst.instanceName}
                          </span>
                          <span
                            className={`text-[11px] font-semibold ${
                              inst.status === 'open' ? 'text-[var(--good)]' : 'text-[var(--warn)]'
                            }`}
                          >
                            {inst.status}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--ink-3)] truncate mt-1">
                          {inst.profileName || inst.ownerJid || 'Instância Evolution'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[var(--ink-3)]">
                  Instância selecionada atualmente:{' '}
                  <strong className="font-mono-tabular text-[var(--ink)]">
                    {evo.selected_instance || 'Nenhuma selecionada'}
                  </strong>
                  . Clique em &ldquo;Listar instâncias&rdquo; para carregar da sua Evolution API.
                </p>
              )}
            </div>

            <button type="submit" disabled={savingEvo} className="bv-btn-primary">
              <Save className="w-4 h-4" />
              <span>{savingEvo ? 'Salvando...' : 'Salvar Configuração Evolution API'}</span>
            </button>
          </form>
        )}
      </section>

      {/* SECTION 2 & 3: STORE PROFILE, PUBLIC LINK & DELIVERY ZONES */}
      <form onSubmit={handleSaveStore} className="bv-card p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--line)]">
          <div className="flex items-center gap-2.5">
            <Store className="w-5 h-5 text-[var(--accent)]" />
            <div>
              <h2 className="text-base font-bold text-[var(--ink)]">
                Dados da Loja Pública & Taxas por Bairro
              </h2>
              <p className="text-xs text-[var(--ink-3)]">
                Sincronizado automaticamente com o cardápio público e com o Agente IA no WhatsApp
              </p>
            </div>
          </div>

          <button type="button" onClick={copyPublicLink} className="bv-btn-secondary text-xs py-2">
            {copiedLink ? <Check className="w-3.5 h-3.5 text-[var(--good)]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Link copiado' : 'Copiar link público'}</span>
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--ink-2)]">Nome da Churrascaria</label>
            <input
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="bv-input"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--ink-2)]">WhatsApp de Contato</label>
            <input
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="(11) 99999-1234"
              className="bv-input"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--ink-2)]">Endereço (Retirada)</label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="bv-input"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--ink-2)]">Horário de Funcionamento</label>
            <input
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              className="bv-input"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[var(--ink-2)]">Descrição da Loja</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bv-input"
          />
        </div>

        {/* Media Uploads to bv-media */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bv-card-sub p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--ink-2)]">Banner da Loja (bv-media)</span>
              <label className="bv-btn-secondary text-xs py-1 px-2.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingField === 'banner' ? 'Enviando...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => handleUploadStoreAsset(e, 'banner')}
                  className="hidden"
                />
              </label>
            </div>
            <input
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
              placeholder="URL do banner"
              className="bv-input text-xs"
            />
          </div>

          <div className="bv-card-sub p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--ink-2)]">Logotipo (bv-media)</span>
              <label className="bv-btn-secondary text-xs py-1 px-2.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingField === 'logo' ? 'Enviando...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => handleUploadStoreAsset(e, 'logo')}
                  className="hidden"
                />
              </label>
            </div>
            <input
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="URL da logo"
              className="bv-input text-xs"
            />
          </div>
        </div>

        {/* Fees */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--ink-2)]">Taxa padrão (R$)</label>
            <input
              type="number"
              step="0.50"
              min={0}
              value={deliveryDefault}
              onChange={(e) => setDeliveryDefault(e.target.value)}
              className="bv-input font-mono-tabular"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--ink-2)]">Frete grátis acima de (R$)</label>
            <input
              type="number"
              step="1"
              min={0}
              value={freeAbove}
              onChange={(e) => setFreeAbove(e.target.value)}
              placeholder="Opcional"
              className="bv-input font-mono-tabular"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--ink-2)]">Pedido mínimo (R$)</label>
            <input
              type="number"
              step="1"
              min={0}
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
              className="bv-input font-mono-tabular"
            />
          </div>
        </div>

        {/* Neighborhood Zones */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--ink)]">Taxas por Bairro</h3>
            <button
              type="button"
              onClick={() => setZones([...zones, { name: '', fee: 7, eta: '30-45 min' }])}
              className="bv-btn-secondary text-xs py-1.5 px-2.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar Bairro</span>
            </button>
          </div>

          <div className="space-y-2">
            {zones.map((z, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  value={z.name}
                  onChange={(e) =>
                    setZones(zones.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                  }
                  placeholder="Nome do bairro"
                  className="bv-input col-span-5 text-xs"
                />
                <input
                  type="number"
                  step="0.50"
                  min={0}
                  value={z.fee}
                  onChange={(e) =>
                    setZones(
                      zones.map((x, i) => (i === idx ? { ...x, fee: Number(e.target.value) } : x)),
                    )
                  }
                  placeholder="Taxa R$"
                  className="bv-input col-span-3 font-mono-tabular text-xs"
                />
                <input
                  value={z.eta}
                  onChange={(e) =>
                    setZones(zones.map((x, i) => (i === idx ? { ...x, eta: e.target.value } : x)))
                  }
                  placeholder="30-45 min"
                  className="bv-input col-span-3 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setZones(zones.filter((_, i) => i !== idx))}
                  aria-label="Remover bairro"
                  className="col-span-1 h-9 rounded-xl bg-[var(--card-2)] hover:bg-[var(--bad-soft)] hover:text-[var(--bad)] flex items-center justify-center text-[var(--ink-3)] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" disabled={savingStore} className="bv-btn-primary">
          <Save className="w-4 h-4" />
          <span>{savingStore ? 'Salvando...' : 'Salvar Dados da Loja'}</span>
        </button>
      </form>
    </div>
  );
}
