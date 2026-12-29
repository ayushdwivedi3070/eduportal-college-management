import React, { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Download,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Printer,
  Send,
  User as UserIcon,
} from 'lucide-react';
import { api, EXAM_TYPES, FEE_TYPES, SEMESTERS } from '../lib/api';
import {
  ActivityLog,
  AnnouncementRecord,
  AssignmentRecord,
  AttendanceRecord,
  CalendarEvent,
  FeeRecord,
  FeeStructure,
  LeaveRequest,
  MessageRecord,
  NoteRecord,
  ResultRecord,
  TimetableSlot,
  User,
} from '../types';
import { AppShell, NavItem } from './AppShell';
import { ProfileView } from './ProfileView';
import { CalendarView, TimetableView } from './CalendarTimetableView';
import { MessagesView } from './MessagesView';
import { Modal } from './Modal';

interface StudentPortalProps {
  user: User;
  onUserUpdated: (user: User) => void;
  onLogout: () => void;
}

export function StudentPortal({ user, onUserUpdated, onLogout }: StudentPortalProps) {
  const [tab, setTab] = useState('dashboard');
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [results, setResults] = useState<ResultRecord[]>([]);
  const [notes, setNotes] = useState<NoteRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [calendar, setCalendar] = useState<CalendarEvent[]>([]);
  const [timetable, setTimetable] = useState<TimetableSlot[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [contacts, setContacts] = useState<User[]>([]);
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>([]);
  const [feeStructures, setFeeStructures] = useState<FeeStructure[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  // Filters & Modals
  const [attSem, setAttSem] = useState('All');
  const [resSem, setResSem] = useState('All');
  const [resType, setResType] = useState('All');
  const [noteSem, setNoteSem] = useState('All');
  const [noteSubj, setNoteSubj] = useState('All');
  const [annSem, setAnnSem] = useState('All');
  const [assignSubj, setAssignSubj] = useState('All');
  const [assignStatus, setAssignStatus] = useState('All');
  const [leaveTab, setLeaveTab] = useState('All');
  const [feeSem, setFeeSem] = useState('All');
  const [feeType, setFeeType] = useState('All');

  const [submitModal, setSubmitModal] = useState<AssignmentRecord | null>(null);
  const [subText, setSubText] = useState('');
  const [subFileName, setSubFileName] = useState('');
  const [subFileUrl, setSubFileUrl] = useState('');

  const [leaveModal, setLeaveModal] = useState(false);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [leaveReason, setLeaveReason] = useState('');

  const loadAll = async () => {
    const [att, res, nt, ann, asg, cal, tt, lv, msg, usr, fr, fs, act] = await Promise.all([
      api<AttendanceRecord[]>('/api/attendance'),
      api<ResultRecord[]>('/api/results'),
      api<NoteRecord[]>('/api/notes'),
      api<AnnouncementRecord[]>('/api/announcements'),
      api<AssignmentRecord[]>('/api/assignments'),
      api<CalendarEvent[]>('/api/calendar'),
      api<TimetableSlot[]>('/api/timetable'),
      api<LeaveRequest[]>('/api/leaves'),
      api<MessageRecord[]>('/api/messages'),
      api<User[]>('/api/users'),
      api<FeeRecord[]>('/api/fees/records'),
      api<FeeStructure[]>('/api/fees/structures'),
      api<ActivityLog[]>('/api/activity'),
    ]);
    setAttendance(att);
    setResults(res);
    setNotes(nt);
    setAnnouncements(ann);
    setAssignments(asg);
    setCalendar(cal);
    setTimetable(tt);
    setLeaves(lv);
    setMessages(msg);
    setContacts(usr);
    setFeeRecords(fr);
    setFeeStructures(fs);
    setActivities(act);
  };

  useEffect(() => {
    loadAll().catch(console.error);
  }, []);

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" />, section: 'MAIN' },
    { id: 'profile', label: 'Profile', icon: <UserIcon className="h-4 w-4" />, section: 'MAIN' },
    { id: 'attendance', label: 'Attendance', icon: <CalendarCheck className="h-4 w-4" />, section: 'MAIN' },
    { id: 'results', label: 'Results', icon: <Award className="h-4 w-4" />, section: 'MAIN' },
    { id: 'notes', label: 'Notes', icon: <FileText className="h-4 w-4" />, section: 'MAIN', badge: notes.length },
    { id: 'announcements', label: 'Announcements', icon: <Bell className="h-4 w-4" />, section: 'MAIN', badge: announcements.length },
    { id: 'assignments', label: 'Assignments', icon: <ClipboardList className="h-4 w-4" />, section: 'MAIN' },
    { id: 'calendar', label: 'Calendar', icon: <Calendar className="h-4 w-4" />, section: 'TOOLS' },
    { id: 'timetable', label: 'Timetable', icon: <Clock className="h-4 w-4" />, section: 'TOOLS' },
    { id: 'leaves', label: 'Leave Requests', icon: <Send className="h-4 w-4" />, section: 'TOOLS' },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="h-4 w-4" />, section: 'TOOLS' },
    { id: 'fees', label: 'Fees', icon: <CreditCard className="h-4 w-4" />, section: 'ACCOUNT' },
  ];

  const avgScore = results.length
    ? Math.round(results.reduce((acc, r) => acc + (r.obtained_marks / (r.total_marks || 100)) * 100, 0) / results.length)
    : 0;

  const totalFees = feeRecords.reduce((s, f) => s + Number(f.total_amount), 0);
  const totalPaid = feeRecords.reduce((s, f) => s + Number(f.paid_amount), 0);
  const outstanding = Math.max(0, totalFees - totalPaid);

  const exportResultsCSV = () => {
    const rows = [
      ['Subject', 'Semester', 'Exam Type', 'Obtained', 'Total', 'Grade'],
      ...results.map((r) => [r.subject, r.semester, r.exam_type, String(r.obtained_marks), String(r.total_marks), r.grade]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${user.full_name.replace(/\s+/g, '_')}_results.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAssignmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitModal) return;
    await api(`/api/assignments/${submitModal.id}/submit`, {
      method: 'POST',
      body: JSON.stringify({ submission_text: subText, file_name: subFileName, file_url: subFileUrl }),
    });
    setSubmitModal(null);
    setSubText('');
    setSubFileName('');
    setSubFileUrl('');
    loadAll();
  };

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/api/leaves', {
      method: 'POST',
      body: JSON.stringify({ from_date: fromDate, to_date: toDate, reason: leaveReason }),
    });
    setLeaveModal(false);
    setFromDate('');
    setToDate('');
    setLeaveReason('');
    loadAll();
  };

  const noteSubjects = Array.from(new Set(notes.map((n) => n.subject)));
  const assignSubjects = Array.from(new Set(assignments.map((a) => a.subject)));

  return (
    <AppShell
      user={user}
      navItems={navItems}
      activeTab={tab}
      onSelectTab={setTab}
      onLogout={onLogout}
      notificationsCount={announcements.length}
    >
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <p className="eyebrow">STUDENT OVERVIEW</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight">
                {user.full_name}
              </h1>
            </div>
            <span className="font-mono-meta text-xs text-[var(--text-secondary)]">
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          <div className="grid grid-cols-2 divide-y border-y border-[var(--border-subtle)] bg-[var(--surface-card)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {[
              { label: 'ATTENDANCE', val: attendance.length, icon: <CalendarCheck className="h-4 w-4 text-[var(--brand)]" />, go: 'attendance' },
              { label: 'RESULTS', val: results.length, icon: <Award className="h-4 w-4 text-[var(--brand)]" />, go: 'results' },
              { label: 'NOTES', val: notes.length, icon: <FileText className="h-4 w-4 text-[var(--brand)]" />, go: 'notes' },
              { label: 'UPDATES', val: announcements.length, icon: <Bell className="h-4 w-4 text-[var(--brand)]" />, go: 'announcements' },
            ].map((stat) => (
              <button
                key={stat.label}
                type="button"
                onClick={() => setTab(stat.go)}
                className="interactive-press flex items-center justify-between p-4 text-left transition-colors hover:bg-[var(--surface-muted)] sm:p-5"
              >
                <div>
                  <div className="eyebrow">{stat.label}</div>
                  <div className="font-mono-meta mt-1.5 text-2xl font-bold">{stat.val}</div>
                </div>
                {stat.icon}
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* GPA Trend */}
            <div className="card p-5">
              <h2 className="text-base font-bold">GPA Trend</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Average Score</p>
              <div className="mt-2 text-3xl font-extrabold text-[var(--brand)]">{avgScore}%</div>
              <div className="mt-4 flex items-end gap-2" style={{ height: 90 }}>
                {results.slice(0, 6).map((r) => {
                  const pct = Math.round((r.obtained_marks / (r.total_marks || 100)) * 100);
                  return (
                    <div key={r.id} className="flex flex-1 flex-col items-center gap-1">
                      <span className="text-[10px] font-semibold">{pct}%</span>
                      <div
                        className="w-full rounded-t-md bg-[var(--brand)]"
                        style={{ height: `${Math.max(12, pct * 0.65)}px` }}
                      />
                      <span className="w-full truncate text-center text-[10px] text-[var(--text-secondary)]">
                        {r.subject}
                      </span>
                    </div>
                  );
                })}
                {results.length === 0 && (
                  <p className="text-xs text-[var(--text-secondary)]">No exam results yet.</p>
                )}
              </div>
            </div>

            {/* Quick Grade Overview */}
            <div className="card p-5">
              <h2 className="text-base font-bold">Quick Grade Overview</h2>
              {results[0] ? (
                <div className="mt-4 rounded-xl bg-[var(--brand-soft)] p-4">
                  <div className="text-xs text-[var(--text-secondary)]">Latest Result</div>
                  <div className="mt-1 flex items-center justify-between">
                    <div>
                      <div className="font-bold">{results[0].subject}</div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {results[0].obtained_marks} / {results[0].total_marks} ({results[0].exam_type})
                      </div>
                    </div>
                    <span className="rounded-xl bg-[var(--brand)] px-3 py-1 text-sm font-bold text-white">
                      {results[0].grade}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm text-[var(--text-secondary)]">No results published yet.</p>
              )}
              <button type="button" onClick={() => setTab('results')} className="btn-secondary mt-4 w-full">
                View All Results
              </button>
            </div>

            {/* Upcoming Deadlines */}
            <div className="card p-5">
              <h2 className="text-base font-bold">Upcoming Deadlines</h2>
              {assignments.filter((a) => a.status === 'open').length === 0 ? (
                <p className="mt-4 text-sm text-[var(--text-secondary)]">No upcoming deadlines.</p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {assignments
                    .filter((a) => a.status === 'open')
                    .slice(0, 3)
                    .map((a) => (
                      <li key={a.id} className="rounded-xl bg-[var(--surface-bg)] p-3 text-xs">
                        <div className="font-bold">{a.title}</div>
                        <div className="mt-0.5 text-[var(--text-secondary)]">
                          {a.subject} • Due {a.due_date}
                        </div>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Quick Actions */}
            <div className="card p-5">
              <h2 className="mb-3 text-base font-bold">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setTab('notes')} className="btn-secondary justify-start">
                  <BookOpen className="h-4 w-4 text-[var(--brand)]" /> Browse Notes
                </button>
                <button type="button" onClick={() => setTab('assignments')} className="btn-secondary justify-start">
                  <ClipboardList className="h-4 w-4 text-[var(--brand)]" /> Assignments
                </button>
                <button type="button" onClick={() => setTab('leaves')} className="btn-secondary justify-start">
                  <Send className="h-4 w-4 text-[var(--brand)]" /> Request Leave
                </button>
                <button type="button" onClick={() => setTab('messages')} className="btn-secondary justify-start">
                  <MessageSquare className="h-4 w-4 text-[var(--brand)]" /> Ask a Teacher
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card p-5">
              <h2 className="mb-3 text-base font-bold">Recent Activity</h2>
              {activities.length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)]">No recent activity.</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {activities.slice(0, 4).map((a) => (
                    <li key={a.id} className="flex items-center justify-between rounded-lg bg-[var(--surface-bg)] px-3 py-2">
                      <span className="font-medium">{a.action}</span>
                      <span className="text-[var(--text-secondary)]">{new Date(a.created_at).toLocaleDateString()}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'profile' && <ProfileView user={user} activities={activities} onUserUpdated={onUserUpdated} />}

      {tab === 'attendance' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">My Attendance</h1>
              <p className="text-sm text-[var(--text-secondary)]">View-only attendance records published by your teachers</p>
            </div>
            <select value={attSem} onChange={(e) => setAttSem(e.target.value)} className="input-field w-auto">
              <option value="All">All Semesters</option>
              {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div tabIndex={0} role="region" aria-label="My Attendance Records" className="table-wrapper">
            <table className="data-table responsive-stack">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Month</th>
                  <th>Semester</th>
                  <th>Present / Total</th>
                  <th>Percentage</th>
                  <th>Teacher</th>
                </tr>
              </thead>
              <tbody>
                {attendance
                  .filter((a) => attSem === 'All' || a.semester === attSem)
                  .map((a) => {
                    const pct = a.total_classes > 0 ? Math.round((a.present_classes / a.total_classes) * 100) : 0;
                    return (
                      <tr key={a.id}>
                        <td data-label="Subject" className="font-semibold">{a.subject}</td>
                        <td data-label="Month">{a.month}</td>
                        <td data-label="Semester">{a.semester}</td>
                        <td data-label="Present / Total">{a.present_classes} / {a.total_classes}</td>
                        <td data-label="Percentage">
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${pct >= 75 ? 'bg-emerald-500/15 text-emerald-600' : 'bg-red-500/15 text-red-600'}`}>
                            {pct}%
                          </span>
                        </td>
                        <td data-label="Teacher">{a.teacher_name}</td>
                      </tr>
                    );
                  })}
                {attendance.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center text-[var(--text-secondary)]">
                      No attendance records uploaded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'results' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">My Results</h1>
              <p className="text-sm text-[var(--text-secondary)]">Overall average: <strong>{avgScore}%</strong></p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => window.print()} className="btn-secondary">
                <Printer className="h-4 w-4" /> Print Report
              </button>
              <button type="button" onClick={exportResultsCSV} className="btn-primary">
                <Download className="h-4 w-4" /> Export CSV
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <select value={resSem} onChange={(e) => setResSem(e.target.value)} className="input-field w-auto">
              <option value="All">All Semesters</option>
              {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={resType} onChange={(e) => setResType(e.target.value)} className="input-field w-auto">
              <option value="All">All Exam Types</option>
              {EXAM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div tabIndex={0} role="region" aria-label="Exam Results" className="table-wrapper">
            <table className="data-table responsive-stack">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Semester</th>
                  <th>Exam Type</th>
                  <th>Marks</th>
                  <th>Grade</th>
                  <th>Published By</th>
                </tr>
              </thead>
              <tbody>
                {results
                  .filter((r) => (resSem === 'All' || r.semester === resSem) && (resType === 'All' || r.exam_type === resType))
                  .map((r) => (
                    <tr key={r.id}>
                      <td data-label="Subject" className="font-semibold">{r.subject}</td>
                      <td data-label="Semester">{r.semester}</td>
                      <td data-label="Exam Type">{r.exam_type}</td>
                      <td data-label="Marks">{r.obtained_marks} / {r.total_marks}</td>
                      <td data-label="Grade">
                        <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand)]">
                          {r.grade}
                        </span>
                      </td>
                      <td data-label="Published By">{r.teacher_name}</td>
                    </tr>
                  ))}
                {results.length === 0 && (
                  <tr><td colSpan={6} className="text-center text-[var(--text-secondary)]">No exam results found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'notes' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">Study Notes</h1>
              <p className="text-sm text-[var(--text-secondary)]">Downloadable lecture notes shared by teachers & admin</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select value={noteSem} onChange={(e) => setNoteSem(e.target.value)} className="input-field w-auto">
                <option value="All">All Semesters</option>
                {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={noteSubj} onChange={(e) => setNoteSubj(e.target.value)} className="input-field w-auto">
                <option value="All">All Subjects</option>
                {noteSubjects.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {notes
              .filter((n) => (noteSem === 'All' || n.semester === noteSem) && (noteSubj === 'All' || n.subject === noteSubj))
              .map((n) => (
                <div key={n.id} className="card flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 font-semibold text-[var(--brand)]">
                        {n.subject}
                      </span>
                      <span>{n.semester}</span>
                    </div>
                    <h3 className="mt-3 text-base font-bold">{n.title}</h3>
                    {n.description && <p className="mt-1 text-xs text-[var(--text-secondary)]">{n.description}</p>}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
                    <span className="text-[var(--text-secondary)]">{n.file_size} • {n.uploaded_by_name}</span>
                    <a
                      href={n.file_url}
                      target="_blank"
                      rel="noreferrer"
                      download={n.file_name}
                      className="btn-primary py-1.5 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" /> Download
                    </a>
                  </div>
                </div>
              ))}
            {notes.length === 0 && (
              <p className="text-sm text-[var(--text-secondary)]">No study notes available yet.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'announcements' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">Announcements</h1>
              <p className="text-sm text-[var(--text-secondary)]">Official notices from teachers and administration</p>
            </div>
            <select value={annSem} onChange={(e) => setAnnSem(e.target.value)} className="input-field w-auto">
              <option value="All">All Semesters</option>
              {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="space-y-3">
            {announcements
              .filter((a) => annSem === 'All' || a.semester === 'All' || a.semester === annSem)
              .map((a) => (
                <div key={a.id} className="card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold">{a.title}</h3>
                    <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-semibold capitalize text-[var(--brand)]">
                      {a.author_role} • {a.semester}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">{a.message}</p>
                  <div className="mt-3 text-xs text-[var(--text-secondary)]">
                    Posted by {a.author_name} • {new Date(a.created_at).toLocaleString()}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {tab === 'assignments' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">Assignments</h1>
              <p className="text-sm text-[var(--text-secondary)]">Track deadlines and submit your work</p>
            </div>
            <div className="flex gap-2">
              <select value={assignSubj} onChange={(e) => setAssignSubj(e.target.value)} className="input-field w-auto">
                <option value="All">All Subjects</option>
                {assignSubjects.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={assignStatus} onChange={(e) => setAssignStatus(e.target.value)} className="input-field w-auto">
                <option value="All">All Status</option>
                <option value="pending">Pending</option>
                <option value="submitted">Submitted</option>
                <option value="graded">Graded</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Total', val: assignments.length },
              { label: 'Submitted', val: assignments.filter((a) => a.my_submission?.status === 'submitted').length },
              { label: 'Graded', val: assignments.filter((a) => a.my_submission?.status === 'graded').length },
              { label: 'Pending', val: assignments.filter((a) => !a.my_submission).length },
            ].map((c) => (
              <div key={c.label} className="card p-4">
                <div className="text-xs text-[var(--text-secondary)]">{c.label}</div>
                <div className="mt-1 text-2xl font-bold">{c.val}</div>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            {assignments
              .filter((a) => {
                const subStatus = a.my_submission?.status ?? 'pending';
                return (
                  (assignSubj === 'All' || a.subject === assignSubj) &&
                  (assignStatus === 'All' || subStatus === assignStatus)
                );
              })
              .map((a) => (
                <div key={a.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold">{a.title}</h3>
                      <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand)]">
                        {a.subject}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">{a.description}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Due: {a.due_date} • Max Marks: {a.max_marks} • By {a.teacher_name}
                    </p>
                    {a.my_submission && (
                      <p className="text-xs font-semibold text-emerald-600">
                        <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />
                        {a.my_submission.status === 'graded'
                          ? `Graded: ${a.my_submission.marks_obtained}/${a.max_marks} — ${a.my_submission.feedback}`
                          : 'Submitted (Awaiting grading)'}
                      </p>
                    )}
                  </div>
                  {a.status === 'open' && !a.my_submission && (
                    <button type="button" onClick={() => setSubmitModal(a)} className="btn-primary">
                      Submit Work
                    </button>
                  )}
                </div>
              ))}
          </div>

          <Modal open={!!submitModal} onClose={() => setSubmitModal(null)} title={`Submit: ${submitModal?.title || ''}`}>
            <form onSubmit={handleAssignmentSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Answer / Notes</label>
                <textarea required rows={4} value={subText} onChange={(e) => setSubText(e.target.value)} className="input-field" placeholder="Write your submission notes or summary..." />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Attachment Name (Optional)</label>
                <input value={subFileName} onChange={(e) => setSubFileName(e.target.value)} placeholder="Assignment_Report.pdf" className="input-field" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Attachment / Drive Link (Optional)</label>
                <input value={subFileUrl} onChange={(e) => setSubFileUrl(e.target.value)} placeholder="https://..." className="input-field" />
              </div>
              <button type="submit" className="btn-primary w-full">Submit Assignment</button>
            </form>
          </Modal>
        </div>
      )}

      {tab === 'calendar' && <CalendarView events={calendar} canEdit={false} onRefresh={loadAll} />}
      {tab === 'timetable' && <TimetableView slots={timetable} canEdit={false} onRefresh={loadAll} />}

      {tab === 'leaves' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">Leave Requests</h1>
              <p className="text-sm text-[var(--text-secondary)]">Apply for academic leave and track teacher approvals</p>
            </div>
            <button type="button" onClick={() => setLeaveModal(true)} className="btn-primary">
              <Plus className="h-4 w-4" /> New Request
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            {[
              { label: 'Total', val: leaves.length },
              { label: 'Pending', val: leaves.filter((l) => l.status === 'pending').length },
              { label: 'Approved', val: leaves.filter((l) => l.status === 'approved').length },
              { label: 'Rejected', val: leaves.filter((l) => l.status === 'rejected').length },
            ].map((c) => (
              <div key={c.label} className="card p-4">
                <div className="text-xs text-[var(--text-secondary)]">{c.label}</div>
                <div className="mt-1 text-2xl font-bold">{c.val}</div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            {['All', 'pending', 'approved', 'rejected'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setLeaveTab(s)}
                className={leaveTab === s ? 'btn-primary py-1.5 text-xs capitalize' : 'btn-secondary py-1.5 text-xs capitalize'}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {leaves
              .filter((l) => leaveTab === 'All' || l.status === leaveTab)
              .map((l) => (
                <div key={l.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <div className="text-sm font-bold">{l.from_date} → {l.to_date}</div>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{l.reason}</p>
                    {l.review_note && (
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Review ({l.reviewed_by_name}): {l.review_note}
                      </p>
                    )}
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                      l.status === 'approved'
                        ? 'bg-emerald-500/15 text-emerald-600'
                        : l.status === 'rejected'
                          ? 'bg-red-500/15 text-red-600'
                          : 'bg-amber-500/15 text-amber-600'
                    }`}
                  >
                    {l.status}
                  </span>
                </div>
              ))}
          </div>

          <Modal open={leaveModal} onClose={() => setLeaveModal(false)} title="New Leave Request">
            <form onSubmit={handleLeaveSubmit} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">From Date</label>
                  <input type="date" required value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">To Date</label>
                  <input type="date" required value={toDate} onChange={(e) => setToDate(e.target.value)} className="input-field" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Reason</label>
                <textarea required rows={3} value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)} placeholder="Explain your reason for leave..." className="input-field" />
              </div>
              <button type="submit" className="btn-primary w-full">Submit Request</button>
            </form>
          </Modal>
        </div>
      )}

      {tab === 'messages' && (
        <MessagesView currentUser={user} contacts={contacts} messages={messages} onRefresh={loadAll} />
      )}

      {tab === 'fees' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">Fee Tracker</h1>
              <p className="text-sm text-[var(--text-secondary)]">View your semester fee structure and payment status</p>
            </div>
            <div className="flex gap-2">
              <select value={feeSem} onChange={(e) => setFeeSem(e.target.value)} className="input-field w-auto">
                <option value="All">All Semesters</option>
                {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={feeType} onChange={(e) => setFeeType(e.target.value)} className="input-field w-auto">
                <option value="All">All Types</option>
                {FEE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card p-5">
              <div className="text-xs text-[var(--text-secondary)]">Total Fees</div>
              <div className="mt-1 text-2xl font-bold">₹{totalFees.toLocaleString()}</div>
            </div>
            <div className="card p-5">
              <div className="text-xs text-[var(--text-secondary)]">Total Paid</div>
              <div className="mt-1 text-2xl font-bold text-emerald-600">₹{totalPaid.toLocaleString()}</div>
            </div>
            <div className="card p-5">
              <div className="text-xs text-[var(--text-secondary)]">Outstanding</div>
              <div className="mt-1 text-2xl font-bold text-amber-600">₹{outstanding.toLocaleString()}</div>
            </div>
          </div>

          <div tabIndex={0} role="region" aria-label="My Fee Records" className="table-wrapper">
            <table className="data-table responsive-stack">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Semester</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {feeRecords
                  .filter((f) => (feeSem === 'All' || f.semester === feeSem) && (feeType === 'All' || f.fee_type === feeType))
                  .map((f) => (
                    <tr key={f.id}>
                      <td data-label="Title" className="font-semibold">{f.title}</td>
                      <td data-label="Type">{f.fee_type}</td>
                      <td data-label="Semester">{f.semester}</td>
                      <td data-label="Total">₹{Number(f.total_amount).toLocaleString()}</td>
                      <td data-label="Paid">₹{Number(f.paid_amount).toLocaleString()}</td>
                      <td data-label="Due Date">{f.due_date || '—'}</td>
                      <td data-label="Status">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                            f.status === 'paid'
                              ? 'bg-emerald-500/15 text-emerald-600'
                              : f.status === 'partial'
                                ? 'bg-amber-500/15 text-amber-600'
                                : 'bg-red-500/15 text-red-600'
                          }`}
                        >
                          {f.status}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="card p-5">
            <h2 className="mb-3 text-base font-bold">College Fee Structure</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {feeStructures.map((fs) => (
                <div key={fs.id} className="rounded-xl bg-[var(--surface-bg)] p-3.5 text-xs">
                  <div className="font-bold">{fs.title}</div>
                  <div className="mt-0.5 text-[var(--text-secondary)]">{fs.branch} • {fs.semester} • {fs.fee_type}</div>
                  <div className="mt-2 text-base font-extrabold text-[var(--brand)]">₹{Number(fs.amount).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
