-- Grant admin access to a user by email
-- Replace 'your-email@example.com' with your actual email address

update auth.users
set 
  app_metadata = jsonb_set(
    coalesce(app_metadata, '{}'::jsonb),
    '{role}',
    '"admin"'
  )
where email = 'your-email@example.com';

-- Verify the update
select 
  id,
  email,
  app_metadata->>'role' as role,
  created_at
from auth.users
where email = 'your-email@example.com';
