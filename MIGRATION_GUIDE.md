# 🔄 Migration Guide: PHP MySQL → Supabase

## Migrasi Berhasil! ✅

Website **Queez Learning Platform** telah berhasil dimigrasi dari:
- ❌ PHP + MySQL Lokal
- ✅ Supabase Cloud Backend

---

## 📊 Perbandingan Sebelum & Sesudah

### Sebelum (PHP + MySQL)

```
Frontend (React)
    ↓ fetch API
PHP Backend (XAMPP)
    ↓ MySQLi
MySQL Database (localhost)
```

**Kekurangan:**
- Perlu install XAMPP/WAMP
- Perlu import SQL file manual
- Data tersimpan di local saja
- Sulit untuk deploy ke production
- Session pakai localStorage

### Sesudah (Supabase)

```
Frontend (React)
    ↓ fetch API
Supabase Edge Function (Hono Server)
    ↓ KV Store + Auth
Supabase Cloud Database
```

**Keunggulan:**
- Tidak perlu install apapun
- Auto-seed demo data
- Data di cloud, bisa diakses dimana saja
- Mudah deploy ke production
- Session management built-in

---

## 🗂️ Mapping Database

### Users & Authentication

**PHP MySQL:**
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT,
    name VARCHAR(255),
    email VARCHAR(255),
    password VARCHAR(255),  -- bcrypt hash
    role ENUM('student', 'teacher')
)
```

**Supabase:**
```javascript
// Supabase Auth (built-in)
supabase.auth.admin.createUser({
  email, 
  password,
  user_metadata: { name, role }
})

// KV Store (additional data)
user:{userId} → {
  id, name, email, role, 
  institution, level, subject, phone
}
```

### Students

**PHP MySQL:**
```sql
CREATE TABLE students (
    id INT AUTO_INCREMENT,
    user_id INT,
    total_points INT,
    level INT,
    leaderboard_position INT
)
```

**Supabase KV:**
```javascript
student:{userId} → {
  user_id,
  total_points,
  level,
  leaderboard_position,
  achievements: []
}
```

### Teachers

**PHP MySQL:**
```sql
CREATE TABLE teachers (
    id INT AUTO_INCREMENT,
    user_id INT,
    bio TEXT,
    school_name VARCHAR(255)
)
```

**Supabase KV:**
```javascript
teacher:{userId} → {
  user_id,
  bio,
  school_name,
  courses: [],
  total_students
}
```

### Courses

**PHP MySQL:**
```sql
CREATE TABLE courses (
    id INT AUTO_INCREMENT,
    teacher_id INT,
    title VARCHAR(255),
    description TEXT,
    class_code VARCHAR(50)
)
```

**Supabase KV:**
```javascript
course:{courseId} → {
  id, teacher_id, title, description,
  class_code, enrolled_students,
  quizzes: [], assignments: []
}

// Index untuk query by teacher
course:teacher:{teacherId}:{courseId} → (same data)
```

### Quizzes

**PHP MySQL:**
```sql
CREATE TABLE quizzes (
    id INT AUTO_INCREMENT,
    course_id INT,
    title VARCHAR(255),
    time_limit INT,
    total_questions INT
)
```

**Supabase KV:**
```javascript
quiz:{quizId} → {
  id, course_id, teacher_id,
  title, description,
  time_limit, total_questions,
  completed_students
}
```

### Assignments

**PHP MySQL:**
```sql
CREATE TABLE assignments (
    id INT AUTO_INCREMENT,
    course_id INT,
    teacher_id INT,
    title VARCHAR(255),
    description TEXT,
    due_date DATETIME
)
```

**Supabase KV:**
```javascript
assignment:{assignmentId} → {
  id, course_id, teacher_id,
  title, description, due_date
}
```

### Enrollments

**PHP MySQL:**
```sql
CREATE TABLE course_enrollments (
    id INT AUTO_INCREMENT,
    course_id INT,
    student_id INT,
    enrolled_at TIMESTAMP
)
```

**Supabase KV:**
```javascript
enrollment:{studentId}:{enrollmentId} → {
  id, course_id, student_id, enrolled_at
}
```

### Notifications

**PHP MySQL:**
```sql
CREATE TABLE notifications (
    id INT AUTO_INCREMENT,
    user_id INT,
    type VARCHAR(50),
    title VARCHAR(255),
    message TEXT,
    is_read BOOLEAN,
    created_at TIMESTAMP
)
```

**Supabase KV:**
```javascript
notification:{userId}:{notificationId} → {
  id, user_id, type, title,
  message, is_read,
  created_at, time_display
}
```

---

## 🔐 Authentication Flow

### Sebelum (PHP)

```php
// Login
$stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch();

if (password_verify($password, $user['password'])) {
    $token = bin2hex(random_bytes(32));
    // Save token to user_sessions table
}
```

### Sesudah (Supabase)

```typescript
// Login
const { data, error } = await supabase.auth.signInWithPassword({
  email,
  password
});

// Token otomatis di-generate oleh Supabase
const token = data.session.access_token;
```

---

## 📡 API Endpoints Mapping

### Auth Endpoints

| PHP Endpoint | Supabase Endpoint | Method |
|-------------|-------------------|--------|
| `/api/auth/login.php` | `/auth/login` | POST |
| `/api/auth/register.php` | `/auth/register` | POST |
| `/api/auth/logout.php` | `/auth/logout` | POST |

### Student Endpoints

| PHP Endpoint | Supabase Endpoint | Method |
|-------------|-------------------|--------|
| `/api/student/dashboard-data.php` | `/student/dashboard-data` | GET |

### Teacher Endpoints

| PHP Endpoint | Supabase Endpoint | Method |
|-------------|-------------------|--------|
| `/api/teacher/dashboard.php` | `/teacher/dashboard` | GET |
| `/api/teacher/dashboard-stats.php` | `/teacher/dashboard-stats` | GET |
| `/api/teacher/profile.php` | `/teacher/profile` | GET |
| `/api/teacher/update-profile.php` | `/teacher/update-profile` | PUT |
| `/api/teacher/notifications.php` | `/teacher/notifications` | GET |
| `/api/teacher/delete-notification.php` | `/teacher/notification/:id` | DELETE |

---

## 🛠️ Code Changes

### Frontend: AuthContext.tsx

**Sebelum:**
```typescript
// localStorage untuk session
const [user, setUser] = useState(() => {
  const userData = localStorage.getItem('user_data');
  return userData ? JSON.parse(userData) : null;
});

const login = async (email, password) => {
  const response = await fetch('http://localhost/api/auth/login.php', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  
  localStorage.setItem('auth_token', data.token);
  localStorage.setItem('user_data', JSON.stringify(data.user));
};
```

**Sesudah:**
```typescript
// Supabase session management
import { createClient } from '@supabase/supabase-js@2';

const supabase = createClient(supabaseUrl, supabaseKey);

const login = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${publicAnonKey}`
    },
    body: JSON.stringify({ email, password })
  });
  
  // Session otomatis disimpan oleh Supabase
};
```

### Backend: Server Structure

**Sebelum (PHP):**
```php
// /backend/api/auth/login.php
<?php
require_once '../../config/database.php';

$input = json_decode(file_get_contents('php://input'), true);
$email = $input['email'];
$password = $input['password'];

$stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
$stmt->execute([$email]);
// ... rest of PHP code
```

**Sesudah (Hono Server):**
```typescript
// /supabase/functions/server/index.tsx
import { Hono } from 'npm:hono';
import { createClient } from 'npm:@supabase/supabase-js@2';

const app = new Hono();

app.post('/make-server-4f5152ab/auth/login', async (c) => {
  const { email, password } = await c.req.json();
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  
  // ... rest of TypeScript code
});
```

---

## 🌱 Demo Data

### Sebelum (SQL File)

```sql
-- /backend/database.sql
INSERT INTO users (name, email, password, role) VALUES
('Mellanda Kurniawati', 'teacher@example.com', '$2y$10$...', 'teacher');

INSERT INTO students (user_id, total_points) VALUES
(1, 250);
```

Perlu import manual via phpMyAdmin atau command line.

### Sesudah (Auto-Seed)

```typescript
// /supabase/functions/server/seed.tsx
async function seedDemoData() {
  const { data } = await supabase.auth.admin.createUser({
    email: 'mellanda.kurniawati@teacher.com',
    password: 'queez2521',
    email_confirm: true
  });
  
  await kv.set(`user:${userId}`, { ... });
  await kv.set(`teacher:${userId}`, { ... });
}
```

Auto-run saat first request ke API.

---

## 📦 Deployment

### Sebelum (PHP Hosting)

1. Upload PHP files ke hosting
2. Create MySQL database
3. Import SQL file
4. Configure database connection
5. Setup Apache/Nginx

### Sesudah (Vercel/Netlify)

1. Push code ke GitHub
2. Connect to Vercel/Netlify
3. Deploy (otomatis!)

Supabase backend sudah running di cloud, tidak perlu deploy manual.

---

## ✅ Migration Checklist

- [x] Setup Supabase project
- [x] Create Hono server di Edge Functions
- [x] Migrate database schema ke KV Store
- [x] Update AuthContext untuk Supabase Auth
- [x] Update API service untuk call Supabase endpoints
- [x] Create seed script untuk demo data
- [x] Test login flow (teacher & student)
- [x] Test dashboard data retrieval
- [x] Test profile edit functionality
- [x] Test notifications CRUD
- [x] Update dokumentasi
- [x] Remove localStorage dependencies
- [x] Add loading states

---

## 🎉 Benefits Achieved

1. **No Local Setup Required**
   - Tidak perlu XAMPP/WAMP
   - Tidak perlu MySQL lokal
   - Tidak perlu import SQL

2. **Cloud-Ready**
   - Data tersimpan di cloud
   - Auto-scale
   - High availability

3. **Better Security**
   - Supabase Auth built-in
   - Row Level Security (RLS)
   - Secure token management

4. **Easy Deployment**
   - One-click deploy
   - No server configuration
   - Auto HTTPS

5. **Developer Experience**
   - TypeScript di backend
   - Real-time capabilities
   - Better error handling

---

## 🚀 Next Steps

Sekarang migrasi selesai, kamu bisa:

1. **Test Semua Fitur**
   - Login sebagai teacher & student
   - Test CRUD operations
   - Verify data persistence

2. **Develop New Features**
   - Add quiz submission
   - Add assignment upload
   - Add real-time chat

3. **Deploy to Production**
   - Push to Vercel/Netlify
   - Share link dengan users
   - Monitor di Supabase dashboard

4. **Optimize Performance**
   - Add caching
   - Optimize queries
   - Add loading indicators

---

## 📚 Resources

- **Supabase Docs:** https://supabase.com/docs
- **Hono Docs:** https://hono.dev/
- **Deno Deploy:** https://deno.com/deploy

---

**Migration completed successfully! 🎉**

Queez Learning Platform sekarang running full cloud dengan Supabase backend!
