-- Track Record: full schema for a NEW Supabase project.
-- (For an existing project, run migration.sql instead.)

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text default '',
  avatar_url text not null default '',
  bio text not null default '',
  created_at timestamptz default now()
);

create table reviews (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  album jsonb not null,
  title text default '',
  rating int default 0,
  mood text default '',
  content jsonb default '[]',
  is_public boolean default false,
  friends_only boolean not null default false,
  theme text not null default 'Classic',
  font text not null default 'Sans',
  frame text not null default 'None',
  banner text not null default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table follows (
  follower_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  following_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create index reviews_album_id_idx on reviews ((album->>'id'));
create index reviews_user_updated_idx on reviews (user_id, updated_at desc);

alter table profiles enable row level security;
alter table reviews enable row level security;
alter table follows enable row level security;

create policy "profiles are readable" on profiles for select using (true);
create policy "users create their own profile" on profiles for insert with check (auth.uid() = id);
create policy "users update their own profile" on profiles for update using (auth.uid() = id);

create policy "owners manage their reviews" on reviews
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "anyone can read public reviews" on reviews
  for select using (is_public = true);
create policy "friends can read friends-only reviews" on reviews
  for select using (
    friends_only = true
    and exists (select 1 from follows f where f.follower_id = auth.uid() and f.following_id = reviews.user_id)
    and exists (select 1 from follows f where f.follower_id = reviews.user_id and f.following_id = auth.uid())
  );

create policy "follows are readable" on follows for select using (true);
create policy "users follow as themselves" on follows for insert with check (auth.uid() = follower_id);
create policy "users unfollow as themselves" on follows for delete using (auth.uid() = follower_id);

-- Storage for review images, cover images and profile pictures
insert into storage.buckets (id, name, public) values ('review-images', 'review-images', true);

create policy "users upload to their own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'review-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "users delete their own images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'review-images' and (storage.foldername(name))[1] = auth.uid()::text);
