# ⚡ QUICK START - Teacher Notifications

## ⚠️ **PENTING: Baca ini dulu jika error "Failed to fetch"**

**Error ini terjadi karena backend belum ready!**

📖 **Follow this:** `/VERIFY_BACKEND.md` - Step-by-step verification

---

## 🚀 **3 LANGKAH MUDAH:**

### **1️⃣ Import Database (5 detik)**
```sql
-- Buka phpMyAdmin → queez_learning → Import
-- Pilih file: backend/database/NOTIFICATIONS_SETUP.sql
-- Click: Go
```

### **2️⃣ Test Backend API (10 detik)**
```
Buka browser:
http://localhost/queez-learning/backend/api/teacher/test.php

✅ Harus muncul: { "success": true, "message": "Teacher API is working!" }
❌ Jika error 404: Cek path backend atau restart XAMPP
```

### **3️⃣ Login & Test (30 detik)**
```
1. Login: mellanda.kurniawati@teacher.com / queez2521
2. Lihat badge merah "8" di icon notifikasi
3. Klik icon notifikasi → Lihat 12 notifikasi
4. Klik "Delete" → Pilih notif → Klik "Done" → Terhapus!
```

---

## ✅ **EXPECTED RESULTS:**

### **Dashboard:**
![Badge](https://via.placeholder.com/150x100/ff0000/ffffff?text=Badge+8)
- Badge merah angka **8** di icon notifikasi

### **Notifications Page:**
- **12 notifikasi** dari demo data
- Format: Judul bold + Deskripsi + Waktu
- Delete mode: Trash icon → Checkmark → Done

### **Console (F12):**
```javascript
📬 Notification count response: {
  success: true,
  data: { unread_count: 8, notifications: [...] }
}
```

---

## ❌ **ERROR? FIX CEPAT:**

### **Error: "Failed to fetch"**
```bash
1. Import database dulu (NOTIFICATIONS_SETUP.sql)
2. Test API: http://localhost/.../test.php
3. Clear cache browser
4. Login ulang
```

### **Badge tidak muncul:**
```sql
-- Cek database
SELECT COUNT(*) FROM notifications WHERE teacher_id = 2;
-- Harus: 12 rows
```

### **Masih error?**
📖 Lihat: `/TROUBLESHOOTING_NOTIFICATIONS.md`

---

## 🎯 **FILES PENTING:**

```
📁 backend/
  📁 api/teacher/
    ✅ test.php ← Test endpoint
    ✅ notifications.php ← GET notifikasi
    ✅ delete-notification.php ← DELETE notifikasi
  📁 database/
    ✅ NOTIFICATIONS_SETUP.sql ← Import ini!

📁 pages/
  ✅ TeacherNotification.tsx ← Halaman notifikasi
  ✅ TeacherDashboard.tsx ← Updated dengan badge

📁 /
  ✅ App.tsx ← Updated routing
```

---

## 🔥 **DEMO DATA:**

**Teacher:** Mellanda Kurniawati (ID: 2)
**Students:** Siti Nur Haliza, Rani Nur, Ahmad Rizki, dll.

**12 Notifikasi:**
- 8 unread (hari ini, kemarin, 2-4 hari lalu)
- 4 read (5-8 hari lalu)

**Jenis:**
- ✅ Siswa selesai tugas
- 📝 Siswa submit tugas
- 👥 Siswa join course
- 🎯 Siswa aktivitas belajar

---

## 💡 **TIPS:**

1. **Selalu import database dulu** sebelum test frontend
2. **Test backend API dulu** sebelum complaint error
3. **Clear cache browser** jika ada perubahan
4. **Check console** untuk lihat response API

---

**Selamat mencoba! 🎉**

Jika ada masalah, lihat:
- 📖 Detail setup: `/NOTIFICATION_SETUP_GUIDE.md`
- 🔧 Troubleshooting: `/TROUBLESHOOTING_NOTIFICATIONS.md`