# 🚀 Setup Supabase Storage untuk Upload File

## Masalah: File Upload Kosong?

Jika file yang diupload kosong atau tidak bisa dibaca, kemungkinan besar karena **Supabase Storage bucket belum dibuat** atau **RLS policy belum dikonfigurasi**.

---

## ✅ Solusi 1: Setup Manual via Supabase Dashboard (RECOMMENDED)

### 1. Buka Supabase Dashboard
```
https://supabase.com/dashboard/project/qejgxkkaqhstkjdbjqyf
```

### 2. Navigate ke Storage
- Klik **Storage** di sidebar kiri
- Klik **Create a new bucket**

### 3. Buat Bucket Baru
- **Name:** `files`
- **Public bucket:** ✅ **ON** (PENTING!)
- **File size limit:** `10 MB` (10485760 bytes)
- Klik **Create bucket**

### 4. Setup RLS Policy untuk Public Access
Setelah bucket dibuat:

1. Klik bucket `files` → **Policies** tab
2. Klik **New Policy** → **For full customization**
3. Buat 3 policies:

#### Policy 1: PUBLIC READ
```sql
-- Policy name: Public Read Access
-- Allowed operation: SELECT

CREATE POLICY "Public Read Access"
ON storage.objects FOR SELECT
TO public
USING ( bucket_id = 'files' );
```

#### Policy 2: PUBLIC UPLOAD
```sql
-- Policy name: Public Upload Access
-- Allowed operation: INSERT

CREATE POLICY "Public Upload Access"
ON storage.objects FOR INSERT
TO public
WITH CHECK ( bucket_id = 'files' );
```

#### Policy 3: PUBLIC UPDATE
```sql
-- Policy name: Public Update Access
-- Allowed operation: UPDATE

CREATE POLICY "Public Update Access"
ON storage.objects FOR UPDATE
TO public
USING ( bucket_id = 'files' )
WITH CHECK ( bucket_id = 'files' );
```

4. **Save policies**

---

## ✅ Solusi 2: Setup via SQL Editor (ALTERNATIVE)

### 1. Buka SQL Editor di Supabase Dashboard
```
Storage → SQL Editor (atau langsung ke SQL Editor)
```

### 2. Jalankan SQL berikut:

```sql
-- 1. Create public bucket 'files'
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('files', 'files', true, 10485760)
ON CONFLICT (id) DO NOTHING;

-- 2. Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 3. Create policy for public read access
CREATE POLICY "Public Read Access"
ON storage.objects FOR SELECT
TO public
USING ( bucket_id = 'files' );

-- 4. Create policy for public upload access
CREATE POLICY "Public Upload Access"
ON storage.objects FOR INSERT
TO public
WITH CHECK ( bucket_id = 'files' );

-- 5. Create policy for public update access
CREATE POLICY "Public Update Access"
ON storage.objects FOR UPDATE
TO public
USING ( bucket_id = 'files' )
WITH CHECK ( bucket_id = 'files' );

-- 6. Verify bucket was created
SELECT * FROM storage.buckets WHERE id = 'files';
```

### 3. Verify
Jika berhasil, output akan menampilkan:
```
id     | name  | public | file_size_limit
-------|-------|--------|----------------
files  | files | true   | 10485760
```

---

## 🧪 Test Upload & Preview

### 1. Test via Test Page
```
http://localhost:3000/test-upload-preview
```

**Upload flow:**
1. Pilih file (PDF/PPT/DOC/Image)
2. Klik "Upload & Test"
3. Lihat console log untuk detail
4. Verify preview muncul dengan benar

### 2. Console Log yang Harus Muncul

#### ✅ SUCCESS:
```
📤 Upload details: { fileName: "test.pdf", fileType: "application/pdf", ... }
⏱️ Starting upload with 8s timeout...
✅ Upload successful! Path: materials/1234567890_abc123.pdf
✅ Public URL obtained: https://qejgxkkaqhstkjdbjqyf.supabase.co/storage/v1/object/public/files/materials/...
✅ File accessibility check: ACCESSIBLE
   Status: 200
   Content-Type: application/pdf
   Content-Length: 123456
```

#### ❌ ERROR (Bucket not found):
```
📤 Upload details: { ... }
⏱️ Starting upload with 8s timeout...
❌ Supabase upload error: { message: "Bucket not found", ... }
⚠️ Supabase upload failed, using local storage...
✅ File converted to base64 (length: 123456)
```

---

## 🔍 Debugging

### Cara Check Bucket Status:

1. **Via Supabase Dashboard:**
   - Storage → Buckets
   - Lihat apakah bucket `files` ada
   - Check jika Public = ON

2. **Via SQL Editor:**
```sql
-- Check if bucket exists
SELECT * FROM storage.buckets WHERE id = 'files';

-- Check policies
SELECT * FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage';
```

3. **Via Browser Console (saat upload):**
```javascript
// Cek console log saat publish materi
// Jika muncul error "Bucket not found" → Setup bucket dulu
```

---

## 📝 Kesimpulan

Setelah setup bucket `files` dengan public access:

✅ **Upload akan ke Supabase Cloud** (3-4 detik)  
✅ **Preview langsung bisa dibuka** (PDF, PPT, DOC, Image)  
✅ **File tersimpan permanent** di Supabase Storage  
✅ **URL public** bisa diakses siapa saja  

Jika setup gagal atau bucket tidak ada:
✅ **Auto-fallback ke base64** (seamless!)  
✅ **File tetap tersimpan** di database  
✅ **Preview PDF & Image** tetap berfungsi  
⚠️ **PPT/DOC** hanya bisa download (tidak bisa preview)  

---

## ❓ FAQ

**Q: Apakah wajib setup bucket?**  
A: Tidak wajib! Jika bucket tidak ada, sistem akan otomatis fallback ke base64 storage.

**Q: Kenapa file saya kosong?**  
A: Kemungkinan bucket belum dikonfigurasi dengan benar atau RLS policy tidak allow public access.

**Q: Bagaimana cara verify upload berhasil?**  
A: Check console log browser. Jika ada ✅ "File uploaded to Supabase Cloud!" berarti berhasil.

**Q: Preview PPT/DOC tidak muncul?**  
A: Jika menggunakan base64 fallback, PPT/DOC hanya bisa di-download, tidak bisa preview.

---

## 🎯 Next Steps

1. ✅ Setup bucket `files` via Supabase Dashboard
2. ✅ Test upload via `/test-upload-preview`
3. ✅ Verify file bisa diakses via public URL
4. ✅ Test real flow: Guru upload → Siswa preview
5. ✅ DONE! 🎉
