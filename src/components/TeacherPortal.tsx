import React, { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  Calendar,
  CalendarCheck,
  Check,
  ClipboardList,
  Clock,
  Download,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  Upload,
  User as UserIcon,
  X,
} from 'lucide-react';
import { api, BRANCHES, EXAM_TYPES, SEMESTERS } from '../lib/api';
import {
  ActivityLog,
  AnnouncementRecord,
  AssignmentRecord,
  AssignmentSubmission,
  AttendanceRecord,
  CalendarEvent,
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

interface TeacherPortalProps {
  user: User;
  onUserUpdated: (user: User) => void;
  onLogout: () => void;
}

export function TeacherPortal({ user, onUserUpdated, onLogout }: TeacherPortalProps) {
  const [tab, setTab] = useState('dashboard');
  const [students, setStudents] = useState<User[]>([]);
  const [contacts, setContacts] = useState<User[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [results, setResults] = useState<ResultRecord[]>([]);
  const [notes, setNotes] = useState<NoteRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [calendar, setCalendar] = useState<CalendarEvent[]>([]);
  const [timetable, setTimetable] = useState<TimetableSlot[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  // Attendance form
  const [attSem, setAttSem] = useState(user.semester || 'Sem 7');
  const [attStudentId, setAttStudentId] = useState('');
  const [attSubject, setAttSubject] = useState(user.subject || '');
  const [attMonth, setAttMonth] = useState('November 2026');
  const [attTotal, setAttTotal] = useState('30');
  const [attPresent, setAttPresent] = useState('26');

  // Result form
  const [resSem, setResSem] = useState(user.semester || 'Sem 7');
  const [resStudentId, setResStudentId] = useState('');
  const [resExamType, setResExamType] = useState('Mid-Term');
  const [resSubject, setResSubject] = useState(user.subject || '');
  const [resTotal, setResTotal] = useState('100');
  const [resObtained, setResObtained] = useState('');

  // Notes form
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSem, setNoteSem] = useState(user.semester || 'Sem 7');
  const [noteSubj, setNoteSubj] = useState(user.subject || '');
  const [noteDesc, setNoteDesc] = useState('');
  const [noteFile, setNoteFile] = useState<File | null>(null);
  const [noteUrl, setNoteUrl] = useState('');

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annSem, setAnnSem] = useState('All');
  const [annMsg, setAnnMsg] = useState('');

  // Assignment modal & submissions modal
  const [assignModal, setAssignModal] = useState(false);
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDesc, setAsgDesc] = useState('');
  const [asgSubj, setAsgSubj] = useState(user.subject || '');
  const [asgSem, setAsgSem] = useState(user.semester || 'Sem 7');
  const [asgDue, setAsgDue] = useState('');
  const [asgMax, setAsgMax] = useState('100');
  const [viewAssign, setViewAssign] = useState<AssignmentRecord | null>(null);

  const loadAll = async () => {
    const [usr, att, res, nt, ann, asg, cal, tt, lv, msg, act] = await Promise.all([
      api<User[]>('/api/users'),
      api<AttendanceRecord[]>('/api/attendance'),
      api<ResultRecord[]>('/api/results'),
      api<NoteRecord[]>('/api/notes'),
      api<AnnouncementRecord[]>('/api/announcements'),
      api<AssignmentRecord[]>('/api/assignments'),
      api<CalendarEvent[]>('/api/calendar'),
      api<TimetableSlot[]>('/api/timetable'),
      api<LeaveRequest[]>('/api/leaves'),
      api<MessageRecord[]>('/api/messages'),
      api<ActivityLog[]>('/api/activity'),
    ]);
    const studs = usr.filter((u) => u.role === 'student');
    setStudents(studs);
    setContacts(usr);
    if (!attStudentId && studs[0]) setAttStudentId(studs[0].id);
    if (!resStudentId && studs[0]) setResStudentId(studs[0].id);
    setAttendance(att);
    setResults(res);
    setNotes(nt);
    setAnnouncements(ann);
    setAssignments(asg);
    setCalendar(cal);
    setTimetable(tt);
    setLeaves(lv);
    setMessages(msg);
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
    { id: 'leaves', label: 'Leave Requests', icon: <Send className="h-4 w-4" />, section: 'TOOLS', badge: leaves.filter((l) => l.status === 'pending').length },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="h-4 w-4" />, section: 'TOOLS' },
  ];

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todaysClasses = timetable.filter((t) => t.day_of_week === todayName);

  const handleAddAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/api/attendance', {
      method: 'POST',
      body: JSON.stringify({
        student_id: attStudentId,
        semester: attSem,
        subject: attSubject,
        month: attMonth,
        total_classes: Number(attTotal),
        present_classes: Number(attPresent),
      }),
    });
    loadAll();
  };

  const handleAddResult = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/api/results', {
      method: 'POST',
      body: JSON.stringify({
        student_id: resStudentId,
        semester: resSem,
        exam_type: resExamType,
        subject: resSubject,
        total_marks: Number(resTotal),
        obtained_marks: Number(resObtained),
      }),
    });
    setResObtained('');
    loadAll();
  };

  const handleUploadNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', noteTitle);
    formData.append('semester', noteSem);
    formData.append('subject', noteSubj);
    formData.append('description', noteDesc);
    formData.append('branch', user.branch || 'Computer Science');
    if (noteFile) formData.append('file', noteFile);
    else formData.append('external_url', noteUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf');

    await api('/api/notes', { method: 'POST', body: formData });
    setNoteTitle('');
    setNoteDesc('');
    setNoteFile(null);
    setNoteUrl('');
    loadAll();
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/api/announcements', {
      method: 'POST',
      body: JSON.stringify({ title: annTitle, semester: annSem, message: annMsg, branch: user.branch || 'All' }),
    });
    setAnnTitle('');
    setAnnMsg('');
    loadAll();
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/api/assignments', {
      method: 'POST',
      body: JSON.stringify({
        title: asgTitle,
        description: asgDesc,
        subject: asgSubj,
        semester: asgSem,
        branch: user.branch || BRANCHES[0],
        due_date: asgDue,
        max_marks: Number(asgMax),
      }),
    });
    setAssignModal(false);
    setAsgTitle('');
    setAsgDesc('');
    loadAll();
  };

  const handleGradeSubmission = async (sub: AssignmentSubmission, marks: string, feedback: string) => {
    await api(`/api/submissions/${sub.id}/grade`, {
      method: 'PATCH',
      body: JSON.stringify({ marks_obtained: Number(marks), feedback }),
    });
    await loadAll();
    setViewAssign(null);
  };

  const handleLeaveAction = async (id: string, status: 'approved' | 'rejected') => {
    const note = window.prompt(`Optional note for ${status} leave:`) || '';
    await api(`/api/leaves/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, review_note: note }),
    });
    loadAll();
  };

  const exportCSV = (filename: string, headers: string[], rows: string[][]) => {
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      user={user}
      navItems={navItems}
      activeTab={tab}
      onSelectTab={setTab}
      onLogout={onLogout}
      notificationsCount={leaves.filter((l) => l.status === 'pending').length}
    >
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <p className="eyebrow">FACULTY WORKSPACE</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight">{user.full_name}</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-mono-meta text-xs text-[var(--text-secondary)]">
                {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </span>
              <div className="border-l border-[var(--border-subtle)] pl-4">
                <div className="eyebrow">TODAY&apos;S CLASSES</div>
                <div className="font-mono-meta text-lg font-bold text-[var(--brand)]">{todaysClasses.length}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 divide-y border-y border-[var(--border-subtle)] bg-[var(--surface-card)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {[
              { label: 'ATTENDANCE', val: attendance.length, go: 'attendance' },
              { label: 'RESULTS', val: results.length, go: 'results' },
              { label: 'NOTES', val: notes.length, go: 'notes' },
              { label: 'UPDATES', val: announcements.length, go: 'announcements' },
            ].map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setTab(s.go)}
                className="interactive-press p-4 text-left transition-colors hover:bg-[var(--surface-muted)] sm:p-5"
              >
                <div className="eyebrow">{s.label}</div>
                <div className="font-mono-meta mt-1.5 text-2xl font-bold">{s.val}</div>
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card p-5">
              <h2 className="mb-3 text-base font-bold">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setTab('attendance')} className="btn-secondary justify-start">Take Attendance</button>
                <button type="button" onClick={() => setTab('results')} className="btn-secondary justify-start">Publish Results</button>
                <button type="button" onClick={() => setTab('notes')} className="btn-secondary justify-start">Upload Notes</button>
                <button type="button" onClick={() => setTab('announcements')} className="btn-secondary justify-start">Post Announcement</button>
              </div>
            </div>
            <div className="card p-5">
              <h2 className="mb-3 text-base font-bold">Pending Leave Requests ({leaves.filter((l) => l.status === 'pending').length})</h2>
              {leaves.filter((l) => l.status === 'pending').length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)]">All leave requests reviewed.</p>
              ) : (
                <button type="button" onClick={() => setTab('leaves')} className="btn-primary">
                  Review Leave Requests
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'profile' && <ProfileView user={user} activities={activities} onUserUpdated={onUserUpdated} />}

      {tab === 'attendance' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">Attendance Management</h1>
              <p className="text-sm text-[var(--text-secondary)]">Record attendance for registered students</p>
            </div>
            <button
              type="button"
              onClick={() =>
                exportCSV(
                  'attendance.csv',
                  ['Student', 'Subject', 'Semester', 'Month', 'Present', 'Total'],
                  attendance.map((a) => [a.student_name, a.subject, a.semester, a.month, String(a.present_classes), String(a.total_classes)])
                )
              }
              className="btn-secondary"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
          </div>

          <form onSubmit={handleAddAttendance} className="card grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-6">
            <select value={attSem} onChange={(e) => setAttSem(e.target.value)} className="input-field">
              {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select required value={attStudentId} onChange={(e) => setAttStudentId(e.target.value)} className="input-field">
              <option value="">Select Student</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.full_name} ({s.roll_no || s.email})</option>)}
            </select>
            <input required value={attSubject} onChange={(e) => setAttSubject(e.target.value)} placeholder="Subject" className="input-field" />
            <input required value={attMonth} onChange={(e) => setAttMonth(e.target.value)} placeholder="Month" className="input-field" />
            <div className="flex gap-2">
              <input type="number" required value={attPresent} onChange={(e) => setAttPresent(e.target.value)} placeholder="Present" className="input-field" />
              <input type="number" required value={attTotal} onChange={(e) => setAttTotal(e.target.value)} placeholder="Total" className="input-field" />
            </div>
            <button type="submit" className="btn-primary">Save</button>
          </form>

          <div tabIndex={0} role="region" aria-label="Attendance Records" className="table-wrapper">
            <table className="data-table responsive-stack">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Subject</th>
                  <th>Semester</th>
                  <th>Month</th>
                  <th>Present / Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((a) => (
                  <tr key={a.id}>
                    <td data-label="Student" className="font-semibold">{a.student_name}</td>
                    <td data-label="Subject">{a.subject}</td>
                    <td data-label="Semester">{a.semester}</td>
                    <td data-label="Month">{a.month}</td>
                    <td data-label="Present / Total">{a.present_classes} / {a.total_classes}</td>
                    <td data-label="Action">
                      <button
                        type="button"
                        onClick={async () => { await api(`/api/attendance/${a.id}`, { method: 'DELETE' }); loadAll(); }}
                        className="rounded p-1.5 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'results' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">Result Management</h1>
              <p className="text-sm text-[var(--text-secondary)]">Publish exam marks and auto-computed grades</p>
            </div>
            <button
              type="button"
              onClick={() =>
                exportCSV(
                  'results.csv',
                  ['Student', 'Subject', 'Semester', 'Exam', 'Obtained', 'Total', 'Grade'],
                  results.map((r) => [r.student_name, r.subject, r.semester, r.exam_type, String(r.obtained_marks), String(r.total_marks), r.grade])
                )
              }
              className="btn-secondary"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
          </div>

          <form onSubmit={handleAddResult} className="card grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-6">
            <select value={resSem} onChange={(e) => setResSem(e.target.value)} className="input-field">
              {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select required value={resStudentId} onChange={(e) => setResStudentId(e.target.value)} className="input-field">
              <option value="">Select Student</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}
            </select>
            <select value={resExamType} onChange={(e) => setResExamType(e.target.value)} className="input-field">
              {EXAM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input required value={resSubject} onChange={(e) => setResSubject(e.target.value)} placeholder="Subject" className="input-field" />
            <div className="flex gap-2">
              <input type="number" required value={resObtained} onChange={(e) => setResObtained(e.target.value)} placeholder="Obtained" className="input-field" />
              <input type="number" required value={resTotal} onChange={(e) => setResTotal(e.target.value)} placeholder="Total" className="input-field" />
            </div>
            <button type="submit" className="btn-primary">Publish</button>
          </form>

          <div tabIndex={0} role="region" aria-label="Published Results" className="table-wrapper">
            <table className="data-table responsive-stack">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Subject</th>
                  <th>Exam</th>
                  <th>Marks</th>
                  <th>Grade</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id}>
                    <td data-label="Student" className="font-semibold">{r.student_name}</td>
                    <td data-label="Subject">{r.subject}</td>
                    <td data-label="Exam">{r.exam_type}</td>
                    <td data-label="Marks">{r.obtained_marks} / {r.total_marks}</td>
                    <td data-label="Grade">
                      <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand)]">
                        {r.grade}
                      </span>
                    </td>
                    <td data-label="Action">
                      <button
                        type="button"
                        onClick={async () => { await api(`/api/results/${r.id}`, { method: 'DELETE' }); loadAll(); }}
                        className="rounded p-1.5 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'notes' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Notes Management</h1>
          <form onSubmit={handleUploadNote} className="card grid gap-3 p-5 sm:grid-cols-2">
            <input required value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="Note Title" className="input-field" />
            <input required value={noteSubj} onChange={(e) => setNoteSubj(e.target.value)} placeholder="Subject" className="input-field" />
            <select value={noteSem} onChange={(e) => setNoteSem(e.target.value)} className="input-field">
              {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input type="file" onChange={(e) => setNoteFile(e.target.files?.[0] || null)} className="input-field" />
            <input value={noteUrl} onChange={(e) => setNoteUrl(e.target.value)} placeholder="Or paste PDF/resource URL (optional)" className="input-field sm:col-span-2" />
            <textarea value={noteDesc} onChange={(e) => setNoteDesc(e.target.value)} placeholder="Description (optional)" className="input-field sm:col-span-2" />
            <button type="submit" className="btn-primary sm:col-span-2">
              <Upload className="h-4 w-4" /> Upload Note
            </button>
          </form>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {notes.map((n) => (
              <div key={n.id} className="card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand)]">{n.subject}</span>
                    <button
                      type="button"
                      onClick={async () => { await api(`/api/notes/${n.id}`, { method: 'DELETE' }); loadAll(); }}
                      className="rounded p-1 text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <h3 className="mt-2 font-bold">{n.title}</h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{n.description}</p>
                </div>
                <div className="mt-3 text-xs text-[var(--text-secondary)]">{n.semester} • {n.file_size}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'announcements' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Announcements</h1>
          <form onSubmit={handlePostAnnouncement} className="card space-y-3 p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <input required value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Announcement Title" className="input-field" />
              <select value={annSem} onChange={(e) => setAnnSem(e.target.value)} className="input-field">
                <option value="All">All Semesters</option>
                {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <textarea required rows={3} value={annMsg} onChange={(e) => setAnnMsg(e.target.value)} placeholder="Write announcement message..." className="input-field" />
            <button type="submit" className="btn-primary">Post Announcement</button>
          </form>

          <div className="space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className="card flex items-start justify-between gap-4 p-5">
                <div>
                  <h3 className="font-bold">{a.title}</h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{a.message}</p>
                  <p className="mt-2 text-xs text-[var(--text-secondary)]">{a.semester} • {a.author_name}</p>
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

      {tab === 'assignments' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold">Assignments</h1>
            <button type="button" onClick={() => setAssignModal(true)} className="btn-primary">
              <Plus className="h-4 w-4" /> Create Assignment
            </button>
          </div>

          <div className="space-y-3">
            {assignments.map((a) => (
              <div key={a.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <h3 className="font-bold">{a.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)]">{a.description}</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {a.subject} • {a.semester} • Due {a.due_date} • Submissions: {a.submission_count}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setViewAssign(a)} className="btn-secondary">
                    View ({a.submission_count})
                  </button>
                  <button
                    type="button"
                    onClick={async () => { await api(`/api/assignments/${a.id}`, { method: 'DELETE' }); loadAll(); }}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Modal open={assignModal} onClose={() => setAssignModal(false)} title="Create Assignment">
            <form onSubmit={handleCreateAssignment} className="space-y-3">
              <input required value={asgTitle} onChange={(e) => setAsgTitle(e.target.value)} placeholder="Assignment Title" className="input-field" />
              <div className="grid gap-3 sm:grid-cols-2">
                <input required value={asgSubj} onChange={(e) => setAsgSubj(e.target.value)} placeholder="Subject" className="input-field" />
                <select value={asgSem} onChange={(e) => setAsgSem(e.target.value)} className="input-field">
                  {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input type="date" required value={asgDue} onChange={(e) => setAsgDue(e.target.value)} className="input-field" />
                <input type="number" required value={asgMax} onChange={(e) => setAsgMax(e.target.value)} placeholder="Max Marks" className="input-field" />
              </div>
              <textarea rows={3} value={asgDesc} onChange={(e) => setAsgDesc(e.target.value)} placeholder="Instructions" className="input-field" />
              <button type="submit" className="btn-primary w-full">Create Assignment</button>
            </form>
          </Modal>

          <Modal open={!!viewAssign} onClose={() => setViewAssign(null)} title={`Submissions: ${viewAssign?.title || ''}`}>
            <div className="space-y-3">
              {(viewAssign?.submissions || []).length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)]">No student submissions yet.</p>
              ) : (
                (viewAssign?.submissions || []).map((s) => (
                  <div key={s.id} className="rounded-xl border border-[var(--border-subtle)] p-3 text-xs">
                    <div className="font-bold">{s.student_name} ({s.student_email})</div>
                    <p className="mt-1 text-[var(--text-secondary)]">{s.submission_text}</p>
                    {s.file_url && (
                      <a href={s.file_url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[var(--brand)] underline">
                        {s.file_name || 'View Attachment'}
                      </a>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <span>Status: <strong>{s.status}</strong> {s.marks_obtained !== null ? `(${s.marks_obtained}/${viewAssign?.max_marks})` : ''}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const m = window.prompt(`Enter marks (out of ${viewAssign?.max_marks}):`, String(s.marks_obtained ?? ''));
                          if (m === null) return;
                          const fb = window.prompt('Feedback (optional):', s.feedback || '') || '';
                          handleGradeSubmission(s, m, fb);
                        }}
                        className="btn-primary py-1 text-xs"
                      >
                        Grade
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Modal>
        </div>
      )}

      {tab === 'calendar' && <CalendarView events={calendar} canEdit={true} onRefresh={loadAll} />}
      {tab === 'timetable' && <TimetableView slots={timetable} canEdit={true} onRefresh={loadAll} />}

      {tab === 'leaves' && (
        <div className="space-y-4">
          <h1 className="text-2xl font-bold">Student Leave Requests</h1>
          <div className="space-y-3">
            {leaves.map((l) => (
              <div key={l.id} className="card flex flex-wrap items-center justify-between gap-4 p-4">
                <div>
                  <div className="font-bold">{l.student_name} <span className="text-xs font-normal text-[var(--text-secondary)]">({l.branch} • {l.semester})</span></div>
                  <div className="text-xs font-semibold text-[var(--brand)]">{l.from_date} → {l.to_date}</div>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{l.reason}</p>
                </div>
                <div className="flex items-center gap-2">
                  {l.status === 'pending' ? (
                    <>
                      <button type="button" onClick={() => handleLeaveAction(l.id, 'approved')} className="btn-primary py-1.5 text-xs">
                        <Check className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button type="button" onClick={() => handleLeaveAction(l.id, 'rejected')} className="btn-secondary py-1.5 text-xs text-red-600">
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  ) : (
                    <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-bold capitalize">
                      {l.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'messages' && (
        <MessagesView currentUser={user} contacts={contacts} messages={messages} onRefresh={loadAll} />
      )}
    </AppShell>
  );
}
