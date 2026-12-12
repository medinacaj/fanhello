CREATE TYPE creator_status AS ENUM ('DRAFT', 'ACTIVE', 'SUSPENDED');
CREATE TYPE post_status AS ENUM ('DRAFT', 'PUBLISHED', 'REMOVED');
CREATE TYPE post_audience AS ENUM ('PUBLIC','FOLLOWERS','TIER','PAID');

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE CHECK (email = lower(email) AND length(email) <= 254),
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  suspended_at timestamptz
);
CREATE TABLE creator_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  handle text NOT NULL UNIQUE CHECK (handle ~ '^[a-z0-9_]{3,32}$'),
  display_name text NOT NULL CHECK (length(display_name) BETWEEN 1 AND 80),
  bio text NOT NULL DEFAULT '' CHECK (length(bio) <= 2000),
  status creator_status NOT NULL DEFAULT 'DRAFT',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 180),
  body text NOT NULL CHECK (length(body) BETWEEN 1 AND 24000),
  audience post_audience NOT NULL DEFAULT 'PUBLIC',
  status post_status NOT NULL DEFAULT 'DRAFT',
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  CHECK (status <> 'PUBLISHED' OR published_at IS NOT NULL)
);
CREATE INDEX posts_public_feed ON posts(published_at DESC,id DESC) WHERE status='PUBLISHED' AND audience='PUBLIC';
CREATE INDEX posts_creator_id ON posts(creator_id);
