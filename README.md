# ProverbsWisdom

A React app that sorts every proverb in the Bible (all 915 verses, World Messianic Bible) by the kind of
wisdom you want to grow in, with an introduction to the foundation of wisdom drawn from Proverbs 1.
Coffee-house theme: dark brown, beige, gold, forest green and plum, set in Cormorant / EB Garamond.

## Features
- **Introduction**: the purpose of Proverbs, the fear of the LORD as the foundation (1:7), and the rest of chapter 1.
- **20 categories**, from Words & Speech and Money to Anger and Friendship. Every verse is in at least one.
- **Chapters** view (with today's chapter), **search**, verse of the day and random "Coffee Break" verses.
- **Accounts** (sign up and sign in), **saved verses and categories** ("My Cup"), and **comments** on any verse.
- **Community**: discussion threads on every chapter and category, reflections on any verse or range, a
  recent-reflections feed per chapter, comment counts beside verses, and "Amen" likes.
- **Word highlighting** in four colors: select words in any verse (or across verses) when signed in.
- **Google Translate** language picker in the header.

## Stack
- Vite + React + React Router (`src/`)
- Netlify Functions (`netlify/functions/`) using **Netlify Blobs** for storage:
  - `users` store: accounts (passwords hashed with scrypt)
  - `favorites` store: one record per user
  - `comments` store: one blob per comment, keyed `<thread>/<id>` where the thread is a verse or range
    (`3_5`, `3_5-8`), a chapter (`ch-3`) or a category (`cat-money`)
  - `highlights` store: one record per user (verse ref, character offsets, color)
- Signed auth tokens (HMAC). Set an `AUTH_SECRET` env var in Netlify, or the app creates one and keeps it in Blobs.

## Develop
```bash
npm install
npm run dev          # API runs in Vite too; data goes to ./.data
# or: netlify dev    # uses real Netlify Blobs
```

## Deploy
Connect the repo to Netlify. `netlify.toml` sets the build (`npm run build`, publish `dist`) and the functions. Blobs need no setup.

## Install as an app / Google Play
The site is an installable PWA (manifest, icons, offline service worker). See [GOOGLE_PLAY.md](GOOGLE_PLAY.md)
for packaging it as an Android app for the Play Store. Store graphics are in `store/`.

## Data
`data/wmb-proverbs-source.json` holds the WMB text of Proverbs (public domain). `npm run build:data` regenerates
`src/data/proverbs.json`, tagging verses with the keyword rules in `src/data/categories.js` and the
passage groupings in `scripts/build-data.mjs`.
