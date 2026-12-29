import { useEffect, useState } from 'react';
import { api, getToken, setToken } from './lib/api';
import { User } from './types';
import { AuthView, LandingPage } from './components/LandingPage';
import { AuthPages } from './components/AuthPages';
import { StudentPortal } from './components/StudentPortal';
import { TeacherPortal } from './components/TeacherPortal';
import { AdminPortal } from './components/AdminPortal';

export function isNativeAppMode(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.() ||
      window.matchMedia?.('(display-mode: standalone)').matches ||
      new URLSearchParams(window.location.search).get('mode') === 'app'
  );
}

export function App() {
  const appMode = isNativeAppMode();
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<AuthView>(() => (appMode ? 'student-login' : 'landing'));
  const [checking, setChecking] = useState(true);
  const [schemaReady, setSchemaReady] = useState<boolean | null>(null);

  useEffect(() => {
    api<{ schemaReady: boolean }>('/api/health')
      .then((h) => setSchemaReady(h.schemaReady))
      .catch(() => setSchemaReady(false));

    const token = getToken();
    if (!token) {
      setChecking(false);
      return;
    }
    api<{ user: User }>('/api/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => setToken(null))
      .finally(() => setChecking(false));
  }, []);

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setView(appMode ? 'student-login' : 'landing');
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--surface-bg)] text-sm text-[var(--text-secondary)]">
        Loading EduPortal...
      </div>
    );
  }

  if (user) {
    if (user.role === 'student') {
      return <StudentPortal user={user} onUserUpdated={setUser} onLogout={handleLogout} />;
    }
    if (user.role === 'teacher') {
      return <TeacherPortal user={user} onUserUpdated={setUser} onLogout={handleLogout} />;
    }
    return <AdminPortal user={user} onUserUpdated={setUser} onLogout={handleLogout} />;
  }

  if (view === 'landing' && !appMode) {
    return <LandingPage onNavigate={setView} schemaReady={schemaReady} />;
  }

  return <AuthPages view={view === 'landing' ? 'student-login' : view} appMode={appMode} onNavigate={setView} onAuthSuccess={setUser} />;
}

export default App;
