# 🎮 DEMO MODE - LOGIN INSTANT TANPA BACKEND!

## ✨ **SEKARANG BISA LANGSUNG LOGIN!**

Saya sudah mengaktifkan **DEMO MODE** sehingga Anda bisa langsung preview dashboard tanpa perlu setup backend PHP!

---

## 🚀 **CARA LOGIN (30 DETIK!)**

### **1. Buka Aplikasi**
Aplikasi sudah running di browser Figma Make.

---

### **2. Klik "Login" atau "Get Started"**
Di halaman landing page.

---

### **3. Lihat Banner Demo Mode**
Di bagian atas login page akan ada banner:
```
🎮 DEMO MODE - Try: demo.teacher@queez.com / teacher123
```

---

### **4. Login dengan Akun Demo:**

#### **👨‍🏫 LOGIN SEBAGAI GURU:**
```
Email:    demo.teacher@queez.com
Password: teacher123
```

#### **👨‍🎓 LOGIN SEBAGAI SISWA:**
```
Email:    demo.student@queez.com
Password: student123
```

---

### **5. DONE! Dashboard Muncul! 🎉**

Setelah login sebagai guru, Anda akan melihat:
- ✅ Total Students: **24**
- ✅ Active Courses: **3**
- ✅ Assignments: **5**
- ✅ Recent Activities: **3 activities**
- ✅ Courses: **2 courses dengan progress bar**
- ✅ Avatar: **M** (Mellanda)
- ✅ Wave animation di courses
- ✅ Hover effects semua button

---

## 🎯 **DATA DEMO YANG TERSEDIA**

### **Dashboard Overview:**
```
┌─────────────────────────────────────┐
│  Total Students:      24            │
│  Active Courses:      3             │
│  Assignments:         5             │
│  Pending Submissions: 12            │
└─────────────────────────────────────┘
```

### **Recent Activities:**
1. **Ahmad Fadhil** - submitted assignment "Tugas 1: Struktur Atom" (2 hours ago)
2. **Siti Nurhaliza** - completed course "Struktur Atom dan Tabel Periodik" (5 hours ago)
3. **Budi Santoso** - submitted assignment "Tugas 2: Tabel Periodik" (1 day ago)

### **Courses:**

**Course 1:**
```
Title:       Struktur Atom dan Tabel Periodik
Subject:     Sains
Students:    24
Progress:    75.5%
Rating:      ⭐ 4.5 (18 reviews)
```

**Course 2:**
```
Title:       Ikatan Kimia
Subject:     Sains
Students:    20
Progress:    60.0%
Rating:      ⭐ 4.2 (15 reviews)
```

---

## 🔄 **DEMO MODE vs BACKEND MODE**

### **Demo Mode (Default - Aktif Sekarang):**
- ✅ Tidak perlu XAMPP
- ✅ Tidak perlu MySQL
- ✅ Tidak perlu setup PHP
- ✅ Langsung preview
- ✅ Data demo hardcoded
- ✅ Cocok untuk preview & testing UI
- ⚠️ Data tidak tersimpan (reset setiap reload)

### **Backend Mode (Untuk Production):**
- ✅ Koneksi ke PHP backend
- ✅ Data tersimpan di MySQL
- ✅ Login real dengan database
- ✅ Register user baru
- ✅ Data persistent
- ⚙️ Perlu setup XAMPP + MySQL

---

## ⚙️ **CARA SWITCH KE BACKEND MODE**

Jika Anda sudah setup PHP backend dan ingin pakai database real:

### **1. Edit file `/services/api.ts`**

Cari baris ini:
```typescript
const DEMO_MODE = true; // <-- Set false jika ingin pakai backend PHP
```

Ubah jadi:
```typescript
const DEMO_MODE = false; // Backend mode aktif
```

### **2. Pastikan API_BASE_URL benar:**
```typescript
const API_BASE_URL = 'http://localhost/2521-learning-api';
```

Ubah sesuai lokasi folder backend Anda di XAMPP.

### **3. Restart aplikasi**
```bash
# Stop (Ctrl+C)
# Start lagi
npm run dev
```

### **4. Done!**
Sekarang aplikasi akan konek ke backend PHP real.

---

## 📱 **FITUR YANG BERFUNGSI DI DEMO MODE**

### **✅ Sudah Berfungsi:**
- ✅ Login teacher
- ✅ Login student
- ✅ Register (auto generate data)
- ✅ Logout
- ✅ Dashboard teacher (dengan data demo)
- ✅ Avatar & nama otomatis
- ✅ All hover effects
- ✅ Wave animation
- ✅ Navigation

### **⚠️ Belum Berfungsi (Perlu Backend):**
- ⚠️ Dashboard student (need demo data)
- ⚠️ Create course
- ⚠️ Create assignment
- ⚠️ Submit quiz
- ⚠️ Leaderboard
- ⚠️ Data persistence

---

## 🐛 **TROUBLESHOOTING**

### **❌ Masih muncul "Failed to fetch"**

**Solusi:**
1. Hard refresh browser: `Ctrl + Shift + R` (Windows) atau `Cmd + Shift + R` (Mac)
2. Clear localStorage:
   - Buka DevTools (F12)
   - Console tab
   - Ketik: `localStorage.clear()`
   - Enter
3. Refresh halaman

---

### **❌ Login berhasil tapi tidak redirect**

**Solusi:**
1. Check console (F12) untuk error
2. Pastikan role user adalah 'teacher' atau 'student'
3. Clear localStorage dan login lagi

---

### **❌ Dashboard kosong / tidak ada data**

**Solusi:**
1. Pastikan DEMO_MODE = true di `/services/api.ts`
2. Check console untuk error API
3. Refresh halaman

---

## 🎨 **PREVIEW DASHBOARD TEACHER**

Setelah login, Anda akan melihat:

```
┌──────────────────────────────────────────────────────┐
│  🏠 QUEEZ (Logo)                           [Avatar]  │
├──────────────────────────────────────────────────────┤
│                                                      │
│  Every lesson builds tomorrow                        │
│  What you teach today becomes their strength...      │
│                                                      │
│  ┌────────────────────────────────────────────────┐ │
│  │  📊 Dashboard Overview                         │ │
│  │  ┌─────┐  ┌─────┐  ┌─────┐                   │ │
│  │  │ 24  │  │  3  │  │  5  │                   │ │
│  │  │Stdnt│  │Crse │  │Asgn │                   │ │
│  │  └─────┘  └─────┘  └─────┘                   │ │
│  └────────────────────────────────────────────────┘ │
│                                                      │
│  ┌────────────────────────────────────────────────┐ │
│  │  🔔 Recent Activities                          │ │
│  │  • Ahmad Fadhil submitted assignment...        │ │
│  │  • Siti Nurhaliza completed course...          │ │
│  │  • Budi Santoso submitted assignment...        │ │
│  └────────────────────────────────────────────────┘ │
│                                                      │
│  ┌─────────────────────┐  ┌──────────────────────┐ │
│  │ Struktur Atom       │  │ Ikatan Kimia         │ │
│  │ 24 students         │  │ 20 students          │ │
│  │ █████████░ 75.5%    │  │ ██████░░░░ 60%       │ │
│  │ ⭐ 4.5 (18)         │  │ ⭐ 4.2 (15)          │ │
│  └─────────────────────┘  └──────────────────────┘ │
│                                                      │
│  [Buat Materi]  [Buat Tugas]  [Logout]             │
└──────────────────────────────────────────────────────┘
```

---

## 🎉 **READY!**

**Demo mode sudah aktif!**

**Login sekarang:**
```
Email:    demo.teacher@queez.com
Password: teacher123
```

**Atau register account baru** (akan auto-generate data demo).

---

## 📞 **BUTUH BANTUAN?**

1. **Check console** (F12) untuk error message
2. **Pastikan DEMO_MODE = true** di `/services/api.ts`
3. **Clear localStorage** jika ada masalah
4. **Hard refresh** browser (Ctrl+Shift+R)

---

## 🔥 **NEXT STEPS**

1. ✅ Login dengan akun demo
2. ✅ Explore dashboard teacher
3. ✅ Test semua hover effects
4. ✅ Lihat wave animation di courses
5. ✅ Test logout & login lagi
6. ✅ Try register new account
7. ⚙️ Setup PHP backend (optional - untuk production)

---

**Selamat mencoba! 🚀**

Dashboard teacher dengan data demo sudah siap!
