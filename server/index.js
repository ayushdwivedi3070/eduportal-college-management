import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import nodemailer from 'nodemailer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import { runSeed } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 5000);
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;

if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY in .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

function computeGrade(obtained, total) {
  const pct = total > 0 ? (obtained / total) * 100 : 0;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B+';
  if (pct >= 60) return 'B';
  if (pct >= 50) return 'C';
  if (pct >= 40) return 'D';
  return 'F';
}

async function logActivity(user, action, details = '') {
  if (!user) return;
  await supabase.from('activity_logs').insert({
    user_id: user.id,
    user_name: user.full_name,
    role: user.role,
    action,
    details,
  });
}

async function createNotification({ recipient_email, recipient_role, title, message, type = 'info' }) {
  try {
    await supabase.from('notifications').insert({
      recipient_email: String(recipient_email).toLowerCase(),
      recipient_role,
      title,
      message,
      type,
    });
  } catch {
    // Ignore if notifications table has not been created yet
  }
}

async function sendEmailNotification({ to, subject, html }) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    return { sent: false, reason: 'SMTP_USER / SMTP_PASS not configured' };
  }
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
    await transporter.sendMail({
      from: `"EduPortal College Management" <${user}>`,
      to,
      subject,
      html,
    });
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: err.message };
  }
}

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  const { data: authData, error: authErr } = await supabase.auth.getUser(token);
  if (authErr || !authData?.user) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }

  const { data: profile, error: profErr } = await supabase
    .from('users')
    .select('*')
    .eq('auth_id', authData.user.id)
    .maybeSingle();

  if (profErr || !profile) {
    return res.status(401).json({ error: 'User profile not found' });
  }
  if (profile.approval_status !== 'approved') {
    return res.status(403).json({ error: 'Account is not approved by Admin' });
  }

  req.user = profile;
  req.authUser = authData.user;
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission for this action' });
    }
    next();
  };
}

// ---------- Health & Seed ----------
app.get('/api/health', async (_req, res) => {
  const { error } = await supabase.from('users').select('id').limit(1);
  if (error) {
    return res.json({ ok: true, schemaReady: false, message: error.message });
  }
  res.json({ ok: true, schemaReady: true });
});

app.post('/api/seed', async (_req, res) => {
  try {
    const result = await runSeed();
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---------- Public Landing Stats & Departments ----------
app.get('/api/departments', async (_req, res) => {
  const { data, error } = await supabase.from('departments').select('*').order('name');
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

// ---------- Auth ----------
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, full_name, role, branch, semester, roll_no, subject, phone } = req.body;
    if (!email || !password || !full_name || !role) {
      return res.status(400).json({ error: 'Full name, email, password, and role are required' });
    }
    if (!['student', 'teacher'].includes(role)) {
      return res.status(400).json({ error: 'Only students and teachers can self-register' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const cleanEmail = String(email).trim().toLowerCase();

    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', cleanEmail)
      .maybeSingle();
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    // Check if Admin pre-approved this email in allowed_emails
    const { data: allowed } = await supabase
      .from('allowed_emails')
      .select('*')
      .eq('email', cleanEmail)
      .maybeSingle();

    const approvalStatus = allowed && allowed.role === role ? 'approved' : 'pending';

    const { data: authCreated, error: authErr } = await supabase.auth.admin.createUser({
      email: cleanEmail,
      password,
      email_confirm: true,
      user_metadata: { full_name, role },
    });
    if (authErr) return res.status(400).json({ error: authErr.message });

    const { data: profile, error: profErr } = await supabase
      .from('users')
      .insert({
        auth_id: authCreated.user.id,
        email: cleanEmail,
        full_name: full_name.trim(),
        role,
        approval_status: approvalStatus,
        branch: branch || allowed?.branch || '',
        semester: semester || allowed?.semester || '',
        roll_no: roll_no || allowed?.roll_no || '',
        subject: subject || allowed?.subject || '',
        phone: phone || '',
      })
      .select()
      .single();

    if (profErr) return res.status(400).json({ error: profErr.message });

    await logActivity(profile, 'Account Registered', `Status: ${approvalStatus}`);

    if (approvalStatus === 'pending') {
      const adminEmail = process.env.ADMIN_EMAIL || 'admin.7492@eduportal.edu';
      await createNotification({
        recipient_email: adminEmail,
        recipient_role: 'admin',
        title: `New ${role} verification request`,
        message: `${profile.full_name} (${cleanEmail}) registered as ${role} (${profile.branch || 'General'}) and is waiting for your approval.`,
        type: 'pending',
      });
      await createNotification({
        recipient_email: cleanEmail,
        recipient_role: role,
        title: 'Verification Pending',
        message: 'Your registration has been sent to the college Admin for verification.',
        type: 'pending',
      });
    } else {
      await createNotification({
        recipient_email: cleanEmail,
        recipient_role: role,
        title: 'Account Verified',
        message: `Your ${role} account is pre-approved! You can sign in right away.`,
        type: 'approved',
      });
    }

    res.status(201).json({
      user: profile,
      approved: approvalStatus === 'approved',
      message:
        approvalStatus === 'approved'
          ? 'Account created and verified! You can sign in now.'
          : 'Account created! Admin has been notified to verify your college membership.',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const cleanEmail = String(email).trim().toLowerCase();

    const authClient = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data, error } = await authClient.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error || !data?.session) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const { data: profile, error: profErr } = await supabase
      .from('users')
      .select('*')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (profErr || !profile) {
      return res.status(404).json({ error: 'User profile not found' });
    }
    if (role && profile.role !== role) {
      return res.status(403).json({
        error: `This account is registered as a ${profile.role}. Please use the ${profile.role} portal.`,
      });
    }
    if (profile.approval_status === 'pending') {
      return res.status(403).json({
        error: 'Your account is pending Admin approval. Please wait for the college administrator to verify your account.',
      });
    }
    if (profile.approval_status === 'rejected') {
      return res.status(403).json({
        error: 'Your account access has been rejected/revoked by the Admin.',
      });
    }

    await logActivity(profile, 'Signed In', `Logged into ${profile.role} portal`);
    res.json({ token: data.session.access_token, user: profile });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// Public verification status & notification check for pending/approved/rejected registrants
app.get('/api/auth/status', async (req, res) => {
  const rawEmail = String(req.query.email || '').trim().toLowerCase();
  if (!rawEmail) return res.status(400).json({ error: 'Email is required' });

  const { data: user, error } = await supabase
    .from('users')
    .select('id, email, full_name, role, approval_status, branch, semester, updated_at')
    .eq('email', rawEmail)
    .maybeSingle();

  if (error) return res.status(400).json({ error: error.message });
  if (!user) return res.status(404).json({ error: 'No registration found for this email' });

  const { data: notifs } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_email', rawEmail)
    .order('created_at', { ascending: false })
    .limit(5);

  res.json({ user, notifications: notifs || [] });
});

app.get('/api/notifications', requireAuth, async (req, res) => {
  let query = supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(20);
  if (req.user.role === 'admin') {
    query = query.or(`recipient_email.eq.${req.user.email},recipient_role.eq.admin`);
  } else {
    query = query.eq('recipient_email', req.user.email);
  }
  const { data, error } = await query;
  if (error) return res.json([]);
  res.json(data || []);
});

app.patch('/api/notifications/read', requireAuth, async (req, res) => {
  if (req.user.role === 'admin') {
    await supabase.from('notifications').update({ is_read: true }).eq('recipient_role', 'admin');
  } else {
    await supabase.from('notifications').update({ is_read: true }).eq('recipient_email', req.user.email);
  }
  res.json({ ok: true });
});

app.post('/api/auth/change-password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: 'Valid current password and new password (min 6 chars) required' });
    }

    const authClient = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { error: verifyErr } = await authClient.auth.signInWithPassword({
      email: req.user.email,
      password: currentPassword,
    });
    if (verifyErr) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    const { error } = await supabase.auth.admin.updateUserById(req.user.auth_id, {
      password: newPassword,
    });
    if (error) return res.status(400).json({ error: error.message });

    await logActivity(req.user, 'Password Changed');
    res.json({ ok: true, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/profile', requireAuth, async (req, res) => {
  const { full_name, phone, branch, semester, roll_no, subject } = req.body;
  const updates = {
    updated_at: new Date().toISOString(),
  };
  if (full_name !== undefined) updates.full_name = full_name;
  if (phone !== undefined) updates.phone = phone;
  if (branch !== undefined) updates.branch = branch;
  if (semester !== undefined) updates.semester = semester;
  if (roll_no !== undefined && req.user.role === 'student') updates.roll_no = roll_no;
  if (subject !== undefined && req.user.role === 'teacher') updates.subject = subject;

  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', req.user.id)
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });

  await logActivity(req.user, 'Profile Updated');
  res.json({ user: data });
});

// ---------- Users & Admin Controls ----------
app.get('/api/users', requireAuth, async (req, res) => {
  let query = supabase.from('users').select('*').order('created_at', { ascending: false });
  if (req.user.role === 'student') {
    query = query.eq('approval_status', 'approved').in('role', ['teacher', 'admin']);
  } else if (req.user.role === 'teacher') {
    query = query.eq('approval_status', 'approved');
  }
  const { data, error } = await query;
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

app.patch('/api/admin/users/:id/approval', requireAuth, requireRole('admin'), async (req, res) => {
  const { approval_status } = req.body;
  if (!['approved', 'rejected', 'pending'].includes(approval_status)) {
    return res.status(400).json({ error: 'Invalid approval status' });
  }
  const { data, error } = await supabase
    .from('users')
    .update({ approval_status, updated_at: new Date().toISOString() })
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });

  await logActivity(req.user, 'User Approval Updated', `${data.email} -> ${approval_status}`);

    if (approval_status === 'approved') {
    await createNotification({
      recipient_email: data.email,
      recipient_role: data.role,
      title: 'Account Approved by Admin!',
      message: `Your ${data.role} account (${data.email}) has been verified by the college Admin. You can now sign in with your email and password.`,
      type: 'approved',
    });
  } else if (approval_status === 'rejected') {
    await createNotification({
      recipient_email: data.email,
      recipient_role: data.role,
      title: 'Account Registration Declined',
      message: `Your ${data.role} registration (${data.email}) was declined by the college Admin.`,
      type: 'rejected',
    });
  }

  const appUrl = process.env.APP_URL || 'https://eduportal-college-management.onrender.com';
  let emailResult = { sent: false };
  if (approval_status === 'approved' || approval_status === 'rejected') {
    const isApproved = approval_status === 'approved';
    emailResult = await sendEmailNotification({
      to: data.email,
      subject: isApproved
        ? 'EduPortal: Your College Account is Approved!'
        : 'EduPortal: Account Registration Update',
      html: isApproved
        ? `<div style="font-family:sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
            <h2 style="color:#05825b;">Welcome to EduPortal, ${data.full_name}!</h2>
            <p>Good news! The college Administrator has verified and <strong>approved</strong> your <strong>${data.role}</strong> account.</p>
            <p>You are now confirmed as part of the college and can sign in using your registered email (<strong>${data.email}</strong>) and password.</p>
            <p style="margin-top:20px;"><a href="${appUrl}" style="background:#05825b;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:bold;">Sign In to EduPortal</a></p>
          </div>`
        : `<div style="font-family:sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
            <h2 style="color:#dc2626;">Registration Update</h2>
            <p>Hello ${data.full_name}, your <strong>${data.role}</strong> registration on EduPortal was declined by the college Administrator.</p>
            <p>Please contact the college office if you believe this was a mistake.</p>
          </div>`,
    });
  }

  res.json({ ...data, emailSent: emailResult.sent });
});

app.delete('/api/admin/users/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { data: target } = await supabase.from('users').select('*').eq('id', req.params.id).maybeSingle();
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (target.role === 'admin') return res.status(400).json({ error: 'Cannot delete admin account' });

  if (target.auth_id) {
    await supabase.auth.admin.deleteUser(target.auth_id);
  }
  const { error } = await supabase.from('users').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });

  await logActivity(req.user, 'User Removed', target.email);
  res.json({ ok: true });
});

app.get('/api/admin/allowlist', requireAuth, requireRole('admin'), async (_req, res) => {
  const { data, error } = await supabase.from('allowed_emails').select('*').order('created_at', { ascending: false });
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/admin/allowlist', requireAuth, requireRole('admin'), async (req, res) => {
  const { email, role, branch, semester, roll_no, subject } = req.body;
  if (!email || !['student', 'teacher'].includes(role)) {
    return res.status(400).json({ error: 'Valid email and role (student/teacher) required' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const { data, error } = await supabase
    .from('allowed_emails')
    .upsert({ email: cleanEmail, role, branch: branch || '', semester: semester || '', roll_no: roll_no || '', subject: subject || '' }, { onConflict: 'email' })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });

  // Also approve existing user if already registered
  await supabase.from('users').update({ approval_status: 'approved' }).eq('email', cleanEmail);
  await logActivity(req.user, 'Allowlist Added', `${cleanEmail} (${role})`);
  res.status(201).json(data);
});

app.delete('/api/admin/allowlist/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { error } = await supabase.from('allowed_emails').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ ok: true });
});

app.post('/api/departments', requireAuth, requireRole('admin'), async (req, res) => {
  const { name, code, head_name, description } = req.body;
  if (!name || !code) return res.status(400).json({ error: 'Department name and code required' });
  const { data, error } = await supabase
    .from('departments')
    .insert({ name, code: code.toUpperCase(), head_name: head_name || '', description: description || '' })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(req.user, 'Department Added', name);
  res.status(201).json(data);
});

app.delete('/api/departments/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { error } = await supabase.from('departments').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ ok: true });
});

// ---------- Attendance ----------
app.get('/api/attendance', requireAuth, async (req, res) => {
  let query = supabase.from('attendance').select('*').order('created_at', { ascending: false });
  if (req.user.role === 'student') {
    query = query.eq('student_id', req.user.id);
  }
  const { data, error } = await query;
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/attendance', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { student_id, semester, subject, month, total_classes, present_classes } = req.body;
  const { data: student } = await supabase.from('users').select('*').eq('id', student_id).single();
  if (!student) return res.status(404).json({ error: 'Student not found' });

  const { data, error } = await supabase
    .from('attendance')
    .insert({
      student_id: student.id,
      student_name: student.full_name,
      student_email: student.email,
      teacher_id: req.user.id,
      teacher_name: req.user.full_name,
      branch: student.branch || req.user.branch,
      semester: semester || student.semester,
      subject: subject || req.user.subject || 'General',
      month,
      total_classes: Number(total_classes),
      present_classes: Number(present_classes),
    })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(req.user, 'Attendance Recorded', `${student.full_name} - ${month}`);
  res.status(201).json(data);
});

app.delete('/api/attendance/:id', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { error } = await supabase.from('attendance').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ ok: true });
});

// ---------- Results ----------
app.get('/api/results', requireAuth, async (req, res) => {
  let query = supabase.from('results').select('*').order('created_at', { ascending: false });
  if (req.user.role === 'student') {
    query = query.eq('student_id', req.user.id);
  }
  const { data, error } = await query;
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/results', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { student_id, semester, exam_type, subject, total_marks, obtained_marks } = req.body;
  const { data: student } = await supabase.from('users').select('*').eq('id', student_id).single();
  if (!student) return res.status(404).json({ error: 'Student not found' });

  const total = Number(total_marks);
  const obtained = Number(obtained_marks);
  const grade = computeGrade(obtained, total);

  const { data, error } = await supabase
    .from('results')
    .insert({
      student_id: student.id,
      student_name: student.full_name,
      student_email: student.email,
      teacher_id: req.user.id,
      teacher_name: req.user.full_name,
      branch: student.branch || req.user.branch,
      semester: semester || student.semester,
      exam_type,
      subject,
      total_marks: total,
      obtained_marks: obtained,
      grade,
    })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(req.user, 'Result Published', `${student.full_name} - ${subject} (${grade})`);
  res.status(201).json(data);
});

app.delete('/api/results/:id', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { error } = await supabase.from('results').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ ok: true });
});

// ---------- Notes (with Supabase Storage upload support) ----------
app.get('/api/notes', requireAuth, async (_req, res) => {
  const { data, error } = await supabase.from('notes').select('*').order('created_at', { ascending: false });
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/notes', requireAuth, requireRole('teacher', 'admin'), upload.single('file'), async (req, res) => {
  try {
    const { title, description, branch, semester, subject, external_url } = req.body;
    let fileName = req.body.file_name || 'study-note.pdf';
    let fileSize = 'Link';
    let fileUrl = external_url || '';

    if (req.file) {
      fileName = req.file.originalname;
      const kb = req.file.size / 1024;
      fileSize = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.round(kb)} KB`;
      const storagePath = `notes/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const { error: upErr } = await supabase.storage
        .from('eduportal-files')
        .upload(storagePath, req.file.buffer, { contentType: req.file.mimetype, upsert: true });

      if (!upErr) {
        const { data: pub } = supabase.storage.from('eduportal-files').getPublicUrl(storagePath);
        fileUrl = pub.publicUrl;
      } else {
        // Fallback data URI for small files if storage bucket isn't ready
        const base64 = req.file.buffer.toString('base64');
        fileUrl = `data:${req.file.mimetype};base64,${base64}`;
      }
    }

    if (!fileUrl) {
      return res.status(400).json({ error: 'Please upload a file or provide a resource URL' });
    }

    const { data, error } = await supabase
      .from('notes')
      .insert({
        title,
        description: description || '',
        branch: branch || req.user.branch || 'Computer Science',
        semester: semester || 'Sem 7',
        subject: subject || req.user.subject || 'General',
        file_name: fileName,
        file_size: fileSize,
        file_url: fileUrl,
        uploaded_by: req.user.id,
        uploaded_by_name: req.user.full_name,
      })
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    await logActivity(req.user, 'Note Uploaded', title);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/notes/:id', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { error } = await supabase.from('notes').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ ok: true });
});

// ---------- Announcements ----------
app.get('/api/announcements', requireAuth, async (_req, res) => {
  const { data, error } = await supabase.from('announcements').select('*').order('created_at', { ascending: false });
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/announcements', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { title, message, branch, semester } = req.body;
  const { data, error } = await supabase
    .from('announcements')
    .insert({
      title,
      message,
      branch: branch || 'All',
      semester: semester || 'All',
      author_id: req.user.id,
      author_name: req.user.full_name,
      author_role: req.user.role,
    })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(req.user, 'Announcement Posted', title);
  res.status(201).json(data);
});

app.delete('/api/announcements/:id', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { error } = await supabase.from('announcements').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ ok: true });
});

// ---------- Assignments & Submissions ----------
app.get('/api/assignments', requireAuth, async (req, res) => {
  const { data: assignments, error } = await supabase
    .from('assignments')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return res.status(400).json({ error: error.message });

  const { data: submissions } = await supabase.from('assignment_submissions').select('*');
  const enriched = (assignments || []).map((a) => {
    const subs = (submissions || []).filter((s) => s.assignment_id === a.id);
    const mySub = req.user.role === 'student' ? subs.find((s) => s.student_id === req.user.id) : null;
    return {
      ...a,
      submission_count: subs.length,
      my_submission: mySub || null,
      submissions: req.user.role === 'student' ? undefined : subs,
    };
  });
  res.json(enriched);
});

app.post('/api/assignments', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { title, description, branch, semester, subject, due_date, max_marks } = req.body;
  const { data, error } = await supabase
    .from('assignments')
    .insert({
      title,
      description: description || '',
      branch: branch || req.user.branch || 'Computer Science',
      semester: semester || 'Sem 7',
      subject: subject || req.user.subject || 'General',
      due_date,
      max_marks: Number(max_marks || 100),
      status: 'open',
      teacher_id: req.user.id,
      teacher_name: req.user.full_name,
    })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(req.user, 'Assignment Created', title);
  res.status(201).json(data);
});

app.patch('/api/assignments/:id', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { status } = req.body;
  const { data, error } = await supabase
    .from('assignments')
    .update({ status })
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

app.delete('/api/assignments/:id', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { error } = await supabase.from('assignments').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ ok: true });
});

app.post('/api/assignments/:id/submit', requireAuth, requireRole('student'), async (req, res) => {
  const { submission_text, file_name, file_url } = req.body;
  const { data, error } = await supabase
    .from('assignment_submissions')
    .upsert(
      {
        assignment_id: req.params.id,
        student_id: req.user.id,
        student_name: req.user.full_name,
        student_email: req.user.email,
        submission_text: submission_text || '',
        file_name: file_name || '',
        file_url: file_url || '',
        status: 'submitted',
        submitted_at: new Date().toISOString(),
      },
      { onConflict: 'assignment_id,student_id' }
    )
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(req.user, 'Assignment Submitted', `Assignment ${req.params.id}`);
  res.status(201).json(data);
});

app.patch('/api/submissions/:id/grade', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { marks_obtained, feedback } = req.body;
  const { data, error } = await supabase
    .from('assignment_submissions')
    .update({
      marks_obtained: Number(marks_obtained),
      feedback: feedback || '',
      status: 'graded',
    })
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(req.user, 'Assignment Graded', `${data.student_name}: ${marks_obtained}`);
  res.json(data);
});

// ---------- Calendar Events ----------
app.get('/api/calendar', requireAuth, async (_req, res) => {
  const { data, error } = await supabase.from('calendar_events').select('*').order('event_date');
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/calendar', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { title, description, event_date, event_type, branch, semester } = req.body;
  const { data, error } = await supabase
    .from('calendar_events')
    .insert({
      title,
      description: description || '',
      event_date,
      event_type: event_type || 'event',
      branch: branch || 'All',
      semester: semester || 'All',
      created_by: req.user.id,
      created_by_name: req.user.full_name,
    })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(req.user, 'Calendar Event Added', title);
  res.status(201).json(data);
});

app.delete('/api/calendar/:id', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { error } = await supabase.from('calendar_events').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ ok: true });
});

// ---------- Timetable ----------
app.get('/api/timetable', requireAuth, async (_req, res) => {
  const { data, error } = await supabase.from('timetable_slots').select('*').order('start_time');
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/timetable', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { day_of_week, start_time, end_time, subject, room, branch, semester, teacher_name } = req.body;
  const { data, error } = await supabase
    .from('timetable_slots')
    .insert({
      day_of_week,
      start_time,
      end_time,
      subject,
      room: room || '',
      branch: branch || req.user.branch || 'Computer Science',
      semester: semester || 'Sem 7',
      teacher_id: req.user.id,
      teacher_name: teacher_name || req.user.full_name,
    })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(req.user, 'Timetable Slot Added', `${day_of_week} ${start_time} - ${subject}`);
  res.status(201).json(data);
});

app.delete('/api/timetable/:id', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { error } = await supabase.from('timetable_slots').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ ok: true });
});

// ---------- Leave Requests ----------
app.get('/api/leaves', requireAuth, async (req, res) => {
  let query = supabase.from('leave_requests').select('*').order('created_at', { ascending: false });
  if (req.user.role === 'student') {
    query = query.eq('student_id', req.user.id);
  }
  const { data, error } = await query;
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/leaves', requireAuth, requireRole('student'), async (req, res) => {
  const { from_date, to_date, reason } = req.body;
  const { data, error } = await supabase
    .from('leave_requests')
    .insert({
      student_id: req.user.id,
      student_name: req.user.full_name,
      student_email: req.user.email,
      branch: req.user.branch || 'Computer Science',
      semester: req.user.semester || 'Sem 7',
      from_date,
      to_date,
      reason,
      status: 'pending',
    })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(req.user, 'Leave Requested', `${from_date} to ${to_date}`);
  res.status(201).json(data);
});

app.patch('/api/leaves/:id', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { status, review_note } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const { data, error } = await supabase
    .from('leave_requests')
    .update({
      status,
      reviewed_by: req.user.id,
      reviewed_by_name: req.user.full_name,
      review_note: review_note || '',
    })
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(req.user, `Leave ${status}`, data.student_name);
  res.json(data);
});

// ---------- Messages ----------
app.get('/api/messages', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(`sender_id.eq.${req.user.id},receiver_id.eq.${req.user.id}`)
    .order('created_at', { ascending: true });
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/messages', requireAuth, async (req, res) => {
  const { receiver_id, content } = req.body;
  if (!receiver_id || !content?.trim()) {
    return res.status(400).json({ error: 'Receiver and message content required' });
  }
  const { data: receiver } = await supabase.from('users').select('*').eq('id', receiver_id).single();
  if (!receiver) return res.status(404).json({ error: 'Recipient not found' });

  const { data, error } = await supabase
    .from('messages')
    .insert({
      sender_id: req.user.id,
      sender_name: req.user.full_name,
      sender_role: req.user.role,
      receiver_id: receiver.id,
      receiver_name: receiver.full_name,
      receiver_role: receiver.role,
      content: content.trim(),
    })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
});

app.patch('/api/messages/read/:partnerId', requireAuth, async (req, res) => {
  await supabase
    .from('messages')
    .update({ is_read: true })
    .eq('sender_id', req.params.partnerId)
    .eq('receiver_id', req.user.id);
  res.json({ ok: true });
});

// ---------- Fees (Structures & Records) ----------
app.get('/api/fees/structures', requireAuth, async (_req, res) => {
  const { data, error } = await supabase.from('fee_structures').select('*').order('created_at', { ascending: false });
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/fees/structures', requireAuth, requireRole('admin'), async (req, res) => {
  const { title, branch, semester, fee_type, amount, due_date, description, assign_to_matching } = req.body;
  const { data: structure, error } = await supabase
    .from('fee_structures')
    .insert({
      title,
      branch,
      semester,
      fee_type,
      amount: Number(amount),
      due_date: due_date || null,
      description: description || '',
      created_by: req.user.id,
    })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });

  if (assign_to_matching) {
    let q = supabase.from('users').select('*').eq('role', 'student').eq('approval_status', 'approved');
    if (branch && branch !== 'All') q = q.eq('branch', branch);
    if (semester && semester !== 'All') q = q.eq('semester', semester);
    const { data: students } = await q;
    if (students?.length) {
      const records = students.map((s) => ({
        student_id: s.id,
        student_name: s.full_name,
        student_email: s.email,
        branch: s.branch,
        semester: s.semester,
        fee_type,
        title,
        total_amount: Number(amount),
        paid_amount: 0,
        status: 'unpaid',
        due_date: due_date || null,
      }));
      await supabase.from('fee_records').insert(records);
    }
  }

  await logActivity(req.user, 'Fee Structure Created', `${title} (₹${amount})`);
  res.status(201).json(structure);
});

app.delete('/api/fees/structures/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { error } = await supabase.from('fee_structures').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ ok: true });
});

app.get('/api/fees/records', requireAuth, async (req, res) => {
  let query = supabase.from('fee_records').select('*').order('created_at', { ascending: false });
  if (req.user.role === 'student') {
    query = query.eq('student_id', req.user.id);
  }
  const { data, error } = await query;
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/fees/records', requireAuth, requireRole('admin'), async (req, res) => {
  const { student_id, fee_type, title, total_amount, paid_amount, due_date } = req.body;
  const { data: student } = await supabase.from('users').select('*').eq('id', student_id).single();
  if (!student) return res.status(404).json({ error: 'Student not found' });

  const total = Number(total_amount);
  const paid = Number(paid_amount || 0);
  const status = paid >= total ? 'paid' : paid > 0 ? 'partial' : 'unpaid';

  const { data, error } = await supabase
    .from('fee_records')
    .insert({
      student_id: student.id,
      student_name: student.full_name,
      student_email: student.email,
      branch: student.branch,
      semester: student.semester,
      fee_type,
      title,
      total_amount: total,
      paid_amount: paid,
      status,
      due_date: due_date || null,
      paid_at: paid > 0 ? new Date().toISOString() : null,
    })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(req.user, 'Fee Record Assigned', `${student.full_name} - ${title}`);
  res.status(201).json(data);
});

app.patch('/api/fees/records/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { paid_amount, total_amount } = req.body;
  const { data: existing } = await supabase.from('fee_records').select('*').eq('id', req.params.id).single();
  if (!existing) return res.status(404).json({ error: 'Fee record not found' });

  const total = total_amount !== undefined ? Number(total_amount) : Number(existing.total_amount);
  const paid = paid_amount !== undefined ? Number(paid_amount) : Number(existing.paid_amount);
  const status = paid >= total ? 'paid' : paid > 0 ? 'partial' : 'unpaid';

  const { data, error } = await supabase
    .from('fee_records')
    .update({
      total_amount: total,
      paid_amount: paid,
      status,
      paid_at: paid > 0 ? new Date().toISOString() : null,
    })
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(req.user, 'Fee Record Updated', `${data.student_name}: ₹${paid}/₹${total}`);
  res.json(data);
});

app.delete('/api/fees/records/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { error } = await supabase.from('fee_records').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ ok: true });
});

// ---------- Activity Logs ----------
app.get('/api/activity', requireAuth, async (req, res) => {
  let query = supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(25);
  if (req.user.role !== 'admin') {
    query = query.eq('user_id', req.user.id);
  }
  const { data, error } = await query;
  if (error) return res.status(400).json({ error: error.message });
  res.json(data || []);
});

// Serve built frontend in production
const distDir = path.resolve(__dirname, '../dist');
app.use(express.static(distDir));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) res.status(404).send('Run npm run build first');
  });
});

app.listen(PORT, () => {
  console.log(`EduPortal API running on http://localhost:${PORT}`);
});
