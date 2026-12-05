-- Migration 0029: Portfolio theme design fields
-- Extends portfolios.theme_settings with animation, gradient, and
-- glassmorphism options used by the Design tab in the portfolio builder.

-- 1. New default that includes the design controls.
ALTER TABLE public.portfolios
  ALTER COLUMN theme_settings SET DEFAULT
    '{"mode":"dark","accent_color":"#F97316","layout":"single","animation":"none","gradient_enabled":false,"gradient_start":"#1e293b","gradient_end":"#0f172a","glass_intensity":0}'::jsonb;

-- 2. Backfill existing rows without overwriting any saved values.
UPDATE public.portfolios
SET theme_settings =
  '{"mode":"dark","accent_color":"#F97316","layout":"single","animation":"none","gradient_enabled":false,"gradient_start":"#1e293b","gradient_end":"#0f172a","glass_intensity":0}'::jsonb
  || COALESCE(theme_settings, '{}'::jsonb)
WHERE theme_settings IS NULL
   OR NOT (theme_settings ? 'animation')
   OR NOT (theme_settings ? 'gradient_enabled')
   OR NOT (theme_settings ? 'gradient_start')
   OR NOT (theme_settings ? 'gradient_end')
   OR NOT (theme_settings ? 'glass_intensity');

-- 3. Validate the animation style when present.
ALTER TABLE public.portfolios
  DROP CONSTRAINT IF EXISTS portfolios_theme_settings_animation_check;
ALTER TABLE public.portfolios
  ADD CONSTRAINT portfolios_theme_settings_animation_check
  CHECK (
    (theme_settings->>'animation') IS NULL
      OR (theme_settings->>'animation') IN ('none', 'fade', 'slide-up', 'glow-pulse')
  );

-- 4. Keep glass intensity within the 0-100 range.
ALTER TABLE public.portfolios
  DROP CONSTRAINT IF EXISTS portfolios_theme_settings_glass_check;
ALTER TABLE public.portfolios
  ADD CONSTRAINT portfolios_theme_settings_glass_check
  CHECK (
    (theme_settings->>'glass_intensity') IS NULL
      OR (
        (theme_settings->>'glass_intensity') ~ '^[0-9]+(\.[0-9]+)?$'
        AND (theme_settings->>'glass_intensity')::numeric BETWEEN 0 AND 100
      )
  );

NOTIFY pgrst, 'reload schema';
