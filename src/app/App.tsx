import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate, useParams } from 'react-router';
import { ExperienceUI } from '../components/ui/ExperienceUI';
import { AppShell } from '../components/layout/AppShell';
import { ErrorState, GlassSkeleton } from '../components/glass';
import { useInteraction } from '../hooks/useInteraction';
import { modules } from '../config/modules';
import { useNavigation } from '../stores/navigationStore';
import { skipIntro } from '../animations/intro';

const Scene = lazy(() => import('../components/three/Scene'));

// Lazy-loaded Module Interfaces (01 - 11)
const StudentDashboard = lazy(() => import('../modules/dashboard/StudentDashboard'));
const CampusNavigator = lazy(() => import('../modules/navigator/CampusNavigator'));
const EventRadar = lazy(() => import('../modules/events/EventRadar'));
const SeniorJuniorConnect = lazy(() => import('../modules/mentorship/SeniorJuniorConnect'));
const SkillSwap = lazy(() => import('../modules/skillswap/SkillSwap'));
const LostAndFound = lazy(() => import('../modules/lost-found/LostAndFound'));
const VoiceOfStudents = lazy(() => import('../modules/suggestions/VoiceOfStudents'));
const CampusExchange = lazy(() => import('../modules/exchange/CampusExchange'));
const AICampusAssistant = lazy(() => import('../modules/assistant/AICampusAssistant'));
const SmartCanteenQueue = lazy(() => import('../modules/canteen/SmartCanteenQueue'));
const GreenCampusChallenge = lazy(() => import('../modules/sustainability/GreenCampusChallenge'));

// Lazy-loaded Auth, Profile & Admin Pages
const AuthPage = lazy(() => import('../pages/auth/AuthPages'));
const StudentProfilePage = lazy(() => import('../pages/profile/StudentProfilePage'));
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'));

function supportsWebGL() {
  try {
    if (new URLSearchParams(location.search).has('fallback')) return false;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2');
    if (context) {
      context.getExtension('WEBGL_lose_context')?.loseContext();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

class PageErrorBoundary extends Component<{ children: ReactNode; key?: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return <ErrorState onRetry={() => this.setState({ failed: false })} />;
    }
    return this.props.children;
  }
}

function ModuleLoadingFallback() {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <GlassSkeleton height={34} width="45%" />
      <GlassSkeleton height={160} />
      <div className="cm-grid-2">
        <GlassSkeleton height={220} />
        <GlassSkeleton height={220} />
      </div>
    </div>
  );
}

function ModuleRouteView() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const mod = modules.find((m) => m.slug === slug);

  useEffect(() => {
    if (!mod) {
      navigate('/', { replace: true });
    }
  }, [mod, navigate]);

  if (!mod) return null;

  const renderModule = () => {
    switch (mod.slug) {
      case 'student-dashboard':
        return <StudentDashboard />;
      case 'campus-navigator':
        return <CampusNavigator />;
      case 'event-radar':
        return <EventRadar />;
      case 'senior-junior-connect':
        return <SeniorJuniorConnect />;
      case 'skillswap':
        return <SkillSwap />;
      case 'lost-and-found':
        return <LostAndFound />;
      case 'voice-of-students':
        return <VoiceOfStudents />;
      case 'campus-exchange':
        return <CampusExchange />;
      case 'ai-campus-assistant':
        return <AICampusAssistant />;
      case 'smart-canteen-queue':
        return <SmartCanteenQueue />;
      case 'green-campus-challenge':
        return <GreenCampusChallenge />;
      default:
        return <StudentDashboard />;
    }
  };

  return (
    <AppShell accentColor={mod.color} breadcrumbLabel={mod.name}>
      <PageErrorBoundary key={mod.slug}>
        <Suspense fallback={<ModuleLoadingFallback />}>{renderModule()}</Suspense>
      </PageErrorBoundary>
    </AppShell>
  );
}

function Experience() {
  const [fallback, setFallback] = useState(() => !supportsWebGL());
  const location = useLocation();
  const navigate = useNavigate();

  useInteraction();

  useEffect(() => {
    if (fallback) skipIntro();
  }, [fallback]);

  const isHome = location.pathname === '/';

  // Synchronize 3D scene state, page title, scroll behavior & active module index with route
  useEffect(() => {
    const nav = useNavigation.getState();
    const match = location.pathname.match(/^\/modules\/([^/]+)\/?$/);

    if (match) {
      const idx = modules.findIndex((m) => m.slug === match[1]);
      if (idx < 0) {
        navigate('/', { replace: true });
        return;
      }
      nav.select(idx, true);
      nav.setSection(1);
      nav.setModuleView(1);
      skipIntro();
      document.title = `${modules[idx].name} — CampusMate`;
    } else if (location.pathname === '/') {
      nav.setModuleView(0);
      document.title = 'CampusMate — Your campus, at your fingertips.';
    } else {
      nav.setModuleView(1);
      skipIntro();
      const titleMap: Record<string, string> = {
        '/login': 'Sign In — CampusMate',
        '/register': 'Create Account — CampusMate',
        '/forgot-password': 'Reset Password — CampusMate',
        '/create-profile': 'Complete Profile — CampusMate',
        '/profile': 'Student Profile — CampusMate',
        '/admin': 'Admin Console — CampusMate',
      };
      document.title = titleMap[location.pathname] ?? 'CampusMate';
    }

    document.body.classList.toggle('cm-scrollable', location.pathname !== '/');
    window.scrollTo({ top: 0 });
  }, [location.pathname, navigate]);

  const handleOpenModule = (slug: string) => {
    navigate(`/modules/${slug}`);
    useNavigation.getState().setSection(1);
  };

  return (
    <>
      <div className="atmosphere" />
      {!fallback && (
        <SceneBoundary onFailure={() => setFallback(true)}>
          <Suspense fallback={null}>
            <Scene onFailure={() => setFallback(true)} onOpenModule={handleOpenModule} />
          </Suspense>
        </SceneBoundary>
      )}

      {isHome ? (
        <ExperienceUI fallback={fallback} />
      ) : (
        <Routes>
          <Route path="/modules/:slug" element={<ModuleRouteView />} />
          <Route
            path="/login"
            element={
              <AppShell breadcrumbLabel="Sign In">
                <Suspense fallback={<ModuleLoadingFallback />}>
                  <AuthPage mode="login" />
                </Suspense>
              </AppShell>
            }
          />
          <Route
            path="/register"
            element={
              <AppShell breadcrumbLabel="Register">
                <Suspense fallback={<ModuleLoadingFallback />}>
                  <AuthPage mode="register" />
                </Suspense>
              </AppShell>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <AppShell breadcrumbLabel="Reset Password">
                <Suspense fallback={<ModuleLoadingFallback />}>
                  <AuthPage mode="forgot" />
                </Suspense>
              </AppShell>
            }
          />
          <Route
            path="/create-profile"
            element={
              <AppShell breadcrumbLabel="Complete Profile">
                <Suspense fallback={<ModuleLoadingFallback />}>
                  <AuthPage mode="onboarding" />
                </Suspense>
              </AppShell>
            }
          />
          <Route
            path="/profile"
            element={
              <AppShell breadcrumbLabel="Student Profile">
                <Suspense fallback={<ModuleLoadingFallback />}>
                  <StudentProfilePage />
                </Suspense>
              </AppShell>
            }
          />
          <Route
            path="/admin"
            element={
              <AppShell breadcrumbLabel="Admin Console">
                <Suspense fallback={<ModuleLoadingFallback />}>
                  <AdminDashboardPage />
                </Suspense>
              </AppShell>
            }
          />
          <Route path="*" element={<ExperienceUI fallback={fallback} />} />
        </Routes>
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Experience />
    </BrowserRouter>
  );
}
