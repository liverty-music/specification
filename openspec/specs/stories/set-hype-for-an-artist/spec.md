# Set hype for an artist

## Purpose

A fan tells the app how far they will travel for an artist by choosing a hype level on My Artists; the choice shows at once, is kept across sessions, and decides which of the artist's concerts are highlighted on the Timetable and which new concerts reach the fan by push.

```mermaid
eventmodeling
tf 01 ui Fan_MyArtists
tf 02 cmd FollowUseCase_SetHype
tf 03 evt Follow_HypeChanged
tf 04 rmo ConcertUseCase_ListFollowed
tf 05 ui Fan_Timetable
```

## Requirements

### Requirement: A signed-in fan's hype level is saved to their account

When a signed-in fan picks a hype level for a followed artist on My Artists, the new level SHALL show at once and FollowUseCase.SetHype SHALL store it on the fan's Follow of the artist. When saving fails twice in a row, My Artists SHALL show the previous level again and tell the fan the change failed.

#### Scenario: Hype level survives a restart

- **WHEN** a signed-in fan sets an artist to Away and reopens the app later
- **THEN** My Artists still shows the artist at Away

#### Scenario: Saving fails

- **WHEN** a signed-in fan sets an artist from Nearby to Home and saving fails on the first try and on the retry
- **THEN** My Artists shows the artist at Nearby again and a message says the change failed

### Requirement: A guest's hype level stays on the device

When a guest picks a hype level, it SHALL be kept on the device only, nothing SHALL be sent to the server, and My Artists SHALL show the sign-up card at the top of its list, also when the guest had closed it. The level is carried into the account when the guest signs up, as the story stories/merge-guest-data-on-signup describes.

#### Scenario: Guest changes a hype level

- **WHEN** a guest sets a followed artist to Away
- **THEN** My Artists shows Away, no request reaches the server, and the sign-up card is shown at the top of the list

### Requirement: The hype level decides highlights and pushes

A concert of the artist SHALL be highlighted on the Timetable exactly when the fan's hype level matches the concert (Home matches home-area concerts, Nearby matches home-area and nearby ones, Away matches all, Watch matches none), and a newly added concert SHALL reach the fan by push under the same matching, as the story stories/get-notified-of-new-concerts describes.

#### Scenario: Raising the level to Away

- **WHEN** a signed-in fan with home JP-13 raises an artist from Home to Away and the artist has a concert in JP-40
- **THEN** the JP-40 concert is highlighted on the Timetable, and a concert added later in JP-40 reaches the fan by push

#### Scenario: Watch

- **WHEN** a fan sets an artist to Watch
- **THEN** the artist's concerts still appear on the Timetable, none is highlighted, and no push is sent for new ones

### Requirement: The app never changes a hype level the fan set

The app SHALL raise a hype level only when the fan did not set it, and SHALL never lower one; once the fan picks a level on My Artists, or undoes a raise, that level SHALL stay until the fan changes it. A guest's picked level SHALL count as the fan's own choice after sign-up.

#### Scenario: Picked level survives a distant journey

- **WHEN** a signed-in fan sets an artist to Home on My Artists and later saves Paid for the artist's concert in the away lane
- **THEN** My Artists still shows the artist at Home

#### Scenario: Undone raise stays

- **WHEN** the app raised an artist to Away after the fan's Applied and the fan pressed 「取り消す」
- **THEN** a later Applied for another distant concert of the artist leaves it at Nearby

### Requirement: A follow list never takes back a picked level

When a signed-in fan picks a hype level, every screen that shows the artist's level SHALL show the picked one until it is saved or refused, second attempt included. A follow list that arrives meanwhile, or that was asked for before the level was saved, SHALL NOT bring the old level back.

#### Scenario: My Artists reopened while a level is being saved

- **WHEN** a signed-in fan sets ヨルシカ from Home to Away, the first attempt fails, the fan leaves My Artists and opens it again, and the second attempt succeeds
- **THEN** the reopened My Artists shows ヨルシカ at Away, before and after the second attempt

#### Scenario: Timetable opened while a level is being saved

- **WHEN** a signed-in fan sets ヨルシカ from Home to Away and opens the Timetable before the level is saved
- **THEN** the Timetable highlights ヨルシカ's concerts for Away

#### Scenario: List from before the save arrives after it

- **WHEN** a follow list is asked for, the fan sets ヨルシカ from Home to Away and the level is saved, and then the list arrives with ヨルシカ at Home
- **THEN** ヨルシカ stays at Away

### Requirement: Levels picked in a row are saved in that order

When a signed-in fan picks another hype level for an artist while an earlier one is being saved, the app SHALL send the later level only after the earlier one was answered. Once a later level is picked, the app SHALL NOT send a failed earlier one a second time and SHALL show no message about it. When the later level is refused, the last saved level SHALL show again.

#### Scenario: Another level while the first is being saved

- **WHEN** the fan sets an artist to Away and then to Nearby before Away is saved
- **THEN** Nearby is sent after Away was answered, and the account holds Nearby

#### Scenario: Another level before the second attempt

- **WHEN** the fan sets an artist to Away and then to Nearby, and saving Away fails
- **THEN** Away is not sent a second time, Nearby is saved and no failure message is shown

#### Scenario: Another level during the second attempt

- **WHEN** the fan sets an artist to Away, the first attempt fails, the fan sets it to Nearby while the second attempt is under way, and the second attempt fails
- **THEN** no failure message is shown and Nearby is sent

#### Scenario: Both levels refused

- **WHEN** an artist is at Home, the fan sets it to Away and then to Nearby, and neither can be saved
- **THEN** the artist shows Home again and one message says the change failed
