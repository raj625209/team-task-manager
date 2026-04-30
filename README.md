# Team Task Manager (MERN)

Full-stack MERN app with JWT authentication, role-based authorization (Admin/Member), project management, task assignment, and dashboard stats.

## Tech Stack

- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, express-validator
- **Frontend:** React (hooks + functional components), React Router, Axios

## Features

- Signup/Login with JWT token auth
- Role-based access (`admin`, `member`)
- Admin:
  - Create projects
  - Add/remove members by email
  - Assign tasks to project members
- Member:
  - View assigned tasks
  - Update task status (`pending`, `in-progress`, `completed`)
- Dashboard:
  - Total tasks
  - Completed tasks
  - Overdue tasks

## Project Structure

```
team-task-manager/
  backend/
    config/
    controllers/
    middleware/
    models/
    routes/
    utils/
    server.js
  frontend/
    public/
    src/
      api/
      components/
      context/
      pages/
```

## Run Locally

1. **Clone / open project folder**
2. **Install root dependency**
   ```bash
   npm install
   ```
3. **Install backend and frontend dependencies**
   ```bash
   npm run install-all
   ```
4. **Setup environment**
   - Copy `backend/.env.example` to `backend/.env`
   - Copy `frontend/.env.example` to `frontend/.env`
   - Update:
     - `MONGODB_URI`
     - `JWT_SECRET`
     - `BACKEND_URL`
     - `FRONTEND_URL` / `FRONTEND_URLS` (comma-separated for multiple origins)
     - `REACT_APP_API_URL`
5. **Run app**
   ```bash
   npm start
   ```

This starts:
- Backend: `http://localhost:5000`
- Frontend: `http://localhost:3000`

## API Endpoints (Core)

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET/POST /api/projects`
- `POST /api/projects/:projectId/members`
- `DELETE /api/projects/:projectId/members/:memberId`
- `GET /api/tasks/my`
- `GET /api/tasks/assigned-by-me`
- `POST /api/tasks`
- `PATCH /api/tasks/:taskId/status`
- `GET /api/dashboard`
