-- Migration 0025: Avatars & Covers public storage
-- Creates the `avatars` and `covers` buckets as public so profile
-- images stored in profiles.avatar_url / profiles.cover_url render
-- on public pages (vault, portfolio, dashboard, directory).

-- 1. Public buckets
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('covers', 'covers', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Anonymous users can read avatars and covers
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Public read avatars and covers'
  ) THEN
    CREATE POLICY "Public read avatars and covers"
      ON storage.objects FOR SELECT
      TO anon, authenticated
      USING (bucket_id IN ('avatars', 'covers'));
  END IF;
END
$$;

-- 3. Authenticated users upload to their own folders
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Users upload own avatars and covers'
  ) THEN
    CREATE POLICY "Users upload own avatars and covers"
      ON storage.objects FOR INSERT
      TO authenticated
      WITH CHECK (
        bucket_id IN ('avatars', 'covers')
        AND (storage.foldername(name))[1] = auth.uid()::text
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Users update own avatars and covers'
  ) THEN
    CREATE POLICY "Users update own avatars and covers"
      ON storage.objects FOR UPDATE
      TO authenticated
      USING (
        bucket_id IN ('avatars', 'covers')
        AND (storage.foldername(name))[1] = auth.uid()::text
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Users delete own avatars and covers'
  ) THEN
    CREATE POLICY "Users delete own avatars and covers"
      ON storage.objects FOR DELETE
      TO authenticated
      USING (
        bucket_id IN ('avatars', 'covers')
        AND (storage.foldername(name))[1] = auth.uid()::text
      );
  END IF;
END
$$;

NOTIFY pgrst, 'reload schema';
