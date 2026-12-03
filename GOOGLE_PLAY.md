# Putting ProverbsWisdom on Google Play

ProverbsWisdom is an installable web app (PWA). To publish it on Google Play you wrap it in a
**Trusted Web Activity (TWA)**: a tiny Android app that opens the live site full-screen, with no
browser bar. Content updates go live as soon as you deploy to Netlify; you only re-upload to Play
if you change the Android wrapper itself.

Everything Play requires on the website side is already in this repo:

| Requirement | Where |
| --- | --- |
| Web app manifest (standalone, icons, maskable icons) | `public/manifest.webmanifest`, `public/icons/` |
| Service worker (offline support) | `public/sw.js` |
| In-app account deletion (required for apps with sign-up) | My Cup → **Delete my account** |
| Privacy policy page | `/privacy` (`src/pages/Privacy.jsx`) |
| Feature graphic 1024×500 | `store/feature-graphic-1024x500.png` |
| Phone screenshots 1080×1920 | `store/screenshots/` |
| App icon 512×512 | `public/icons/icon-512.png` |

## Before you start

1. **Deploy this branch to Netlify** and check `https://proverbs-wisdom.netlify.app/manifest.webmanifest` loads.
2. Optional: put a contact email in `src/config.js` (`CONTACT_EMAIL`). Play asks for a contact email,
   and it will then appear on the privacy page.
3. Optional but recommended: a custom domain (for example `proverbswisdom.app`). The Play app is tied to
   the domain you package it with, so pick the long-term domain *before* packaging.

## Step 1: Build the Android package (PWABuilder, free)

1. Go to **https://www.pwabuilder.com** and enter your site URL.
2. Click **Package for stores** → **Android** → **Generate Package** (Google Play).
3. In the options:
   - **Package ID**: something unique you will keep forever, e.g. `app.netlify.proverbs_wisdom`
     (or `com.yourdomain.proverbswisdom` if you have a domain).
   - **App name**: `ProverbsWisdom`, **Short name**: `Proverbs`.
   - **Display mode**: Standalone. **Status bar / nav bar color**: `#21140D`.
   - **Signing key**: let PWABuilder create a new one.
4. Download the zip. It contains:
   - `*.aab`: the file you upload to Play.
   - `signing.keystore` and `signing-key-info.txt`: **back these up somewhere safe**. You need
     them for every future update.
   - `assetlinks.json`: proves to Android that you own the website (this is what hides the URL bar).

## Step 2: Publish `assetlinks.json` on the site

1. Copy the downloaded `assetlinks.json` to `public/.well-known/assetlinks.json` in this repo.
2. Commit and deploy. Check it loads at `https://<your-site>/.well-known/assetlinks.json`
   (Netlify is already configured to serve it with the right headers).

## Step 3: Create the app in Google Play Console

1. Sign up at **https://play.google.com/console** (one-time USD 25 developer fee). New personal
   accounts must run a **closed test with at least 12 testers for 14 days** before production release.
2. **Create app** → name *ProverbsWisdom*, type *App*, *Free*.
3. **Release → Testing → Closed testing** (or Internal testing first) → create a release and upload
   the `.aab`. Accept **Play App Signing**.
4. **Important:** Play re-signs your app with its own key. Go to **Setup → App signing**, copy the
   **SHA-256 certificate fingerprint** of the *App signing key*, and add it to
   `public/.well-known/assetlinks.json` alongside the one already there:

   ```json
   [{
     "relation": ["delegate_permission/common.handle_all_urls"],
     "target": {
       "namespace": "android_app",
       "package_name": "app.netlify.proverbs_wisdom",
       "sha256_cert_fingerprints": [
         "AA:BB:...:FROM_PWABUILDER",
         "CC:DD:...:FROM_PLAY_APP_SIGNING"
       ]
     }
   }]
   ```

   Deploy again. Without Play's fingerprint, the installed app shows a browser bar at the top.

## Step 4: Store listing and policy forms

**Main store listing**
- Short description (80 chars): *Every proverb in the Bible, organized by the wisdom you want to grow in.*
- Full description: suggested text below.
- App icon: `public/icons/icon-512.png`. Feature graphic: `store/feature-graphic-1024x500.png`.
- Phone screenshots: everything in `store/screenshots/`.
- Category: **Books & Reference**. Tags: Bible, Christianity, Education.

**App content** (left menu → Policy → App content)
- **Privacy policy URL**: `https://<your-site>/privacy`
- **Ads**: No ads.
- **App access**: Some features need an account. Give reviewers a test login you created.
- **Content rating**: fill in the questionnaire. It's a reference app with user-generated comments
  ("Users can interact" = yes).
- **Target audience**: 13+ (accounts are for 13+).
- **Data safety**:
  - Collected: *Name*, *Email address* (Account management), *Other user-generated content*
    (comments, favorites, highlights; App functionality).
  - Not shared with third parties, not used for ads. Encrypted in transit: Yes.
  - Users can request deletion: Yes (in-app, My Cup → Delete my account).
- **Account deletion URL** (asked separately): `https://<your-site>/privacy`. Its "Deleting your data"
  section explains the in-app steps.

## Suggested full description

> Pour a cup and sit with wisdom.
>
> ProverbsWisdom sorts every one of the 915 verses in the book of Proverbs by the kind of wisdom you
> want to grow in: words and speech, money and generosity, work, marriage and family, anger and
> self-control, friendship, pride and humility, and more.
>
> • Start with the foundation: a guided introduction to Proverbs 1 and the fear of the LORD
> • 20 categories of wisdom, with connected passages kept together
> • Read a chapter a day, with section headings
> • Highlight words in four colors and save favorite verses and categories
> • Join discussions on every chapter and category, and say "Amen" to others' reflections
> • Read in 50 languages with built-in translation
> • Works offline once loaded
>
> Scripture from the World Messianic Bible (public domain). Free, with no ads.

## Updating later

- **Website changes** (content, features, styling): deploy to Netlify. The app picks them up automatically.
- **Wrapper changes** (name, icon, package settings): regenerate in PWABuilder **using the same
  signing key**, raise the version number, and upload the new `.aab` to Play.
