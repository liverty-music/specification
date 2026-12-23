## MODIFIED Requirements

### Requirement: Only safe images become variants

Process SHALL accept a JPEG, PNG or WebP original whose width and height are each at most 8000 px and whose pixel count is at most 50,000,000, checked before the image is fully decoded. It SHALL turn the image upright as its EXIF orientation says, remove all embedded metadata, including EXIF, and produce WebP variants at most 800 px wide (thumb) and at most 1920 px wide (large), keeping the aspect ratio without cropping. Any other original — including an SVG or corrupt file — SHALL produce no variants, SHALL have its original deleted, SHALL NOT be retried, and SHALL leave the Series' cover unchanged; a member can upload again.

#### Scenario: Valid photo
- **WHEN** a 4000×3000 JPEG is processed
- **THEN** an 800 px wide thumb and a 1920 px wide large WebP are produced without EXIF

#### Scenario: Photo taken with the phone upright
- **WHEN** a JPEG whose pixels are stored lying on their side, with an EXIF orientation that turns them upright, is processed
- **THEN** both variants show the photo upright, and their widths are at most 800 px and 1920 px after the turn

#### Scenario: WebP original
- **WHEN** a 4000×3000 WebP is processed
- **THEN** an 800 px wide thumb and a 1920 px wide large WebP are produced without EXIF, the same as for JPEG or PNG

#### Scenario: Decompression bomb
- **WHEN** an image declares 10000×10000 pixels
- **THEN** it is rejected before full decoding, no variant exists, and it is not retried

### Requirement: Cover switched only after variants exist

After both variants are stored, Process SHALL make the SeriesImage the Series' cover (SeriesImage.ReplaceCover); until then the previous cover SHALL keep being served. Only after the switch SHALL the previous cover's variants be deleted; a failure to delete them SHALL leave the new cover in place, SHALL be tried again, and SHALL be reported for an admin when it still fails 1 hour after the processing started. When the Series no longer exists, or its cover is a newer SeriesImage, the cover SHALL be left as is, and the processed SeriesImage SHALL be deleted with its variants and its original.

#### Scenario: Replacing a published cover
- **WHEN** a new image is processed for a Series with a cover
- **THEN** the old variants are served until the new ones are the cover, and are deleted afterwards

#### Scenario: Series deleted meanwhile
- **WHEN** the Series no longer exists at the switch
- **THEN** the SeriesImage, its variants and its original are deleted and processing ends

#### Scenario: Older image processed last
- **WHEN** M1 and then M2 are uploaded for one Series, and M1 is processed only after M2 became the cover, because its first try failed
- **THEN** M2 stays the cover, and M1, its variants and its original are deleted

#### Scenario: Old variants cannot be deleted
- **WHEN** the new image is the cover and the storage still refuses to delete the previous cover's variants 1 hour after the processing started
- **THEN** the new cover has been served since the switch, and the failed deletion is reported for an admin
