## ADDED Requirements

### Requirement: VerifyMBID stores a decision only for the artist it looked up

VerifyMBID SHALL store its decision only while the artist is still Unverified and still has the mbid the decision was made for. When either changed during the lookups, as after ArtistUseCase.CorrectMBID, VerifyMBID SHALL change nothing and succeed.

#### Scenario: MBID corrected during the lookups
- **WHEN** an admin sets the artist's MBID to X while VerifyMBID is looking the artist up and decides for Y
- **THEN** the artist stays Verified with mbid X, and VerifyMBID succeeds

## MODIFIED Requirements

### Requirement: VerifyMBID reports failures
ArtistUseCase.VerifyMBID SHALL fail with NotFound when no artist has the id, and with the error of Artist.ListNamesakes, Artist.DescribeNamesakes, Artist.GetArtist or Artist.VerifyMBID, leaving the artist Unverified and unchanged, so a retry or the next daily run verifies it again, except in these cases. Artist.GetArtist failing with NotFound for the first read of the artist's mbid is not a failure (the mbid is its own canonical form). The catalog not knowing the MBID to verify (Artist.GetArtist fails with NotFound for it) makes the MBID ambiguous, recorded with the well-known candidates (possibly none). Artist.VerifyMBID failing with AlreadyExists because another registered artist R holds the MBID to verify makes the MBID ambiguous, recorded with that one candidate, so a fan who follows the artist is led to R.

#### Scenario: Catalog unavailable
- **WHEN** Artist.ListNamesakes fails with Unavailable
- **THEN** VerifyMBID fails with Unavailable and the artist stays Unverified

#### Scenario: Knowledge base unavailable
- **WHEN** Artist.DescribeNamesakes fails with Unavailable
- **THEN** VerifyMBID fails with Unavailable, nothing is stored, and the artist stays Unverified

#### Scenario: MBID the catalog has never known
- **WHEN** an Unverified artist has an MBID the catalog does not know, and the catalog has no artist of its name
- **THEN** the artist becomes Ambiguous with no recorded namesake, and an error naming the artist and the MBID is logged

#### Scenario: Catalog unavailable when reading the name
- **WHEN** the MBID is decided and Artist.GetArtist then fails with Unavailable
- **THEN** VerifyMBID fails with Unavailable, nothing is stored, and the artist stays Unverified for the retry

#### Scenario: Unknown artist
- **WHEN** no artist has the id
- **THEN** VerifyMBID fails with NotFound

#### Scenario: Corrected MBID already registered
- **WHEN** the one well-known candidate is the mbid or listening_mbid of another registered artist R
- **THEN** Artist.VerifyMBID fails with AlreadyExists, VerifyMBID marks the artist Ambiguous with that one candidate recorded and succeeds

### Requirement: VerifyMBID stores the verified artist's names
For a verified MBID, ArtistUseCase.VerifyMBID SHALL give Artist.VerifyMBID the known names Artist.GetArtist returned for that MBID. An ambiguous result changes no known name.

#### Scenario: Namesake chosen
- **WHEN** the artist is verified with a namesake's MBID
- **THEN** it is found by that namesake's name and aliases

#### Scenario: Ambiguous
- **WHEN** the MBID is ambiguous
- **THEN** the artist's known names are unchanged

### Requirement: VerifyMBID decides the artist's MBID from its well-known namesakes
ArtistUseCase.VerifyMBID SHALL take an artist id, get the artist with Artist.Get and, when its mbid_status is not Unverified, change nothing and succeed. Otherwise it SHALL first read the artist's mbid with Artist.GetArtist to learn its canonical form, the MBID the music catalog returns for it (a merged MBID is answered with the surviving artist; when the read fails with NotFound, the catalog does not know the mbid and the mbid is its own canonical form). The artist's mbid and its canonical form count as one candidate, the artist's own. It SHALL then look the artist's name up with Artist.ListNamesakes and describe the artist's own canonical form and every other namesake's MBID with one Artist.DescribeNamesakes call; a candidate is well known when Artist.DescribeNamesakes describes its MBID. It SHALL decide:
- when no candidate is well known, the artist's own canonical form is verified;
- when exactly one candidate is well known, that one's MBID is verified (it may be the artist's own canonical form);
- when several candidates are well known, the MBID is ambiguous.
For a verified MBID it SHALL take the catalog's name and activity status from Artist.GetArtist for it (the first read, when it is the artist's own) and then store the MBID Artist.GetArtist returned, that name (when not empty; otherwise the current name) and that status with one Artist.VerifyMBID, which marks the artist Verified; nothing is stored before every read has succeeded. An ambiguous MBID SHALL be recorded with Artist.MarkMBIDAmbiguous, leaving the artist's mbid, together with the well-known candidates as CatalogArtists: the artist's own first when it is well known (under its mbid as stored, with the details Artist.ListNamesakes returned for its mbid or canonical form, or with the catalog's name and activity status when the search did not return it), then the other well-known namesakes in the order Artist.ListNamesakes returned them, each with the local_name and description Artist.DescribeNamesakes returned for it. VerifyMBID SHALL log nothing at error level for an ambiguous MBID with at least one recorded namesake: a fan chooses among them. With none recorded, no fan can choose, so it SHALL log an error naming the artist's id, its name and its MBID, which alerts an admin to set the MBID on the admin console.

#### Scenario: Merged MBID
- **WHEN** an Unverified artist's mbid M was merged in the catalog into X, and the catalog's only artist of its name is X
- **THEN** the artist becomes Verified with mbid X

#### Scenario: Merged MBID with a namesake
- **WHEN** an Unverified artist's mbid M was merged into X, the catalog lists X and a namesake Y for its name, and only X is well known
- **THEN** the artist becomes Verified with mbid X: M and X count as one candidate

#### Scenario: No namesake
- **WHEN** an Unverified artist's name has no catalog artist other than its own mbid
- **THEN** the artist becomes Verified with its mbid, and the catalog's name and activity status are adopted

#### Scenario: Its own MBID is the only well-known one
- **WHEN** the catalog has two artists of the name and only the artist's own mbid is well known
- **THEN** the artist becomes Verified with its own mbid

#### Scenario: A namesake is the only well-known one
- **WHEN** the artist's mbid names a UK band the knowledge base has no entry for and the only other artist of the name, a Japanese band, is well known
- **THEN** the artist's mbid becomes the Japanese band's MBID, it becomes Verified, its listening_mbid is unchanged, and the Japanese band's name and activity status are adopted

#### Scenario: A well-known namesake found by its alias
- **WHEN** the artist is named "Sid", its own mbid names a French DJ the knowledge base has no entry for, and the catalog's Japanese band "シド" with the alias "Sid" is well known
- **THEN** the artist's mbid becomes the Japanese band's MBID and it becomes Verified

#### Scenario: No well-known candidate
- **WHEN** the catalog has three artists of the name and the knowledge base has an entry for none of them
- **THEN** the artist becomes Verified with its own mbid

#### Scenario: Several well-known candidates
- **WHEN** the catalog has three artists named "Lisa" and the knowledge base has entries for LiSA and BLACKPINK's Lisa, but not for the artist's own mbid
- **THEN** the artist becomes Ambiguous with its mbid unchanged, Artist.MarkMBIDAmbiguous receives LiSA and BLACKPINK's Lisa in the catalog's order with their local_name and description, and nothing is logged at error level

#### Scenario: Own MBID among several well-known candidates
- **WHEN** the artist's own mbid and one namesake are both well known
- **THEN** the artist becomes Ambiguous and its own mbid is the first recorded namesake, with the details the name search returned for it

#### Scenario: Already verified
- **WHEN** VerifyMBID is called for an artist whose mbid_status is Verified or Ambiguous
- **THEN** it looks nothing up and changes nothing
