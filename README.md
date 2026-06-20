# PBL Management System

A comprehensive Project-Based Learning (PBL) management system with separate frontend and backend applications.

## Project Structure

```
PBLProject/
├── frontend/          # React + TypeScript + Vite frontend
├── backend/           # Node.js + Express + MongoDB backend
├── package.json       # Root package.json for managing both apps
└── README.md         # This file
```

## Default Credentials

### Admin Users
| Role | Email | Password | Admin Rank |
|------|-------|----------|------------|
| Super Admin | superadmin@pbl.com | admin123 | 1 |
| Admin | admin@pbl.com | admin123 | 2 |
| Manager | manager@pbl.com | manager123 | 3 |

### Teacher Users
| Email | Password |
|-------|----------|
| teacher1@pbl.com | teacher123 |
| teacher2@pbl.com | teacher123 |
| john.doe@pbl.com | teacher123 |

### Student Users
| Email | Password |
|-------|----------|
| student1@pbl.com | student123 |
| student2@pbl.com | student123 |
| jane.smith@pbl.com | student123 |

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (running on localhost:27017)
- npm or yarn

### Installation

1. **Install all dependencies:**
   ```bash
   npm run install:all
   ```

2. **Start the development servers:**
   ```bash
   # Start both frontend and backend
   npm run dev:all
   ```

3. **Access the application:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

### Individual Commands

#### Frontend Only
```bash
cd frontend
npm install
npm run dev
```

#### Backend Only
```bash
cd backend
npm install
npm run dev
```

## Features

### Admin Features
- Dashboard with system overview
- Teacher management
- Project assignment
- Reports and analytics
- Student management

### Teacher Features
- Student evaluation
- Evaluation measures management
- Results tracking
- Student management

### Authentication
- Role-based access control
- JWT token authentication
- Protected routes

## Database

The system uses MongoDB with the following collections:
- users (admin, teachers, students)
- students
- subjects
- assignments
- evaluations
- evaluationMeasures

## API Endpoints

- `/api/users` - User management
- `/api/students` - Student management
- `/api/subjects` - Subject management
- `/api/assignments` - Assignment management
- `/api/evaluations` - Evaluation management
- `/api/reports` - Reports and analytics
- `/api/admin` - Admin-specific operations
- `/api/teacher` - Teacher-specific operations

## Development

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- React Router for navigation
- Axios for API calls

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- CORS enabled

## Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pbl-system
JWT_SECRET=your_jwt_secret_here
NODE_ENV=development
```

## Troubleshooting

1. **MongoDB Connection Issues:**
   - Ensure MongoDB is running on localhost:27017
   - Check if the database name is correct

2. **Port Conflicts:**
   - Frontend runs on port 5173 (Vite default)
   - Backend runs on port 5000
   - Change ports in respective config files if needed

3. **CORS Issues:**
   - Backend has CORS enabled for all origins
   - Check if frontend is making requests to correct backend URL

## License

MIT License
