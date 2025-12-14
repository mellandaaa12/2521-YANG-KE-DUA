-- ============================================
-- DISABLE RLS FOR ALL TABLES - SIMPLE FIX
-- File: DISABLE_RLS_NOW.sql
-- Last Updated: 25 November 2025
-- ============================================

-- Disable RLS untuk semua table
-- Ini akan mengatasi semua error RLS policy

-- 1. Disable RLS untuk table utama
ALTER TABLE IF EXISTS users DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS classes DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS class_students DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS materials DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS quizzes DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS questions DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS quiz_submissions DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS notes DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS todos DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS notifications DISABLE ROW LEVEL SECURITY;

-- 2. Drop semua policies yang ada (jika ada)
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT schemaname, tablename, policyname 
        FROM pg_policies 
        WHERE schemaname = 'public'
    ) LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
    END LOOP;
END $$;

-- 3. Verify - Check RLS status
SELECT 
    tablename,
    CASE 
        WHEN rowsecurity = true THEN '❌ ENABLED (Masih ada masalah)'
        ELSE '✅ DISABLED (Fixed!)'
    END as rls_status
FROM pg_tables
WHERE schemaname = 'public'
    AND tablename IN ('users', 'classes', 'class_students', 'materials', 'quizzes', 'questions', 'quiz_submissions', 'notes', 'todos', 'notifications')
ORDER BY tablename;

-- Selesai! Sekarang semua table tidak memiliki RLS restriction
-- Anda bisa create material, quiz, dll tanpa error RLS policy
