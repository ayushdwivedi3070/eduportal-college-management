import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarCheck,
  FileText,
  GraduationCap,
  Shield,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export type AuthView =
  | 'landing'
  | 'student-login'
  | 'student-register'
  | 'teacher-login'
  | 'teacher-register'
  | 'admin-login';

interface LandingPageProps {
  onNavigate: (view: AuthView) => void;
  schemaReady: boolean | null;
}

export function LandingPage({ onNavigate, schemaReady }: LandingPageProps) {
  const tickerItems = [
    '📢 Odd Semester classes & attendance tracking now live on EduPortal',
    '📝 Mid-Semester Exam schedules updated in Academic Calendar',
    '📚 Computer Networks & Data Structures study notes uploaded',
    '✅ Students can submit assignments & leave requests directly from their portal',
    '🎓 Hackathon 2026 registrations open at Main Auditorium',
  ];

  return (
    <div className="min-h-screen bg-[var(--surface-bg)] text-[var(--text-primary)]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--surface-card)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand)] text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight">EduPortal</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => onNavigate('student-login')}
              className="btn-secondary text-xs sm:text-sm"
            >
              Student Login
            </button>
            <button
              type="button"
              onClick={() => onNavigate('teacher-login')}
              className="btn-primary text-xs sm:text-sm"
            >
              Teacher Login
            </button>
          </div>
        </div>
      </header>

      {/* Schema Warning Banner (only if Supabase tables not created yet) */}
      {schemaReady === false && (
        <div className="bg-amber-500/15 px-4 py-2.5 text-center text-xs font-medium text-amber-700 dark:text-amber-300">
          Supabase tables not detected yet. Run <code>supabase/schema.sql</code> in your Supabase SQL Editor, then run <code>npm run seed</code>.
        </div>
      )}

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#046849] via-[#05825b] to-[#089e70] px-4 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mx-auto mb-5 inline-flex items-center gap-2.5 rounded-2xl bg-white/15 px-4 py-2 backdrop-blur-sm">
            <GraduationCap className="h-6 w-6" />
            <span className="text-lg font-bold">EduPortal</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Your Complete{' '}
            <span className="text-emerald-200">College Management Portal</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-emerald-50/90 sm:text-base">
            Streamline academic operations with attendance tracking, result management,
            note sharing, assignments, timetable, fee tracking, and centralized announcements.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {[
              { icon: <CalendarCheck className="h-4 w-4" />, label: 'Attendance Tracking' },
              { icon: <BarChart3 className="h-4 w-4" />, label: 'Result Management' },
              { icon: <FileText className="h-4 w-4" />, label: 'Note Sharing' },
              { icon: <Bell className="h-4 w-4" />, label: 'Announcements' },
            ].map((pill) => (
              <span
                key={pill.label}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-medium backdrop-blur-sm sm:text-sm"
              >
                {pill.icon}
                {pill.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="mx-auto -mt-8 max-w-6xl px-4 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card p-6 shadow-sm">
            <div className="mb-3 inline-flex rounded-xl bg-[var(--brand-soft)] p-2.5 text-[var(--brand)]">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold">Multi-Role Access</h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Dedicated portals for Teachers, Students, and Administrators with role-specific dashboards and strict permissions.
            </p>
          </div>
          <div className="card p-6 shadow-sm">
            <div className="mb-3 inline-flex rounded-xl bg-[var(--brand-soft)] p-2.5 text-[var(--brand)]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold">Real-Time Analytics</h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Track attendance, exam results, GPA trends, assignments, and fee balances with live Supabase-backed data.
            </p>
          </div>
          <div className="card p-6 shadow-sm">
            <div className="mb-3 inline-flex rounded-xl bg-[var(--brand-soft)] p-2.5 text-[var(--brand)]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold">Secure & Admin-Verified</h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Protected with Supabase Auth and Admin approval controls so only verified college members can access the system.
            </p>
          </div>
        </div>
      </section>

      {/* Role Portals */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">Choose Your Portal</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Sign in to your role-specific dashboard or create a new verified college account.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Teacher Portal */}
          <div className="card flex flex-col justify-between p-6 transition hover:border-[var(--brand)]">
            <div>
              <div className="mb-4 inline-flex rounded-xl bg-emerald-500/10 p-3 text-[var(--brand)]">
                <UserCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold">Teacher Portal</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Manage attendance, publish results, upload study notes, post announcements, grade assignments, and review leave requests.
              </p>
            </div>
            <div className="mt-6 flex gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('teacher-login')}
                className="btn-primary flex-1"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => onNavigate('teacher-register')}
                className="btn-secondary flex-1"
              >
                Create Account
              </button>
            </div>
          </div>

          {/* Student Portal */}
          <div className="card flex flex-col justify-between p-6 transition hover:border-[var(--brand)]">
            <div>
              <div className="mb-4 inline-flex rounded-xl bg-sky-500/10 p-3 text-sky-600 dark:text-sky-400">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold">Student Portal</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                View attendance, exam results, download study notes, submit assignments, check timetable & fees, and message teachers.
              </p>
            </div>
            <div className="mt-6 flex gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('student-login')}
                className="btn-primary flex-1"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => onNavigate('student-register')}
                className="btn-secondary flex-1"
              >
                Create Account
              </button>
            </div>
          </div>

          {/* Admin Panel */}
          <div className="card flex flex-col justify-between p-6 transition hover:border-[var(--brand)]">
            <div>
              <div className="mb-4 inline-flex rounded-xl bg-amber-500/10 p-3 text-amber-600 dark:text-amber-400">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold">Admin Panel</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Approve or restrict students & teachers, oversee departments, manage fee structures, and monitor all college data.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onNavigate('admin-login')}
                className="btn-primary w-full"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Updates Ticker */}
      <div className="overflow-hidden border-y border-[var(--border-subtle)] bg-[var(--surface-card)] py-3">
        <div className="animate-marquee gap-12 px-4 text-sm text-[var(--text-secondary)]">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <span key={i} className="whitespace-nowrap font-medium">
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-10 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 font-bold">
              <GraduationCap className="h-5 w-5 text-[var(--brand)]" />
              <span>EduPortal</span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Complete College Management System powered by Supabase & React.
            </p>
          </div>
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Portals
            </h4>
            <ul className="space-y-1.5 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('student-login')} className="hover:text-[var(--brand)]">
                  Student Login
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('teacher-login')} className="hover:text-[var(--brand)]">
                  Teacher Login
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('admin-login')} className="hover:text-[var(--brand)]">
                  Admin Login
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Quick Info
            </h4>
            <p className="text-xs text-[var(--text-secondary)]">
              New Student & Teacher registrations require Admin verification unless pre-approved in the college allowlist.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
