CREATE TABLE paypal_membership_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  provider_id text UNIQUE CHECK (provider_id ~ '^I-[A-Z0-9]{6,35}$'),
  approval_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((provider_id IS NULL) = (approval_url IS NULL))
);
