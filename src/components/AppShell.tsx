import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  GraduationCap,
  LogOut,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { User } from '../types';
import { ThemeToggle } from './ThemeToggle';
import { Modal } from './Modal';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  section?: 'MAIN' | 'TOOLS' | 'ACCOUNT';
  badge?: number;
}

interface AppShellProps {
  user: User;
  navItems: NavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  onLogout: () => void;
  notificationsCount?: number;
  children: React.ReactNode;
}

function MiniCalendar() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const monthName = now.toLocaleString('en-US', { month: 'long' });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = Array(firstDay).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="mx-3 mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-3 text-xs">
      <div className="mb-2 flex items-center justify-between font-semibold">
        <span>{monthName}</span>
        <span className="text-[var(--text-secondary)]">{year}</span>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-[var(--text-secondary)]">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
        {cells.map((d, i) => (
          <span
            key={i}
            className={`flex h-5 w-5 items-center justify-center rounded-full ${
              d === today
                ? 'bg-[var(--brand)] font-bold text-white'
                : d
                  ? 'text-[var(--text-primary)]'
                  : ''
            }`}
          >
            {d ?? ''}
          </span>
        ))}
      </div>
    </div>
  );
}

export function AppShell({
  user,
  navItems,
  activeTab,
  onSelectTab,
  onLogout,
  notificationsCount = 0,
  children,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  // Mobile drawer refs (modern-web-guidance navigation-drawer)
  const drawerRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const drawer = drawerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !sheet) return;
    const threshold = 1 / Math.max(window.innerWidth, 320);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio < threshold && drawer.open) {
          drawer.close();
        }
      },
      { root: drawer, threshold: [threshold, 1] }
    );
    observer.observe(sheet);
    return () => observer.disconnect();
  }, []);

  const openMobileDrawer = async () => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller) return;
    drawer.showModal();
    if (!CSS.supports('scroll-initial-target', 'nearest')) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' as ScrollBehavior });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }
    scroller.scrollTo({ left: 0, behavior: 'auto' });
  };

  const closeMobileDrawer = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
  };

  const initials = user.full_name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const currentItem = navItems.find((n) => n.id === activeTab);
  const bottomNavItems = navItems.filter((n) => n.id !== 'profile').slice(0, 4);

  const renderNavContent = (isMobile = false) => {
    const sections: Array<{ key: 'MAIN' | 'TOOLS' | 'ACCOUNT'; label?: string }> = [
      { key: 'MAIN' },
      { key: 'TOOLS', label: 'TOOLS' },
      { key: 'ACCOUNT', label: 'ACCOUNT' },
    ];

    return (
      <div className="flex h-full flex-col justify-between py-3">
        <div>
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand)] text-white">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-bold leading-tight">EduPortal</div>
                <div className="eyebrow text-[10px]">{user.role}</div>
              </div>
            </div>
            {isMobile && (
              <button
                type="button"
                onClick={closeMobileDrawer}
                aria-label="Close menu"
                className="rounded-lg p-1.5 hover:bg-[var(--surface-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mx-3 my-3 flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand)]">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold">{user.full_name}</div>
              <div className="truncate text-[11px] text-[var(--text-secondary)]">{user.email}</div>
            </div>
          </div>

          <nav aria-label="Portal Navigation" className="space-y-3 px-3">
            {sections.map((sec) => {
              const items = navItems.filter((n) => (n.section ?? 'MAIN') === sec.key);
              if (items.length === 0) return null;
              return (
                <div key={sec.key}>
                  {sec.label && (
                    <div className="mb-1 px-2 text-[10px] font-semibold tracking-wider text-[var(--text-secondary)]">
                      {sec.label}
                    </div>
                  )}
                  <ul className="space-y-0.5">
                    {items.map((item) => {
                      const active = item.id === activeTab;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectTab(item.id);
                              if (isMobile) closeMobileDrawer();
                            }}
                            className={`interactive-press flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                              active
                                ? 'bg-[var(--brand)] text-white'
                                : 'text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            <span className="flex items-center gap-2.5">
                              {item.icon}
                              <span>{item.label}</span>
                            </span>
                            {item.badge !== undefined && item.badge > 0 && (
                              <span
                                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                                  active
                                    ? 'bg-white/20 text-white'
                                    : 'bg-[var(--brand-soft)] text-[var(--brand)]'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>

          <MiniCalendar />
        </div>

        <div className="mt-4 border-t border-[var(--border-subtle)] px-3 pt-3">
          {confirmLogout ? (
            <div className="rounded-xl border border-red-300 bg-red-500/10 p-2.5 text-xs">
              <p className="mb-2 font-medium">Are you sure you want to logout?</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onLogout}
                  className="flex-1 rounded-lg bg-red-600 px-2 py-1.5 font-semibold text-white hover:bg-red-700"
                >
                  Logout
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmLogout(false)}
                  className="btn-secondary flex-1 py-1.5 text-xs"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-500/10"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  const filteredSearch = navItems.filter((n) =>
    n.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-[var(--surface-bg)]">
      {/* Desktop Sidebar */}
      {sidebarOpen && (
        <aside className="hidden w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--surface-card)] lg:block">
          <div className="no-scrollbar sticky top-0 h-screen overflow-y-auto">{renderNavContent(false)}</div>
        </aside>
      )}

      {/* Mobile Drawer */}
      <dialog
        ref={drawerRef}
        className="Drawer lg:hidden"
        aria-label="Navigation drawer"
        onClick={(e) => {
          if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
            closeMobileDrawer();
          }
        }}
        onCancel={(e) => {
          if (e.cancelable) {
            e.preventDefault();
            closeMobileDrawer();
          }
        }}
      >
        <div ref={scrollerRef} className="Drawer-scroller">
          <nav ref={sheetRef} className="Drawer-sheet">
            {renderNavContent(true)}
          </nav>
        </div>
      </dialog>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-card)]/90 px-4 py-3 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openMobileDrawer}
              aria-label="Open menu"
              className="rounded-lg p-2 hover:bg-[var(--surface-muted)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle sidebar"
              className="hidden rounded-lg p-2 hover:bg-[var(--surface-muted)] lg:inline-flex"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="text-sm text-[var(--text-secondary)]">
              Home / <span className="font-semibold text-[var(--text-primary)]">{currentItem?.label}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="hidden w-full max-w-xs items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5 text-sm text-[var(--text-secondary)] md:flex"
          >
            <span className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Search pages...
            </span>
            <kbd className="rounded border border-[var(--border-subtle)] px-1.5 py-0.5 text-[10px]">
              ⌘K
            </kbd>
          </button>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => onSelectTab('announcements')}
              aria-label="Notifications"
              className="relative rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
            >
              <Bell className="h-4 w-4" />
              {notificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[var(--brand)]" />
              )}
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-xl px-2 py-1 hover:bg-[var(--surface-muted)]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand)]">
                  {initials}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-xs font-semibold leading-tight">{user.full_name}</span>
                  <span className="block text-[10px] capitalize text-[var(--text-secondary)]">
                    {user.role}
                  </span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              </button>
              {profileMenuOpen && (
                <div className="card absolute right-0 mt-2 w-44 p-1.5 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('profile');
                      setProfileMenuOpen(false);
                    }}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[var(--surface-muted)]"
                  >
                    My Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onLogout();
                    }}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-500/10"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="animate-fade-up flex-1 p-5 pb-24 lg:p-8 lg:pb-8">{children}</main>
      </div>

      {/* Mobile App Bottom Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--surface-card)]/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-5">
          {bottomNavItems.map((item) => {
            const active = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`interactive-press relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition ${
                  active ? 'text-[var(--brand)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {active && (
                  <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[var(--brand)]" />
                )}
                {item.icon}
                <span className="max-w-[64px] truncate">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={openMobileDrawer}
            className="interactive-press flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium text-[var(--text-secondary)]"
          >
            <Menu className="h-4 w-4" />
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* Command Search Modal */}
      <Modal open={searchOpen} onClose={() => setSearchOpen(false)} title="Quick Navigation">
        <div className="space-y-3">
          <input
            type="search"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type a section name (e.g. Attendance, Results, Fees)..."
            className="input-field"
          />
          <ul className="space-y-1">
            {filteredSearch.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-[var(--surface-muted)]"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Modal>
    </div>
  );
}
