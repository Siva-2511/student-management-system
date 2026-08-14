# Azure Deployment Guide: EduTrack

This guide provides step-by-step instructions to deploy the EduTrack application to Microsoft Azure.

## Prerequisites
- An active Microsoft Azure Subscription
- Azure CLI installed locally
- Node.js installed locally
- PostgreSQL (or an Azure SQL Database configured for Postgres)

---

## 1. Database Setup (Azure Database for PostgreSQL)
Instead of local PostgreSQL, you will deploy a managed database.

1. Navigate to the Azure Portal.
2. Search for **Azure Database for PostgreSQL** and create a Flexible Server.
3. Choose your region, compute, and storage options.
4. Set the Admin username and password. Keep these secure.
5. In **Networking**, add your current client IP address or 'Allow public access from any Azure service' (so your backend can connect).
6. Connect to the database using `psql` or pgAdmin, and run the `database/schema.sql` and `database/seed.sql` scripts to initialize your tables.
7. Note down the connection string: `postgresql://<user>:<password>@<server-name>.postgres.database.azure.com:5432/edutrack`

---

## 2. File Storage
Since the PRD mentions Blob Storage, we currently use Supabase for storage. If you need native Azure Blob Storage:
- Create a **Storage Account** in Azure.
- Create a **Container** (e.g., `student-files`).
- Update the backend's `/src/storage` wrapper and `/src/controllers/file.controller.js` to use the `@azure/storage-blob` SDK instead of the `@supabase/supabase-js` SDK.

---

## 3. Backend Deployment (Azure App Service)
The backend is a Node.js Express API.

1. In the Azure Portal, create a new **Web App**.
2. **Publish**: Code. **Runtime stack**: Node.js 18 LTS (or latest). **OS**: Linux.
3. Once created, go to **Configuration** -> **Application settings** and add:
   - `DATABASE_URL`: The connection string from step 1.
   - `JWT_SECRET`: A strong random string.
   - `PORT`: `8080` (Azure default for Node).
   - `FRONTEND_ORIGIN`: The URL of your future frontend app.
4. Deployment:
   - You can deploy via GitHub Actions (recommended), Azure CLI, or local Git.
   - Using Azure CLI:
     ```bash
     cd backend
     az webapp up --sku F1 --name <your-backend-app-name> --resource-group <your-resource-group>
     ```

---

## 4. Frontend Deployment (Azure Static Web Apps or App Service)
The frontend is a React Vite application.

1. In `frontend/.env`, set your backend URL:
   ```
   VITE_API_URL=https://<your-backend-app-name>.azurewebsites.net/api
   ```
2. **Option A: Azure Static Web Apps (Recommended)**
   - Create a **Static Web App** in the Azure Portal.
   - Connect your GitHub repository.
   - Build Presets: `React`.
   - App Location: `/frontend`.
   - Output Location: `dist`.
   - Azure will automatically setup a GitHub Action to build and deploy your frontend whenever you push to main.

3. **Option B: Manual Build + Blob Storage Static Hosting**
   - Run `npm run build` locally inside the `frontend` directory.
   - Go to your Azure Storage Account -> **Static website** -> Enable.
   - Upload the contents of the `frontend/dist` folder to the `$web` container.

## 5. Verification
- Visit the frontend URL.
- Log in with the seed admin credentials (`admin@edutrack.edu`, `AdminPass123!`).
- Verify you can see the dashboard.
- Create a test student and attempt to enroll in a course.
