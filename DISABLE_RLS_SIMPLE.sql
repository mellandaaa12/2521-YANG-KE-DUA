-- ============================================
-- DISABLE RLS - SOLUSI PALING CEPAT (5 DETIK!)
-- ============================================
-- 
-- Jika Anda tidak mau ribet dengan RLS policies,
-- gunakan script ini untuk DISABLE RLS sepenuhnya
-- 
-- CARA PAKAI:
-- 1. Buka Supabase Dashboard → SQL Editor
-- 2. Copy paste script ini
-- 3. Klik "Run"
-- 4. SELESAI! ✅
-- 
-- ============================================

-- Disable RLS untuk semua table
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE classes DISABLE ROW LEVEL SECURITY;
ALTER TABLE class_students DISABLE ROW LEVEL SECURITY;
ALTER TABLE materials DISABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes DISABLE ROW LEVEL SECURITY;
ALTER TABLE questions DISABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_submissions DISABLE ROW LEVEL SECURITY;
ALTER TABLE notes DISABLE ROW LEVEL SECURITY;
ALTER TABLE todos DISABLE ROW LEVEL SECURITY;
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;

-- Verify (should all show 'f' for false)
SELECT 
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;

-- ============================================
-- DONE! ✅
-- ============================================
-- 
-- Sekarang SEMUA operasi database akan berhasil!
-- - Create material ✅
-- - Create quiz ✅
-- - Update data ✅
-- - Delete data ✅
-- 
-- CATATAN:
-- - Cocok untuk DEVELOPMENT/TESTING
-- - Untuk PRODUCTION, sebaiknya enable RLS dengan policies yang proper
-- - Jika ingin enable RLS lagi, run script: /FIX_RLS_POLICIES_NOW.sql
-- 
-- ============================================
