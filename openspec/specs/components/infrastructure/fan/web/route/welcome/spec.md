# Welcome

## Purpose

Presents the guest-facing landing page that opens with the service name on a screen of its own, introduces the product, offers passkey sign-in, lets a visitor switch language, and previews a live interactive timetable demo before redirecting already-authenticated users on to their timetable.

## Requirements

### Requirement: Passkey Authentication CTA

The system SHALL provide both a primary `[Get Started]` CTA and a secondary `[Log In]` CTA to unauthenticated users on the landing page. When the timetable preview is unavailable and Screen 2 is not rendered, both CTAs SHALL fall back to inline placement within Screen 1 so that unauthenticated users always have a way to start onboarding or sign in. Both CTAs SHALL always be reachable on the page regardless of `onboardingStep` value, and SHALL be rendered as `<button>` elements for accessibility.

#### Scenario: Without preview data — CTAs fall back to Screen 1

- **WHEN** an unauthenticated user visits `/` and preview data is unavailable (no Screen 2)
- **THEN** the system SHALL display the `[Get Started]` and `[Log In]` buttons inline on Screen 1 below the hero copy
- **AND** the system SHALL NOT render the `[See how it works ↓]` scroll-affordance button (since there is no Screen 2 to scroll to)
- **AND** the hero SHALL occupy the full viewport (`block-size: 100svh`) rather than the 95svh peek configuration used when Screen 2 follows

#### Scenario: Get Started initiates onboarding without clearing guest data

- **WHEN** an unauthenticated user taps `[Get Started]` (on Screen 2 or the Screen 1 fallback)
- **THEN** the system SHALL reset the onboarding step to DISCOVERY
- **AND** the system SHALL navigate to `/discovery`
- **AND** the system SHALL NOT clear previously stored guest artist data (`guest.follows`)

#### Scenario: Log In initiates OAuth sign-in

- **WHEN** an unauthenticated user taps `[Log In]` (on Screen 2 or the Screen 1 fallback)
- **THEN** the system SHALL initiate the Zitadel OIDC sign-in flow

#### Scenario: No alternative auth methods displayed

- **WHEN** the landing page is displayed
- **THEN** the system SHALL NOT display email/password fields or social login buttons (Google, Spotify, etc.)
- **AND** Passkey SHALL be the sole authentication method

### Requirement: Both CTAs stand beside the timetable preview

When the timetable preview is available (Screen 2 is rendered), the `[Get Started]` and `[Log In]` CTAs SHALL be rendered only within Screen 2 adjacent to the preview, and SHALL NOT appear on the hero screen (Screen 1).

#### Scenario: With preview data — both CTAs appear on Screen 2 only

- **WHEN** an unauthenticated user visits `/` and the preview data is available
- **THEN** the system SHALL display a primary `[Get Started]` button on Screen 2
- **AND** the system SHALL display a secondary `[Log In]` button on Screen 2, below the primary CTA
- **AND** the primary CTA SHALL use the brand accent color with a filled background
- **AND** the secondary CTA SHALL use an outline/ghost style with brand color text
- **AND** both buttons SHALL have a minimum tap target of 48px height
- **AND** neither `[Get Started]` nor `[Log In]` SHALL be rendered on Screen 1

### Requirement: Hero Screen Scroll Affordance

The landing page Screen 1 SHALL provide a single, clearly labeled affordance that invites the user to reveal the guided demo below, whenever the demo is rendered. This affordance SHALL be the only primary interactive control on Screen 1 (apart from the language switcher) when the demo is present, preserving the "message-first" intent of the hero screen. The affordance label and behavior are unchanged from the prior single-preview-screen design.

#### Scenario: Scroll affordance button is rendered when preview is available

- **WHEN** an unauthenticated user visits `/` and views Screen 1, and preview data is available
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

### Requirement: No scroll affordance without the demo

When the demo is not rendered (no preview data), the scroll-affordance of Screen 1 SHALL NOT be displayed, because there is no target to scroll to — the inline CTA fallback takes its place (see `Passkey Authentication CTA`).

#### Scenario: Scroll affordance hidden when preview data is unavailable

- **WHEN** an unauthenticated user visits `/` and preview data is unavailable
- **THEN** the system SHALL NOT render the scroll-affordance button
- **AND** the hero Screen 1 SHALL instead render inline `[Get Started]` and `[Log In]` CTAs (see `Passkey Authentication CTA`)

### Requirement: Authenticated User Redirect

The system SHALL redirect already-authenticated users away from the landing page to the Timetable, regardless of `onboardingStep` value.

#### Scenario: Authenticated user visits landing page

- **WHEN** an authenticated user navigates to `/`
- **THEN** the system SHALL redirect to the Timetable with full unrestricted access
- **AND** the system SHALL NOT check `onboardingStep`

#### Scenario: Redirect target check fails

- **WHEN** the redirect fails due to a network or API error
- **THEN** the system SHALL display the landing page with an error toast: "Could not determine account status. Please try signing in again."
- **AND** the system SHALL NOT crash to a white screen
- **AND** the system SHALL allow the user to manually navigate via the Log In button

### Requirement: Welcome Page Language Switcher

The landing page SHALL provide a language toggle for unauthenticated users to switch between supported locales without requiring sign-in.

#### Scenario: Language toggle visible on welcome page
- **WHEN** an unauthenticated user visits the welcome page
- **THEN** the system SHALL display a language toggle on Screen 1, below the hero subtitle and above the scroll-affordance button (or the inline fallback CTA group when preview data is unavailable)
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

### Requirement: Guided Product Demo Sequence

When preview data is available, the landing page SHALL present a single guided product-demo sequence below the hero that replays the product's core journey — new-concert notification, auto-collected timetable, and ticket/goods detail — as one connected flow. The sequence SHALL begin when it scrolls into view. It SHALL communicate all three value pillars.

#### Scenario: Demo begins on scroll entry

- **WHEN** an unauthenticated user with preview data available scrolls the demo into view
- **THEN** the system SHALL start the sequence by presenting a mock new-concert push notification
- **AND** the notification SHALL animate in to draw attention (a drop-in entrance) indicating new activity, and a pulsing hint SHALL invite the visitor to advance

#### Scenario: Notification advances to the timetable

- **WHEN** the user taps the mock notification
- **THEN** the system SHALL transition the notification into the concert timetable
- **WHEN** the user does not interact within a short interval
- **THEN** the system SHALL auto-advance to the timetable so the sequence always completes

#### Scenario: Notification transitions into the timetable

- **WHEN** the sequence advances from the notification to the timetable and reduced motion is not preferred
- **THEN** the system SHALL play a sequential transition — the notification is dismissed, and only after it has fully left does the timetable appear — so the two views never overlap
- **WHEN** reduced motion is preferred
- **THEN** the system SHALL present the timetable directly without transition motion

### Requirement: The demo's end state needs no motion

All motion of the guided product-demo sequence SHALL be disabled when the user prefers reduced motion, and the demo's end state (an interactive timetable the visitor can explore) SHALL remain reachable regardless of whether the sequence animates.

#### Scenario: Reduced motion presents the interactive end state directly

- **WHEN** the user has `prefers-reduced-motion: reduce` set in their environment
- **THEN** the system SHALL present the interactive timetable without the notification, transition, or attention-cue motion
- **AND** the timetable and its detail interaction SHALL remain fully usable

#### Scenario: Content present without motion

- **WHEN** demo motion does not run for any reason (reduced motion or script failure)
- **THEN** the interactive timetable SHALL still be rendered and reachable in the document

### Requirement: Interactive Timetable Detail

The landing page SHALL present the concert auto-collection pillar as the product's own timetable, rendered as a complete composed frame, and SHALL make its concert cards interactive so that activating a card opens the product's real concert detail view. The detail view SHALL surface the official-information link, venue information, and the calendar affordance.

#### Scenario: Timetable shown as a composed frame

- **WHEN** an unauthenticated user reaches the timetable and preview data is available
- **THEN** the system SHALL display the concert timetable as a complete composed frame, not a cropped peek
- **AND** the system SHALL communicate that this timetable is auto-collected from the user's followed artists

#### Scenario: Timetable absent without preview data

- **WHEN** preview data is unavailable
- **THEN** the system SHALL NOT render the demo or the timetable
- **AND** the landing page SHALL fall back to the hero inline CTA behavior defined by `Passkey Authentication CTA`

### Requirement: The landing page guides the visitor to open a concert

The landing page SHALL guide the visitor to open a concert card of its timetable rather than relying on a hover-only affordance.

#### Scenario: Guidance to open a concert

- **WHEN** the timetable becomes interactive in the demo
- **THEN** the system SHALL surface a guidance affordance directing the visitor to open a concert card
- **AND** the guidance SHALL NOT depend on a pointer hover state

### Requirement: The detail view on Welcome shows nothing that needs an account

Controls that require authentication or start sign-up SHALL NOT be shown to the anonymous visitor: the detail view on Welcome SHALL show no ticket-journey status, no ticket sale notification button (「🔔 チケット販売の通知を受け取る」) and no push line, and no guide moment.

#### Scenario: Card opens the real detail view

- **WHEN** the unauthenticated user activates a concert card
- **THEN** the system SHALL open the product's real concert detail view for that concert
- **AND** the view SHALL surface official-information, venue, and calendar affordances
- **AND** the system SHALL NOT display authentication-gated controls such as the ticket-journey tracker
- **AND** the view SHALL show no ticket sale notification button, no push line and no guide moment

### Requirement: New-Concert Notification Cue

The landing page SHALL represent the new-concert push notification pillar with a mock notification card that stands in for an in-product new-concert alert, since a real operating-system push cannot be rendered inside the page. The mock notification SHALL be the entry point of the guided demo sequence and SHALL communicate that new concerts are delivered via push notification. Its attention-cue motion SHALL be disabled under reduced motion.

#### Scenario: Notification communicates the push value

- **WHEN** an unauthenticated user reaches the demo
- **THEN** the system SHALL display a mock notification card representing a new-concert alert
- **AND** the card SHALL communicate that new concerts are delivered via push notification

### Requirement: Ambient Background

The landing page SHALL render an ambient background effect behind the content of Screen 1 and Screen 2 to give the dark surface depth and reinforce the product's discovery theme. The effect SHALL use the brand's magenta and lime. The effect SHALL be decorative, SHALL NOT capture pointer input, SHALL keep foreground content legible, SHALL rest while the opening fills the viewport, and SHALL be disabled or static under reduced motion.

#### Scenario: Ambient background is decorative and non-blocking

- **WHEN** Screen 1 or Screen 2 is in view
- **THEN** the system SHALL display the ambient background behind the content
- **AND** the ambient background SHALL NOT intercept pointer interaction with the content
- **WHEN** reduced motion is preferred
- **THEN** the system SHALL disable or freeze the ambient background motion

#### Scenario: Ambient background rests behind the opening

- **WHEN** the opening fills the viewport
- **THEN** the ambient background is not seen and does not move

### Requirement: Landing Page Value Pillars Scope

The landing page SHALL communicate only the product capabilities that currently exist: concert-information auto-collection, ticket and goods information, new-concert push notifications and, to a visitor from a shared tier list, the tier list a fan can make. The landing page SHALL NOT advertise capabilities that are not currently offered, and SHALL NOT present device-frame chrome, usage statistics, social-proof material, or a promotional name marquee as value signals.

#### Scenario: Only existing capabilities are advertised

- **WHEN** the landing page renders its demo and value content
- **THEN** the system SHALL present only concert-information auto-collection, ticket and goods information, and new-concert push notifications, and the line of "A friend from a shared tier list reads what they can make" where that requirement shows it
- **AND** the system SHALL NOT present any capability that is not currently offered
- **AND** the system SHALL NOT present usage statistics, social-proof material, or a promotional name marquee as value signals

### Requirement: Sign-in help link next to Log In

Wherever the welcome page shows the `[Log In]` CTA, it SHALL show a "can't sign in" text link directly below it that opens the sign-in help screen. The link SHALL be a native link with a minimum tap target of 48px height.

#### Scenario: Link below Log In

- **WHEN** an unauthenticated user sees the `[Log In]` CTA on Screen 2 or in the Screen 1 fallback
- **THEN** a "can't sign in" link is shown directly below it

#### Scenario: Link opens the sign-in help screen

- **WHEN** the user taps the "can't sign in" link
- **THEN** the app navigates to `/sign-in-help`

### Requirement: Starting onboarding is reported

The landing page SHALL send one usage analytics event when a visitor taps `[Get Started]`.

#### Scenario: Get Started
- **WHEN** a guest taps `[Get Started]`
- **THEN** one onboarding-started event is sent

### Requirement: The screen's address

The welcome page SHALL be served at `/welcome`, and `/` SHALL lead to it for every guest, whether or not onboarding is complete and whatever the guest follows. No guest SHALL be sent from `/` on to the Timetable.

#### Scenario: The page's address
- **WHEN** a guest opens `/`
- **THEN** the app shows the welcome page at `/welcome`

#### Scenario: Returning guest opens the app

- **WHEN** a guest whose onboarding is complete and who follows at least one artist opens `/`
- **THEN** the app shows the welcome page, and the guest's data is kept

#### Scenario: Guest in onboarding opens Welcome

- **WHEN** a guest still in onboarding opens `/`, whether or not they follow an artist
- **THEN** the app shows the welcome page

#### Scenario: Guest with no follows opens Welcome

- **WHEN** a guest whose onboarding is complete but who follows no artist opens `/`
- **THEN** the app shows the welcome page

### Requirement: The demo's guide points to a concert card

5 seconds after the demo timetable becomes interactive, Welcome SHALL show its guide on the first concert card of the demo timetable with the line 「カードをタップして、チケットや会場をチェック」 (an equivalent line in the English locale), unless the visitor has already tapped a card. The guide SHALL use the tutorial screen (global/guide-moment "Every guide is a tutorial screen that never blocks"). It SHALL wait up to 5 more seconds for a card that is not yet visible, and SHALL NOT be shown when none becomes visible.

#### Scenario: The demo's guide appears after 5 seconds
- **WHEN** the demo timetable has been interactive for 5 seconds and the visitor has not tapped a concert card
- **THEN** the screen is dimmed except the first concert card, and the line is shown on the tutorial screen

#### Scenario: A card tap before 5 seconds cancels the guide
- **WHEN** the visitor taps a concert card before the 5 seconds pass
- **THEN** the guide does not appear on that visit to the demo

### Requirement: How the demo's guide closes

While the demo's guide is shown, a tap on the card SHALL open that concert's detail, as without the guide, and close the guide; a tap on the dimmed area, Escape and leaving Welcome SHALL close it too. The guide SHALL never change the onboarding state, and SHALL NOT be remembered: it can appear again on a later visit.

#### Scenario: Target tap performs the target's own action
- **WHEN** the visitor taps the card the guide lights
- **THEN** the concert sheet for that card opens and the guide closes

#### Scenario: The demo's guide closes on a tap or on leaving
- **WHEN** the visitor taps the dimmed area, or leaves Welcome, while the guide is shown
- **THEN** the guide closes and nothing of it remains, and onboarding state is unchanged

### Requirement: A friend from a shared tier list reads what they can make

When Welcome is opened at an address whose campaign values name a shared tier list (`utm_source=share` and `utm_campaign=tier`), Welcome SHALL show, next to the primary CTA, the line 「あなただけの遠征 Tier 表を作ろう！」 (EN "Make your own tier list of how far you'd go!"). At any other address, a shared Timetable image's (`utm_campaign=timetable`) included, no such line SHALL be shown: the demo timetable keeps the room.

#### Scenario: From a tier list on X
- **WHEN** a visitor opens Welcome from an address with `utm_source=share` and `utm_campaign=tier`
- **THEN** the line 「あなただけの遠征 Tier 表を作ろう！」 is shown next to [Get Started]

#### Scenario: From a Timetable share
- **WHEN** a visitor opens Welcome from an address with `utm_source=share` and `utm_campaign=timetable`
- **THEN** no line about what the visitor can make is shown

#### Scenario: Any other visitor
- **WHEN** a visitor opens Welcome with no campaign values
- **THEN** no line about what the visitor can make is shown

### Requirement: The Welcome demo timetable shows live concerts of curated artists

The demo timetable on the Welcome page ("Guided Product Demo Sequence") SHALL show live concerts of a curated list of popular artists, whose ids and display names come from the app's runtime configuration. It SHALL ask ConcertService for those artists' concerts as seen from a fixed home of Tokyo (JP, JP-13), so the concerts are sorted into the home, nearby and away lanes as for a fan living there. Tapping a concert card SHALL open the concert sheet, as "Interactive Timetable Detail" describes.

#### Scenario: Live concerts from Tokyo
- **WHEN** the Welcome page loads and at least 5 curated artists have upcoming concerts
- **THEN** the demo timetable shows their concerts in the home, nearby and away lanes as seen from Tokyo

#### Scenario: A card opens the concert sheet
- **WHEN** a visitor taps a concert card in the demo timetable
- **THEN** the concert sheet opens for that concert

### Requirement: Which concerts the Welcome demo timetable leaves out

The Welcome demo timetable SHALL show only concerts on or after today's date in Japan, because a sample dated in the past tells a visitor the service is stale. Concerts whose performer could not be resolved SHALL NOT be shown.

#### Scenario: No past concert in the demo
- **WHEN** the Welcome page renders on 2026-12-14 and a curated artist has concerts on 2026-07-14 and 2027-02-17
- **THEN** the demo shows the concert on 2027-02-17 and not the one on 2026-07-14

#### Scenario: Unresolved performers are left out
- **WHEN** a concert's performer could not be resolved
- **THEN** that concert's card is not shown

### Requirement: How many concerts the Welcome demo timetable shows

Date rows SHALL be added to the Welcome demo timetable in date order until the rows shown hold 30 concerts or more, and no row SHALL be added after that. When fewer than 5 of the curated artists have an upcoming concert, the demo SHALL NOT be shown and the hero offers its call to action instead.

#### Scenario: The rows stop at 30 concerts
- **WHEN** the first date rows hold 12, 14 and 9 concerts and more rows follow
- **THEN** the demo shows those three rows (35 concerts) and no later row

#### Scenario: Too few artists with concerts
- **WHEN** fewer than 5 curated artists have an upcoming concert
- **THEN** no demo is shown and the hero shows its call to action

### Requirement: The opening shows only the service name

Welcome SHALL begin with the opening, a screen that comes before Screen 1 (the hero) and Screen 2 (the demo) and fills the viewport. The opening SHALL show the service name "Liverty Music", played as an opening film, and the controls of the opening: the film tabs, the pause control and the scroll control. It SHALL show no headline, body text, language choice, `[Get Started]` or `[Log In]`; those stay on the screens below.

#### Scenario: First sight of Welcome
- **WHEN** a guest opens `/welcome`
- **THEN** the opening fills the viewport and plays an opening film of the service name
- **AND** the headline, the language choice, `[Get Started]` and `[Log In]` are outside the viewport

### Requirement: The opening's scroll control leads to Screen 1

The scroll control of the opening SHALL be a button of at least 48×48px with a localized name, shown once the name is complete. Activating it SHALL scroll to Screen 1, smoothly by default and with a jump under reduced motion. The visitor SHALL be able to scroll at any moment, before the name is complete too.

#### Scenario: The scroll control leads to Screen 1
- **WHEN** the visitor activates the scroll control
- **THEN** Screen 1 comes into view with its headline

#### Scenario: Scrolling before the name is complete
- **WHEN** the visitor scrolls 1 second after the page opened
- **THEN** Screen 1 comes into view, and nothing holds the visitor on the opening

#### Scenario: Reduced motion jumps
- **WHEN** the device asks for reduced motion and the visitor activates the scroll control
- **THEN** Screen 1 is shown without a scroll animation

### Requirement: Six opening films build the service name

Every opening film SHALL show LIVE and LIBERTY, which meet and become LIVERTY, and then MUSIC joining it. The films:

- Horizon: the words ride a turning record's edge; light rises behind LIVERTY, and MUSIC from the record
- Scratch: they lie on a record scratched back and forth
- Beam: two lamps turn over a record until they meet
- Signal: a broken picture signal settles on the name
- Cross: LIVE drops, LIBERTY crosses it, the column swings down
- Warp: the letters fly in from the depth

#### Scenario: The name is built from Live and Liberty
- **WHEN** an opening film plays from its start
- **THEN** LIVE and LIBERTY are shown, then LIVERTY, then LIVERTY MUSIC
- **AND** LIVERTY MUSIC stands complete within 4 seconds

### Requirement: Every opening film has an electric bleed

Every opening film SHALL contain an electric bleed: for a moment the letters tear and smear in the direction "The direction of an opening film's bleed" states. In Signal, short pieces of the letters SHALL also drop out during the bleed. The letters SHALL use the brand's magenta, the brand's lime, and the white that the two make together.

#### Scenario: Pieces drop out in Signal only
- **WHEN** Signal bleeds
- **THEN** short pieces of its letters are missing until the bleed ends
- **WHEN** any other film bleeds
- **THEN** its letters tear and smear, and no piece of them drops out

### Requirement: The direction of an opening film's bleed

The electric bleed of an opening film SHALL follow the film's movement:

- Horizon: along the record's edge; vertical while MUSIC rises and, while the name rests, in every second of three bursts
- Scratch: around the record, reversing with the scratch
- Beam: around the record, following the light
- Signal: horizontal
- Cross: vertical, then horizontal, then along the swing
- Warp: along the rays from the centre

#### Scenario: The bleed follows the movement
- **WHEN** Horizon bleeds while the words ride the record, and again while MUSIC rises
- **THEN** the first bleed runs along the record's edge and the second one runs vertically

### Requirement: A tap on the finished name makes the bleed burst

A tap on the finished name of an opening film SHALL make the bleed burst from the tapped point, at most once per 0.6 seconds.

#### Scenario: A tap on the name
- **WHEN** the visitor taps the finished name twice within 0.6 seconds
- **THEN** the bleed bursts once, from the first tapped point

### Requirement: Tabs switch the opening film

The opening SHALL show one tab per film at the bottom of the screen, in the order Horizon, Scratch, Beam, Signal, Cross, Warp, to every visitor. Horizon SHALL be selected whenever Welcome opens; the choice SHALL NOT be remembered and SHALL NOT change the page's address. Selecting a tab SHALL play its film from the start, and tapping the selected tab SHALL play the same film again. The film names SHALL be the same in every language.

#### Scenario: Horizon plays first
- **WHEN** a visitor opens Welcome, whether or not they chose another film on an earlier visit
- **THEN** the Horizon tab is selected and Horizon plays

#### Scenario: Another film
- **WHEN** the visitor selects the Scratch tab
- **THEN** Scratch plays from its start, the Scratch tab is the selected one, and the page's address is unchanged

#### Scenario: The same film again
- **WHEN** the visitor taps the selected tab
- **THEN** its film plays again from the start

### Requirement: The film tabs can be read, reached and kept in view

Each film tab SHALL be at least 48px high, SHALL state its name and whether it is selected to assistive technology, and SHALL be reachable by keyboard. When the tabs are wider than the screen, their row SHALL scroll sideways and keep the selected tab in view.

#### Scenario: A narrow phone
- **WHEN** the opening is shown at a width of 320px and the visitor selects Warp
- **THEN** the page does not scroll sideways, and the Warp tab is in view

### Requirement: The visitor can pause the opening film

The opening SHALL offer a pause control of at least 48×48px with a localized name. Pausing SHALL hold the picture as it is, and activating the control again SHALL continue from that picture. Selecting a tab SHALL end the pause. The control SHALL stay shown while the film is paused, and SHALL NOT be shown when no film plays: under reduced motion, or while the text stands in for a film that cannot play.

#### Scenario: Pause and continue
- **WHEN** the visitor pauses the film and activates the control again 10 seconds later
- **THEN** the control stayed on the screen, the picture did not change in those 10 seconds, and it continues from where it stood

#### Scenario: A tab ends the pause
- **WHEN** the film is paused and the visitor selects another tab
- **THEN** that film plays from its start

### Requirement: Reduced motion shows the finished name

When the device asks for reduced motion, the opening SHALL show the complete name of the selected film as a still picture from the first moment, without a bleed, and the tabs SHALL switch between the still pictures. A change of the device's setting while the page is open SHALL take effect without a reload.

#### Scenario: Still picture
- **WHEN** the device asks for reduced motion and a guest opens Welcome
- **THEN** the opening shows the finished name of Horizon, nothing on it moves, and there is no pause control

#### Scenario: Switching still pictures
- **WHEN** the device asks for reduced motion and the visitor selects the Beam tab
- **THEN** the opening shows the finished name of Beam without motion

### Requirement: The service name is there without a film

The opening SHALL show the service name as text that fills the width of the screen until the film's first picture is drawn, and SHALL keep showing it when the film cannot start or stops for good. While the text stands in for a film that cannot play, the tabs and the pause control SHALL NOT be shown. Assistive technology SHALL read the service name once and SHALL NOT meet the film's picture.

#### Scenario: The browser cannot draw the film
- **WHEN** a guest opens Welcome in a browser that offers no 3D drawing
- **THEN** the opening shows "Liverty Music" as text and the scroll control, without tabs and without a pause control

#### Scenario: The film stops while it plays
- **WHEN** the browser takes the drawing away from the page and does not give it back
- **THEN** the opening shows "Liverty Music" as text

#### Scenario: Screen reader
- **WHEN** a screen reader reads the opening while a film plays
- **THEN** it reads "Liverty Music" once, then the controls

### Requirement: No opening film flashes

No opening film SHALL flash more than 3 times within any 1 second over more than 25% of the opening, at any moment from its start through two repeats of its slow movement, taps on the name included. A flash is a pair of opposing changes in relative luminance of 10% or more of the maximum where the darker one is below 0.80, as WCAG 2.2 success criterion 2.3.1 defines a general flash.

#### Scenario: Every film stays within the limit
- **WHEN** each of the six films is measured on a phone-shaped and on a PC-shaped screen
- **THEN** in every 1-second window at most 25% of the picture flashes more than 3 times

### Requirement: The opening film keeps time and rests out of sight

An opening film SHALL take the same time on every device: the complete name SHALL stand within 4 seconds of the start and stay, with a slow movement that repeats. On a device that draws late, the picture SHALL lose resolution instead of slowing down. The film SHALL stand still while the opening is outside the viewport or the page is in the background, and SHALL continue from the same picture when it is seen again.

#### Scenario: A slow device
- **WHEN** a device needs 30 milliseconds to draw a picture at full resolution on a 60 Hz display
- **THEN** the picture's resolution is lowered, and LIVERTY MUSIC still stands complete within 4 seconds

#### Scenario: Out of sight
- **WHEN** the visitor scrolls to Screen 2 and returns to the opening 30 seconds later
- **THEN** nothing was drawn for the opening in between, and the film continues from the picture it stopped at

### Requirement: An opening film returns to its full resolution

An opening film's picture that lost resolution because the starting app held it up SHALL be back at its full resolution within 5 seconds after its pictures come in time again. On a display that refreshes slowly by itself, where a lower resolution gains nothing, the picture SHALL be back at its full resolution within 5 seconds of the start and SHALL stay there.

#### Scenario: A busy start
- **WHEN** a 60 Hz display shows the pictures late for the first 2 seconds, while the app starts, and in time afterwards
- **THEN** the picture has its full resolution again 5 seconds later

#### Scenario: A slow display
- **WHEN** the display refreshes 40 times a second and the device draws each picture in 10 milliseconds
- **THEN** the picture has its full resolution 5 seconds after the start and keeps it

### Requirement: The opening is measured

Welcome SHALL send a film-selected event with the film's name each time the visitor selects another film, and SHALL send a hero-viewed event with the name of the selected film the first time Screen 1 comes into view on a visit to the page. Both SHALL follow the fan's analytics choice like every other event.

#### Scenario: Selecting a film
- **WHEN** the visitor selects the Signal tab
- **THEN** one film-selected event with the film Signal is sent

#### Scenario: Playing the same film again
- **WHEN** the visitor taps the selected tab
- **THEN** no film-selected event is sent

#### Scenario: Reaching Screen 1
- **WHEN** the visitor scrolls to Screen 1, returns to the opening and scrolls to Screen 1 again
- **THEN** one hero-viewed event is sent

### Requirement: The Welcome demo shows every concert unmatched

Every card of the Welcome demo SHALL be unmatched (global/timetable-grid "Timetable cards show whether the hype level matches the concert"), as for an artist at hype level Watch, whatever the visitor's own follows. The demo therefore SHALL show no laser beam.

#### Scenario: A visitor sees unmatched cards only

- **WHEN** the demo shows concerts in the home, nearby and away lanes
- **THEN** no card SHALL be matched
- **AND** no laser beam SHALL be shown
