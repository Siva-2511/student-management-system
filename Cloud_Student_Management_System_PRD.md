# Cloud-Based Student Management System — Product Requirements Document (PRD)

**Document type:** Academic project PRD / single source of truth
**Version:** 1.0
**Date:** August 13, 2026
**Author role:** Product Manager / Architect (AI-assisted, student-owned project)
**Budget target:** $0/month

---

## Recommended $0 Stack (Summary — read this first)

| Layer | Choice | Why (one line) |
|---|---|---|
| Frontend | **React (Vite)** + Tailwind CSS | Fast, huge learning resources, no framework lock-in |
| Frontend hosting | **Vercel (Hobby)** | Free forever, no card, auto HTTPS, CI/CD from GitHub |
| Backend | **Node.js + Express (REST API)** | Same language as frontend, simple mental model, huge docs |
| Backend hosting | **Render (Free Web Service)** | No card, real Linux container, auto-deploy from GitHub |
| Database | **PostgreSQL via Supabase** | Free managed Postgres, no card, bundles storage in same project |
| File storage | **Supabase Storage** (same project as DB) | Avoids a second vendor and Cloudflare R2's card requirement |
| Authentication | **Self-built JWT + bcrypt** (custom, in Express) | $0 forever, no vendor lock-in, and "Authentication" is an explicit learning outcome |
| Repository | **GitHub** | Free private/public repos, required for Vercel/Render auto-deploy |
| Dev tools | VS Code, Postman/Thunder Client, Git | Standard, free, well documented |

**Estimated monthly cost: $0.00**, no credit card required anywhere in this stack. Trade-offs (cold starts, project pausing) are explained in Sections 16, 17, and 29 — they are acceptable for a student project and do not require payment to fix.

> **Why not Clerk/Firebase/Auth0 for auth?** They are excellent products, but (a) your learning outcomes explicitly require you to demonstrate "Authentication," which is diluted if a vendor does it for you; (b) a hand-rolled bcrypt+JWT flow is a completely standard, well-documented, appropriately-scoped feature for a course project; (c) it keeps you at $0 with no per-user billing risk at any scale. Section 7 explains the trade-off in full and lists Supabase Auth as the recommended fallback if you run out of time.

---

## 1. Executive Summary

- **Product name:** EduTrack — Cloud-Based Student Management System
- **Product vision:** A single, always-accessible web platform where students manage their academic journey (courses, enrollment, progress, documents) and administrators manage the institution's course catalog and student records, without paper forms or spreadsheets.
- **Product purpose:** Replace manual, spreadsheet- or paper-based student administration with a lightweight SaaS web application demonstrating a full cloud-native development lifecycle.
- **Problem being solved:** Small institutions, coaching centers, and student clubs often track enrollment, progress, and documents in spreadsheets, email threads, or paper — leading to lost records, no single source of truth, and no self-service for students.
- **Target users:**
  - **Students** — register, browse/enroll in courses, track their own progress, upload assignment/ID documents.
  - **Administrators** — manage the course catalog, view/manage students, monitor enrollments and progress, manage uploaded files.
- **Main value proposition:** One dashboard for students, one dashboard for admins, zero manual record-keeping, zero hosting cost.
- **Academic purpose:** Demonstrate practical, professional-grade competency in SaaS architecture, authentication, RBAC, REST API design, relational database design, cloud file storage, and cloud deployment — all buildable and explainable by a single student in a semester.
- **Short description of final system:** A React single-page application talking to an Express REST API secured by JWT, backed by a PostgreSQL database and cloud object storage, deployed entirely on free-tier cloud services.

---

## 2. Problem Statement

**Current problem:** Small-scale student management (a coaching institute, a college club, a training program, or a small course provider) is frequently done through:
- Spreadsheets (Excel/Google Sheets) shared over email
- WhatsApp/email for enrollment requests
- Paper forms for document submission
- No centralized progress tracking

**Why a student management system is needed:**
- Manual processes don't scale past a handful of students.
- There is no single source of truth — the same data (who's enrolled, who submitted what) lives in multiple disconnected places.
- Students have no self-service way to check their own status.
- Admins spend time on data entry instead of decisions.

**Problems with manual processes:**
- Data duplication and version conflicts (which spreadsheet is current?).
- No access control — anyone with the file can edit anything.
- No audit trail of who enrolled when, or who changed a grade/progress value.
- File attachments get lost in email threads.

**Problems solved by this application:**
- Central, authoritative database for students, courses, enrollments, and progress.
- Self-service student dashboard reduces admin workload.
- Role-based access ensures students can only see/edit their own data.
- Structured, timestamped file storage replaces email attachments.

---

## 3. Goals

### Primary goals
- Deliver a working student-facing and admin-facing web application with authentication, RBAC, course management, enrollment, progress tracking, and file uploads.
- Deploy the system to the public internet at $0/month.

### Secondary goals
- Produce clean, documented, maintainable code suitable for a code walkthrough/viva.
- Design a normalized relational schema that could realistically scale beyond the free tier without a redesign.

### Academic/learning goals
- SaaS application development (full-stack, multi-tenant-shaped role model)
- Cloud deployment (frontend, backend, database, storage all in the cloud)
- Authentication (registration, login, password hashing, JWT session management)
- Database integration (PostgreSQL, schema design, migrations, queries)
- File storage (cloud object storage, metadata modeling)
- Role-Based Access Control (frontend + backend enforcement)
- REST API development (resource modeling, status codes, error handling)
- Frontend/backend integration (SPA consuming a REST API over HTTPS)

---

## 4. Non-Goals

The MVP will explicitly **not** implement:
- Online payment / billing
- Video conferencing or live classes
- Advanced AI features (recommendations, chatbots, auto-grading)
- Complex university ERP functionality (timetabling, fee ledgers, hostel management)
- Payroll or HR functionality
- Attendance hardware integration (biometric, RFID)
- Enterprise-scale infrastructure (Kubernetes, microservices, multi-region)
- Multi-tenant white-labeling (one deployment = one institution)
- Real-time chat/notifications (deferred to Future Enhancements, Section 34)
- Mobile native apps (the web app will be responsive instead)

---

## 5. User Roles

### Student — can:
1. Register an account
2. Log in / log out
3. View own profile
4. Edit own profile
5. View available courses
6. Search/filter courses
7. Enroll in a course
8. View list of enrolled courses
9. Track their own progress per course
10. Upload permitted files (assignments, ID documents)
11. View their own uploaded files
12. Update their own progress where the course allows self-reported progress (e.g., marking a module complete)

### Admin — can:
1. Log in
2. View admin dashboard (system statistics)
3. View all students
4. Manage (edit/deactivate) students
5. Create courses
6. Edit courses
7. Delete courses
8. View all enrollments
9. Monitor all students' progress
10. Manage (view/delete) any uploaded file
11. View system-wide statistics

### RBAC Permission Matrix

| Action / Resource | Student (own data) | Student (others' data) | Admin |
|---|---|---|---|
| Register / Login | ✅ | — | ✅ (admin login separate) |
| View own profile | ✅ | ❌ | ✅ (any profile) |
| Edit own profile | ✅ | ❌ | ✅ (any profile) |
| View course catalog | ✅ | n/a | ✅ |
| Create/edit/delete course | ❌ | ❌ | ✅ |
| Enroll self in course | ✅ | ❌ | ❌ (admin doesn't enroll) |
| View own enrollments | ✅ | ❌ | ✅ (any student) |
| View all enrollments | ❌ | ❌ | ✅ |
| Update own progress | ✅ | ❌ | ✅ (override) |
| View all students' progress | ❌ | ❌ | ✅ |
| Upload own file | ✅ | ❌ | ❌ (admin doesn't upload on behalf) |
| View own files | ✅ | ❌ | ✅ (any student's files) |
| Delete own file | ✅ | ❌ | ✅ (any file, moderation) |
| View admin dashboard/stats | ❌ | ❌ | ✅ |
| Manage/deactivate a student | ❌ | ❌ | ✅ |

---

## 6. Functional Requirements

Priority uses MoSCoW: **MUST**, **SHOULD**, **COULD**.

### Authentication

| ID | Name | Description | Actor | Preconditions | Expected behavior | Success criteria | Priority |
|---|---|---|---|---|---|---|---|
| FR-AUTH-001 | Student registration | New student creates an account with name, email, password | Student | Email not already registered | System validates input, hashes password, creates user row with role=student | 201 response with user id; row exists in `users` table | MUST |
| FR-AUTH-002 | Duplicate email rejection | Prevent two accounts sharing an email | Student | Email already exists | System rejects with 409 Conflict | No duplicate row created; clear error message | MUST |
| FR-AUTH-003 | Login | Registered user logs in with email + password | Student/Admin | Account exists, is active | System verifies password hash, issues JWT | 200 with JWT + user profile; invalid creds return 401 | MUST |
| FR-AUTH-004 | Logout | User ends session | Student/Admin | User is authenticated | Client discards JWT; optional server-side token blacklist for the session | Subsequent requests with the old token are rejected after logout if blacklisting is implemented | SHOULD |
| FR-AUTH-005 | Password strength validation | Enforce minimum password rules | Student | Registration or password change | Reject passwords under 8 chars or missing a number/letter mix | 400 with validation message on weak password | MUST |
| FR-AUTH-006 | JWT expiration | Tokens expire after a fixed window | Student/Admin | Valid session | Access token expires after 24h (configurable); expired tokens rejected with 401 | Requests with expired token return 401 `TOKEN_EXPIRED` | MUST |
| FR-AUTH-007 | Protected route enforcement | Only authenticated users reach protected endpoints | Student/Admin | Any protected API call | Middleware verifies JWT signature and expiry before controller runs | Missing/invalid token → 401 on all protected routes | MUST |
| FR-AUTH-008 | Admin login separation | Admin accounts are seeded/created separately, not via public registration | Admin | N/A | Public `/register` only creates role=student; admin accounts are created via seed script or a protected admin-only endpoint | No public path grants role=admin | MUST |

### Student

| ID | Name | Description | Actor | Preconditions | Expected behavior | Success criteria | Priority |
|---|---|---|---|---|---|---|---|
| FR-STUDENT-001 | View profile | Student views own profile | Student | Authenticated | Returns profile fields excluding password hash | 200 with profile JSON | MUST |
| FR-STUDENT-002 | Edit profile | Student updates name/bio/phone | Student | Authenticated, owns resource | Updates allowed fields only; email change requires re-verification (SHOULD, can be deferred) | 200 with updated profile | MUST |
| FR-STUDENT-003 | View dashboard summary | Student sees enrolled course count, avg progress, recent files | Student | Authenticated | Aggregates from enrollments/progress/files tables scoped to `user_id` | 200 with summary object | SHOULD |

### Course

| ID | Name | Description | Actor | Preconditions | Expected behavior | Success criteria | Priority |
|---|---|---|---|---|---|---|---|
| FR-COURSE-001 | List courses | Anyone authenticated can browse the catalog | Student/Admin | Authenticated | Returns paginated list of active courses | 200 with array + pagination meta | MUST |
| FR-COURSE-002 | Search/filter courses | Filter by title/category | Student | Authenticated | Query param filters server-side | 200 with filtered results | SHOULD |
| FR-COURSE-003 | View course details | View single course | Student/Admin | Course exists | Returns full course record | 200; 404 if not found | MUST |
| FR-COURSE-004 | Create course | Admin adds a new course | Admin | role=admin | Validates required fields, inserts row | 201 with new course id | MUST |
| FR-COURSE-005 | Edit course | Admin updates a course | Admin | role=admin, course exists | Updates fields | 200 with updated course | MUST |
| FR-COURSE-006 | Delete course | Admin removes a course | Admin | role=admin, course exists | Soft-delete (is_active=false) recommended over hard delete to preserve enrollment history | 200/204; course no longer listed | MUST |

### Enrollment

| ID | Name | Description | Actor | Preconditions | Expected behavior | Success criteria | Priority |
|---|---|---|---|---|---|---|---|
| FR-ENROLL-001 | Enroll in course | Student self-enrolls | Student | Authenticated, not already enrolled, course active | Insert row in `enrollments`, create matching `progress` row at 0% | 201; duplicate enroll attempt returns 409 | MUST |
| FR-ENROLL-002 | View own enrollments | Student lists their courses | Student | Authenticated | Returns joined course + enrollment + progress data | 200 with array | MUST |
| FR-ENROLL-003 | Admin views all enrollments | Admin audits enrollment data | Admin | role=admin | Returns all enrollments, filterable by course/student | 200 with array | SHOULD |

### Progress

| ID | Name | Description | Actor | Preconditions | Expected behavior | Success criteria | Priority |
|---|---|---|---|---|---|---|---|
| FR-PROGRESS-001 | View own progress | Student checks progress per enrolled course | Student | Authenticated, enrolled | Returns progress % and status | 200 with array | MUST |
| FR-PROGRESS-002 | Update own progress | Student marks progress (e.g., 0–100%) | Student | Authenticated, owns enrollment | Validates 0–100 range, updates row, updates `updated_at` | 200 with updated value; out-of-range rejected 400 | MUST |
| FR-PROGRESS-003 | Admin views/overrides progress | Admin audits or corrects progress | Admin | role=admin | Same validation as student update | 200 | SHOULD |

### File

| ID | Name | Description | Actor | Preconditions | Expected behavior | Success criteria | Priority |
|---|---|---|---|---|---|---|---|
| FR-FILE-001 | Upload file | Student uploads a document | Student | Authenticated, file within type/size limits | File streamed to cloud storage, metadata row inserted | 201 with file metadata; oversized/wrong type rejected 400 | MUST |
| FR-FILE-002 | List own files | Student views their uploads | Student | Authenticated | Returns metadata rows scoped to `user_id` | 200 with array | MUST |
| FR-FILE-003 | Delete own file | Student removes a file | Student | Authenticated, owns file | Deletes from storage + DB row | 200/204 | SHOULD |
| FR-FILE-004 | Admin manages any file | Admin views/deletes any student's file | Admin | role=admin | Same as above without ownership check | 200/204 | SHOULD |

### Admin

| ID | Name | Description | Actor | Preconditions | Expected behavior | Success criteria | Priority |
|---|---|---|---|---|---|---|---|
| FR-ADMIN-001 | Dashboard statistics | Admin sees system-wide counts | Admin | role=admin | Aggregates totals: students, courses, enrollments, avg progress | 200 with stats object | MUST |
| FR-ADMIN-002 | List/manage students | Admin views and deactivates students | Admin | role=admin | Returns paginated student list; PATCH to set `is_active` | 200 | MUST |
| FR-ADMIN-003 | Recent activity feed | Admin sees recent registrations/enrollments | Admin | role=admin | Returns last N events ordered by created_at | 200 with array | COULD |

---

## 7. Authentication System

### Chosen approach: **self-implemented JWT + bcrypt**, in the Express backend.

**Decision rationale (cost / security / learning value / simplicity):**

| Criterion | Self-built JWT+bcrypt | Managed service (Supabase Auth / Clerk) |
|---|---|---|
| Cost | $0 forever, no per-MAU billing risk | $0 up to a free-tier MAU cap, then paid (e.g., Clerk bills past its free monthly-retained-user allowance; not a concern at student-project scale, but adds a vendor dependency) |
| Security | Fully within your control; must implement correctly (hashing, salting, expiry) — standard, well-documented patterns | Vendor handles hardening, MFA, breach detection — stronger out of the box |
| Learning value | Directly satisfies the "Authentication" learning outcome; you can explain every line in the viva | Lower — you'd be integrating an SDK, not building auth |
| Simplicity | A few well-understood npm packages (`bcrypt`, `jsonwebtoken`) | Very fast to integrate, but adds an external dependency and dashboard to manage |
| Project fit | Recommended for this PRD | Good fallback if time runs short — swap FR-AUTH-* implementation for Supabase Auth without changing the RBAC design |

**Recommendation: build it yourself.** It is the standard scope for a course project, keeps cost at zero indefinitely, and is the strongest fit for the stated learning outcomes.

### Flow

1. **Registration** (`POST /api/auth/register`)
   - Validate email format and password strength (min 8 chars, at least one letter and one number).
   - Check `users` table for existing email → 409 if duplicate.
   - Hash password with `bcrypt` (cost factor 10–12).
   - Insert user with `role = 'student'`.
   - Return 201 (do **not** auto-login by default; require explicit login — simpler to reason about and test).

2. **Login** (`POST /api/auth/login`)
   - Look up user by email.
   - Compare password with `bcrypt.compare`.
   - On success, sign a JWT containing `{ user_id, role }`, expiry 24h (or 1h access + 7-day refresh token if you want the extra learning depth — SHOULD, not MUST).
   - Return token + safe user profile (never the password hash).
   - On failure (no such user, wrong password), always return a generic 401 "Invalid email or password" — never reveal which field was wrong.

3. **Logout** (`POST /api/auth/logout`)
   - Stateless JWTs can't be truly revoked without a blacklist. For MVP: client deletes the token from storage. (SHOULD-level: maintain a short-lived server-side blacklist of revoked token IDs for extra credit.)

4. **Password hashing:** bcrypt only. Never store or log plaintext passwords. Never return the hash in any API response.

5. **JWT strategy:**
   - Secret stored in `JWT_SECRET` environment variable, never in source code.
   - Algorithm: HS256.
   - Payload: `user_id`, `role`, `iat`, `exp`. No sensitive data in the payload (JWTs are base64, not encrypted).
   - Expiration: 24 hours for MVP simplicity. Expired token → 401 with a machine-readable code (`TOKEN_EXPIRED`) so the frontend can redirect to login.

6. **Protected routes:** Express middleware (`requireAuth`) verifies the `Authorization: Bearer <token>` header on every protected route before the controller runs.

7. **Role verification:** A second middleware (`requireRole('admin')`) checks the decoded token's `role` claim. Chain both middlewares on admin-only routes.

8. **Unauthorized vs Forbidden:**
   - No token / invalid token → **401 Unauthorized**.
   - Valid token but wrong role or not the resource owner → **403 Forbidden**.

9. **Invalid credentials / duplicate email:** handled as above (401 / 409).

10. **Password requirements:** minimum 8 characters, at least one letter and one digit. (Document this in the UI so users aren't surprised.)

---

## 8. Role-Based Access Control

RBAC must be enforced at **every layer**, not just hidden buttons:

- **Frontend restrictions:** Admin-only pages/routes are hidden from students (better UX), and API calls a student shouldn't be able to make aren't even rendered as options. This is a UX convenience only — never a security boundary.
- **Backend restrictions (the real boundary):** Every protected Express route runs `requireAuth` then, where relevant, `requireRole('admin')` or an ownership check (`resource.user_id === req.user.id`).
- **API middleware chain (example):**
  ```js
  router.delete('/api/courses/:id', requireAuth, requireRole('admin'), courseController.deleteCourse);
  router.get('/api/students/profile', requireAuth, studentController.getOwnProfile);
  router.get('/api/files/:id', requireAuth, requireOwnershipOrAdmin('file'), fileController.getFile);
  ```
- **Database considerations:** Every query that returns "my data" must filter by `user_id = req.user.id` at the SQL level — never trust a client-supplied `user_id` in the request body/query string for ownership. Foreign keys (`ON DELETE CASCADE` where appropriate) keep referential integrity between users, enrollments, progress, and files.

---

## 9. Student Dashboard

**Layout:** top navigation bar (logo, links: Dashboard / Courses / My Courses / Profile / Logout) + main content area.

- **Statistics row:** cards showing "Enrolled Courses," "Average Progress %," "Files Uploaded."
- **Course cards:** grid of enrolled courses, each showing title, a progress bar, and a "Continue" button linking to course details.
- **Progress indicators:** horizontal progress bars (0–100%) per enrolled course; color shifts (e.g., red < 30%, yellow 30–70%, green > 70%) for a quick visual read.
- **Recent activity:** small list — "Enrolled in X," "Uploaded file Y," most recent first.
- **Uploaded files section:** table of filename, upload date, size, with view/delete actions.
- **Navigation:** persistent sidebar or top nav; profile avatar/menu in the corner.
- **Profile section:** name, email, edit button linking to `/profile`.

**UX intent:** the student should understand their standing (what they're enrolled in, how far along they are) within 2 seconds of landing on the page.

---

## 10. Admin Dashboard

- **Total students** (card)
- **Total courses** (card)
- **Total enrollments** (card)
- **Average progress across all students** (card)
- **Recent registrations** (table: name, email, date joined)
- **Recent enrollments** (table: student, course, date)
- **File management panel:** searchable table of all uploaded files with owner, size, date, delete action
- **Student management panel:** searchable/sortable table of all students with a "deactivate" toggle
- **Course management panel:** table of all courses with create/edit/delete actions, enrollment count per course

**UX intent:** the admin dashboard is an operations console — dense, table-heavy, oriented around quick scanning and bulk awareness rather than the friendlier, card-heavy student view.

---

## 11. Course Management

- **Course creation:** admin fills a form (title, description, category, instructor name, capacity, start date). Server validates required fields and inserts a row with `is_active = true`.
- **Course editing:** same form, pre-filled; PATCH/PUT updates only changed fields.
- **Course deletion:** soft-delete (`is_active = false`) is recommended over a hard `DELETE` so that historical enrollments/progress remain valid and queryable. A hard delete would orphan enrollment records or require `ON DELETE CASCADE`, which silently destroys student history — undesirable for an academic record system.
- **Course listing:** paginated, filterable by category/search term, only `is_active = true` shown to students (admins can see inactive too).
- **Course details:** full description, instructor, capacity vs. current enrollment count, "Enroll" button (disabled if already enrolled or course full).
- **Enrollment:** one row per (student, course) pair; a unique constraint on `(user_id, course_id)` prevents duplicate enrollment.
- **Enrollment restrictions:** block enrollment if course is inactive, already enrolled, or (optionally) at capacity.
- **Progress tracking:** each enrollment has exactly one corresponding `progress` row, created automatically at enrollment time with `percent_complete = 0`.

---

## 12. File Upload System

**Recommended storage: Supabase Storage** (bundled in the same free Supabase project as the database — avoids Cloudflare R2's mandatory credit-card-on-file requirement and avoids managing a second vendor).

- **Allowed file types:** PDF, DOCX, PNG, JPG (assignment submissions and ID/document proof). Reject executables and scripts outright (`.exe`, `.sh`, `.js`, etc.) as a security baseline.
- **Maximum file size:** 5 MB per file for MVP (comfortably under Supabase's free-tier 50 MB per-file storage limit and keeps the 1 GB total free storage budget usable by many students).
- **File naming:** never trust the client's filename for storage. Generate a unique key server-side, e.g. `uploads/{user_id}/{uuid}-{sanitized_original_name}`, and store the *original* filename separately in the database for display.
- **Storage architecture:** files live in Supabase Storage (an S3-compatible object store); the relational database stores only **metadata** (filename, size, MIME type, storage path, owner, timestamp) — never the binary file itself.
- **Upload process:**
  1. Client sends `multipart/form-data` to `POST /api/files/upload` with a valid JWT.
  2. Express (using `multer`, in-memory or temp-disk buffering) validates type/size.
  3. Backend uploads the buffer to Supabase Storage via the Supabase server-side SDK, using a **service-role key that never reaches the browser**.
  4. Backend inserts a metadata row referencing the returned storage path.
  5. Backend returns the metadata (not a public-forever URL) to the client.
- **Download process:** client requests `GET /api/files/:id`; backend checks ownership/role, then either streams the file through the backend or issues a short-lived signed URL from Supabase Storage (preferred — offloads bandwidth from your Render instance).
- **Delete process:** backend checks ownership/role, deletes the object from Supabase Storage, then deletes the metadata row (in that order, so a failed storage delete doesn't leave a dangling DB row silently).
- **Authorization:** only the owning student or an admin may view/delete a file (enforced server-side, see Section 8).
- **Security:** validate MIME type from the actual file content where feasible (not just the extension), enforce the size cap server-side (never trust a client-side check alone), and keep the storage bucket **private** — never a publicly-listable bucket — serving files only via authenticated backend requests or short-lived signed URLs.
- **Database metadata table:** see `files` table in Section 13.

---

## 13. Database Design

**Engine:** PostgreSQL (via Supabase's managed free-tier project).

### Tables

**users**

| Column | Type | PK | FK | Nullable | Default | Purpose |
|---|---|---|---|---|---|---|
| id | UUID | ✅ | | No | `gen_random_uuid()` | Primary identifier |
| name | VARCHAR(120) | | | No | — | Display name |
| email | VARCHAR(255) | | | No, UNIQUE | — | Login identifier |
| password_hash | TEXT | | | No | — | bcrypt hash, never returned to client |
| role | VARCHAR(20) | | | No | `'student'` | `student` \| `admin` |
| is_active | BOOLEAN | | | No | `true` | Deactivation flag |
| created_at | TIMESTAMPTZ | | | No | `now()` | Audit |
| updated_at | TIMESTAMPTZ | | | No | `now()` | Audit |

**courses**

| Column | Type | PK | FK | Nullable | Default | Purpose |
|---|---|---|---|---|---|---|
| id | UUID | ✅ | | No | `gen_random_uuid()` | Primary identifier |
| title | VARCHAR(200) | | | No | — | Course title |
| description | TEXT | | | Yes | — | Course details |
| category | VARCHAR(80) | | | Yes | — | Used for filtering |
| instructor_name | VARCHAR(120) | | | Yes | — | Display info |
| capacity | INTEGER | | | Yes | NULL | Max enrollments (NULL = unlimited) |
| is_active | BOOLEAN | | | No | `true` | Soft-delete flag |
| created_by | UUID | | → users.id | No | — | Admin who created it |
| created_at | TIMESTAMPTZ | | | No | `now()` | Audit |
| updated_at | TIMESTAMPTZ | | | No | `now()` | Audit |

**enrollments**

| Column | Type | PK | FK | Nullable | Default | Purpose |
|---|---|---|---|---|---|---|
| id | UUID | ✅ | | No | `gen_random_uuid()` | Primary identifier |
| user_id | UUID | | → users.id | No | — | Enrolled student |
| course_id | UUID | | → courses.id | No | — | Enrolled course |
| enrolled_at | TIMESTAMPTZ | | | No | `now()` | Audit |
| — | — | | | — | — | UNIQUE (user_id, course_id) prevents duplicate enrollment |

**progress**

| Column | Type | PK | FK | Nullable | Default | Purpose |
|---|---|---|---|---|---|---|
| id | UUID | ✅ | | No | `gen_random_uuid()` | Primary identifier |
| enrollment_id | UUID | | → enrollments.id, UNIQUE | No | — | One progress row per enrollment |
| percent_complete | SMALLINT | | | No | `0` | 0–100, CHECK constraint |
| status | VARCHAR(20) | | | No | `'not_started'` | `not_started` \| `in_progress` \| `completed` |
| updated_at | TIMESTAMPTZ | | | No | `now()` | Last update time |

**files**

| Column | Type | PK | FK | Nullable | Default | Purpose |
|---|---|---|---|---|---|---|
| id | UUID | ✅ | | No | `gen_random_uuid()` | Primary identifier |
| user_id | UUID | | → users.id | No | — | Owner |
| original_name | VARCHAR(255) | | | No | — | Filename shown to user |
| storage_path | TEXT | | | No | — | Path/key in Supabase Storage |
| mime_type | VARCHAR(100) | | | No | — | Validated file type |
| size_bytes | BIGINT | | | No | — | Enforced ≤ 5 MB at upload |
| uploaded_at | TIMESTAMPTZ | | | No | `now()` | Audit |

### ER Diagram (Mermaid)

```mermaid
erDiagram
    USERS ||--o{ ENROLLMENTS : "enrolls (student)"
    USERS ||--o{ FILES : "uploads"
    USERS ||--o{ COURSES : "creates (admin)"
    COURSES ||--o{ ENROLLMENTS : "has"
    ENROLLMENTS ||--|| PROGRESS : "tracks"

    USERS {
        uuid id PK
        varchar name
        varchar email UK
        text password_hash
        varchar role
        boolean is_active
        timestamptz created_at
    }
    COURSES {
        uuid id PK
        varchar title
        text description
        varchar category
        integer capacity
        boolean is_active
        uuid created_by FK
    }
    ENROLLMENTS {
        uuid id PK
        uuid user_id FK
        uuid course_id FK
        timestamptz enrolled_at
    }
    PROGRESS {
        uuid id PK
        uuid enrollment_id FK
        smallint percent_complete
        varchar status
    }
    FILES {
        uuid id PK
        uuid user_id FK
        varchar original_name
        text storage_path
        varchar mime_type
        bigint size_bytes
    }
```

### Relationships & Cardinality
- `users (1) → (many) courses` (admin as creator)
- `users (1) → (many) enrollments`
- `courses (1) → (many) enrollments`
- `enrollments (1) → (1) progress`
- `users (1) → (many) files`

### Index recommendations
- `users(email)` — UNIQUE index (login lookups)
- `enrollments(user_id, course_id)` — UNIQUE composite index (prevents duplicates, speeds "my courses" queries)
- `enrollments(course_id)` — index for admin "who's enrolled" queries
- `files(user_id)` — index for "my files" queries
- `courses(is_active, category)` — composite index for catalog browsing/filtering

### Constraints
- `progress.percent_complete` → `CHECK (percent_complete BETWEEN 0 AND 100)`
- `users.role` → `CHECK (role IN ('student','admin'))`
- Foreign keys use `ON DELETE CASCADE` for `enrollments → progress` and `files → users` scoped deletions, but `courses → enrollments` should use `ON DELETE RESTRICT` (prefer soft-delete on courses instead, see Section 11) to protect enrollment history.

---

## 14. API Design

All endpoints are prefixed `/api`. All protected endpoints require header `Authorization: Bearer <JWT>`.

### Authentication

| Method | URL | Auth | Role | Request body | Response | Errors |
|---|---|---|---|---|---|---|
| POST | /api/auth/register | No | — | `{name, email, password}` | 201 `{id, name, email}` | 400 validation, 409 duplicate email |
| POST | /api/auth/login | No | — | `{email, password}` | 200 `{token, user}` | 401 invalid credentials |
| POST | /api/auth/logout | Yes | any | — | 200 `{message}` | 401 no/invalid token |

### Students

| Method | URL | Auth | Role | Request body | Response | Errors |
|---|---|---|---|---|---|---|
| GET | /api/students/profile | Yes | student | — | 200 `{id, name, email, ...}` | 401 |
| PUT | /api/students/profile | Yes | student | `{name, phone?, bio?}` | 200 updated profile | 400, 401 |

### Courses

| Method | URL | Auth | Role | Request body | Response | Errors |
|---|---|---|---|---|---|---|
| GET | /api/courses | Yes | any | query: `?search=&category=&page=` | 200 `{items, total, page}` | 401 |
| GET | /api/courses/:id | Yes | any | — | 200 course object | 401, 404 |
| POST | /api/courses | Yes | admin | `{title, description, category, capacity}` | 201 course object | 400, 401, 403 |
| PUT | /api/courses/:id | Yes | admin | any updatable field | 200 updated course | 400, 401, 403, 404 |
| DELETE | /api/courses/:id | Yes | admin | — | 200/204 (soft-delete) | 401, 403, 404 |

### Enrollment

| Method | URL | Auth | Role | Request body | Response | Errors |
|---|---|---|---|---|---|---|
| POST | /api/courses/:id/enroll | Yes | student | — | 201 `{enrollment_id}` | 401, 404 (course), 409 (already enrolled) |
| GET | /api/students/courses | Yes | student | — | 200 array of enrolled courses + progress | 401 |

### Progress

| Method | URL | Auth | Role | Request body | Response | Errors |
|---|---|---|---|---|---|---|
| GET | /api/progress | Yes | student | — | 200 array of `{course_id, percent_complete, status}` | 401 |
| PUT | /api/progress/:courseId | Yes | student | `{percent_complete}` | 200 updated progress | 400 (out of range), 401, 404 |

### Files

| Method | URL | Auth | Role | Request body | Response | Errors |
|---|---|---|---|---|---|---|
| POST | /api/files/upload | Yes | student | multipart/form-data `file` | 201 file metadata | 400 (type/size), 401 |
| GET | /api/files | Yes | student/admin | — | 200 array of metadata (own, or any if admin+`?user_id=`) | 401 |
| DELETE | /api/files/:id | Yes | student(own)/admin | — | 200/204 | 401, 403, 404 |

### Admin

| Method | URL | Auth | Role | Request body | Response | Errors |
|---|---|---|---|---|---|---|
| GET | /api/admin/dashboard | Yes | admin | — | 200 `{totalStudents, totalCourses, totalEnrollments, avgProgress}` | 401, 403 |
| GET | /api/admin/students | Yes | admin | query: `?page=&search=` | 200 `{items, total}` | 401, 403 |
| GET | /api/admin/enrollments | Yes | admin | query: `?course_id=&user_id=` | 200 array | 401, 403 |

**Standard error shape** (all endpoints):
```json
{ "error": { "code": "INVALID_CREDENTIALS", "message": "Email or password is incorrect" } }
```

---

## 15. Recommended Technology Stack (Final)

| Layer | Technology |
|---|---|
| Frontend | **React** (Vite build tool) + Tailwind CSS |
| Backend | **Node.js + Express** |
| Database | **PostgreSQL** |
| Database provider | **Supabase** (free tier) |
| Storage | **Supabase Storage** (same project) |
| Authentication | Self-built **JWT (jsonwebtoken) + bcrypt** |
| Frontend hosting | **Vercel** (Hobby/free) |
| Backend hosting | **Render** (Free Web Service) |
| Code repository | **GitHub** |

### Why each was selected

- **React + Vite:** the most in-demand frontend skill for a resume, huge ecosystem, Vite gives instant dev server + fast builds without the added complexity (server components, routing conventions) of Next.js, which is unnecessary for a purely client-driven SPA talking to a separate API.
- **Node.js + Express:** same language across the stack (JavaScript/TypeScript) reduces context-switching for a solo student developer; Express is minimal, unopinionated, and the de-facto standard for teaching REST API construction.
- **PostgreSQL:** relational integrity (foreign keys, constraints) is exactly what a records system like this needs; it's also the project's explicit default per the source brief.
- **Supabase (DB + Storage in one project):** consolidates two of your riskiest integrations (database and file storage) into a single free vendor with a single dashboard and a single set of credentials — meaningfully simpler than juggling Neon + a separate storage provider, and it requires **no credit card**, unlike Cloudflare R2.
- **Self-built auth:** zero cost at any scale, directly satisfies the "Authentication" learning outcome, and avoids a vendor MAU cap or console you didn't build.
- **Vercel (frontend hosting):** best-in-class free static/SPA hosting, zero-config GitHub integration, generous bandwidth for a demo project, and free for non-commercial academic use (this project has no revenue, so it fits Vercel's Hobby terms).
- **Render (backend hosting):** the only mainstream platform that still gives a genuinely free, no-card, persistent Linux web service for a Node API — the trade-off (cold start after 15 min idle) is explained in Section 16 and is a non-issue for a viva demonstration where you can "wake" the service a minute before presenting.
- **GitHub:** required anyway for Vercel/Render CI/CD, and it's the standard for any dev portfolio.

---

## 16. Free-Tier Comparison

> All figures below reflect service documentation as researched in **August 2026**. Free tiers change; always re-check the official pricing page before relying on a number for a deadline. Sources are cited where uncertainty exists.

| Service | Purpose | Free tier | Important limits | Credit card? | Good for project? | Recommendation |
|---|---|---|---|---|---|---|
| **Supabase** | Postgres DB + Storage | 500 MB database, 1 GB file storage, 50,000 MAU (unused, since you're building custom auth), 5 GB egress/month, up to 2 active projects | Free projects **pause after 7 days of inactivity** (data retained, one click to resume); no automated backups on free tier | No | Yes — 500 MB is ample for course/student records at student-project scale | ✅ **Use** for DB + Storage |
| **Neon** | Postgres DB (alternative) | 0.5 GB storage/project, 100 CU-hours/month compute, up to 100 projects, no forced pause | Compute scales to zero after ~5 min idle (cold start on wake); storage is smaller than Supabase's | No | Yes, but you'd still need a separate storage vendor | Backup option if Supabase's pause behavior becomes a problem |
| **Render** | Backend (Express API) hosting | Free web service, 750 instance-hours/month | Spins down after **15 min idle**; cold start ~30–60s on next request; free Postgres (not used here) expires after 30 days | No | Yes — cold start is a non-issue for coursework demos | ✅ **Use** for backend |
| **Railway** | Backend hosting (alternative) | Previously had a no-card free tier; current plans are usage-credit based and typically require a card for meaningful use | Varies — verify current terms before choosing | Usually yes | Only if Render doesn't fit | Not selected |
| **Vercel** | Frontend hosting | Hobby: 100 GB bandwidth/month, 1M function invocations, unlimited deployments | **Personal/non-commercial use only** per Terms of Service — a student academic project with no revenue fits this | No | Yes | ✅ **Use** for frontend |
| **Netlify** | Frontend hosting (alternative) | Comparable free tier with monthly credit-based limits | Credit-based system, different monthly reset structure | No | Yes | Equally valid alternative to Vercel |
| **Cloudflare R2** | Object storage (alternative) | 10 GB storage, 1M writes, 10M reads/month, zero egress fees | **Requires a credit/debit card on file to activate**, even though usage stays free under the cap | **Yes** | Technically excellent, but conflicts with the "no card where possible" requirement | Not selected (kept as Section 34 future option) |
| **Clerk** | Managed auth (alternative) | 50,000 monthly retained users | Adds a vendor dependency and dashboard; dilutes the "build authentication" learning outcome | No | Good fallback if time-constrained | Documented as fallback in Section 7 |
| **GitHub** | Version control / CI trigger | Unlimited public/private repos, 2,000 free Actions minutes/month (public repos: more) | Actions minutes limited on private repos | No | Yes | ✅ **Use** |

---

## 17. $0 Deployment Architecture

```text
                     Student / Admin (browser)
                               │  HTTPS
                               ▼
                 ┌─────────────────────────┐
                 │   Vercel (Frontend)      │
                 │   React SPA (static)     │
                 └────────────┬─────────────┘
                               │  HTTPS + JSON (fetch/axios)
                               │  Authorization: Bearer <JWT>
                               ▼
                 ┌─────────────────────────┐
                 │   Render (Backend API)   │
                 │   Node.js + Express      │
                 │   JWT verify, RBAC,      │
                 │   bcrypt hashing         │
                 └───────┬─────────┬────────┘
                         │         │
             SQL (pg pool)         Storage SDK (service key)
                         │         │
                         ▼         ▼
             ┌───────────────────────────┐
             │        Supabase            │
             │  ┌──────────┐ ┌─────────┐  │
             │  │ Postgres │ │ Storage │  │
             │  └──────────┘ └─────────┘  │
             └───────────────────────────┘
```

**How the services communicate:**
1. Browser loads the React app (static bundle) from Vercel's CDN.
2. The React app calls the Render-hosted Express API over HTTPS, attaching the JWT from local storage/cookies as a Bearer token.
3. Express validates the token, applies RBAC middleware, then talks to Supabase's Postgres over a pooled SQL connection (`pg` or an ORM like Prisma) using `DATABASE_URL`.
4. For file operations, Express uses the Supabase JS SDK with a **server-only service-role key** to upload/download/delete objects in a private Storage bucket — the browser never talks to Supabase directly, so storage credentials never reach the client.
5. Express returns JSON to the React app, which renders it.

**Environment variables:** see Section 32.

**Secrets:** stored as environment variables in Vercel's and Render's dashboards (their "Environment Variables" settings panels), never committed to Git. `.env` is git-ignored locally.

**CORS:** Express uses the `cors` middleware, allow-listing only the deployed Vercel domain (and `localhost` during development) as an allowed origin — not `*`, since credentials/tokens are involved.

**HTTPS:** both Vercel and Render provision TLS automatically for their default domains — no certificate management needed.

**Database connection:** Supabase provides a pooled connection string (`postgresql://...`) suited for serverless/ephemeral connections from Render; use it directly as `DATABASE_URL`.

**Storage credentials:** Supabase project URL + service-role key, stored only as Render environment variables, used only in backend code — never shipped to the React bundle.

**Deployment process:** push to GitHub → Vercel and Render each watch the connected repo (frontend and backend directories/branches respectively) → automatic build + deploy on every push to `main`.

---

## 18. Security Requirements

- **Password hashing:** bcrypt, cost factor ≥ 10. Never store/log plaintext.
- **Authentication:** JWT (HS256), 24h expiry, secret in env var.
- **Authorization:** enforced server-side on every protected route (Section 8), never trusted from the frontend alone.
- **RBAC:** `requireAuth` + `requireRole`/ownership-check middleware chain on all mutating and sensitive-read routes.
- **Input validation:** validate/sanitize all request bodies server-side (e.g., with `zod` or `express-validator`) — never trust client-side validation alone.
- **SQL injection prevention:** always use parameterized queries or an ORM/query builder (`pg` with placeholders, or Prisma/Knex) — never string-concatenate user input into SQL.
- **XSS protection:** React escapes rendered content by default; avoid `dangerouslySetInnerHTML`; sanitize any user-generated HTML if ever displayed.
- **CSRF considerations:** since auth uses a Bearer token in an `Authorization` header (not an ambient cookie), classic CSRF risk is low; if you switch to cookie-based JWT storage, add CSRF tokens and `SameSite=Strict` cookies.
- **CORS:** allow-list only the deployed frontend origin (Section 17).
- **Secure HTTP headers:** use `helmet` middleware in Express (sets sensible defaults: `X-Content-Type-Options`, `X-Frame-Options`, etc.).
- **File upload validation:** type allow-list, size cap (5 MB), server-side re-check even if the frontend also checks.
- **File size limits:** enforced both in `multer` config and in application logic.
- **Rate limiting:** basic `express-rate-limit` on `/api/auth/login` and `/api/auth/register` to slow brute-force attempts (SHOULD, easy add).
- **Secrets management:** all secrets in environment variables (Vercel/Render dashboards), never in Git history.
- **Error handling:** a centralized Express error-handling middleware returns generic messages to clients (`"Something went wrong"`) while logging full stack traces server-side only — never leak stack traces to the client.
- **Logging:** log requests/errors server-side (e.g., `morgan` for HTTP logs); never log passwords, tokens, or full card/PII data (not applicable here, but good habit).

This is intentionally scoped to **appropriate, explainable security for a student project** — not enterprise controls like WAFs, SOC2 audits, or intrusion detection.

---

## 19. Non-Functional Requirements

| Category | Target (realistic for a college project) |
|---|---|
| **Performance** | API responses < 500 ms under normal load (excluding Render's cold-start delay after idle); frontend initial load < 3s on a typical connection |
| **Security** | See Section 18; no plaintext secrets; HTTPS everywhere |
| **Availability** | Best-effort; free-tier cold starts and Supabase's 7-day pause are acceptable and documented, not "5 nines" |
| **Scalability** | Not a goal for MVP; schema and stack chosen so a future upgrade path (paid tiers) exists without a rewrite |
| **Usability** | A first-time student user can register, browse, and enroll in a course without instructions |
| **Accessibility** | Semantic HTML, sufficient color contrast, keyboard-navigable forms (WCAG AA as a best-effort target, not a hard certification requirement) |
| **Maintainability** | Consistent folder structure (Section 23), commented code, a README covering setup |
| **Browser compatibility** | Latest two versions of Chrome, Firefox, Edge, Safari |

---

## 20. UX/UI Specification

For each screen: purpose, key components, and states.

1. **Landing page** — Purpose: explain the product, drive to register/login. Components: hero text, CTA buttons ("Get Started," "Login"), feature highlights. Empty/loading/error states: n/a (static). Mobile: stacked hero, hamburger nav.
2. **Registration** — Purpose: create an account. Form: name, email, password, confirm password. Success: redirect to login with a success toast. Error state: inline field errors (weak password, duplicate email). Loading: disable submit button + spinner during request.
3. **Login** — Purpose: authenticate. Form: email, password. Error: single generic "Invalid email or password" message. Success: redirect to role-appropriate dashboard.
4. **Student dashboard** — see Section 9. Empty state: "You haven't enrolled in any courses yet" with a "Browse Courses" CTA. Loading: skeleton cards.
5. **Courses (catalog)** — Purpose: browse/search all courses. Components: search bar, category filter, course grid/cards, pagination. Empty state: "No courses match your search."
6. **Course details** — Purpose: view one course, enroll. Components: title, description, instructor, capacity/seats left, Enroll button (disabled + labeled "Already Enrolled" if applicable).
7. **My courses** — Purpose: list of enrolled courses with progress. Components: course cards with progress bar, "Update Progress" control.
8. **Progress page** — Purpose: focused view/update of progress for one course. Components: slider or numeric input (0–100%), status badge, save button. Success state: toast + updated bar.
9. **File upload** — Purpose: upload a document. Components: drag-and-drop/file picker, allowed-types hint, progress bar during upload, list of previously uploaded files with delete icons. Error state: "File too large" / "Unsupported file type" inline messages.
10. **Profile** — Purpose: view/edit personal info. Components: form (name, phone, bio), read-only email, save button.
11. **Admin dashboard** — see Section 10. Loading: skeleton stat cards.
12. **Student management (admin)** — Purpose: browse/deactivate students. Components: searchable/sortable table, status toggle, pagination.
13. **Course management (admin)** — Purpose: CRUD courses. Components: table + "New Course" button opening a modal/form; edit/delete row actions with a confirm dialog on delete.
14. **File management (admin)** — Purpose: audit/moderate all uploaded files. Components: searchable table (owner, filename, date, size), delete action with confirm dialog.

**Cross-cutting UX rules:** every destructive action (delete course, delete file, deactivate student) requires a confirmation dialog. Every form shows inline validation errors next to the offending field. Every async action shows a loading indicator and either a success toast or an inline error.

---

## 21. User Flows

### Student registration
```mermaid
flowchart TD
    A[Visit landing page] --> B[Click Register]
    B --> C[Fill name/email/password]
    C --> D{Valid input?}
    D -- No --> C
    D -- Yes --> E[POST /api/auth/register]
    E --> F{Email already exists?}
    F -- Yes --> G[Show 409 error]
    F -- No --> H[Account created - 201]
    H --> I[Redirect to Login]
```

### Student login
```mermaid
flowchart TD
    A[Enter email/password] --> B[POST /api/auth/login]
    B --> C{Credentials valid?}
    C -- No --> D[Show generic error]
    C -- Yes --> E[Receive JWT]
    E --> F[Store token client-side]
    F --> G[Redirect to Student Dashboard]
```

### Student enrolls in a course
```mermaid
flowchart TD
    A[Browse Courses] --> B[Open Course Details]
    B --> C[Click Enroll]
    C --> D[POST /api/courses/:id/enroll]
    D --> E{Already enrolled?}
    E -- Yes --> F[Show 409 - already enrolled]
    E -- No --> G[Create enrollment + progress row]
    G --> H[Show success, update My Courses]
```

### Student tracks/updates progress
```mermaid
flowchart TD
    A[Open My Courses] --> B[Select a course]
    B --> C[Adjust progress slider]
    C --> D[PUT /api/progress/:courseId]
    D --> E{0-100 valid?}
    E -- No --> F[Show validation error]
    E -- Yes --> G[Update DB, return new value]
    G --> H[Update progress bar in UI]
```

### Student uploads a file
```mermaid
flowchart TD
    A[Open File Upload screen] --> B[Select file]
    B --> C{Type/size valid?}
    C -- No --> D[Show inline error]
    C -- Yes --> E[POST /api/files/upload multipart]
    E --> F[Backend validates again server-side]
    F --> G[Upload to Supabase Storage]
    G --> H[Insert metadata row]
    H --> I[Show file in list]
```

### Admin logs in
```mermaid
flowchart TD
    A[Admin login form] --> B[POST /api/auth/login]
    B --> C{role = admin?}
    C -- No --> D[Redirect to student dashboard]
    C -- Yes --> E[Redirect to Admin Dashboard]
```

### Admin creates a course
```mermaid
flowchart TD
    A[Admin Course Management] --> B[Click New Course]
    B --> C[Fill course form]
    C --> D[POST /api/courses]
    D --> E{role=admin verified server-side?}
    E -- No --> F[403 Forbidden]
    E -- Yes --> G[Course created - 201]
    G --> H[Refresh course table]
```

### Admin manages a student
```mermaid
flowchart TD
    A[Admin Student Management] --> B[Search/select student]
    B --> C[Click Deactivate]
    C --> D[Confirm dialog]
    D -- Cancel --> B
    D -- Confirm --> E[PATCH is_active=false]
    E --> F[Student can no longer log in]
```

### Admin views progress
```mermaid
flowchart TD
    A[Admin Dashboard] --> B[Open Enrollments/Progress panel]
    B --> C[GET /api/admin/enrollments]
    C --> D[Render table: student, course, percent_complete]
    D --> E[Optional: filter by course or student]
```

---

## 22. System Architecture

### High-level architecture
```mermaid
flowchart LR
    U[Student/Admin Browser] -->|HTTPS| FE[React SPA on Vercel]
    FE -->|REST/JSON + JWT| BE[Express API on Render]
    BE -->|SQL| DB[(Supabase Postgres)]
    BE -->|Storage SDK| ST[(Supabase Storage)]
```

### Frontend architecture
```mermaid
flowchart TD
    App --> Router[React Router]
    Router --> Pages[Pages: Login/Register/Dashboard/Courses/Profile/Admin*]
    Pages --> Components[Reusable Components: Navbar, CourseCard, ProgressBar, FileList]
    Pages --> API[api/ - fetch wrapper with JWT header injection]
    App --> AuthContext[AuthContext - stores JWT + user, role]
```

### Backend architecture
```mermaid
flowchart TD
    Server[Express app.js] --> MW1[helmet, cors, json parser]
    MW1 --> Routes[routes/ auth, students, courses, enrollments, progress, files, admin]
    Routes --> MWAuth[requireAuth / requireRole middleware]
    MWAuth --> Controllers[controllers/]
    Controllers --> Services[services/ - business logic]
    Services --> DBLayer[db/ - pg pool / Prisma client]
    Services --> StorageLayer[storage/ - Supabase Storage SDK wrapper]
```

### Database architecture
- Single Supabase Postgres instance, one schema (`public`), five core tables (Section 13), enforced via foreign keys and check constraints rather than application-only validation where possible.

### Storage architecture
- Single private Supabase Storage bucket (e.g., `student-files`), objects keyed by `{user_id}/{uuid}-{filename}`, accessed only through the backend's service-role credentials.

### Authentication architecture
```mermaid
sequenceDiagram
    participant C as Client (React)
    participant A as API (Express)
    participant D as Database

    C->>A: POST /api/auth/login {email, password}
    A->>D: SELECT user WHERE email=?
    D-->>A: user row (incl. password_hash)
    A->>A: bcrypt.compare(password, password_hash)
    A->>A: jwt.sign({user_id, role})
    A-->>C: 200 {token, user}
    C->>C: store token
    C->>A: GET /api/students/profile (Authorization: Bearer token)
    A->>A: jwt.verify(token)
    A-->>C: 200 profile data
```

---

## 23. Project Folder Structure

```text
student-management-system/
├── frontend/                  # React + Vite app
│   ├── src/
│   │   ├── api/                # fetch wrappers, attaches JWT
│   │   ├── components/         # Navbar, CourseCard, ProgressBar, FileUpload, etc.
│   │   ├── context/             # AuthContext (user, token, role)
│   │   ├── pages/                # Login, Register, StudentDashboard, AdminDashboard, Courses, CourseDetails, Profile, etc.
│   │   ├── routes/               # Route definitions incl. ProtectedRoute/AdminRoute wrappers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── backend/                   # Node.js + Express API
│   ├── src/
│   │   ├── routes/              # auth.routes.js, courses.routes.js, etc.
│   │   ├── controllers/         # request/response handling
│   │   ├── services/             # business logic (enroll, progress calc, etc.)
│   │   ├── middleware/           # requireAuth, requireRole, errorHandler, rateLimiter
│   │   ├── db/                   # db connection pool / Prisma client + migrations
│   │   ├── storage/               # Supabase Storage SDK wrapper
│   │   ├── validators/            # zod/express-validator schemas
│   │   └── app.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── database/
│   ├── schema.sql               # DDL for all tables, constraints, indexes
│   └── seed.sql                 # sample courses + one admin account
│
├── docs/
│   ├── PRD.md                    # this document
│   ├── API.md                     # generated/curated API reference
│   └── architecture-diagrams/
│
├── tests/
│   ├── backend/                  # Jest/Supertest API tests
│   └── frontend/                 # React Testing Library component tests
│
├── .gitignore
└── README.md
```

**Purpose of key folders:**
- `frontend/src/context` — centralizes auth state so any component can check `user.role` without prop-drilling.
- `backend/src/middleware` — where RBAC is actually enforced (Section 8); this is the security-critical folder.
- `database/schema.sql` — the single source of truth for the DB structure, runnable against a fresh Supabase project.
- `tests/` — separated from source so CI can target it independently.

---

## 24. Development Phases

| Phase | Tasks | Dependencies | Expected output | Definition of done |
|---|---|---|---|---|
| **1. Project setup** | Init GitHub repo, scaffold `frontend/` (Vite) and `backend/` (Express), configure ESLint/Prettier | None | Runnable "hello world" on both sides | `npm run dev` works in both folders, pushed to GitHub |
| **2. Database** | Create Supabase project, write `schema.sql`, apply it, write `seed.sql` | Phase 1 | Live Postgres instance with all 5 tables | Tables visible in Supabase dashboard; seed data loads without error |
| **3. Authentication** | Implement register/login/logout, bcrypt, JWT, `requireAuth` middleware | Phase 2 | Working `/api/auth/*` endpoints | Postman collection shows 201/200/401/409 all behaving per Section 7 |
| **4. Student functionality** | Profile view/edit, dashboard summary endpoint | Phase 3 | `/api/students/*` endpoints + basic dashboard page | Student can view/edit own profile end-to-end |
| **5. Course functionality** | Course CRUD (admin), catalog + details (student), enrollment, progress | Phase 3 | `/api/courses/*`, `/api/progress/*` endpoints + pages | Student can browse, enroll, and update progress end-to-end |
| **6. File upload** | Supabase Storage bucket setup, upload/list/delete endpoints, upload UI | Phase 3 | `/api/files/*` endpoints + File Upload page | Student can upload, see, and delete their own file |
| **7. Admin panel** | Admin dashboard stats, student management, file moderation | Phases 4–6 | `/api/admin/*` endpoints + Admin pages | Admin can see stats and manage students/courses/files |
| **8. Security hardening** | helmet, rate limiting, input validation pass, review RBAC on every route | Phases 3–7 | Hardened backend | Manual pen-test checklist (Section 18) passes |
| **9. Testing** | Write unit/API/integration tests (Section 26) | Phases 3–8 | Test suite | All critical-path tests green in CI |
| **10. Deployment** | Deploy backend to Render, frontend to Vercel, configure env vars, smoke test in production | Phases 1–9 | Public URLs | Full user flow works on the live URLs |

---

## 25. MVP Scope

### MUST HAVE
- Student registration/login/logout
- Admin login (seeded account)
- JWT-based auth + RBAC middleware
- Student profile view/edit
- Course catalog (list, view details)
- Admin course CRUD
- Course enrollment
- Progress view/update
- File upload/list/delete (student), file moderation (admin)
- Student dashboard, Admin dashboard
- Deployment to Vercel + Render + Supabase

### SHOULD HAVE
- Course search/filter
- Admin recent-activity feed
- Server-side token blacklist on logout
- Rate limiting on auth endpoints

### NICE TO HAVE
- Refresh token flow
- Course capacity enforcement
- Email verification (deferred — see Section 34)

---

## 26. Testing Strategy

- **Unit testing:** Jest for backend business logic (e.g., progress validation, password strength check) in isolation from Express/DB.
- **API testing:** Supertest + Jest hitting real (test-database) endpoints — register → login → enroll → progress flow.
- **Integration testing:** full request → middleware → controller → DB round trip against a Supabase test project or a local Postgres via Docker for CI speed.
- **Authentication testing:** valid login, invalid password, expired token, missing token, malformed token.
- **RBAC testing:** student hitting an admin-only route → expect 403; admin hitting any route → expect 200; unauthenticated request → expect 401.
- **File upload testing:** valid PDF under 5MB → 201; oversized file → 400; disallowed type (.exe) → 400; unauthenticated upload → 401.
- **Database testing:** unique constraint on `(user_id, course_id)` actually rejects a duplicate enrollment at the DB level.
- **UI testing:** React Testing Library — form validation messages render, protected routes redirect unauthenticated users to login.
- **End-to-end testing (optional, SHOULD):** Playwright/Cypress script covering register → login → enroll → upload → logout.

### Example test cases

| Test | Input | Expected result |
|---|---|---|
| Register with existing email | Valid name/password, duplicate email | 409 Conflict |
| Login with wrong password | Correct email, wrong password | 401, generic message |
| Access admin route as student | Valid student JWT, `DELETE /api/courses/:id` | 403 Forbidden |
| Enroll twice in the same course | Valid student JWT, same course id twice | Second call: 409 Conflict |
| Update progress out of range | `{percent_complete: 150}` | 400 validation error |
| Upload 10MB file | File > 5MB | 400, "File too large" |
| Upload .exe file | Disallowed MIME type | 400, "Unsupported file type" |

---

## 27. Acceptance Criteria (Given/When/Then)

- **Registration:** *Given* a new user provides a unique email and a valid password, *when* they submit the registration form, *then* the system creates their account with role `student` and returns a success response.
- **Duplicate email:** *Given* an email already exists in the system, *when* a user tries to register with that email, *then* the system rejects the request with a 409 error and does not create a new row.
- **Login:** *Given* a registered student, *when* the student enters valid credentials, *then* the system authenticates the student and redirects them to the student dashboard.
- **Invalid login:** *Given* a registered user, *when* they submit an incorrect password, *then* the system returns a generic "invalid email or password" error without revealing which field was wrong.
- **RBAC enforcement:** *Given* a logged-in student, *when* they attempt to call `DELETE /api/courses/:id` directly (e.g., via Postman), *then* the system returns 403 Forbidden regardless of what the frontend UI shows.
- **Enrollment:** *Given* a logged-in student viewing an active course they are not enrolled in, *when* they click "Enroll," *then* the system creates an enrollment and an associated progress record initialized at 0%.
- **Duplicate enrollment:** *Given* a student already enrolled in a course, *when* they attempt to enroll again, *then* the system returns a 409 error and does not create a duplicate row.
- **Progress update:** *Given* an enrolled student, *when* they set progress to a value between 0 and 100, *then* the system saves the value and reflects it in the UI immediately.
- **Invalid progress:** *Given* an enrolled student, *when* they attempt to set progress to 150, *then* the system rejects the request with a 400 validation error.
- **File upload:** *Given* a logged-in student, *when* they upload a PDF under 5MB, *then* the system stores the file in Supabase Storage and creates a matching metadata row visible in "My Files."
- **File type rejection:** *Given* a logged-in student, *when* they attempt to upload a `.exe` file, *then* the system rejects the upload with a 400 error before it reaches storage.
- **Admin dashboard:** *Given* an authenticated admin, *when* they open the admin dashboard, *then* the system displays accurate counts of total students, courses, enrollments, and average progress.
- **Course deletion:** *Given* an admin viewing the course management panel, *when* they delete a course with existing enrollments, *then* the system soft-deletes the course (sets `is_active = false`) rather than destroying enrollment history.

---

## 28. Error Handling

| Scenario | HTTP status | Client-facing message |
|---|---|---|
| Invalid login | 401 | "Invalid email or password" |
| Duplicate registration | 409 | "An account with this email already exists" |
| Invalid/nonexistent course | 404 | "Course not found" |
| Unauthorized access (no/invalid token) | 401 | "Please log in to continue" |
| Forbidden admin access (wrong role) | 403 | "You don't have permission to perform this action" |
| Invalid file (type) | 400 | "Unsupported file type. Allowed: PDF, DOCX, PNG, JPG" |
| File too large | 400 | "File exceeds the 5MB limit" |
| Database failure | 500 | "Something went wrong. Please try again." (log full details server-side only) |
| Network failure (client-side) | n/a (frontend) | "Network error — check your connection and try again" with a retry button |
| Expired authentication | 401 with `code: TOKEN_EXPIRED` | "Your session has expired. Please log in again." |
| Missing required fields | 400 | Field-level inline message, e.g. "Title is required" |

---

## 29. Risks and Mitigations

| Risk | Category | Mitigation |
|---|---|---|
| Supabase free project pauses after 7 days idle | Free-tier limitation | Manually resume before demos; optionally add a scheduled GitHub Actions ping to keep it warm (public repos run Actions free) |
| Render free web service cold-starts after 15 min idle | Free-tier limitation | Wake the service ~2 minutes before a live demo/viva; document this in the deployment guide/README |
| Free-tier limits change or a service is discontinued | Service shutdown/change | Keep the schema and API decoupled from any one vendor (standard Postgres, standard S3-style storage) so migrating to Neon/another provider is a config change, not a rewrite |
| Supabase 500MB DB / 1GB storage exceeded | Storage limitations | Unlikely at student-project scale; if approached, prune test data or evaluate Neon (larger free storage) |
| Deployment misconfiguration (env vars, CORS) | Deployment problems | Maintain `.env.example` files; test against the deployed URLs before the deadline, not just localhost |
| Authentication vulnerabilities (weak secret, no rate limiting) | Authentication vulnerabilities | Use a long random `JWT_SECRET`, add `express-rate-limit` on auth routes, never log secrets |
| Data loss (no automated backups on free Postgres) | Database problems | Periodically export `pg_dump` manually before major milestones (Section 30) |
| Feature creep beyond MVP | Scope creep | Enforce the MoSCoW list in Section 25; anything not MUST/SHOULD goes to Section 34 |
| Running out of time before the deadline | Time constraints | Follow the phase order in Section 24; Phases 1–7 are non-negotiable, Phase 8–9 can be scoped down if needed |

---

## 30. Backup and Recovery

- **Database backup:** run `pg_dump` against the Supabase connection string manually before major milestones (end of each development phase) and store the `.sql` dump in a private location (not committed to a public repo). This is a manual process since automated backups require a paid Supabase tier.
- **Code backup:** GitHub is the backup — commit frequently, push to a remote branch, tag releases (`v1.0-mvp`, etc.).
- **File backup:** Supabase Storage is itself the durable store for uploaded files; for extra safety before a viva, download a copy of the bucket contents via the Supabase dashboard.
- **Recovery procedure:** if the Supabase project is lost/reset, recreate it from `database/schema.sql` + the most recent `pg_dump`, and re-point the `DATABASE_URL`/storage env vars in Render.

---

## 31. Deployment Guide (high level)

1. **GitHub:** push `frontend/` and `backend/` (monorepo or two repos — either works; a monorepo is simpler for a solo student) to a GitHub repository.
2. **Database:** create a free Supabase project → run `database/schema.sql` in the SQL editor → note the `DATABASE_URL` connection string from Project Settings → Database.
3. **Storage:** in the same Supabase project, create a private Storage bucket (e.g., `student-files`) → note the project URL and the `service_role` key from Project Settings → API.
4. **Backend:** create a new Render Web Service, connect the GitHub repo (root: `backend/`), set the build command (`npm install`) and start command (`node server.js`), add environment variables (Section 32), deploy.
5. **Frontend:** create a new Vercel project, connect the GitHub repo (root: `frontend/`), set the `VITE_API_URL` environment variable to the Render backend's public URL, deploy.
6. **Environment variables:** set on both platforms' dashboards (never in code) — see Section 32.
7. **Production testing:** run through the full flow (register → login → enroll → upload → admin review) against the live URLs before considering the deployment done.

---

## 32. Environment Variables

**Backend (`backend/.env`):**
```
DATABASE_URL=            # Supabase Postgres connection string
JWT_SECRET=               # long random string, never reused across environments
JWT_EXPIRES_IN=24h
SUPABASE_URL=              # Supabase project URL
SUPABASE_SERVICE_ROLE_KEY= # server-only, never exposed to frontend
SUPABASE_STORAGE_BUCKET=   # e.g., student-files
FRONTEND_ORIGIN=            # deployed Vercel URL, for CORS allow-list
PORT=5000
```

**Frontend (`frontend/.env`):**
```
VITE_API_URL=              # deployed Render backend URL
```

No real secrets are included above — these are placeholder variable names only.

---

## 33. Academic/Project Documentation

**Mapping to learning outcomes:**

| Learning outcome | Where demonstrated |
|---|---|
| SaaS Application Development | Full-stack app with distinct roles (student/admin), Sections 5–14 |
| Cloud Deployment | Vercel + Render + Supabase, Sections 17, 31 |
| Authentication | Self-built bcrypt + JWT flow, Section 7 |
| Database Integration | Normalized PostgreSQL schema, Section 13 |
| Cloud Storage | Supabase Storage integration, Section 12 |
| RBAC | Middleware-enforced role/ownership checks, Section 8 |
| REST APIs | Full endpoint design with status codes, Section 14 |
| Software Testing | Unit/API/integration/RBAC/file tests, Section 26 |

**Suggested viva/presentation demonstration:**
1. Live register + login as a student (show the JWT in browser dev tools; explain what it does and doesn't contain).
2. Attempt to call an admin-only endpoint as a student via Postman → show the 403 to prove backend RBAC (not just hidden buttons).
3. Browse courses, enroll, update progress live.
4. Upload a file, show it appears in Supabase Storage's dashboard.
5. Log in as admin, show the dashboard stats update after the actions above.
6. Walk through the ER diagram and explain one foreign key / one constraint choice (e.g., why courses are soft-deleted).
7. Show the deployed URLs working live (not just localhost) — this is the strongest "cloud deployment" evidence.
8. Briefly show one automated test running green in the terminal.

---

## 34. Future Enhancements (explicitly out of MVP scope)

- Email verification on registration
- Password reset via email
- Real-time notifications (enrollment confirmations, progress reminders)
- Attendance tracking
- Course content delivery (video/slides within the platform)
- Quizzes/assessments with auto-grading
- Certificates on course completion
- Analytics dashboards (trends over time, cohort comparisons)
- Native mobile application
- AI-assisted learning recommendations
- Migration to Cloudflare R2 or a paid storage tier if usage outgrows Supabase's free storage
- Refresh-token rotation for stronger session security

---

## 35. Final Recommended Architecture

- **Frontend:** React (Vite) + Tailwind CSS, hosted on Vercel
- **Backend:** Node.js + Express REST API, hosted on Render
- **Database:** PostgreSQL, managed by Supabase
- **Authentication:** Self-built JWT + bcrypt (no third-party auth vendor)
- **Storage:** Supabase Storage (private bucket, backend-mediated access)
- **Hosting:** Vercel (frontend) + Render (backend) + Supabase (data/storage) — three vendors total
- **Repository:** GitHub
- **Development tools:** VS Code, Postman/Thunder Client, Git, Docker (optional, for local Postgres parity — not required since Supabase provides a live dev database)

**Estimated monthly cost: $0.00.**

**Can $0 be guaranteed?** Yes, for normal student/demo usage, with two caveats that are about *availability*, not *cost*:
1. Render's free web service cold-starts after 15 minutes of inactivity (30–60s delay on the next request) — never triggers a charge, just a delay.
2. Supabase's free project pauses after 7 days of no API activity — data is retained and it resumes with one click or the next request; it never auto-upgrades to a paid plan or charges a card, because no card is on file.

No component in this stack requires a credit card, so there is no possibility of an unexpected charge — the worst case is a paused/slept service, never a bill.

---

## 36. Final Build Checklist

- [ ] Project setup (GitHub repo, frontend + backend scaffolds)
- [ ] Git repository (initial commit, `.gitignore` for `node_modules`/`.env`)
- [ ] Database (Supabase project created, `schema.sql` applied, seed data loaded)
- [ ] Authentication (register, login, logout, bcrypt, JWT middleware)
- [ ] RBAC (`requireAuth`, `requireRole`, ownership checks on every protected route)
- [ ] Student dashboard (stats, course cards, progress bars, file list)
- [ ] Admin dashboard (stats, recent activity)
- [ ] Courses (catalog, details, admin CRUD)
- [ ] Enrollment (enroll endpoint + duplicate prevention)
- [ ] Progress (view/update endpoints + validation)
- [ ] File upload (upload/list/delete, type/size validation, Supabase Storage integration)
- [ ] API (all endpoints from Section 14 implemented and matching documented contracts)
- [ ] Security (helmet, rate limiting, input validation, centralized error handler)
- [ ] Testing (unit, API, RBAC, file upload tests passing)
- [ ] Deployment (Vercel + Render + Supabase live, env vars configured, CORS locked down)
- [ ] Documentation (README with setup instructions, this PRD, API reference)
- [ ] Final demonstration (viva checklist from Section 33 rehearsed end-to-end on the live deployment)

---

*End of PRD. This document is the single source of truth for implementation. Any change to scope, stack, or schema should be reflected here before code is written against it.*
