-- Track Record: update an EXISTING database to the latest version.
-- Paste this into Supabase > SQL Editor and run it once. It is safe to run again.

-- Profiles: profile picture and bio
alter table profiles add column if not exists avatar_url text not null default '';
alter table profiles add column if not exists bio text not null default '';

-- Reviews: sharing level, look and frame (some of these may already exist)
alter table reviews add column if not exists friends_only boolean not null default false;
alter table reviews add column if not exists theme text not null default 'Classic';
alter table reviews add column if not exists font text not null default 'Sans';
alter table reviews add column if not exists banner text not null default '';
alter table reviews add column if not exists frame text not null default 'None';

-- Friends-only reviews: readable when you and the author follow each other
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'reviews'
      and policyname = 'friends can read friends-only reviews'
  ) then
    create policy "friends can read friends-only reviews" on reviews
      for select using (
        friends_only = true
        and exists (select 1 from follows f where f.follower_id = auth.uid() and f.following_id = reviews.user_id)
        and exists (select 1 from follows f where f.follower_id = reviews.user_id and f.following_id = auth.uid())
      );
  end if;
end $$;

-- Speeds up "people you may know" and profile pages
create index if not exists reviews_album_id_idx on reviews ((album->>'id'));
create index if not exists reviews_user_updated_idx on reviews (user_id, updated_at desc);
