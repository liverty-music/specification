# components/usecase/artist/mirror-hero Specification

## Purpose
ArtistHeroMirrorUseCase.MirrorHero keeps one artist's hero in step with its best background image: it makes the hero when the artist has none, replaces it when the best background changed, and removes it when the background is gone. It runs once a day over every artist that may need it.

## Requirements

### Requirement: MirrorHero makes the hero from the artist's best background
When the artist has a best artist_background image whose catalog id differs from its hero_fanart_image_id, MirrorHero SHALL fetch that image's original, make the hero's images from it (see ArtistHero), call ArtistHero.Store, then call ArtistHero.Delete for the hero it had before (when it had one), and last call Artist.UpdateHero with the best background's catalog id. A hero is therefore recorded only after its images are stored and the replaced hero's images are removed.

#### Scenario: Artist without a hero
- **WHEN** an artist has a best background with catalog id 10361 and no hero_fanart_image_id
- **THEN** its hero is made from that image, stored, and hero_fanart_image_id is recorded as 10361

#### Scenario: Best background changed
- **WHEN** an artist's hero_fanart_image_id is A and its best background is now B
- **THEN** the hero from B is stored, the hero from A is deleted, and hero_fanart_image_id is recorded as B, in that order

#### Scenario: A step fails
- **WHEN** ArtistHero.Delete fails for the hero from A after the hero from B was stored
- **THEN** hero_fanart_image_id is still A, MirrorHero fails, and the next run makes the same replacement again

### Requirement: MirrorHero does nothing when there is nothing to change
ArtistHeroMirrorUseCase.MirrorHero SHALL take an artist and compare the catalog id of its best artist_background image (the best image of a kind, see Artist) with the artist's hero_fanart_image_id. When they are equal, or when the artist has neither a best background nor a hero, it SHALL do nothing and succeed.

#### Scenario: Hero already current
- **WHEN** the best background's catalog id equals the artist's hero_fanart_image_id
- **THEN** nothing is fetched, stored, deleted or recorded

### Requirement: MirrorHero removes a hero whose image the image catalog no longer lists
When the artist has a hero_fanart_image_id that is not the catalog id of any artist_background image the artist now has, MirrorHero SHALL call ArtistHero.Delete for that hero and then Artist.UpdateHero with no id, unless it makes a new hero from the artist's best background (the replacement requirement above), so no image the image catalog no longer lists stays served and the artist shows no hero it cannot show. A hero whose image is still listed SHALL be kept while no new hero can be made.

#### Scenario: Background withdrawn at the catalog
- **WHEN** an artist's hero_fanart_image_id is A and its fanart now has no artist_background image
- **THEN** the images of the hero from A are deleted and hero_fanart_image_id is removed

#### Scenario: Withdrawn image and an unusable new background
- **WHEN** an artist's hero_fanart_image_id is A, its fanart now lists only image B as a background, and B's original cannot be used (see the safety requirement)
- **THEN** the images of the hero from A are deleted and hero_fanart_image_id is removed

#### Scenario: Still listed but no longer best, new background unusable
- **WHEN** an artist's hero_fanart_image_id is A, A is still listed, the best background is now B, and B's original cannot be used
- **THEN** the hero from A and hero_fanart_image_id stay as they were

#### Scenario: Deletion fails
- **WHEN** ArtistHero.Delete fails
- **THEN** hero_fanart_image_id is not removed, MirrorHero fails, and the next run tries again

### Requirement: Only safe originals from the image catalog become heroes
MirrorHero SHALL fetch an original only from the image catalog's own image host, with a limit of 30 seconds, and SHALL accept it only when it is a JPEG, PNG or WebP of at most 10 MB whose width and height are each at most 8000 px and whose pixel count is at most 50,000,000, checked before the image is fully decoded. It SHALL remove all embedded metadata from the images it makes.

#### Scenario: Valid original
- **WHEN** the original is a 1920×1080 JPEG of 560 KB from the image catalog's host
- **THEN** a hero is made from it, without embedded metadata

### Requirement: An unsafe or missing original gives no new hero
An original that fails MirrorHero's checks of its type, size, width, height or pixel count, is on a host other than the image catalog's own image host, is answered with a redirect, or no longer exists at the catalog (the host answers not found or gone) SHALL give no new hero, SHALL leave the artist's hero and hero_fanart_image_id as they were except as the removal requirement says, SHALL be logged, and SHALL NOT make MirrorHero fail.

#### Scenario: Other host
- **WHEN** the best background's address is on a host other than the image catalog's image host
- **THEN** nothing is fetched, the artist keeps what it had, the case is logged, and MirrorHero succeeds

#### Scenario: Redirect
- **WHEN** the image catalog's host answers with a redirect
- **THEN** the redirect is not followed, the artist keeps what it had, the case is logged, and MirrorHero succeeds

#### Scenario: Original gone
- **WHEN** the image catalog's host answers that the original does not exist
- **THEN** the artist keeps what it had, the case is logged, and MirrorHero succeeds

#### Scenario: Decompression bomb
- **WHEN** an original declares 10000×10000 pixels
- **THEN** it is rejected before full decoding and the artist keeps what it had

#### Scenario: Original too large
- **WHEN** the original is larger than 10 MB
- **THEN** it is rejected and the artist keeps what it had

### Requirement: MirrorHero reports infrastructure failures
MirrorHero SHALL fail with Unavailable when the image catalog's host cannot be reached or answers with any status other than success, a redirect, not found or gone (a refusal or a rate limit included), or when Artist.UpdateHero, ArtistHero.Store or ArtistHero.Delete fails with Unavailable; it SHALL return any other error of those operations unchanged.

#### Scenario: Image host unreachable
- **WHEN** the image catalog's host cannot be reached
- **THEN** MirrorHero fails with Unavailable and nothing is stored or recorded

#### Scenario: Image host rate-limits
- **WHEN** the image catalog's host answers that too many requests were made
- **THEN** MirrorHero fails with Unavailable and nothing is stored or recorded

#### Scenario: Recording fails
- **WHEN** Artist.UpdateHero fails with NotFound
- **THEN** MirrorHero fails with NotFound

### Requirement: MirrorHero runs daily for every artist that needs it
Once a day, at 19:30 Japan Standard Time, MirrorHero SHALL run for the artists returned by Artist.ListHeroCandidates for which it would do something, up to 2000 artists, in the returned order. An artist registered after the run has no hero until the next daily run.

#### Scenario: Backfill
- **WHEN** the first daily run starts and 1,823 artists have a background and no hero
- **THEN** MirrorHero runs for each of the 1,823 artists in that run

#### Scenario: Nothing to do
- **WHEN** every artist's hero is current
- **THEN** the run changes nothing and ends without error

#### Scenario: More artists than the limit
- **WHEN** 2,500 artists need a hero
- **THEN** 2000 artists are processed and the rest wait for the next daily run

### Requirement: The daily MirrorHero run stops after 3 consecutive failed artists
The daily run of MirrorHero SHALL stop after 3 consecutive failed artists and when it is asked to shut down. An artist given no hero for a reason repeating would not change (see the safety requirement) SHALL neither count as a failure nor reset the count of consecutive failures.

#### Scenario: Three consecutive failures
- **WHEN** MirrorHero fails for 3 artists in a row
- **THEN** the daily run stops without processing the remaining artists

#### Scenario: Skipped artists do not stop the run
- **WHEN** 5 artists in a row have an original that is gone at the image catalog, and the next artist succeeds
- **THEN** the daily run does not stop, and the next artist has its hero
