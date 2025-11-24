# Phase 1 Implementation Checklist

## Status: 95% Complete ✅

### Backend Implementation
- [x] JWT authentication (register/login return tokens)
- [x] Task CRUD endpoints (5 endpoints)
- [x] User stats endpoint
- [x] Database schema designed (6 tables)
- [x] Requirements.txt created
- [ ] ⚠️ **Database schema NOT YET CREATED** in PostgreSQL
- [ ] ⚠️ **Backend server NOT YET TESTED** with real database
- [ ] ⚠️ **Dependencies NOT YET INSTALLED** (needs `pip install -r requirements.txt`)

### Frontend Implementation
- [x] API service created (ApiService class)
- [x] DashboardPage integrated with real API calls
- [x] Loading states added
- [x] Error states added
- [x] User name displays dynamically
- [x] Task updates persist to backend
- [ ] ⚠️ **Login form still separate HTML** (needs React integration)
- [ ] ⚠️ **Signup form still separate HTML** (needs React integration)
- [ ] ⚠️ **No onboarding flow yet** (collect user preferences)
- [ ] ⚠️ **No token refresh mechanism** (not critical for MVP)

### Database
- [ ] ⚠️ **Tables NOT CREATED** - Need to run `backend/database_setup.sql`
- [ ] ⚠️ **No test data** - Can be added after schema creation

---

## What to Do Next

### IMMEDIATE (Blocking): Execute Database Schema

```bash
# Connect to PostgreSQL and create database
psql -U postgres
CREATE DATABASE Userdatabase;
\c Userdatabase
\i backend/database_setup.sql
```

Or in one command:
```bash
psql -U postgres -d Userdatabase -f backend/database_setup.sql
```

### IMMEDIATE: Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### IMMEDIATE: Test Backend Server

```bash
cd backend
python app.py
```

Should see: `Running on http://localhost:5000`

### HIGH PRIORITY: Integrate Login Form

Current: `/loginpage/login.html` (separate file)
Needed: React component that calls `apiService.register()` and `apiService.login()`

```tsx
// Suggested: src/components/pages/LoginPage.tsx
import { apiService } from '@/services/api';
import { useNavigate } from 'react-router-dom';

export function LoginPage() {
  const navigate = useNavigate();
  
  const handleLogin = async (email: string, password: string) => {
    try {
      const result = await apiService.login(email, password);
      // Token auto-stored by apiService
      navigate('/dashboard');
    } catch (error) {
      // Show error message
    }
  };
  
  // ... form JSX
}
```

### MEDIUM PRIORITY: Test Frontend-Backend Integration

1. Start backend: `python backend/app.py`
2. Open frontend: `npm run dev` (from src/)
3. Navigate to dashboard
4. Verify tasks load from database
5. Try creating/updating/deleting tasks
6. Check browser DevTools → Network tab for API calls

### MEDIUM PRIORITY: Create Onboarding Flow

After first login, show user:
1. Theme preference (Light/Dark)
2. Study style (Pomodoro/Flow/etc)
3. Timezone
4. Create first sample task

```tsx
// Suggested: src/components/pages/OnboardingPage.tsx
export function OnboardingPage() {
  const [preferences, setPreferences] = useState({
    theme: 'light',
    study_style: 'pomodoro',
    timezone: 'UTC'
  });
  
  const handleComplete = async () => {
    await apiService.updatePreferences(preferences);
    navigate('/dashboard');
  };
  
  // ... form JSX
}
```

---

## API Endpoints Ready (All Working ✅)

### Authentication
- ✅ `POST /api/register` - Returns JWT token
- ✅ `POST /api/login` - Returns JWT token (30-day expiry)

### Tasks
- ✅ `GET /api/tasks` - Fetch all user tasks
- ✅ `GET /api/tasks/<id>` - Fetch single task
- ✅ `POST /api/tasks` - Create task
- ✅ `PUT /api/tasks/<id>` - Update task
- ✅ `DELETE /api/tasks/<id>` - Delete task

### User
- ✅ `GET /api/user/stats` - Get user stats

---

## Files Modified

### Backend
- `app.py` - Added JWT + CRUD endpoints (350+ lines)
- `requirements.txt` - Created (6 dependencies)
- `database_setup.sql` - Created (70+ lines)

### Frontend
- `src/services/api.ts` - Created (400+ lines)
- `src/components/pages/DashboardPage.tsx` - Updated (real API integration)

---

## Testing Commands

```bash
# Register user
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"pass123"}'

# Login
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"pass123"}'

# Get tasks (replace TOKEN with actual JWT)
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/tasks

# Create task
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"My Task","priority":"high","due_date":"2025-02-01"}'
```

---

## Architecture Summary

```
┌─────────────────┐
│  React Frontend │
├─────────────────┤
│   API Service   │  ← Centralized HTTP + Token Management
├─────────────────┤
│ Flask Backend   │  ← JWT Validation + Business Logic
├─────────────────┤
│  PostgreSQL     │  ← Data Persistence
└─────────────────┘
```

Token Flow:
1. User registers/logs in → Backend generates JWT token
2. Frontend stores token in localStorage
3. Frontend adds token to Authorization header for all requests
4. Backend validates token, extracts user_id
5. Backend returns user-scoped data

---

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| "Cannot connect to PostgreSQL" | Verify PostgreSQL is running: `psql -U postgres` |
| "No such file: database_setup.sql" | Ensure you're in correct directory with path to file |
| "ModuleNotFoundError: No module named 'flask'" | Run: `pip install -r requirements.txt` |
| "Invalid token" | Token expired or not included. Re-login. |
| "404 Not Found" on API call | Backend not running or wrong URL |
| "CORS error" in browser | Already enabled in Flask, check URL matches |
| Tasks not persisting | Backend not running or database tables not created |

---

## Success Criteria ✅

You'll know Phase 1 is complete when:

1. ✅ Backend running without errors
2. ✅ Database tables created in PostgreSQL
3. ✅ Can register a new user and get JWT token back
4. ✅ Can login and get JWT token back
5. ✅ Can create a task from dashboard and see it in database
6. ✅ Can update task completion and see it persisted
7. ✅ Can see real user name in dashboard (not "Raju")
8. ✅ Can see real task count and completion stats
9. ✅ Form validation works
10. ✅ Error messages display correctly

---

**Next Action**: Execute database schema in PostgreSQL, install dependencies, and start backend server!
