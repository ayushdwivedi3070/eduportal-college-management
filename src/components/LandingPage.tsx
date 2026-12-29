import { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Bell,
  BookOpen,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  FileText,
  GraduationCap,
  Megaphone,
  Plus,
  Shield,
  UserCheck,
  X,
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

interface ModuleSpec {
  id: string;
  code: string;
  title: string;
  summary: string;
  image: string;
  imageAlt: string;
  points: string[];
  ctaLabel: string;
  ctaView: AuthView;
}

const MODULES: ModuleSpec[] = [
  {
    id: 'attendance',
    code: 'MOD 01',
    title: 'Attendance & Rosters',
    summary: 'Subject-wise attendance logs with instant percentage thresholds and CSV exports.',
    image:
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'University lecture hall during an engineering session',
    points: [
      'Monthly & semester-wise attendance tracking',
      'Automated shortage alerts below 75%',
      'One-click CSV export for faculty',
    ],
    ctaLabel: 'Open Faculty Portal',
    ctaView: 'teacher-login',
  },
  {
    id: 'results',
    code: 'MOD 02',
    title: 'Results & Transcripts',
    summary: 'Publish mid-term and end-semester marks with automatic grade and GPA calculation.',
    image:
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Student reviewing academic exam transcripts and notes',
    points: [
      'Mid-term, practical, and final exam breakdowns',
      'Printable mark sheets for students',
      'Real-time GPA trend visualization',
    ],
    ctaLabel: 'Open Student Portal',
    ctaView: 'student-login',
  },
  {
    id: 'notes',
    code: 'MOD 03',
    title: 'Notes & Assignments',
    summary: 'Distribute lecture PDFs, collect student submissions, and grade with feedback.',
    image:
      'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Central college library reference collection',
    points: [
      'Direct PDF uploads & external resource links',
      'Deadline tracking and submission status',
      'Inline faculty grading & remarks',
    ],
    ctaLabel: 'Explore Student Portal',
    ctaView: 'student-login',
  },
  {
    id: 'schedule',
    code: 'MOD 04',
    title: 'Timetable & Calendar',
    summary: 'Weekly class schedules, room allocations, exam dates, and campus holidays in one place.',
    image:
      'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Modern engineering campus building exterior',
    points: [
      'Department and semester-filtered timetables',
      'Color-coded exam, holiday & event calendar',
      'Direct leave request & approval workflow',
    ],
    ctaLabel: 'View Schedule',
    ctaView: 'student-login',
  },
  {
    id: 'governance',
    code: 'MOD 05',
    title: 'Fees & Approvals',
    summary: 'Admin-verified onboarding, department directories, fee structures, and payment ledgers.',
    image:
      'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'University campus courtyard and academic block',
    points: [
      'Pre-approved allowlist & manual admin verification',
      'Automated email & WhatsApp status notifications',
      'Semester fee structure & receipt tracking',
    ],
    ctaLabel: 'Admin Sign In',
    ctaView: 'admin-login',
  },
];

const CAMPUS_GALLERY = [
  {
    code: 'BLOCK A · CSE',
    caption: 'Main Lecture Complex',
    image:
      'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80',
    alt: 'Main academic block and lecture complex',
  },
  {
    code: 'LAB 04 · SYSTEMS',
    caption: 'Computing & AI Lab',
    image:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
    alt: 'Students collaborating in computer systems laboratory',
  },
  {
    code: 'LIBRARY · 24/7',
    caption: 'Central Knowledge Center',
    image:
      'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
    alt: 'Central university library reading hall',
  },
];

export function LandingPage({ onNavigate, schemaReady }: LandingPageProps) {
  const [activeModId, setActiveModId] = useState<string>(MODULES[0].id);
  const activeMod = MODULES.find((m) => m.id === activeModId) || MODULES[0];

  const tickerItems = [
    { icon: Megaphone, text: 'Odd Semester classes & attendance tracking live on EduPortal' },
    { icon: Calendar, text: 'Mid-Semester exam schedules updated in Academic Calendar' },
    { icon: BookOpen, text: 'Computer Networks & Data Structures study notes uploaded' },
    { icon: CheckCircle2, text: 'Assignments & leave requests active in Student Portal' },
    { icon: Award, text: 'Annual Technical Symposium 2026 registrations open' },
  ];

  return (
    <div className="min-h-screen bg-[var(--surface-bg)] text-[var(--text-primary)]">
      {/* Sticky Minimal Navbar */}
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--surface-card)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand)] text-white">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight">EduPortal</span>
            <span className="font-mono-meta hidden border-l border-[var(--border-subtle)] pl-2.5 text-[11px] text-[var(--text-secondary)] sm:inline">
              CAMPUS OS
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => onNavigate('student-login')}
              className="btn-secondary text-xs sm:text-sm"
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => onNavigate('teacher-login')}
              className="btn-primary text-xs sm:text-sm"
            >
              Faculty
            </button>
          </div>
        </div>
      </header>

      {schemaReady === false && (
        <div className="border-b border-amber-500/30 bg-amber-500/10 px-5 py-2 text-center text-xs font-medium text-amber-700 dark:text-amber-300">
          Supabase tables not detected. Run <code>supabase/schema.sql</code> in SQL Editor, then run <code>npm run seed</code>.
        </div>
      )}

      {/* Editorial Hero */}
      <section className="mx-auto max-w-6xl px-5 pt-14 pb-12 sm:px-8 sm:pt-20 sm:pb-16">
        <div className="max-w-3xl">
          <p className="eyebrow mb-3">ACADEMIC MANAGEMENT SYSTEM</p>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
            Campus Operations,{' '}
            <span className="text-[var(--brand)]">Unified.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
            Attendance, exam results, study notes, timetables, and fee ledgers — organized in one verified workspace for students, faculty, and administrators.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('student-login')}
              className="btn-primary"
            >
              Student Sign In
              <ArrowUpRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('teacher-login')}
              className="btn-secondary"
            >
              Faculty Sign In
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin-login')}
              className="interactive-press px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              Admin Access
            </button>
          </div>
        </div>

        {/* Hairline Metric Strip (No Card Soup) */}
        <div className="mt-14 grid grid-cols-2 divide-y border-y border-[var(--border-subtle)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {[
            { label: 'DEPARTMENTS', value: '05', sub: 'CSE · IT · ECE · ME · CE' },
            { label: 'ROLE PORTALS', value: '03', sub: 'Student · Faculty · Admin' },
            { label: 'VERIFICATION', value: '100%', sub: 'Allowlist & Admin gated' },
            { label: 'MODULES', value: '12+', sub: 'Attendance to Fee Ledger' },
          ].map((stat) => (
            <div key={stat.label} className="px-4 py-5 first:pl-0 last:pr-0 sm:px-6">
              <div className="eyebrow">{stat.label}</div>
              <div className="font-mono-meta mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-[var(--text-secondary)]">{stat.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Split-Pane Modules (FMI Industries inspired) */}
      <section className="surface-band py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">SYSTEM ARCHITECTURE</p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                Core Modules
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[var(--text-secondary)]">
              Select a module to inspect its workflow and capabilities.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left Hairline List */}
            <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] lg:col-span-5">
              {MODULES.map((mod) => {
                const isActive = mod.id === activeMod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setActiveModId(mod.id)}
                    className={`interactive-press flex w-full items-center justify-between gap-4 py-4 text-left transition-colors ${
                      isActive
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`font-mono-meta text-xs ${
                          isActive ? 'font-semibold text-[var(--brand)]' : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {mod.code}
                      </span>
                      <span className={`text-base ${isActive ? 'font-bold' : 'font-medium'}`}>
                        {mod.title}
                      </span>
                    </div>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isActive
                          ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                          : 'border-[var(--border-subtle)]'
                      }`}
                    >
                      {isActive ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Detail Pane */}
            <div key={activeMod.id} className="animate-fade-up lg:col-span-7 lg:pl-4">
              <div className="media-frame">
                <img src={activeMod.image} alt={activeMod.imageAlt} loading="lazy" />
              </div>
              <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-lg">
                  <div className="eyebrow text-[var(--brand)]">{activeMod.code}</div>
                  <h3 className="mt-1 text-xl font-bold">{activeMod.title}</h3>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{activeMod.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(activeMod.ctaView)}
                  className="btn-primary shrink-0"
                >
                  {activeMod.ctaLabel}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
              <ul className="mt-4 grid gap-2 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-3">
                {activeMod.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand)]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Role Portals — Clean 3-Column Hairline Grid */}
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="mb-8">
          <p className="eyebrow">ROLE-BASED WORKSPACES</p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            Access Portals
          </h2>
        </div>

        <div className="grid divide-y border-y border-[var(--border-subtle)] md:grid-cols-3 md:divide-x md:divide-y-0">
          {/* Teacher */}
          <div className="flex flex-col justify-between py-6 md:pr-6">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="eyebrow">FACULTY</span>
                <UserCheck className="h-5 w-5 text-[var(--brand)]" />
              </div>
              <h3 className="text-lg font-bold">Teacher Portal</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Mark attendance, publish exam scores, share lecture notes, and review student leave requests.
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
                Register
              </button>
            </div>
          </div>

          {/* Student */}
          <div className="flex flex-col justify-between py-6 md:px-6">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="eyebrow">UNDERGRADUATE</span>
                <BookOpen className="h-5 w-5 text-[var(--brand)]" />
              </div>
              <h3 className="text-lg font-bold">Student Portal</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Track attendance, view grades, download notes, submit assignments, and check fee status.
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
                Register
              </button>
            </div>
          </div>

          {/* Admin */}
          <div className="flex flex-col justify-between py-6 md:pl-6">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="eyebrow">GOVERNANCE</span>
                <Shield className="h-5 w-5 text-[var(--brand)]" />
              </div>
              <h3 className="text-lg font-bold">Admin Panel</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Verify registrations, manage departments and allowlists, configure fees, and audit activity.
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

      {/* Consistent Aspect-Ratio Campus Snapshot */}
      <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 sm:pb-16">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="eyebrow">ENVIRONMENT</p>
            <h2 className="mt-1.5 text-xl font-bold tracking-tight sm:text-2xl">
              Campus Snapshot
            </h2>
          </div>
          <span className="font-mono-meta hidden text-xs text-[var(--text-secondary)] sm:inline">
            SESSION 2026–27
          </span>
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          {CAMPUS_GALLERY.map((item) => (
            <figure key={item.code} className="group">
              <div className="media-frame">
                <img src={item.image} alt={item.alt} loading="lazy" />
              </div>
              <figcaption className="mt-2.5 flex items-center justify-between">
                <span className="text-sm font-semibold">{item.caption}</span>
                <span className="font-mono-meta text-[11px] text-[var(--text-secondary)]">
                  {item.code}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Academic Updates Ticker (Pure Lucide Icons) */}
      <div className="overflow-hidden border-y border-[var(--border-subtle)] bg-[var(--surface-card)] py-3">
        <div className="animate-marquee items-center gap-12 px-4 text-xs font-medium text-[var(--text-secondary)]">
          {[...tickerItems, ...tickerItems].map((item, i) => {
            const Icon = item.icon;
            return (
              <span key={i} className="inline-flex items-center gap-2 whitespace-nowrap">
                <Icon className="h-3.5 w-3.5 text-[var(--brand)]" />
                {item.text}
              </span>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-[var(--surface-card)] px-5 py-10 sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 font-bold">
              <GraduationCap className="h-4 w-4 text-[var(--brand)]" />
              <span>EduPortal</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              College Management System for verified academic workflows, attendance, grading, and campus communication.
            </p>
          </div>
          <div>
            <h4 className="eyebrow mb-3">Portals</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('student-login')}
                  className="interactive-press hover:text-[var(--brand)]"
                >
                  Student Login
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('teacher-login')}
                  className="interactive-press hover:text-[var(--brand)]"
                >
                  Teacher Login
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin-login')}
                  className="interactive-press hover:text-[var(--brand)]"
                >
                  Admin Login
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="eyebrow mb-3">Verification Policy</h4>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              New Student and Faculty registrations require Admin approval unless pre-verified in the institutional allowlist.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
