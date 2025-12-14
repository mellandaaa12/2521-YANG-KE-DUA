# 👨‍💻 Developer Guide - Queez Learning Platform

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │  Pages   │  │Components│  │ Services │              │
│  └────┬─────┘  └──────────┘  └────┬─────┘              │
│       │                            │                     │
│       └────────────┬───────────────┘                     │
└────────────────────┼─────────────────────────────────────┘
                     │ HTTP/REST
┌────────────────────┼─────────────────────────────────────┐
│                    ▼                                      │
│           SUPABASE EDGE FUNCTIONS                        │
│  ┌─────────────────────────────────────────────┐        │
│  │  index.tsx (Hono Web Server)                │        │
│  │  ├─ Auth Routes                             │        │
│  │  ├─ Student Routes                          │        │
│  │  ├─ Teacher Routes                          │        │
│  │  └─ Gamification Routes                     │        │
│  └──────────────┬──────────────────────────────┘        │
│                 │                                         │
│  ┌──────────────▼──────────────────────────────┐        │
│  │  database.tsx (Helper Functions)            │        │
│  └──────────────┬──────────────────────────────┘        │
└─────────────────┼───────────────────────────────────────┘
                  │ Supabase JS Client
┌─────────────────▼───────────────────────────────────────┐
│              SUPABASE POSTGRESQL                         │
│  ┌──────────────────────────────────────────┐           │
│  │  13 Tables + 1 View + RLS Policies       │           │
│  └──────────────────────────────────────────┘           │
└──────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
/
├── pages/                          # React pages/views
│   ├── LoginPage.tsx              # Login page
│   ├── RegisterPage.tsx           # Register page
│   ├── StudentDashboard.tsx       # Student dashboard
│   ├── TeacherDashboard.tsx       # Teacher dashboard
│   └── ...
│
├── components/                     # Reusable React components
│   ├── ui/                        # Shadcn UI components
│   └── figma/                     # Figma specific components
│
├── services/                       # API service layer
│   ├── authService.ts             # Authentication
│   ├── quizService.ts             # Quiz operations
│   ├── dashboardService.ts        # Dashboard data
│   ├── leaderboardService.ts      # Leaderboard
│   ├── notificationService.ts     # Notifications
│   └── supabaseClient.ts          # Direct Supabase client
│
├── contexts/                       # React contexts
│   └── AuthContext.tsx            # Auth state management
│
├── supabase/
│   ├── migrations/                # Database migrations
│   │   ├── 001_init_database.sql # Initial schema
│   │   └── 002_seed_demo_data.sql
│   │
│   └── functions/server/          # Edge Functions
│       ├── index.tsx              # Main server (PostgreSQL)
│       ├── database.tsx           # DB helper functions
│       ├── seed-postgres.tsx      # Demo data seeder
│       └── kv_store.tsx           # (Legacy - not used)
│
├── utils/
│   └── supabase/
│       ├── client.ts              # Supabase client config
│       └── info.tsx               # Project ID & keys
│
└── styles/
    └── globals.css                # Global styles
```

---

## 🔧 Services API Reference

### 1. **authService.ts**

#### Session Management
```typescript
import { saveSession, getSession, clearSession, getCurrentUser } from '../services/authService';

// Save session after login
saveSession(sessionData);

// Get current session
const session = getSession();

// Clear session (logout)
clearSession();

// Get current user
const user = getCurrentUser();
```

#### Authentication
```typescript
import { register, login, logout } from '../services/authService';

// Register new user
const session = await register({
  name: 'John Doe',
  email: 'john@example.com',
  password: 'password123',
  role: 'student', // or 'teacher'
  institution: 'SMA Negeri 1',
  level: 'Kelas 11' // for students
});

// Login
const session = await login({
  email: 'john@example.com',
  password: 'password123'
});

// Logout
await logout();
```

#### Profile Management
```typescript
import { getProfile, updateProfile } from '../services/authService';

// Get user profile
const profile = await getProfile();

// Update profile
const updated = await updateProfile({
  name: 'John Smith',
  email: 'john.smith@example.com',
  phone: '081234567890',
  password: 'newpassword' // optional
});
```

---

### 2. **quizService.ts**

#### Student Quiz Operations
```typescript
import { getStudentQuizzes, getQuiz, submitQuiz } from '../services/quizService';

// Get all available quizzes
const quizzes = await getStudentQuizzes();

// Get quiz with questions
const { quiz, questions } = await getQuiz(quizId);

// Submit quiz answers
const result = await submitQuiz({
  quiz_id: quizId,
  answers: {
    [questionId1]: 'A',
    [questionId2]: 'B',
    [questionId3]: 'C'
  }
});

console.log(result.score);          // 85.5
console.log(result.earnedPoints);   // 25
console.log(result.correctCount);   // 2
console.log(result.totalQuestions); // 3
```

#### Teacher Quiz Operations
```typescript
import { createQuiz, getTeacherQuizzes } from '../services/quizService';

// Create new quiz
const quiz = await createQuiz({
  course_id: courseId,
  title: 'Quiz Matematika Dasar',
  description: 'Quiz tentang aljabar',
  time_limit: 30,
  questions: [
    {
      question_text: '2 + 2 = ?',
      option_a: '3',
      option_b: '4',
      option_c: '5',
      option_d: '6',
      correct_answer: 'B',
      points: 10
    }
  ]
});

// Get teacher's quizzes
const quizzes = await getTeacherQuizzes();
```

---

### 3. **dashboardService.ts**

#### Student Dashboard
```typescript
import { getStudentDashboardData } from '../services/dashboardService';

const data = await getStudentDashboardData();

console.log(data.student);           // User data
console.log(data.courses);           // Enrolled courses
console.log(data.assignments);       // Assignments
console.log(data.notifications);     // Notifications
console.log(data.calendar_deadlines); // Deadlines by date
```

#### Teacher Dashboard
```typescript
import { 
  getTeacherDashboard, 
  getTeacherDashboardStats,
  getStudents 
} from '../services/dashboardService';

// Basic dashboard
const dashboard = await getTeacherDashboard();
console.log(dashboard.stats);
console.log(dashboard.courses);
console.log(dashboard.quizzes);

// Detailed stats
const stats = await getTeacherDashboardStats();
console.log(stats.total_students);
console.log(stats.total_courses);
console.log(stats.courses); // with enrollment counts
console.log(stats.quizzes); // with submission counts

// Get enrolled students
const students = await getStudents();
```

---

### 4. **leaderboardService.ts**

```typescript
import { getLeaderboard, getTopPlayers, getMyRank } from '../services/leaderboardService';

// Get leaderboard (default: top 10)
const leaderboard = await getLeaderboard(10);

// Get top players
const topPlayers = await getTopPlayers();

// Get my rank
const myRank = await getMyRank();
console.log(myRank?.position); // 5
console.log(myRank?.total_points); // 250
```

---

### 5. **notificationService.ts**

```typescript
import { 
  getNotifications, 
  deleteNotification, 
  getUnreadCount 
} from '../services/notificationService';

// Get all notifications
const notifications = await getNotifications();

// Delete notification
await deleteNotification(notificationId);

// Get unread count
const count = await getUnreadCount();
console.log(`You have ${count} unread notifications`);
```

---

## 🗄️ Database Schema Reference

### Key Tables

#### users
```sql
id          UUID PRIMARY KEY
name        VARCHAR(255)
email       VARCHAR(255) UNIQUE
role        VARCHAR(20) -- 'student' | 'teacher'
institution VARCHAR(255)
level       VARCHAR(100)
subject     VARCHAR(100)
phone       VARCHAR(50)
created_at  TIMESTAMP
```

#### students
```sql
id                   UUID PRIMARY KEY
user_id              UUID REFERENCES users(id)
total_points         INTEGER DEFAULT 0
level                INTEGER DEFAULT 1
leaderboard_position INTEGER DEFAULT 0
```

#### quizzes
```sql
id               UUID PRIMARY KEY
course_id        UUID REFERENCES courses(id)
teacher_id       UUID REFERENCES users(id)
title            VARCHAR(255)
description      TEXT
time_limit       INTEGER DEFAULT 30
total_questions  INTEGER DEFAULT 0
is_active        BOOLEAN DEFAULT TRUE
```

#### quiz_questions
```sql
id             UUID PRIMARY KEY
quiz_id        UUID REFERENCES quizzes(id)
question_text  TEXT
option_a       TEXT
option_b       TEXT
option_c       TEXT
option_d       TEXT
correct_answer VARCHAR(1) -- 'A', 'B', 'C', 'D'
points         INTEGER DEFAULT 10
order_number   INTEGER
```

#### quiz_submissions
```sql
id           UUID PRIMARY KEY
quiz_id      UUID REFERENCES quizzes(id)
student_id   UUID REFERENCES users(id)
score        DECIMAL(5,2)
total_points INTEGER
answers      JSONB
submitted_at TIMESTAMP
```

---

## 🔐 Row Level Security (RLS)

### Users can view/update their own data
```sql
-- View own data
SELECT * FROM users WHERE id = auth.uid();

-- Update own data
UPDATE users SET name = 'New Name' WHERE id = auth.uid();
```

### Students can view enrolled course data
```sql
-- View enrolled courses
SELECT * FROM courses 
WHERE id IN (
  SELECT course_id FROM course_enrollments 
  WHERE student_id = auth.uid()
);
```

### Teachers can manage their own content
```sql
-- View own courses
SELECT * FROM courses WHERE teacher_id = auth.uid();

-- Create quiz
INSERT INTO quizzes (teacher_id, ...) 
VALUES (auth.uid(), ...);
```

---

## 🎯 Common Patterns

### 1. Protected Route (Require Auth)
```typescript
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

function ProtectedPage() {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  return <div>Protected Content</div>;
}
```

### 2. Role-Based Access
```typescript
import { getCurrentUser } from '../services/authService';

function TeacherOnlyPage() {
  const user = getCurrentUser();
  
  if (user?.role !== 'teacher') {
    return <Navigate to="/dashboard" />;
  }
  
  return <div>Teacher Only Content</div>;
}
```

### 3. Loading State with Error Handling
```typescript
import { useState, useEffect } from 'react';
import { getStudentDashboardData } from '../services/dashboardService';

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const result = await getStudentDashboardData();
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    
    loadData();
  }, []);
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return <div>Data: {JSON.stringify(data)}</div>;
}
```

### 4. Optimistic Updates
```typescript
import { deleteNotification } from '../services/notificationService';

async function handleDelete(id) {
  // Optimistically remove from UI
  setNotifications(prev => prev.filter(n => n.id !== id));
  
  try {
    await deleteNotification(id);
  } catch (error) {
    // Revert on error
    console.error('Delete failed:', error);
    // Re-fetch to restore
    loadNotifications();
  }
}
```

---

## 🧪 Testing

### Test API Endpoints
```bash
# Health check
curl https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/health

# Login
curl -X POST https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/auth/login \
  -H "Authorization: Bearer [ANON_KEY]" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "yoon.jaehyuk@student.com",
    "password": "queez2521"
  }'

# Get dashboard (with token)
curl https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/student/dashboard-data \
  -H "Authorization: Bearer [ACCESS_TOKEN]"
```

---

## 📝 Best Practices

### 1. Always Handle Errors
```typescript
try {
  const data = await someService();
} catch (error) {
  console.error('Operation failed:', error);
  toast.error(error.message);
}
```

### 2. Use TypeScript Types
```typescript
import { User, Quiz, Course } from '../services/types';

const user: User = getCurrentUser();
const quizzes: Quiz[] = await getStudentQuizzes();
```

### 3. Cleanup on Unmount
```typescript
useEffect(() => {
  const controller = new AbortController();
  
  async function loadData() {
    try {
      const data = await fetch(url, { signal: controller.signal });
      setData(data);
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error(error);
      }
    }
  }
  
  loadData();
  
  return () => controller.abort();
}, []);
```

### 4. Memoize Expensive Computations
```typescript
import { useMemo } from 'react';

const sortedLeaderboard = useMemo(() => {
  return leaderboard.sort((a, b) => b.total_points - a.total_points);
}, [leaderboard]);
```

---

## 🚀 Deployment

### Environment Variables
No need! Everything is in `/utils/supabase/info.tsx`

### Build
```bash
npm run build
```

### Deploy to Vercel
```bash
vercel deploy --prod
```

### Deploy to Netlify
```bash
netlify deploy --prod
```

---

## 🐛 Debugging Tips

### 1. Check Supabase Logs
Dashboard → Logs → Edge Functions

### 2. Check Browser Console
F12 → Console → Check for errors

### 3. Check Network Tab
F12 → Network → Filter by "make-server"

### 4. Test Direct SQL
Dashboard → SQL Editor → Run queries

### 5. Check RLS Policies
```sql
-- Check if user can access data
SELECT * FROM users WHERE id = '[USER_ID]';

-- Check policy
SELECT * FROM pg_policies WHERE tablename = 'users';
```

---

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Hono Documentation](https://hono.dev)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

## ✅ Quick Checklist for New Features

- [ ] Add Edge Function endpoint in `index.tsx`
- [ ] Add database helper in `database.tsx` (if needed)
- [ ] Create service function in appropriate service file
- [ ] Add TypeScript types
- [ ] Test endpoint with curl/Postman
- [ ] Implement in React component
- [ ] Add error handling
- [ ] Test with demo accounts
- [ ] Update documentation

---

Happy Coding! 🎉
