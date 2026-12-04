-- Migration 0026: Cover Letters table
-- The AI assistant writes cover letter drafts to this table and the
-- /cover-letter page reads them back. One row per user (unique user_id)
-- so the upsert in the AI tools can use ON CONFLICT (user_id).

CREATE TABLE IF NOT EXISTS public.cover_letters (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null default '',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- One cover letter draft per user (required for upsert onConflict 'user_id').
-- IF NOT EXISTS makes this safe if the table was already created by the
-- generate-cover-letter API migrations in the live database.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'cover_letters_user_id_key'
      AND conrelid = 'public.cover_letters'::regclass
  ) THEN
    ALTER TABLE public.cover_letters
      ADD CONSTRAINT cover_letters_user_id_key UNIQUE (user_id);
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS cover_letters_user_id_idx ON public.cover_letters(user_id);

ALTER TABLE public.cover_letters ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own cover letters" ON public.cover_letters;
CREATE POLICY "Users manage own cover letters"
  ON public.cover_letters FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.cover_letters TO authenticated;

NOTIFY pgrst, 'reload schema';
