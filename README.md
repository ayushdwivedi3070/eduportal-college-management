# EduPortal — College Management System

A full-stack, role-based College Management System built with **React**, **TypeScript**, **Tailwind CSS**, **Node.js / Express**, and **Supabase** (Auth, PostgreSQL, and Storage).

- **Live Demo:** https://eduportal-college-management.onrender.com
- **Repository:** https://github.com/ayushdwivedi3070/eduportal-college-management

---

## Features

### Multi-Role Portals
- **Student Portal**
  - Academic Dashboard with GPA trend chart, quick grade overview, upcoming deadlines, and recent activity
  - Profile management & password change
  - Read-only **Attendance**, **Exam Results** (with Print Report & CSV Export), **Study Notes** (filter & download), and **Announcements**
  - **Assignments** submission, **Academic Calendar**, **Weekly Timetable**, **Leave Requests**, **Fee Tracker**, and live **Messages** with teachers/admin
- **Teacher Portal**
  - Teaching Dashboard with today's classes and pending actions
  - **Attendance Management** (+ CSV export) and **Result Management** (auto-grading + CSV export)
  - **Study Notes Upload** (file upload via Supabase Storage or URL) and **Announcements**
  - **Assignments** creation, submission review & grading
  - **Calendar** (`Add Event`), **Timetable** (`Add Slot`), **Leave Request** approvals/rejections, and live **Messages**
- **Admin Panel**
  - College-wide & department-wise faculty, student, and subject overview
  - **Member Approvals & College Email Allowlist**: Verify/approve or restrict student & teacher accounts, or pre-authorize college emails
  - **Departments**, **Teachers & Students Directories**, **Fee Structures** (auto-assign to matching branch/semester) & payment tracking, plus full academic controls

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend:** Node.js, Express.js, Multer
- **Database & Auth:** Supabase (PostgreSQL, GoTrue Auth, Supabase Storage)
- **Hosting:** Render

---

## Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/ayushdwivedi3070/eduportal-college-management.git
   cd eduportal-college-management
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your Supabase credentials:
   ```env
   SUPABASE_URL=https://your-project-ref.supabase.co
   SUPABASE_SECRET_KEY=your-supabase-secret-key
   PORT=5000
   ADMIN_EMAIL=admin@eduportal.edu
   ADMIN_PASSWORD="YourStrongAdminPassword"
   ```

4. **Create database tables**
   Run `supabase/schema.sql` in your **Supabase Dashboard → SQL Editor**.

5. **Seed initial data & start the app**
   ```bash
   npm run seed
   npm run build
   npm start
   ```
   Open `http://localhost:5000` in your browser.
