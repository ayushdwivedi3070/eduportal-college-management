import { useEffect, useState } from 'react';
import { api, getToken, setToken } from './lib/api';
import { User } from './types';
import { AuthView, LandingPage } from './components/LandingPage';
import { AuthPages } from './components/AuthPages';
import { StudentPortal } from './components/StudentPortal';
import { TeacherPortal } from './components/TeacherPortal';
import { AdminPortal } from './components/AdminPortal';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<AuthView>('landing');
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
    setView('landing');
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

  if (view === 'landing') {
    return <LandingPage onNavigate={setView} schemaReady={schemaReady} />;
  }

  return <AuthPages view={view} onNavigate={setView} onAuthSuccess={setUser} />;
}

export default App;
