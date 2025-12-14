-- ============================================
-- CREATE SUPABASE STORAGE BUCKET FOR FILES
-- File: CREATE_SUPABASE_STORAGE.sql
-- Last Updated: 25 November 2025
-- ============================================

-- 1. Create storage bucket untuk file materials (PDF, DOC, PPT, dll)
INSERT INTO storage.buckets (id, name, public)
VALUES ('files', 'files', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Set policy untuk allow all operations (untuk development)
-- IMPORTANT: Untuk production, gunakan policy yang lebih ketat

-- Delete existing policies first
DROP POLICY IF EXISTS "files_select_all" ON storage.objects;
DROP POLICY IF EXISTS "files_insert_all" ON storage.objects;
DROP POLICY IF EXISTS "files_update_all" ON storage.objects;
DROP POLICY IF EXISTS "files_delete_all" ON storage.objects;

-- Allow SELECT (Download/View files)
CREATE POLICY "files_select_all" 
ON storage.objects FOR SELECT 
TO public
USING (bucket_id = 'files');

-- Allow INSERT (Upload files)
CREATE POLICY "files_insert_all" 
ON storage.objects FOR INSERT 
TO public
WITH CHECK (bucket_id = 'files');

-- Allow UPDATE (Replace files)
CREATE POLICY "files_update_all" 
ON storage.objects FOR UPDATE 
TO public
USING (bucket_id = 'files');

-- Allow DELETE (Remove files)
CREATE POLICY "files_delete_all" 
ON storage.objects FOR DELETE 
TO public
USING (bucket_id = 'files');

-- 3. Verify bucket created
SELECT * FROM storage.buckets WHERE id = 'files';

-- Done! Sekarang Anda bisa upload files ke bucket 'files'
