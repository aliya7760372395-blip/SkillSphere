# SkillSphere – Online Learning and Management System

A MERN-stack BCA final-year project starter with student and administrator panels.

## Requirements
- Node.js 18+
- MongoDB Community Server or MongoDB Atlas
- npm

## 1. Backend setup
```bash
cd backend
cp .env.example .env
npm install
npm run seed:admin
npm run dev
```
Edit `.env` and set a strong `JWT_SECRET` and your MongoDB connection string before running.

The API runs at http://localhost:5000.

## 2. Frontend setup
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally http://localhost:5173).

## Admin account
The seed script reads `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `backend/.env`.
It creates an admin account if one does not already exist. Change the sample values before running it.

## Included in this starter
- Student registration and login
- JWT authentication and role-protected routes
- Student dashboard
- Course catalogue and course enrollment
- Admin course creation and deletion
- Admin dashboard with student/course counts

## Important
This is a learning-project starter. Before any real deployment, add production-grade validation,
rate limiting, email verification, password reset, audit logging, secure deployment settings,
and tests. Never commit `.env` or real credentials.
