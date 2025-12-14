# 🚀 Quick Start - Queez Learning Platform

## ✨ Selamat! Backend Supabase Sudah Terhubung

Website pembelajaran **Queez** sekarang sudah terhubung dengan **Supabase** sebagai backend cloud. Tidak perlu lagi setup XAMPP, PHP, atau MySQL lokal!

---

## 🎮 Cara Login & Testing

### 1️⃣ Login sebagai Guru (Teacher)

```
📧 Email: mellanda.kurniawati@teacher.com
🔑 Password: queez2521
```

**Fitur yang bisa dicoba:**
- ✅ Lihat dashboard dengan statistik lengkap
- ✅ Lihat daftar courses & quizzes
- ✅ Edit profile guru
- ✅ Lihat & hapus notifications
- ✅ Navigasi antar halaman teacher

### 2️⃣ Login sebagai Siswa (Student)

```
📧 Email: yoon.jaehyuk@student.com
🔑 Password: queez2521
```

**Fitur yang bisa dicoba:**
- ✅ Lihat enrolled courses
- ✅ Lihat assignments dengan calendar
- ✅ Lihat notifications
- ✅ Track progress belajar

---

## 🎯 Apa yang Sudah Berubah?

### ❌ Yang Tidak Diperlukan Lagi:
- ~~XAMPP/WAMP~~
- ~~Import file SQL manual~~
- ~~Setup database MySQL lokal~~
- ~~Konfigurasi PHP backend~~
- ~~localStorage untuk session~~

### ✅ Yang Sudah Aktif:
- ✅ Supabase Cloud Database
- ✅ Supabase Authentication
- ✅ Supabase Edge Functions (API Server)
- ✅ Auto-seed demo data
- ✅ Real-time session management

---

## 🗂️ Struktur Project

```
queez-learning-platform/
│
├── /pages/                       # Halaman React
│   ├── LoginPage.tsx            # Login page
│   ├── TeacherDashboard.tsx     # Dashboard guru
│   ├── StudentDashboard.tsx     # Dashboard siswa
│   ├── TeacherNotification.tsx  # Notifications guru
│   └── ...
│
├── /contexts/                    # React Context
│   └── AuthContext.tsx          # Auth dengan Supabase
│
├── /services/                    # API Services
│   └── api.ts                   # API calls ke Supabase
│
├── /supabase/functions/server/  # Backend Server
│   ├── index.tsx               # Main API server (Hono)
│   ├── seed.tsx                # Demo data seeder
│   └── kv_store.tsx            # Database helpers
│
└── /utils/supabase/
    └── info.tsx                # Supabase config
```

---

## 🛠️ Development Workflow

### Testing Lokal (Figma Make)
1. **Login** dengan demo account
2. **Test fitur** yang sudah ada
3. **Check console** untuk melihat API calls
4. **Modify code** jika perlu ubah fitur

### Deploy ke Production
```bash
# 1. Push code ke Git repository
git add .
git commit -m "Update features"
git push origin main

# 2. Deploy ke Vercel (contoh)
vercel --prod

# 3. Backend Supabase otomatis running!
```

---

## 📊 Data Flow

```
User Login
    ↓
AuthContext (Supabase Auth)
    ↓
API Call ke Supabase Edge Function
    ↓
Server validates token
    ↓
Fetch data dari KV Store
    ↓
Return data ke Frontend
    ↓
Display di UI
```

---

## 🔍 API Endpoints yang Aktif

### Auth
- `POST /auth/register` - Daftar akun baru
- `POST /auth/login` - Login user
- `POST /auth/logout` - Logout user

### Student
- `GET /student/dashboard-data` - Dashboard data siswa

### Teacher
- `GET /teacher/dashboard` - Dashboard guru
- `GET /teacher/dashboard-stats` - Statistik guru
- `GET /teacher/profile` - Profile guru
- `PUT /teacher/update-profile` - Update profile
- `GET /teacher/notifications` - Lihat notifikasi
- `DELETE /teacher/notification/:id` - Hapus notifikasi

**Base URL:** `https://{projectId}.supabase.co/functions/v1/make-server-4f5152ab`

---

## 🎨 Cara Modifikasi Frontend

### Tambah Halaman Baru
1. Buat file di `/pages/NamaHalaman.tsx`
2. Tambahkan route di `/App.tsx`
3. Import dan gunakan di navigasi

### Update Styling
1. Edit CSS langsung di komponen
2. Atau update `/styles/globals.css`
3. Semua halaman menggunakan desain konsisten

### Tambah Fitur API
1. Tambah endpoint di `/supabase/functions/server/index.tsx`
2. Tambah function di `/services/api.ts`
3. Call dari komponen React

---

## 🐛 Common Issues & Solutions

### ❌ Login Gagal
**Problem:** Email/password tidak cocok  
**Solution:** Gunakan demo account yang benar

### ❌ Data Tidak Muncul
**Problem:** API call error  
**Solution:** 
- Check console browser untuk error
- Pastikan user sudah login
- Coba logout dan login lagi

### ❌ Session Expired
**Problem:** Token expired setelah beberapa waktu  
**Solution:** Login ulang, Supabase session akan refresh otomatis

---

## 💡 Tips Development

1. **Gunakan Browser Console**
   - Lihat API calls di Network tab
   - Lihat errors di Console tab

2. **Check Supabase Dashboard**
   - Lihat auth users
   - Monitor API calls
   - Check database KV store

3. **Test Both Roles**
   - Login sebagai teacher
   - Login sebagai student
   - Pastikan semua fitur works

4. **Incremental Development**
   - Test satu fitur sebelum next
   - Commit changes regularly
   - Keep code clean & documented

---

## 📚 Next Steps

Sekarang backend Supabase sudah aktif, kamu bisa:

1. ✅ **Test semua fitur** dengan demo account
2. ✅ **Develop fitur baru** (create quiz, submit assignment, dll)
3. ✅ **Customize UI** sesuai keinginan
4. ✅ **Deploy ke production** untuk hosting live
5. ✅ **Add real users** dengan registrasi

---

## 🎉 Selamat!

Website Queez Learning Platform sekarang:
- ✅ Running dengan Supabase backend
- ✅ Siap untuk development lanjutan
- ✅ Siap untuk di-deploy ke production
- ✅ Tidak perlu localhost PHP lagi!

**Happy Coding! 🚀**

---

## 📞 Need Help?

Jika ada pertanyaan atau masalah:
1. Check file `SUPABASE_SETUP.md` untuk detail teknis
2. Lihat console browser untuk error messages
3. Test dengan demo account terlebih dahulu

**Selamat mengembangkan Queez! 🎓✨**
