import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './components/Toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AppShell } from './components/AppShell';
import { LoginPage } from './pages/LoginPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductsPage } from './pages/ProductsPage';
import { ClientsPage } from './pages/ClientsPage';
import { DispatchPage } from './pages/DispatchPage';
import { WorkflowPage } from './pages/WorkflowPage';
import { AiAgentPage } from './pages/AiAgentPage';
import { SettingsPage } from './pages/SettingsPage';
import { PublicStorePage } from './pages/PublicStorePage';
import { SalesPage } from './pages/SalesPage';

function FullScreenLoader() {
  return (
    <div className="min-h-dvh bg-[var(--bg)] flex items-center justify-center p-6">
      <div className="text-center space-y-3">
        <div className="w-11 h-11 rounded-2xl bg-[var(--accent)] text-white mx-auto flex items-center justify-center animate-pulse">
          <Flame className="w-6 h-6" />
        </div>
        <p className="text-sm font-semibold text-[var(--ink-2)]">Carregando RCS Churrasquinho...</p>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { loading, isAuthenticated, needsOnboarding } = useAuth();

  if (loading) return <FullScreenLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (needsOnboarding) return <Navigate to="/onboarding" replace />;

  return <AppShell>{children}</AppShell>;
}

function OnboardingGuard() {
  const { loading, isAuthenticated, needsOnboarding } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!needsOnboarding) return <Navigate to="/app" replace />;
  return <OnboardingPage />;
}

function RootRedirect() {
  const { loading, isAuthenticated, needsOnboarding } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (needsOnboarding) return <Navigate to="/onboarding" replace />;
  return <Navigate to="/app" replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <HashRouter>
            <Routes>
              <Route path="/" element={<SalesPage />} />
              <Route path="/vendas" element={<SalesPage />} />
              <Route path="/planos" element={<SalesPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/onboarding" element={<OnboardingGuard />} />
              <Route path="/loja/:slug" element={<PublicStorePage />} />

              <Route
                path="/app"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/pedidos"
                element={
                  <ProtectedRoute>
                    <OrdersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/cardapio"
                element={
                  <ProtectedRoute>
                    <ProductsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/clientes"
                element={
                  <ProtectedRoute>
                    <ClientsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/disparos"
                element={
                  <ProtectedRoute>
                    <DispatchPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/workflow"
                element={
                  <ProtectedRoute>
                    <WorkflowPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/agente-ia"
                element={
                  <ProtectedRoute>
                    <AiAgentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/configuracoes"
                element={
                  <ProtectedRoute>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<RootRedirect />} />
            </Routes>
          </HashRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
