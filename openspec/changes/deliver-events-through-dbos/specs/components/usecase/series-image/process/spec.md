## MODIFIED Requirements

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
- **WHEN** the new image is the cover and the storage refuses to delete the previous cover's variants until 1 hour after the processing started
- **THEN** the new cover is served all that time, and the files left over are reported for an admin within 5 minutes
