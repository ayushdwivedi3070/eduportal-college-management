import React, { useEffect, useState } from 'react';
import {
  Bell,
  Building2,
  Calendar,
  Check,
  Clock,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { api, BRANCHES, FEE_TYPES, SEMESTERS } from '../lib/api';
import {
  ActivityLog,
  AllowedEmail,
  AnnouncementRecord,
  CalendarEvent,
  Department,
  FeeRecord,
  FeeStructure,
  LeaveRequest,
  MessageRecord,
  TimetableSlot,
  User,
} from '../types';
import { AppShell, NavItem } from './AppShell';
import { ProfileView } from './ProfileView';
import { CalendarView, TimetableView } from './CalendarTimetableView';
import { MessagesView } from './MessagesView';

interface AdminPortalProps {
  user: User;
  onUserUpdated: (user: User) => void;
  onLogout: () => void;
}

export function AdminPortal({ user, onUserUpdated, onLogout }: AdminPortalProps) {
  const [tab, setTab] = useState('dashboard');
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [allowlist, setAllowlist] = useState<AllowedEmail[]>([]);
  const [feeStructures, setFeeStructures] = useState<FeeStructure[]>([]);
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [calendar, setCalendar] = useState<CalendarEvent[]>([]);
  const [timetable, setTimetable] = useState<TimetableSlot[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  // Filters & Forms
  const [deptFilter, setDeptFilter] = useState('All');
  const [adminToast, setAdminToast] = useState('');

  // Allowlist form
  const [alEmail, setAlEmail] = useState('');
  const [alRole, setAlRole] = useState<'student' | 'teacher'>('student');
  const [alBranch, setAlBranch] = useState(BRANCHES[0]);
  const [alSem, setAlSem] = useState('Sem 7');
  const [alExtra, setAlExtra] = useState('');

  // Department form
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [deptHead, setDeptHead] = useState('');

  // Fee structure form
  const [fsTitle, setFsTitle] = useState('');
  const [fsBranch, setFsBranch] = useState(BRANCHES[0]);
  const [fsSem, setFsSem] = useState('Sem 7');
  const [fsType, setFsType] = useState('Tuition');
  const [fsAmount, setFsAmount] = useState('');
  const [fsDue, setFsDue] = useState('');
  const [fsAssignAll, setFsAssignAll] = useState(true);

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annSem, setAnnSem] = useState('All');
  const [annMsg, setAnnMsg] = useState('');

  const loadAll = async () => {
    const [usr, dept, al, fs, fr, ann, cal, tt, lv, msg, act] = await Promise.all([
      api<User[]>('/api/users'),
      api<Department[]>('/api/departments'),
      api<AllowedEmail[]>('/api/admin/allowlist'),
      api<FeeStructure[]>('/api/fees/structures'),
      api<FeeRecord[]>('/api/fees/records'),
      api<AnnouncementRecord[]>('/api/announcements'),
      api<CalendarEvent[]>('/api/calendar'),
      api<TimetableSlot[]>('/api/timetable'),
      api<LeaveRequest[]>('/api/leaves'),
      api<MessageRecord[]>('/api/messages'),
      api<ActivityLog[]>('/api/activity'),
    ]);
    setUsers(usr);
    setDepartments(dept);
    setAllowlist(al);
    setFeeStructures(fs);
    setFeeRecords(fr);
    setAnnouncements(ann);
    setCalendar(cal);
    setTimetable(tt);
    setLeaves(lv);
    setMessages(msg);
    setActivities(act);
  };

  useEffect(() => {
    loadAll().catch(console.error);
  }, []);

  const students = users.filter((u) => u.role === 'student');
  const teachers = users.filter((u) => u.role === 'teacher');
  const pendingUsers = users.filter((u) => u.approval_status === 'pending' && u.role !== 'admin');

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" />, section: 'MAIN' },
    { id: 'approvals', label: 'Approvals & Allowlist', icon: <ShieldCheck className="h-4 w-4" />, section: 'MAIN', badge: pendingUsers.length },
    { id: 'teachers', label: 'Teachers', icon: <UserCheck className="h-4 w-4" />, section: 'MAIN' },
    { id: 'students', label: 'Students', icon: <GraduationCap className="h-4 w-4" />, section: 'MAIN' },
    { id: 'departments', label: 'Departments', icon: <Building2 className="h-4 w-4" />, section: 'MAIN' },
    { id: 'fees', label: 'Fee Management', icon: <CreditCard className="h-4 w-4" />, section: 'MAIN' },
    { id: 'announcements', label: 'Announcements', icon: <Bell className="h-4 w-4" />, section: 'TOOLS' },
    { id: 'calendar', label: 'Calendar', icon: <Calendar className="h-4 w-4" />, section: 'TOOLS' },
    { id: 'timetable', label: 'Timetable', icon: <Clock className="h-4 w-4" />, section: 'TOOLS' },
    { id: 'leaves', label: 'Leave Requests', icon: <Send className="h-4 w-4" />, section: 'TOOLS' },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="h-4 w-4" />, section: 'TOOLS' },
    { id: 'profile', label: 'Profile', icon: <UserIcon className="h-4 w-4" />, section: 'ACCOUNT' },
  ];

  const handleApproval = async (id: string, approval_status: 'approved' | 'rejected' | 'pending') => {
    const res = await api<{
      email: string;
      full_name: string;
      role: string;
      phone?: string;
      emailSent?: boolean;
    }>(`/api/admin/users/${id}/approval`, {
      method: 'PATCH',
      body: JSON.stringify({ approval_status }),
    });

    if ((approval_status === 'approved' || approval_status === 'rejected') && res.phone) {
      const digits = res.phone.replace(/[^0-9]/g, '');
      if (digits.length >= 10) {
        const waPhone = digits.length === 10 ? `91${digits}` : digits;
        const msg =
          approval_status === 'approved'
            ? `Hello ${res.full_name}, your EduPortal ${res.role} account (${res.email}) has been APPROVED by the Admin! You are now verified as part of the college and can sign in at https://eduportal-college-management.onrender.com`
            : `Hello ${res.full_name}, your EduPortal ${res.role} registration (${res.email}) was REJECTED by the college Admin.`;
        window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      }
    }

    setAdminToast(
      `Updated ${res.email} -> ${approval_status}. ${
        res.emailSent
          ? 'Private email sent!'
          : 'Configure SMTP_USER/SMTP_PASS in Render for automatic email delivery.'
      }`
    );
    setTimeout(() => setAdminToast(''), 5000);
    loadAll();
  };

  const handleDeleteUser = async (id: string) => {
    if (!window.confirm('Delete this user permanently?')) return;
    await api(`/api/admin/users/${id}`, { method: 'DELETE' });
    loadAll();
  };

  const handleAddAllowlist = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/api/admin/allowlist', {
      method: 'POST',
      body: JSON.stringify({
        email: alEmail,
        role: alRole,
        branch: alBranch,
        semester: alSem,
        roll_no: alRole === 'student' ? alExtra : '',
        subject: alRole === 'teacher' ? alExtra : '',
      }),
    });
    setAlEmail('');
    setAlExtra('');
    loadAll();
  };

  const handleAddDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/api/departments', {
      method: 'POST',
      body: JSON.stringify({ name: deptName, code: deptCode, head_name: deptHead }),
    });
    setDeptName('');
    setDeptCode('');
    setDeptHead('');
    loadAll();
  };

  const handleCreateFeeStructure = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/api/fees/structures', {
      method: 'POST',
      body: JSON.stringify({
        title: fsTitle,
        branch: fsBranch,
        semester: fsSem,
        fee_type: fsType,
        amount: Number(fsAmount),
        due_date: fsDue || null,
        assign_to_matching: fsAssignAll,
      }),
    });
    setFsTitle('');
    setFsAmount('');
    loadAll();
  };

  const handleUpdatePayment = async (rec: FeeRecord) => {
    const val = window.prompt(`Enter total paid amount (Total due: ₹${rec.total_amount}):`, String(rec.total_amount));
    if (val === null) return;
    await api(`/api/fees/records/${rec.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ paid_amount: Number(val) }),
    });
    loadAll();
  };

  const totalCollected = feeRecords.reduce((s, r) => s + Number(r.paid_amount), 0);

  return (
    <AppShell
      user={user}
      navItems={navItems}
      activeTab={tab}
      onSelectTab={setTab}
      onLogout={onLogout}
      notificationsCount={pendingUsers.length}
    >
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <p className="eyebrow">ADMINISTRATION</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight">Control Center</h1>
            </div>
            <span className="font-mono-meta text-xs text-[var(--text-secondary)]">
              {departments.length} DEPTS · {students.length + teachers.length} USERS
            </span>
          </div>

          {adminToast && (
            <div className="rounded-xl border border-emerald-400 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {adminToast}
            </div>
          )}

          {pendingUsers.length > 0 && (
            <div className="card border-amber-400/60 bg-amber-500/10 p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-amber-700 dark:text-amber-300">
                  <Bell className="h-5 w-5 animate-bounce" />
                  <span>
                    {pendingUsers.length} New Verification {pendingUsers.length === 1 ? 'Request' : 'Requests'} Waiting for Approval
                  </span>
                </div>
                <button type="button" onClick={() => setTab('approvals')} className="btn-secondary py-1 text-xs">
                  View All in Approvals
                </button>
              </div>
              <div className="space-y-2">
                {pendingUsers.map((u) => (
                  <div
                    key={u.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-bold">{u.full_name}</span>{' '}
                      <span className="capitalize text-[var(--text-secondary)]">({u.role})</span> •{' '}
                      <span>{u.email}</span> •{' '}
                      <span className="text-[var(--text-secondary)]">{u.branch || 'No branch'}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleApproval(u.id, 'approved')}
                        className="btn-primary py-1 text-xs"
                      >
                        <Check className="h-3.5 w-3.5" /> Accept &amp; Notify
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApproval(u.id, 'rejected')}
                        className="btn-secondary py-1 text-xs text-red-600"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                      {u.phone && (
                        <a
                          href={`https://wa.me/${u.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                            `Hello ${u.full_name}, your EduPortal ${u.role} account (${u.email}) has been approved! You can now sign in at https://eduportal-college-management.onrender.com`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-secondary py-1 text-xs text-emerald-600"
                        >
                          WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Total Students', val: students.length, icon: <GraduationCap className="h-5 w-5 text-sky-600" />, go: 'students' },
              { label: 'Total Teachers', val: teachers.length, icon: <Users className="h-5 w-5 text-emerald-600" />, go: 'teachers' },
              { label: 'Pending Approvals', val: pendingUsers.length, icon: <ShieldCheck className="h-5 w-5 text-amber-600" />, go: 'approvals' },
              { label: 'Fees Collected', val: `₹${totalCollected.toLocaleString()}`, icon: <CreditCard className="h-5 w-5 text-purple-600" />, go: 'fees' },
            ].map((s) => (
              <button key={s.label} type="button" onClick={() => setTab(s.go)} className="card flex items-center justify-between p-5 text-left transition hover:border-[var(--brand)]">
                <div>
                  <div className="text-xs font-medium text-[var(--text-secondary)]">{s.label}</div>
                  <div className="mt-2 text-2xl font-bold">{s.val}</div>
                </div>
                <div className="rounded-xl bg-[var(--surface-muted)] p-3">{s.icon}</div>
              </button>
            ))}
          </div>

          {/* Department-wise Breakdown */}
          <div className="card p-5">
            <h2 className="mb-3 text-base font-bold">Department-Wise Faculty & Student Summary</h2>
            <div tabIndex={0} role="region" aria-label="Department Summary" className="table-wrapper">
              <table className="data-table responsive-stack">
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Code</th>
                    <th>HOD</th>
                    <th>Teachers</th>
                    <th>Subjects Taught</th>
                    <th>Students</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((d) => {
                    const deptTeachers = teachers.filter((t) => t.branch === d.name);
                    const deptStudents = students.filter((s) => s.branch === d.name);
                    const subjects = Array.from(new Set(deptTeachers.map((t) => t.subject).filter(Boolean))).join(', ');
                    return (
                      <tr key={d.id}>
                        <td data-label="Department" className="font-semibold">{d.name}</td>
                        <td data-label="Code">{d.code}</td>
                        <td data-label="HOD">{d.head_name || '—'}</td>
                        <td data-label="Teachers">{deptTeachers.length}</td>
                        <td data-label="Subjects">{subjects || '—'}</td>
                        <td data-label="Students">{deptStudents.length}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'approvals' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Member Approvals & College Allowlist</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Verify students & teachers before they can access the portal, or pre-approve college emails.
            </p>
          </div>

          {/* Pre-approve email allowlist */}
          <form onSubmit={handleAddAllowlist} className="card space-y-3 p-5">
            <h2 className="text-base font-bold">Pre-Approve College Email (Allowlist)</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input type="email" required value={alEmail} onChange={(e) => setAlEmail(e.target.value)} placeholder="member@college.edu" className="input-field" />
              <select value={alRole} onChange={(e) => setAlRole(e.target.value as any)} className="input-field">
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
              </select>
              <select value={alBranch} onChange={(e) => setAlBranch(e.target.value)} className="input-field">
                {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
              <select value={alSem} onChange={(e) => setAlSem(e.target.value)} className="input-field">
                {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input value={alExtra} onChange={(e) => setAlExtra(e.target.value)} placeholder={alRole === 'student' ? 'Roll No (optional)' : 'Subject (optional)'} className="input-field" />
            </div>
            <button type="submit" className="btn-primary">
              <Plus className="h-4 w-4" /> Allow Email
            </button>
          </form>

          {/* All Registered Users Approval Table */}
          <div tabIndex={0} role="region" aria-label="Registered Users Approval" className="table-wrapper">
            <table className="data-table responsive-stack">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users
                  .filter((u) => u.role !== 'admin')
                  .map((u) => (
                    <tr key={u.id}>
                      <td data-label="Name" className="font-semibold">{u.full_name}</td>
                      <td data-label="Email">{u.email}</td>
                      <td data-label="Role" className="capitalize">{u.role}</td>
                      <td data-label="Department">{u.branch || '—'}</td>
                      <td data-label="Status">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                            u.approval_status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-600'
                              : u.approval_status === 'rejected'
                                ? 'bg-red-500/15 text-red-600'
                                : 'bg-amber-500/15 text-amber-600'
                          }`}
                        >
                          {u.approval_status}
                        </span>
                      </td>
                      <td data-label="Actions">
                        <div className="flex gap-1.5">
                          {u.approval_status !== 'approved' && (
                            <button type="button" onClick={() => handleApproval(u.id, 'approved')} className="btn-primary py-1 text-xs">
                              <Check className="h-3.5 w-3.5" /> Allow
                            </button>
                          )}
                          {u.approval_status !== 'rejected' && (
                            <button type="button" onClick={() => handleApproval(u.id, 'rejected')} className="btn-secondary py-1 text-xs text-amber-600">
                              <X className="h-3.5 w-3.5" /> Restrict
                            </button>
                          )}
                          <button type="button" onClick={() => handleDeleteUser(u.id)} className="rounded p-1.5 text-red-500 hover:bg-red-500/10">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {allowlist.length > 0 && (
            <div className="card p-5">
              <h2 className="mb-3 text-base font-bold">Pre-Approved Allowlist ({allowlist.length})</h2>
              <div className="flex flex-wrap gap-2">
                {allowlist.map((a) => (
                  <span key={a.id} className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1 text-xs">
                    <strong>{a.email}</strong> ({a.role})
                    <button
                      type="button"
                      onClick={async () => { await api(`/api/admin/allowlist/${a.id}`, { method: 'DELETE' }); loadAll(); }}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {(tab === 'teachers' || tab === 'students') && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold capitalize">{tab} Directory</h1>
            <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="input-field w-auto">
              <option value="All">All Departments</option>
              {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div tabIndex={0} role="region" aria-label={`${tab} directory`} className="table-wrapper">
            <table className="data-table responsive-stack">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Semester</th>
                  <th>{tab === 'teachers' ? 'Subject' : 'Roll No'}</th>
                  <th>Phone</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(tab === 'teachers' ? teachers : students)
                  .filter((u) => deptFilter === 'All' || u.branch === deptFilter)
                  .map((u) => (
                    <tr key={u.id}>
                      <td data-label="Name" className="font-semibold">{u.full_name}</td>
                      <td data-label="Email">{u.email}</td>
                      <td data-label="Department">{u.branch || '—'}</td>
                      <td data-label="Semester">{u.semester || '—'}</td>
                      <td data-label={tab === 'teachers' ? 'Subject' : 'Roll No'}>
                        {tab === 'teachers' ? u.subject || '—' : u.roll_no || '—'}
                      </td>
                      <td data-label="Phone">{u.phone || '—'}</td>
                      <td data-label="Status" className="capitalize">{u.approval_status}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'departments' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Departments</h1>
          <form onSubmit={handleAddDepartment} className="card grid gap-3 p-5 sm:grid-cols-4">
            <input required value={deptName} onChange={(e) => setDeptName(e.target.value)} placeholder="Department Name" className="input-field" />
            <input required value={deptCode} onChange={(e) => setDeptCode(e.target.value)} placeholder="Code (e.g. AI)" className="input-field" />
            <input value={deptHead} onChange={(e) => setDeptHead(e.target.value)} placeholder="Head of Dept" className="input-field" />
            <button type="submit" className="btn-primary">Add Department</button>
          </form>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((d) => (
              <div key={d.id} className="card flex items-start justify-between p-5">
                <div>
                  <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand)]">{d.code}</span>
                  <h3 className="mt-2 font-bold">{d.name}</h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">HOD: {d.head_name || 'TBA'}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => { await api(`/api/departments/${d.id}`, { method: 'DELETE' }); loadAll(); }}
                  className="rounded p-1.5 text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'fees' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Fee Structure & Student Fee Management</h1>
          <form onSubmit={handleCreateFeeStructure} className="card space-y-3 p-5">
            <h2 className="text-base font-bold">Create Fee Structure</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input required value={fsTitle} onChange={(e) => setFsTitle(e.target.value)} placeholder="Fee Title (e.g. Sem 7 Tuition)" className="input-field" />
              <select value={fsBranch} onChange={(e) => setFsBranch(e.target.value)} className="input-field">
                <option value="All">All Branches</option>
                {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
              <select value={fsSem} onChange={(e) => setFsSem(e.target.value)} className="input-field">
                <option value="All">All Semesters</option>
                {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={fsType} onChange={(e) => setFsType(e.target.value)} className="input-field">
                {FEE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <input type="number" required value={fsAmount} onChange={(e) => setFsAmount(e.target.value)} placeholder="Amount (₹)" className="input-field" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <input type="date" value={fsDue} onChange={(e) => setFsDue(e.target.value)} className="input-field w-auto" />
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input type="checkbox" checked={fsAssignAll} onChange={(e) => setFsAssignAll(e.target.checked)} />
                  Auto-assign to matching students
                </label>
              </div>
              <button type="submit" className="btn-primary">Create Fee Structure</button>
            </div>
          </form>

          <div tabIndex={0} role="region" aria-label="Student Fee Records" className="table-wrapper">
            <table className="data-table responsive-stack">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Title</th>
                  <th>Semester</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {feeRecords.map((r) => (
                  <tr key={r.id}>
                    <td data-label="Student" className="font-semibold">{r.student_name}</td>
                    <td data-label="Title">{r.title}</td>
                    <td data-label="Semester">{r.semester}</td>
                    <td data-label="Total">₹{Number(r.total_amount).toLocaleString()}</td>
                    <td data-label="Paid">₹{Number(r.paid_amount).toLocaleString()}</td>
                    <td data-label="Status" className="capitalize font-semibold">{r.status}</td>
                    <td data-label="Action">
                      <button type="button" onClick={() => handleUpdatePayment(r)} className="btn-secondary py-1 text-xs">
                        Update Payment
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'announcements' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">College Announcements</h1>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await api('/api/announcements', {
                method: 'POST',
                body: JSON.stringify({ title: annTitle, semester: annSem, message: annMsg, branch: 'All' }),
              });
              setAnnTitle('');
              setAnnMsg('');
              loadAll();
            }}
            className="card space-y-3 p-5"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <input required value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Title" className="input-field" />
              <select value={annSem} onChange={(e) => setAnnSem(e.target.value)} className="input-field">
                <option value="All">All Semesters</option>
                {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <textarea required rows={3} value={annMsg} onChange={(e) => setAnnMsg(e.target.value)} placeholder="Announcement message..." className="input-field" />
            <button type="submit" className="btn-primary">Post Announcement</button>
          </form>
          <div className="space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className="card flex items-start justify-between p-5">
                <div>
                  <h3 className="font-bold">{a.title}</h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{a.message}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => { await api(`/api/announcements/${a.id}`, { method: 'DELETE' }); loadAll(); }}
                  className="rounded p-1.5 text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'calendar' && <CalendarView events={calendar} canEdit={true} onRefresh={loadAll} />}
      {tab === 'timetable' && <TimetableView slots={timetable} canEdit={true} onRefresh={loadAll} />}
      {tab === 'leaves' && (
        <div className="space-y-4">
          <h1 className="text-2xl font-bold">All Leave Requests</h1>
          {leaves.map((l) => (
            <div key={l.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <div className="font-bold">{l.student_name} ({l.branch} • {l.semester})</div>
                <div className="text-xs text-[var(--brand)]">{l.from_date} → {l.to_date}</div>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{l.reason}</p>
              </div>
              <div className="flex gap-2">
                {l.status === 'pending' ? (
                  <>
                    <button type="button" onClick={async () => { await api(`/api/leaves/${l.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'approved' }) }); loadAll(); }} className="btn-primary py-1 text-xs">Approve</button>
                    <button type="button" onClick={async () => { await api(`/api/leaves/${l.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'rejected' }) }); loadAll(); }} className="btn-secondary py-1 text-xs text-red-600">Reject</button>
                  </>
                ) : (
                  <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-bold capitalize">{l.status}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === 'messages' && <MessagesView currentUser={user} contacts={users} messages={messages} onRefresh={loadAll} />}
      {tab === 'profile' && <ProfileView user={user} activities={activities} onUserUpdated={onUserUpdated} />}
    </AppShell>
  );
}
