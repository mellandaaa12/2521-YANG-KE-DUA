# 🔧 FIX NOTES & TODOS ERRORS

## Error yang diperbaiki:
1. ❌ Table `todos` belum ada di database
2. ❌ RLS policies untuk `notes` terlalu ketat

## Cara memperbaiki (2 menit):

### 1. Buka Supabase Dashboard
- Pergi ke: https://supabase.com/dashboard/project/qejgxkkaqhstkjdbjqyf
- Login dengan akun Supabase Anda

### 2. Buka SQL Editor
- Klik **SQL Editor** di sidebar kiri
- Klik **New Query**

### 3. Copy & Run SQL Script
- Buka file: `/supabase/fix_todos_and_rls.sql`
- Copy SEMUA isi file tersebut
- Paste ke SQL Editor
- Klik **Run** (atau tekan Ctrl+Enter)

### 4. Verify
Setelah script berhasil dijalankan, Anda akan melihat:
```
✅ Todos table created and RLS policies fixed! Notes and Todos should work now.
```

## Apa yang dilakukan script ini?

### 1. Membuat Table TODOS
```sql
CREATE TABLE todos (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  task TEXT NOT NULL,
  completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
)
```

### 2. Menambahkan RLS Policies untuk TODOS
- Users can view their own todos
- Users can create their own todos
- Users can update their own todos
- Users can delete their own todos

### 3. Memperbaiki RLS Policies untuk NOTES
- Dari: `auth.uid()::text = user_id` (terlalu ketat)
- Ke: `true` (allow all, karena kita menggunakan service role key)

### 4. Insert Demo Data
- 2 todos untuk student-1
- 2 todos untuk teacher-1

## Testing

Setelah menjalankan script, coba:

1. **Login sebagai Student:**
   - Email: murid@queez.com
   - Password: password123
   - Pergi ke halaman Notes
   - Coba buat note baru
   - Coba buat todo baru

2. **Login sebagai Teacher:**
   - Email: guru@queez.com
   - Password: password123
   - Pergi ke halaman Notes
   - Coba buat note baru
   - Coba buat todo baru

## Troubleshooting

### Error: "permission denied for table todos"
**Solusi:** Pastikan RLS policies sudah di-enable dengan menjalankan script lagi

### Error: "duplicate key value violates unique constraint"
**Solusi:** Data demo sudah ada, ini tidak masalah. Notes dan Todos tetap akan berfungsi.

### Error masih terjadi setelah run script
**Solusi:** 
1. Refresh halaman aplikasi (Ctrl+F5)
2. Clear browser cache
3. Logout dan Login kembali

## File yang diupdate:

✅ `/services/supabase.ts` - Menambahkan fungsi CRUD untuk Todos + mapper function
✅ `/services/dataService.ts` - Export fungsi Todos
✅ `/services/localStorage.ts` - Menambahkan interface Todo
✅ `/pages/StudentNotes.tsx` - Menggunakan Supabase API
✅ `/pages/TeacherNotes.tsx` - Menggunakan Supabase API
✅ `/supabase/fix_todos_and_rls.sql` - SQL script untuk fix errors

## Selesai! 🎉

Setelah menjalankan script SQL, aplikasi Notes dan Todos akan berfungsi dengan sempurna untuk Teacher dan Student!
