/*
# Create chat_feedback table (single-tenant, no auth)

1. Plain-English explanation
   Users of the Wealth Meridian co-pilot can rate AI answers with thumbs up / thumbs down.
   Each rating is stored as one row so feedback can be reviewed later.

2. New Tables
   - `chat_feedback`
     - `id` (uuid, primary key, auto-generated)
     - `question` (text, not null) — the user's question text
     - `topic` (text, not null) — which knowledge-base topic answered it (e.g. 'cgt_exemption')
     - `rating` (text, not null, constrained to 'up' or 'down')
     - `created_at` (timestamp, defaults to now)

3. Security
   - Enable RLS on `chat_feedback`.
   - Grant INSERT and SELECT to `anon` + `authenticated` (no sign-in in this app).
   - Policies allow anon + authenticated to insert feedback rows and read them back.
*/

CREATE TABLE IF NOT EXISTS chat_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  topic text NOT NULL,
  rating text NOT NULL CHECK (rating IN ('up', 'down')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE chat_feedback ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON chat_feedback TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_chat_feedback" ON chat_feedback;
CREATE POLICY "anon_select_chat_feedback" ON chat_feedback
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "anon_insert_chat_feedback" ON chat_feedback;
CREATE POLICY "anon_insert_chat_feedback" ON chat_feedback
FOR INSERT
TO anon, authenticated
WITH CHECK (true);
