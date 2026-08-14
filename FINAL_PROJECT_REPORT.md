# EduTrack: Final Project Report

## Project Overview
EduTrack is a cloud-based Student Management System where students can register, manage courses, track their progress, and upload documents. It provides administrators with a comprehensive dashboard to oversee the student lifecycle, course offerings, and system-wide enrollments.

## Problem Statement
Educational institutions require scalable, secure, and intuitive platforms to manage academic records. Legacy systems are often clunky and difficult to maintain. EduTrack solves this by providing a modern, cloud-native SaaS application designed specifically for the academic environment.

## Main Features
- **Authentication**: Secure JWT-based login, registration, and role-based access control.
- **Course Management**: Complete CRUD capabilities for administrators, alongside an open catalog for students to browse and enroll.
- **Progress Tracking**: Students can update their course completion (0-100%) through an intuitive dashboard.
- **File Uploads**: A seamless document management system integrating directly with cloud storage for assignment and identification uploads.
- **Admin Dashboard**: Centralized oversight of users, courses, and enrollments with key metric aggregations.

## User Roles
- **Student**: The primary end-user. Can browse courses, enroll, track progress, and manage personal files.
- **Admin**: The system manager. Can oversee all users, create/edit courses, monitor global enrollments, and access any uploaded file for verification.

## Technology Stack
- **Frontend**: React.js (Vite) + Tailwind CSS (Custom Academic Design System)
- **Backend**: Node.js + Express.js
- **Database**: PostgreSQL (via `pg` pool)
- **Storage**: Supabase Storage SDK (easily adaptable to Azure Blob Storage)
- **Security**: `bcrypt` (password hashing), `jsonwebtoken` (stateless auth)

## Architecture
The application follows a standard decoupled Client-Server architecture:
1. A stateless React SPA communicates with the backend via RESTful JSON APIs.
2. The Node.js Express server acts as the central API gateway, enforcing authentication and business logic.
3. The server queries a relational PostgreSQL database for structured data.
4. Binary files (PDFs, images) bypass the database and are streamed directly to Cloud Storage using signed URLs for secure retrieval.

## Database Summary
- `users`: Stores credentials, roles, and status.
- `courses`: Stores curriculum details, capacities, and active states.
- `enrollments`: Maps students to courses (many-to-many).
- `progress`: Tracks the percent complete of a specific enrollment.
- `files`: Stores metadata and cloud storage paths for uploaded documents.

## Security Implementation
- Passwords are never stored in plain text; they are salted and hashed via bcrypt.
- Stateless authentication prevents session hijacking.
- Roles are strictly verified on backend middleware (`requireRole`) for all sensitive routes.
- File uploads are validated by MIME type and size (5MB limit) before processing.

## Cloud/Storage Integration
EduTrack uses Supabase Storage to handle file uploads securely. The backend acts as a proxy to validate the upload, streams the buffer to the cloud bucket, and then saves the path reference in Postgres. Downloads are secured via 1-hour signed URLs generated on the fly.

## UI/UX Design Approach
The interface was intentionally designed to reflect a professional academic institution rather than a generic SaaS startup.
- **Color Palette**: Forest Green primary (`#1B4332`), Gold accent (`#E9C46A`), Off-white backgrounds.
- **Typography**: Serif fonts for authoritative headings (e.g., Merriweather or system-ui serif), clean sans-serif for body text.
- **Styling**: Standard solid borders, clear table structures, and purposeful whitespace over heavy shadows and glassmorphism.

## Testing Performed
- Validated role-based routing (unauthorized access redirection).
- Verified duplicate enrollment prevention (handling unique constraint violations gracefully).
- Tested file upload restrictions (size and type rejection).
- Confirmed stateless JWT invalidation and local storage cleanup on logout.

## Deployment Instructions
Refer to `deployment_guide.md` for specific instructions on deploying the application to Microsoft Azure (App Service, Azure Database for PostgreSQL, and Static Web Apps).

## Known Limitations
- Progress tracking is currently self-reported by the student (0-100%).
- Files are deleted from cloud storage sequentially; a background job processor might be needed at higher scales.

## Future Enhancements
- Integration with external LMS standards (SCORM).
- Email notifications via SendGrid for enrollment confirmations.
- Automated grading modules.
