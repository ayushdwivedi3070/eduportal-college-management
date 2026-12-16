-- EduPortal: Complete College Management System Schema for Supabase
-- Run this SQL once in your Supabase Dashboard -> SQL Editor

create extension if not exists "pgcrypto";

-- 1. Departments
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  code text not null unique,
  head_name text default '',
  description text default '',
  created_at timestamptz not null default now()
);

-- 2. College Allowlist (Pre-approved emails by Admin)
create table if not exists public.allowed_emails (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  role text not null check (role in ('student', 'teacher')),
  branch text default '',
  semester text default '',
  roll_no text default '',
  subject text default '',
  added_by text default 'Admin',
  created_at timestamptz not null default now()
);

-- 3. Users (Students, Teachers, Admin)
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  auth_id uuid,
  email text not null unique,
  full_name text not null,
  role text not null check (role in ('student', 'teacher', 'admin')),
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected')),
  branch text default '',
  semester text default '',
  roll_no text default '',
  subject text default '',
  phone text default '',
  avatar_url text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Attendance
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.users(id) on delete cascade,
  student_name text not null,
  student_email text not null,
  teacher_id uuid references public.users(id) on delete set null,
  teacher_name text not null,
  branch text not null,
  semester text not null,
  subject text not null,
  month text not null,
  total_classes integer not null default 0,
  present_classes integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Exam Results
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.users(id) on delete cascade,
  student_name text not null,
  student_email text not null,
  teacher_id uuid references public.users(id) on delete set null,
  teacher_name text not null,
  branch text not null,
  semester text not null,
  exam_type text not null,
  subject text not null,
  total_marks numeric not null default 100,
  obtained_marks numeric not null default 0,
  grade text not null default 'B',
  created_at timestamptz not null default now()
);

-- 6. Study Notes
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  branch text not null,
  semester text not null,
  subject text not null,
  file_name text not null,
  file_size text default '0 KB',
  file_url text not null,
  uploaded_by uuid references public.users(id) on delete set null,
  uploaded_by_name text not null,
  created_at timestamptz not null default now()
);

-- 7. Announcements
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  branch text default 'All',
  semester text default 'All',
  author_id uuid references public.users(id) on delete set null,
  author_name text not null,
  author_role text not null default 'teacher',
  created_at timestamptz not null default now()
);

-- 8. Assignments
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  branch text not null,
  semester text not null,
  subject text not null,
  due_date date not null,
  max_marks integer not null default 100,
  status text not null default 'open' check (status in ('open', 'closed')),
  teacher_id uuid references public.users(id) on delete set null,
  teacher_name text not null,
  created_at timestamptz not null default now()
);

-- 9. Assignment Submissions
create table if not exists public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.users(id) on delete cascade,
  student_name text not null,
  student_email text not null,
  submission_text text default '',
  file_name text default '',
  file_url text default '',
  marks_obtained integer,
  feedback text default '',
  status text not null default 'submitted' check (status in ('submitted', 'graded')),
  submitted_at timestamptz not null default now(),
  unique (assignment_id, student_id)
);

-- 10. Academic Calendar Events
create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  event_date date not null,
  event_type text not null default 'event' check (event_type in ('exam', 'holiday', 'event', 'deadline', 'general')),
  branch text default 'All',
  semester text default 'All',
  created_by uuid references public.users(id) on delete set null,
  created_by_name text not null,
  created_at timestamptz not null default now()
);

-- 11. Timetable Slots
create table if not exists public.timetable_slots (
  id uuid primary key default gen_random_uuid(),
  day_of_week text not null check (day_of_week in ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday')),
  start_time text not null,
  end_time text not null,
  subject text not null,
  room text default '',
  branch text not null,
  semester text not null,
  teacher_id uuid references public.users(id) on delete set null,
  teacher_name text not null,
  created_at timestamptz not null default now()
);

-- 12. Leave Requests
create table if not exists public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  student_name text not null,
  student_email text not null,
  branch text not null,
  semester text not null,
  from_date date not null,
  to_date date not null,
  reason text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.users(id) on delete set null,
  reviewed_by_name text default '',
  review_note text default '',
  created_at timestamptz not null default now()
);

-- 13. Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.users(id) on delete cascade,
  sender_name text not null,
  sender_role text not null,
  receiver_id uuid not null references public.users(id) on delete cascade,
  receiver_name text not null,
  receiver_role text not null,
  content text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 14. Fee Structures (managed by Admin)
create table if not exists public.fee_structures (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  branch text not null,
  semester text not null,
  fee_type text not null,
  amount numeric not null default 0,
  due_date date,
  description text default '',
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 15. Student Fee Records
create table if not exists public.fee_records (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  student_name text not null,
  student_email text not null,
  branch text not null,
  semester text not null,
  fee_type text not null,
  title text not null,
  total_amount numeric not null default 0,
  paid_amount numeric not null default 0,
  status text not null default 'unpaid' check (status in ('unpaid', 'partial', 'paid')),
  due_date date,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- 16. Activity Logs
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  user_name text not null,
  role text not null,
  action text not null,
  details text default '',
  created_at timestamptz not null default now()
);

-- 17. Notifications (Admin & User verification notifications)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_email text not null,
  recipient_role text not null,
  title text not null,
  message text not null,
  type text not null default 'info' check (type in ('pending', 'approved', 'rejected', 'info')),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Storage bucket for notes and assignment submissions
insert into storage.buckets (id, name, public)
values ('eduportal-files', 'eduportal-files', true)
on conflict (id) do nothing;

-- Grant API roles access to public schema tables & sequences
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant all on all routines in schema public to anon, authenticated, service_role;
