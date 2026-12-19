# 💿 Track Record

A journal for album reviews. Search any album, write a styled, Notion-like review with images, and share it with friends or on your Instagram and Facebook stories.

**Live site:** https://maryhavealittlelamb.github.io/track-record/

## Features

- Album search with cover art (iTunes Search API)
- Block editor with headings, quotes, and images (BlockNote)
- Ratings, moods, per-review themes, fonts, and cover banners
- Private, friends-only, or public reviews with shareable links
- Profiles, following, and a feed of reviews from people you follow
- Story-card generator (1080×1920) with the native share sheet on mobile

## Tech stack

React, Vite, Tailwind CSS, BlockNote, Supabase (auth, Postgres, storage), html-to-image, GitHub Pages

## Notes

Only the publishable key is used in the browser. Row Level Security controls all data access.
