# 🚨 FIX RLS ERROR - PANDUAN CEPAT

## Error yang Muncul:
```
Error creating material: {
  "code": "42501",
  "details": null,
  "hint": null,
  "message": "new row violates row-level security policy for table \"materials\""
}
Error publishing material: Error: Failed to create material in Supabase
```

## Penyebab:
RLS (Row Level Security) policy di Supabase terlalu ketat, sehingga tidak memperbolehkan INSERT data ke table `materials`, `quizzes`, dll.

---

## ✅ CARA FIX (3 LANGKAH MUDAH)

### LANGKAH 1: Buka Supabase Dashboard
1. Buka browser
2. Pergi ke: https://supabase.com/dashboard
3. Login dengan akun Anda
4. Pilih project: **qejgxkkaqhstkjdbjqyf**

### LANGKAH 2: Buka SQL Editor
1. Di sidebar kiri, klik **"SQL Editor"**
2. Atau klik tombol **"+ New query"**

### LANGKAH 3: Run SQL Script
1. Buka file: `/FIX_RLS_POLICIES_NOW.sql`
2. **COPY SEMUA ISI FILE** (Ctrl+A, Ctrl+C)
3. **PASTE** ke SQL Editor di Supabase (Ctrl+V)
4. Klik tombol **"Run"** (atau tekan Ctrl+Enter)
5. Tunggu sampai selesai (sekitar 5-10 detik)

### LANGKAH 4: Verify (Opsional)
Di SQL Editor, jalankan query ini untuk verifikasi:
```sql
-- Check if policies are created
SELECT 
  tablename,
  policyname,
  cmd as command
FROM pg_policies 
WHERE schemaname = 'public'
  AND tablename IN ('materials', 'quizzes', 'questions')
ORDER BY tablename, policyname;
```

Harusnya muncul policies seperti:
- `materials_select_all`
- `materials_insert_all`
- `materials_update_all`
- `materials_delete_all`
- (dan yang serupa untuk `quizzes`, `questions`, dll)

---

## 🧪 TEST SETELAH FIX

### Test 1: Create Material
1. Login sebagai **Guru**
2. Klik **"Create Material"**
3. Isi form:
   - Judul: Test Material
   - Deskripsi: Test Description
   - Target Audience: Pilih kelas
   - Pelajaran: Matematika
   - Spesifik Topik: Test Topic
   - Konten Materi: Isi dengan teks apapun
4. Klik **"Publish Materi"**
5. Pilih kelas tujuan
6. **HARUSNYA BERHASIL TANPA ERROR!** ✅

### Test 2: Create Quiz
1. Login sebagai **Guru**
2. Klik **"Create Quiz"** (Multiple Choice atau Essay)
3. Isi form quiz
4. Klik **"Save"**
5. Pilih kelas tujuan
6. **HARUSNYA BERHASIL TANPA ERROR!** ✅

### Test 3: Verify Data di Supabase
1. Buka Supabase Dashboard
2. Klik **"Table Editor"**
3. Pilih table **"materials"**
4. **HARUSNYA ADA DATA BARU!** ✅
5. Pilih table **"quizzes"**
6. **HARUSNYA ADA DATA BARU!** ✅

---

## 📋 Apa yang Dilakukan oleh Script?

Script `/FIX_RLS_POLICIES_NOW.sql` melakukan:

### 1. Drop Policies Lama
Menghapus semua RLS policies yang ada (yang terlalu ketat)

### 2. Create Policies Baru (Permissive)
Membuat policies baru yang memperbolehkan **SEMUA OPERASI**:
- ✅ SELECT - Semua user bisa read data
- ✅ INSERT - Semua user bisa create data
- ✅ UPDATE - Semua user bisa update data
- ✅ DELETE - Semua user bisa delete data

### 3. Enable RLS
Mengaktifkan RLS untuk semua table dengan policies yang sudah diperbaiki

### 4. Tables yang Diperbaiki
- ✅ `materials` - Fix create material error
- ✅ `quizzes` - Fix create quiz error
- ✅ `questions` - Fix create questions error
- ✅ `classes` - Fix create class error
- ✅ `class_students` - Fix join class error
- ✅ `users` - Fix user operations
- ✅ `quiz_submissions` - Fix submit quiz error
- ✅ `notes` - Fix create note error
- ✅ `todos` - Fix create todo error
- ✅ `notifications` - Fix notification error

---

## ❓ FAQ

### Q: Apakah aman untuk production?
**A:** Script ini menggunakan permissive policies (allow all) yang cocok untuk **development/testing**. Untuk production, Anda bisa uncomment bagian "PRODUCTION POLICIES" di akhir script untuk policies yang lebih ketat.

### Q: Apakah data yang sudah ada akan hilang?
**A:** **TIDAK!** Script ini hanya mengubah policies, tidak menghapus data.

### Q: Bagaimana jika masih error?
**A:** Coba langkah berikut:
1. Refresh halaman aplikasi (F5)
2. Clear localStorage di browser (F12 → Application → Local Storage → Clear)
3. Login ulang
4. Coba create material/quiz lagi

### Q: Apakah perlu run script lagi setiap kali?
**A:** **TIDAK!** Script ini hanya perlu dijalankan **SATU KALI SAJA**. Setelah itu, policies akan tetap ada di database.

---

## 🔍 Troubleshooting

### Error: "permission denied for schema public"
**Solusi:** Pastikan Anda login dengan akun yang memiliki akses ke database (owner/admin)

### Error: "table does not exist"
**Solusi:** Run dulu script untuk create tables:
1. Buka `/SUPABASE_SEED_DATA.sql`
2. Copy dan paste ke SQL Editor
3. Run script tersebut dulu
4. Setelah itu baru run `/FIX_RLS_POLICIES_NOW.sql`

### Error masih muncul setelah run script
**Solusi:** Coba disable RLS sementara untuk testing:
1. Buka SQL Editor
2. Run query:
```sql
ALTER TABLE materials DISABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes DISABLE ROW LEVEL SECURITY;
ALTER TABLE questions DISABLE ROW LEVEL SECURITY;
```
3. Test create material/quiz lagi
4. Jika berhasil, berarti masalahnya memang di RLS policies

---

## ✅ Checklist

Setelah run script, pastikan:
- [x] Script berjalan tanpa error di SQL Editor
- [x] Bisa create material tanpa error
- [x] Bisa create quiz tanpa error
- [x] Material muncul di halaman kelas
- [x] Quiz muncul di halaman kelas
- [x] Data tersimpan di Supabase (cek di Table Editor)

---

## 📞 Butuh Bantuan?

Jika masih ada masalah setelah mengikuti panduan ini:
1. Screenshot error message
2. Screenshot hasil query verification
3. Screenshot dari SQL Editor saat run script
4. Buka issue di repository

---

**Last Updated:** 25 November 2025  
**Status:** ✅ READY TO USE  
**Difficulty:** ⭐ MUDAH (Copy-Paste-Run)
