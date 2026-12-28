## MODIFIED Requirements

### Requirement: ChooseNamesake returns the artist of the chosen namesake
ArtistUseCase.ChooseNamesake SHALL take an artist id and an MBID, get the artist with Artist.Get, and pass the chosen namesake to Artist.Create with the recorded CatalogArtist's name, the MBID, no listening MBID, mbid_status Verified and the recorded activity status. It SHALL return the artist Artist.Create returns: a registered one, unchanged (also one a concurrent call registered first), or the newly registered one. Artist.Create resolves a merged MBID and announces a new artist.

#### Scenario: Namesake not registered yet
- **WHEN** a fan chooses LiSA among the recorded namesakes of the Ambiguous artist "Lisa", and no registered artist has LiSA's MBID
- **THEN** an artist named "LiSA" is registered with that MBID, no listening_mbid, mbid_status Verified and the recorded activity status, and it is returned

#### Scenario: Namesake already registered
- **WHEN** the chosen MBID is the mbid of a registered artist
- **THEN** that artist is returned and nothing is registered

#### Scenario: The Ambiguous artist's own MBID chosen
- **WHEN** the chosen MBID is the Ambiguous artist's own mbid
- **THEN** the Ambiguous artist itself is returned and nothing changes, so the next fan who follows it is still offered the choice

#### Scenario: Two fans choose the same namesake at once
- **WHEN** two calls choose LiSA at the same time and no artist has her MBID
- **THEN** one artist is registered and both calls return it
