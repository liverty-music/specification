## ADDED Requirements

### Requirement: The live lineup images

The live lineup images SHALL show the upcoming concerts of one calendar year that the fan's Ticket Journey marks as Paid, Tracking, Applied or Unpaid, and no other concert: not one marked Lost, and not one without a journey. The year SHALL be the current year in Japan, or the next one in December. The filters set on Timetable SHALL NOT change the images. Each concert SHALL show its date, its artist's name and its venue's name. When several Artists perform, the concert's artist SHALL be the one the fan follows at the highest hype level, the earliest in display order among equals, as in a Notification (components/entity/notification).

There SHALL be two images of the same concerts, each carrying the app's name and the title 「2027 参戦予定」 (with the year in question), and no hashtag, closing line or address: the hashtag 「#2027年参戦予定」 goes into the text of the post (global/share-preview), and the address is the post's link. The height those took SHALL go to the concerts:
- **Festival poster**: the artists as a festival's line-up, the name larger the higher the artist's hype level.
- **Festival timetable**: three columns, AWAY STAGE, NEARBY STAGE and HOME STAGE, chosen by the artist's hype level and not by the distance to the venue, and one row for each month that has a concert; concerts in the same column and month are stacked.

In both, a Paid concert SHALL be drawn solid, and a Tracking, Applied or Unpaid concert in outline, named 「チケット狙い中」. An artist at Watch SHALL be drawn as one at Home. The images SHALL show at most 12 concerts, Paid ones first and the soonest first among each, and say how many more there are when they leave any out. No text SHALL overlap other text or run off an image.

#### Scenario: Ticket Journey decides what is drawn
- **WHEN** a fan in December 2026 has a 2027 concert marked Paid, one marked Tracking, one marked Lost and one with no journey
- **THEN** both images show the Paid concert solid and the Tracking concert in outline under 「チケット狙い中」, and neither of the others

#### Scenario: The column does not tell where the fan lives
- **WHEN** a fan living in Tokyo has an artist at Away and a Paid concert of that artist in Tokyo
- **THEN** the festival timetable shows the concert under AWAY STAGE

#### Scenario: Several artists play one concert
- **WHEN** a fan with Ado at Nearby and Vaundy at Away has a Paid concert where both perform
- **THEN** each image shows the concert once, under Vaundy and at the Away level

#### Scenario: A full year
- **WHEN** a fan has 12 marked concerts in 2027, one in each month
- **THEN** the festival timetable shows 12 rows, each named by its month, and no text overlaps

#### Scenario: One month in one column
- **WHEN** a fan has three marked concerts in May, all of artists at Away
- **THEN** the festival timetable stacks the three under AWAY STAGE in the row of May

#### Scenario: This year's concerts in December
- **WHEN** a fan on 2026-12-20 has a Paid concert on 2026-12-28 and one on 2027-02-20
- **THEN** the images are titled 2027 and show only the concert on 2027-02-20

#### Scenario: More concerts than fit
- **WHEN** a fan has 20 marked concerts in 2027
- **THEN** each image shows 12 of them and says 8 more

### Requirement: Share an image of upcoming concerts

Timetable SHALL offer a share action to a signed-in fan whenever it shows at least one upcoming concert, and SHALL NOT offer it to a guest: a guest has no Ticket Journey, so the images would always be empty, and account-only features are hidden from guests (stories/roam-app-as-guest "Account-Only Features Hidden, Not Blocked"). A guest shares the tier list from My Artists instead. The action SHALL open the share preview (global/share-preview) with the two live lineup images, the festival poster first. When the live lineup would show no concert, the preview SHALL instead say how to add one for that year, 「2027年に行きたいライブを開いて、チケット販売の通知を受け取ろう。ここに並びます」 (EN "Open a 2027 concert you want to see and get its ticket alerts. It will show up here."), and SHALL offer no share button. While the fan's Ticket Journeys are being read the preview SHALL show its placeholder, and when they cannot be read it SHALL say so and offer to try again. The share's address SHALL carry the campaign values of a timetable share (stories/recommend-liverty-music-to-a-friend), and its usage analytics event SHALL state which images were shared and how many concerts they show.

#### Scenario: Share the live lineup
- **WHEN** a signed-in fan with 5 concerts in the live lineup uses the share action, keeps the poster selected and completes the share
- **THEN** the share sheet receives the festival poster and the Welcome address with `utm_campaign=timetable`, and one share event with the outcome completed, the poster and 5 concerts is sent

#### Scenario: A guest sees no share action
- **WHEN** a guest opens a Timetable that shows 12 concerts
- **THEN** the Timetable offers no share action

#### Scenario: A fan has marked no concert
- **WHEN** a signed-in fan with no Ticket Journey uses the share action
- **THEN** the preview says to open a concert and get its ticket alerts, and offers no share button

#### Scenario: Only another year is marked
- **WHEN** a signed-in fan in December 2026 has marked only concerts in 2026 and uses the share action
- **THEN** the preview says to open a 2027 concert and get its ticket alerts

#### Scenario: Ticket Journeys cannot be read
- **WHEN** a signed-in fan uses the share action and reading the Ticket Journeys fails
- **THEN** the preview says the images could not be made and offers to try again, and does not say how to add a concert

#### Scenario: Nothing to share
- **WHEN** Timetable shows no upcoming concert
- **THEN** the share action is not offered

## MODIFIED Requirements

### Requirement: Data-ready side effects gate on observed data arrival
Side effects that must only run once a route's data is genuinely present (e.g. the Timetable post-signup/guest celebration and the onboarding-completion latch) SHALL be triggered by observing the arrival of that data, NOT by relying on the router having awaited the fetch before the view attaches. Every arrival of the timetable SHALL count as an arrival, including one served from concert data already fetched earlier in the same session.

#### Scenario: Celebration fires only once the timetable is real
- **WHEN** the Timetable loads data non-blocking and the data arrives after the view has attached
- **THEN** the celebration decision SHALL be evaluated when the loaded data is observed to be present
- **AND** the celebration SHALL NOT be presented over a still-loading (spinner) timetable

#### Scenario: Completion latch waits for engagement data
- **WHEN** the onboarding-completion latch condition depends on loaded follow/engagement data
- **THEN** the latch SHALL be evaluated upon observed arrival of that data
- **AND** it SHALL NOT short-circuit on not-yet-loaded state when the route attaches

#### Scenario: Home area chosen on arrival, timetable served from session data
- **WHEN** a guest in onboarding who follows at least one artist arrives at the Timetable without a home area
- **AND** the guest chooses a home area in the home-area prompt
- **AND** the timetable then appears from concert data already fetched earlier in the same session
- **THEN** the celebration decision SHALL be evaluated exactly once
- **AND** the onboarding-completion latch SHALL be evaluated exactly once
