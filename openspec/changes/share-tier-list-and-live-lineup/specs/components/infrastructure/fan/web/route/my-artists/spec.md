## ADDED Requirements

### Requirement: My Artists has a list view and a Tier view

My Artists SHALL offer two views of the same followed artists: the list view, where each row has the 🔥 dots, and the Tier view (see "The Tier view"). A swap tile at the bottom of the screen, on the dominant-hand side and above the bottom navigation bar and any banner, SHALL switch between them, for guests and signed-in fans alike. The tile SHALL follow Discovery's swap tile in look and motion (two arrows in a loop, the glyph of the view on screen large and the other view's glyph as a small badge, no text label, the same switching motion and its reduced-motion fade); the list view's glyph SHALL be three stacked lines and the Tier view's glyph three stacked bars of falling length. Its accessible name SHALL name the view a tap leads to: 「Tier 表」 on the list view and 「リスト」 on the Tier view (English: "Tier list" and "List").

The address SHALL be `/my-artists?view=tier` on the Tier view and `/my-artists` on the list view; switching SHALL rewrite it without adding a history entry. Without `view=tier` in the address, My Artists SHALL open on the view the fan used last on the same device, and on the list view when the device keeps nothing. Choosing Edit in the action menu SHALL switch to the list view and enter edit mode there.

#### Scenario: Switching views
- **WHEN** a fan on the list view taps the swap tile
- **THEN** My Artists shows the Tier view and the address becomes `/my-artists?view=tier`
- **AND** going back leaves My Artists as it would have without the switch

#### Scenario: The last view is remembered
- **WHEN** a fan leaves My Artists on the Tier view and later opens My Artists from the bottom navigation
- **THEN** My Artists shows the Tier view

#### Scenario: The device keeps nothing
- **WHEN** the device's storage is unavailable and the fan opens `/my-artists`
- **THEN** My Artists shows the list view

#### Scenario: Edit from the Tier view
- **WHEN** a fan on the Tier view chooses Edit in the action menu
- **THEN** My Artists shows the list view in edit mode

### Requirement: The Tier view

The Tier view SHALL show four rows, top to bottom: AWAY, NEARBY and HOME, each holding the followed artists at that hype level, and 「載せない」, holding the artists the fan keeps off the tier list image and every artist at Watch. Each artist SHALL be shown as its name in its own colour, the colour derived from the artist's name alone ("Each artist has a stable color"), as in the image; an artist in 「載せない」 SHALL also show its hype level. Each of the three level rows SHALL state, under its name, which concerts reach the fan by push at that level, in the words of the help's tier table: AWAY 「全てのライブを通知」, NEARBY 「近くのライブも通知」, HOME 「HOMEエリアのライブを通知」; 「載せない」 SHALL state 「画像に載せない（Hype はそのまま）」. A row with no artist SHALL keep its height and show an empty drop area. The view SHALL scroll when the rows are taller than the screen. The English locale SHALL show equivalent texts.

#### Scenario: Rows follow the hype levels
- **WHEN** a fan with Vaundy at Away, King Gnu at Nearby, sumika at Home and Ado at Watch opens the Tier view
- **THEN** Vaundy is under AWAY, King Gnu under NEARBY, sumika under HOME, and Ado under 「載せない」 with its level Watch

#### Scenario: Right after following
- **WHEN** a guest who has just followed 6 artists opens the Tier view
- **THEN** all 6 are under NEARBY, and AWAY and HOME show empty drop areas

### Requirement: Moving an artist in the Tier view

The fan SHALL move an artist to another row by dragging it onto the row, or by tapping it and then tapping the row, so that no move needs a dragging movement (WCAG 2.5.7). A tapped artist SHALL stay selected, visibly and for assistive technology, until it is moved, tapped again or another artist is tapped. A move SHALL take effect as follows:

| From | To | Effect |
|---|---|---|
| AWAY, NEARBY or HOME | another of these rows | the artist's hype level becomes that row's level, set by the fan, saved as a change made with the 🔥 dots is saved |
| AWAY, NEARBY or HOME | 「載せない」 | the artist is kept off the tier list image on this device; the hype level does not change |
| 「載せない」 | AWAY, NEARBY or HOME | the artist is no longer kept off the image, and its hype level becomes that row's level, set by the fan |

A move SHALL show no hype snack, because the row already says what the level does. A move whose hype save fails SHALL put the artist back in its row and show the failure message. Which artists are kept off the image SHALL be kept on the device, for a guest and for a signed-in fan alike, and SHALL survive sign-up on the same device; unfollowing an artist SHALL forget it.

#### Scenario: Move to AWAY by tapping
- **WHEN** a guest taps Vaundy under NEARBY and then taps the AWAY row
- **THEN** Vaundy is under AWAY, its hype level is Away and set by the fan, and no snack appears

#### Scenario: Keep an artist off the image
- **WHEN** a signed-in fan drags King Gnu from NEARBY onto 「載せない」
- **THEN** King Gnu is under 「載せない」 with its level Nearby, its hype level is unchanged, and the tier list image no longer shows it

#### Scenario: Bring a Watch artist onto the image
- **WHEN** a fan moves Ado, at Watch, from 「載せない」 to HOME
- **THEN** Ado is under HOME and its hype level is Home

#### Scenario: Save fails
- **WHEN** a signed-in fan moves an artist to AWAY and saving fails twice
- **THEN** the artist returns to its previous row and the failure message is shown

### Requirement: The Tier view's guide moment

When the Tier view opens and no followed artist has a hype level set by the fan, My Artists SHALL show the guide moment `myArtists.tier` (global/guide-moment) on the first artist under NEARBY, or under HOME when NEARBY is empty, with the line 「いちばんの推しを AWAY へ！」 (EN "Move your top fave to AWAY!"), for a guest and a signed-in fan alike. The fan's first move in the Tier view SHALL end it and count as using it. The Share button SHALL work while it is shown.

#### Scenario: First visit to the Tier view
- **WHEN** a guest whose 5 follows are all at the default Nearby opens the Tier view for the first time
- **THEN** the first artist under NEARBY glows with 「いちばんの推しを AWAY へ！」
- **WHEN** the guest moves that artist to AWAY
- **THEN** the moment ends

#### Scenario: Sharing without moving
- **WHEN** the moment is shown and the guest taps Share
- **THEN** the share preview opens with the tier list image, all artists under NEARBY

#### Scenario: A fan who set a level before
- **WHEN** a signed-in fan who once set an artist to Away opens the Tier view on a new device
- **THEN** the moment does not appear

### Requirement: My Artists offers the tier list image

My Artists SHALL show a Share button in the page header, the share icon followed by the label "Share" in every language, to guests and signed-in fans alike, while it lists at least one followed artist. On the list view the button SHALL switch to the Tier view. On the Tier view it SHALL open the share preview (global/share-preview) with the tier list image, and SHALL be disabled while no artist is under AWAY, NEARBY or HOME. It SHALL NOT be shown while the list is loading or in edit mode. When a fan in onboarding whose story is the tier list (stories/recommend-liverty-music-to-a-friend "A friend from a tier list makes one first") completes a share or downloads the image, My Artists SHALL open the Timetable.

#### Scenario: Share from the list view
- **WHEN** a fan on the list view taps Share
- **THEN** My Artists shows the Tier view, and the share preview does not open

#### Scenario: Share from the Tier view
- **WHEN** a fan on the Tier view with 3 artists under NEARBY taps Share
- **THEN** the share preview opens with the tier list image of those 3 artists

#### Scenario: Everyone kept off the image
- **WHEN** every followed artist is under 「載せない」
- **THEN** the Share button on the Tier view is disabled

#### Scenario: Edit mode
- **WHEN** the fan enters edit mode
- **THEN** the Share button is hidden until edit mode ends

### Requirement: The tier list image

The tier list image SHALL show three rows, AWAY, NEARBY and HOME in this order, each with the names of the artists in that row of the Tier view in their own colours, and SHALL NOT show an artist under 「載せない」. It SHALL show at most 30 artists, taken from AWAY first, then NEARBY, then HOME, and say how many more there are when it leaves any out. The rows SHALL be equal in height until one holds more artists than fit, and only then SHALL that row take height from the others. No name SHALL overlap another or be drawn in type smaller than 24 px on the 1080 px wide image; a name too wide at that size SHALL be cut with 「…」. It SHALL carry the app's name above the title 「推しのためなら どこまで行く?」, and no hashtag, closing line or address: the hashtag goes into the text of the post (global/share-preview), and the address is the post's link. The height those took SHALL go to the rows. The image SHALL contain no photograph of an artist.

#### Scenario: Rows follow the Tier view
- **WHEN** a fan has Vaundy under AWAY, King Gnu under NEARBY, sumika under HOME, Ado at Watch and Yorushika at Away kept under 「載せない」
- **THEN** the image shows Vaundy under AWAY, King Gnu under NEARBY and sumika under HOME, and neither Ado nor Yorushika

#### Scenario: Nothing below the rows
- **WHEN** a fan shares a tier list of 8 artists
- **THEN** the image shows no `#遠征Tier表`, no 「君はどこまで行く?」 and no `liverty-music.app`, and the HOME row ends where those lines began

#### Scenario: More artists than fit
- **WHEN** a fan has 34 artists under NEARBY and none elsewhere
- **THEN** the image shows 30 of them and says 4 more

## MODIFIED Requirements

### Requirement: A hype change says where new concerts are pushed

When a hype level change made with the 🔥 dots on the list view applies for a signed-in fan, My Artists SHALL show one snack that says, in place words, which new concerts of the artist will reach the fan by push. The place words SHALL be 「全て」 for Away, the fan's home prefecture's short name (for example 「東京」) for Home, and that name followed by 「周辺」 (for example 「東京周辺」) for Nearby; with no home area, 「HOMEエリア」 takes the place of the prefecture name. The snack SHALL read, on one line when it fits:

| when | snack | action |
|---|---|---|
| push is on for this browser, Home, Nearby or Away | 「{{name}}の{{places}}の新着ライブをプッシュ通知します🔔」 | none |
| push is on for this browser, Watch | 「{{name}}の新着ライブはプッシュ通知しません」 | none |
| push is off for this browser, Home, Nearby or Away | 「{{name}}の{{places}}の新着ライブをプッシュ通知で受け取ろう🔔」 | the push offer (stated by the notification prompt surface) |

The English locale SHALL show equivalent texts. Push is on for this browser when the fan allowed notifications and this browser is registered for push.

When push is on, the snack for a level SHALL appear only the first time the fan picks that level on this device; later picks of the same level show no snack. When push is off, the snack SHALL appear on every change, except that Watch shows no snack then. A guest SHALL see no hype snack: the sign-up banner is the guest's one prompt to sign up (global/signup-prompt-banner "One sign-up prompt on a screen"). A move in the Tier view shows no snack ("Moving an artist in the Tier view"). A change whose save fails SHALL show the failure message and no hype snack. Several changes to the same artist in a row SHALL leave only the latest snack for that artist on screen.

#### Scenario: First pick of Away with push on

- **WHEN** a signed-in fan with home JP-13 whose browser receives push sets ヨルシカ to Away for the first time on this device
- **THEN** a snack reads 「ヨルシカの全ての新着ライブをプッシュ通知します🔔」

#### Scenario: Second pick of the same level

- **WHEN** that fan later sets YOASOBI to Away
- **THEN** the change applies and no snack appears

#### Scenario: Nearby with push off

- **WHEN** a signed-in fan with home JP-13 whose notification permission is undecided sets Vaundy to Nearby, for the second time that day
- **THEN** a snack reads 「Vaundyの東京周辺の新着ライブをプッシュ通知で受け取ろう🔔」 with the push offer as its action

#### Scenario: Watch for the first time

- **WHEN** a signed-in fan whose browser receives push sets King Gnu to Watch for the first time on this device
- **THEN** a snack reads 「King Gnuの新着ライブはプッシュ通知しません」

#### Scenario: No home area

- **WHEN** a signed-in fan with no home area and push off sets ヨルシカ to Home
- **THEN** a snack reads 「ヨルシカのHOMEエリアの新着ライブをプッシュ通知で受け取ろう🔔」 with the push offer as its action

#### Scenario: Guest picks Home

- **WHEN** a guest sets ヨルシカ to Home with the 🔥 dots
- **THEN** the change applies and no snack appears, and the sign-up banner stays the only prompt to sign up

#### Scenario: Quick changes to one artist

- **WHEN** a signed-in fan with push on sets ヨルシカ to Home and then to Away within a second, and both levels are picked for the first time
- **THEN** only the snack for Away remains on screen

#### Scenario: Save fails

- **WHEN** a signed-in fan changes a hype level and saving fails twice
- **THEN** the failure message is shown and no hype snack is shown

### Requirement: The screen's address

My Artists SHALL be served at `/my-artists`, with `view=tier` for the Tier view ("My Artists has a list view and a Tier view").

#### Scenario: The screen's address
- **WHEN** a fan taps the My Artists tab and My Artists opens on the list view
- **THEN** the address bar shows `/my-artists`

#### Scenario: Link to the Tier view
- **WHEN** a fan opens `/my-artists?view=tier`
- **THEN** My Artists shows the Tier view

## REMOVED Requirements

### Requirement: The hype dots' guide moment

**Reason**: Two guide moments in a row (the My Artists tab, then the dots) were the second of two tutorials a new fan met before seeing any value; the Tier view's guide moment, at the place the fan makes the tier list, replaces both.
**Migration**: The moment `myArtists.hype` is no longer requested; its "shown once" mark on devices is left unused.

### Requirement: My Artists list-view only

**Reason**: My Artists now has a list view and a Tier view ("My Artists has a list view and a Tier view"). The grid view this requirement removed stays removed.
**Migration**: None.

### Requirement: View Toggle (List / Grid)

**Reason**: My Artists has no grid view; the requirement contradicts the views My Artists has.
**Migration**: None. The code has had only the list.

### Requirement: Grid (Festival) View

**Reason**: My Artists has no grid view; the requirement contradicts the views My Artists has.
**Migration**: None. The code has had only the list.
