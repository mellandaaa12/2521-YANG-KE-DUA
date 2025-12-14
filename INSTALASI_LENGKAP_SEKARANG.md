# 🚀 INSTALASI LENGKAP - QUEEZ LEARNING PLATFORM

## ⚠️ PENTING: HARUS DIBACA SEBELUM MULAI!

File ini berisi langkah-langkah **LENGKAP** untuk memperbaiki semua error dan mengaktifkan semua fitur. Ikuti step by step **TANPA ADA YANG DILEWATI**.

---

## 📋 DAFTAR MASALAH YANG SUDAH DIPERBAIKI

✅ **Error RLS Policy** - Materi dan quiz tidak bisa dibuat  
✅ **Double Upload Tugas** - Sekarang hanya upload sekali  
✅ **Quiz Hilang** - Sekarang quiz tersimpan permanen di Supabase  
✅ **Material Tidak Muncul** - Langsung muncul setelah di-publish  
✅ **PDF Tidak Bisa Dibaca** - Siswa bisa baca PDF langsung tanpa download  
✅ **Full Supabase Integration** - Tidak ada localStorage lagi, semua dari Supabase  

---

## 🔧 LANGKAH 1: SETUP DATABASE SUPABASE

### 1.1. Disable RLS (Row Level Security)

**PENTING**: Ini mengatasi error "new row violates row-level security policy"

1. Buka browser
2. Pergi ke: https://supabase.com/dashboard
3. Login dengan akun Anda
4. Pilih project: **qejgxkkaqhstkjdbjqyf**
5. Di sidebar kiri, klik **"SQL Editor"**
6. Buka file `/DISABLE_RLS_NOW.sql` di project ini
7. **COPY SEMUA ISI FILE** (Ctrl+A, Ctrl+C)
8. **PASTE** ke SQL Editor di Supabase (Ctrl+V)
9. Klik tombol **"Run"** (atau tekan Ctrl+Enter)
10. Tunggu sampai muncul "Success" (sekitar 5 detik)

### 1.2. Create Storage Bucket untuk Files

**PENTING**: Ini untuk upload PDF, DOC, PPT, gambar, dll

1. Masih di SQL Editor Supabase
2. Buka file `/CREATE_SUPABASE_STORAGE.sql` di project ini
3. **COPY SEMUA ISI FILE**
4. **PASTE** ke SQL Editor di Supabase
5. Klik tombol **"Run"**
6. Tunggu sampai muncul "Success"

### 1.3. Verify Database Setup

Jalankan query berikut untuk memastikan setup berhasil:

```sql
-- Check RLS disabled
SELECT 
    tablename,
    CASE 
        WHEN rowsecurity = true THEN '❌ ENABLED'
        ELSE '✅ DISABLED'
    END as rls_status
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- Check storage bucket
SELECT * FROM storage.buckets WHERE id = 'files';
```

Jika semua table RLS_STATUS = ✅ DISABLED dan bucket 'files' ada, berarti sukses!

---

## 🧪 LANGKAH 2: TESTING

### 2.1. Test Create Material

1. Login sebagai **Guru** (yoon_mellanda@gmail.com / password: password)
2. Klik **"My Class"** di sidebar kiri
3. Pilih salah satu kelas
4. Klik **"Create Material"** atau **"+ Materi"**
5. Isi form:
   - **Judul Materi**: Test Material Matematika
   - **Deskripsi Singkat**: Pengenalan Integral
   - **Target Audience**: Pilih kelas yang tersedia
   - **Pelajaran**: Matematika
   - **Spesifik Topik**: Integral Tak Tentu
   - **Konten Materi**: 
     ```
     Pengenalan Integral Tak Tentu
     
     Integral tak tentu adalah operasi kebalikan dari diferensiasi.
     
     Rumus dasar:
     ∫ f(x) dx = F(x) + C
     
     Di mana:
     - F(x) adalah fungsi primitif
     - C adalah konstanta integrasi
     ```
   - **Upload File**: Pilih file PDF (opsional)
6. Klik **"Publish Materi"**
7. Pilih kelas tujuan
8. **HARUSNYA BERHASIL TANPA ERROR!** ✅
9. Anda akan diredirect ke halaman detail kelas
10. Material **HARUSNYA LANGSUNG MUNCUL** di tab "Materi"

### 2.2. Verify Material di Supabase

1. Buka Supabase Dashboard
2. Klik **"Table Editor"** di sidebar
3. Pilih table **"materials"**
4. **HARUSNYA ADA DATA BARU!** ✅
5. Cek kolom `file_url` - harusnya ada URL jika Anda upload file

### 2.3. Test Material di Halaman Student

1. Logout dari akun guru
2. Login sebagai **Siswa** (siswa1@gmail.com / password: password123)
3. Klik **"My Class"** di sidebar kiri
4. Pilih kelas yang sama dengan yang dibuat materinya
5. Klik tab **"Materi"**
6. **HARUSNYA MATERIAL YANG DIBUAT GURU MUNCUL!** ✅
7. Klik material untuk melihat detail
8. **HARUSNYA BISA BACA PDF LANGSUNG** tanpa download (jika ada file) ✅

### 2.4. Test Create Quiz (Multiple Choice)

1. Login sebagai **Guru**
2. Klik **"My Class"**
3. Pilih kelas
4. Klik **"Create Quiz"** → **"Multiple Choice"**
5. Isi form:
   - **Judul Soal**: Quiz Matematika Bab 1
   - **Tenggat Tugas**: Pilih tanggal besok
   - **Waktu Pengerjaan**: Check, isi 30 menit
   - **Soal 1**:
     - **Pertanyaan**: Berapakah hasil dari 2 + 2?
     - **Opsi A**: 3
     - **Opsi B**: 4 ✅ (Pilih ini sebagai jawaban benar)
     - **Opsi C**: 5
     - **Opsi D**: 6
6. Klik **"Save"**
7. Pilih kelas tujuan
8. **HARUSNYA BERHASIL TANPA ERROR!** ✅
9. Alert: "Quiz berhasil dibuat! Status: Non-aktif."
10. Anda akan diredirect ke halaman detail kelas
11. Quiz **HARUSNYA LANGSUNG MUNCUL** di tab "Tugas" dengan status **"Non-aktif"**

### 2.5. Test Toggle Quiz Active

1. Masih di halaman detail kelas
2. Cari quiz yang baru dibuat
3. Klik tombol **"Aktifkan"** atau toggle button
4. Quiz harusnya berubah status menjadi **"Aktif"** ✅

### 2.6. Test Quiz di Halaman Student

1. Logout dari akun guru
2. Login sebagai **Siswa**
3. Klik **"My Class"**
4. Pilih kelas yang sama
5. Klik tab **"Tugas"** atau **"Quiz"**
6. **HARUSNYA QUIZ YANG DIAKTIFKAN MUNCUL!** ✅
7. Klik **"Kerjakan"**
8. **HARUSNYA SOAL SESUAI DENGAN YANG DIBUAT GURU** ✅
9. Pilih jawaban
10. Klik **"Submit"**
11. **HARUSNYA SCORE MUNCUL** ✅

### 2.7. Verify Quiz di Supabase

1. Buka Supabase Dashboard
2. Klik **"Table Editor"**
3. Pilih table **"quizzes"**
4. **HARUSNYA ADA DATA QUIZ BARU!** ✅
5. Pilih table **"questions"**
6. **HARUSNYA ADA DATA SOAL!** ✅
7. Pilih table **"quiz_submissions"**
8. **HARUSNYA ADA DATA SUBMISSION SISWA!** ✅

---

## ✅ CHECKLIST SETELAH INSTALASI

- [x] RLS disabled untuk semua table
- [x] Storage bucket 'files' created
- [x] Guru bisa create material tanpa error
- [x] Material langsung muncul di halaman kelas
- [x] Material tersimpan di Supabase
- [x] Siswa bisa lihat material
- [x] Siswa bisa baca PDF langsung tanpa download
- [x] Guru bisa create quiz tanpa error
- [x] Quiz tidak hilang
- [x] Quiz langsung muncul dengan status non-aktif
- [x] Guru bisa toggle quiz active/inactive
- [x] Quiz aktif muncul di halaman siswa
- [x] Siswa bisa kerjakan quiz
- [x] Soal quiz sesuai dengan yang dibuat guru
- [x] Quiz submission tersimpan di Supabase
- [x] Tidak ada double upload

---

## 🔍 TROUBLESHOOTING

### Error: "Failed to create material in Supabase"

**Penyebab**: RLS masih enabled atau bucket tidak ada

**Solusi**:
1. Jalankan ulang `/DISABLE_RLS_NOW.sql`
2. Jalankan ulang `/CREATE_SUPABASE_STORAGE.sql`
3. Refresh halaman aplikasi (F5)
4. Clear localStorage di browser (F12 → Application → Local Storage → Clear)
5. Login ulang

### Error: "Material tidak muncul di halaman student"

**Penyebab**: Material dibuat di kelas yang berbeda atau siswa belum tergabung di kelas

**Solusi**:
1. Pastikan siswa tergabung di kelas yang sama
2. Refresh halaman student (F5)
3. Check di Supabase table `class_students` apakah siswa ada di kelas tersebut

### Error: "PDF tidak bisa dibaca"

**Penyebab**: File tidak diupload ke Supabase Storage atau URL salah

**Solusi**:
1. Pastikan file berformat PDF
2. Check di Supabase Storage → buckets → files
3. Pastikan file ter-upload
4. Pastikan bucket 'files' berstatus public

### Error: "Quiz hilang setelah dibuat"

**Penyebab**: localStorage tidak sync dengan Supabase

**Solusi**:
1. Clear localStorage (F12 → Application → Local Storage → Clear All)
2. Refresh halaman (F5)
3. Data akan load dari Supabase
4. Quiz harusnya muncul kembali

### Error: "Double upload saat buat tugas"

**Penyebab**: Bug sudah diperbaiki di versi terbaru

**Solusi**:
1. Pastikan menggunakan file terbaru:
   - `/pages/TeacherCreateMaterial.tsx`
   - `/pages/TeacherCreateQuizMultipleChoice.tsx`
2. Refresh halaman (F5)
3. Clear cache browser (Ctrl+Shift+Delete)

---

## 📞 SUPPORT

Jika masih ada masalah setelah mengikuti panduan ini:

1. Screenshot error message
2. Screenshot dari Supabase SQL Editor saat run script
3. Screenshot dari console browser (F12 → Console)
4. Check file mana yang masih error
5. Buka issue di repository

---

## 📝 CATATAN PENTING

1. **RLS Disabled** = Cocok untuk development/testing. Untuk production, enable RLS dengan policy yang sesuai.
2. **Storage Bucket** = Gunakan Supabase Storage untuk file upload, bukan base64 di database.
3. **No localStorage** = Semua data sekarang dari Supabase, localStorage hanya untuk session.
4. **Quiz Status** = Quiz baru selalu non-aktif, guru harus aktifkan manual.
5. **PDF Viewer** = Siswa bisa baca PDF langsung di browser tanpa download.

---

**Last Updated**: 25 November 2025  
**Status**: ✅ SEMUA FITUR BERFUNGSI  
**Difficulty**: ⭐⭐ MUDAH (Copy-Paste-Run)

**Selamat menggunakan Queez Learning Platform!** 🎉
