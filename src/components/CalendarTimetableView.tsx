import React, { useState } from 'react';
import { Calendar as CalIcon, ChevronLeft, ChevronRight, Clock, Plus, Trash2 } from 'lucide-react';
import { api, BRANCHES, DAYS, SEMESTERS } from '../lib/api';
import { CalendarEvent, TimetableSlot } from '../types';
import { Modal } from './Modal';

const EVENT_COLORS: Record<string, string> = {
  exam: 'bg-red-500/15 text-red-600 dark:text-red-400',
  holiday: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  event: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
  deadline: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  general: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
};

export function CalendarView({
  events,
  canEdit,
  onRefresh,
}: {
  events: CalendarEvent[];
  canEdit: boolean;
  onRefresh: () => void;
}) {
  const [cursor, setCursor] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [eventType, setEventType] = useState<'exam' | 'holiday' | 'event' | 'deadline' | 'general'>('event');
  const [saving, setSaving] = useState(false);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = Array(firstDay).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const toISO = (day: number) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const dayEvents = events.filter((e) => e.event_date === selectedDate);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api('/api/calendar', {
        method: 'POST',
        body: JSON.stringify({ title, description, event_date: eventDate, event_type: eventType }),
      });
      setTitle('');
      setDescription('');
      setModalOpen(false);
      onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await api(`/api/calendar/${id}`, { method: 'DELETE' });
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Academic Calendar</h1>
          <p className="text-sm text-[var(--text-secondary)]">Exams, holidays, deadlines, and campus events</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const now = new Date();
              setCursor(now);
              setSelectedDate(now.toISOString().slice(0, 10));
            }}
            className="btn-secondary"
          >
            Today
          </button>
          {canEdit && (
            <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4" />
              Add Event
            </button>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(EVENT_COLORS).map(([type, cls]) => (
          <span key={type} className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${cls}`}>
            {type}
          </span>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold">
              {cursor.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setCursor(new Date(year, month - 1, 1))}
                className="rounded-lg p-1.5 hover:bg-[var(--surface-muted)]"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setCursor(new Date(year, month + 1, 1))}
                className="rounded-lg p-1.5 hover:bg-[var(--surface-muted)]"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-[var(--text-secondary)]">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((day, idx) => {
              if (!day) return <div key={idx} className="h-16 rounded-lg" />;
              const iso = toISO(day);
              const evs = events.filter((e) => e.event_date === iso);
              const isSelected = iso === selectedDate;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={`flex h-16 flex-col items-start justify-between rounded-xl border p-1.5 text-left transition ${
                    isSelected
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)]'
                      : 'border-[var(--border-subtle)] hover:bg-[var(--surface-muted)]'
                  }`}
                >
                  <span className="text-xs font-semibold">{day}</span>
                  <div className="flex w-full flex-wrap gap-0.5">
                    {evs.slice(0, 2).map((ev) => (
                      <span
                        key={ev.id}
                        className={`block w-full truncate rounded px-1 text-[9px] font-medium ${EVENT_COLORS[ev.event_type]}`}
                      >
                        {ev.title}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
            <CalIcon className="h-4 w-4 text-[var(--brand)]" />
            Events on {selectedDate}
          </h2>
          {dayEvents.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">No events scheduled for this date.</p>
          ) : (
            <ul className="space-y-3">
              {dayEvents.map((ev) => (
                <li key={ev.id} className="rounded-xl border border-[var(--border-subtle)] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${EVENT_COLORS[ev.event_type]}`}>
                        {ev.event_type}
                      </span>
                      <h3 className="mt-1 text-sm font-bold">{ev.title}</h3>
                      {ev.description && (
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{ev.description}</p>
                      )}
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => handleDelete(ev.id)}
                        aria-label="Delete event"
                        className="rounded-lg p-1 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Calendar Event">
        <form onSubmit={handleAdd} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Title</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Date</label>
              <input type="date" required value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Event Type</label>
              <select value={eventType} onChange={(e) => setEventType(e.target.value as any)} className="input-field">
                <option value="event">Event</option>
                <option value="exam">Exam</option>
                <option value="holiday">Holiday</option>
                <option value="deadline">Deadline</option>
                <option value="general">General</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Description</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="input-field" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? 'Saving...' : 'Add Event'}
          </button>
        </form>
      </Modal>
    </div>
  );
}

export function TimetableView({
  slots,
  canEdit,
  onRefresh,
}: {
  slots: TimetableSlot[];
  canEdit: boolean;
  onRefresh: () => void;
}) {
  const [semesterFilter, setSemesterFilter] = useState('All');
  const [dayFilter, setDayFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [dayOfWeek, setDayOfWeek] = useState('Monday');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [subject, setSubject] = useState('');
  const [room, setRoom] = useState('');
  const [branch, setBranch] = useState('Computer Science');
  const [semester, setSemester] = useState('Sem 7');

  const filtered = slots.filter(
    (s) =>
      (semesterFilter === 'All' || s.semester === semesterFilter) &&
      (dayFilter === 'All' || s.day_of_week === dayFilter)
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/api/timetable', {
      method: 'POST',
      body: JSON.stringify({ day_of_week: dayOfWeek, start_time: startTime, end_time: endTime, subject, room, branch, semester }),
    });
    setSubject('');
    setRoom('');
    setModalOpen(false);
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    await api(`/api/timetable/${id}`, { method: 'DELETE' });
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Timetable</h1>
          <p className="text-sm text-[var(--text-secondary)]">Weekly class schedule (Monday–Saturday)</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={semesterFilter} onChange={(e) => setSemesterFilter(e.target.value)} className="input-field w-auto">
            <option value="All">All Semesters</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={dayFilter} onChange={(e) => setDayFilter(e.target.value)} className="input-field w-auto">
            <option value="All">All Days</option>
            {DAYS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          {canEdit && (
            <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4" />
              Add Slot
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {DAYS.filter((d) => dayFilter === 'All' || d === dayFilter).map((day) => {
          const daySlots = filtered.filter((s) => s.day_of_week === day);
          return (
            <div key={day} className="card p-4">
              <h2 className="mb-3 border-b border-[var(--border-subtle)] pb-2 text-sm font-bold">{day}</h2>
              {daySlots.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">No classes scheduled.</p>
              ) : (
                <ul className="space-y-2.5">
                  {daySlots.map((slot) => (
                    <li key={slot.id} className="rounded-xl bg-[var(--surface-bg)] p-3 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1 font-semibold text-[var(--brand)]">
                            <Clock className="h-3.5 w-3.5" />
                            {slot.start_time} – {slot.end_time}
                          </div>
                          <div className="mt-1 text-sm font-bold">{slot.subject}</div>
                          <div className="mt-0.5 text-[var(--text-secondary)]">
                            {slot.teacher_name} • {slot.semester} {slot.room ? `• Room ${slot.room}` : ''}
                          </div>
                        </div>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => handleDelete(slot.id)}
                            aria-label="Delete slot"
                            className="rounded p-1 text-red-500 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Timetable Slot">
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Day</label>
              <select value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value)} className="input-field">
                {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Start</label>
              <input type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">End</label>
              <input type="time" required value={endTime} onChange={(e) => setEndTime(e.target.value)} className="input-field" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Subject</label>
              <input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Computer Networks" className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Room</label>
              <input value={room} onChange={(e) => setRoom(e.target.value)} placeholder="CS-301" className="input-field" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Branch</label>
              <select value={branch} onChange={(e) => setBranch(e.target.value)} className="input-field">
                {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Semester</label>
              <select value={semester} onChange={(e) => setSemester(e.target.value)} className="input-field">
                {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="btn-primary w-full">Save Slot</button>
        </form>
      </Modal>
    </div>
  );
}
