# ⚡ Quick Commands Reference

> Copy-paste commands untuk setup dan testing Queez Learning Platform

---

## 🔧 Setup Commands

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

### 3. Build for Production
```bash
npm run build
```

---

## 🗄️ Database Setup

### Via Supabase Dashboard
1. Open https://app.supabase.com
2. Go to SQL Editor
3. Copy-paste file: `/supabase/migrations/001_init_database.sql`
4. Click **Run**

### Verify Tables Created
```sql
-- Run in Supabase SQL Editor
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

Expected output: 13 tables
```
achievements
assignments
course_enrollments
courses
notifications
quiz_questions
quiz_submissions
quizzes
student_achievements
students
teachers
users
```

---

## 🌱 Seed Demo Data

### Option 1: Automatic (Recommended)
Just login to the app - demo data will be created automatically on first access.

### Option 2: Manual API Call

**Replace placeholders:**
- `[PROJECT_ID]` = Your Supabase project ID
- `[ANON_KEY]` = Your Supabase anon key

```bash
curl -X POST https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/auth/seed-demo-users \
  -H "Authorization: Bearer [ANON_KEY]" \
  -H "Content-Type: application/json"
```

**Success response:**
```json
{
  "success": true,
  "message": "Demo users seeded successfully"
}
```

---

## 🧪 Test API Endpoints

### Health Check
```bash
curl https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/health
```

**Expected:**
```json
{
  "status": "ok",
  "message": "Queez Learning API Server (PostgreSQL) is running",
  "timestamp": "2024-11-21T..."
}
```

### Test Login
```bash
curl -X POST https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/auth/login \
  -H "Authorization: Bearer [ANON_KEY]" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "yoon.jaehyuk@student.com",
    "password": "queez2521"
  }'
```

**Expected:**
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGc...",
    "refresh_token": "...",
    "user": { ... }
  },
  "message": "Login successful"
}
```

### Test Dashboard (Requires Token)
```bash
# Save token from login response
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/student/dashboard-data \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📝 SQL Queries

### Check Demo Users
```sql
SELECT id, name, email, role 
FROM users 
ORDER BY created_at DESC 
LIMIT 5;
```

### Check Students with Points
```sql
SELECT 
  u.name,
  u.email,
  s.total_points,
  s.level,
  s.leaderboard_position
FROM users u
JOIN students s ON u.id = s.user_id
ORDER BY s.total_points DESC;
```

### Check Courses
```sql
SELECT 
  c.title,
  c.class_code,
  u.name as teacher_name,
  COUNT(ce.id) as enrolled_students
FROM courses c
JOIN users u ON c.teacher_id = u.id
LEFT JOIN course_enrollments ce ON c.id = ce.course_id
GROUP BY c.id, c.title, c.class_code, u.name;
```

### Check Quizzes
```sql
SELECT 
  q.title,
  c.title as course_title,
  q.total_questions,
  q.time_limit,
  COUNT(qs.id) as submissions
FROM quizzes q
JOIN courses c ON q.course_id = c.id
LEFT JOIN quiz_submissions qs ON q.id = qs.quiz_id
GROUP BY q.id, q.title, c.title, q.total_questions, q.time_limit;
```

### Check Leaderboard
```sql
SELECT * FROM leaderboard LIMIT 10;
```

### Check Notifications
```sql
SELECT 
  u.name as user_name,
  n.type,
  n.title,
  n.is_read,
  n.created_at
FROM notifications n
JOIN users u ON n.user_id = u.id
ORDER BY n.created_at DESC
LIMIT 10;
```

---

## 🚀 Deployment Commands

### Deploy to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel deploy --prod
```

### Deploy to Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod --dir=dist
```

---

## 🔍 Debugging Commands

### Check Supabase Logs
Via Dashboard:
1. Open Supabase Dashboard
2. Go to **Logs** → **Edge Functions**
3. Filter by function name: `server`

### Check Browser Console
Open DevTools in browser:
```
F12 (Windows/Linux)
Cmd+Option+I (Mac)
```

Then check:
- Console tab for errors
- Network tab for API calls
- Application tab for localStorage

### Test Database Connection
```sql
-- Run in Supabase SQL Editor
SELECT current_database(), current_user;
```

### Check RLS Policies
```sql
SELECT 
  tablename,
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename;
```

---

## 🧹 Cleanup Commands

### Clear Demo Data (CAREFUL!)
```sql
-- WARNING: This will DELETE all data!
DELETE FROM student_achievements;
DELETE FROM quiz_submissions;
DELETE FROM notifications;
DELETE FROM quiz_questions;
DELETE FROM quizzes;
DELETE FROM assignments;
DELETE FROM course_enrollments;
DELETE FROM courses;
DELETE FROM students;
DELETE FROM teachers;
DELETE FROM users;
```

### Reset Auto-Increment (if needed)
```sql
-- Not needed - we use UUID, not auto-increment
```

### Drop and Recreate Tables (CAREFUL!)
```sql
-- WARNING: This will DELETE all tables!
DROP TABLE IF EXISTS student_achievements CASCADE;
DROP TABLE IF EXISTS achievements CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS assignments CASCADE;
DROP TABLE IF EXISTS quiz_submissions CASCADE;
DROP TABLE IF EXISTS quiz_questions CASCADE;
DROP TABLE IF EXISTS quizzes CASCADE;
DROP TABLE IF EXISTS course_enrollments CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS teachers CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP VIEW IF EXISTS leaderboard CASCADE;

-- Then run migration again
```

---

## 📦 Package Commands

### Update Dependencies
```bash
npm update
```

### Check for Outdated Packages
```bash
npm outdated
```

### Install Specific Package
```bash
npm install [package-name]
```

### Remove Package
```bash
npm uninstall [package-name]
```

---

## 🔐 Environment Variables

### Get Supabase Info
```bash
# Project ID
grep "projectId" utils/supabase/info.tsx

# Anon Key
grep "publicAnonKey" utils/supabase/info.tsx
```

### Update Supabase Config
Edit file: `/utils/supabase/info.tsx`
```typescript
export const projectId = 'your-project-id';
export const publicAnonKey = 'your-anon-key';
```

---

## 📊 Monitoring Commands

### Check API Performance
```bash
# With timing
time curl https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/health
```

### Monitor Edge Function Logs (Real-time)
Via Supabase Dashboard:
1. Logs → Edge Functions
2. Enable "Live tail"
3. Select function: `server`

### Check Database Size
```sql
SELECT 
  pg_size_pretty(pg_database_size(current_database())) as db_size;
```

### Check Table Sizes
```sql
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

---

## 🎯 Demo Account Credentials

### Teacher Account
```
Email: mellanda.kurniawati@teacher.com
Password: queez2521
```

### Student Account
```
Email: yoon.jaehyuk@student.com
Password: queez2521
```

### Test Registration
```bash
curl -X POST https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/auth/register \
  -H "Authorization: Bearer [ANON_KEY]" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "student",
    "institution": "Test School",
    "level": "Kelas 10"
  }'
```

---

## 🔄 Backup & Restore

### Backup Database (via Supabase Dashboard)
1. Go to Database → Backups
2. Click "Create Backup"
3. Download SQL dump

### Restore from Backup
1. Go to SQL Editor
2. Paste backup SQL
3. Click Run

### Export Data as CSV
```sql
-- Copy query result to CSV
COPY (SELECT * FROM users) TO '/tmp/users.csv' CSV HEADER;
```

---

## ⚙️ Git Commands

### Save Changes
```bash
git add .
git commit -m "Complete migration to Supabase PostgreSQL"
git push origin main
```

### Create Branch
```bash
git checkout -b feature/new-feature
```

### Merge Branch
```bash
git checkout main
git merge feature/new-feature
```

---

## 🆘 Emergency Commands

### Reset localStorage (Browser Console)
```javascript
localStorage.clear();
location.reload();
```

### Force Re-seed Demo Data
```bash
# First, clear data (see Cleanup section)
# Then, call seed endpoint
curl -X POST https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/auth/seed-demo-users \
  -H "Authorization: Bearer [ANON_KEY]"
```

### Check if Edge Functions is Running
```bash
curl -I https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/health
```

**Expected:** HTTP 200 OK

---

## 📝 Notes

### Replace Placeholders
Before running commands, replace:
- `[PROJECT_ID]` with your Supabase project ID
- `[ANON_KEY]` with your Supabase anon key
- `[ACCESS_TOKEN]` with token from login response

### Get Project Info
```bash
# From Supabase Dashboard:
# Settings → API → Project URL & API Keys
```

### Common Issues

**Issue: "relation does not exist"**
```bash
# Solution: Run migration SQL
# See SETUP_DATABASE_NOW.md
```

**Issue: "Unauthorized"**
```bash
# Solution: Check if access_token is valid
# Login again to get new token
```

**Issue: "User not found"**
```bash
# Solution: Seed demo data
curl -X POST .../auth/seed-demo-users
```

---

## ✅ Quick Start Checklist

```bash
# 1. Install
npm install

# 2. Setup database (via Supabase Dashboard)
# Copy-paste: /supabase/migrations/001_init_database.sql

# 3. Seed demo data
curl -X POST https://[PROJECT_ID].supabase.co/.../auth/seed-demo-users ...

# 4. Run dev server
npm run dev

# 5. Open browser
# http://localhost:5173

# 6. Login with demo account
# Email: yoon.jaehyuk@student.com
# Password: queez2521
```

---

## 🎉 Success!

If all commands work, you're ready for production! 🚀

**Need help?** Check:
- SETUP_DATABASE_NOW.md
- DEVELOPER_GUIDE.md
- SUPABASE_MIGRATION_COMPLETE.md
