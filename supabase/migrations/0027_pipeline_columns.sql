-- Migration 0027: Pipeline bridge columns
-- Adds the job description and match score to job_applications so a
-- discovered lead keeps its payload for the CV Builder tailoring flow.

ALTER TABLE public.job_applications
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS match_score INTEGER;

-- Score is informational (0-100), never negative
ALTER TABLE public.job_applications
  DROP CONSTRAINT IF EXISTS job_applications_match_score_check;
ALTER TABLE public.job_applications
  ADD CONSTRAINT job_applications_match_score_check
  CHECK (match_score IS NULL OR (match_score >= 0 AND match_score <= 100));

NOTIFY pgrst, 'reload schema';
