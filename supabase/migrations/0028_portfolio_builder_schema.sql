-- Migration 0028: Portfolio builder schema
-- Expands public.portfolios for the comprehensive portfolio builder:
-- contact links, about text, structured projects/experience, tools, and
-- theme settings. Idempotent so it is safe to re-run.

-- 1. Ensure the template selector still exists (0003 introduced it).
ALTER TABLE public.portfolios
  ADD COLUMN IF NOT EXISTS selected_template TEXT NOT NULL DEFAULT 'minimal';

ALTER TABLE public.portfolios
  DROP CONSTRAINT IF EXISTS portfolios_selected_template_check;
ALTER TABLE public.portfolios
  ADD CONSTRAINT portfolios_selected_template_check
  CHECK (selected_template IN ('minimal', 'developer', 'creative'));

-- 2. Contact links: { email, linkedin, github, twitter, website }
ALTER TABLE public.portfolios
  ADD COLUMN IF NOT EXISTS contact_links JSONB NOT NULL DEFAULT
    '{"email":"","linkedin":"","github":"","twitter":"","website":""}'::jsonb;

-- 3. About section
ALTER TABLE public.portfolios
  ADD COLUMN IF NOT EXISTS about_me TEXT NOT NULL DEFAULT '';

-- 4. Convert projects from a single JSONB value to an array of JSONB objects.
--    Each element: { title, description, tech_stack, github_url, live_url, image_url }
DO $$
DECLARE
  projects_type TEXT;
BEGIN
  SELECT data_type
    INTO projects_type
    FROM information_schema.columns
   WHERE table_schema = 'public'
     AND table_name = 'portfolios'
     AND column_name = 'projects';

  IF projects_type = 'jsonb' THEN
    ALTER TABLE public.portfolios
      ADD COLUMN IF NOT EXISTS projects_arr JSONB[];

    UPDATE public.portfolios
       SET projects_arr = CASE
             WHEN projects IS NULL THEN '{}'::jsonb[]
             WHEN jsonb_typeof(projects) = 'array' THEN (
               SELECT COALESCE(array_agg(project), '{}'::jsonb[])
                 FROM jsonb_array_elements(projects) AS t(project)
             )
             ELSE ARRAY[projects]
           END;

    ALTER TABLE public.portfolios DROP COLUMN projects;
    ALTER TABLE public.portfolios RENAME COLUMN projects_arr TO projects;
  END IF;
END $$;

ALTER TABLE public.portfolios
  ALTER COLUMN projects SET DEFAULT '{}'::jsonb[];

-- 5. Experience: array of { company, role, dates, bullets }
ALTER TABLE public.portfolios
  ADD COLUMN IF NOT EXISTS experience JSONB[] NOT NULL DEFAULT '{}'::jsonb[];

-- 6. Tools / technologies
ALTER TABLE public.portfolios
  ADD COLUMN IF NOT EXISTS tools TEXT[] NOT NULL DEFAULT '{}'::text[];

-- 7. Theme settings: { mode, accent_color, layout }
ALTER TABLE public.portfolios
  ADD COLUMN IF NOT EXISTS theme_settings JSONB NOT NULL DEFAULT
    '{"mode":"dark","accent_color":"#F97316","layout":"single"}'::jsonb;

ALTER TABLE public.portfolios
  DROP CONSTRAINT IF EXISTS portfolios_theme_settings_check;
ALTER TABLE public.portfolios
  ADD CONSTRAINT portfolios_theme_settings_check
  CHECK (
    (theme_settings->>'mode') IS NULL
      OR (theme_settings->>'mode') IN ('dark', 'light')
  )
  AND (
    (theme_settings->>'layout') IS NULL
      OR (theme_settings->>'layout') IN ('single', 'multi')
  );

NOTIFY pgrst, 'reload schema';
