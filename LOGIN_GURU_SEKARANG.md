# 🚀 LOGIN SEBAGAI GURU - INSTRUKSI 3 MENIT

## ⚡ CARA TERCEPAT (Copy-Paste 1 Query!)

---

### **STEP 1: Buka phpMyAdmin**
```
http://localhost/phpmyadmin
```

---

### **STEP 2: Klik Tab "SQL"**
Klik tab **SQL** di bagian atas phpMyAdmin

---

### **STEP 3: Copy-Paste Query Ini**

```sql
USE queez_learning;

DELETE FROM users WHERE email = 'demo.teacher@queez.com';

INSERT INTO users (name, email, password, role, created_at, updated_at) VALUES
('Mellanda Kurniawati', 'demo.teacher@queez.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'teacher', NOW(), NOW());

SELECT id, name, email, role FROM users WHERE email = 'demo.teacher@queez.com';
```

---

### **STEP 4: Klik "Go" / "Jalankan"**

Hasilnya akan muncul:
```
| id | name                | email                   | role    |
|----|---------------------|-------------------------|---------|
| 1  | Mellanda Kurniawati | demo.teacher@queez.com | teacher |
```

✅ **AKUN SUDAH DIBUAT!**

---

### **STEP 5: Login di Website**

```bash
# Jalankan frontend (jika belum)
npm run dev
```

**Buka browser:**
```
http://localhost:5173/login
```

**Masukkan:**
```
Email:    demo.teacher@queez.com
Password: teacher123
```

**Klik:** `LOGIN`

---

### **STEP 6: Dashboard Muncul! 🎉**

Anda akan melihat:
- ✅ Dashboard Teacher
- ✅ Avatar: **M** (dari Mellanda)
- ✅ Nama: **Mellanda Kurniawati**
- ✅ Stats: Semua 0 (guru baru)
- ✅ Activities: "Belum ada aktivitas"
- ✅ Courses: "Course masih belum dibuat"

---

## 🔥 **ALTERNATIF: Jika Database Berbeda**

Jika nama database Anda bukan `queez_learning`, ubah baris pertama:

**Nama database:** `2521_learning`
```sql
USE 2521_learning;
```

**Nama database:** `learning_platform`
```sql
USE learning_platform;
```

Lalu jalankan query yang sama.

---

## 📱 **AKUN YANG SUDAH DIBUAT**

Setelah query di atas, Anda punya 1 akun teacher:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  AKUN GURU DEMO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Name:     Mellanda Kurniawati
  Email:    demo.teacher@queez.com
  Password: teacher123
  Role:     teacher
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## 🎯 **QUICK CHECKLIST**

- [ ] XAMPP Apache running
- [ ] XAMPP MySQL running
- [ ] Database `queez_learning` ada
- [ ] Query SQL sudah dijalankan
- [ ] Akun teacher muncul di tabel users
- [ ] Frontend sudah running (`npm run dev`)
- [ ] Login berhasil
- [ ] Dashboard teacher muncul

---

## 🐛 **TROUBLESHOOTING**

### ❌ **Error: Unknown database 'queez_learning'**

**Solusi:** Database belum dibuat!

```sql
-- Buat database dulu
CREATE DATABASE queez_learning;

-- Lalu jalankan query insert lagi
USE queez_learning;
INSERT INTO users (name, email, password, role, created_at) VALUES
('Mellanda Kurniawati', 'demo.teacher@queez.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'teacher', NOW());
```

---

### ❌ **Error: Table 'users' doesn't exist**

**Solusi:** Tabel belum dibuat!

1. Import schema utama dulu:
   - File: `/backend/database.sql`
   - Cara: phpMyAdmin → Import → Pilih file → Go

2. Lalu jalankan query insert teacher

---

### ❌ **Login gagal: "Email/password salah"**

**Cek 1:** Pastikan email benar
```sql
SELECT * FROM users WHERE email = 'demo.teacher@queez.com';
```

**Cek 2:** Pastikan password hash benar

Password `teacher123` harus punya hash:
```
$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi
```

**Cek 3:** Update password manual jika perlu
```sql
UPDATE users 
SET password = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi' 
WHERE email = 'demo.teacher@queez.com';
```

---

### ❌ **Dashboard tidak muncul setelah login**

**Solusi:**

1. Buka Console browser (F12)
2. Lihat error apa yang muncul
3. Check API endpoint:
   ```
   http://localhost/2521-learning-api/api/teacher/dashboard.php
   ```

4. Pastikan folder backend ada di:
   ```
   C:/xampp/htdocs/2521-learning-api/
   ```

---

## 🎨 **SCREENSHOT YANG DIHARAPKAN**

### **1. phpMyAdmin setelah Insert:**
```
Query Results:
+----+---------------------+------------------------+---------+
| id | name                | email                  | role    |
+----+---------------------+------------------------+---------+
|  1 | Mellanda Kurniawati | demo.teacher@queez.com | teacher |
+----+---------------------+------------------------+---------+
1 row in set
```

### **2. Login Page:**
```
┌─────────────────────────────┐
│         LOGIN              │
│                            │
│  Username/Email            │
│  [demo.teacher@queez.com]  │
│                            │
│  Password                  │
│  [••••••••••]             │
│                            │
│  [      LOGIN      ]       │
└─────────────────────────────┘
```

### **3. Dashboard Teacher:**
```
┌────────────────────────────────────────┐
│  Every lesson builds tomorrow          │
│  What you teach today becomes...       │
│                                        │
│  Dashboard Overview                    │
│  ┌────┐ ┌────┐ ┌────┐                │
│  │ 0  │ │ 0  │ │ 0  │                │
│  │Stdt│ │Crse│ │Asgn│                │
│  └────┘ └────┘ └────┘                │
│                                        │
│  Recent Activities:                    │
│  Belum ada aktivitas                   │
│                                        │
│  ┌────────────────┐                    │
│  │  [M]           │ ← Avatar           │
│  │  Mellanda K.   │ ← Nama             │
│  │                │                    │
│  │  Courses:      │                    │
│  │  Course masih  │                    │
│  │  belum dibuat  │                    │
│  └────────────────┘                    │
└────────────────────────────────────────┘
```

---

## 💡 **TIPS**

1. **Password selalu `teacher123`** untuk semua akun demo
2. **Hash password bisa berbeda** tapi tetap valid untuk password yang sama
3. **Jangan ubah hash di SQL** - gunakan hash yang sudah disediakan
4. **Jika gagal register via form**, pakai cara ini (insert manual)
5. **Setiap kali generate hash baru**, hasil akan berbeda (karena salt random)

---

## 🚀 **READY!**

Sekarang Anda sudah punya akun guru dan bisa login!

**Login:**
```
URL:      http://localhost:5173/login
Email:    demo.teacher@queez.com
Password: teacher123
```

**Dashboard:**
```
URL: http://localhost:5173/teacher/dashboard
```

---

## 📞 **MASIH BUTUH BANTUAN?**

Jika masih error, kirimkan:

1. Screenshot error di browser
2. Console log (F12 → Console)
3. Network error (F12 → Network)
4. Hasil query: `SELECT * FROM users WHERE role='teacher'`

Saya akan bantu troubleshoot lebih lanjut!

---

## 🎉 **SELAMAT MENCOBA!**

Akun guru demo sudah siap!  
Dashboard teacher menunggu Anda! 🚀

**GO LOGIN NOW! →** http://localhost:5173/login
