import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Loader2, Mail, Phone, Save, User as UserIcon } from 'lucide-react';
import { api, BRANCHES, SEMESTERS } from '../lib/api';
import { ActivityLog, User } from '../types';

interface ProfileViewProps {
  user: User;
  activities: ActivityLog[];
  onUserUpdated: (user: User) => void;
}

export function ProfileView({ user, activities, onUserUpdated }: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user.full_name);
  const [phone, setPhone] = useState(user.phone || '');
  const [branch, setBranch] = useState(user.branch || '');
  const [semester, setSemester] = useState(user.semester || '');
  const [rollNo, setRollNo] = useState(user.roll_no || '');
  const [subject, setSubject] = useState(user.subject || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const res = await api<{ user: User }>('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          full_name: fullName,
          phone,
          branch,
          semester,
          roll_no: rollNo,
          subject,
        }),
      });
      onUserUpdated(res.user);
      setEditing(false);
      setMsg('Profile updated successfully.');
    } catch (err: any) {
      setMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    setSavingPw(true);
    try {
      await api('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setPwMsg('Password updated.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      setPwErr(err.message);
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="eyebrow">ACCOUNT</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Profile</h1>
        </div>
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="btn-secondary"
        >
          {editing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          {msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          {editing ? (
            <form onSubmit={handleSaveProfile} className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Full Name</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Phone</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input-field"
                />
              </div>
              {user.role !== 'admin' && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Branch / Department</label>
                    <select value={branch} onChange={(e) => setBranch(e.target.value)} className="input-field">
                      <option value="">Select branch</option>
                      {BRANCHES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Semester</label>
                    <select value={semester} onChange={(e) => setSemester(e.target.value)} className="input-field">
                      <option value="">Select semester</option>
                      {SEMESTERS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              {user.role === 'student' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold">Roll Number</label>
                  <input value={rollNo} onChange={(e) => setRollNo(e.target.value)} className="input-field" />
                </div>
              )}
              {user.role === 'teacher' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold">Subject</label>
                  <input value={subject} onChange={(e) => setSubject(e.target.value)} className="input-field" />
                </div>
              )}
              <div className="sm:col-span-2">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-xl font-bold text-[var(--brand)]">
                  <UserIcon className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-xl font-bold tracking-tight">{user.full_name}</h2>
                  <p className="text-sm capitalize text-[var(--text-secondary)]">
                    {user.role} {user.branch ? `· ${user.branch}` : ''} {user.semester ? `· ${user.semester}` : ''}
                  </p>
                </div>
              </div>
              <dl className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <dt className="text-xs font-medium text-[var(--text-secondary)]">Email</dt>
                  <dd className="flex items-center gap-1.5 text-sm font-medium">
                    <Mail className="h-3.5 w-3.5 text-[var(--brand)]" />
                    {user.email}
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <dt className="text-xs font-medium text-[var(--text-secondary)]">Phone</dt>
                  <dd className="flex items-center gap-1.5 text-sm font-medium">
                    <Phone className="h-3.5 w-3.5 text-[var(--brand)]" />
                    {user.phone || 'Not provided'}
                  </dd>
                </div>
                {user.role === 'student' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <dt className="text-xs font-medium text-[var(--text-secondary)]">Roll Number</dt>
                    <dd className="font-mono-meta text-sm font-medium">{user.roll_no || '—'}</dd>
                  </div>
                )}
                {user.role === 'teacher' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <dt className="text-xs font-medium text-[var(--text-secondary)]">Primary Subject</dt>
                    <dd className="text-sm font-medium">{user.subject || '—'}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </div>

        {/* Change Password */}
        <div className="card p-6">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
            <KeyRound className="h-4 w-4 text-[var(--brand)]" />
            Change Password
          </h2>
          {pwErr && <p className="mb-2 text-xs text-red-600">{pwErr}</p>}
          {pwMsg && <p className="mb-2 text-xs text-emerald-600">{pwMsg}</p>}
          <form onSubmit={handleChangePassword} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input-field"
              />
            </div>
            <button type="submit" disabled={savingPw} className="btn-primary w-full">
              {savingPw && <Loader2 className="h-4 w-4 animate-spin" />}
              {savingPw ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card p-6">
        <h2 className="mb-3 text-base font-bold">Recent Activity</h2>
        {activities.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">No recent activity recorded yet.</p>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)] text-sm">
            {activities.slice(0, 8).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-medium">{a.action}</span>
                  {a.details && <span className="ml-2 text-xs text-[var(--text-secondary)]">({a.details})</span>}
                </div>
                <span className="text-xs text-[var(--text-secondary)]">
                  {new Date(a.created_at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
