# Campus Placement Portal with AI Shortlisting

MVP foundation for a placement platform with three roles (student, company, admin) and AI-based candidate ranking.

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express + MongoDB + JWT auth
- AI Service: Python FastAPI (skills + CGPA scoring model)

## Current Features

- Role-based registration and login
- Admin approval flow
- Company job posting
- Student job application with CGPA eligibility checks
- AI shortlist endpoint to rank applicants by score
- Resume file upload and parsing (PDF, DOCX, TXT)
- Student job recommendations and admin analytics
- Skill Gap Analyzer for students
- Interview Scheduler (company schedules, student tracks)
- Email notifications (status updates + interview schedule)
- Activity logging (audit trail for admin)
- Exportable CSV reports for applications and audit logs

## Project Structure

- `frontend` React app
- `backend` Express API
- `ai-service` FastAPI scorer

Frontend structure now uses role-based routing:

- `pages/Login.jsx`
- `pages/Register.jsx`
- `pages/StudentDashboard.jsx`
- `pages/CompanyDashboard.jsx`
- `pages/AdminDashboard.jsx`

## Setup

### 1) Install Node dependencies

```bash
npm install
```

### 2) Configure environment

- Copy `backend/.env.example` to `backend/.env`
- Copy `frontend/.env.example` to `frontend/.env`

### 3) Start MongoDB

Use local MongoDB (`mongodb://127.0.0.1:27017`) or your Atlas connection string.

### Optional: SMTP configuration for emails

Set these in `backend/.env`:

- `MAIL_HOST`
- `MAIL_PORT`
- `MAIL_USER`
- `MAIL_PASS`
- `MAIL_FROM`

If SMTP is not configured, the app safely falls back to console logs for notifications.

### 4) Run backend + frontend

```bash
npm run dev
```

- Frontend: `http://127.0.0.1:5173`
- Backend health: `http://127.0.0.1:5000/api/health`

### Optional: Load demo data (recommended for presentation)

```bash
npm run seed
```

Demo accounts after seeding:

- Admin: `admin@campus.local` / `Password@123`
- Company: `hr@technova.com` / `Password@123`
- Student: `aarav@student.edu` / `Password@123`

### 5) Run AI service (separate terminal)

```bash
cd ai-service
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

- AI health: `http://127.0.0.1:8000/health`

## Important API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/pending` (admin)
- `PATCH /api/auth/approve/:id` (admin)
- `PATCH /api/auth/student-profile` (student)
- `PATCH /api/auth/student-resume` (student, multipart form-data with `resume`)
- `GET /api/jobs`
- `POST /api/jobs` (company)
- `GET /api/jobs/recommended` (student)
- `GET /api/jobs/:jobId/skill-gap` (student)
- `POST /api/applications` (student)
- `POST /api/ai/shortlist/:jobId` (company/admin)
- `GET /api/admin/analytics` (admin)
- `GET /api/admin/activity-logs` (admin)
- `GET /api/admin/export/applications.csv` (admin)
- `GET /api/admin/export/activity-logs.csv` (admin)
- `POST /api/interviews` (company)
- `GET /api/interviews/company` (company)
- `GET /api/interviews/student` (student)

## Next Recommended Steps

- Add automated tests and API documentation
- Add pagination/filtering for large datasets
- Add deployment configs (Docker + production env)
