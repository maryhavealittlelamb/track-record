# Track Record

A journal for album reviews. Search any album, write a styled, Notion-like review with images, frame it like a museum piece or a journal page, and share it with friends or on your Instagram and Facebook stories.

**Live site:** https://maryhavealittlelamb.github.io/track-record/

## Features

- Album search with cover art (iTunes Search API)
- Block editor with headings, quotes, and images (BlockNote)
- Ratings, moods, themes, fonts, cover banners, and decorative frames (gallery, gilded, butterflies, botanical, washi tape, film strip, sparkles)
- Private, friends-only, or public reviews with shareable links
- Profiles with a photo and bio, followers and following lists
- A feed of reviews from people you follow, a Discover tab, and suggestions for people with similar taste
- Story-card generator (1080x1920) with the native share sheet on mobile
- Light and dark mode

## Tech stack

React, Vite, Tailwind CSS, BlockNote, Supabase (auth, Postgres, storage), html-to-image, GitHub Pages

## Run it locally

```bash
git clone https://github.com/maryhavealittlelamb/track-record.git
cd track-record
npm install
```

1. Create a free project at [supabase.com](https://supabase.com).
2. In the SQL Editor, run `supabase/schema.sql` (new project) or `supabase/migration.sql` (existing project).
3. Copy `.env.example` to `.env` and fill in your project URL and publishable key.
4. Start the app:
   ```bash
   npm run dev
   ```

## Deploy

```bash
npm run deploy
```

This builds the site and publishes `dist/` to the `gh-pages` branch. In Supabase, set the **Site URL** to your GitHub Pages address.

## Notes

Only the publishable key is used in the browser; never put a secret key in this project. Row Level Security controls all data access.
