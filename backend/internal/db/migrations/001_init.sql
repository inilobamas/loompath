CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email             text NOT NULL,
  password_hash     text NOT NULL,
  role              text NOT NULL DEFAULT 'member' CHECK (role IN ('member','admin')),
  email_verified_at timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_lower_key ON users (lower(email));

CREATE SEQUENCE member_no_seq START 1;

CREATE TABLE members (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                 uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  full_name               text NOT NULL,
  phone                   text NOT NULL,
  birth_date              date,
  gender                  text CHECK (gender IN ('male','female')),
  city                    text,
  primary_activity        text CHECK (primary_activity IN ('run','strength','ride','swim')),
  emergency_contact_name  text,
  emergency_contact_phone text,
  photo_path              text,
  kyc_status              text NOT NULL DEFAULT 'draft' CHECK (kyc_status IN ('draft','pending','approved','rejected')),
  kyc_reviewed_by         uuid REFERENCES users(id),
  kyc_reviewed_at         timestamptz,
  kyc_reject_reason       text,
  member_no               text UNIQUE,
  approved_at             timestamptz,
  created_at              timestamptz NOT NULL DEFAULT now(),
  updated_at              timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX members_kyc_status_idx ON members (kyc_status);

CREATE TABLE email_verifications (
  token_hash text PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

CREATE TABLE kyc_events (
  id          bigserial PRIMARY KEY,
  member_id   uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  from_status text NOT NULL,
  to_status   text NOT NULL,
  actor_id    uuid REFERENCES users(id),
  note        text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
