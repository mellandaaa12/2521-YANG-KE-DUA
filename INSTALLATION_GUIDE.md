# 🚀 Quick Installation Guide - Queez Learning Platform

## 📋 Yang Dibutuhkan
- ✅ XAMPP (sudah terinstall Apache & MySQL)
- ✅ Node.js (untuk frontend React)
- ✅ Browser modern (Chrome, Firefox, Edge)

---

## 🎯 Langkah Instalasi (5 Menit!)

### 1️⃣ Setup Backend PHP

#### A. Copy Folder Backend
1. Buka folder `backend-php` dari project ini
2. Copy seluruh folder ke `C:\xampp\htdocs\`
3. Rename folder menjadi `2521-learning-api`
   - Hasil akhir: `C:\xampp\htdocs\2521-learning-api\`

#### B. Setup Database
1. Buka XAMPP Control Panel
2. Start **Apache** dan **MySQL**
3. Buka browser, akses: `http://localhost/phpmyadmin`
4. Klik tab **SQL**
5. Buka file `backend-php/database.sql`
6. Copy seluruh isi file
7. Paste ke SQL tab dan klik **Go**
8. ✅ Database `queez_learning` sudah siap!

#### C. Test Backend
Buka browser dan akses:
```
http://localhost/2521-learning-api/api/auth/login.php
```
Jika muncul JSON error atau CORS message (bukan 404) = **Backend berhasil! ✅**

---

### 2️⃣ Setup Frontend React

#### A. Install Dependencies
Buka terminal/command prompt di folder project, lalu:
```bash
npm install
```

#### B. Konfigurasi API URL
File sudah dikonfigurasi otomatis untuk `http://localhost/2521-learning-api`

**Jika Anda mengubah nama folder backend**, edit file `/services/api.ts`:
```typescript
const API_BASE_URL = 'http://localhost/NAMA_FOLDER_ANDA';
```

#### C. Jalankan Frontend
```bash
npm run dev
```
Frontend akan berjalan di: `http://localhost:5173`

---

### 3️⃣ Testing Aplikasi

#### Test Register
1. Buka `http://localhost:5173`
2. Klik **"Make Your Own Queez"**
3. Pilih **AS TEACHER** atau **AS STUDENT**
4. Isi form registrasi:
   - Name: **Test User**
   - Email: **test@queez.com**
   - Password: **password123**
   - Confirm Password: **password123**
   - Institution: **SMA Negeri 1**
   - Level: **High School** (teacher) atau **SMA** (student)
5. Klik **REGISTER**
6. ✅ Jika berhasil, akan redirect ke dashboard!

#### Test Login
1. Buka `http://localhost:5173/login`
2. Login dengan akun sample yang sudah ada:
   
   **Teacher:**
   - Email: `teacher@queez.com`
   - Password: `password`
   
   **Student:**
   - Email: `budi@queez.com`
   - Password: `password`

3. ✅ Jika berhasil, akan masuk ke dashboard!

---

## 🔧 Troubleshooting

### ❌ Error: CORS Policy
**Penyebab:** Backend belum running atau port berbeda

**Solusi:**
1. Pastikan Apache di XAMPP sudah running
2. Cek file `/backend-php/includes/cors.php`
3. Pastikan line berikut sesuai dengan port Vite:
   ```php
   header('Access-Control-Allow-Origin: http://localhost:5173');
   ```

---

### ❌ Error: Database Connection Failed
**Penyebab:** MySQL belum running atau credentials salah

**Solusi:**
1. Pastikan MySQL di XAMPP sudah running
2. Buka file `/backend-php/config/database.php`
3. Cek credentials:
   ```php
   define('DB_USER', 'root');     // ← Username MySQL Anda
   define('DB_PASS', '');         // ← Password MySQL Anda (kosong untuk default)
   ```

---

### ❌ Error: 404 Not Found
**Penyebab:** Folder backend tidak ada atau nama berbeda

**Solusi:**
1. Cek folder di: `C:\xampp\htdocs\2521-learning-api\`
2. Pastikan struktur folder seperti ini:
   ```
   2521-learning-api/
   ├── api/
   │   └── auth/
   │       ├── login.php
   │       └── register.php
   ├── config/
   │   └── database.php
   └── includes/
       ├── cors.php
       └── helpers.php
   ```
3. Jika nama folder berbeda, update di `/services/api.ts`

---

### ❌ Error: Email Already Registered
**Penyebab:** Email sudah terdaftar di database

**Solusi:**
- Gunakan email lain, ATAU
- Hapus user dari database:
  1. Buka phpMyAdmin
  2. Pilih database `queez_learning`
  3. Klik table `users`
  4. Hapus user dengan email tersebut

---

### ❌ Frontend tidak mau jalan
**Penyebab:** Dependencies belum terinstall

**Solusi:**
```bash
# Hapus node_modules dan package-lock
rm -rf node_modules package-lock.json

# Install ulang
npm install

# Jalankan lagi
npm run dev
```

---

## 📊 Sample Login Accounts

Database sudah include beberapa akun sample untuk testing:

### 👨‍🏫 Teacher Accounts
| Email | Password | Institution |
|-------|----------|-------------|
| teacher@queez.com | password | SMA Negeri 1 |
| siti@queez.com | password | SMA Negeri 1 |

### 👨‍🎓 Student Accounts
| Email | Password | Institution | Points |
|-------|----------|-------------|--------|
| budi@queez.com | password | SMA Negeri 1 | 150 |
| ani@queez.com | password | SMA Negeri 1 | 200 |
| citra@queez.com | password | SMA Negeri 1 | 180 |

---

## 📁 Struktur Project

```
2521-learning-project/
├── backend-php/              # Backend PHP files (copy ke htdocs)
│   ├── api/
│   ├── config/
│   ├── includes/
│   └── database.sql         # SQL setup file
├── pages/                   # React pages
│   ├── LandingPage.tsx
│   ├── LoginPage.tsx
│   ├── PageAs.tsx           # ✅ Choose role page
│   ├── RegisterTeacher.tsx  # ✅ Register teacher
│   ├── RegisterStudent.tsx  # ✅ Register student
│   ├── AboutPage.tsx
│   ├── FeaturesPage.tsx
│   └── HelpPage.tsx
├── services/
│   └── api.ts              # API configuration
└── INSTALLATION_GUIDE.md   # This file
```

---

## ✅ Checklist Instalasi

Pastikan semua langkah sudah dilakukan:

- [ ] XAMPP terinstall
- [ ] Apache & MySQL running di XAMPP
- [ ] Folder backend di `htdocs/2521-learning-api/`
- [ ] Database `queez_learning` sudah dibuat
- [ ] `npm install` sudah dijalankan
- [ ] Frontend berjalan di `http://localhost:5173`
- [ ] Test register berhasil
- [ ] Test login berhasil

---

## 🎉 Selesai!

Jika semua checklist sudah ✅, maka aplikasi Queez Learning Platform sudah siap digunakan!

### Next Steps:
1. Explore fitur-fitur yang ada
2. Coba buat quiz sebagai teacher
3. Coba kerjakan quiz sebagai student
4. Lihat leaderboard
5. Track progress belajar

---

## 📞 Butuh Bantuan?

### Check Logs:
1. **Backend Error:** 
   - XAMPP Control Panel → Apache Logs → Error Log
   
2. **Frontend Error:**
   - Browser Console (F12) → Console Tab
   
3. **Database Error:**
   - phpMyAdmin → Database → Operations → View Error Log

### Common Issues:
- Port 80 sudah dipakai → Ganti port Apache di XAMPP
- Port 3306 sudah dipakai → Ganti port MySQL di XAMPP
- XAMPP tidak bisa start → Disable antivirus sementara

---

**Happy Coding! 🚀✨**

**Platform:** Queez Learning - 2521 Learning Project
**Tech Stack:** React + TypeScript + PHP + MySQL
**Theme:** Gamification Based Learning 🎮
