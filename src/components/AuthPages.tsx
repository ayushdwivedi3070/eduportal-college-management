import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, GraduationCap, Loader2, Shield } from 'lucide-react';
import { api, BRANCHES, SEMESTERS, setToken } from '../lib/api';
import { User } from '../types';
import { AuthView } from './LandingPage';

interface AuthPagesProps {
  view: Exclude<AuthView, 'landing'>;
  appMode?: boolean;
  onNavigate: (view: AuthView) => void;
  onAuthSuccess: (user: User) => void;
}

export function AuthPages({ view, appMode = false, onNavigate, onAuthSuccess }: AuthPagesProps) {
  const isRegister = view === 'student-register' || view === 'teacher-register';
  const role: 'student' | 'teacher' | 'admin' = view.startsWith('student')
    ? 'student'
    : view.startsWith('teacher')
      ? 'teacher'
      : 'admin';

  const [fullName, setFullName] = useState('');
  const [branch, setBranch] = useState('');
  const [semester, setSemester] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [subject, setSubject] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (isRegister) {
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
    }

    setLoading(true);
    try {
      if (isRegister) {
        const res = await api<{ approved: boolean; message: string }>('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            full_name: fullName,
            email,
            password,
            role,
            branch,
            semester,
            roll_no: rollNo,
            subject,
            phone,
          }),
        });
        setSuccessMsg(res.message);
        setPassword('');
        setConfirmPassword('');
      } else {
        const res = await api<{ token: string; user: User }>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password, role }),
        });
        setToken(res.token);
        onAuthSuccess(res.user);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const title =
    view === 'student-login'
      ? 'Student Sign In'
      : view === 'student-register'
        ? 'Student Sign Up'
        : view === 'teacher-login'
          ? 'Faculty Sign In'
          : view === 'teacher-register'
            ? 'Faculty Sign Up'
            : 'Admin Sign In';

  const subtitle = isRegister
    ? `Register your verified ${role} account`
    : role === 'admin'
      ? 'Administrator credentials required'
      : `Access your ${role} workspace`;

  return (
    <div className={`flex min-h-screen flex-col items-center justify-center bg-[var(--surface-bg)] px-5 ${appMode ? 'py-6' : 'py-10'}`}>
      {appMode && (
        <div className="animate-fade-up mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--brand)] text-white shadow-md">
            <GraduationCap className="h-9 w-9" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">EduPortal</h1>
          <p className="eyebrow mt-1">COLLEGE MANAGEMENT APP</p>
        </div>
      )}

      <div className="card animate-fade-up w-full max-w-md p-6 sm:p-8">
        {appMode && !isRegister && (
          <div className="mb-5 grid grid-cols-3 gap-1.5 rounded-lg bg-[var(--surface-muted)] p-1">
            {(
              [
                { id: 'student-login', label: 'Student' },
                { id: 'teacher-login', label: 'Faculty' },
                { id: 'admin-login', label: 'Admin' },
              ] as const
            ).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setError('');
                  setSuccessMsg('');
                  onNavigate(r.id);
                }}
                className={`interactive-press rounded-md py-2 text-xs font-semibold transition ${
                  view === r.id
                    ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}

        <div className="mb-6">
          {!appMode && (
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--brand)] text-white">
                {role === 'admin' ? <Shield className="h-5 w-5" /> : <GraduationCap className="h-5 w-5" />}
              </div>
              <span className="eyebrow">{role} portal</span>
            </div>
          )}
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{subtitle}</p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-300 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 rounded-lg border border-emerald-300 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {isRegister && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Full Name</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={role === 'teacher' ? 'Dr. Arun Shrivastava' : 'Ayush Dwivedi'}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Branch</label>
                  <select
                    required
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Select branch</option>
                    {BRANCHES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {role === 'teacher' ? (
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Subject</label>
                    <input
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Data Structures"
                      className="input-field"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Roll Number</label>
                    <input
                      required
                      value={rollNo}
                      onChange={(e) => setRollNo(e.target.value)}
                      placeholder="23019004038"
                      className="input-field"
                    />
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-xs font-semibold">Semester</label>
                  <select
                    required
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Select semester</option>
                    {SEMESTERS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Phone / WhatsApp Number</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="input-field"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={
                role === 'admin'
                  ? 'admin@eduportal.edu'
                  : role === 'teacher'
                    ? 'arun.shrivastava@eduportal.edu'
                    : 'ayush.dwivedi@eduportal.edu'
              }
              className="input-field"
            />
          </div>

          <div className={isRegister ? 'grid gap-3 sm:grid-cols-2' : ''}>
            <div>
              <label className="mb-1 block text-xs font-semibold">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isRegister ? 'Min 6 characters' : 'Enter password'}
                  className="input-field pr-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--text-secondary)]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label className="mb-1 block text-xs font-semibold">Confirm Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="input-field"
                />
              </div>
            )}
          </div>

          <button type="submit" disabled={loading} className="btn-primary mt-2 w-full">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Authenticating...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 space-y-2 text-center text-xs text-[var(--text-secondary)]">
          {role !== 'admin' && (
            <p>
              {isRegister ? 'Already have an account? ' : "Don't have an account? "}
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    isRegister
                      ? (`${role}-login` as AuthView)
                      : (`${role}-register` as AuthView)
                  )
                }
                className="font-semibold text-[var(--brand)] hover:underline"
              >
                {isRegister ? 'Sign in' : 'Register here'}
              </button>
            </p>
          )}
          {!appMode && (
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to home
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
