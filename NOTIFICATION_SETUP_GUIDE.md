# 🔔 TEACHER NOTIFICATION SYSTEM - SETUP GUIDE

## ⚠️ **QUICK FIX - "Failed to fetch" Error**

Jika Anda mendapat error **"Failed to fetch"**, ikuti langkah ini:

### **1. Import Database Dulu!**
```sql
-- Via phpMyAdmin atau MySQL CLI
SOURCE backend/database/NOTIFICATIONS_SETUP.sql;
```

### **2. Verify Database**
```sql
-- Cek ada 12 notifikasi
SELECT COUNT(*) FROM notifications WHERE teacher_id = 2;
-- Expected: 12
```

### **3. Test Backend API**
Buka browser: `http://localhost/queez-learning/backend/api/teacher/test.php`

Expected response:
```json
{
  "success": true,
  "message": "Teacher API is working!"
}
```

### **4. Login Fresh**
- Logout dari aplikasi
- Clear cache browser
- Login ulang: `mellanda.kurniawati@teacher.com` / `queez2521`

**📖 Detail troubleshooting:** Lihat file `/TROUBLESHOOTING_NOTIFICATIONS.md`

---

## ✅ **YANG SUDAH DIBUAT:**

### **1. Frontend React/TypeScript**
- ✅ `/pages/TeacherNotification.tsx` - Halaman notifikasi guru dengan:
  - List notifikasi dari aktivitas siswa
  - Mode Delete untuk hapus notifikasi
  - Tombol "Delete" → "Done" toggle
  - Icon trash per notifikasi saat mode delete aktif
  - Empty state jika belum ada notifikasi
  - Sidebar konsisten dengan dashboard guru
  - Navigasi ke dashboard dengan logo click

### **2. Backend PHP API**
- ✅ `/backend/api/teacher/notifications.php` - GET notifikasi guru
  - Ambil semua notifikasi untuk teacher_id dari token
  - Format tanggal Indonesia (Hari ini, Kemarin, Selasa)
  - Join dengan users dan courses untuk data lengkap
  - Return unread_count untuk badge

- ✅ `/backend/api/teacher/delete-notification.php` - DELETE notifikasi
  - Hapus multiple notifikasi sekaligus
  - Verifikasi notifikasi milik teacher_id dari token
  - Security: hanya boleh hapus notifikasi sendiri

### **3. Database Setup**
- ✅ `/backend/database/NOTIFICATIONS_SETUP.sql` - SQL schema + demo data
  - Tabel `notifications` dengan foreign keys
  - Demo data 12 notifikasi untuk guru Mellanda (teacher_id = 2)
  - Berbagai jenis notifikasi:
    - `assignment_completed` - Siswa selesai tugas
    - `assignment_submitted` - Siswa submit tugas
    - `course_enrolled` - Siswa join course
    - `course_activity` - Aktivitas belajar siswa

### **4. Dashboard Integration**
- ✅ `/pages/TeacherDashboard.tsx` - Update dengan:
  - Badge merah di icon notifikasi (jumlah unread)
  - onClick navigation ke `/teacher/notifications`
  - Auto-load unread count saat dashboard load
  
- ✅ `/App.tsx` - Route baru:
  - `/teacher/notifications` → TeacherNotification page

---

## 🚀 **CARA SETUP:**

### **Step 1: Import Database**
```sql
-- Jalankan file SQL ini di MySQL
SOURCE /backend/database/NOTIFICATIONS_SETUP.sql;

-- Atau copy-paste isinya di phpMyAdmin
```

### **Step 2: Verifikasi Data**
```sql
-- Cek notifikasi guru Mellanda (ID: 2)
SELECT 
    n.id,
    n.title,
    n.message,
    s.name as student_name,
    c.title as course_title,
    n.is_read,
    DATE_FORMAT(n.created_at, '%d %b %Y %H:%i') as created
FROM notifications n
LEFT JOIN users s ON n.student_id = s.id
LEFT JOIN courses c ON n.course_id = c.id
WHERE n.teacher_id = 2
ORDER BY n.created_at DESC;

-- Cek unread count
SELECT COUNT(*) as unread FROM notifications WHERE teacher_id = 2 AND is_read = 0;
```

### **Step 3: Test Frontend**
1. Login sebagai guru: `mellanda.kurniawati@teacher.com` / `queez2521`
2. Lihat badge merah di icon notifikasi sidebar (menampilkan jumlah unread)
3. Klik icon notifikasi → redirect ke halaman notifications
4. Lihat list notifikasi dari demo data
5. Klik "Delete" → mode delete aktif
6. Klik icon trash di notifikasi yang mau dihapus
7. Klik "Done" → notifikasi terhapus

---

## 📋 **CONTOH NOTIFIKASI:**

### **Hari Ini (2 jam lalu)**
```
📌 Siti Nur Haliza telah menyelesaikan tugas
Siti Nur Haliza telah menyelesaikan tugas Tabel Periodik dari Kimia Dasar
Hari ini, 14:30
```

### **Kemarin**
```
📝 Rani Nur telah menyelesaikan tugas Materi 1
Rani Nur telah menyelesaikan tugas dari Matematika Lanjut
Kemarin, 16:45
```

### **Minggu Ini**
```
👥 Siswa baru bergabung
Ahmad Rizki telah bergabung ke course Kimia Dasar
Senin, 10:20
```

---

## 🔗 **INTEGRASI GURU - MURID:**

### **Bagaimana Notifikasi Muncul:**

1. **Student Submit Assignment** → Trigger notifikasi ke guru
2. **Student Complete Task** → Trigger notifikasi ke guru
3. **Student Join Course** → Trigger notifikasi ke guru
4. **Student Pass Quiz** → Trigger notifikasi ke guru

### **Database Structure:**
```sql
notifications
├── id (PK)
├── teacher_id (FK → users.id)  -- Guru yang terima notif
├── student_id (FK → users.id)  -- Siswa yang buat aktivitas
├── course_id (FK → courses.id) -- Course terkait
├── assignment_id (FK → ...)     -- Assignment terkait (optional)
├── type (VARCHAR)               -- Jenis notifikasi
├── title (VARCHAR)              -- Judul notif
├── message (TEXT)               -- Deskripsi detail
├── is_read (BOOLEAN)            -- Status baca/belum
└── created_at (TIMESTAMP)       -- Waktu notif dibuat
```

---

## 🎨 **FITUR UI:**

### **Normal Mode:**
- ✅ List notifikasi dengan border biru (#4870aa)
- ✅ Format waktu dinamis (Hari ini, Kemarin, tanggal)
- ✅ Scrollbar transparan
- ✅ Hover effect card
- ✅ Empty state jika kosong

### **Delete Mode:**
- ✅ Icon trash di sebelah kanan setiap notifikasi
- ✅ Click trash → icon berubah jadi checkmark
- ✅ Tombol "Delete" berubah jadi "Done"
- ✅ Click "Done" → hapus semua yang dipilih
- ✅ Multi-select notifikasi sekaligus

### **Sidebar:**
- ✅ Logo Queez di kiri atas
- ✅ Navigation icons: Dashboard, Course, Notes, Notification (active), Logout
- ✅ Hover effect: icon putih, background biru
- ✅ Notification icon dengan badge merah (unread count)

---

## 🔧 **API ENDPOINTS:**

### **GET /api/teacher/notifications.php**
```javascript
// Request
Headers: { Authorization: "Bearer TOKEN" }

// Response
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": 1,
        "type": "assignment_completed",
        "title": "Siti Nur Haliza telah menyelesaikan tugas",
        "message": "Siti Nur Haliza telah menyelesaikan tugas Tabel Periodik...",
        "student_name": "Siti Nur Haliza",
        "course_title": "Kimia Dasar",
        "is_read": 0,
        "created_at": "2024-11-17 14:30:00",
        "time_display": "Hari ini, 14:30"
      }
    ],
    "unread_count": 8
  }
}
```

### **POST /api/teacher/delete-notification.php**
```javascript
// Request
Headers: { Authorization: "Bearer TOKEN", Content-Type: "application/json" }
Body: { "notification_ids": [1, 2, 3] }

// Response
{
  "success": true,
  "message": "Successfully deleted 3 notification(s)",
  "deleted_count": 3
}
```

---

## ✨ **DEMO DATA YANG SUDAH DIBUAT:**

Total: **12 notifikasi** untuk guru Mellanda (ID: 2)

### **Unread (8 notifikasi):**
1. Siti Nur Haliza menyelesaikan tugas Tabel Periodik (2 jam lalu)
2. Siti Nur submit tugas Soal Latihan Bab 2 (4 jam lalu)
3. Rani Nur menyelesaikan tugas Materi 1 (kemarin)
4. Ahmad Rizki join Kimia Dasar (kemarin)
5. Budi Santoso submit tugas Operasi Aritmatika (2 hari lalu)
6. Dewi Lestari selesai 5 materi di Kimia Dasar (3 hari lalu)
7. Fajar Nugroho join Matematika Lanjut (3 hari lalu)
8. Gita Permata selesai tugas sebelum deadline (4 hari lalu)

### **Read (4 notifikasi):**
9. Hendra Wijaya mencapai 90% progress (5 hari lalu)
10. Indah Sari submit tugas (6 hari lalu)
11. Joko Susilo join Matematika Lanjut (7 hari lalu)
12. Kartika Putri score 95 di quiz (8 hari lalu)

---

## 🎯 **TESTING CHECKLIST:**

### **Database:**
- [ ] Import `NOTIFICATIONS_SETUP.sql` berhasil
- [ ] Tabel `notifications` ada dan terisi 12 data
- [ ] Foreign keys ke users dan courses valid
- [ ] Unread count = 8 untuk teacher_id = 2

### **Backend API:**
- [ ] GET `/api/teacher/notifications.php` return 12 notifikasi
- [ ] GET response include `unread_count: 8`
- [ ] POST `/api/teacher/delete-notification.php` berhasil hapus
- [ ] DELETE hanya hapus notifikasi milik teacher sendiri

### **Frontend:**
- [ ] Badge merah muncul di icon notifikasi (angka 8)
- [ ] Klik icon notifikasi → redirect ke `/teacher/notifications`
- [ ] Halaman notifikasi tampil 12 notifikasi
- [ ] Format waktu benar (Hari ini, Kemarin, tanggal)
- [ ] Klik "Delete" → mode delete aktif
- [ ] Klik trash icon → checkmark muncul
- [ ] Klik "Done" → notifikasi terhapus
- [ ] Empty state muncul jika semua dihapus

### **Navigation:**
- [ ] Logo Queez → ke `/teacher/dashboard`
- [ ] Icon Dashboard → ke `/teacher/dashboard`
- [ ] Icon Notification active (background biru)
- [ ] Icon Logout → logout dan ke landing page

---

## 📦 **FILES YANG DIBUAT:**

```
/pages/TeacherNotification.tsx          ← Halaman notifikasi
/backend/api/teacher/notifications.php  ← GET API
/backend/api/teacher/delete-notification.php ← DELETE API
/backend/database/NOTIFICATIONS_SETUP.sql    ← Database setup
/App.tsx                                     ← Updated routing
/pages/TeacherDashboard.tsx                  ← Updated badge
```

---

## 🚨 **TROUBLESHOOTING:**

### **Badge tidak muncul:**
- Cek API notifications return `unread_count`
- Cek localStorage ada `auth_token`
- Cek console browser untuk error API

### **Notifikasi tidak tampil:**
- Cek database ada data di tabel `notifications`
- Cek `teacher_id = 2` match dengan user login
- Cek API response di Network tab browser

### **Delete tidak berfungsi:**
- Cek API delete-notification.php file exist
- Cek request body format: `{ notification_ids: [1,2,3] }`
- Cek authorization token valid

### **CORS Error:**
- Pastikan PHP header ada `Access-Control-Allow-Origin: *`
- Restart PHP server setelah update API

---

## 🎉 **SELESAI!**

Sistem notifikasi guru sudah **COMPLETE** dengan:
✅ Frontend React dengan UI delete mode
✅ Backend PHP API untuk GET & DELETE
✅ Database dengan demo data 12 notifikasi
✅ Badge unread di dashboard
✅ Navigasi terintegrasi
✅ Design konsisten dengan sidebar guru

**Login dan test sekarang!** 🚀