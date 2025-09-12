-- Update the provider user type for at@legal-operations.com
UPDATE profiles 
SET user_type = 'provider' 
WHERE user_id = (
  SELECT id FROM auth.users WHERE email = 'at@legal-operations.com'
);