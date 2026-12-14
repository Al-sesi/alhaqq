-- ============================================================================
-- School website — seed data (settings only; no invented content)
-- Run after schema.sql. Empty values fall back to src/config/school.ts.
-- Edit these later from Admin → Settings.
-- ============================================================================

insert into public.settings (key, value, public) values
  ('phones', '[]', true),
  ('whatsapp', '""', true),
  ('email', '""', true),
  ('hours', '""', true),
  ('colors', '{"primary": "#6e1a3d", "secondary": "#f7c8d6", "accent": "#b23a66"}', true),
  ('socials', '{"facebook": "", "instagram": "", "youtube": "", "twitter": ""}', true),
  ('portals', '{
      "payment": "",
      "classSites": {
        "nursery1": "",
        "nursery2": "",
        "basic1": "",
        "basic2": "",
        "basic3": "",
        "basic4": "",
        "basic5": "",
        "jss1": "",
        "jss2": "",
        "jss3": "",
        "ss1": "",
        "ss2": "",
        "ss3": ""
      },
      "externalProgrammes": "",
      "studentPortal": "",
      "parentPortal": "",
      "cooperativeLogin": ""
    }', true),
  ('announcement', '{"message": "", "link": "", "enabled": false}', true),
  ('ticker', '{"message": "", "enabled": false}', true)
on conflict (key) do nothing;

-- ----------------------------------------------------------------------------
-- First admin user:
--   1. Create the user in Supabase Dashboard → Authentication → Users
--      (or sign up on /admin/login if email confirmation is disabled).
--   2. Replace the email below and run:
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'you@example.com'
--   on conflict do nothing;
-- ----------------------------------------------------------------------------
