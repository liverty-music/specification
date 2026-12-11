## MODIFIED Requirements

### Requirement: Following artists on Discovery

The system SHALL provide an engaging, gamified interface for users to discover and follow artists from the catalog's artist listings. A guest's follows are kept on the device and not sent to the server; a signed-in fan's follows are sent to the server. After each follow the system SHALL look up the artist's concerts already in the catalog and count the followed artists that have upcoming concerts; it SHALL NOT start a concert search itself (a first follow starts one on the server, as the story stories/follow-an-artist describes). A follow SHALL show at once; following an artist that is already followed SHALL change nothing; when a signed-in fan's follow fails, it SHALL be undone, the artist's bubble returns and an error snack is shown, except as follows. When the fan already follows as many artists as their plan allows (a guest: 30), the follow SHALL NOT be made and the follow-limit sheet SHALL open for the tapped artist instead; when the server refuses a follow because the fan is at the limit, the follow SHALL be undone, the bubble returns and the same sheet opens, with no error snack. When the server refuses it because the fan has newly followed 50 artists today, the follow SHALL be undone and a snack SHALL say 「今日フォローできるのは50組までです。明日またお試しください。」 This applies to a follow from a bubble and from a search result alike. While the fan is onboarding, the onboarding progress in the page header SHALL show how close the timetable is to ready and SHALL turn into a link to the Timetable when ready. Navigation to the Timetable is never forced — the Timetable is always reachable from the Timetable tab of the bottom navigation at the fan's own pace.

#### Scenario: Guest user follows artist via bubble tap

- **WHEN** a guest user (in onboarding) taps an artist bubble
- **THEN** the system SHALL trigger the absorption animation
- **AND** the system SHALL keep the follow on the device
- **AND** the system SHALL look up the artist's concerts already in the catalog
- **AND** the system SHALL NOT call any backend RPC for the follow operation itself

#### Scenario: Guest follow default hype level

- **WHEN** a guest follows an artist
- **THEN** the follow is kept on the device at hype level Nearby

#### Scenario: Ready timetable is offered without a spotlight

- **WHEN** an onboarding fan's follows reach the ready value of the onboarding progress
- **THEN** the header progress becomes the 「完成しました！」 link
- **AND** no spotlight or coach mark is shown on the bottom navigation
- **AND** the fan MAY open the Timetable from the Timetable tab at any time, ready or not

#### Scenario: Pre-seeded follows on page reload

- **WHEN** the discovery page loads during onboarding
- **THEN** the system SHALL restore the follows kept on the device into the active follow list
- **AND** the system SHALL look up the catalog's concerts for every restored artist

#### Scenario: Snack notification on concert found

- **WHEN** the lookup for a followed artist finds at least one concert in the catalog
- **THEN** the system SHALL display a snack notification indicating the artist has upcoming events

#### Scenario: Following an already-followed artist

- **WHEN** a fan taps an artist they already follow
- **THEN** nothing changes and no request is sent

#### Scenario: Signed-in follow fails

- **WHEN** a signed-in fan follows an artist and the follow fails
- **THEN** the artist is no longer shown as followed and its bubble returns to the field
- **AND** an error snack tells the fan that the follow failed

#### Scenario: Signed-in fan at the limit taps a bubble

- **WHEN** a LIVE HOUSE fan who follows 30 artists taps an artist bubble
- **THEN** no follow is made, the bubble stays in the field, and the follow-limit sheet opens

#### Scenario: Server refuses at the limit

- **WHEN** a signed-in fan follows an artist and the server refuses it because the fan is at the limit
- **THEN** the artist is no longer shown as followed, its bubble returns, the follow-limit sheet opens, and no error snack is shown

#### Scenario: Guest at 30 taps a bubble

- **WHEN** a guest who follows 30 artists taps an artist bubble
- **THEN** no follow is kept on the device and the follow-limit sheet opens with the Sign Up invitation
- **AND** the sheet stays open until the fan closes it, also when the bubble was tapped on a touch screen

#### Scenario: Daily cap reached

- **WHEN** a signed-in fan follows an artist and the server refuses it because the fan has newly followed 50 artists today
- **THEN** the follow is undone and a snack says 今日フォローできるのは50組までです。明日またお試しください。
