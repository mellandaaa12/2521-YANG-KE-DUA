# ⚡ QUICK FIX - RLS ERROR (5 DETIK!)

## Error:
```
new row violates row-level security policy for table "materials"
```

---

## ✅ SOLUSI TERCEPAT (PILIH SALAH SATU)

### 🔥 CARA 1: DISABLE RLS (5 DETIK)
**Untuk:** Development/Testing

```
1. Buka Supabase → SQL Editor
2. Copy file: /DISABLE_RLS_SIMPLE.sql
3. Paste & Run
4. SELESAI! ✅
```

---

### 🛡️ CARA 2: FIX RLS (30 DETIK)
**Untuk:** Production (Recommended)

```
1. Buka Supabase → SQL Editor
2. Copy file: /FIX_RLS_POLICIES_NOW.sql
3. Paste & Run
4. SELESAI! ✅
```

---

## 🧪 TEST

Setelah run salah satu script:

1. **Login sebagai Guru**
2. **Create Material** → ✅ Harusnya berhasil
3. **Create Quiz** → ✅ Harusnya berhasil
4. **Check Supabase Table Editor** → ✅ Data ada

---

## 📖 DOKUMENTASI LENGKAP

- **Quick Start:** `/START_HERE_FIX_RLS.md`
- **Complete Guide:** `/FIX_ERROR_RLS_COMPLETE.md`
- **SQL Script 1:** `/DISABLE_RLS_SIMPLE.sql`
- **SQL Script 2:** `/FIX_RLS_POLICIES_NOW.sql`

---

## 💡 REKOMENDASI

| Situasi | Pilihan |
|---------|---------|
| Testing | CARA 1 |
| Production | CARA 2 |
| Bingung | CARA 1 (paling cepat) |

---

**Status:** ✅ READY  
**Time:** 5-30 detik  
**Difficulty:** ⭐ MUDAH
