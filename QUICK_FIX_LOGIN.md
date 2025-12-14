# 🚀 QUICK FIX - Login & Supabase Connection

## ❌ MASALAH
- Akun guru@queez.com dan murid@queez.com tidak terdaftar
- Tidak bisa login
- Supabase tidak tersambung

---

## ✅ SOLUSI CEPAT (5 MENIT)

### **STEP 1: Buka Debug Page** 🔍
```
http://localhost:3000/supabase-debug
```

**Apa yang akan terlihat:**
- ✅ Connection status (hijau = OK, merah = error)
- 🧪 Test button untuk cek akun guru & murid
- 🌱 Button untuk setup seed data

---

### **STEP 2: Test Connection** 🔌

1. **Klik "🔄 Test Connection"**
   
   **Jika muncul:**
   - ✅ "Supabase connected successfully!" → LANJUT ke Step 3
   - ❌ "Supabase NOT configured" → MASALAH di credentials
   - ❌ "Connection FAILED" → MASALAH di RLS atau network

2. **Jika "NOT configured":**
   ```bash
   # Check file .env di root project
   # Pastikan ada:
   VITE_SUPABASE_URL=https://qejgxkkaqhstkjdbjqyf.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   
   # Lalu restart server:
   npm run dev
   ```

3. **Jika "Connection FAILED":**
   - Check internet connection
   - Check Supabase dashboard: https://supabase.com/dashboard
   - Check RLS policies (lihat Step 4)

---

### **STEP 3: Check Akun Test** 👥

1. **Klik "👥 Check All Users"**

   **Jika muncul "Found 0 users" atau error:**
   - Akun belum ada di database
   - LANJUT ke Step 4 untuk membuat akun

   **Jika muncul "Found 2+ users":**
   - Akun sudah ada! ✅
   - Coba login di http://localhost:3000/login
   - Email: guru@queez.com / password123

---

### **STEP 4: Setup Seed Data** 🌱

#### **Option A: Via Debug Page (TERMUDAH)**

1. **Klik "🚀 Open SQL Editor & Run Seed"**
2. Browser akan buka Supabase SQL Editor
3. **Di VS Code / Editor:**
   - Buka file: `SUPABASE_SEED_DATA.sql`
   - Copy SEMUA isinya (Ctrl+A, Ctrl+C)
4. **Di Supabase SQL Editor:**
   - Paste query (Ctrl+V)
   - Klik tombol "RUN" (atau F5)
5. **Tunggu sampai selesai** (akan muncul "Success")
6. **Kembali ke debug page** dan klik "👥 Check All Users"
7. **Seharusnya muncul 3 users:**
   - guru@queez.com (teacher)
   - murid@queez.com (student)
   - murid2@queez.com (student)

#### **Option B: Manual Copy-Paste**

1. **Buka:** https://supabase.com/dashboard/project/qejgxkkaqhstkjdbjqyf/sql
2. **Copy isi file** `SUPABASE_SEED_DATA.sql`
3. **Paste** di SQL Editor
4. **Run** (F5 atau click Run)

---

### **STEP 5: Test Login** 🔐

1. **Kembali ke debug page:** http://localhost:3000/supabase-debug
2. **Klik "🧑‍🏫 Test Guru"**
   - Jika muncul "✅ User found!" → BERHASIL!
   - Jika muncul "❌ User NOT found" → Ulangi Step 4
3. **Klik "👨‍🎓 Test Murid"**
   - Jika muncul "✅ User found!" → BERHASIL!

---

### **STEP 6: Login Real** 🎉

1. **Buka:** http://localhost:3000/login
2. **Login sebagai GURU:**
   ```
   Email: guru@queez.com
   Password: password123
   ```
3. **Atau login sebagai MURID:**
   ```
   Email: murid@queez.com
   Password: password123
   ```

4. **Jika berhasil:**
   - Dashboard akan muncul
   - Data kelas, materi, quiz sudah tersedia
   - ✅ DONE!

---

## 🐛 TROUBLESHOOTING

### **Problem 1: "Supabase NOT configured"**

**Cause:** File .env tidak ada atau salah

**Solution:**
```bash
# 1. Check file .env di root project
cat .env

# 2. Pastikan ada VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY
# 3. Jika tidak ada, buat file .env:
touch .env

# 4. Copy isi ini ke .env:
VITE_SUPABASE_URL=https://qejgxkkaqhstkjdbjqyf.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFlamd4a2thcWhzdGtqZGJqcXlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5NjczNzcsImV4cCI6MjA3OTU0MzM3N30.87myjqklN8lNxCDe-XCEsuZNKfyIn95Z2rXU2P556QQ

# 5. Restart server:
npm run dev
```

---

### **Problem 2: "Connection FAILED: new row violates row-level security policy"**

**Cause:** RLS (Row Level Security) policy blocking access

**Solution:**

1. **Buka Supabase Dashboard:**
   ```
   https://supabase.com/dashboard/project/qejgxkkaqhstkjdbjqyf
   ```

2. **Navigate: Authentication → Policies**

3. **Untuk setiap table (users, classes, materials, etc):**
   - Click table
   - Click "New Policy"
   - Select "Enable read access for all users"
   - Click "Review" → "Save policy"

4. **Atau jalankan SQL ini:**
   ```sql
   -- Disable RLS untuk semua table (DEVELOPMENT ONLY!)
   ALTER TABLE users DISABLE ROW LEVEL SECURITY;
   ALTER TABLE classes DISABLE ROW LEVEL SECURITY;
   ALTER TABLE class_students DISABLE ROW LEVEL SECURITY;
   ALTER TABLE materials DISABLE ROW LEVEL SECURITY;
   ALTER TABLE quizzes DISABLE ROW LEVEL SECURITY;
   ALTER TABLE questions DISABLE ROW LEVEL SECURITY;
   ALTER TABLE quiz_submissions DISABLE ROW LEVEL SECURITY;
   ALTER TABLE notes DISABLE ROW LEVEL SECURITY;
   ALTER TABLE todos DISABLE ROW LEVEL SECURITY;
   ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;
   ```

---

### **Problem 3: "User NOT found" setelah run seed**

**Cause:** Seed script belum di-run atau error saat run

**Solution:**

1. **Check error di SQL Editor** saat run seed
2. **Jika error "duplicate key":**
   ```sql
   -- Hapus data lama dulu
   DELETE FROM notifications;
   DELETE FROM quiz_submissions;
   DELETE FROM questions;
   DELETE FROM quizzes;
   DELETE FROM materials;
   DELETE FROM class_students;
   DELETE FROM classes;
   DELETE FROM todos;
   DELETE FROM notes;
   DELETE FROM users;
   
   -- Lalu run seed lagi
   ```

3. **Verify data masuk:**
   ```sql
   SELECT * FROM users;
   -- Should show 3 users
   ```

---

### **Problem 4: Login button tidak respond**

**Cause:** JavaScript error atau state issue

**Solution:**

1. **Buka Browser Console** (F12)
2. **Check ada error merah?**
   - Red error = ada bug di code
   - Screenshot dan share ke developer
3. **Hard refresh:**
   - Chrome/Edge: Ctrl + Shift + R
   - Firefox: Ctrl + F5
4. **Clear cache & reload**

---

## 📋 VERIFICATION CHECKLIST

Setelah setup, pastikan semua ini OK:

```
☐ Debug page shows "✅ Supabase connected successfully!"
☐ "Check All Users" shows 3 users (1 teacher, 2 students)
☐ "Test Guru" button shows user details
☐ "Test Murid" button shows user details
☐ Login page di /login bisa diakses
☐ Login dengan guru@queez.com berhasil
☐ Dashboard guru muncul dengan data
☐ Login dengan murid@queez.com berhasil
☐ Dashboard murid muncul dengan data
```

---

## 🎯 QUICK LINKS

- **Debug Page:** http://localhost:3000/supabase-debug
- **Login Page:** http://localhost:3000/login
- **Supabase Dashboard:** https://supabase.com/dashboard/project/qejgxkkaqhstkjdbjqyf
- **SQL Editor:** https://supabase.com/dashboard/project/qejgxkkaqhstkjdbjqyf/sql

---

## 📞 MASIH ERROR?

Jika masih ada error setelah ikuti semua step:

1. **Screenshot error message** (dari browser console)
2. **Screenshot debug page** (connection status)
3. **Copy error log** lengkap
4. Share untuk dapat bantuan lebih lanjut

---

## ✅ EXPECTED RESULT

Setelah setup berhasil:

✅ **Connection:** Supabase connected  
✅ **Users:** 3 akun test tersedia  
✅ **Login:** Bisa login guru & murid  
✅ **Dashboard:** Data muncul (kelas, materi, quiz)  
✅ **Features:** Semua fitur berfungsi  

**SELAMAT! 🎉 Aplikasi siap digunakan!**
