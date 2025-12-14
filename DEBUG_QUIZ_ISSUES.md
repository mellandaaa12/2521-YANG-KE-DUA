# 🔍 DEBUG GUIDE - Quiz Detail & Edit Issues

## 📋 **MASALAH YANG DILAPORKAN**

1. **Halaman Detail Soal**: Soal yang dibuat guru tidak muncul
2. **Halaman Edit Quiz**: Detail quiz sudah sesuai tapi soal-soal belum muncul

---

## 🧪 **TESTING STEPS**

### **1. Login sebagai Guru**
```
Email: guru@queez.com
Password: password123
```

### **2. Buka Halaman Detail Quiz**
```
1. Klik "My Class" di sidebar
2. Pilih salah satu kelas (misal: Kelas 10 IPA)
3. Scroll ke bagian Quiz
4. Klik tombol "Detail" pada salah satu quiz
```

### **3. Check Console Logs (F12 → Console)**
Cari log berikut di console browser:
```
📝 Loading quiz detail: [quiz-id]
✅ Quiz loaded: { ... }
✅ Class loaded: { ... }
🔍 DEBUG Questions from DB: [ ... ]
🔍 DEBUG Questions length: [number]
🔍 DEBUG Formatted Quiz: { ... }
🔍 DEBUG Formatted Questions: [ ... ]
```

**❓ PERTANYAAN:**
- Apakah `DEBUG Questions from DB` berisi array kosong `[]` atau ada data?
- Apakah `DEBUG Questions length` menampilkan 0 atau ada angka (misal: 5)?
- Apakah `DEBUG Formatted Questions` berisi array kosong atau ada data?

### **4. Test Edit Quiz**
```
1. Dari halaman detail quiz, klik tombol "✏️ Edit Quiz"
2. Halaman edit quiz akan terbuka
```

### **5. Check Console Logs untuk Edit**
Cari log berikut:
```
📝 Loading quiz for edit: [quiz-id]
✅ Quiz loaded for edit: { ... }
🔍 DEBUG Questions from DB: [ ... ]
🔍 DEBUG Questions length: [number]
🔍 DEBUG Formatted Quiz: { ... }
🔍 DEBUG Formatted Questions: [ ... ]
```

**❓ PERTANYAAN:**
- Sama seperti di atas, apakah questions array kosong atau ada data?

---

## 🔎 **EXPECTED BEHAVIOR**

### **Detail Quiz:**
- Tab "Soal" harus menampilkan semua soal dengan format:
  ```
  Soal 1
  [Pertanyaan]
  A. [Pilihan A]
  B. [Pilihan B] ✓ Jawaban Benar
  C. [Pilihan C]
  D. [Pilihan D]
  ```

### **Edit Quiz:**
- Form harus terisi dengan:
  - Judul quiz
  - Deskripsi
  - Waktu (menit)
  - Soal-soal dalam format editable

---

## 🐛 **POSSIBLE ROOT CAUSES**

### **Jika questions array KOSONG:**
1. Quiz di database tidak punya questions
2. Mapping `mapQuestionFromDB` bermasalah
3. Query ke table `questions` gagal

### **Jika questions ada di DB tapi tidak muncul di UI:**
1. Rendering issue di component
2. State tidak terupdate
3. Questions.length = 0 atau undefined

---

## 📸 **INFO YANG DIBUTUHKAN**

Tolong screenshot atau copy-paste:

1. **Console logs** (semua yang dimulai dengan 📝, ✅, atau 🔍)
2. **Network tab** → Request ke Supabase → Response body
3. **State di React DevTools** → Component state `quiz.questions`

---

## ✅ **FIX YANG SUDAH DILAKUKAN**

### **File: `/pages/TeacherQuizDetail.tsx`**
- ✅ Import `syncGetSubmissionsByQuiz` dan `syncGetUserById`
- ✅ Load submissions dari Supabase (bukan localStorage)
- ✅ Load user data dari Supabase
- ✅ Added debug console logs
- ✅ Mapping questions: `questionText` → `question_text`

### **File: `/pages/TeacherEditQuiz.tsx`**
- ✅ Import `syncGetQuizById` dan `syncUpdateQuiz`
- ✅ Load quiz dari Supabase (bukan mock data)
- ✅ Save quiz ke Supabase dengan proper mapping
- ✅ Added debug console logs
- ✅ Mapping questions back and forth

---

## 🎯 **NEXT STEPS**

1. **Jalankan test steps di atas**
2. **Check console logs** (paling penting!)
3. **Screenshot hasil console**
4. **Report back dengan info:**
   - Apakah questions length = 0?
   - Apakah questions array ada data?
   - Screenshot console logs

---

## 💡 **QUICK DEBUG**

Buka browser console (F12) dan run:
```javascript
// Check localStorage quiz
const quizzes = JSON.parse(localStorage.getItem('queez_quizzes') || '[]');
console.log('Quizzes in localStorage:', quizzes);
console.log('First quiz questions:', quizzes[0]?.questions);
```

Jika quiz di localStorage punya questions, berarti masalah ada di load dari Supabase.
Jika quiz di localStorage juga kosong, berarti quiz belum dibuat dengan benar.
