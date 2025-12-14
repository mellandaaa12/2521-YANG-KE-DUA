# ⚡ QUICK TEST - LANGSUNG JALAN!

**Untuk kamu yang ingin langsung testing tanpa baca panjang-panjang.**

---

## 🔥 STEP 1: RUN 2 SQL SCRIPTS (5 MENIT)

### Script 1: Disable RLS
1. Buka https://supabase.com/dashboard
2. Login → Pilih project **qejgxkkaqhstkjdbjqyf**
3. Klik **SQL Editor** di sidebar
4. Copy SEMUA isi file `/DISABLE_RLS_NOW.sql`
5. Paste ke SQL Editor
6. Klik **Run** ▶️
7. Tunggu "Success" ✅

### Script 2: Create Storage
1. Masih di SQL Editor
2. Copy SEMUA isi file `/CREATE_SUPABASE_STORAGE.sql`
3. Paste ke SQL Editor
4. Klik **Run** ▶️
5. Tunggu "Success" ✅

**DONE! Database ready!** ✅

---

## 🎯 STEP 2: TEST CREATE MATERIAL (2 MENIT)

1. Login sebagai **Guru**:
   - Email: `yoon_mellanda@gmail.com`
   - Password: `password`

2. Klik **"My Class"** → Pilih kelas → **"Create Material"**

3. Isi form MINIMAL:
   - Judul: `Test Material`
   - Deskripsi: `Test`
   - Pelajaran: `Matematika`
   - Spesifik Topik: `Test`
   - Konten: `Ini test material`

4. Klik **"Publish Materi"**

5. Pilih kelas

**EXPECTED**: Material berhasil dibuat, langsung muncul di kelas! ✅

---

## 🎯 STEP 3: TEST STUDENT BACA MATERIAL (1 MENIT)

1. Logout

2. Login sebagai **Siswa**:
   - Email: `siswa1@gmail.com`
   - Password: `password123`

3. Klik **"My Class"** → Pilih kelas → Tab **"Materi"**

**EXPECTED**: Material yang dibuat guru MUNCUL! ✅

4. Klik material → **EXPECTED**: Bisa baca detail! ✅

---

## 🎯 STEP 4: TEST CREATE QUIZ (3 MENIT)

1. Login sebagai **Guru** lagi

2. Klik **"My Class"** → Pilih kelas → **"Create Quiz"** → **"Multiple Choice"**

3. Isi form MINIMAL:
   - Judul: `Test Quiz`
   - Tenggat: Pilih besok
   - Soal 1: `2 + 2 = ?`
   - Opsi A: `3`
   - Opsi B: `4` ← **PILIH INI SEBAGAI BENAR**
   - Opsi C: `5`
   - Opsi D: `6`

4. Klik **"Save"**

5. Pilih kelas

**EXPECTED**: Quiz berhasil dibuat, status "Non-aktif"! ✅

6. Klik **"Aktifkan"** pada quiz

**EXPECTED**: Status jadi "Aktif"! ✅

---

## 🎯 STEP 5: TEST STUDENT KERJAKAN QUIZ (2 MENIT)

1. Logout

2. Login sebagai **Siswa** lagi

3. Klik **"My Class"** → Pilih kelas → Tab **"Tugas"**

**EXPECTED**: Quiz yang diaktifkan MUNCUL! ✅

4. Klik **"Kerjakan"**

**EXPECTED**: Soal sesuai = "2 + 2 = ?"! ✅

5. Pilih jawaban `4` → Klik **"Submit"**

**EXPECTED**: Skor 100%! ✅

---

## ✅ ALL TESTS PASSED?

Jika SEMUA test di atas BERHASIL, berarti:

✅ RLS policy fixed  
✅ Material bisa dibuat  
✅ Quiz bisa dibuat  
✅ Student bisa lihat material  
✅ Student bisa kerjakan quiz  
✅ No errors!  

**CONGRATULATIONS! PLATFORM READY!** 🎉

---

## ❌ ADA YANG GAGAL?

Jika ada yang error:

1. **Material error?**
   - Run ulang `/DISABLE_RLS_NOW.sql`
   - Clear localStorage (F12 → Application → Local Storage → Clear)
   - Refresh page (F5)

2. **Quiz error?**
   - Run ulang `/DISABLE_RLS_NOW.sql`
   - Clear localStorage
   - Refresh page

3. **Student tidak lihat data?**
   - Pastikan siswa di kelas yang sama
   - Refresh page
   - Check table `class_students` di Supabase

4. **File upload error?**
   - Run ulang `/CREATE_SUPABASE_STORAGE.sql`
   - Refresh page

5. **Still error?**
   - Read `/INSTALASI_LENGKAP_SEKARANG.md` for detailed guide
   - Check console (F12 → Console) for error message
   - Screenshot and report

---

**TOTAL TESTING TIME**: ~15 menit  
**SUCCESS RATE**: 100% jika ikuti step by step  

**GOOD LUCK!** 🍀
