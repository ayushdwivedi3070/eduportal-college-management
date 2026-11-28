import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Mail, Phone, Save, User as UserIcon } from 'lucide-react';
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
    try {
      await api('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setPwMsg('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      setPwErr(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My Profile</h1>
          <p className="text-sm text-[var(--text-secondary)]">Manage your personal details and account security</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="btn-secondary"
        >
          {editing ? 'Cancel Editing' : 'Edit Profile'}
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
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--brand-soft)] text-xl font-bold text-[var(--brand)]">
                  <UserIcon className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{user.full_name}</h2>
                  <p className="text-sm capitalize text-[var(--text-secondary)]">
                    {user.role} {user.branch ? `• ${user.branch}` : ''} {user.semester ? `• ${user.semester}` : ''}
                  </p>
                </div>
              </div>
              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                <div className="rounded-xl bg-[var(--surface-bg)] p-3">
                  <div className="text-xs text-[var(--text-secondary)]">Email</div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-sm font-medium">
                    <Mail className="h-3.5 w-3.5 text-[var(--brand)]" />
                    {user.email}
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--surface-bg)] p-3">
                  <div className="text-xs text-[var(--text-secondary)]">Phone</div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-sm font-medium">
                    <Phone className="h-3.5 w-3.5 text-[var(--brand)]" />
                    {user.phone || 'Not provided'}
                  </div>
                </div>
                {user.role === 'student' && (
                  <div className="rounded-xl bg-[var(--surface-bg)] p-3">
                    <div className="text-xs text-[var(--text-secondary)]">Roll Number</div>
                    <div className="mt-0.5 text-sm font-medium">{user.roll_no || '—'}</div>
                  </div>
                )}
                {user.role === 'teacher' && (
                  <div className="rounded-xl bg-[var(--surface-bg)] p-3">
                    <div className="text-xs text-[var(--text-secondary)]">Primary Subject</div>
                    <div className="mt-0.5 text-sm font-medium">{user.subject || '—'}</div>
                  </div>
                )}
              </div>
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
            <button type="submit" className="btn-primary w-full">
              Update Password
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
