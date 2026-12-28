# I'm Quiana

A hand coded recreation of Quiana's Framer scrapbook site. One static page, no build step.

## Run locally

Open `index.html`, or serve this folder with any static server.

## Before launch

1. Replace the photos in `assets/` with the original full resolution files. The current crops were recovered from the screen recording Alvin shared, so they are intentionally faithful but lower resolution than the Framer originals.
2. Point the social icons and the three link rows at Quiana's real Instagram, Pinterest, blog, The Oaks, and Etsy URLs. They are placeholders in this preview.
3. Connect the contact form to an inbox or a form service. GitHub Pages is static, so the form currently confirms on screen without sending.
4. Confirm Quiana wants the About copy public exactly as written before sharing the live link widely.

## Design notes

Deep green cutting mat grid, dotted paper, washi tape, paperclips, registration marks, mono type, and the original copy and section order from the Framer version. Responsive down to phones, keyboard focus states, and reduced motion support. Motion matches the Framer recording: hero entrance with the photo card settling in, blur and rise scroll reveals, link photo parallax, an auto playing family slideshow with thumbnails, arrows, dots, swipe, and pause, and an auto sliding quote carousel with the same controls. Both carousels pause on hover, focus, and when the tab is hidden.


## Posting, Q's Desk

Open `admin.html` on the live site. One time setup: Quiana needs write
access to this repo, then a fine grained GitHub token scoped to only this
repo with Contents read and write. The token is stored only in her browser.

From Q's Desk she can publish journal posts, add artifacts, upload photos
or files, edit, and delete. Posts live in `data/posts.json`, artifacts in
`data/artifacts.json`, uploads in `assets/uploads/`. The home page renders
Journal and Artifacts from those files, so publishing needs no code changes.

## Original directions

`variants.html` holds four original template directions, Garden Ledger,
Margin Notes, Sunday Table, and Hymnal Tabs, with a ranked recommendation.
The posting system carries over to whichever skin she picks.
