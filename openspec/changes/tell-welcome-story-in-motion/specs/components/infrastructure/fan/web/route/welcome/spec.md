# Spec Delta

## ADDED Requirements

### Requirement: Screen 1 tells its story step by step

Screen 1 SHALL play its story when it has first taken the place of the opening on a visit: cards of the three places a fan patrols (アーティスト公式サイト, SNS, チケット販売サイト) come and fill the screen; one stroke strikes them out; 「パトロールはもう終わり」 is written and leaves; the hero title is written; 「あなたが 追う」 appears, and 「Liverty Music が」 pushes 「あなたが」 out; 「あなたは 行く だけ」 follows; its button comes last.

#### Scenario: The story of Screen 1
- **WHEN** a guest scrolls from the opening to Screen 1 and does nothing
- **THEN** the steps are seen in this order, one after the other
- **AND** at the end the hero title, 「Liverty Music が 追う」, 「あなたは 行く だけ」, the language choice and the button stand on Screen 1, and no card of a patrolled place is left

#### Scenario: English
- **WHEN** a guest whose language is English sees the story
- **THEN** the cards read "Official sites", "Socials" and "Ticket sites", the line that leaves reads "No more patrolling", "You track" becomes "Liverty Music tracks", and "You just go" follows

#### Scenario: The same for every visitor
- **WHEN** one visitor comes from an advertisement and another from a shared tier list
- **THEN** both see the same story on Screen 1 and on Screen 2

### Requirement: Screen 2 tells its story step by step

When preview data is available, Screen 2 SHALL play its story when it first comes into view on a visit: 「アーティストをフォローするだけで」 is written; new-concert notifications arrive under it, each pushing the earlier ones down; they spin into their cards of the demo timetable, which fills the screen, and the other cards follow; a silver and a gold tape, shot from below, carry 「あなただけの」 and 「タイムテーブルに！」 across it; the actions come last.

#### Scenario: The story of Screen 2
- **WHEN** a guest with preview data reaches Screen 2 and does nothing
- **THEN** the steps are seen in this order, and at the end the timetable, the two tapes and the actions stand on Screen 2

#### Scenario: English
- **WHEN** a guest whose language is English sees the story
- **THEN** the line above the notifications reads "Just follow your artists", and the tapes read "Your very own" and "timetable!"

### Requirement: The notifications of Screen 2 become cards of the timetable

Screen 2 SHALL show one notification for each lane that has a card in view, three when all lanes have one, each for another artist where the cards in view allow it. A notification SHALL look like the app's new-concert push notification and name the artist of the card it becomes.

#### Scenario: Three lanes
- **WHEN** the demo timetable in view has cards in the HOME, NEAR and AWAY lanes
- **THEN** three notifications arrive, and each one lands on the card of its own artist, one in each lane

#### Scenario: A lane without a card
- **WHEN** no card in view is in the HOME lane
- **THEN** two notifications arrive, for the NEAR and the AWAY lane

### Requirement: Screen 2 shows a period with a card in every lane

The demo timetable of Screen 2 SHALL fill the screen with date rows and SHALL NOT scroll. Its first row SHALL be the date from which the rows in view hold a concert in each of the three lanes and the most concerts in all; the earliest such date when several are equal. When no such date exists, it SHALL start at the first date with a concert.

#### Scenario: The fullest period
- **WHEN** the rows from 2027-01-10 in view hold 6 concerts without one in the HOME lane, and those from 2027-02-18 hold 9 concerts in all three lanes
- **THEN** the first row is 2027-02-18

#### Scenario: Never every lane
- **WHEN** no rows that fit the screen hold a concert in all three lanes
- **THEN** the timetable starts at the first date with a concert

#### Scenario: A swipe on the timetable
- **WHEN** the visitor swipes down on the timetable of Screen 2
- **THEN** the page moves towards Screen 1, and the rows of the timetable stay

### Requirement: The demo needs five artists with concerts

When fewer than 5 of the curated artists have an upcoming concert, or their concerts have not arrived when the story of Screen 1 ends, Screen 2 SHALL NOT be shown on that visit, and Screen 1 offers the actions itself ("Passkey Authentication CTA").

#### Scenario: Too few artists with concerts
- **WHEN** fewer than 5 curated artists have an upcoming concert
- **THEN** no demo is shown and the hero shows its call to action

#### Scenario: The concerts arrive late
- **WHEN** the concerts arrive 3 seconds after Screen 1 showed `[Get Started]` at the end of its story
- **THEN** the actions of Screen 1 stay as they are, and no Screen 2 appears below

### Requirement: The tapes stand out from the timetable

From the moment the tapes are shot, the timetable of Screen 2 SHALL lie under a thin pale haze and be slightly blurred, so that the two tapes are what the visitor reads; the lane names HOME, NEAR and AWAY SHALL stay sharp. The tapes SHALL shine like metal foil, and their words SHALL be printed on them in the brand typeface. A tap on a card SHALL still open its concert.

#### Scenario: The timetable steps back
- **WHEN** the tapes are across the timetable
- **THEN** the cards and dates are hazed and blurred, HOME, NEAR and AWAY are sharp, and both tapes are readable

#### Scenario: A card under the haze
- **WHEN** the story of Screen 2 has ended and the visitor taps a card beside the tapes
- **THEN** the concert sheet opens for that concert

#### Scenario: A browser that cannot draw foil
- **WHEN** the browser offers no 3D drawing, or takes it away
- **THEN** the two tapes stand in place as flat silver and gold bands with the same words

### Requirement: The lines of the story are written by hand

「パトロールはもう終わり」, the hero title and 「アーティストをフォローするだけで」 SHALL appear in the brand typeface as if a pen wrote them: letter after letter, each letter stroke after stroke in the order in which it is written. Where the brand typeface has not arrived, or a letter has no stroke data, the letter SHALL appear whole at its turn.

#### Scenario: A letter is written
- **WHEN** the hero title reaches 「大」
- **THEN** its horizontal stroke is drawn first, then the left-falling one, then the right-falling one

#### Scenario: The brand typeface has not arrived
- **WHEN** Screen 1 writes its title and the brand typeface has not been fetched yet
- **THEN** the letters appear one by one in the fallback typeface at the same times, and the story does not wait

### Requirement: The story keeps its time on every device

Without a tap, the button of Screen 1 SHALL come 12 seconds and the actions of Screen 2 8 seconds after the story of that screen started, each within 0.5 seconds. On a device that draws late, the picture SHALL lose resolution or frames instead of taking longer.

#### Scenario: A slow device
- **WHEN** a device draws 20 pictures a second and the visitor does nothing
- **THEN** the button of Screen 1 comes between 11.5 and 12.5 seconds after its story started

### Requirement: The actions wait for the end of the story

Until the end of its story, Screen 1 SHALL NOT show its button and Screen 2 SHALL NOT show `[Get Started]`, `[Log In]` and the "can't sign in" link; a tap where they will stand SHALL count as any other tap. They then come up from below, and the primary button lights up in the brand accent colour. On Screen 1 without preview data this SHALL hold for the actions it shows itself.

#### Scenario: No button while the story plays
- **WHEN** Screen 1 writes the hero title
- **THEN** no button is seen below it, and only the language choice can be tapped

#### Scenario: The actions of Screen 2 arrive
- **WHEN** the story of Screen 2 has ended
- **THEN** `[Get Started]` stands full-width in the brand accent colour, with `[Log In]` and the "can't sign in" link below it, each at least 48px high

### Requirement: A tap winds the story forward to the next message

A tap anywhere on a screen whose story plays, its cards and notifications included but not the language choice, SHALL wind the story forward within 0.3 seconds to the next of its resting points, where a message stands whole, and the story SHALL go on from there at its own pace. It SHALL NOT jump to the end of the story.

#### Scenario: Taps through Screen 1
- **WHEN** the visitor taps five times on Screen 1, each time after the story has gone on
- **THEN** the taps lead in this order to: the screen full of cards; 「パトロールはもう終わり」 written; the hero title written; 「あなたが 追う」; the button

#### Scenario: Taps through Screen 2
- **WHEN** the visitor taps four times on Screen 2, each time after the story has gone on
- **THEN** the taps lead in this order to: 「アーティストをフォローするだけで」 with every notification; the timetable with every card; both tapes with their words; the actions

### Requirement: A message that leaves can be read after a tap

After a tap led to a message that leaves the screen again, the message SHALL stand still long enough to be read before the story goes on.

#### Scenario: How long a message stands
- **WHEN** a tap led to one of these resting points and the visitor does nothing more
- **THEN** it stays whole for at least the time in this table:

| resting point | time |
|---|---|
| the screen full of cards | 0.4 s |
| 「パトロールはもう終わり」 | 1.3 s |
| 「あなたが 追う」 | 0.5 s |
| 「アーティストをフォローするだけで」 with the notifications | 1.3 s |
| the timetable before the tapes | 0.4 s |

### Requirement: Quick taps count as one

Taps that follow a tap within 0.4 seconds SHALL count as part of it, so that no message is passed unseen. The actions of a screen SHALL take no tap in the first 0.4 seconds after they came, nor from taps that go on without such a pause.

#### Scenario: Five quick taps
- **WHEN** the visitor taps five times within 0.3 seconds while the cards fill Screen 1
- **THEN** the story goes on from the screen full of cards, the first resting point

#### Scenario: Tapping as the button comes
- **WHEN** the visitor keeps tapping every 0.1 seconds where the button of Screen 1 appears
- **THEN** the page does not move to Screen 2 until they pause for 0.4 seconds and tap again

### Requirement: The story holds nobody

The visitor SHALL be able to scroll while a story plays. Going on to Screen 2 SHALL leave Screen 1 at the end of its story. A story SHALL stand still while its screen is out of sight or the page is in the background, and go on when it is seen again. A story that has ended SHALL NOT play again on that visit.

#### Scenario: A swipe during the story of Screen 1
- **WHEN** the visitor swipes to Screen 2 while Screen 1 plays, and swipes back
- **THEN** Screen 2 came into view at once, and Screen 1 shows the end of its story

#### Scenario: Back to the opening
- **WHEN** the visitor goes back to the opening during the story of Screen 1 and returns after 30 seconds
- **THEN** the story goes on from the step it stood at

#### Scenario: Another app
- **WHEN** the visitor switches to another app during a story and comes back
- **THEN** the story goes on from the step it stood at

### Requirement: The story can be read and passed without seeing it

Assistive technology SHALL find the texts a screen ends with, as whole lines, from the first moment the screen is in view, and SHALL NOT meet the letters, cards, notifications and tapes of the story one by one. The actions of the screen SHALL be reachable by keyboard and assistive technology from that moment; when one of them receives the focus, the story SHALL be at its end at once.

#### Scenario: A screen reader
- **WHEN** a screen reader reads Screen 1 one second after its story started
- **THEN** it reads the hero title as one heading, 「Liverty Music が 追う」, 「あなたは 行く だけ」 and the button

#### Scenario: Tab during the story
- **WHEN** the visitor moves the focus with Tab from the language choice to the button while Screen 1 plays
- **THEN** the story is at its end, and the focused button is seen

### Requirement: Reduced motion shows the end of the story

When the device asks for reduced motion, Screen 1 and Screen 2 SHALL show the end of their stories at once, without cards, notifications or flying tapes, and nothing on them SHALL move. A change of the device's setting while a story plays SHALL take effect without a reload.

#### Scenario: Reduced motion
- **WHEN** the device asks for reduced motion and a guest scrolls through Welcome
- **THEN** Screen 1 shows its title, its two lines and its button, and Screen 2 its timetable, its two tapes at rest and its actions, each at once

#### Scenario: The setting changes during the story
- **WHEN** the device starts to ask for reduced motion while Screen 1 plays
- **THEN** Screen 1 shows the end of its story

### Requirement: The story fits every screen

Every line, notification and tape text of the stories SHALL lie whole inside the viewport, at any width from 320px and on a phone on its side, on a large window in the same composition as on a phone. The handwritten lines and the words on the tapes SHALL be sized to the screen, 22px or larger. Only the actions Screen 1 shows without preview data may need a scroll ("Screen 1 can be read on a low screen").

#### Scenario: A small phone
- **WHEN** Welcome is shown on a viewport of 320×568px in Japanese and in English
- **THEN** no letter of a line, of a notification or of a tape is cut off at any resting point, and the actions are whole

#### Scenario: A phone on its side during the story
- **WHEN** Welcome is shown on a viewport of 740×320px
- **THEN** no letter of a line, of a notification or of a tape is cut off at any resting point, and with preview data the button of Screen 1 is whole without a scroll

#### Scenario: A PC
- **WHEN** Welcome is shown on a viewport of 1280×800px
- **THEN** the same story is seen, the timetable fills the width, and both tapes cross it with their words whole

### Requirement: The story does not flash

The stories of Screen 1 and Screen 2 SHALL NOT flash more than 3 times within any 1 second over more than 25% of the viewport, measured as "No opening film flashes" measures it, whether or not the visitor taps.

#### Scenario: Both stories stay within the limit
- **WHEN** both stories are measured on a phone-shaped and on a PC-shaped screen, once without a tap and once with a tap every 0.5 seconds
- **THEN** in every 1-second window at most 25% of the picture flashes more than 3 times

### Requirement: The opening leads a guest with a timetable back to it

When the guest's onboarding is complete and they follow at least one artist, the opening SHALL offer 「自分のタイムテーブルを開く」 (EN "Open my timetable") as its primary action, which opens the Timetable, and `[Log In]` as a text button below it with the "can't sign in" link.

#### Scenario: A guest comes back
- **WHEN** a guest whose onboarding is complete and who follows 5 artists opens Welcome and taps 「自分のタイムテーブルを開く」
- **THEN** the Timetable opens with the concerts of those artists, and no sign-in is asked for

### Requirement: The opening offers Log In to a fan who signed out

When onboarding is complete and the device holds no followed artist, as after a sign-out, the opening SHALL offer `[Log In]` as its primary action, with the "can't sign in" link below it. While the guest is still in onboarding, the opening SHALL offer no action.

#### Scenario: A fan who signed out
- **WHEN** a fan signs out and Welcome opens
- **THEN** the opening offers `[Log In]` and the "can't sign in" link

#### Scenario: A first visitor
- **WHEN** a visitor opens Welcome for the first time
- **THEN** the opening shows no action, and only the scroll control leads on

#### Scenario: A guest who stopped halfway
- **WHEN** a guest who follows 2 artists and has not completed onboarding opens Welcome
- **THEN** the opening shows no action

### Requirement: The opening's actions come and go with its scroll control

The actions of the opening SHALL be shown and hidden together with its scroll control, so that none is seen while the film plays. Each SHALL be at least 48px high, and none SHALL cover the service name, "Tap to play" or the scroll control.

#### Scenario: Hidden while the film plays
- **WHEN** a fan who signed out taps the waiting picture
- **THEN** no action is shown until the name is complete, and then `[Log In]` appears with the scroll control

### Requirement: The story is reported

Welcome SHALL send: story-finished when the actions of a screen come, at most once per screen and visit, with the screen and the number of taps that wound it forward; demo-viewed when Screen 2 first comes into view on a visit; and opening-continued when a guest takes an action of the opening, with whether it leads to the Timetable or to sign-in. A story that did not play to its actions SHALL NOT be reported as finished. All three SHALL follow the fan's analytics choice.

#### Scenario: Two taps on Screen 1
- **WHEN** the visitor taps twice during the story of Screen 1 and then waits for its button
- **THEN** one story-finished event with Screen 1 and 2 taps is sent

#### Scenario: Scrolled past
- **WHEN** the visitor scrolls to Screen 2 before the button of Screen 1 came
- **THEN** one demo-viewed event and no story-finished event for Screen 1 is sent

#### Scenario: Reduced motion is not a finished story
- **WHEN** the device asks for reduced motion and a guest scrolls through Welcome
- **THEN** one demo-viewed event and no story-finished event is sent

#### Scenario: Back to the timetable
- **WHEN** a guest taps 「自分のタイムテーブルを開く」 on the opening
- **THEN** one opening-continued event that names the Timetable is sent

#### Scenario: Analytics off for the story
- **WHEN** a guest who turned Analytics off sees both stories
- **THEN** none of the three events is sent

## MODIFIED Requirements

### Requirement: Hero Screen Scroll Affordance

The landing page Screen 1 SHALL provide a single, clearly labeled affordance that invites the user to reveal the guided demo below, whenever the demo is rendered. It SHALL be the only control on Screen 1 besides the language switcher when the demo is present, and SHALL come at the end of the story of Screen 1 ("The actions wait for the end of the story").

#### Scenario: Scroll affordance button is rendered when preview is available

- **WHEN** an unauthenticated user sees the end of the story of Screen 1, and preview data is available
- **THEN** the system SHALL display a labeled scroll-affordance button within Screen 1
- **AND** the button SHALL be rendered as a `<button>` element
- **AND** the button SHALL have a minimum tap target of 48×48px
- **AND** the button SHALL be focusable via keyboard navigation
- **AND** the visible focus indicator SHALL be preserved under keyboard focus

#### Scenario: Tapping the scroll affordance reveals the preview

- **WHEN** the user taps or activates the scroll-affordance button
- **THEN** the system SHALL scroll the viewport to the guided demo below the hero
- **AND** the scrolling SHALL use smooth-scroll animation by default

#### Scenario: Reduced motion preference disables smooth scroll

- **WHEN** the user has `prefers-reduced-motion: reduce` set in their environment
- **AND** the user activates the scroll-affordance button
- **THEN** the system SHALL jump directly to the demo without a smooth-scroll animation

#### Scenario: Button label is localized

- **WHEN** the landing page is rendered in Japanese
- **THEN** the button label SHALL display the Japanese scroll-affordance label
- **WHEN** the landing page is rendered in English
- **THEN** the button label SHALL display the English scroll-affordance label

### Requirement: Welcome Page Language Switcher

The landing page SHALL provide a language toggle for unauthenticated users to switch between supported locales without requiring sign-in. It SHALL be there from the first moment of Screen 1. A switch while the story of Screen 1 plays SHALL start that story again in the new language; after its end, the texts SHALL change in place.

#### Scenario: Language toggle visible on welcome page
- **WHEN** an unauthenticated user visits the welcome page
- **THEN** the system SHALL display a language toggle at the top trailing corner of Screen 1, before, during and after its story
- **AND** the toggle SHALL show all supported languages (EN, JA)
- **AND** the current active language SHALL be visually distinguished (e.g., bold or underline)

#### Scenario: Switching language on welcome page
- **WHEN** the user taps a language option
- **THEN** the system SHALL call `i18n.setLocale(lang)` to update all translated strings immediately
- **AND** the system SHALL persist the choice via `localStorage.setItem('language', lang)`
- **AND** no page reload SHALL be required

#### Scenario: Language preference persists across sessions
- **WHEN** the user selects a language on the welcome page and later returns
- **THEN** the i18next language detector SHALL read the persisted `language` key from localStorage
- **AND** the application SHALL start in the previously selected language

### Requirement: Interactive Timetable Detail

Screen 2 SHALL present the concert auto-collection pillar as the product's own timetable, filling the screen, and SHALL make its concert cards interactive, once its story has ended, so that activating a card opens the product's real concert detail view. The detail view SHALL surface the official-information link, venue information, and the calendar affordance.

#### Scenario: Timetable shown as a composed frame

- **WHEN** the story of Screen 2 has reached the timetable
- **THEN** the system SHALL display the concert timetable over the whole screen, from its lane names at the top edge down to the bottom edge
- **AND** the system SHALL communicate that this timetable is auto-collected from the user's followed artists, by 「アーティストをフォローするだけで」 and the notifications that become its cards

#### Scenario: Timetable absent without preview data

- **WHEN** preview data is unavailable
- **THEN** the system SHALL NOT render the demo or the timetable
- **AND** the landing page SHALL fall back to the hero inline CTA behavior defined by `Passkey Authentication CTA`

### Requirement: Landing Page Value Pillars Scope

The landing page SHALL communicate only the product capabilities that currently exist: concert-information auto-collection, ticket and goods information, and new-concert push notifications. The landing page SHALL NOT advertise capabilities that are not currently offered, and SHALL NOT present device-frame chrome, usage statistics, social-proof material, or a promotional name marquee as value signals.

#### Scenario: Only existing capabilities are advertised

- **WHEN** the landing page renders its demo and value content
- **THEN** the system SHALL present only concert-information auto-collection, ticket and goods information, and new-concert push notifications
- **AND** the system SHALL NOT present any capability that is not currently offered
- **AND** the system SHALL NOT present usage statistics, social-proof material, or a promotional name marquee as value signals

### Requirement: Sign-in help link next to Log In

Wherever the welcome page shows the `[Log In]` CTA, it SHALL show a "can't sign in" text link next to it that opens the sign-in help screen. The link SHALL be a native link with a minimum tap target of 48px height.

#### Scenario: Link below Log In

- **WHEN** an unauthenticated user sees the `[Log In]` CTA on Screen 2, in the Screen 1 fallback or on the opening
- **THEN** a "can't sign in" link is shown beside or directly below it

#### Scenario: Link opens the sign-in help screen

- **WHEN** the user taps the "can't sign in" link
- **THEN** the app navigates to `/sign-in-help`

### Requirement: The Welcome demo timetable shows live concerts of curated artists

The demo timetable on Screen 2 of Welcome SHALL show live concerts of a curated list of popular artists, whose ids and display names come from the app's runtime configuration. It SHALL ask ConcertService for those artists' concerts as seen from a fixed home of Tokyo (JP, JP-13), so the concerts are sorted into the home, nearby and away lanes as for a fan living there. Tapping a concert card SHALL open the concert sheet, as "Interactive Timetable Detail" describes.

#### Scenario: Live concerts from Tokyo
- **WHEN** the Welcome page loads and at least 5 curated artists have upcoming concerts
- **THEN** the demo timetable shows their concerts in the home, nearby and away lanes as seen from Tokyo

#### Scenario: A card opens the concert sheet
- **WHEN** a visitor taps a concert card in the demo timetable
- **THEN** the concert sheet opens for that concert

### Requirement: The opening shows only the service name

Welcome SHALL begin with the opening, a screen before Screen 1 (the hero) and Screen 2 (the demo) that fills the viewport. The opening SHALL show the service name "Liverty Music", played as an opening film, and before it the waiting picture of Beam or Signal. Besides the waiting picture, its controls SHALL be the scroll control and, for a guest who completed onboarding, the actions the requirements below give it. It SHALL show no headline, body text, language choice or `[Get Started]`.

#### Scenario: First sight of Welcome
- **WHEN** a guest opens `/welcome` for the first time
- **THEN** the opening fills the viewport with the waiting picture of its film
- **AND** the headline, the language choice, `[Get Started]` and `[Log In]` are neither seen nor reachable by keyboard

### Requirement: The opening's scroll control leads to Screen 1

The scroll control of the opening SHALL be a button of at least 48×48px with a localized name, shown 4 seconds after the waiting picture appeared, hidden while the film plays, and shown once the name is complete or stands as text for a film that cannot play. Activating it SHALL scroll to Screen 1, smoothly by default and with a jump under reduced motion. The visitor SHALL be able to scroll at any moment but while a film they started plays.

#### Scenario: The scroll control leads to Screen 1
- **WHEN** the visitor activates the scroll control
- **THEN** Screen 1 comes into view and its story starts

#### Scenario: Scrolling before the name is complete
- **WHEN** the visitor scrolls 1 second after the page opened, without having tapped
- **THEN** Screen 1 comes into view, and nothing holds the visitor on the opening

#### Scenario: Reduced motion jumps
- **WHEN** the device asks for reduced motion and the visitor activates the scroll control
- **THEN** Screen 1 is shown without a scroll animation

### Requirement: The opening changes into Screen 1 with the scroll

The opening and Screen 1 SHALL stay in place while one changes into the other as far as the visitor has scrolled, forwards and backwards. Beam's finished name SHALL come closer until the visitor passes through the light in its letters, and its waiting record until the grooves fill the screen. Signal's picture SHALL shrink to a line of light that opens as Screen 1. The other films, a still picture and the name as text SHALL fade into Screen 1.

#### Scenario: Through the letters of Beam
- **WHEN** the visitor scrolls slowly from Beam's finished name to Screen 1
- **THEN** the letters grow past the edges of the screen, Screen 1 appears through them, and its story starts once it stands alone

#### Scenario: Into the record without a tap
- **WHEN** the visitor scrolls from the waiting picture of Beam to Screen 1 without a tap
- **THEN** the record grows until its grooves fill the screen, and they give way to Screen 1

#### Scenario: Signal's line
- **WHEN** the visitor scrolls slowly from Signal's finished name to Screen 1
- **THEN** the picture shrinks to a line, and the line opens as Screen 1

#### Scenario: Back again
- **WHEN** the visitor stops halfway and scrolls back
- **THEN** the change runs backwards to the opening

#### Scenario: Reduced motion fades
- **WHEN** the device asks for reduced motion and the visitor scrolls to Screen 1
- **THEN** the opening fades into Screen 1, and nothing grows, shrinks or moves

## REMOVED Requirements

### Requirement: Both CTAs stand beside the timetable preview

**Reason**: Screen 2 shows its actions over the lower edge of a full-screen timetable, at the end of its story, and `[Log In]` is a text button.

**Migration**: "The actions wait for the end of the story" and "Screen 2 tells its story step by step" state where and when they come; "Passkey Authentication CTA" keeps the fallback on Screen 1.

### Requirement: Guided Product Demo Sequence

**Reason**: The demo is now one timed story on Screen 2 that ends with the actions. One notification that waits for a tap became up to three that become cards by themselves.

**Migration**: "Screen 2 tells its story step by step", "The notifications of Screen 2 become cards of the timetable" and "A tap winds the story forward to the next message".

### Requirement: The demo's end state needs no motion

**Reason**: The demo is now one timed story on Screen 2 that ends with the actions.

**Migration**: "Reduced motion shows the end of the story".

### Requirement: New-Concert Notification Cue

**Reason**: The demo is now one timed story on Screen 2 that ends with the actions.

**Migration**: "The notifications of Screen 2 become cards of the timetable".

### Requirement: The landing page guides the visitor to open a concert

**Reason**: The goal of Screen 2 is `[Get Started]`. A guide that dims the screen 5 seconds later would cover the finished picture and the actions.

**Migration**: None. A card still opens its concert ("Interactive Timetable Detail").

### Requirement: The demo's guide points to a concert card

**Reason**: Same as "The landing page guides the visitor to open a concert".

**Migration**: None; `global/guide-moment` no longer names a Welcome guide.

### Requirement: How the demo's guide closes

**Reason**: The guide no longer exists.

**Migration**: None.

### Requirement: A friend from a shared tier list reads what they can make

**Reason**: Welcome tells every visitor the same story; what differs by arrival starts on Discovery, where the friend begins to make the tier list.

**Migration**: `route/discovery` "For the tier list onboarding story the first guide names the tier list" shows the line to a fan on the tier list story.

### Requirement: How many concerts the Welcome demo timetable shows

**Reason**: The timetable fills one screen and does not scroll, so it no longer needs a limit of 30 concerts.

**Migration**: "Screen 2 shows a period with a card in every lane" and "The demo needs five artists with concerts".
