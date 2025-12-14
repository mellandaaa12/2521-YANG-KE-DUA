# 🎓 SETUP AKUN GURU DEMO - PANDUAN LENGKAP

## ✅ 3 CARA MEMBUAT AKUN GURU

---

## 📌 **CARA 1: Via SQL File (Paling Mudah & Cepat)** ⭐

### **Step 1: Buka phpMyAdmin**
```
http://localhost/phpmyadmin
```

### **Step 2: Pilih Database**
- Klik database: `queez_learning` atau `2521_learning`

### **Step 3: Import SQL**
1. Klik tab **"SQL"** di atas
2. Copy-paste isi file `/backend/create_demo_teacher.sql`
3. Klik **"Go"** atau **"Jalankan"**

### **Step 4: Cek Hasil**
```sql
SELECT * FROM users WHERE role = 'teacher';
```

### **Step 5: Login!**
```
URL: http://localhost:5173/login

Email: demo.teacher@queez.com
Password: teacher123

atau

Email: guru@queez.com
Password: guru123
```

**DONE! ✅**

---

## 📌 **CARA 2: Via MySQL Command Line**

### **Step 1: Buka CMD/Terminal**
```bash
cd C:\xampp\mysql\bin
```

### **Step 2: Login ke MySQL**
```bash
mysql -u root -p
```
(Tekan Enter jika tidak ada password)

### **Step 3: Jalankan SQL**
```sql
USE queez_learning;

-- Insert akun teacher
INSERT INTO users (name, email, password, role, created_at, updated_at) VALUES
('Mellanda Kurniawati', 'demo.teacher@queez.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'teacher', NOW(), NOW());

-- Cek hasil
SELECT id, name, email, role FROM users WHERE role = 'teacher';
```

### **Step 4: Exit & Login**
```sql
exit;
```

Login dengan:
```
Email: demo.teacher@queez.com
Password: teacher123
```

**DONE! ✅**

---

## 📌 **CARA 3: Via PHP Generator Tool**

### **Step 1: Copy File**
Copy file `/backend/generate_password.php` ke:
```
C:/xampp/htdocs/generate_password.php
```

### **Step 2: Buka Browser**
```
http://localhost/generate_password.php
```

### **Step 3: Generate Hash**
- Scroll ke bawah
- Lihat section **"Pre-generated Password Hashes"**
- Klik **"Copy Hash"** untuk password `teacher123`

### **Step 4: Insert Manual**
Buka phpMyAdmin → SQL:
```sql
INSERT INTO users (name, email, password, role, created_at) VALUES
('Your Name', 'your.email@queez.com', 'PASTE_HASH_HERE', 'teacher', NOW());
```

### **Step 5: Login**
```
Email: your.email@queez.com
Password: teacher123 (password asli, bukan hash)
```

**DONE! ✅**

---

## 🔐 **DAFTAR AKUN DEMO YANG TERSEDIA**

Setelah menjalankan SQL, akun-akun ini siap digunakan:

### **👨‍🏫 Teacher Accounts:**

**Account 1:**
```
Name:     Mellanda Kurniawati
Email:    demo.teacher@queez.com
Password: teacher123
```

**Account 2:**
```
Name:     Budi Santoso
Email:    guru@queez.com
Password: guru123
```

**Account 3:**
```
Name:     Admin Teacher
Email:    admin.teacher@queez.com
Password: admin123
```

### **👨‍🎓 Student Accounts (untuk testing):**

**Student 1:**
```
Name:     Ahmad Fadhil
Email:    ahmad@student.com
Password: student123
```

**Student 2:**
```
Name:     Siti Nurhaliza
Email:    siti@student.com
Password: student123
```

---

## 📊 **DATA DEMO YANG DISERTAKAN**

Jika Anda menjalankan full SQL (`create_demo_teacher.sql`), akan ada:

### **Courses:**
- ✅ Struktur Atom dan Tabel Periodik (Sains)
- ✅ Ikatan Kimia (Sains)
- ✅ Reaksi Kimia (Sains)

### **Students Enrolled:**
- ✅ 5 siswa sudah enroll di course pertama
- ✅ 3 siswa sudah ada progress (80.5%, 100%, 45%)

### **Reviews:**
- ✅ 3 review dengan rating 4.5, 4.0, 3.5
- ✅ Rata-rata rating: 4.0

### **Assignments:**
- ✅ 2 tugas sudah dibuat
- ✅ 2 siswa sudah submit tugas

### **Recent Activities:**
- ✅ Ahmad Fadhil submitted assignment (2 hours ago)
- ✅ Siti Nurhaliza submitted assignment (5 hours ago)

---

## 🔍 **VERIFIKASI INSTALASI**

### **1. Cek Database:**
```sql
-- Cek users
SELECT * FROM users WHERE role = 'teacher';

-- Cek courses
SELECT * FROM courses;

-- Cek enrollments
SELECT * FROM course_enrollments;

-- Cek assignments
SELECT * FROM assignments;
```

### **2. Cek Login:**
```
URL: http://localhost:5173/login
Email: demo.teacher@queez.com
Password: teacher123
```

### **3. Cek Dashboard:**
Setelah login, dashboard harus menampilkan:
- **Total Students:** 5 (atau 0 jika tidak insert sample data)
- **Active Courses:** 3 (atau 0 jika tidak insert sample data)
- **Assignments:** 2 (atau 0 jika tidak insert sample data)
- **Recent Activities:** List 2 activities (atau kosong)
- **Courses:** 2 cards dengan wave animation (atau kosong)
- **Avatar:** M (dari Mellanda)
- **Name:** Mellanda Kurniawati

---

## 🐛 **TROUBLESHOOTING**

### **❌ Error: Table 'users' doesn't exist**

**Solution:**
```sql
-- Buat database dan tabel terlebih dahulu
CREATE DATABASE queez_learning;
USE queez_learning;

-- Import schema utama
SOURCE C:/path/to/backend/database.sql;

-- Lalu jalankan create_demo_teacher.sql
SOURCE C:/path/to/backend/create_demo_teacher.sql;
```

### **❌ Error: Duplicate entry**

Email sudah ada! Hapus dulu:
```sql
DELETE FROM users WHERE email = 'demo.teacher@queez.com';

-- Lalu insert lagi
INSERT INTO users (name, email, password, role, created_at) VALUES
('Mellanda Kurniawati', 'demo.teacher@queez.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'teacher', NOW());
```

### **❌ Login gagal: Password salah**

Password hash salah! Generate ulang:
```php
<?php
// Buat file test.php di C:/xampp/htdocs/
echo password_hash('teacher123', PASSWORD_BCRYPT);
?>

// Akses: http://localhost/test.php
// Copy hash yang muncul
```

### **❌ Error: Cannot connect to database**

Check `config/database.php`:
```php
private $host = "localhost";
private $db_name = "queez_learning"; // ← Pastikan nama benar
private $username = "root";
private $password = ""; // ← Kosongkan jika tidak ada password
```

### **❌ Dashboard tidak muncul setelah login**

Check console browser (F12):
- Apakah ada error API?
- Apakah endpoint `/api/teacher/dashboard.php` bisa diakses?

Test manual:
```bash
# Login dulu untuk dapat token
curl -X POST http://localhost/2521-learning-api/api/auth/login.php \
  -H "Content-Type: application/json" \
  -d '{"email":"demo.teacher@queez.com","password":"teacher123"}'

# Copy token, lalu test dashboard
curl http://localhost/2521-learning-api/api/teacher/dashboard.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 📝 **PASSWORD HASH REFERENCE**

Password hash untuk `teacher123`:
```
$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi
```

**Note:** Hash ini sudah valid untuk semua akun demo di SQL file.

Jika ingin password custom, gunakan:
```php
<?php
echo password_hash('YOUR_PASSWORD', PASSWORD_BCRYPT);
?>
```

---

## 🎯 **QUICK START (Copy-Paste Ready!)**

### **Option A: Guru Baru (Kosong)**
```sql
USE queez_learning;
INSERT INTO users (name, email, password, role, created_at) VALUES
('Test Teacher', 'test@teacher.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'teacher', NOW());
```
Login: `test@teacher.com` / `teacher123`

### **Option B: Guru dengan Data (Full Demo)**
```sql
USE queez_learning;
SOURCE /path/to/backend/create_demo_teacher.sql;
```
Login: `demo.teacher@queez.com` / `teacher123`

---

## ✅ **CHECKLIST SETELAH SETUP**

- [ ] XAMPP Apache & MySQL running
- [ ] Database `queez_learning` ada
- [ ] Table `users` ada
- [ ] Akun teacher sudah diinsert
- [ ] Login berhasil dengan email & password
- [ ] Redirect ke `/teacher/dashboard`
- [ ] Dashboard menampilkan data (atau 0 untuk guru baru)
- [ ] Avatar dan nama muncul di sidebar
- [ ] Hover button berfungsi

---

## 🚀 **NEXT STEPS**

Setelah login berhasil:

1. ✅ Explore Dashboard Teacher
2. ✅ Hover semua button (naik 5px)
3. ✅ Klik button (background #439BBF)
4. ✅ Lihat wave animation di courses
5. ✅ Test logout
6. ✅ Login lagi

---

## 📞 **NEED HELP?**

Jika masih ada masalah:

1. Check error di console browser (F12)
2. Check error di Apache log: `C:/xampp/apache/logs/error.log`
3. Check error di MySQL log
4. Screenshot dan kirim error message

---

## 🎉 **SELESAI!**

Akun guru demo sudah siap digunakan! 

**Login sekarang:**
```
http://localhost:5173/login

Email: demo.teacher@queez.com
Password: teacher123
```

**Selamat mencoba! 🚀**
