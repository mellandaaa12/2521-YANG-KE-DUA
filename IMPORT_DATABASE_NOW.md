# 🚨 FIX ERROR: Import Database Sekarang!

## ❌ **ERROR YANG ANDA ALAMI:**
```
⚠️ Notification API not available (backend not ready or database not imported)
⚠️ To fix: Import backend/database/NOTIFICATIONS_SETUP.sql
```

## ✅ **SOLUSI: Import Database (2 MENIT)**

---

## 📋 **METHOD 1: Via phpMyAdmin (RECOMMENDED)**

### **Step 1: Buka phpMyAdmin**
```
Browser: http://localhost/phpmyadmin
```

### **Step 2: Pilih Database**
```
1. Lihat sidebar kiri
2. Click: queez_learning
```

**Jika database TIDAK ADA:**
```sql
1. Click tab "SQL" di atas
2. Paste ini:
   CREATE DATABASE queez_learning;
3. Click "Go"
4. Refresh → database queez_learning muncul
```

### **Step 3: Import SQL File**
```
1. Click tab "Import" di atas
2. Click tombol "Choose File"
3. Navigate ke: backend/database/IMPORT_NOTIFICATIONS_ONLY.sql
4. Click "Go" di bawah
5. Wait... (5-10 detik)
6. Lihat pesan hijau: "Import has been successfully finished"
```

### **Step 4: Verify Import**
```
1. Click tab "SQL" di atas
2. Paste query ini:
   SELECT COUNT(*) FROM notifications WHERE teacher_id = 2;
3. Click "Go"
4. Result harus: 12
```

**✅ SELESAI! Database sudah ready!**

---

## 📋 **METHOD 2: Copy-Paste SQL (SIMPLE)**

Jika method 1 ribet, ini lebih simple:

### **Step 1: Buka File SQL**
```
1. Buka file: backend/database/IMPORT_NOTIFICATIONS_ONLY.sql
2. Copy SEMUA isi file (Ctrl+A, Ctrl+C)
```

### **Step 2: Paste ke phpMyAdmin**
```
1. Buka: http://localhost/phpmyadmin
2. Click database: queez_learning
3. Click tab: SQL
4. Paste semua code (Ctrl+V)
5. Click: Go
6. Wait... (5-10 detik)
7. Lihat pesan: "IMPORT SUCCESS!"
```

**✅ DONE!**

---

## 📋 **METHOD 3: MySQL Command Line**

Untuk yang suka CLI:

```bash
# Buka Command Prompt / Terminal
# Navigate ke folder project
cd C:\xampp\htdocs\queez-learning

# Import file
mysql -u root -p queez_learning < backend/database/IMPORT_NOTIFICATIONS_ONLY.sql

# Verify
mysql -u root -p -e "SELECT COUNT(*) FROM queez_learning.notifications WHERE teacher_id = 2;"
# Expected: 12
```

---

## ✅ **VERIFICATION:**

Setelah import, verify dengan query ini:

```sql
-- Di phpMyAdmin → SQL tab, paste ini:

-- Check total notifications
SELECT COUNT(*) as total FROM notifications;
-- Expected: 12

-- Check for teacher Mellanda (ID: 2)
SELECT COUNT(*) as for_teacher FROM notifications WHERE teacher_id = 2;
-- Expected: 12

-- Check unread count
SELECT COUNT(*) as unread FROM notifications WHERE teacher_id = 2 AND is_read = 0;
-- Expected: 8

-- Show all notifications
SELECT 
    id,
    title,
    message,
    is_read,
    DATE_FORMAT(created_at, '%d %b %Y %H:%i') as created
FROM notifications 
WHERE teacher_id = 2
ORDER BY created_at DESC;
-- Expected: 12 rows
```

**Jika semua query return angka yang benar = IMPORT SUCCESS!**

---

## 🚀 **SETELAH IMPORT:**

### **Test Backend API:**
```
Browser: http://localhost/queez-learning/backend/api/teacher/test.php

Expected:
{
  "success": true,
  "message": "Teacher API is working!",
  "timestamp": "2024-11-17 12:34:56"
}
```

### **Test Notifications API:**
```
Browser: http://localhost/queez-learning/backend/api/teacher/notifications.php

Expected:
{
  "success": false,
  "message": "No token provided"
}
```

**Ini NORMAL!** Artinya API berfungsi, hanya perlu login.

### **Test Frontend:**
```
1. Clear browser cache (Ctrl+Shift+Delete)
2. Login: mellanda.kurniawati@teacher.com / queez2521
3. Dashboard: Badge "8" HARUS muncul!
4. Console: 📬 Notification count response: { success: true, ... }
5. Click notification icon: 12 notifikasi tampil!
```

---

## ❌ **TROUBLESHOOTING:**

### **Error: "Unknown database 'queez_learning'"**
**Fix:**
```sql
CREATE DATABASE queez_learning;
-- Lalu import ulang
```

### **Error: "Table 'notifications' doesn't exist"**
**Fix:**
```
Import ulang file: IMPORT_NOTIFICATIONS_ONLY.sql
```

### **Import success, tapi COUNT = 0**
**Fix:**
```sql
-- Cek apakah data ada
SELECT * FROM notifications;

-- Jika kosong, manual insert:
INSERT INTO notifications (teacher_id, student_id, course_id, type, title, message, is_read, created_at)
VALUES (2, 3, 1, 'test', 'Test Notification', 'This is a test message', 0, NOW());

-- Verify lagi
SELECT COUNT(*) FROM notifications WHERE teacher_id = 2;
```

### **Backend API masih 404**
**Fix:**
```
1. Cek XAMPP Apache running (hijau)
2. Verify folder structure:
   C:\xampp\htdocs\queez-learning\backend\api\teacher\test.php
3. Test di browser: http://localhost/queez-learning/backend/api/teacher/test.php
4. Jika masih 404: Path salah, cek nama folder
```

---

## 🎯 **CHECKLIST FINAL:**

Pastikan semua ini ✅ sebelum test frontend:

- [ ] XAMPP Apache running (hijau)
- [ ] XAMPP MySQL running (hijau)
- [ ] Database `queez_learning` exists
- [ ] File `IMPORT_NOTIFICATIONS_ONLY.sql` diimport
- [ ] Query `SELECT COUNT(*)` return **12**
- [ ] Query unread count return **8**
- [ ] Test endpoint `test.php` return success
- [ ] Notifications endpoint return "No token provided"
- [ ] Browser cache cleared
- [ ] Login fresh

---

## 🎉 **SUCCESS INDICATORS:**

Ketika semua OK, Anda akan lihat:

### **phpMyAdmin:**
```
✅ Database: queez_learning
✅ Table: notifications (12 rows)
✅ Query: SELECT COUNT(*) → 12
```

### **Browser Test:**
```
✅ http://localhost/.../test.php → success
✅ http://localhost/.../notifications.php → No token provided
```

### **Frontend Dashboard:**
```
✅ Badge merah "8" muncul
✅ Console: 📬 Notification count response
✅ NO ⚠️ warnings
✅ Click icon → 12 notifikasi tampil
```

---

## 📞 **MASIH ERROR?**

Screenshot ini dan cek:

1. **phpMyAdmin:**
   - Screenshot sidebar (database list)
   - Screenshot query result: `SELECT COUNT(*) FROM notifications`

2. **Browser Console (F12):**
   - Screenshot error messages
   - Screenshot Network tab (failed requests)

3. **Backend Test:**
   - Screenshot: http://localhost/.../test.php

4. **File Structure:**
   - Screenshot folder: `C:\xampp\htdocs\queez-learning\backend\api\teacher\`

---

## 🚨 **EMERGENCY FIX:**

Jika SEMUA cara di atas gagal:

### **Nuclear Option (Reset Database):**
```sql
-- 1. Drop database completely
DROP DATABASE IF EXISTS queez_learning;

-- 2. Create fresh
CREATE DATABASE queez_learning;

-- 3. Import COMPLETE_SETUP.sql (all tables)
-- Via phpMyAdmin Import: backend/database/COMPLETE_SETUP.sql

-- 4. Import NOTIFICATIONS (this file)
-- Via phpMyAdmin Import: backend/database/IMPORT_NOTIFICATIONS_ONLY.sql

-- 5. Verify
SELECT COUNT(*) FROM notifications WHERE teacher_id = 2;
-- Must be: 12
```

---

**IMPORT SEKARANG! Hanya butuh 2 menit!** 🚀

**File yang harus diimport:** `/backend/database/IMPORT_NOTIFICATIONS_ONLY.sql`

**Setelah import, refresh browser dan login ulang!** 🎉
