# 📘 Panduan Instalasi 2521 Learning Project (Queez)

## 🎯 Overview
Project ini menggunakan:
- **Frontend:** React + TypeScript + Tailwind CSS
- **Backend:** PHP + MySQL
- **Server:** XAMPP atau WAMP

---

## 📋 Langkah-Langkah Instalasi

### 1️⃣ Install XAMPP atau WAMP

**Download:**
- XAMPP: https://www.apachefriends.org/download.html
- WAMP: https://www.wampserver.com/en/

**Install dan Jalankan:**
- Install seperti biasa
- Jalankan Apache dan MySQL dari Control Panel

---

### 2️⃣ Setup Database MySQL

1. Buka browser, akses: http://localhost/phpmyadmin
2. Klik "New" untuk buat database baru
3. Nama database: `2521_learning`
4. Collation: `utf8mb4_unicode_ci`
5. Klik "Create"
6. Pilih database `2521_learning`
7. Klik tab "Import"
8. Pilih file `backend/database.sql`
9. Klik "Go" untuk import

✅ Database sudah siap dengan sample data!

---

### 3️⃣ Setup Backend PHP

1. **Copy folder backend**
   - Lokasi folder backend ada di project ini: `/backend`
   - Copy seluruh folder `backend`

2. **Paste ke htdocs/www**
   - XAMPP: `C:\xampp\htdocs\`
   - WAMP: `C:\wamp64\www\`

3. **Rename folder**
   - Rename folder `backend` menjadi `2521-learning-api`
   - Final path: `C:\xampp\htdocs\2521-learning-api\`

4. **Konfigurasi Database**
   - Buka file: `2521-learning-api/config/database.php`
   - Sesuaikan kredensial (biasanya sudah benar):
   ```php
   private $host = "localhost";
   private $db_name = "2521_learning";
   private $username = "root";
   private $password = "";  // Kosongkan jika tidak ada password
   ```

5. **Test Backend**
   - Buka browser: http://localhost/2521-learning-api/api/auth/login.php
   - Jika muncul JSON response (bukan error HTML), backend sudah jalan! ✅

---

### 4️⃣ Setup Frontend React

**Jika Anda menggunakan VS Code:**

1. **Copy semua file frontend**
   - Copy semua file dari project Figma Make ini
   - Paste ke folder project Anda

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Konfigurasi API URL**
   - Buka file: `src/services/api.ts`
   - Pastikan URL sudah benar:
   ```typescript
   const API_BASE_URL = 'http://localhost/2521-learning-api';
   ```

4. **Jalankan Development Server**
   ```bash
   npm run dev
   ```

5. **Buka Browser**
   - http://localhost:5173 (atau port yang muncul di terminal)

---

## 🔐 Akun Demo

Sudah tersedia akun demo untuk testing:

### Akun Guru:
- **Email:** guru@queez.com
- **Password:** teacher123

### Akun Murid:
- **Email:** murid@queez.com
- **Password:** student123

---

## 📁 Struktur Project

```
2521-learning-project/
│
├── src/                          # Frontend React
│   ├── App.tsx                  # Main component
│   ├── pages/                   # Halaman-halaman
│   │   ├── LandingPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── StudentDashboard.tsx
│   │   └── TeacherDashboard.tsx
│   ├── services/
│   │   └── api.ts              # API service
│   └── styles/
│       └── globals.css
│
└── backend/                     # Backend PHP (copy ke htdocs)
    ├── config/
    │   └── database.php        # Koneksi database
    ├── api/
    │   ├── auth/               # Login, Register, Logout
    │   ├── student/            # Student endpoints
    │   ├── teacher/            # Teacher endpoints
    │   └── gamification/       # Leaderboard, Achievements
    ├── database.sql            # SQL structure
    └── README.md
```

---

## 🧪 Testing API dengan Postman

### 1. Register User Baru
**POST:** `http://localhost/2521-learning-api/api/auth/register.php`

**Body (JSON):**
```json
{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "student"
}
```

### 2. Login
**POST:** `http://localhost/2521-learning-api/api/auth/login.php`

**Body (JSON):**
```json
{
    "email": "test@example.com",
    "password": "password123"
}
```

**Response:** Akan dapat `token`, copy token ini!

### 3. Get Dashboard (dengan Auth)
**GET:** `http://localhost/2521-learning-api/api/student/dashboard.php`

**Headers:**
```
Authorization: Bearer {paste_token_disini}
```

---

## 🐛 Troubleshooting

### ❌ Error: Apache tidak bisa start
**Solusi:**
- Port 80 sudah dipakai aplikasi lain (Skype, IIS, dll)
- Ubah port Apache di config atau close aplikasi yang pakai port 80

### ❌ Error: MySQL tidak bisa start
**Solusi:**
- Port 3306 sudah dipakai
- Pastikan tidak ada MySQL lain yang running

### ❌ Error: CORS blocked
**Solusi:**
- Pastikan file `.htaccess` ada di folder `2521-learning-api`
- Enable mod_headers di Apache config

### ❌ Error: Database connection failed
**Solusi:**
- Cek MySQL sudah running di XAMPP/WAMP
- Cek username/password di `config/database.php`
- Pastikan database `2521_learning` sudah dibuat

### ❌ Error: 404 Not Found (API)
**Solusi:**
- Pastikan folder backend di `htdocs` atau `www`
- Nama folder harus `2521-learning-api`
- Cek URL di browser: http://localhost/2521-learning-api/

### ❌ Frontend tidak connect ke backend
**Solusi:**
- Buka `src/services/api.ts`
- Pastikan `API_BASE_URL` sudah benar
- Cek console browser untuk error detail

---

## 🚀 Deploy ke Production

### Backend (PHP Hosting):
1. Upload folder `backend` ke hosting
2. Import `database.sql` ke MySQL hosting
3. Update `config/database.php` dengan kredensial hosting
4. Pastikan HTTPS enabled

### Frontend (Vercel/Netlify):
1. Build frontend: `npm run build`
2. Deploy ke Vercel atau Netlify
3. Update `API_BASE_URL` dengan URL production backend
4. Set environment variables jika perlu

---

## 📚 Dokumentasi API Lengkap

Lihat file: `backend/README.md` untuk dokumentasi API lengkap.

---

## 💡 Tips

1. **Development:** Gunakan XAMPP/WAMP di localhost
2. **Testing:** Gunakan Postman untuk test API
3. **Production:** Gunakan HTTPS untuk keamanan
4. **Security:** Ganti semua default password
5. **Backup:** Selalu backup database secara berkala

---

## 📞 Support

Jika ada masalah atau pertanyaan:
1. Cek troubleshooting section di atas
2. Cek console browser untuk error detail
3. Cek error log Apache/MySQL
4. Baca dokumentasi di `backend/README.md`

---

## ✅ Checklist Instalasi

- [ ] XAMPP/WAMP installed dan running
- [ ] Database `2521_learning` sudah dibuat
- [ ] File `database.sql` sudah di-import
- [ ] Folder backend sudah di copy ke `htdocs/www`
- [ ] Folder backend sudah di-rename jadi `2521-learning-api`
- [ ] File `config/database.php` sudah dikonfigurasi
- [ ] Backend test berhasil (akses URL login.php tidak error)
- [ ] Frontend dependencies sudah di-install (`npm install`)
- [ ] `API_BASE_URL` di frontend sudah dikonfigurasi
- [ ] Development server running (`npm run dev`)
- [ ] Bisa login dengan akun demo ✅

---

🎉 **Selamat! Project Queez sudah siap digunakan!**

Enjoy learning with gamification! 🎮📚
