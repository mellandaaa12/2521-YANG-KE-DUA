# 🚀 SETUP DATABASE SUPABASE - LANGKAH DEMI LANGKAH

## ⚡ QUICK START (5 Menit)

### Step 1: Buka Supabase Dashboard
1. Buka [https://app.supabase.com](https://app.supabase.com)
2. Login dengan akun Anda
3. Pilih project **"Queez Learning"** (atau project yang Anda gunakan)

### Step 2: Jalankan Migration SQL
1. Di sidebar kiri, klik **"SQL Editor"**
2. Klik tombol **"New query"**
3. Copy SEMUA isi file `/supabase/migrations/001_init_database.sql`
4. Paste ke SQL Editor
5. Klik tombol **"Run"** (atau tekan Ctrl/Cmd + Enter)

✅ **Tunggu sampai selesai** (biasanya 5-10 detik)

### Step 3: Verifikasi Database
1. Di sidebar kiri, klik **"Table Editor"**
2. Anda harus melihat tables berikut:
   - ✅ users
   - ✅ students  
   - ✅ teachers
   - ✅ courses
   - ✅ course_enrollments
   - ✅ quizzes
   - ✅ quiz_questions
   - ✅ quiz_submissions
   - ✅ assignments
   - ✅ notifications
   - ✅ achievements
   - ✅ student_achievements

### Step 4: Seed Demo Data
Ada 2 cara:

#### Cara A: Otomatis (Recommended)
- Cukup jalankan aplikasi dan login
- Demo data akan dibuat otomatis saat pertama kali diakses

#### Cara B: Manual via API Call
```bash
# Ganti [PROJECT_ID] dengan project ID Supabase Anda
# Ganti [ANON_KEY] dengan Supabase Anon Key Anda

curl -X POST https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/auth/seed-demo-users \
  -H "Authorization: Bearer [ANON_KEY]"
```

### Step 5: Test Login
Buka aplikasi dan login dengan:

**Teacher:**
- Email: `mellanda.kurniawati@teacher.com`
- Password: `queez2521`

**Student:**
- Email: `yoon.jaehyuk@student.com`
- Password: `queez2521`

---

## 📝 Migration SQL Script

Jika Anda belum copy file SQL, berikut isi lengkapnya:

<details>
<summary>Click to expand SQL script</summary>

```sql
-- File ini ada di: /supabase/migrations/001_init_database.sql
-- Copy semua isi file tersebut ke SQL Editor
```

Buka file `/supabase/migrations/001_init_database.sql` untuk full script.

</details>

---

## 🔍 Cara Cek Apakah Berhasil

### 1. Via Table Editor
- Buka **Table Editor** di Supabase Dashboard
- Klik table **"users"**
- Setelah seed, harusnya ada 2 users (Mellanda & Yoon)

### 2. Via SQL Query
Jalankan query ini di SQL Editor:

```sql
-- Cek users
SELECT * FROM users;

-- Cek students
SELECT * FROM students;

-- Cek courses
SELECT * FROM courses;

-- Cek leaderboard
SELECT * FROM leaderboard LIMIT 10;
```

### 3. Via API Test
```bash
curl https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/health
```

Response yang benar:
```json
{
  "status": "ok",
  "message": "Queez Learning API Server (PostgreSQL) is running",
  "timestamp": "2024-..."
}
```

---

## ❌ Troubleshooting

### Error: "permission denied for schema public"
**Solution:** Project Anda perlu mengaktifkan public schema.
```sql
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO anon;
GRANT ALL ON SCHEMA public TO authenticated;
```

### Error: "extension uuid-ossp does not exist"
**Solution:** Extension sudah otomatis terinstall di Supabase.
Jika masih error, jalankan:
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

### Error: "relation already exists"
**Solution:** Database sudah dibuat sebelumnya. Anda bisa:
1. Skip error dan lanjut (jika table sudah ada)
2. Atau drop table dulu (HATI-HATI: DATA AKAN HILANG):
```sql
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

-- Then run migration again
```

### Demo users tidak ter-create
**Solution:** Jalankan seed endpoint:
```bash
curl -X POST https://[PROJECT_ID].supabase.co/functions/v1/make-server-4f5152ab/auth/seed-demo-users \
  -H "Authorization: Bearer [ANON_KEY]" \
  -H "Content-Type: application/json"
```

Atau login sekali ke aplikasi, auto-seed akan berjalan.

---

## 🎯 Next Steps

Setelah database setup:

1. ✅ Database PostgreSQL sudah siap
2. ✅ Demo data sudah ter-seed
3. ⬜ Test login di aplikasi
4. ⬜ Test create quiz (teacher)
5. ⬜ Test submit quiz (student)
6. ⬜ Test leaderboard

---

## 📞 Need Help?

Jika masih ada error:
1. Check Supabase logs: Dashboard → Logs → Edge Functions
2. Check browser console untuk error frontend
3. Check SQL Editor untuk error database query

---

## ✅ Checklist Setup

- [ ] Supabase project sudah dibuat
- [ ] Migration SQL sudah dijalankan (`001_init_database.sql`)
- [ ] Verifikasi 13 tables sudah ada
- [ ] Edge Functions sudah deploy (`index.tsx` = PostgreSQL version)
- [ ] Demo data sudah di-seed
- [ ] Test login teacher berhasil
- [ ] Test login student berhasil
- [ ] Test dashboard teacher berhasil
- [ ] Test dashboard student berhasil

**Jika semua checklist ✅, setup complete!** 🎉
