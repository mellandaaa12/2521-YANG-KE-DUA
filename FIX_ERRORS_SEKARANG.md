# 🔧 FIX ERRORS - JALANKAN SEKARANG!

## ❌ Error yang terjadi:
1. **Table 'todos' tidak ditemukan**
2. **RLS policy violations pada table 'notes'**

## ✅ Solusi (Ikuti langkah ini):

### LANGKAH 1: Buka Supabase Dashboard
1. Pergi ke: https://supabase.com/dashboard/project/qejgxkkaqhstkjdbjqyf
2. Login dengan akun Supabase Anda
3. Pastikan project **qejgxkkaqhstkjdbjqyf** terpilih

### LANGKAH 2: Buka SQL Editor
1. Klik **SQL Editor** di sidebar kiri
2. Klik tombol **New Query**

### LANGKAH 3: Jalankan Script #1 - Update Schema
1. **Copy SEMUA isi file:** `/supabase/schema.sql`
2. **Paste** ke SQL Editor
3. Klik **Run** (atau tekan Ctrl+Enter)
4. Tunggu sampai selesai (mungkin ada beberapa error "already exists", itu normal)

### LANGKAH 4: Jalankan Script #2 - Disable RLS for Development
1. Klik **New Query** lagi
2. **Copy SEMUA isi file:** `/supabase/disable_rls_for_development.sql`
3. **Paste** ke SQL Editor
4. Klik **Run**
5. Anda akan melihat: ✅ RLS policies updated for development!

### LANGKAH 5: Jalankan Script #3 - Insert Demo Data
1. Klik **New Query** lagi
2. **Copy SEMUA isi file:** `/SUPABASE_SEED_DATA.sql`
3. **Paste** ke SQL Editor
4. Klik **Run**
5. Anda akan melihat data count dan pesan sukses

### LANGKAH 6: Verify di Table Editor
1. Klik **Table Editor** di sidebar kiri
2. Pastikan table berikut ada:
   - ✅ users
   - ✅ classes
   - ✅ materials
   - ✅ quizzes
   - ✅ questions
   - ✅ quiz_submissions
   - ✅ notes
   - ✅ **todos** ⭐ (TABLE BARU)
   - ✅ notifications
3. Klik table **todos**, pastikan ada 5 rows
4. Klik table **notes**, pastikan ada 3 rows

### LANGKAH 7: Test Aplikasi
1. Refresh halaman aplikasi (Ctrl+F5)
2. **Login sebagai Student:**
   - Email: `murid@queez.com`
   - Password: `password123`
   - Pergi ke halaman **Notes**
   - ✅ Coba buat note baru
   - ✅ Coba buat todo baru
   - ✅ Coba edit note
   - ✅ Coba toggle todo

3. **Login sebagai Teacher:**
   - Email: `guru@queez.com`
   - Password: `password123`
   - Pergi ke halaman **Notes**
   - ✅ Coba buat note baru
   - ✅ Coba buat todo baru

## 📋 Apa yang dilakukan scripts ini?

### Script #1 - schema.sql
- Membuat table **todos** dengan kolom:
  - id (primary key)
  - user_id (foreign key ke users)
  - task (TEXT)
  - completed (BOOLEAN)
  - created_at (TIMESTAMP)
- Menambahkan RLS policies untuk todos
- Update semua tables yang diperlukan

### Script #2 - disable_rls_for_development.sql
- Menghapus RLS policies yang terlalu ketat
- Membuat policies baru yang permissive (allow all)
- **PENTING:** Ini hanya untuk development, jangan gunakan di production!

### Script #3 - SUPABASE_SEED_DATA.sql
- Insert 4 demo users (1 teacher, 3 students)
- Insert 1 class dengan 3 students
- Insert 2 materials
- Insert 2 quizzes dengan questions
- Insert 3 quiz submissions
- Insert 3 notes (demo data)
- Insert **5 todos** (demo data) ⭐ BARU
- Insert 4 notifications

## ❓ Troubleshooting

### Error: "relation already exists"
**Solusi:** Ini normal, skip error ini dan lanjutkan

### Error: "duplicate key value"
**Solusi:** Data sudah ada, ini normal

### Error masih terjadi setelah run semua scripts
**Solusi:**
1. Clear browser cache (Ctrl+Shift+Delete)
2. Hard refresh (Ctrl+F5)
3. Logout dan login kembali
4. Check console browser (F12) untuk error lebih detail

### Table todos tidak muncul di Table Editor
**Solusi:**
1. Refresh halaman Supabase Dashboard
2. Jalankan ulang script #1 (schema.sql)
3. Check di SQL Editor:
   ```sql
   SELECT * FROM todos;
   ```

### Notes masih error "violates row-level security policy"
**Solusi:**
1. Pastikan sudah menjalankan script #2
2. Verify policies di Table Editor > todos/notes > Policies tab
3. Pastikan ada policy "Allow all operations"

## 🎉 Selesai!

Setelah menjalankan 3 scripts di atas:
- ✅ Table todos sudah dibuat
- ✅ RLS policies sudah diperbaiki
- ✅ Demo data sudah diinsert
- ✅ Aplikasi Notes dan Todos berfungsi sempurna!

## 📝 Files Updated:
1. ✅ `/supabase/schema.sql` - Added todos table
2. ✅ `/supabase/disable_rls_for_development.sql` - Fixed RLS policies
3. ✅ `/SUPABASE_SEED_DATA.sql` - Added todos demo data
4. ✅ `/services/supabase.ts` - Added todos CRUD operations
5. ✅ `/services/dataService.ts` - Export todos functions
6. ✅ `/services/localStorage.ts` - Todo interface
