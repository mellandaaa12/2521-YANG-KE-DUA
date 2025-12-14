# 🎮 QUEEZ - 2521 Learning Project

Platform pembelajaran berbasis gamifikasi yang menghubungkan guru dan murid dalam satu ekosistem belajar interaktif.

![Queez Platform](https://img.shields.io/badge/Platform-Queez-4fb6e1?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61dafb?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript)
![PHP](https://img.shields.io/badge/PHP-8-777bb4?style=for-the-badge&logo=php)
![MySQL](https://img.shields.io/badge/MySQL-8-4479a1?style=for-the-badge&logo=mysql)

---

## 📋 DAFTAR ISI

1. [Tentang Project](#-tentang-project)
2. [Fitur Utama](#-fitur-utama)
3. [Teknologi](#-teknologi)
4. [Instalasi](#-instalasi)
5. [Struktur Project](#-struktur-project)
6. [Demo Accounts](#-demo-accounts)
7. [Screenshots](#-screenshots)
8. [API Documentation](#-api-documentation)

---

## 🎯 TENTANG PROJECT

**Queez** adalah platform pembelajaran interaktif yang dirancang untuk:
- Memfasilitasi guru dalam memberikan materi dan quiz
- Membantu siswa belajar dengan sistem gamifikasi
- Tracking progress belajar dengan leaderboard dan poin
- Menghubungkan guru dan siswa dalam satu platform

### 🎨 Design System
- **Font**: Pixelify Sans (headings) + Work Sans (body)
- **Colors**: 
  - Primary Blue: `#4fb6e1`, `#4870aa`
  - Secondary: `#439bbf`
  - Background: Custom gradient + pixel art
- **Animation**: 12 flying birds background
- **Style**: Modern pixel-art aesthetic

---

## ✨ FITUR UTAMA

### 👨‍🏫 UNTUK GURU (Teacher Dashboard)
✅ **Dashboard Overview**
- Total students, courses, dan quizzes
- Progress tracking per quiz
- Recent student activities

✅ **Course Management**
- Create dan manage courses
- Upload materi pembelajaran
- Track student enrollment

✅ **Quiz & Assignment**
- Buat quiz dengan timer
- Buat tugas dengan deadline
- Grading system

✅ **Profile Management**
- Edit profile (name, email, phone)
- Avatar dengan inisial
- Class code management

### 📚 UNTUK SISWA (Student Dashboard)
✅ **Dashboard Overview**
- Welcome message personal
- Recent courses dari guru
- Interactive calendar dengan deadline

✅ **Course Access**
- Akses semua materi dari guru
- Join course dengan class code
- Quiz dan assignment tracking

✅ **Calendar & Reminders**
- Kalender otomatis
- Deadline tugas (overdue indication)
- Assignment status tracker

✅ **Notifications**
- Notifikasi materi baru
- Notifikasi tugas baru
- Update dari guru

### 🎮 SISTEM GAMIFIKASI
- Poin per aktivitas
- Leaderboard antar siswa
- Achievement badges
- Progress tracking

---

## 🛠 TEKNOLOGI

### Frontend
```
├── React 18.x (TypeScript)
├── React Router v6 (Navigation)
├── Tailwind CSS v4 (Styling)
├── Custom CSS (Pixel-art theme)
└── Fetch API (HTTP requests)
```

### Backend
```
├── PHP 8.x (Pure PHP, no framework)
├── MySQL 8.x (Database)
├── PDO (Database connection)
├── JWT (Authentication) - planned
└── RESTful API architecture
```

### Development Tools
```
├── Vite (Build tool)
├── ESLint + Prettier (Code quality)
└── XAMPP (Local server)
```

---

## 🚀 INSTALASI

### Prasyarat
- Node.js 18+ dan npm
- XAMPP (Apache + MySQL)
- Browser modern (Chrome, Firefox, Edge)

### 1️⃣ Clone Repository
```bash
git clone https://github.com/yourusername/2521-learning-project.git
cd 2521-learning-project
```

### 2️⃣ Install Dependencies
```bash
npm install
```

### 3️⃣ Setup Backend
Ikuti instruksi lengkap di: **[INSTRUCTIONS_BACKEND_SETUP.md](./INSTRUCTIONS_BACKEND_SETUP.md)**

Singkatnya:
1. Install XAMPP
2. Buat database `queez_learning_db`
3. Import SQL files dari `/backend-php/database/`
4. Copy folder `backend-php` ke `htdocs/2521-learning-api`
5. Edit `/services/api.ts`:
   ```typescript
   const DEMO_MODE = false; // Set true untuk demo tanpa backend
   const API_BASE_URL = 'http://localhost/2521-learning-api';
   ```

### 4️⃣ Jalankan Development Server
```bash
npm run dev
```

Akses: `http://localhost:5173`

---

## 📁 STRUKTUR PROJECT

```
2521-learning-project/
│
├── src/
│   ├── pages/                  # Halaman utama
│   │   ├── LandingPage.tsx    # Homepage
│   │   ├── LoginPage.tsx      # Login
│   │   ├── RegisterPage.tsx   # Register
│   │   ├── TeacherDashboard.tsx    # Dashboard Guru
│   │   ├── TeacherProfile.tsx      # Profile Guru
│   │   ├── TeacherEditProfile.tsx  # Edit Profile Guru
│   │   └── StudentDashboard.tsx    # Dashboard Siswa
│   │
│   ├── services/
│   │   └── api.ts             # API service layer
│   │
│   ├── styles/
│   │   └── globals.css        # Global styles
│   │
│   └── App.tsx                # Main app router
│
├── backend-php/               # Backend PHP
│   ├── api/
│   │   ├── auth/             # Authentication endpoints
│   │   ├── teacher/          # Teacher endpoints
│   │   └── student/          # Student endpoints
│   │
│   ├── config/
│   │   └── database.php      # Database connection
│   │
│   └── database/             # SQL files
│       ├── 01_initial_structure.sql
│       └── 02_update_student_teacher_relationship.sql
│
├── public/                   # Static assets
├── INSTRUCTIONS_BACKEND_SETUP.md  # Setup guide
└── README.md                # This file
```

---

## 👥 DEMO ACCOUNTS

### 🎓 GURU / TEACHER
```
Email:    demo.teacher@queez.com
Password: teacher123
Name:     Mellanda Kurniawati
Role:     Teacher
```
**Data:**
- 24 students enrolled
- 2 courses (Kimia Dasar, Kimia Organik)
- 3 quizzes created
- Class code: `CHEM2521`

### 📚 SISWA / STUDENT
```
Email:    demo.student@queez.com
Password: student123
Name:     Yoon Jaehyuk
Role:     Student
```
**Data:**
- Enrolled under Mellanda Kurniawati
- Access to 2 courses
- 1 assignment (overdue Nov 12)
- 2 notifications

---

## 📸 SCREENSHOTS

### Landing Page
- Hero section dengan animasi burung terbang
- Feature highlights
- About section
- Help & FAQ

### Teacher Dashboard
- Dashboard overview (students, courses, quizzes)
- Recent activities (siswa yang baru mengerjakan quiz)
- Course cards dengan progress indicator
- Profile section dengan avatar inisial

### Student Dashboard  
- Welcome message personal
- Recent courses dari guru
- Interactive calendar dengan deadline
- Recent notifications dari guru

### Profile Pages
- Avatar dengan inisial nama
- Edit profile form
- Consistent design system

---

## 📡 API DOCUMENTATION

### Base URL
```
http://localhost/2521-learning-api
```

### Authentication Endpoints

#### POST `/api/auth/login.php`
Login user (teacher/student)

**Request:**
```json
{
  "email": "demo.teacher@queez.com",
  "password": "teacher123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "user_id_token",
    "user": {
      "id": 1,
      "name": "Mellanda Kurniawati",
      "email": "demo.teacher@queez.com",
      "role": "teacher"
    }
  }
}
```

#### POST `/api/auth/register.php`
Register new user

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"
}
```

### Teacher Endpoints

#### GET `/api/teacher/dashboard-stats.php`
Get teacher dashboard statistics

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total_students": 24,
    "total_courses": 2,
    "total_quizzes": 3,
    "courses": [...],
    "quizzes": [...],
    "recent_activities": [...]
  }
}
```

#### GET `/api/teacher/profile.php`
Get teacher profile

#### PUT `/api/teacher/update-profile.php`
Update teacher profile

### Student Endpoints

#### GET `/api/student/dashboard-data.php`
Get student dashboard data

**Response:**
```json
{
  "success": true,
  "data": {
    "student": {...},
    "is_enrolled": true,
    "courses": [...],
    "assignments": [...],
    "calendar_deadlines": {...},
    "notifications": [...]
  }
}
```

---

## 🔧 DEVELOPMENT

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Code Formatting
```bash
npm run format
```

---

## 🎨 DESIGN FEATURES

### ✅ Konsistensi Design
- Semua halaman menggunakan font Pixelify Sans + Work Sans
- Color scheme: Blue (#4fb6e1, #4870aa, #439bbf)
- Background image konsisten (pixel art arcade)
- 12 burung animasi di semua halaman
- Logo Queez di kiri atas
- White cards untuk form

### ✅ Interactive Elements
- Hover effects pada buttons
- Active state pada navigation icons
- Smooth transitions
- Circular avatars dengan inisial
- Progress indicators dengan width percentage

### ✅ Responsive Design
- Desktop-first approach (1440px)
- Tablet & mobile support (planned)
- Flexible card layouts
- Scrollable content areas

---

## 🐛 TROUBLESHOOTING

### Frontend tidak connect ke Backend?
1. Check `DEMO_MODE` di `/services/api.ts`
2. Check `API_BASE_URL` pointing ke `http://localhost/2521-learning-api`
3. Pastikan XAMPP Apache & MySQL running
4. Test connection: `http://localhost/2521-learning-api/test-connection.php`

### Login error?
1. Check database `queez_learning_db` exists
2. Run SQL files di `/backend-php/database/`
3. Verify demo accounts:
   ```sql
   SELECT * FROM users WHERE email LIKE 'demo.%';
   ```

### CORS error?
1. Check semua PHP files ada header CORS
2. Clear browser cache
3. Try different browser

---

## 📝 TODO / ROADMAP

- [ ] Create Student Profile & Edit Profile pages
- [ ] Implement full Quiz system (questions, timer, grading)
- [ ] Add Material upload feature
- [ ] Add Assignment submission feature
- [ ] Implement Leaderboard system
- [ ] Add Achievement badges
- [ ] Create Course detail pages
- [ ] Add real-time notifications (WebSocket)
- [ ] Mobile responsive optimization
- [ ] Deploy to production

---

## 👨‍💻 CONTRIBUTORS

- **Developer**: [Your Name]
- **Designer**: [Designer Name]
- **Project Manager**: [PM Name]

---

## 📄 LICENSE

This project is licensed under the MIT License.

---

## 🙏 ACKNOWLEDGMENTS

- Design inspiration: Pixel art arcade games
- Icons: Custom SVG icons
- Fonts: Google Fonts (Pixelify Sans, Work Sans, Inter)

---

**Made with ❤️ for education**

🎮 **Happy Learning with Queez!** 🚀
