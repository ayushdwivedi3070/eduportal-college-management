import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;

if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY in .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin.7492@eduportal.edu';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Adm!n#9482Kp';

async function ensureAuthUser(email, password, metadata) {
  const { data: listData } = await supabase.auth.admin.listUsers({ perPage: 200 });
  const existing = listData?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (existing) {
    await supabase.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
      user_metadata: metadata,
    });
    return existing.id;
  }
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: metadata,
  });
  if (error) throw error;
  return data.user.id;
}

export async function runSeed() {
  // Check if tables exist
  const { error: tableCheckError } = await supabase.from('users').select('id').limit(1);
  if (tableCheckError) {
    throw new Error(
      `Supabase tables are not created yet (${tableCheckError.message}). Please run supabase/schema.sql in your Supabase SQL Editor first.`
    );
  }

  // 1. Departments
  const departments = [
    { name: 'Computer Science', code: 'CSE', head_name: 'Dr. R. K. Verma', description: 'Computer Science & Engineering' },
    { name: 'Information Technology', code: 'IT', head_name: 'Prof. S. Nair', description: 'Information Technology & Systems' },
    { name: 'Electronics & Communication', code: 'ECE', head_name: 'Dr. A. Kulkarni', description: 'Electronics & Communication Engineering' },
    { name: 'Mechanical Engineering', code: 'ME', head_name: 'Dr. P. Sharma', description: 'Mechanical & Thermal Engineering' },
    { name: 'Civil Engineering', code: 'CE', head_name: 'Prof. M. Joshi', description: 'Civil & Structural Engineering' },
  ];

  for (const dept of departments) {
    await supabase.from('departments').upsert(dept, { onConflict: 'name' });
  }

  // 2. Auth users + profile rows
  const adminAuthId = await ensureAuthUser(ADMIN_EMAIL, ADMIN_PASSWORD, {
    full_name: 'College Administrator',
    role: 'admin',
  });
  const teacherAuthId = await ensureAuthUser('ramcharandwivedi4@gmail.com', '789456', {
    full_name: 'Dr. Arun Shrivastava',
    role: 'teacher',
  });
  const teacher2AuthId = await ensureAuthUser('vikas.sharma@eduportal.edu', '123456', {
    full_name: 'Prof. Vikas Sharma',
    role: 'teacher',
  });
  const studentAuthId = await ensureAuthUser('ayushdwivedi2e@gmail.com', '452396', {
    full_name: 'Ayush Dwivedi',
    role: 'student',
  });

  const usersSeed = [
    {
      auth_id: adminAuthId,
      email: ADMIN_EMAIL,
      full_name: 'College Administrator',
      role: 'admin',
      approval_status: 'approved',
      branch: 'Administration',
      semester: '',
      roll_no: '',
      subject: 'System Administration',
      phone: '+91 9800000001',
    },
    {
      auth_id: teacherAuthId,
      email: 'ramcharandwivedi4@gmail.com',
      full_name: 'Dr. Arun Shrivastava',
      role: 'teacher',
      approval_status: 'approved',
      branch: 'Computer Science',
      semester: 'Sem 7',
      roll_no: '',
      subject: 'Computer Networks',
      phone: '+91 9876543210',
    },
    {
      auth_id: teacher2AuthId,
      email: 'vikas.sharma@eduportal.edu',
      full_name: 'Prof. Vikas Sharma',
      role: 'teacher',
      approval_status: 'approved',
      branch: 'Computer Science',
      semester: 'Sem 7',
      roll_no: '',
      subject: 'Data Structures',
      phone: '+91 9876543211',
    },
    {
      auth_id: studentAuthId,
      email: 'ayushdwivedi2e@gmail.com',
      full_name: 'Ayush Dwivedi',
      role: 'student',
      approval_status: 'approved',
      branch: 'Computer Science',
      semester: 'Sem 7',
      roll_no: '23019004038',
      subject: '',
      phone: '+91 9876501234',
    },
  ];

  for (const u of usersSeed) {
    await supabase.from('users').upsert(u, { onConflict: 'email' });
  }

  const { data: allUsers } = await supabase.from('users').select('*');
  const teacher = allUsers.find((u) => u.email === 'ramcharandwivedi4@gmail.com');
  const teacher2 = allUsers.find((u) => u.email === 'vikas.sharma@eduportal.edu');
  const student = allUsers.find((u) => u.email === 'ayushdwivedi2e@gmail.com');
  const admin = allUsers.find((u) => u.email === ADMIN_EMAIL);

  // Seed initial sample data only if results table is empty
  const { count: resCount } = await supabase.from('results').select('id', { count: 'exact', head: true });
  if ((resCount ?? 0) === 0 && student && teacher) {
    await supabase.from('results').insert({
      student_id: student.id,
      student_name: student.full_name,
      student_email: student.email,
      teacher_id: teacher.id,
      teacher_name: teacher.full_name,
      branch: 'Computer Science',
      semester: 'Sem 7',
      exam_type: 'Mid-Term',
      subject: 'computer networks',
      total_marks: 100,
      obtained_marks: 76,
      grade: 'B+',
    });

    await supabase.from('notes').insert({
      title: 'CN module 1',
      description: 'OSI Model, TCP/IP Suite, Physical & Data Link Layer fundamentals.',
      branch: 'Computer Science',
      semester: 'Sem 7',
      subject: 'computer networks',
      file_name: 'CN_Module_1_Notes.pdf',
      file_size: '3.4 MB',
      file_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      uploaded_by: teacher.id,
      uploaded_by_name: teacher.full_name,
    });

    await supabase.from('announcements').insert({
      title: 'Mid-Semester Exam Schedule Released',
      message: 'Mid-semester exams for Semester 7 Computer Science will begin next week. Please check the Academic Calendar and Timetable.',
      branch: 'Computer Science',
      semester: 'Sem 7',
      author_id: teacher.id,
      author_name: teacher.full_name,
      author_role: 'teacher',
    });

    await supabase.from('assignments').insert({
      title: 'TCP Congestion Control Report',
      description: 'Analyze Tahoe, Reno, and CUBIC congestion control algorithms with diagrams.',
      branch: 'Computer Science',
      semester: 'Sem 7',
      subject: 'computer networks',
      due_date: '2026-12-05',
      max_marks: 100,
      status: 'open',
      teacher_id: teacher.id,
      teacher_name: teacher.full_name,
    });

    await supabase.from('calendar_events').insert([
      {
        title: 'Computer Networks Mid-Term',
        description: 'Room 304, 10:00 AM - 12:00 PM',
        event_date: '2026-12-02',
        event_type: 'exam',
        branch: 'Computer Science',
        semester: 'Sem 7',
        created_by: teacher.id,
        created_by_name: teacher.full_name,
      },
      {
        title: 'Annual Tech Fest',
        description: 'Hackathon and project showcase at Main Auditorium',
        event_date: '2026-12-10',
        event_type: 'event',
        branch: 'All',
        semester: 'All',
        created_by: admin.id,
        created_by_name: admin.full_name,
      },
    ]);

    await supabase.from('timetable_slots').insert([
      {
        day_of_week: 'Monday',
        start_time: '09:00',
        end_time: '10:00',
        subject: 'computer networks',
        room: 'CS-301',
        branch: 'Computer Science',
        semester: 'Sem 7',
        teacher_id: teacher.id,
        teacher_name: teacher.full_name,
      },
      {
        day_of_week: 'Wednesday',
        start_time: '11:00',
        end_time: '12:00',
        subject: 'Data Structures',
        room: 'CS-204',
        branch: 'Computer Science',
        semester: 'Sem 7',
        teacher_id: teacher2.id,
        teacher_name: teacher2.full_name,
      },
    ]);

    await supabase.from('fee_structures').insert([
      {
        title: 'Semester 7 Tuition Fee',
        branch: 'Computer Science',
        semester: 'Sem 7',
        fee_type: 'Tuition',
        amount: 45000,
        due_date: '2026-12-15',
        description: 'Standard semester tuition fee for CSE',
        created_by: admin.id,
      },
      {
        title: 'End-Term Examination Fee',
        branch: 'Computer Science',
        semester: 'Sem 7',
        fee_type: 'Exam',
        amount: 2500,
        due_date: '2026-12-10',
        description: 'University examination registration fee',
        created_by: admin.id,
      },
    ]);

    await supabase.from('fee_records').insert([
      {
        student_id: student.id,
        student_name: student.full_name,
        student_email: student.email,
        branch: 'Computer Science',
        semester: 'Sem 7',
        fee_type: 'Tuition',
        title: 'Semester 7 Tuition Fee',
        total_amount: 45000,
        paid_amount: 45000,
        status: 'paid',
        due_date: '2026-12-15',
        paid_at: new Date().toISOString(),
      },
      {
        student_id: student.id,
        student_name: student.full_name,
        student_email: student.email,
        branch: 'Computer Science',
        semester: 'Sem 7',
        fee_type: 'Exam',
        title: 'End-Term Examination Fee',
        total_amount: 2500,
        paid_amount: 0,
        status: 'unpaid',
        due_date: '2026-12-10',
      },
    ]);

    await supabase.from('messages').insert({
      sender_id: student.id,
      sender_name: student.full_name,
      sender_role: 'student',
      receiver_id: teacher.id,
      receiver_name: teacher.full_name,
      receiver_role: 'teacher',
      content: 'Hello Sir, could you please share the syllabus for Mid-Term?',
    });
  }

  return { ok: true, adminEmail: ADMIN_EMAIL };
}

if (process.argv[1]?.endsWith('seed.js')) {
  runSeed()
    .then((res) => {
      console.log('Seed completed:', res);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err.message);
      process.exit(1);
    });
}
