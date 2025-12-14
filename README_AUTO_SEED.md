# ✅ AUTO-SEED PostgreSQL - Data Langsung Masuk ke Table Editor

## 🎯 Perubahan Penting

Sistem sekarang **OTOMATIS menyimpan data ke tabel PostgreSQL** yang sudah Anda import via SQL migration!

### ✨ Apa yang Berubah?

**SEBELUM:**
- ❌ Data disimpan di KV Store (`kv_store_4f5152ab`)
- ❌ Tidak muncul di Table Editor
- ❌ Perlu manual trigger

**SEKARANG:**
- ✅ Data **langsung tersimpan** di tabel PostgreSQL (`users`, `teachers`, `students`, dll)
- ✅ **Langsung muncul** di Table Editor Supabase
- ✅ **Otomatis berjalan** saat aplikasi pertama kali dijalankan
- ✅ Tidak perlu klik tombol apapun!

---

## 🚀 Cara Kerja Auto-Seed

### 1. **Trigger Otomatis**

Akun default akan **otomatis dibuat** saat:
- ✅ Aplikasi pertama kali dijalankan
- ✅ Server endpoint pertama kali diakses
- ✅ API `/auth/login` atau `/auth/register` dipanggil

### 2. **Check Before Seed**

```typescript
// Server otomatis cek apakah akun guru sudah ada
const teacher = await db.getUserByEmail('guru@queez.com');

if (!teacher) {
  // Belum ada → Buat akun default otomatis
  await seedPostgresData();
} else {
  // Sudah ada → Skip seed
  console.log('✅ Default accounts already exist');
}
```

### 3. **Data Langsung Masuk ke PostgreSQL**

Saat seed berjalan, data langsung tersimpan ke:

| Tabel | Data yang Dibuat |
|-------|------------------|
| **users** | 2 rows (1 guru, 1 murid) |
| **teachers** | 1 row (data profil guru) |
| **students** | 1 row (data profil murid) |
| **courses** | 2 rows (Kimia Dasar, Kimia Organik) |
| **quizzes** | 3 rows (3 quiz) |
| **quiz_questions** | 5+ rows (soal-soal quiz) |
| **assignments** | 2 rows (tugas) |
| **course_enrollments** | 2 rows (murid enrolled ke 2 course) |

---

## 📍 Cara Verifikasi Data Sudah Masuk

### **Langkah 1: Cek Supabase Auth**

1. Buka **Supabase Dashboard**
2. Pilih project Queez
3. Klik **Authentication** → **Users**
4. Harus ada 2 users:
   - ✅ `guru@queez.com`
   - ✅ `murid@queez.com`

### **Langkah 2: Cek Table Editor**

1. Klik **Table Editor**
2. Pilih tabel **`users`**
3. Harus ada **2 rows**: Guru Queez & Murid Queez
4. Pilih tabel **`teachers`** → Harus ada 1 row
5. Pilih tabel **`students`** → Harus ada 1 row
6. Pilih tabel **`courses`** → Harus ada 2 rows
7. Pilih tabel **`quizzes`** → Harus ada 3 rows

### **Langkah 3: Test Login**

```
Email: guru@queez.com
Password: queez2521

Email: murid@queez.com
Password: queez2521
```

---

## 🔐 Akun Default yang Dibuat

### 👨‍🏫 **Akun Guru (Teacher)**

```json
{
  "id": "[auto-generated-uuid]",
  "name": "Guru Queez",
  "email": "guru@queez.com",
  "password": "queez2521",
  "role": "teacher",
  "institution": "SMA Negeri 1 Jakarta",
  "subject": "Kimia",
  "phone": "081234567890"
}
```

**Data Tambahan di tabel `teachers`:**
- Bio: "Guru default Queez Learning Platform"
- School Name: "SMA Negeri 1 Jakarta"
- Total Students: 0 (auto-update saat ada enrollment)

---

### 👨‍🎓 **Akun Murid (Student)**

```json
{
  "id": "[auto-generated-uuid]",
  "name": "Murid Queez",
  "email": "murid@queez.com",
  "password": "queez2521",
  "role": "student",
  "institution": "SMA Negeri 1 Jakarta",
  "level": "X"
}
```

**Data Tambahan di tabel `students`:**
- Total Points: 0
- Level: 1
- Enrolled Courses: 2 (Kimia Dasar & Kimia Organik)

---

## 📚 Data Course & Quiz

### **Courses (2 courses)**

1. **Kimia Dasar** (KIM001)
   - Deskripsi: Konsep dasar kimia
   - Teacher: Guru Queez
   - Status: Active

2. **Kimia Organik** (KIM002)
   - Deskripsi: Senyawa karbon
   - Teacher: Guru Queez
   - Status: Active

### **Quizzes (3 quizzes)**

1. **Quiz Kimia Dasar - Atom dan Molekul**
   - Course: Kimia Dasar
   - Time Limit: 30 menit
   - Total Questions: 5
   - Questions: ✅ Sudah terisi

2. **Quiz Kimia Dasar - Tabel Periodik**
   - Course: Kimia Dasar
   - Time Limit: 25 menit
   - Total Questions: 5

3. **Quiz Kimia Organik - Hidrokarbon**
   - Course: Kimia Organik
   - Time Limit: 40 menit
   - Total Questions: 5

### **Assignments (2 assignments)**

1. Laporan Praktikum - Reaksi Kimia (Due: Besok)
2. Essay - Senyawa Organik (Due: Minggu depan)

---

## 🛠️ Arsitektur Backend

### **File Structure:**

```
/supabase/functions/server/
├── index.tsx              # Main server (auto-seed trigger)
├── database-postgres.tsx  # PostgreSQL database functions
└── seed-postgres.tsx      # Seed data function
```

### **Database Layer:**

```typescript
// database-postgres.tsx
export async function getUserByEmail(email: string)
export async function createUser(userData)
export async function createTeacher(teacherData)
export async function createStudent(studentData)
export async function createCourse(courseData)
export async function createQuiz(quizData)
// ... dll
```

### **Auto-Seed Logic:**

```typescript
// index.tsx
let seeded = false;

async function ensureDemoData() {
  if (!seeded) {
    const teacher = await db.getUserByEmail('guru@queez.com');
    
    if (!teacher) {
      console.log('🌱 Setting up default accounts...');
      await seedPostgresData();
    }
    
    seeded = true;
  }
}

// Dipanggil di setiap endpoint auth
app.post('/make-server-4f5152ab/auth/login', async (c) => {
  await ensureDemoData(); // <-- Auto-seed trigger
  // ... login logic
});
```

---

## ⚙️ Manual Trigger (Jika Diperlukan)

Jika auto-seed tidak berjalan, Anda bisa trigger manual:

### **Metode 1: API Endpoint**

```bash
POST https://[project-id].supabase.co/functions/v1/make-server-4f5152ab/force-seed
Authorization: Bearer [anon-key]
```

### **Metode 2: Halaman /check-accounts**

1. Buka `https://your-app.com/check-accounts`
2. Klik tombol **"🗄️ Buat Akun di PostgreSQL Tables"**
3. Tunggu beberapa detik
4. Check Table Editor

---

## 🔄 Reset & Re-Seed

Jika ingin reset dan buat ulang semua data:

### **Langkah 1: Hapus Auth Users**

1. Supabase Dashboard → Authentication → Users
2. Hapus `guru@queez.com` dan `murid@queez.com`

### **Langkah 2: Hapus Data di Tables**

```sql
-- Run di SQL Editor
DELETE FROM quiz_submissions;
DELETE FROM quiz_questions;
DELETE FROM quizzes;
DELETE FROM assignments;
DELETE FROM course_enrollments;
DELETE FROM courses;
DELETE FROM students;
DELETE FROM teachers;
DELETE FROM users;
```

### **Langkah 3: Trigger Re-Seed**

- Refresh aplikasi, atau
- Panggil endpoint `/force-seed`, atau
- Buka halaman login

Data akan otomatis dibuat ulang! ✅

---

## 🐛 Troubleshooting

### **❓ Data tidak muncul di Table Editor?**

**Cek:**
1. Server sudah running? (`/health` endpoint)
2. Auth users sudah ada? (Authentication → Users)
3. Console logs di Supabase Functions

**Solusi:**
- Panggil manual `/force-seed`
- Check error logs di Functions

---

### **❓ Login gagal padahal akun sudah ada?**

**Cek:**
1. Tabel `users` ada data?
2. Email & password benar?
3. Token Supabase valid?

**Solusi:**
- Reset password via Supabase Auth
- Re-seed dengan hapus user dulu

---

### **❓ Quiz questions tidak muncul?**

**Cek:**
1. Tabel `quizzes` ada data?
2. Tabel `quiz_questions` ada data?
3. `quiz_id` di questions match dengan `id` di quizzes?

**Solusi:**
- Re-run seed
- Check foreign key constraints

---

## 📊 Monitoring & Logs

### **Server Logs:**

```
🌱 Setting up default accounts...
👨‍🏫 Creating default teacher account...
✅ Teacher account created in PostgreSQL
   Email: guru@queez.com
   Password: queez2521
📚 Creating default courses...
✅ Default courses created
📝 Creating default quizzes...
✅ Default quizzes created
...
✨ Default accounts setup completed!
```

### **Console Check:**

```typescript
// Di browser console atau server logs
console.log('Seed status:', seeded);
console.log('Teacher exists:', !!teacher);
```

---

## 💡 Best Practices

1. ✅ **Jangan ubah email default** (`guru@queez.com`, `murid@queez.com`) karena digunakan untuk check seed
2. ✅ **Ganti password** untuk production
3. ✅ **Backup database** sebelum re-seed
4. ✅ **Monitor logs** untuk ensure seed berhasil
5. ✅ **Test login** setelah deploy pertama kali

---

## 🎉 Kesimpulan

Sistem sekarang **FULL OTOMATIS**:
- ✅ Auto-seed ke PostgreSQL tables
- ✅ Data langsung muncul di Table Editor
- ✅ No manual steps required
- ✅ Production-ready

**Data akan langsung tersedia saat aplikasi pertama kali dijalankan!** 🚀

---

**Happy Learning! 🎓✨**
