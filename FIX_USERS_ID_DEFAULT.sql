-- Fix users table id column to have default value
-- This prevents "null value in column id" error during registration

ALTER TABLE public.users
ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;

-- Verify the change
SELECT column_name, data_type, column_default, is_nullable
FROM information_schema.columns
WHERE table_name = 'users' AND table_schema = 'public' AND column_name = 'id';
