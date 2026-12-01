## Why

The concert sheet's hero is the artist's fanart.tv background, requested as fanart.tv's smallest preview copy (at most 400 px wide, `show-artist-hero-from-fanart-preview`, v1.181.0). The owner judged it too coarse on a phone, and it cannot be fixed while the image is someone else's file: a phone at 3x density wants about 1170 px, a desktop window wants up to 1920 px, and fanart.tv offers only its original (about 200-700 KB) or its 400 px copy. Measured from this machine, fanart.tv is one server in Canada behind an nginx cache (connect 0.45 s, TLS 0.80 s) where the app's own CDN answers in 0.20 s and 0.30 s.

The app also shows none of the credit CC BY 3.0 asks for, although it shows fanart.tv images.

## What Changes

- A new daily job copies each artist's best background image into the app's own storage as four WebP images at 640, 960, 1280 and 1920 px (an image is never enlarged, so an original narrower than a width gives that image its own width), and records which image it copied. The images are served through the existing CDN host.
- The job also removes the copy when the artist's recorded images no longer list the image it was made from, and gives the copies a 1-day cache lifetime, so a withdrawn image stops being served within about a day of the artist's images being checked again.
- The fan API returns the copies as `Fanart.artist_hero`: for each width, an address and the width. An artist whose copy is not made yet has no hero; the app never falls back to fanart.tv's address.
- The concert sheet builds the hero's `srcset` from those widths and the browser picks the copy that fits the screen. The 400 px preview request, `fanartPreviewUrl` and the `assets.fanart.tv` allowances (preconnect, content security policy) are removed.
- Settings > About: the row 「OSSライセンス」 becomes 「ライセンスとクレジット」, and its page (`/legal/licenses`) gains a section that credits fanart.tv for the artist images, with the licence name and links. No route is added.
- Out of scope: AVIF (22-49% smaller at equal PSNR in the measurement, but 20-40 times slower to encode and no visible gain on 4G), a credit per image (the catalog's `copyright` was "Unknown" for every sampled background), `artist_thumb` and `music_banner` (the app does not show them), and the admin and organizer apps.

## Capabilities

### New Capabilities

- `components/entity/artist-hero`: the served copy of an artist's best background, as one image per width.
- `components/entity/artist-hero/store`: stores the copies of one hero.
- `components/entity/artist-hero/delete`: removes the copies of one hero.
- `components/entity/artist/list-hero-candidates`: the artists that have, or may now need, a hero.
- `components/entity/artist/update-hero`: records which background image the artist's hero was made from, or clears it.
- `components/usecase/artist/mirror-hero`: makes, replaces or removes one artist's hero, and the daily run over all candidates.

### Modified Capabilities

- `components/entity/artist` (Purpose): the attribute `hero_fanart_image_id` and the relation to ArtistHero are edited into the main spec directly; the delta makes a new artist start without a hero.
- `components/entity/artist/update-fanart`: recording a new image check leaves the hero's image id as it is.
- `components/adapter/fan/api/rpc/artist`: an Artist the fan API returns carries its hero.
- `components/infrastructure/fan/web/global/concert-sheet`: the hero comes from the artist's own copies in widths that fit the screen, replacing the 400 px preview rule.
- `components/infrastructure/fan/web/route/settings`: the About section's licence row is named 「ライセンスとクレジット」.
- `components/infrastructure/fan/web/route/legal`: the third document is the Licenses and Credits page (still `/legal/licenses`).
- `components/infrastructure/fan/web/global/legal-document` (Purpose): the page's name is edited into the main spec directly; the delta renames the list requirement and adds the credit.
- `components/infrastructure/fan/web/global/i18n`: the screen title registered for `/legal/licenses`.

## Impact

- **specification**: proto `Fanart.artist_hero` (new message `ArtistHero`, field 7; 3, 4 and 6 stay reserved), then a Release and BSR generation.
- **backend**: a migration adds `artists.hero_fanart_image_id` (nullable text), a new job `artist-hero-mirror` and its Docker target (libvips, like `series-image-consumer`), the hero processor, storage, and an `ArtistHeroURLBuilder` that the fan-facing handlers use to set `artist_hero`. Merging applies the migration and a grant migration to production.
- **cloud-provisioning**: a CronJob (19:30 JST, 512Mi), its service account and write access to the served bucket through `ObjectStorageComponent`. The production `pulumi up` is the owner's step; merging to `main` runs the dev `pulumi up` automatically, and dev is stopped.
- **frontend**: `concert-sheet-hero` (`srcset`, `sizes`), removal of `fanartPreviewUrl` and its spec, `index.html` (preconnect and content security policy), the Settings row and the licences page, `ja` and `en` locales.
- **Production check** (dev is stopped): the job's first run (1,823 of 5,859 artists have a background), objects served from the CDN host, and the width the browser picks at 390 px and 3x.
- **Rights**: the terms say uploaded images may be used by anyone and copyrights stay with their owners, and say nothing about storing and re-serving; the API declares CC BY 3.0. This is a reading of the text, not legal advice. A removal at fanart.tv reaches the hero after the artist's images are checked again (a followed artist every 7 days; an artist nobody follows is not checked again), the next daily run and 1 day of caching; the runbook says how to remove a hero at once.
