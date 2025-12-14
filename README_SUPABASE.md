# 🎓 Queez Learning Platform

> Platform pembelajaran berbasis gamifikasi dengan Supabase Backend

![Status](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Backend](https://img.shields.io/badge/Backend-Supabase-blue)
![Frontend](https://img.shields.io/badge/Frontend-React-61DAFB)
![Database](https://img.shields.io/badge/Database-PostgreSQL-336791)

---

## 🌟 Overview

**Queez** adalah platform pembelajaran interaktif yang menghubungkan guru dan murid dalam satu ekosistem belajar bersama. Platform ini menggunakan sistem gamifikasi dengan poin, leaderboard, dan achievements untuk meningkatkan motivasi belajar siswa.

### ✨ Key Features

#### 👨‍🏫 Untuk Guru (Teacher)
- 📊 Dashboard dengan statistik lengkap
- 📚 Manajemen courses & materials
- ✅ Manajemen quizzes
- 📝 Manajemen assignments
- 🔔 Sistem notifikasi aktivitas siswa
- 👥 Monitor progress siswa
- 📈 Analytics & reporting

#### 👨‍🎓 Untuk Siswa (Student)
- 📚 Akses courses yang enrolled
- ✅ Kerjakan quizzes
- 📝 Submit assignments
- 📅 Calendar dengan deadline
- 🔔 Notifikasi dari guru
- 🏆 Points & achievements
- 📊 Leaderboard
- 📈 Track progress belajar

---

## 🚀 Technology Stack

### Frontend
- **Framework:** React 18 + TypeScript
- **Styling:** Tailwind CSS v4.0
- **Routing:** React Router v6
- **State Management:** React Context API
- **UI Components:** Custom components + shadcn/ui
- **Icons:** Lucide React
- **Fonts:** Pixelify Sans & Work Sans

### Backend
- **Platform:** Supabase
- **Server:** Deno + Hono (Edge Functions)
- **Database:** PostgreSQL (via KV Store)
- **Authentication:** Supabase Auth
- **API:** REST API

### Deployment
- **Frontend:** Vercel / Netlify
- **Backend:** Supabase Edge Functions (auto-deployed)
- **Database:** Supabase Cloud

---

## 📦 Project Structure

```
queez-learning-platform/
│
├── /pages/                          # React Pages
│   ├── LandingPage.tsx             # Landing page
│   ├── LoginPage.tsx               # Login page
│   ├── RegisterPage.tsx            # Register page
│   ├── TeacherDashboard.tsx        # Teacher dashboard
│   ├── TeacherProfile.tsx          # Teacher profile
│   ├── TeacherEditProfile.tsx      # Edit teacher profile
│   ├── TeacherNotification.tsx     # Teacher notifications
│   ├── StudentDashboard.tsx        # Student dashboard
│   └── ...
│
├── /contexts/                       # React Contexts
│   └── AuthContext.tsx             # Authentication context
│
├── /services/                       # API Services
│   └── api.ts                      # API calls
│
├── /components/                     # React Components
│   ├── /ui/                        # UI components (shadcn)
│   └── /figma/                     # Figma components
│
├── /supabase/functions/server/     # Backend Server
│   ├── index.tsx                   # Main API server
│   ├── seed.tsx                    # Demo data seeder
│   └── kv_store.tsx                # Database helpers
│
├── /styles/                        # Styles
│   └── globals.css                 # Global styles
│
├── App.tsx                         # Main App component
├── SUPABASE_SETUP.md              # Supabase setup guide
├── QUICK_START_SUPABASE.md        # Quick start guide
└── MIGRATION_GUIDE.md             # Migration guide
```

---

## 🎯 Quick Start

### 1. Login dengan Demo Account

#### 👨‍🏫 Teacher Account
```
Email: mellanda.kurniawati@teacher.com
Password: queez2521
```

#### 👨‍🎓 Student Account
```
Email: yoon.jaehyuk@student.com
Password: queez2521
```

### 2. Explore Dashboard

**Teacher Dashboard:**
- Lihat statistik (total students, courses, quizzes)
- Manage courses & quizzes
- Lihat notifications dari aktivitas siswa
- Edit profile

**Student Dashboard:**
- Lihat enrolled courses
- Lihat assignments dengan calendar
- Lihat notifications
- Track progress dengan points & level

### 3. Test Features

✅ Login/Logout  
✅ View dashboard  
✅ Edit profile  
✅ View notifications  
✅ Delete notifications  
✅ Navigate between pages  

---

## 🔐 Authentication

Queez menggunakan **Supabase Authentication** untuk:
- User registration
- User login/logout
- Session management
- Password hashing
- Token-based authentication

### Authentication Flow

```
1. User Login
   ↓
2. Supabase Auth validates credentials
   ↓
3. Generate access token
   ↓
4. Store session in Supabase
   ↓
5. Fetch user data from KV Store
   ↓
6. Return user + token to frontend
   ↓
7. Frontend stores session & redirects to dashboard
```

---

## 📡 API Endpoints

Base URL: `https://{projectId}.supabase.co/functions/v1/make-server-4f5152ab`

### Authentication
```
POST   /auth/register      # Register new user
POST   /auth/login         # Login user
POST   /auth/logout        # Logout user
```

### Student
```
GET    /student/dashboard-data    # Get dashboard data
```

### Teacher
```
GET    /teacher/dashboard         # Get dashboard overview
GET    /teacher/dashboard-stats   # Get detailed stats
GET    /teacher/profile           # Get teacher profile
PUT    /teacher/update-profile    # Update profile
GET    /teacher/notifications     # Get notifications
DELETE /teacher/notification/:id  # Delete notification
```

---

## 🗄️ Database Schema

### Key-Value Store Structure

```javascript
// Users
user:{userId} → { id, name, email, role, institution, ... }

// Students
student:{userId} → { user_id, total_points, level, ... }

// Teachers
teacher:{userId} → { user_id, bio, school_name, ... }

// Courses
course:{courseId} → { id, teacher_id, title, ... }
course:teacher:{teacherId}:{courseId} → (same data)

// Quizzes
quiz:{quizId} → { id, course_id, title, ... }

// Assignments
assignment:{assignmentId} → { id, course_id, title, due_date, ... }

// Enrollments
enrollment:{studentId}:{enrollmentId} → { id, course_id, ... }

// Notifications
notification:{userId}:{notificationId} → { id, type, title, ... }
```

---

## 🎨 Design System

### Colors
- **Primary Blue:** `#4fb6e1` (Background, buttons)
- **Secondary Blue:** `#4870aa` (Accents, active states)
- **Hover Blue:** `#439bbf` (Hover states)
- **White:** `#fcfcfc` (Cards, text)
- **Background:** `rgba(245, 245, 245, 0.5)` (Cards overlay)

### Fonts
- **Display/Headings:** Pixelify Sans (pixel-style font)
- **Body/Content:** Work Sans (clean, readable)

### Components
- Rounded cards with shadows
- Blue gradient background
- Pixel-art style logo
- Animated flying birds background
- Smooth transitions & hover effects

---

## 🚀 Deployment

### Frontend Deployment (Vercel)

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Login to Vercel
vercel login

# 3. Deploy
vercel --prod
```

### Backend Deployment

Backend sudah **otomatis running** di Supabase Edge Functions, tidak perlu deploy manual!

---

## 📚 Documentation

- **[SUPABASE_SETUP.md](./SUPABASE_SETUP.md)** - Setup & technical details
- **[QUICK_START_SUPABASE.md](./QUICK_START_SUPABASE.md)** - Quick start guide
- **[MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md)** - Migration from PHP to Supabase

---

## 🛠️ Development

### Run Locally (Figma Make)

1. Platform sudah terhubung dengan Supabase
2. Login dengan demo account
3. Test fitur yang ada
4. Edit code sesuai kebutuhan

### Add New Features

#### 1. Add New API Endpoint

```typescript
// /supabase/functions/server/index.tsx
app.get('/make-server-4f5152ab/your-endpoint', async (c) => {
  // Your logic here
  return c.json({ success: true, data: {...} });
});
```

#### 2. Add API Service

```typescript
// /services/api.ts
export const yourAPI = {
  yourMethod: async () => {
    return apiCall('/your-endpoint');
  }
};
```

#### 3. Use in Component

```typescript
import { yourAPI } from '../services/api';

const data = await yourAPI.yourMethod();
```

---

## 🔒 Security

- ✅ Supabase Authentication
- ✅ JWT token-based auth
- ✅ Secure password hashing (bcrypt)
- ✅ CORS enabled
- ✅ Environment variables for secrets
- ✅ Row Level Security (RLS) ready

---

## 📊 Demo Data

Platform sudah dilengkapi dengan demo data:

### Users
- 1 Teacher (Mellanda Kurniawati)
- 1 Student (Yoon Jaehyuk)

### Content
- 2 Courses (Kimia Dasar, Kimia Organik)
- 3 Quizzes
- 3 Assignments
- 4 Notifications

Demo data akan **auto-seed** saat first request ke API.

---

## 🐛 Troubleshooting

### Login Gagal
- Check email & password
- Check browser console untuk error
- Pastikan koneksi internet stabil

### Data Tidak Muncul
- Logout dan login kembali
- Clear browser cache
- Check Supabase project status

### API Error
- Check Network tab di browser DevTools
- Verify Supabase project masih aktif
- Check server logs di Supabase dashboard

---

## 📈 Roadmap

### Phase 1 (Current) ✅
- [x] Basic authentication
- [x] Teacher dashboard
- [x] Student dashboard
- [x] Notifications system
- [x] Profile management
- [x] Supabase integration

### Phase 2 (Future)
- [ ] Quiz creation by teacher
- [ ] Quiz submission by student
- [ ] Assignment submission
- [ ] File upload (materials, assignments)
- [ ] Real-time notifications
- [ ] Chat between teacher-student
- [ ] Leaderboard page
- [ ] Achievements page

### Phase 3 (Future)
- [ ] Video materials
- [ ] Discussion forum
- [ ] Parent dashboard
- [ ] Analytics & reporting
- [ ] Mobile app (React Native)

---

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📝 License

This project is for educational purposes.

---

## 👨‍💻 Developer

Developed with ❤️ for **2521 Learning Project**

- Platform Name: **Queez**
- Version: **2.0 (Supabase)**
- Last Updated: **November 2024**

---

## 📞 Support

Need help?
1. Check documentation files
2. Review console logs
3. Test with demo accounts first

---

## 🎉 Acknowledgments

- **Supabase** - For amazing backend platform
- **React** - For powerful frontend framework
- **Tailwind CSS** - For beautiful styling
- **Hono** - For fast & lightweight server
- **Figma Make** - For easy prototyping

---

## ⭐ Star This Project

If you find this project helpful, please give it a star! ⭐

---

**Happy Learning with Queez! 🎓✨**
