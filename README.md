# Notes app

React + Vite + Tailwind CSS frontend, Supabase for auth (email/password) and Postgres, with Row Level Security.

## Setup

1. Create a project at https://supabase.com.
2. In **SQL Editor**, run `supabase/schema.sql` (creates the `notes` table and RLS policies).
3. In **Authentication → Providers → Email**, make sure Email is enabled. For quick local testing you can turn off "Confirm email"; otherwise new users must click the confirmation link first.
4. Copy the env file and fill it in (Project Settings → API):
   ```
   cp .env.example .env
   ```
5. Run:
   ```
   npm install
   npm run dev
   ```

## How isolation works

- `notes.user_id` defaults to `auth.uid()`, so the client never chooses the owner.
- RLS is enabled and forced; select/insert/update/delete policies all require `auth.uid() = user_id`.
- The update policy also has `with check`, so a note can't be reassigned to another user.
- The `anon` role has no privileges on the table.
- Only the public anon key is used in the browser. Never expose the `service_role` key.
