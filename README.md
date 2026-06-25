# Simple Task Manager

A full-stack task management application built with Next.js, Express.js, PostgreSQL, and JWT Authentication.

## Live Demo

- Frontend: https://simple-task-manager-wine.vercel.app
- Backend: https://simple-task-manager-v2lb.onrender.com

## Features

### Authentication
- User registration
- User login
- Password hashing using bcrypt
- JWT-based authentication
- Protected routes
- Logout functionality

### Task Management
- Create tasks
- Update tasks
- Delete tasks
- Mark tasks as completed
- Due date support
- Due time support
- User-specific task storage

### UI & UX
- Responsive design for desktop and mobile
- Clean modern interface
- Automatic redirects after authentication
- Persistent login using JWT token storage

## Tech Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend
- Node.js
- Express.js
- JWT (jsonwebtoken)
- bcrypt
- CORS

### Database
- PostgreSQL

### Deployment
- Vercel (Frontend)
- Render (Backend)

## Project Structure

```text
simple-task-manager/
├── task-frontend/
├── task-backend/
└── README.md
```

## Local Setup

### Clone Repository

```bash
git clone https://github.com/dhirajkesavavelisetty/simple_task_manager
cd simple_task_manager
```

### Backend Setup

```bash
cd task-backend
npm install
```

Create a `.env` file:

```env
DATABASE_URL=your_database_url
FRONTEND_URL=http://localhost:3000
PORT=5001
```

Start backend:

```bash
npm start
```

### Frontend Setup

```bash
cd task-frontend
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5001
```

Start frontend:

```bash
npm run dev
```

## Future Improvements

- Toast notifications
- Task sorting by due date
- Overdue task highlighting
- Search and filtering
- Dark mode
- Profile settings

## Author

Dhiraj Kesava velisetty

Built as a full-stack learning project to practice authentication, REST APIs, PostgreSQL, deployment, and responsive web development.
