export type UserRole = 'student' | 'teacher' | 'admin';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: string;
  auth_id?: string;
  email: string;
  full_name: string;
  role: UserRole;
  approval_status: ApprovalStatus;
  branch: string;
  semester: string;
  roll_no: string;
  subject: string;
  phone: string;
  avatar_url?: string;
  created_at: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  head_name: string;
  description: string;
}

export interface AllowedEmail {
  id: string;
  email: string;
  role: 'student' | 'teacher';
  branch: string;
  semester: string;
  roll_no: string;
  subject: string;
  created_at: string;
}

export interface AttendanceRecord {
  id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  teacher_name: string;
  branch: string;
  semester: string;
  subject: string;
  month: string;
  total_classes: number;
  present_classes: number;
  created_at: string;
}

export interface ResultRecord {
  id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  teacher_name: string;
  branch: string;
  semester: string;
  exam_type: string;
  subject: string;
  total_marks: number;
  obtained_marks: number;
  grade: string;
  created_at: string;
}

export interface NoteRecord {
  id: string;
  title: string;
  description: string;
  branch: string;
  semester: string;
  subject: string;
  file_name: string;
  file_size: string;
  file_url: string;
  uploaded_by_name: string;
  created_at: string;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  message: string;
  branch: string;
  semester: string;
  author_name: string;
  author_role: string;
  created_at: string;
}

export interface AssignmentSubmission {
  id: string;
  assignment_id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  submission_text: string;
  file_name: string;
  file_url: string;
  marks_obtained: number | null;
  feedback: string;
  status: 'submitted' | 'graded';
  submitted_at: string;
}

export interface AssignmentRecord {
  id: string;
  title: string;
  description: string;
  branch: string;
  semester: string;
  subject: string;
  due_date: string;
  max_marks: number;
  status: 'open' | 'closed';
  teacher_name: string;
  submission_count: number;
  my_submission?: AssignmentSubmission | null;
  submissions?: AssignmentSubmission[];
  created_at: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  event_date: string;
  event_type: 'exam' | 'holiday' | 'event' | 'deadline' | 'general';
  branch: string;
  semester: string;
  created_by_name: string;
}

export interface TimetableSlot {
  id: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  subject: string;
  room: string;
  branch: string;
  semester: string;
  teacher_name: string;
}

export interface LeaveRequest {
  id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  branch: string;
  semester: string;
  from_date: string;
  to_date: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by_name: string;
  review_note: string;
  created_at: string;
}

export interface MessageRecord {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_role: string;
  receiver_id: string;
  receiver_name: string;
  receiver_role: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface FeeStructure {
  id: string;
  title: string;
  branch: string;
  semester: string;
  fee_type: string;
  amount: number;
  due_date: string | null;
  description: string;
}

export interface FeeRecord {
  id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  branch: string;
  semester: string;
  fee_type: string;
  title: string;
  total_amount: number;
  paid_amount: number;
  status: 'unpaid' | 'partial' | 'paid';
  due_date: string | null;
  paid_at: string | null;
}

export interface ActivityLog {
  id: string;
  user_name: string;
  role: string;
  action: string;
  details: string;
  created_at: string;
}
