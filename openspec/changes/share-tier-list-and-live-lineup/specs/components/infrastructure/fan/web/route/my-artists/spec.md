## ADDED Requirements

### Requirement: My Artists has a list view and a Tier view

My Artists SHALL offer two views of the same followed artists: the list view, where each row has the 🔥 dots, and the Tier view (see "The Tier view"). A swap tile SHALL switch between them, for guests and signed-in fans alike. It SHALL have the same position on the screen and the same size as Discovery's swap tile (route/discovery "Swap tile switches between the Artists view and the Concerts view"), mirrored in left-handed mode. The tile SHALL follow Discovery's swap tile in look and motion (two arrows in a loop, the glyph of the view on screen large and the other view's glyph as a small badge, no text label, the same switching motion and its reduced-motion fade); the list view's glyph SHALL be three stacked lines and the Tier view's glyph three stacked bars of falling length. Its accessible name SHALL name the view a tap leads to: 「Tier 表」 on the list view and 「リスト」 on the Tier view (English: "Tier list" and "List").

The address SHALL be `/my-artists?view=tier` on the Tier view and `/my-artists` on the list view; switching SHALL rewrite it without adding a history entry. Without `view=tier` in the address, My Artists SHALL open on the view the fan used last on the same device, and on the list view when the device keeps nothing. Choosing Edit in the action menu SHALL switch to the list view and enter edit mode there.

#### Scenario: Switching views
- **WHEN** a fan on the list view taps the swap tile
- **THEN** My Artists shows the Tier view and the address becomes `/my-artists?view=tier`
- **AND** going back leaves My Artists as it would have without the switch

#### Scenario: One position on both screens
- **WHEN** a signed-in fan looks at the swap tile on Discovery and then on My Artists
- **THEN** the tile is at the same place on the screen and has the same size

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

The Tier view SHALL look like the tier list image. It SHALL show the image's title above four rows, top to bottom: AWAY, NEARBY and HOME, each holding the followed artists at that hype level, and 「画像に載せない」, below them, holding the artists the fan keeps off the tier list image and every artist at Watch. Each row SHALL have a column on its left that names it, coloured by level for AWAY, NEARBY and HOME. Each artist SHALL be a card with its name in the artist's own colour, the colour derived from the artist's name alone ("Each artist has a stable color"), as in the image; a card in 「画像に載せない」 SHALL also show its hype level. The cards SHALL be equal in size, in two columns filled from the left; a lone card SHALL keep the width of one column and SHALL NOT be stretched. Each of the three level rows SHALL state, under its name, which concerts reach the fan by push at that level, in the words of the help's tier table: AWAY 「全てのライブを通知」, NEARBY 「近くのライブも通知」, HOME 「HOMEエリアのライブを通知」. The row 「画像に載せない」 SHALL have one label, its name, and no text under it: the name says what the row does, and a first-time visitor cannot read a note about hype there. Its English label SHALL be 「Keep off the image」. A row with no artist SHALL keep its height and show an empty drop area. Under the rows SHALL be the button that shares the tier list ("My Artists offers the tier list image"). The view SHALL scroll when its content is taller than the screen. The English locale SHALL show equivalent texts.

#### Scenario: Rows follow the hype levels
- **WHEN** a fan with Vaundy at Away, King Gnu at Nearby, sumika at Home and Ado at Watch opens the Tier view
- **THEN** Vaundy is under AWAY, King Gnu under NEARBY, sumika under HOME, and Ado under 「画像に載せない」 with its level Watch

#### Scenario: Right after following
- **WHEN** a guest who has just followed 6 artists opens the Tier view
- **THEN** all 6 are under NEARBY, and AWAY and HOME show empty drop areas

#### Scenario: The kept-off row has one label
- **WHEN** a fan opens the Tier view
- **THEN** the last row is labelled 「画像に載せない」 and has no text under its name, and no row says 「Hype はそのまま」

#### Scenario: A lone card is not stretched
- **WHEN** a row holds 3 artists
- **THEN** their cards are equal in size, the third is in the left column of the second line, and the space to its right stays empty

### Requirement: Moving an artist in the Tier view

The fan SHALL move an artist to another row by dragging it onto the row, or by tapping it and then tapping the row, so that no move needs a dragging movement (WCAG 2.5.7). A drag SHALL start as soon as the fan moves a card, with no long press: a swipe that starts on a card moves the card and does not scroll the page. A tapped artist SHALL stay selected, visibly and for assistive technology, until it is moved, tapped again or another artist is tapped. A move SHALL take effect as follows:

| From | To | Effect |
|---|---|---|
| AWAY, NEARBY or HOME | another of these rows | the artist's hype level becomes that row's level, set by the fan, saved as a change made with the 🔥 dots is saved |
| AWAY, NEARBY or HOME | 「画像に載せない」 | the artist is kept off the tier list image on this device; the hype level does not change |
| 「画像に載せない」 | AWAY, NEARBY or HOME | the artist is no longer kept off the image, and its hype level becomes that row's level, set by the fan |

A move SHALL show no hype snack, because the row already says what the level does. A move whose hype save fails SHALL put the artist back in its row and show the failure message. Which artists are kept off the image SHALL be kept on the device, for a guest and for a signed-in fan alike, and SHALL survive sign-up on the same device; unfollowing an artist SHALL forget it.

#### Scenario: Move to AWAY by tapping
- **WHEN** a guest taps Vaundy under NEARBY and then taps the AWAY row
- **THEN** Vaundy is under AWAY, its hype level is Away and set by the fan, and no snack appears

#### Scenario: Move with no long press
- **WHEN** a fan on a phone puts a finger on a card under NEARBY and at once swipes it onto the AWAY row
- **THEN** the card follows the finger without the page scrolling, and the artist is under AWAY when the finger is lifted

#### Scenario: Keep an artist off the image
- **WHEN** a signed-in fan drags King Gnu from NEARBY onto 「画像に載せない」
- **THEN** King Gnu is under 「画像に載せない」 with its level Nearby, its hype level is unchanged, and the tier list image no longer shows it

#### Scenario: Bring a Watch artist onto the image
- **WHEN** a fan moves Ado, at Watch, from 「画像に載せない」 to HOME
- **THEN** Ado is under HOME and its hype level is Home

#### Scenario: Save fails
- **WHEN** a signed-in fan moves an artist to AWAY and saving fails twice
- **THEN** the artist returns to its previous row and the failure message is shown

### Requirement: The Tier view's guide moment

When the Tier view opens and no followed artist has a hype level set by the fan, My Artists SHALL show the guide moment `myArtists.tier` (global/guide-moment), for a guest and a signed-in fan alike, with the line 「遠征してでも会いたいアーティストは AWAY へ！」 (EN "Artists you'd travel to see go in AWAY!"). Its lit area SHALL run from the AWAY row down to the row that holds the artist to move: NEARBY, or HOME when NEARBY is empty. Once the line has appeared, a finger SHALL show that artist's card being carried to AWAY, repeatedly; the demonstration SHALL change no hype level, and with a reduced-motion preference it SHALL NOT be shown. The fan's first move in the Tier view SHALL end the moment and count as using it.

#### Scenario: First visit to the Tier view
- **WHEN** a guest whose 5 follows are all at the default Nearby opens the Tier view for the first time
- **THEN** the screen is dimmed except the AWAY and NEARBY rows, 「遠征してでも会いたいアーティストは AWAY へ！」 is shown, and a finger carries the card to AWAY
- **WHEN** the guest moves that artist to AWAY
- **THEN** the moment ends

#### Scenario: Sharing without moving
- **WHEN** the moment is shown and the guest taps 「この Tier 表を Share」
- **THEN** the moment closes and the device's share sheet receives the tier list image, all artists under NEARBY

#### Scenario: A fan who set a level before
- **WHEN** a signed-in fan who once set an artist to Away opens the Tier view on a new device
- **THEN** the moment does not appear

### Requirement: My Artists offers the tier list image

Under the rows of the Tier view, My Artists SHALL show the button 「この Tier 表を Share」 (EN "Share this tier list") to guests and signed-in fans alike, while it lists at least one followed artist. The page header SHALL have no Share button, and the list view SHALL offer no share of the tier list. The button SHALL NOT be shown while the list is loading.

A tap SHALL open the device's share sheet directly, with no preview, and hand it in one share the tier list image of the rows as they are now, the hashtag `#遠征Tier表` as text, and the Welcome address carrying the campaign values of a tier list share (stories/recommend-liverty-music-to-a-friend). The image SHALL be drawn before the tap. The button SHALL be disabled until the image is ready, and while no artist is under AWAY, NEARBY or HOME. When the image cannot be made, My Artists SHALL say so and offer to try again. Where the browser cannot share files, the image SHALL be downloaded instead. When the fan cancels, the Tier view SHALL stay as it was; when the share fails, the app SHALL show an error snack. When the share ends, the app SHALL send one usage analytics event stating whether it completed, was cancelled or was downloaded, how many artists the image shows and how many are kept off it; it SHALL send no share preview event for the tier list.

A share, a download or a share the fan closes without posting SHALL leave the fan on the Tier view, whatever the fan's onboarding story: onboarding forces no navigation (stories/complete-onboarding), and the Timetable stays on the bottom navigation.

#### Scenario: The list view offers no share
- **WHEN** a fan is on the list view
- **THEN** neither the page header nor the list offers to share the tier list

#### Scenario: Share from the Tier view
- **WHEN** a fan on the Tier view with 3 artists under NEARBY taps 「この Tier 表を Share」
- **THEN** the device's share sheet receives the tier list image of those 3 artists, `#遠征Tier表` and the Welcome address with `utm_campaign=tier`, and no preview is shown

#### Scenario: Share after a move
- **WHEN** a fan moves an artist from NEARBY to AWAY and then taps the button
- **THEN** the shared image shows that artist under AWAY

#### Scenario: Everyone kept off the image
- **WHEN** every followed artist is under 「画像に載せない」
- **THEN** the button under the rows is disabled

#### Scenario: Edit mode
- **WHEN** the fan chooses Edit on the Tier view
- **THEN** the list view in edit mode shows no share button

#### Scenario: Browser that cannot share files
- **WHEN** a fan taps the button in a desktop browser that cannot share files
- **THEN** the tier list image is downloaded

#### Scenario: The image cannot be made
- **WHEN** making the image fails
- **THEN** My Artists says the image could not be made and offers to try again, and the button stays disabled

#### Scenario: The tier share is reported
- **WHEN** a guest with 8 artists in the rows and 2 kept off the image completes the share
- **THEN** one tier list share event with the outcome completed, 8 artists and 2 kept off is sent, and no share preview event

### Requirement: The tier list image

The tier list image SHALL show three rows, AWAY, NEARBY and HOME in this order, each with a coloured level column on its left holding the level's name and its caption (AWAY 「全国どこでも」, NEARBY 「周辺まで」, HOME 「HOMEエリアなら」), and the artists in that row of the Tier view as cards with their names in their own colours. The cards of a row SHALL be equal in size and filled from the left; a lone card SHALL keep the width of one column and SHALL NOT be stretched. It SHALL NOT show an artist under 「画像に載せない」. It SHALL show at most 30 artists, taken from AWAY first, then NEARBY, then HOME, and say how many more there are when it leaves any out. The rows SHALL be equal in height until one holds more artists than fit, and only then SHALL that row take height from the others. No name SHALL overlap another or be drawn in type smaller than 24 px on the 1080 px wide image; a name too wide at that size SHALL be cut with 「…」. It SHALL carry the app's name above the title 「好きなアーティストのためなら どこまで行く?」, and no hashtag, closing line or address: the hashtag goes into the text of the post (global/share-preview), and the address is the post's link. The height those took SHALL go to the rows. The image SHALL contain no photograph of an artist.

#### Scenario: Rows follow the Tier view
- **WHEN** a fan has Vaundy under AWAY, King Gnu under NEARBY, sumika under HOME, Ado at Watch and Yorushika at Away kept under 「画像に載せない」
- **THEN** the image shows Vaundy under AWAY, King Gnu under NEARBY and sumika under HOME, and neither Ado nor Yorushika

#### Scenario: Nothing below the rows
- **WHEN** a fan shares a tier list of 8 artists
- **THEN** the image shows no `#遠征Tier表`, no 「君はどこまで行く?」 and no `liverty-music.app`, and the HOME row ends where those lines began

#### Scenario: More artists than fit
- **WHEN** a fan has 34 artists under NEARBY and none elsewhere
- **THEN** the image shows 30 of them and says 4 more

## MODIFIED Requirements

### Requirement: Hype header legend stays above the scrolling list

The My Artists list view SHALL display a header row showing hype tier icons and labels above the artist rows. The list SHALL scroll as one: what opens it above the header (the prompt card) scrolls away, and the header SHALL then stay at the top of the list, with no row drawn over it, except during a removed row's exit animation in a browser without nested view-transition groups. The header SHALL remain the column header of the artist table for assistive technology.

#### Scenario: Header renders with 4 columns

- **WHEN** the My Artists page renders in list view
- **THEN** the system SHALL display a header row below the page title
- **AND** the header SHALL contain 4 equally-spaced columns: 👀 Watch, 🔥 Home, 🔥🔥 Nearby, 🔥🔥🔥 Away, the same in every language
- **AND** each column SHALL vertically align with the corresponding dot stop on the artist rows

#### Scenario: Header column alignment matches artist row dot positions

- **WHEN** the header and any artist row are visible simultaneously
- **THEN** the center of each header label SHALL be horizontally aligned, within 1 px, with the center of the corresponding dot in the artist row

#### Scenario: Header remains visible during scroll

- **WHEN** the user scrolls the artist list by 300 px on a 375 × 600 px screen with 40 followed artists
- **THEN** the header SHALL stay at the same position it had before the scroll
- **AND** every header label SHALL be fully visible, with no part of a row, a dot or a track line drawn over it
- **AND** the header SHALL have a `[data-hype-header]` attribute

#### Scenario: Header takes the top once the card has scrolled away

- **WHEN** a guest with the sign-up card scrolls a long artist list
- **THEN** the card moves out of view above the header
- **AND** the header stops at the top of the list and the rows pass under it

#### Scenario: Header stays clear while a row animates out

- **WHEN** the fan removes an artist in edit mode while the list is scrolled, in a browser that supports nested view-transition groups (`view-transition-group`, CSS View Transitions 2)
- **THEN** the row's exit animation SHALL NOT draw over the header
- **WHEN** the browser does NOT support nested view-transition groups
- **THEN** rows scrolled under the header MAY be drawn over it until the exit animation ends (the flat groups of the prior behavior); once it has ended, nothing SHALL be drawn over the header

#### Scenario: Table semantics are kept

- **WHEN** a screen reader reads the artist list
- **THEN** it SHALL announce a table whose column headers are the four hype labels and whose row headers are the artist names

### Requirement: A hype change says where new concerts are pushed

When a hype level change made with the 🔥 dots on the list view applies for a signed-in fan, My Artists SHALL show one snack that says, in place words, which new concerts of the artist will reach the fan by push. The place words SHALL be 「全て」 for Away, the fan's home prefecture's short name (for example 「東京」) for Home, and that name followed by 「周辺」 (for example 「東京周辺」) for Nearby; with no home area, 「HOMEエリア」 takes the place of the prefecture name. The snack SHALL read, on one line when it fits:

| when | snack | action |
|---|---|---|
| push is on for this browser, Home, Nearby or Away | 「{{name}}の{{places}}の新着ライブをプッシュ通知します🔔」 | none |
| push is on for this browser, Watch | 「{{name}}の新着ライブはプッシュ通知しません」 | none |
| push is off for this browser, Home, Nearby or Away | 「{{name}}の{{places}}の新着ライブをプッシュ通知で受け取ろう🔔」 | the push offer (stated by the notification prompt surface) |

The English locale SHALL show equivalent texts. Push is on for this browser when the fan allowed notifications and this browser is registered for push.

When push is on, the snack for a level SHALL appear only the first time the fan picks that level on this device; later picks of the same level show no snack. When push is off, the snack SHALL appear on every change, except that Watch shows no snack then. A guest SHALL see no hype snack: the sign-up card is the guest's one prompt to sign up (global/prompt-card "One sign-up prompt on a screen"). A move in the Tier view shows no snack ("Moving an artist in the Tier view"). A change whose save fails SHALL show the failure message and no hype snack. Several changes to the same artist in a row SHALL leave only the latest snack for that artist on screen.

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
- **THEN** the change applies and no snack appears, and the sign-up card stays the only prompt to sign up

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
