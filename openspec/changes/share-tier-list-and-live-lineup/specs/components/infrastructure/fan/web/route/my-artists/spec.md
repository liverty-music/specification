## ADDED Requirements

### Requirement: My Artists offers the tier list image

My Artists SHALL show a Share button in the page header, the share icon followed by the label "Share" in every language, to guests and signed-in fans alike, while at least one followed artist has a hype level other than Watch. The button SHALL open the share preview (global/share-preview) with the tier list image. It SHALL be drawn with emphasis once any followed artist has a hype level other than the default Nearby. It SHALL NOT be shown while the list is loading or in edit mode.

#### Scenario: A guest's first tier list
- **WHEN** a guest who follows three artists sets one of them to Away
- **THEN** the Share button in the header becomes emphasised, and tapping it opens the share preview with the tier list

#### Scenario: Only Watch artists
- **WHEN** every followed artist is at Watch
- **THEN** the Share button is not shown

#### Scenario: Edit mode
- **WHEN** the fan enters edit mode
- **THEN** the Share button is hidden until edit mode ends

### Requirement: The tier list image

The tier list image SHALL show three rows, AWAY, NEARBY and HOME in this order, each with the names of the followed artists at that hype level in their own colours, and SHALL NOT show an artist at Watch. It SHALL show at most 30 artists, taken from AWAY first, then NEARBY, then HOME, and say how many more there are when it leaves any out. The rows SHALL be equal in height until one holds more artists than fit, and only then SHALL that row take height from the others. No name SHALL overlap another or be drawn in type smaller than 24 px on the 1080 px wide image; a name too wide at that size SHALL be cut with 「…」. It SHALL carry the title 「推しのためなら どこまで行く?」, the hashtag `#遠征Tier表`, the line 「君はどこまで行く?」 and the app's address. The image SHALL contain no photograph of an artist.

#### Scenario: Rows follow the hype levels
- **WHEN** a fan has Vaundy at Away, King Gnu at Nearby, sumika at Home and Ado at Watch
- **THEN** the image shows Vaundy under AWAY, King Gnu under NEARBY and sumika under HOME, and Ado nowhere

#### Scenario: More artists than fit
- **WHEN** a fan has 34 artists at Nearby and none elsewhere
- **THEN** the image shows 30 of them and says 4 more

## MODIFIED Requirements

### Requirement: The hype dots' guide moment

When My Artists lists at least one followed artist and no followed artist has a hype level other than the default Nearby, My Artists SHALL show a guide moment on the first row's 🔥 dots, for a guest and for a signed-in fan alike, with the line 「あなたのライブ参戦 Tier 表を作ってシェアしてみよう！」 (EN "Make your live tier list and share it!"). The dots SHALL light up from left to right without changing the level. When the home-area sheet opens on My Artists, the moment SHALL wait until the sheet closes. The fan's first hype change SHALL end it and count as using it; the hype snack then says what the level does.

#### Scenario: A guest opens My Artists
- **WHEN** a guest whose follows are all at Nearby opens My Artists and has a home area
- **THEN** the first row's 🔥 dots light up and 「あなたのライブ参戦 Tier 表を作ってシェアしてみよう！」 is shown
- **WHEN** the guest sets that artist to Away
- **THEN** the moment ends and the hype snack for Away appears

#### Scenario: After the home-area sheet
- **WHEN** a guest without a home area opens My Artists
- **THEN** the moment appears only after the guest chooses an area and the sheet closes

#### Scenario: A fan who set a level before
- **WHEN** a signed-in fan with one artist at Away opens My Artists on a new device
- **THEN** the hype dots' moment does not appear

## REMOVED Requirements

### Requirement: View Toggle (List / Grid)

**Reason**: My Artists has no grid view; the requirement contradicts "My Artists list-view only".
**Migration**: None. The code has had only the list.

### Requirement: Grid (Festival) View

**Reason**: My Artists has no grid view; the requirement contradicts "My Artists list-view only".
**Migration**: None. The code has had only the list.
