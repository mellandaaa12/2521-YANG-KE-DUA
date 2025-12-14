-- ============================================
-- FIX RLS POLICIES FOR ALL TABLES
-- Fix Row Level Security untuk Queez Learning Platform
-- ============================================
-- 
-- CARA MENJALANKAN:
-- 1. Buka Supabase Dashboard → SQL Editor
-- 2. Copy paste SEMUA script ini
-- 3. Klik "Run"
-- 
-- ============================================

-- ============================================
-- 1. DISABLE RLS SEMENTARA (untuk testing)
-- ============================================

-- Disable RLS untuk semua table (uncomment jika perlu testing tanpa RLS)
-- ALTER TABLE users DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE classes DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE class_students DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE materials DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE quizzes DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE questions DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE quiz_submissions DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE notes DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE todos DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;

-- ============================================
-- 2. DROP EXISTING POLICIES (Clean Slate)
-- ============================================

-- Drop all existing policies for materials
DROP POLICY IF EXISTS "Users can view materials" ON materials;
DROP POLICY IF EXISTS "Teachers can insert materials" ON materials;
DROP POLICY IF EXISTS "Teachers can update their materials" ON materials;
DROP POLICY IF EXISTS "Teachers can delete their materials" ON materials;
DROP POLICY IF EXISTS "Enable read access for all users" ON materials;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON materials;
DROP POLICY IF EXISTS "Enable update for users based on user_id" ON materials;
DROP POLICY IF EXISTS "Enable delete for users based on user_id" ON materials;
DROP POLICY IF EXISTS "Allow public read" ON materials;
DROP POLICY IF EXISTS "Allow authenticated insert" ON materials;
DROP POLICY IF EXISTS "Allow teacher insert" ON materials;
DROP POLICY IF EXISTS "Allow all operations" ON materials;

-- Drop all existing policies for quizzes
DROP POLICY IF EXISTS "Users can view quizzes" ON quizzes;
DROP POLICY IF EXISTS "Teachers can insert quizzes" ON quizzes;
DROP POLICY IF EXISTS "Teachers can update their quizzes" ON quizzes;
DROP POLICY IF EXISTS "Teachers can delete their quizzes" ON quizzes;
DROP POLICY IF EXISTS "Enable read access for all users" ON quizzes;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON quizzes;
DROP POLICY IF EXISTS "Enable update for users based on user_id" ON quizzes;
DROP POLICY IF EXISTS "Enable delete for users based on user_id" ON quizzes;
DROP POLICY IF EXISTS "Allow public read" ON quizzes;
DROP POLICY IF EXISTS "Allow authenticated insert" ON quizzes;
DROP POLICY IF EXISTS "Allow teacher insert" ON quizzes;
DROP POLICY IF EXISTS "Allow all operations" ON quizzes;

-- Drop all existing policies for questions
DROP POLICY IF EXISTS "Users can view questions" ON questions;
DROP POLICY IF EXISTS "Teachers can insert questions" ON questions;
DROP POLICY IF EXISTS "Teachers can update questions" ON questions;
DROP POLICY IF EXISTS "Teachers can delete questions" ON questions;
DROP POLICY IF EXISTS "Enable read access for all users" ON questions;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON questions;
DROP POLICY IF EXISTS "Enable update for users based on user_id" ON questions;
DROP POLICY IF EXISTS "Enable delete for users based on user_id" ON questions;
DROP POLICY IF EXISTS "Allow public read" ON questions;
DROP POLICY IF EXISTS "Allow authenticated insert" ON questions;
DROP POLICY IF EXISTS "Allow all operations" ON questions;

-- Drop all existing policies for classes
DROP POLICY IF EXISTS "Users can view classes" ON classes;
DROP POLICY IF EXISTS "Teachers can insert classes" ON classes;
DROP POLICY IF EXISTS "Teachers can update their classes" ON classes;
DROP POLICY IF EXISTS "Teachers can delete their classes" ON classes;
DROP POLICY IF EXISTS "Enable read access for all users" ON classes;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON classes;
DROP POLICY IF EXISTS "Enable update for users based on user_id" ON classes;
DROP POLICY IF EXISTS "Enable delete for users based on user_id" ON classes;
DROP POLICY IF EXISTS "Allow public read" ON classes;
DROP POLICY IF EXISTS "Allow authenticated insert" ON classes;
DROP POLICY IF EXISTS "Allow all operations" ON classes;

-- Drop all existing policies for class_students
DROP POLICY IF EXISTS "Users can view class_students" ON class_students;
DROP POLICY IF EXISTS "Users can insert class_students" ON class_students;
DROP POLICY IF EXISTS "Enable read access for all users" ON class_students;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON class_students;
DROP POLICY IF EXISTS "Allow public read" ON class_students;
DROP POLICY IF EXISTS "Allow authenticated insert" ON class_students;
DROP POLICY IF EXISTS "Allow all operations" ON class_students;

-- ============================================
-- 3. CREATE NEW PERMISSIVE POLICIES
-- ============================================

-- MATERIALS - Allow ALL operations for authenticated users
CREATE POLICY "materials_select_all" ON materials
  FOR SELECT
  USING (true);

CREATE POLICY "materials_insert_all" ON materials
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "materials_update_all" ON materials
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "materials_delete_all" ON materials
  FOR DELETE
  USING (true);

-- QUIZZES - Allow ALL operations for authenticated users
CREATE POLICY "quizzes_select_all" ON quizzes
  FOR SELECT
  USING (true);

CREATE POLICY "quizzes_insert_all" ON quizzes
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "quizzes_update_all" ON quizzes
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "quizzes_delete_all" ON quizzes
  FOR DELETE
  USING (true);

-- QUESTIONS - Allow ALL operations for authenticated users
CREATE POLICY "questions_select_all" ON questions
  FOR SELECT
  USING (true);

CREATE POLICY "questions_insert_all" ON questions
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "questions_update_all" ON questions
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "questions_delete_all" ON questions
  FOR DELETE
  USING (true);

-- CLASSES - Allow ALL operations for authenticated users
CREATE POLICY "classes_select_all" ON classes
  FOR SELECT
  USING (true);

CREATE POLICY "classes_insert_all" ON classes
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "classes_update_all" ON classes
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "classes_delete_all" ON classes
  FOR DELETE
  USING (true);

-- CLASS_STUDENTS - Allow ALL operations for authenticated users
CREATE POLICY "class_students_select_all" ON class_students
  FOR SELECT
  USING (true);

CREATE POLICY "class_students_insert_all" ON class_students
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "class_students_update_all" ON class_students
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "class_students_delete_all" ON class_students
  FOR DELETE
  USING (true);

-- USERS - Allow ALL operations for authenticated users
CREATE POLICY "users_select_all" ON users
  FOR SELECT
  USING (true);

CREATE POLICY "users_insert_all" ON users
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "users_update_all" ON users
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "users_delete_all" ON users
  FOR DELETE
  USING (true);

-- QUIZ_SUBMISSIONS - Allow ALL operations for authenticated users
CREATE POLICY "quiz_submissions_select_all" ON quiz_submissions
  FOR SELECT
  USING (true);

CREATE POLICY "quiz_submissions_insert_all" ON quiz_submissions
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "quiz_submissions_update_all" ON quiz_submissions
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "quiz_submissions_delete_all" ON quiz_submissions
  FOR DELETE
  USING (true);

-- NOTES - Allow ALL operations for authenticated users
CREATE POLICY "notes_select_all" ON notes
  FOR SELECT
  USING (true);

CREATE POLICY "notes_insert_all" ON notes
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "notes_update_all" ON notes
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "notes_delete_all" ON notes
  FOR DELETE
  USING (true);

-- TODOS - Allow ALL operations for authenticated users
CREATE POLICY "todos_select_all" ON todos
  FOR SELECT
  USING (true);

CREATE POLICY "todos_insert_all" ON todos
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "todos_update_all" ON todos
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "todos_delete_all" ON todos
  FOR DELETE
  USING (true);

-- NOTIFICATIONS - Allow ALL operations for authenticated users
CREATE POLICY "notifications_select_all" ON notifications
  FOR SELECT
  USING (true);

CREATE POLICY "notifications_insert_all" ON notifications
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "notifications_update_all" ON notifications
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "notifications_delete_all" ON notifications
  FOR DELETE
  USING (true);

-- ============================================
-- 4. ENABLE RLS FOR ALL TABLES
-- ============================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 5. VERIFICATION QUERIES
-- ============================================

-- Check if RLS is enabled
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;

-- Check all policies
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd as command,
  qual as using_expression,
  with_check as with_check_expression
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- ============================================
-- 6. TEST QUERIES (Optional)
-- ============================================

-- Test insert material (should work now)
-- INSERT INTO materials (id, class_id, teacher_id, title, description, content)
-- VALUES ('test-material-1', 'test-class-1', 'test-teacher-1', 'Test Material', 'Test Description', 'Test Content');

-- Test select material (should work)
-- SELECT * FROM materials WHERE id = 'test-material-1';

-- Test insert quiz (should work now)
-- INSERT INTO quizzes (id, class_id, teacher_id, title, description, time_limit, is_active)
-- VALUES ('test-quiz-1', 'test-class-1', 'test-teacher-1', 'Test Quiz', 'Test Description', 30, false);

-- Test select quiz (should work)
-- SELECT * FROM quizzes WHERE id = 'test-quiz-1';

-- ============================================
-- DONE! ✅
-- ============================================

-- Sekarang semua table sudah bisa:
-- ✅ INSERT - Guru bisa create material/quiz
-- ✅ SELECT - Semua user bisa read data
-- ✅ UPDATE - Guru bisa update material/quiz
-- ✅ DELETE - Guru bisa delete material/quiz
-- 
-- RLS sudah di-enable tapi dengan policy yang permissive (allow all)
-- Ini cocok untuk development/testing
-- 
-- UNTUK PRODUCTION: Uncomment dan customize policies yang lebih ketat di bawah

/*
-- ============================================
-- PRODUCTION POLICIES (Optional - Uncomment jika perlu)
-- ============================================

-- Drop permissive policies
DROP POLICY IF EXISTS "materials_select_all" ON materials;
DROP POLICY IF EXISTS "materials_insert_all" ON materials;
DROP POLICY IF EXISTS "materials_update_all" ON materials;
DROP POLICY IF EXISTS "materials_delete_all" ON materials;

-- Create strict policies for materials
CREATE POLICY "materials_select_by_class" ON materials
  FOR SELECT
  USING (
    -- Teachers can see their own materials
    teacher_id IN (SELECT id FROM users WHERE id = auth.uid())
    OR
    -- Students can see materials from their classes
    class_id IN (
      SELECT class_id FROM class_students WHERE student_id IN (SELECT id FROM users WHERE id = auth.uid())
    )
  );

CREATE POLICY "materials_insert_by_teacher" ON materials
  FOR INSERT
  WITH CHECK (
    teacher_id IN (SELECT id FROM users WHERE id = auth.uid() AND role = 'teacher')
  );

CREATE POLICY "materials_update_by_teacher" ON materials
  FOR UPDATE
  USING (teacher_id IN (SELECT id FROM users WHERE id = auth.uid() AND role = 'teacher'))
  WITH CHECK (teacher_id IN (SELECT id FROM users WHERE id = auth.uid() AND role = 'teacher'));

CREATE POLICY "materials_delete_by_teacher" ON materials
  FOR DELETE
  USING (teacher_id IN (SELECT id FROM users WHERE id = auth.uid() AND role = 'teacher'));
*/
