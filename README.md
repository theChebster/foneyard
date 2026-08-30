# FoneYard

A directory of phone shops. Buyers browse shops and listings and message
sellers on WhatsApp.

This repo actually builds **three separate websites** that share components
and data but not routing, navigation, or UI with one another:

| Site    | Who it's for            | Dev URL (`npm run dev`) | Entry              |
|---------|--------------------------|--------------------------|--------------------|
| Public  | Buyers                   | `/`                      | `src/public/`      |
| Owners  | Shop owners               | `/owners/`                | `src/owners/`      |
| Admin   | FoneYard admin            | `/admin/`                | `src/admin/`       |

The public site contains **no** login, sign-up, or owner/admin links of any
kind — a buyer visiting it has no way to discover the other two sites from
within the UI. In production these are meant to be deployed as their own
sites/subdomains (e.g. `foneyard.com`, `owners.foneyard.com`,
`admin.foneyard.com`), not as routes inside the buyer app.

## Structure

```
index.html              public site HTML entry
owners/index.html       owners site HTML entry
admin/index.html        admin site HTML entry
src/
  public/                the buyer-facing site
    main.jsx / PublicApp.jsx
    components/Nav.jsx
    pages/                Home, ShopPage, ListingDetail, WishlistPage,
                          ComparePage, CommentsHub, FAQ
  owners/                 the shop-owner site
    main.jsx / OwnersApp.jsx
    pages/
      AuthPage.jsx        sign up / log in
      Welcome.jsx         one-time onboarding step after signup (hours,
                          days open, landmark, description) before the
                          owner reaches their dashboard
      Dashboard.jsx        listings, bulk upload, announcements
  admin/                  the admin site
    main.jsx / AdminApp.jsx
    pages/
      AdminAuth.jsx        first-run admin account setup, then login
      ShopsTab.jsx          verify / suspend / delete shops
      ReportsTab.jsx        buyer-submitted shop reports — resolve/dismiss
      FeedbackTab.jsx       buyer site feedback — moderate/delete
  shared/                 used by all three sites
    components/           Button, Badge, Stars, StallNo, Field,
                          SectionTitle, ListingCard
    utils/
      storage.js          data persistence (see note below)
      moderation.js        spam / banned-word filter for comments & reviews
      constants.js         shared constants (conditions, categories, days)
    styles/
      theme.css            CSS variables (palette, fonts) + shared styles
```

## Running it

```
npm install
npm run dev
```

Then visit `http://localhost:5173/` for the public site,
`http://localhost:5173/owners/` for the owner site, and
`http://localhost:5173/admin/` for admin. `npm run build` produces all
three as separate bundles under `dist/` (`dist/index.html`,
`dist/owners/index.html`, `dist/admin/index.html`) — deploy each to its own
host/subdomain.

## About storage

`shared/utils/storage.js` talks to `window.storage`, an API provided when
this app runs inside a Claude.ai artifact (data is shared and persists
server-side). When that API isn't present — i.e. running standalone with
`npm run dev` — it automatically falls back to the browser's
`localStorage`, so the app is fully functional either way. All three sites
read/write the same underlying storage, which is how, e.g., a shop the
admin suspends immediately disappears from the public site. If you plug in
a real backend later, that's the one file to swap out (and note that
`localStorage` doesn't share data across different origins/subdomains, so
once these are real separate domains you'll want an actual backend).

## Owner onboarding

Right after a shop signs up (and verifies their email/WhatsApp code), they
land on a one-time **Welcome** page before their dashboard: opening/closing
time, which days they're open, a landmark for buyers, and an optional short
description. It can be skipped, but a shop won't be marked `onboarded` until
they either fill it in or explicitly skip. Hours and landmark, once set,
show up on the shop's public page.

## Admin

The admin site bootstraps itself: the first person to visit `/admin/` sets
up the one admin account (email + password), and everyone after that just
logs in. Admin can verify or unverify a shop, suspend a shop (immediately
hides it from the public site without deleting it), delete a shop and its
listings outright, resolve or dismiss buyer reports, and delete individual
pieces of buyer feedback.

## Design system

Colors, fonts, and the shared "ticket/stall directory" motifs (see
`.stall-card` and `.ticket-notch` in `shared/styles/theme.css`) live in one
place so the visual identity stays consistent across all three sites.
