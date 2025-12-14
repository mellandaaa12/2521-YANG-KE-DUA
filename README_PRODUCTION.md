# 🎓 Queez Learning Platform - Production Ready

> **Modern Gamified Learning Platform** dengan PostgreSQL Backend, React Frontend, dan Supabase Cloud Infrastructure

[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)](https://supabase.com)
[![React](https://img.shields.io/badge/React-18-blue)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-cyan)](https://tailwindcss.com)

---

## ✨ Features

### 🎮 Gamification System
- **Points & Levels** - Earn points by completing quizzes
- **Leaderboard** - Compete with other students
- **Achievements** - Unlock badges and rewards
- **Progress Tracking** - Visual progress indicators

### 👨‍🏫 Teacher Features
- **Dashboard** - Overview of courses, students, and quizzes
- **Create Quizzes** - Multiple choice questions with auto-grading
- **Student Management** - Track student progress and performance
- **Analytics** - View quiz completion rates and scores

### 👨‍🎓 Student Features
- **Dashboard** - Personalized learning dashboard
- **Take Quizzes** - Interactive quiz-taking experience
- **Calendar** - Assignment deadlines and reminders
- **Notifications** - Real-time updates on assignments and achievements
- **Course Enrollment** - Join multiple courses

### 🔐 Security
- **Row Level Security (RLS)** - Database-level access control
- **Supabase Auth** - Secure authentication
- **Role-Based Access** - Student vs Teacher permissions
- **Session Management** - Secure token-based sessions

---

## 🏗️ Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Shadcn UI** - Component library
- **React Router** - Navigation
- **Lucide Icons** - Icon library

### Backend
- **Supabase PostgreSQL** - Database
- **Supabase Edge Functions** - Serverless API
- **Hono** - Web framework for Edge Functions
- **TypeScript** - Type-safe backend code

### Infrastructure
- **Supabase Cloud** - Managed PostgreSQL + Auth + Storage
- **Vercel/Netlify** - Frontend hosting (optional)
- **No PHP/localhost required!** ✅

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm atau yarn
- Supabase account (free tier OK)

### 1. Clone & Install
```bash
git clone <repo-url>
cd queez-learning
npm install
```

### 2. Setup Database
1. Buka [Supabase Dashboard](https://app.supabase.com)
2. Buka **SQL Editor**
3. Copy-paste isi `/supabase/migrations/001_init_database.sql`
4. Click **Run**

✅ **13 tables + 1 view + RLS policies created!**

### 3. Configure Supabase
File `/utils/supabase/info.tsx` sudah berisi:
```typescript
export const projectId = 'your-project-id';
export const publicAnonKey = 'your-anon-key';
```

Update dengan Supabase project Anda.

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### 5. Login with Demo Accounts

**Teacher:**
- Email: `mellanda.kurniawati@teacher.com`
- Password: `queez2521`

**Student:**
- Email: `yoon.jaehyuk@student.com`
- Password: `queez2521`

---

## 📦 What's Included

### Database (PostgreSQL)
```
✅ users                  - User accounts
✅ students               - Student profiles with points
✅ teachers               - Teacher profiles
✅ courses                - Courses
✅ course_enrollments     - Student enrollments
✅ quizzes                - Quiz metadata
✅ quiz_questions         - Multiple choice questions
✅ quiz_submissions       - Student answers & scores
✅ assignments            - Course assignments
✅ notifications          - User notifications
✅ achievements           - Achievement definitions
✅ student_achievements   - Earned achievements
✅ leaderboard (view)     - Real-time ranking
```

### Edge Functions (API)
```
Auth:
  POST   /auth/register
  POST   /auth/login
  POST   /auth/logout
  POST   /auth/seed-demo-users

Student:
  GET    /student/dashboard-data
  GET    /student/quizzes
  GET    /student/quiz/:id
  POST   /student/submit-quiz

Teacher:
  GET    /teacher/dashboard
  GET    /teacher/dashboard-stats
  GET    /teacher/profile
  PUT    /teacher/update-profile
  POST   /teacher/create-quiz
  GET    /teacher/students
  GET    /teacher/notifications
  DELETE /teacher/notification/:id

Gamification:
  GET    /gamification/leaderboard
```

### React Services
```
✅ authService.ts          - Authentication & user management
✅ quizService.ts          - Quiz operations
✅ dashboardService.ts     - Dashboard data
✅ leaderboardService.ts   - Leaderboard & rankings
✅ notificationService.ts  - Notifications
✅ supabaseClient.ts       - Direct Supabase access
```

---

## 📚 Documentation

- **[SETUP_DATABASE_NOW.md](./SETUP_DATABASE_NOW.md)** - Database setup guide
- **[SUPABASE_MIGRATION_COMPLETE.md](./SUPABASE_MIGRATION_COMPLETE.md)** - Migration details
- **[DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)** - API reference & patterns

---

## 🎯 Demo Data

### Courses
1. **Kimia Dasar** (KIM001)
   - 3 quizzes
   - 2 assignments
   - 24 students enrolled

2. **Kimia Organik** (KIM002)
   - 1 quiz
   - 1 assignment
   - 24 students enrolled

### Quizzes
- Each quiz has 3 multiple choice questions
- Each question worth 10 points
- Auto-grading with instant results

### Achievements
🎯 First Steps - Complete first quiz
⭐ Getting Started - Collect 100 points
🌟 Rising Star - Collect 500 points
🏆 Quiz Master - Complete 10 quizzes
💯 Perfect Score - Get 100% on a quiz
🎓 Dedicated Learner - Collect 1000 points
👑 Champion - Collect 2500 points
🔥 Legend - Collect 5000 points

---

## 🔧 Development

### Project Structure
```
/
├── pages/                    # React pages
├── components/               # Reusable components
├── services/                 # API services
├── contexts/                 # React contexts
├── supabase/
│   ├── migrations/          # Database migrations
│   └── functions/server/    # Edge Functions
├── utils/                    # Utilities
└── styles/                   # CSS
```

### Adding a New Feature

1. **Add database table** (if needed)
   ```sql
   -- In new migration file
   CREATE TABLE my_table (...);
   ```

2. **Add Edge Function endpoint**
   ```typescript
   // In supabase/functions/server/index.tsx
   app.get('/make-server-4f5152ab/my-endpoint', async (c) => {
     // Implementation
   });
   ```

3. **Add service function**
   ```typescript
   // In services/myService.ts
   export async function getMyData() {
     const response = await fetch(API_URL);
     return response.json();
   }
   ```

4. **Use in React component**
   ```typescript
   // In pages/MyPage.tsx
   import { getMyData } from '../services/myService';
   
   const data = await getMyData();
   ```

---

## 🧪 Testing

### Test API Endpoints
```bash
# Health check
curl https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/health

# Login
curl -X POST https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/auth/login \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer [ANON_KEY]" \
  -d '{"email":"yoon.jaehyuk@student.com","password":"queez2521"}'
```

### Test in Browser
1. Open DevTools (F12)
2. Go to Console
3. Check for errors
4. Test API calls in Network tab

---

## 🚀 Deployment

### Frontend (Vercel)
```bash
# Build
npm run build

# Deploy
vercel deploy --prod
```

### Frontend (Netlify)
```bash
# Build
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

### Backend (Supabase)
Edge Functions are already deployed on Supabase!
No additional deployment needed.

### Environment Variables
✅ No environment variables needed!
All config in `/utils/supabase/info.tsx`

---

## 📊 Database ERD

```
┌─────────┐
│  users  │
└────┬────┘
     │
     ├──────────┐
     │          │
┌────▼─────┐ ┌─▼────────┐
│ students │ │ teachers │
└────┬─────┘ └─┬────────┘
     │         │
     │    ┌────▼─────┐
     │    │ courses  │
     │    └────┬─────┘
     │         │
     │    ┌────▼─────────────┐
     │    │ course_          │
     │    │ enrollments      │
     │    └────┬─────────────┘
     │         │
     │    ┌────▼─────┐
     │    │ quizzes  │
     │    └────┬─────┘
     │         │
     │    ┌────▼────────────┐
     │    │ quiz_questions  │
     │    └─────────────────┘
     │
┌────▼──────────────┐
│ quiz_submissions  │
└───────────────────┘
```

---

## 🔐 Security Features

### Row Level Security (RLS)
- ✅ Users can only view/edit their own data
- ✅ Students can only see enrolled courses
- ✅ Teachers can only manage their own content
- ✅ Automatic access control at database level

### Authentication
- ✅ Supabase Auth integration
- ✅ JWT token-based sessions
- ✅ Secure password hashing (bcrypt)
- ✅ Email confirmation (configurable)

### API Security
- ✅ Bearer token authentication
- ✅ CORS enabled
- ✅ Request validation
- ✅ Error handling

---

## 🐛 Troubleshooting

### Database not created
**Solution:** Run migration SQL in Supabase Dashboard

### Login failed
**Solution:** 
1. Check if demo users seeded: `POST /auth/seed-demo-users`
2. Or register new user

### API returning 401 Unauthorized
**Solution:** Check if access_token in localStorage

### RLS policy error
**Solution:** Ensure migrations ran successfully

### Edge Function error
**Solution:** Check logs in Supabase Dashboard → Logs

---

## 📈 Roadmap

- [ ] Real-time notifications with Supabase Realtime
- [ ] File upload for assignments
- [ ] Video lessons support
- [ ] Mobile app (React Native)
- [ ] AI-powered quiz generation
- [ ] Analytics dashboard for teachers
- [ ] Parent portal
- [ ] Multi-language support

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👥 Team

**2521 Learning Project Team**
- Platform: Queez
- Year: 2024

---

## 📞 Support

For issues and questions:
1. Check documentation files
2. Review Edge Function logs
3. Test API endpoints with curl
4. Check browser console for errors

---

## ⭐ Acknowledgments

- Supabase for amazing backend infrastructure
- Shadcn UI for beautiful components
- React team for the best UI library
- Community for support and feedback

---

## 🎉 Success Metrics

After setup, you should see:
- ✅ 13 database tables created
- ✅ 2 demo users (teacher & student)
- ✅ 2 courses with quizzes
- ✅ Working login/register
- ✅ Functional dashboards
- ✅ Quiz submission working
- ✅ Leaderboard displaying

**If all checked, you're ready for production!** 🚀

---

Made with ❤️ by 2521 Learning Project Team
