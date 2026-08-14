# EduTrack Viva & Examiner Checklist

This document is designed to help you prepare for an academic demonstration or viva voce examination for the EduTrack project.

## 1. Core Project Overview
**What does the project do?**
EduTrack is a cloud-based Student Management System where students can register, view the course catalog, enroll in courses, track their completion progress, and upload necessary documents. Administrators have a centralized dashboard to oversee all operations, toggle user accounts, manage course capacities, and verify enrollments and documents.

## 2. Technology Choices & Justification
- **Why React/Vite?**
  React provides a component-based architecture which makes the UI highly reusable and state management predictable. Vite is used instead of Create React App or Webpack because of its incredibly fast Hot Module Replacement (HMR) and optimized esbuild processes.
- **Why Node.js/Express?**
  Node.js allows using JavaScript across the entire stack, reducing context switching. Express is a minimalist framework that is highly extensible for building RESTful APIs.
- **Why PostgreSQL?**
  A relational database was chosen over NoSQL (like MongoDB) because the data is highly structured with clear relationships (e.g., Many-to-Many between Users and Courses via Enrollments). PostgreSQL ensures ACID compliance and data integrity through foreign keys.
- **Why Supabase Storage?**
  Handling binary files directly in a database is inefficient. Supabase (built on AWS S3/Azure Blob Storage architecture) provides a dedicated, optimized object storage service with built-in security via signed URLs.

## 3. Architecture & Security
- **How does JWT Authentication work?**
  When a user logs in, the server verifies the password and creates a JSON Web Token containing the user's ID and role, signed with a secret key. This token is sent to the client and stored in localStorage. For subsequent requests, the client attaches this token in the `Authorization: Bearer <token>` header. The server's `requireAuth` middleware verifies the signature to ensure the user is authenticated.
- **How does bcrypt protect passwords?**
  `bcrypt` automatically adds a random "salt" to the password before hashing it. This prevents attackers from using precomputed rainbow tables to crack passwords, even if the database is compromised.
- **How does Role-Based Access Control (RBAC) work?**
  Users are assigned a `role` (student or admin) in the database. The `requireRole('admin')` middleware on the backend intercepts requests to sensitive routes and rejects them (403 Forbidden) if the JWT payload does not contain the required role. The frontend `ProtectedRoute` hides UI elements based on this role, but true security is enforced at the API layer.
- **How do file uploads work?**
  Files are uploaded via the frontend using `multipart/form-data`. The Node.js backend uses `multer` to intercept the file into server memory. The backend validates the MIME type and size, then streams the buffer directly to Supabase Storage, generating a unique UUID filename. Finally, the metadata (original name, size, URL path) is saved in PostgreSQL.

## 4. Database Relationships
- **Users**: 1-to-Many with Enrollments and Files.
- **Courses**: 1-to-Many with Enrollments.
- **Enrollments**: The junction table resolving the Many-to-Many relationship between Users and Courses. It enforces a unique constraint so a user cannot enroll in the same course twice.
- **Progress**: 1-to-1 with Enrollments, tracking completion percentage and status.

## 5. Deployment & Cloud
- **How can this be deployed to the cloud?**
  The database is hosted on Azure Database for PostgreSQL. The Node.js backend is deployed to Azure App Services. The React frontend is statically built and deployed to Azure Static Web Apps. The separation allows independent scaling of the frontend CDN and the backend compute resources.

## 6. Demonstration Flow (5-10 Minutes)
1. **Show the Login Screen**: Highlight the professional academic design (no neon/AI SaaS look).
2. **Register a Student**: Create a new account. Show the validation (e.g., password constraints).
3. **Student Dashboard**: Log in. Show the empty state.
4. **Course Catalog**: Browse courses. Point out capacity limits and instructor details.
5. **Enroll & Track Progress**: Enroll in a course. Return to the dashboard and move the progress bar.
6. **File Management**: Go to My Documents. Upload a test PDF. Show it appears in the table.
7. **Admin Dashboard**: Log out and log in with admin credentials (`admin@edutrack.edu`).
8. **Admin Operations**: Show the overview stats. Navigate to User Management to show the new student. Go to Course Management and create a new course. Finally, check Enrollment Oversight to see the student's progress.

## 7. Potential Examiner Questions
- *What happens if a student tries to access an admin API endpoint using Postman?*
  -> The backend `requireRole` middleware checks their JWT. It will see `role: 'student'` and immediately return a 403 Forbidden response.
- *Why did you use stateless JWTs instead of session cookies?*
  -> JWTs are stateless, meaning the backend doesn't need to query a session store on every request, which improves scalability for cloud deployments.
- *How did you handle the situation where a course is full?*
  -> The backend queries the `enrollments` table `COUNT` for that course ID before inserting a new record. If it exceeds `capacity`, it rejects the request with a 400 error.
