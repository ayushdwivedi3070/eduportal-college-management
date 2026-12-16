import React, { useEffect, useState } from 'react';
import { ArrowLeft, Bell, CheckCircle2, Clock, Eye, EyeOff, GraduationCap, Shield, XCircle } from 'lucide-react';
import { api, BRANCHES, SEMESTERS, setToken } from '../lib/api';
import { User } from '../types';
import { AuthView } from './LandingPage';

interface StatusResult {
  user: {
    email: string;
    full_name: string;
    role: string;
    approval_status: 'pending' | 'approved' | 'rejected';
  };
  notifications: Array<{ id: string; title: string; message: string; type: string; created_at: string }>;
}

interface AuthPagesProps {
  view: Exclude<AuthView, 'landing'>;
  onNavigate: (view: AuthView) => void;
  onAuthSuccess: (user: User) => void;
}

export function AuthPages({ view, onNavigate, onAuthSuccess }: AuthPagesProps) {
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
  const [trackedEmail, setTrackedEmail] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem('eduportal_pending_email') || '';
  });
  const [statusData, setStatusData] = useState<StatusResult | null>(null);
  const [statusCheckInput, setStatusCheckInput] = useState('');
  const [showStatusChecker, setShowStatusChecker] = useState(false);
  const [notifPerm, setNotifPerm] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'denied'
  );

  const requestBrowserNotif = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
  };

  const checkVerificationStatus = async (targetEmail: string, prevStatus?: string) => {
    if (!targetEmail.trim()) return;
    try {
      const res = await api<StatusResult>(
        `/api/auth/status?email=${encodeURIComponent(targetEmail.trim().toLowerCase())}`
      );
      setStatusData(res);
      if (
        prevStatus === 'pending' &&
        (res.user.approval_status === 'approved' || res.user.approval_status === 'rejected') &&
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        new Notification(
          res.user.approval_status === 'approved'
            ? 'EduPortal: Account Approved!'
            : 'EduPortal: Registration Update',
          {
            body:
              res.user.approval_status === 'approved'
                ? `Welcome ${res.user.full_name}! Admin approved your ${res.user.role} account. You can sign in now.`
                : `Your ${res.user.role} registration was declined by the Admin.`,
          }
        );
      }
      if (res.user.approval_status === 'approved') {
        localStorage.removeItem('eduportal_pending_email');
      }
    } catch {
      // Ignore silent poll errors
    }
  };

  useEffect(() => {
    if (role === 'admin' || !trackedEmail) return;
    checkVerificationStatus(trackedEmail);
    const id = setInterval(() => {
      checkVerificationStatus(trackedEmail, statusData?.user.approval_status);
    }, 5000);
    return () => clearInterval(id);
  }, [trackedEmail, role, statusData?.user.approval_status]);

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
        const clean = email.trim().toLowerCase();
        if (!res.approved) {
          localStorage.setItem('eduportal_pending_email', clean);
          setTrackedEmail(clean);
          checkVerificationStatus(clean);
          requestBrowserNotif();
        }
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
        ? 'Student Registration'
        : view === 'teacher-login'
          ? 'Teacher Sign In'
          : view === 'teacher-register'
            ? 'Teacher Registration'
            : 'Admin Sign In';

  const subtitle = isRegister
    ? `Create your ${role} account to get started`
    : role === 'admin'
      ? 'Sign in with your administrator credentials'
      : `Sign in to your ${role} dashboard`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-500/10 via-[var(--surface-bg)] to-teal-500/10 px-4 py-10">
      <div className="card w-full max-w-md p-7 shadow-lg">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand)] text-white shadow-sm">
            {role === 'admin' ? <Shield className="h-6 w-6" /> : <GraduationCap className="h-6 w-6" />}
          </div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{subtitle}</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-300 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 rounded-xl border border-emerald-300 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {successMsg}
          </div>
        )}

        {/* Live Admin Approval Notification Banner for Student/Teacher */}
        {role !== 'admin' && statusData && (
          <div
            className={`mb-4 rounded-xl border p-3.5 text-xs ${
              statusData.user.approval_status === 'approved'
                ? 'border-emerald-400 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                : statusData.user.approval_status === 'rejected'
                  ? 'border-red-400 bg-red-500/15 text-red-700 dark:text-red-300'
                  : 'border-amber-400 bg-amber-500/15 text-amber-800 dark:text-amber-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {statusData.user.approval_status === 'approved' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : statusData.user.approval_status === 'rejected' ? (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              ) : (
                <Clock className="mt-0.5 h-4 w-4 shrink-0 animate-pulse text-amber-600" />
              )}
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2 font-bold">
                  <span>
                    <Bell className="mr-1 inline h-3.5 w-3.5" />
                    {statusData.notifications[0]?.title ||
                      (statusData.user.approval_status === 'approved'
                        ? 'Account Approved by Admin!'
                        : statusData.user.approval_status === 'rejected'
                          ? 'Registration Declined'
                          : 'Verification Pending')}
                  </span>
                </div>
                <p>
                  {statusData.notifications[0]?.message ||
                    `Status for ${statusData.user.email}: ${statusData.user.approval_status}`}
                </p>
                {statusData.user.approval_status === 'pending' && notifPerm === 'default' && (
                  <button
                    type="button"
                    onClick={requestBrowserNotif}
                    className="btn-secondary mt-1.5 py-1 text-[11px]"
                  >
                    Enable Browser / Phone Alert 🔔
                  </button>
                )}
                {statusData.user.approval_status === 'approved' && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(statusData.user.email);
                      if (isRegister) {
                        onNavigate(`${statusData.user.role}-login` as AuthView);
                      }
                    }}
                    className="btn-primary mt-1.5 py-1.5 text-xs"
                  >
                    Sign In as {statusData.user.role} →
                  </button>
                )}
              </div>
            </div>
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
                    placeholder={role === 'teacher' ? 'Dr. John Smith' : 'Ayush Dwivedi'}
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
                <label className="mb-1 block text-xs font-semibold">Phone Number</label>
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
                  ? 'admin@college.edu'
                  : role === 'teacher'
                    ? 'teacher@college.edu'
                    : 'student@college.edu'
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
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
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
          {role !== 'admin' && (
            <div>
              <button
                type="button"
                onClick={() => setShowStatusChecker((v) => !v)}
                className="font-semibold text-[var(--brand)] hover:underline"
              >
                {showStatusChecker ? 'Hide verification status checker' : 'Check Admin approval notification'}
              </button>
              {showStatusChecker && (
                <div className="mt-2 flex gap-2">
                  <input
                    type="email"
                    value={statusCheckInput}
                    onChange={(e) => setStatusCheckInput(e.target.value)}
                    placeholder="Enter registered email..."
                    className="input-field py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const clean = statusCheckInput.trim().toLowerCase();
                      if (clean) {
                        setTrackedEmail(clean);
                        checkVerificationStatus(clean);
                      }
                    }}
                    className="btn-secondary shrink-0 py-1.5 text-xs"
                  >
                    Check
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </button>
        </div>
      </div>
    </div>
  );
}
