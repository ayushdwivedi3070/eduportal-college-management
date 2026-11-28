import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export function ThemeToggle() {
  const [scheme, setScheme] = useState<'light' | 'dark'>(() => {
    const stored = localStorage.getItem('color-scheme');
    if (stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'color-scheme') {
        const next = e.newValue;
        const resolved =
          next === 'light' || next === 'dark'
            ? next
            : window.matchMedia('(prefers-color-scheme: dark)').matches
              ? 'dark'
              : 'light';
        setScheme(resolved);
        const meta = document.querySelector('meta[name="color-scheme"]');
        if (meta) meta.setAttribute('content', next ?? 'light dark');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggle = () => {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const systemScheme = systemDark ? 'dark' : 'light';
    const target = scheme === 'dark' ? 'light' : 'dark';
    const meta = document.querySelector('meta[name="color-scheme"]');

    if (target === systemScheme) {
      localStorage.removeItem('color-scheme');
      if (meta) meta.setAttribute('content', 'light dark');
    } else {
      localStorage.setItem('color-scheme', target);
      if (meta) meta.setAttribute('content', target);
    }
    setScheme(target);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={scheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      title={scheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
    >
      {scheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
