# Phase 1 Implementation Guide - JWT Authentication & Task CRUD

## Overview
Phase 1 has been implemented with JWT token-based authentication and full task CRUD endpoints. The frontend and backend are now connected with real data flow.

## What's New

### Backend (Flask + PostgreSQL)

#### 1. **JWT Authentication**
- User registration now returns a JWT token
- User login returns a JWT token
- Token valid for 30 days
- All task endpoints require valid JWT in Authorization header

#### 2. **Task CRUD Endpoints**
- `GET /api/tasks` - Get all user tasks
- `GET /api/tasks/<id>` - Get single task
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/<id>` - Update task
- `DELETE /api/tasks/<id>` - Delete task

#### 3. **User Stats Endpoint**
- `GET /api/user/stats` - Get user info and task statistics

#### 4. **Database Tables**
New tables created:
- `tasks` - Store user tasks
- `subtasks` - For AI breakdown feature (Phase 2)
- `user_preferences` - User settings (theme, font, timezone)
- `reminders` - Task reminders
- `task_analytics` - Track productivity metrics

### Frontend (React + TypeScript)

#### 1. **API Service**
- `src/services/api.ts` - Centralized API client
- Automatic token management (localStorage)
- Error handling and auto-logout on 401

#### 2. **Dashboard Integration**
- Fetches real tasks on mount
- Updates task completion status
- Displays user name
- Shows task statistics
- Loading and error states

## Setup Instructions

### 1. Backend Setup

#### Install dependencies:
```bash
cd backend
pip install -r requirements.txt
```

#### Create PostgreSQL database:
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE Userdatabase;

# Connect to it
\c Userdatabase

# Run the setup script
\i database_setup.sql
```

#### Configure environment (optional):
Create `backend/.env`:
```
SECRET_KEY=your-secret-key-here
DB_HOST=localhost
DB_NAME=Userdatabase
DB_USER=postgres
DB_PASS=root
```

#### Start backend server:
```bash
python app.py
```
Server runs on `http://localhost:5000`

### 2. Frontend Setup

No additional setup needed! The frontend is already configured to:
- Connect to backend at `http://localhost:5000/api`
- Automatically store/retrieve JWT token
- Display real data from database

## Testing the Implementation

### 1. Test Registration
```bash
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

Response:
```json
{
  "message": "User created successfully!",
  "token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### 2. Test Create Task
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Math Homework",
    "description": "Chapter 5 exercises",
    "priority": "high",
    "due_date": "2025-01-30"
  }'
```

### 3. Test Get Tasks
```bash
curl -X GET http://localhost:5000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. Test Update Task
```bash
curl -X PUT http://localhost:5000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "completed": true,
    "progress": 100
  }'
```

## Frontend Usage

### Access the Dashboard
The dashboard now:
1. Fetches tasks from backend on load
2. Shows real user name from database
3. Displays real task statistics
4. Updates tasks in real-time
5. Persists all changes to database

### API Service Usage
```typescript
import { apiService } from '@/services/api';

// Register
const response = await apiService.register('John', 'john@example.com', 'pass123');
// Token automatically stored

// Get tasks
const tasks = await apiService.getTasks();

// Create task
await apiService.createTask({
  title: 'My Task',
  priority: 'high',
  due_date: '2025-02-01'
});

// Update task
await apiService.updateTask(taskId, {
  completed: true,
  progress: 100
});

// Logout
apiService.logout();
```

## Architecture Overview

```
Frontend (React)
    ↓
API Service (Centralized)
    ↓
Flask Backend
    ↓
PostgreSQL Database
```

### Data Flow
1. User action in React component
2. API service makes HTTP request with JWT token
3. Backend verifies token and user ownership
4. Database updated/queried
5. Response sent back to frontend
6. State updated and UI re-renders

## Security Features

- ✅ Passwords hashed with bcrypt
- ✅ JWT token-based authentication
- ✅ User ownership validation (users can only see/modify their own tasks)
- ✅ Token expiration (30 days)
- ✅ CORS enabled for local development
- ⚠️ TODO: HTTPS in production, secure cookie storage

## Next Steps (Phase 2)

1. **AI Breakdown Feature**
   - Integrate OpenAI/Claude API
   - Endpoint to generate subtasks from task description
   - Editable subtask generation flow

2. **Onboarding Flow**
   - User preferences (theme, study style, timezone)
   - Starter sample task with tutorial

3. **Reminders & Notifications**
   - Notification scheduling system
   - Push/email notifications

## Known Limitations

- Token stored in localStorage (not HttpOnly cookie)
- No refresh token implementation
- No rate limiting on API endpoints
- Demo data fallback if API fails
- No input validation on frontend

## Troubleshooting

### "Connection refused" error
- Check PostgreSQL is running
- Verify backend server is running on port 5000

### "Invalid token" error
- Token may have expired
- Try registering/logging in again

### Tasks not loading
- Check browser console for errors
- Verify backend endpoint returns data
- Check network tab in DevTools

### CORS errors
- Ensure CORS is enabled in Flask (already done)
- Check frontend API URL matches backend

## Database Schema Reference

See `backend/database_setup.sql` for complete schema with:
- Users table
- Tasks table
- Subtasks table
- User preferences
- Reminders
- Analytics tracking
- Indices for performance

## File Structure

```
backend/
├── app.py              ← Main Flask app (JWT + CRUD)
├── requirements.txt    ← Python dependencies
└── database_setup.sql  ← Schema setup

src/
├── services/
│   └── api.ts         ← API client (token management)
└── components/pages/
    └── DashboardPage.tsx  ← Uses real API data
```

---

**Status: ✅ Phase 1 Complete** - Ready for Phase 2 (AI Breakdown Feature)
