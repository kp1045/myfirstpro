-- TubeVault: videos table
-- Run this in the Supabase SQL Editor for your project.

create table if not exists videos (
  id         uuid primary key default gen_random_uuid(),
  url        text not null unique,
  title      text,
  thumbnail  text,
  saved_at   timestamp with time zone default now()
);

-- Grant anon role access (no RLS, open for anon key usage)
grant select, insert on table videos to anon;
