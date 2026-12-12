import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import {
  Flame,
  Check,
  ArrowRight,
  Store,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  ChefHat,
  Send,
  Bot,
  Sun,
  Moon,
  X,
  Zap,
  Award,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { DEMO_IMAGES } from '../services/demoData';
import { MOTION_EASE, q } from '../utils/motion';

interface PlanOption {
  id: 'mensal' | 'semestral' | 'anual';
  name: string;
  badge?: string;
  highlight?: boolean;
  priceMain: string;
  periodLabel: string;
  equivalentMonthly: string;
  savingsText?: string;
  description: string;
  features: string[];
  ctaLabel: string;
}

const PLANS: PlanOption[] = [
  {
    id: 'mensal',
    name: 'Mensal',
    priceMain: 'R$ 67',
    periodLabel: '/mês',
    equivalentMonthly: 'Cobrança mensal · Sem fidelidade',
    description: 'Ideal para começar a organizar seus pedidos e atender no WhatsApp sem taxas por venda.',
    features: [
      'Cardápio digital próprio sem comissão',
      'Painel de pedidos em tempo real (KDS)',
      'CRM completo com histórico de clientes',
      'Disparos no WhatsApp com proteção Anti-Ban',
      'Atendente com IA 24h integrado ao cardápio',
      'Suporte via WhatsApp em horário comercial',
    ],
    ctaLabel: 'Começar no Mensal',
  },
  {
    id: 'semestral',
    name: 'Semestral',
    badge: '15% OFF',
    priceMain: 'R$ 342',
    periodLabel: '/semestre',
    equivalentMonthly: 'Equivale a R$ 57/mês',
    savingsText: 'Economize R$ 60 em relação ao mensal',
    description: 'Para churrasquinhos em crescimento que querem previsibilidade e economia no semestre.',
    features: [
      'Tudo do Plano Mensal incluído',
      'Desconto garantido de 15% por 6 meses',
      'Configuração guiada de taxas por bairro',
      'Modelos prontos de mensagens e spintax',
      'Suporte prioritário no WhatsApp',
    ],
    ctaLabel: 'Escolher Semestral',
  },
  {
    id: 'anual',
    name: 'Anual',
    badge: 'Mais Popular · 30% OFF',
    highlight: true,
    priceMain: 'R$ 564',
    periodLabel: '/ano',
    equivalentMonthly: 'Equivale a R$ 47/mês',
    savingsText: 'Economize R$ 240 no ano (3+ meses grátis)',
    description: 'O melhor custo-benefício para consolidar sua operação e fidelizar clientes o ano inteiro.',
    features: [
      'Tudo do Plano Semestral incluído',
      'Maior economia: apenas R$ 47/mês',
      'Onboarding VIP para cadastrar seu cardápio',
      'Importação inicial da sua base de clientes',
      'Acesso antecipado a novos recursos de IA',
    ],
    ctaLabel: 'Garantir Plano Anual',
  },
];

const FEATURES = [
  {
    icon: Store,
    title: 'Cardápio Online Próprio',
    desc: 'Seu link exclusivo para bio do Instagram e WhatsApp, com extras grátis/pagos, bairros e zero comissão por pedido.',
  },
  {
    icon: ChefHat,
    title: 'Fila da Churrasqueira (KDS)',
    desc: 'Controle pedidos do recebimento até a entrega e dispare avisos automáticos no WhatsApp a cada mudança de status.',
  },
  {
    icon: Send,
    title: 'Disparos com Anti-Ban',
    desc: 'Reative clientes com campanhas segmentadas, variação de texto (Spintax), intervalos seguros e limite diário.',
  },
  {
    icon: Bot,
    title: 'Atendente IA 24h',
    desc: 'Responde dúvidas sobre espetinhos, calcula taxa de entrega e envia o pedido pronto direto para o seu painel.',
  },
];

const FAQS = [
  {
    q: 'Preciso cadastrar cartão para testar o sistema?',
    a: 'Não! Você pode clicar em "Testar Demonstração" e explorar todas as telas, pedidos, cardápio público, disparos e IA agora mesmo.',
  },
  {
    q: 'A RCS Churrasquinho cobra comissão sobre os pedidos?',
    a: 'Zero comissão. Você paga apenas o valor fixo da assinatura (a partir de R$ 67/mês no plano mensal) e todo o faturamento é 100% seu.',
  },
  {
    q: 'Funciona no celular e no computador?',
    a: 'Sim. O painel se adapta automaticamente ao celular com barra inferior rápida e ao computador com menu lateral completo.',
  },
  {
    q: 'Posso mudar de plano depois?',
    a: 'Pode sim. Você pode começar no Mensal (R$ 67/mês) e migrar para o Semestral ou Anual a qualquer momento para aproveitar os descontos.',
  },
];

export function SalesPage() {
  const { enterDemoMode } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [selectedPlan, setSelectedPlan] = useState<PlanOption | null>(null);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (heroRef.current) {
      gsap.fromTo(
        heroRef.current.children,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: q(0.55),
          stagger: 0.08,
          ease: MOTION_EASE.archOut,
          clearProps: 'transform,opacity',
        },
      );
    }
  }, []);

  const handleStartDemo = () => {
    enterDemoMode();
    navigate('/app');
  };

  const scrollToPlans = () => {
    const el = document.getElementById('planos');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const whatsappActivationUrl = (plan: PlanOption) => {
    const msg = `Olá! Quero contratar o *${plan.name}* do sistema *RCS Churrasquinho* (${plan.priceMain}${plan.periodLabel}).`;
    return `https://wa.me/5511998765432?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--ink)]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[var(--bg)]/90 backdrop-blur-md border-b border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Flame className="w-5 h-5" />
            </span>
            <span className="font-bold text-lg tracking-tight truncate">RCS Churrasquinho</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[var(--ink-2)]">
            <a href="#recursos" className="hover:text-[var(--ink)] transition-colors">
              Recursos
            </a>
            <a href="#planos" className="hover:text-[var(--ink)] transition-colors">
              Planos
            </a>
            <a href="#duvidas" className="hover:text-[var(--ink)] transition-colors">
              Dúvidas
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
              className="w-9 h-9 rounded-xl bg-[var(--card)] border border-[var(--line)] flex items-center justify-center text-[var(--ink-2)] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link to="/loja/rcs-demo" className="hidden sm:inline-flex bv-btn-secondary text-xs py-2 px-3">
              <Store className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Cardápio Demo</span>
            </Link>
            <Link to="/login" className="bv-btn-secondary text-xs py-2 px-3">
              Entrar
            </Link>
            <button
              type="button"
              onClick={handleStartDemo}
              className="bv-btn-primary text-xs py-2 px-3.5"
            >
              <span className="hidden sm:inline">Testar Demo</span>
              <span className="sm:hidden">Demo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14 md:pt-16 md:pb-20">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div ref={heroRef} className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gestão completa para Churrasquinho &amp; Espetinhos</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] [text-wrap:balance]">
              Venda mais espetinhos no WhatsApp sem pagar comissão por pedido.
            </h1>

            <p className="text-base sm:text-lg text-[var(--ink-2)] leading-relaxed max-w-2xl">
              O <strong>RCS Churrasquinho</strong> reúne cardápio digital próprio, fila de preparo na
              churrasqueira, CRM de clientes, disparos com proteção Anti-Ban e atendimento com IA 24h
              em um único painel simples.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleStartDemo}
                className="bv-btn-primary py-3 px-5 text-[15px]"
              >
                <Flame className="w-4 h-4" />
                <span>Testar Painel Demo Grátis</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={scrollToPlans}
                className="bv-btn-secondary py-3 px-5 text-[15px]"
              >
                <span>Ver Planos · A partir de R$ 67/mês</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-semibold text-[var(--ink-3)]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[var(--good)]" />
                0% de taxa sobre vendas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[var(--accent)]" />
                Pronto para usar em minutos
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[var(--warn)]" />
                Cancele quando quiser no mensal
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bv-card overflow-hidden p-2.5 bg-[var(--noir)] border-0 shadow-xl">
              <div className="relative rounded-[14px] overflow-hidden aspect-[16/10]">
                <img
                  src="/og-rcs-churrasquinho.jpg?v=2"
                  alt="RCS Churrasquinho na brasa"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/75 font-semibold">
                      Modo Demonstrativo Liberado
                    </p>
                    <p className="text-sm font-bold">Veja o painel e o cardápio funcionando agora</p>
                  </div>
                  <Link
                    to="/loja/rcs-demo"
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold transition-colors"
                  >
                    Abrir Loja
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2.5 px-1 pb-1 text-center text-[#FAF6F0]">
                <div className="rounded-xl bg-white/5 p-2.5">
                  <p className="font-mono text-base font-bold text-[#FF876B]">R$ 67</p>
                  <p className="text-[11px] text-[#C7BEB2]">Plano Mensal</p>
                </div>
                <div className="rounded-xl bg-white/5 p-2.5">
                  <p className="font-mono text-base font-bold text-[#3CC68A]">0%</p>
                  <p className="text-[11px] text-[#C7BEB2]">Taxa por Pedido</p>
                </div>
                <div className="rounded-xl bg-white/5 p-2.5">
                  <p className="font-mono text-base font-bold text-white">24h</p>
                  <p className="text-[11px] text-[#C7BEB2]">IA no WhatsApp</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="recursos" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t border-[var(--line)]">
        <div className="max-w-2xl mb-8 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
            Feito para quem vive da brasa
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Tudo o que seu churrasquinho precisa para vender todo dia
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="bv-card p-5 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[var(--ink)]">{feat.title}</h3>
                <p className="text-sm text-[var(--ink-2)] leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="planos" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 border-t border-[var(--line)]">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
            Planos Transparentes
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Escolha o plano ideal para o seu churrasquinho
          </h2>
          <p className="text-sm sm:text-base text-[var(--ink-2)]">
            Comece pelo Mensal de <strong>R$ 67</strong> ou economize até <strong>30%</strong> nos
            planos Semestral e Anual. Todos os recursos incluídos em qualquer plano.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5 items-stretch">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`bv-card p-6 sm:p-7 flex flex-col justify-between relative transition-transform ${
                plan.highlight
                  ? 'border-2 border-[var(--accent)] shadow-lg md:-translate-y-1'
                  : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-xl font-bold text-[var(--ink)]">{plan.name}</h3>
                  {plan.badge && (
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        plan.highlight
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--good-soft)] text-[var(--good)]'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  )}
                </div>

                <p className="text-sm text-[var(--ink-2)] min-h-[42px]">{plan.description}</p>

                <div className="mt-5 pb-5 border-b border-[var(--line)]">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-4xl font-bold tracking-tight text-[var(--ink)]">
                      {plan.priceMain}
                    </span>
                    <span className="text-sm font-semibold text-[var(--ink-3)]">
                      {plan.periodLabel}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[var(--ink-2)] mt-1.5">
                    {plan.equivalentMonthly}
                  </p>
                  {plan.savingsText && (
                    <p className="text-xs font-bold text-[var(--good)] mt-1">{plan.savingsText}</p>
                  )}
                </div>

                <ul className="mt-5 space-y-2.5">
                  {plan.features.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--ink-2)]">
                      <Check className="w-4 h-4 text-[var(--good)] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 mt-6 border-t border-[var(--line)] space-y-2">
                <button
                  type="button"
                  onClick={() => setSelectedPlan(plan)}
                  className={`w-full py-3 text-sm ${
                    plan.highlight ? 'bv-btn-primary' : 'bv-btn-secondary'
                  }`}
                >
                  <span>{plan.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section id="duvidas" className="max-w-4xl mx-auto px-4 sm:px-6 py-12 border-t border-[var(--line)]">
        <div className="text-center mb-8 space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Perguntas Frequentes</h2>
          <p className="text-sm text-[var(--ink-3)]">
            Tire suas dúvidas rápidas antes de testar ou assinar.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {FAQS.map((item) => (
            <div key={item.q} className="bv-card p-5 space-y-2">
              <h3 className="text-sm font-bold text-[var(--ink)]">{item.q}</h3>
              <p className="text-sm text-[var(--ink-2)] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="rounded-[24px] bg-[var(--noir)] text-[var(--noir-fg)] p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Quer ver tudo funcionando agora sem compromisso?
            </h2>
            <p className="text-sm sm:text-base text-[var(--noir-muted)]">
              Entre no modo demonstrativo da RCS Churrasquinho com pedidos reais de exemplo,
              cardápio público e simulador de fluxo no WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={handleStartDemo}
              className="bv-btn-primary py-3 px-5 text-sm"
            >
              <Flame className="w-4 h-4" />
              <span>Acessar Demonstração</span>
            </button>
            <Link
              to="/loja/rcs-demo"
              className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2"
            >
              <Store className="w-4 h-4" />
              <span>Ver Cardápio Demo</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--line)] py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-3)]">
          <div className="flex items-center gap-2 font-semibold text-[var(--ink-2)]">
            <Flame className="w-4 h-4 text-[var(--accent)]" />
            <span>RCS Churrasquinho · CRM, Cardápio Digital &amp; WhatsApp</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-[var(--ink)]">
              Painel
            </Link>
            <Link to="/loja/rcs-demo" className="hover:text-[var(--ink)]">
              Cardápio Demo
            </Link>
            <a href="/guia.html" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--ink)]">
              Guia de Uso
            </a>
          </div>
        </div>
      </footer>

      {/* Plan Selection Modal */}
      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedPlan(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bv-card max-w-md w-full p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
                  Plano Selecionado
                </p>
                <h3 className="text-xl font-bold text-[var(--ink)] mt-0.5">
                  RCS Churrasquinho · {selectedPlan.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                aria-label="Fechar"
                className="w-8 h-8 rounded-lg bg-[var(--card-2)] flex items-center justify-center text-[var(--ink-2)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[var(--well)] flex items-baseline justify-between">
              <div>
                <p className="font-mono text-2xl font-bold text-[var(--ink)]">
                  {selectedPlan.priceMain}
                  <span className="text-xs font-sans font-semibold text-[var(--ink-3)]">
                    {selectedPlan.periodLabel}
                  </span>
                </p>
                <p className="text-xs text-[var(--ink-2)] mt-0.5">
                  {selectedPlan.equivalentMonthly}
                </p>
              </div>
              {selectedPlan.badge && (
                <span className="px-2.5 py-1 rounded-full bg-[var(--good-soft)] text-[var(--good)] text-[11px] font-bold">
                  {selectedPlan.badge}
                </span>
              )}
            </div>

            <p className="text-sm text-[var(--ink-2)] leading-relaxed">
              Enquanto o ambiente definitivo é ativado, você pode falar direto no WhatsApp para
              liberar sua assinatura ou explorar todas as telas no modo demonstrativo.
            </p>

            <div className="space-y-2.5">
              <a
                href={whatsappActivationUrl(selectedPlan)}
                target="_blank"
                rel="noopener noreferrer"
                className="bv-btn-primary w-full py-3 text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Contratar via WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setSelectedPlan(null);
                  handleStartDemo();
                }}
                className="bv-btn-secondary w-full py-2.5 text-sm"
              >
                <Flame className="w-4 h-4 text-[var(--accent)]" />
                <span>Testar Sistema no Modo Demo</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
