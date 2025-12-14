# 📚 BACKEND SETUP INSTRUCTIONS - 2521 Learning Project (Queez)

## 🎯 PETUNJUK INSTALASI BACKEND PHP & MYSQL

### 1️⃣ INSTALL XAMPP (Jika belum ada)
Download dan install XAMPP dari: https://www.apachefriends.org/

### 2️⃣ JALANKAN XAMPP
- Buka XAMPP Control Panel
- Start `Apache` dan `MySQL`

### 3️⃣ BUAT DATABASE
1. Buka browser, akses: `http://localhost/phpmyadmin`
2. Klik tab "Database"
3. Buat database baru dengan nama: `queez_learning_db`
4. Klik "Create"

### 4️⃣ IMPORT DATABASE STRUCTURE
1. Klik database `queez_learning_db` di sidebar kiri
2. Klik tab "SQL"
3. Copy-paste isi file: `/backend-php/database/01_initial_structure.sql`
4. Klik "Go" untuk execute
5. Ulangi untuk file: `/backend-php/database/02_update_student_teacher_relationship.sql`

### 5️⃣ COPY FOLDER BACKEND KE HTDOCS
Copy seluruh folder `backend-php` ke folder `htdocs` di XAMPP:
- Windows: `C:\xampp\htdocs\2521-learning-api`
- Mac/Linux: `/Applications/XAMPP/htdocs/2521-learning-api`

Struktur folder menjadi:
```
htdocs/
  └── 2521-learning-api/
      ├── api/
      │   ├── auth/
      │   ├── teacher/
      │   └── student/
      ├── config/
      └── database/
```

### 6️⃣ KONFIGURASI API DI FRONTEND
Buka file `/services/api.ts` dan sesuaikan:

```typescript
// UBAH INI:
const DEMO_MODE = true; // Set FALSE jika ingin pakai backend PHP
const API_BASE_URL = 'http://localhost/2521-learning-api'; // SESUAIKAN path Anda
```

### 7️⃣ TEST KONEKSI BACKEND
Akses di browser: `http://localhost/2521-learning-api/test-connection.php`

Jika berhasil, akan muncul:
```json
{
  "status": "success",
  "message": "Database connection successful",
  "php_version": "8.x.x"
}
```

---

## 👥 DEMO ACCOUNTS

### 🎓 TEACHER ACCOUNT
```
Email: demo.teacher@queez.com
Password: teacher123
Name: Mellanda Kurniawati
Class Code: CHEM2521
```

### 📚 STUDENT ACCOUNT
```
Email: demo.student@queez.com
Password: student123
Name: Yoon Jaehyuk
Enrolled under: Mellanda Kurniawati
```

---

## 📊 DATABASE RELATIONSHIP

```
Mellanda Kurniawati (Teacher)
  │
  ├─ Class Code: CHEM2521
  │
  ├─ Courses:
  │   ├─ Kimia Dasar (24 students)
  │   └─ Kimia Organik (24 students)
  │
  ├─ Quizzes:
  │   ├─ Quiz Kimia Dasar - Atom dan Molekul
  │   ├─ Quiz Kimia Dasar - Tabel Periodik
  │   └─ Quiz Kimia Organik - Hidrokarbon
  │
  └─ Students:
      └─ Yoon Jaehyuk
          ├─ Enrolled: Active
          ├─ Courses Access: All Mellanda's courses
          └─ Assignments: 1 (Tugas Struktur Atom - Overdue Nov 12)
```

---

## 🔧 TROUBLESHOOTING

### ❌ Jika ERROR: "Connection refused"
1. Pastikan XAMPP Apache & MySQL sudah running
2. Check API_BASE_URL di `/services/api.ts`
3. Pastikan folder backend ada di `htdocs/2521-learning-api`

### ❌ Jika ERROR: "Database not found"
1. Buka phpMyAdmin: `http://localhost/phpmyadmin`
2. Pastikan database `queez_learning_db` ada
3. Jalankan ulang SQL files di folder `/backend-php/database/`

### ❌ Jika ERROR: "CORS policy"
1. Pastikan semua file PHP di `/backend-php/api/` sudah ada header:
   ```php
   header('Access-Control-Allow-Origin: *');
   header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
   header('Access-Control-Allow-Headers: Content-Type, Authorization');
   ```

### ❌ Jika Login gagal
1. Set `DEMO_MODE = true` di `/services/api.ts` untuk testing
2. Check console browser (F12) untuk error messages
3. Verify demo accounts ada di database:
   ```sql
   SELECT * FROM users WHERE email LIKE 'demo.%';
   ```

---

## 🚀 CARA PAKAI

### MODE 1: DEMO MODE (Tanpa Backend)
```typescript
// Di /services/api.ts
const DEMO_MODE = true;
```
- Login otomatis dengan demo accounts
- Data static dari frontend
- Tidak perlu backend PHP running

### MODE 2: PRODUCTION MODE (Dengan Backend PHP)
```typescript
// Di /services/api.ts
const DEMO_MODE = false;
const API_BASE_URL = 'http://localhost/2521-learning-api';
```
- Login real dengan database
- Data dynamic dari MySQL
- XAMPP harus running

---

## 📝 TESTING WORKFLOW

1. **Login sebagai Teacher** (Mellanda Kurniawati):
   - Email: demo.teacher@queez.com
   - Password: teacher123
   - Dashboard: Lihat 24 students, 2 courses, 3 quizzes
   - Recent Activities: Lihat aktivitas Yoon Jaehyuk

2. **Login sebagai Student** (Yoon Jaehyuk):
   - Email: demo.student@queez.com
   - Password: student123
   - Dashboard: Lihat courses dari Mellanda
   - Calendar: Lihat deadline tugas (12 Nov - Overdue)
   - Notifications: Lihat notif dari Mellanda

---

## 📞 SUPPORT

Jika ada masalah:
1. Check XAMPP Control Panel (Apache & MySQL harus hijau)
2. Check browser console (F12 → Console tab)
3. Check PHP error log di: `xampp/apache/logs/error.log`
4. Test database connection: `http://localhost/2521-learning-api/test-connection.php`

---

**🎉 SELAMAT! Backend sudah siap digunakan!**
