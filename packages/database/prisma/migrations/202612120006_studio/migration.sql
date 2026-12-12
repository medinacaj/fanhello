CREATE TYPE staff_role AS ENUM ('MODERATOR','ADMIN','SUPERADMIN');
CREATE TABLE user_roles (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role staff_role NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role)
);
CREATE TABLE creator_review_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid REFERENCES creator_profiles(id) ON DELETE SET NULL,
  reviewer_id uuid REFERENCES users(id) ON DELETE SET NULL,
  decision creator_status NOT NULL CHECK (decision IN ('ACTIVE','SUSPENDED')),
  reviewed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX creator_review_log_creator_time ON creator_review_log(creator_id,reviewed_at);
