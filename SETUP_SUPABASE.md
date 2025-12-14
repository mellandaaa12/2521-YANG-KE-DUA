# 🚀 Setup Supabase - Panduan Lengkap

## ✅ Checklist Setup

- [ ] Buat akun Supabase
- [ ] Buat project baru
- [ ] Jalankan schema.sql
- [ ] Jalankan seed.sql
- [ ] Install @supabase/supabase-js
- [ ] Setup .env file
- [ ] Restart development server
- [ ] Test login

---

## 📦 Step 1: Install Dependency

Jalankan perintah ini di terminal:

```bash
npm install @supabase/supabase-js
```

---

## 🌐 Step 2: Buat Project Supabase

1. Buka [https://supabase.com](https://supabase.com)
2. Klik "Start your project"
3. Login dengan GitHub atau Email
4. Klik "New Project"
5. Pilih Organization (atau buat baru)
6. Isi form:
   - **Name**: `queez-learning`
   - **Database Password**: Buat password kuat (SIMPAN INI!)
   - **Region**: `Southeast Asia (Singapore)` atau terdekat
   - **Pricing Plan**: Free
7. Klik "Create new project"
8. **Tunggu 2-3 menit** sampai project siap

---

## 🗄️ Step 3: Setup Database Schema

1. Di Supabase Dashboard, klik **SQL Editor** (ikon {} di sidebar kiri)
2. Klik "+ New query"
3. Buka file `/supabase/schema.sql` di project Anda
4. Copy **SEMUA ISI** file schema.sql
5. Paste ke SQL Editor
6. Klik tombol "Run" (atau Ctrl+Enter)
7. Tunggu sampai selesai
8. ✅ Cek tidak ada error (semua query hijau)

**Hasil:** Database tables, indexes, triggers, dan RLS policies sudah dibuat!

---

## 📊 Step 4: Seed Data Awal

1. Masih di SQL Editor, klik "+ New query" lagi
2. Buka file `/supabase/seed.sql` di project Anda
3. Copy **SEMUA ISI** file seed.sql
4. Paste ke SQL Editor
5. Klik "Run" (atau Ctrl+Enter)
6. Tunggu sampai selesai
7. ✅ Pastikan muncul "Success. No rows returned"

**Hasil:** Data sudah terisi:
- ✅ 1 Guru (guru@queez.com)
- ✅ 15 Murid (murid@queez.com + 14 lainnya)
- ✅ 2 Kelas Matematika X-A dan X-B
- ✅ 4 Materi (2 per kelas)
- ✅ 6 Quiz (3 per kelas, masing-masing 5 soal)
- ✅ Sample submissions
- ✅ Notifications

---

## 🔑 Step 5: Ambil API Credentials

1. Di Supabase Dashboard, klik **Settings** (⚙️ icon di sidebar kiri)
2. Klik **API** di submenu
3. Scroll ke bagian "Project API keys"
4. Copy **2 values** ini:

   **a. Project URL**
   ```
   https://xxxxxxxxxxxxx.supabase.co
   ```

   **b. anon public key** (key yang panjang)
   ```
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

⚠️ **JANGAN SHARE KEY INI KE ORANG LAIN!**

---

## 📝 Step 6: Setup Environment Variables

1. Di root project Anda, copy file `.env.example`:

```bash
cp .env.example .env
```

2. Buka file `.env` dengan text editor
3. Isi dengan credentials dari Step 5:

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

4. **SAVE** file `.env`

---

## 🔄 Step 7: Restart Development Server

1. Stop server yang sedang running (Ctrl+C di terminal)
2. Start ulang:

```bash
npm run dev
```

3. Buka browser dan buka aplikasi
4. Buka **Console** (F12 → Tab Console)
5. Cari log ini:

```
🔌 Data Service Mode: Supabase
✅ Supabase configured. Data akan disimpan ke Supabase dan localStorage
```

✅ **Jika muncul "Supabase"** → Berhasil tersambung!
❌ **Jika muncul "LocalStorage"** → Cek lagi Step 6

---

## 🧪 Step 8: Test Login & Data

### Test 1: Login Guru

1. Buka halaman login
2. Login dengan:
   - Email: `guru@queez.com`
   - Password: `password123`
3. ✅ Harus masuk ke Teacher Dashboard
4. ✅ Harus melihat 2 kelas (Matematika X-A dan X-B)
5. Klik salah satu kelas
6. ✅ Harus melihat 2 materi
7. ✅ Harus melihat 3 quiz

### Test 2: Login Murid

1. Logout dari akun guru
2. Login dengan:
   - Email: `murid@queez.com`
   - Password: `password123`
3. ✅ Harus masuk ke Student Dashboard
4. ✅ Harus melihat 2 kelas (joined)
5. Klik salah satu kelas
6. ✅ Harus melihat materi dan quiz

### Test 3: Cek di Supabase Dashboard

1. Buka Supabase Dashboard
2. Klik **Table Editor** (📊 icon)
3. Pilih table `users`
4. ✅ Harus ada 16 users (1 guru + 15 murid)
5. Pilih table `classes`
6. ✅ Harus ada 2 classes
7. Pilih table `quizzes`
8. ✅ Harus ada 6 quizzes

---

## 🎉 Selesai!

Jika semua test di atas berhasil, setup Supabase sudah lengkap!

### Yang Sudah Dikonfigurasi:

✅ Database schema dengan 9 tables
✅ Row Level Security (RLS) policies
✅ Indexes untuk query cepat
✅ Auto-update timestamps
✅ Views untuk leaderboard
✅ Seed data lengkap (sama dengan localStorage)
✅ Auto-sync ke Supabase + localStorage backup
✅ Fallback ke localStorage jika offline

---

## 🔍 Verifikasi Database

### Cek Tables di Supabase:

```sql
-- Cek jumlah users
SELECT COUNT(*) FROM users;
-- Hasil: 16

-- Cek jumlah classes
SELECT COUNT(*) FROM classes;
-- Hasil: 2

-- Cek jumlah quizzes
SELECT COUNT(*) FROM quizzes;
-- Hasil: 6

-- Cek jumlah questions
SELECT COUNT(*) FROM questions;
-- Hasil: 30 (6 quiz × 5 soal)

-- Cek class dengan students
SELECT c.name, COUNT(cs.student_id) as student_count
FROM classes c
LEFT JOIN class_students cs ON c.id = cs.class_id
GROUP BY c.id, c.name;
-- Hasil: 2 kelas, masing-masing 15 siswa
```

Run query di atas di SQL Editor untuk verifikasi.

---

## 🐛 Troubleshooting

### ❌ "Data Service Mode: LocalStorage"

**Penyebab:** Environment variables tidak terbaca

**Solusi:**
1. Pastikan file `.env` ada di root (sejajar package.json)
2. Pastikan nama file tepat `.env` (bukan `.env.txt`)
3. Restart development server
4. Hard refresh browser (Ctrl+Shift+R)
5. Test di console:
   ```javascript
   console.log(import.meta.env.VITE_SUPABASE_URL)
   ```

### ❌ Error saat run schema.sql

**Solusi:**
1. Pastikan copy lengkap (dari baris 1 sampai akhir)
2. Pastikan tidak ada karakter aneh
3. Coba run per section (comments dengan `====`)

### ❌ Error saat run seed.sql

**Solusi:**
1. Pastikan schema.sql sudah dijalankan dulu
2. Jika ada duplicate key error, run TRUNCATE dulu:
   ```sql
   TRUNCATE TABLE notifications CASCADE;
   TRUNCATE TABLE notes CASCADE;
   TRUNCATE TABLE quiz_submissions CASCADE;
   TRUNCATE TABLE questions CASCADE;
   TRUNCATE TABLE quizzes CASCADE;
   TRUNCATE TABLE materials CASCADE;
   TRUNCATE TABLE class_students CASCADE;
   TRUNCATE TABLE classes CASCADE;
   TRUNCATE TABLE users CASCADE;
   ```
3. Lalu run seed.sql lagi

### ❌ Login failed

**Solusi:**
1. Cek apakah seed data berhasil (lihat Table Editor)
2. Pastikan email dan password benar
3. Cek console untuk error message
4. Coba clear localStorage dan cookies

### ❌ CORS Error

**Solusi:**
1. Pastikan menggunakan anon key (bukan service_role key!)
2. Di Supabase Settings → API → Allowed domains
3. Tambahkan `http://localhost:5173`

---

## 📞 Support

Jika masih ada masalah:

1. **Cek Supabase Logs:**
   - Dashboard → Logs → Recent Logs

2. **Cek Browser Console:**
   - F12 → Console Tab
   - Lihat error messages

3. **Verify API Keys:**
   - Settings → API
   - Pastikan copy dengan benar

4. **Test Simple Query:**
   ```sql
   SELECT * FROM users LIMIT 1;
   ```
   Jika error, berarti schema belum run dengan benar.

---

## 💡 Tips

- ✅ Bookmark Supabase Dashboard untuk akses cepat
- ✅ Use Table Editor untuk manage data secara visual
- ✅ Monitor Logs untuk debugging
- ✅ Backup database secara berkala
- ✅ Set up proper authentication di production

---

## 🎯 Next Steps

Setelah setup berhasil:

1. ✅ Test semua fitur aplikasi
2. ✅ Buat quiz baru dan test submission
3. ✅ Test leaderboard
4. ✅ Monitor database usage di Dashboard
5. ✅ Setup backup (optional)
6. ✅ Deploy ke production

---

## 📚 Resources

- [Supabase Docs](https://supabase.com/docs)
- [Supabase JS Client](https://supabase.com/docs/reference/javascript/introduction)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)

---

**Selamat! Database Supabase Anda sudah siap digunakan! 🎉**
