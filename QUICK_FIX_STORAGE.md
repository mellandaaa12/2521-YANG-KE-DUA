# ⚡ QUICK FIX: Bucket Not Found Error

## ❌ ERROR MESSAGE:
```
StorageApiError: Bucket not found
```

---

## ✅ QUICK FIX (5 MENIT):

### **Step 1: Login to Supabase**
```
1. Buka: https://app.supabase.com
2. Login
3. Pilih project "2521 Learning" / "Queez"
```

### **Step 2: Create Bucket**
```
1. Klik "Storage" di sidebar kiri
2. Klik tombol "New bucket" (hijau)
3. Isi form:
   
   Name: materials
   ☑️ Public bucket (CENTANG INI!)
   File size limit: 10 MB
   
4. Klik "Create bucket"
```

### **Step 3: Set Policies (IMPORTANT!)**
```
1. Masih di halaman Storage
2. Klik bucket "materials" yang baru dibuat
3. Klik tab "Policies"
4. Klik "New Policy" → "Create a policy from scratch"
5. Isi:

   Policy Name: Public Access
   Target roles: public
   Command: SELECT
   USING expression: bucket_id = 'materials'
   
6. Klik "Review" → "Save policy"

7. Ulangi untuk INSERT policy:
   
   Policy Name: Authenticated Upload
   Target roles: authenticated
   Command: INSERT
   WITH CHECK: bucket_id = 'materials'
   
8. Save
```

### **Step 4: Verify**
```
1. Upload test file via dashboard
2. Click file → Copy URL
3. Open URL di browser
4. ✅ File harus bisa diakses!
```

---

## 🚀 ALTERNATIVE: Auto-Create via SQL

Jika cara di atas ribet, gunakan SQL Editor:

### **Step 1: Run SQL**
```
1. Supabase Dashboard → SQL Editor
2. Copy paste script dari: /supabase/storage-policies.sql
3. Run
```

### **Step 2: Create Bucket**
```
Manual via UI (belum bisa via SQL)
```

---

## ✅ VERIFICATION

Coba upload file lagi di aplikasi:
- ✅ Tidak ada error "Bucket not found"
- ✅ File berhasil terupload
- ✅ Public URL bisa diakses

---

## 📖 FULL GUIDE

Lihat panduan lengkap: [SUPABASE_STORAGE_SETUP.md](./SUPABASE_STORAGE_SETUP.md)

---

**Problem solved! 🎉**
