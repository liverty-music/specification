# Welcome

## Purpose

Presents the guest-facing landing page that opens with the service name on a screen of its own, introduces the product, offers passkey sign-in, lets a visitor switch language, and previews a live interactive timetable demo before redirecting already-authenticated users on to their timetable.

## Requirements

### Requirement: Passkey Authentication CTA

The landing page SHALL offer unauthenticated users a primary `[Get Started]` CTA and a secondary `[Log In]` CTA, both as `<button>` elements, whether or not onboarding is complete. When the timetable preview is unavailable and Screen 2 is not rendered, both SHALL stand inline within Screen 1, so that there is always a way to start onboarding or sign in.

#### Scenario: Without preview data — CTAs fall back to Screen 1

- **WHEN** an unauthenticated user visits `/` and preview data is unavailable (no Screen 2)
- **THEN** the system SHALL display the `[Get Started]` and `[Log In]` buttons inline on Screen 1 below the hero copy
- **AND** the system SHALL NOT render the scroll-affordance button (since there is no Screen 2 to scroll to)
- **AND** Screen 1 SHALL fill the viewport, as it does when Screen 2 follows

#### Scenario: Get Started initiates onboarding without clearing guest data

- **WHEN** an unauthenticated user taps `[Get Started]` (on Screen 2 or the Screen 1 fallback)
- **THEN** the system SHALL navigate to `/discovery`
- **AND** the system SHALL NOT clear the artists the guest follows or the guest's home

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

When preview data is available, the landing page SHALL present a single guided product-demo sequence below the hero that replays the product's core journey — new-concert notification, auto-collected timetable, and ticket/goods detail — as one connected flow. Screen 1 SHALL draw back and the notification SHALL come up from below as far as the visitor has scrolled. The sequence SHALL begin when it scrolls into view. It SHALL communicate all three value pillars.

#### Scenario: Demo begins on scroll entry

- **WHEN** an unauthenticated user with preview data available scrolls the demo into view
- **THEN** the system SHALL start the sequence by presenting a mock new-concert push notification
- **AND** the notification SHALL tilt up into place with the scroll to draw attention, indicating new activity, and a hint below it SHALL invite the visitor to advance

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

Welcome SHALL begin with the opening, a screen that comes before Screen 1 (the hero) and Screen 2 (the demo) and fills the viewport. The opening SHALL show the service name "Liverty Music", played as an opening film, and before it the waiting picture of Beam or Signal. Besides the waiting picture itself, which takes the tap, its only control SHALL be the scroll control. It SHALL show no headline, body text, language choice, `[Get Started]` or `[Log In]`; those stay on the screens below.

#### Scenario: First sight of Welcome
- **WHEN** a guest opens `/welcome`
- **THEN** the opening fills the viewport with the waiting picture of its film
- **AND** the headline, the language choice, `[Get Started]` and `[Log In]` are neither seen nor reachable by keyboard

### Requirement: The opening's scroll control leads to Screen 1

The scroll control of the opening SHALL be a button of at least 48×48px with a localized name, shown 4 seconds after the waiting picture appeared, hidden while the film plays, and shown once the name is complete or stands as text for a film that cannot play. Activating it SHALL scroll to Screen 1, smoothly by default and with a jump under reduced motion. The visitor SHALL be able to scroll at any moment but while a film they started plays.

#### Scenario: The scroll control leads to Screen 1
- **WHEN** the visitor activates the scroll control
- **THEN** Screen 1 comes into view with its headline

#### Scenario: Scrolling before the name is complete
- **WHEN** the visitor scrolls 1 second after the page opened, without having tapped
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

### Requirement: The service name is there without a film

The opening SHALL show the service name as text that fills the width of the screen when its first picture takes longer than 1 second, until that picture is drawn, and whenever the film cannot start or stops for good. Assistive technology SHALL read the service name once and SHALL NOT meet the film's picture.

#### Scenario: The first picture comes quickly
- **WHEN** the waiting picture is drawn 0.5 seconds after the opening appeared
- **THEN** the opening is dark until then, and the text is never seen

#### Scenario: The first picture comes late
- **WHEN** the waiting picture is drawn 3 seconds after the opening appeared
- **THEN** the text fades in after 1 second and gives way to the picture

#### Scenario: The browser cannot draw the film
- **WHEN** a guest opens Welcome in a browser that offers no 3D drawing
- **THEN** the opening shows "Liverty Music" as text and the scroll control

#### Scenario: The film stops while it plays
- **WHEN** the browser takes the drawing away from the page and does not give it back
- **THEN** the opening shows "Liverty Music" as text

#### Scenario: Screen reader
- **WHEN** a screen reader reads the opening while a film plays
- **THEN** it reads "Liverty Music" once, then the scroll control

### Requirement: No opening film flashes

No opening film and no waiting picture SHALL flash more than 3 times within any 1 second over more than 25% of the opening. A flash is a pair of opposing changes in relative luminance of 10% or more of the maximum where the darker one is below 0.80, as WCAG 2.2 success criterion 2.3.1 defines a general flash.

#### Scenario: Every film stays within the limit
- **WHEN** each of the six films is measured on a phone-shaped and on a PC-shaped screen, from its start through two repeats of its slow movement, with and without taps on the name
- **THEN** in every 1-second window at most 25% of the picture flashes more than 3 times

#### Scenario: Every waiting picture stays within the limit
- **WHEN** the waiting pictures of Beam and Signal are measured on a phone-shaped and on a PC-shaped screen, while they wait and through a tap into the film
- **THEN** in every 1-second window at most 25% of the picture flashes more than 3 times

### Requirement: The opening film keeps time and rests out of sight

An opening film SHALL take the same time on every device: the complete name SHALL stand within 4 seconds of the start and stay, with a slow movement that repeats. On a device that draws late, the picture SHALL lose resolution instead of slowing down. The film SHALL stand still while Screen 1 or Screen 2 has taken the place of the opening or the page is in the background, and SHALL continue from the same picture when it is seen again.

#### Scenario: A slow device
- **WHEN** a device needs 30 milliseconds to draw a picture at full resolution on a 60 Hz display
- **THEN** the picture's resolution is lowered, and LIVERTY MUSIC still stands complete within 4 seconds

#### Scenario: Out of sight
- **WHEN** the visitor scrolls to Screen 1 or Screen 2 and returns to the opening 30 seconds later
- **THEN** nothing was drawn for the opening in between, and the film continues from the picture it stopped at

### Requirement: An opening film returns to its full resolution

An opening film's picture that lost resolution because the starting app held it up SHALL be back at its full resolution within 5 seconds after its pictures come in time again. On a display that refreshes slowly by itself, where a lower resolution gains nothing, the picture SHALL be back at its full resolution within 5 seconds of the start and SHALL stay there.

#### Scenario: A busy start
- **WHEN** a 60 Hz display shows the pictures late for the first 2 seconds, while the app starts, and in time afterwards
- **THEN** the picture has its full resolution again 5 seconds later

#### Scenario: A slow display
- **WHEN** the display refreshes 40 times a second and the device draws each picture in 10 milliseconds
- **THEN** the picture has its full resolution 5 seconds after the start and keeps it

### Requirement: The Welcome demo shows every concert unmatched

Every card of the Welcome demo SHALL be unmatched (global/timetable-grid "Timetable cards show whether the hype level matches the concert"), as for an artist at hype level Watch, whatever the visitor's own follows. The demo therefore SHALL show no laser beam.

#### Scenario: A visitor sees unmatched cards only

- **WHEN** the demo shows concerts in the home, nearby and away lanes
- **THEN** no card SHALL be matched
- **AND** no laser beam SHALL be shown

### Requirement: Each device sees either Beam or Signal

When the address names no film, the film of the opening SHALL be Beam or Signal. On the first visit the app SHALL assign one of the two to the device at random, each with a probability of 50%, without waiting for any answer from a server, and SHALL keep the assignment on the device. Every later visit on that device SHALL have the assigned film. A device that cannot keep the assignment SHALL have the same film until the app is loaded again, and SHALL then be assigned one anew.

#### Scenario: First visit
- **WHEN** a guest opens `/welcome` on a device without an assignment
- **THEN** the opening's film is Beam or Signal, and the device keeps which one

#### Scenario: Equal shares
- **WHEN** 10,000 devices without an assignment open `/welcome`
- **THEN** between 4,800 and 5,200 of them are assigned Beam and the others Signal

#### Scenario: Later visit
- **WHEN** a guest on a device assigned to Signal opens `/welcome` again a day later
- **THEN** the opening's film is Signal

#### Scenario: The device keeps nothing
- **GIVEN** the browser refuses to store the assignment
- **WHEN** a guest opens Welcome, leaves it for another screen and comes back without loading the app again
- **THEN** the opening's film is the same one both times, and no error is shown

### Requirement: The address can name the opening film

`/welcome?film=<name>` SHALL give that visit the named film, where the name is `horizon`, `scratch`, `beam`, `signal`, `cross` or `warp`. It SHALL neither read nor change the device's assignment. Any other value SHALL be treated as if the address named no film. The opening SHALL offer no control that switches the film.

#### Scenario: A named film
- **WHEN** a guest on a device assigned to Beam opens `/welcome?film=warp`
- **THEN** Warp plays
- **AND** the opening's film is Beam when the guest opens `/welcome` afterwards

#### Scenario: A named film on a new device
- **WHEN** a guest opens `/welcome?film=signal` on a device without an assignment
- **THEN** the opening's film is Signal, and the device still has no assignment

#### Scenario: An unknown name
- **WHEN** a guest opens `/welcome?film=disco` on a device assigned to Beam
- **THEN** the opening's film is Beam

### Requirement: Beam and Signal wait for the visitor's tap

On every visit, an opening whose film is Beam or Signal SHALL first show that film's waiting picture, without the name: for Beam a turning record with a needle that sinks towards it and rises again, for Signal a ring of light that tears now and then. A tap on the picture, or its activation by keyboard, SHALL start the film from its start; Signal SHALL start 0.3 seconds after the tap, once the ripple of the tap has gone. The other four films SHALL play by themselves.

#### Scenario: The waiting picture
- **WHEN** a guest opens `/welcome` on a device assigned to Beam and does nothing for a minute
- **THEN** the record turns and the needle sinks and rises for that minute, and no film plays

#### Scenario: A tap starts Beam
- **WHEN** the visitor taps the waiting picture of Beam and its sound is ready
- **THEN** Beam plays from its start at once

#### Scenario: A tap starts Signal
- **WHEN** the visitor taps the waiting picture of Signal and its sound is ready
- **THEN** Signal plays from its start 0.3 seconds later, and nothing of the ring or the ripple is left behind LIVE

#### Scenario: A swipe is no tap
- **WHEN** the visitor swipes over the waiting picture to Screen 1 and comes back
- **THEN** no film has played, and the waiting picture goes on

#### Scenario: The waiting picture rests out of sight
- **WHEN** the visitor scrolls to Screen 1 without a tap and stays there for 30 seconds
- **THEN** nothing is drawn for the opening in that time

#### Scenario: Keyboard
- **WHEN** the visitor moves the focus to the picture and presses Enter
- **THEN** the film starts, and once the name is complete the next Tab reaches the scroll control

#### Scenario: A film that plays by itself
- **WHEN** a guest opens `/welcome?film=warp`
- **THEN** Warp plays without a tap

### Requirement: The waiting picture says what a tap does

When the visitor has not tapped 4 seconds after the waiting picture appeared, the opening SHALL fade in the words "Tap to play", thin and dimmed, below Beam's record or inside Signal's ring, and with them the scroll control. The words SHALL be the same in every language and SHALL go with the tap. The name of the picture for assistive technology SHALL begin with these words and go on in the visitor's language, from the first moment.

#### Scenario: The words appear
- **WHEN** 4 seconds have passed since the waiting picture appeared without a tap
- **THEN** "Tap to play" and the scroll control fade in

#### Scenario: A tap before the words
- **WHEN** the visitor taps the waiting picture after 2 seconds
- **THEN** the film starts, and "Tap to play" is never shown

#### Scenario: The picture's name
- **WHEN** a screen reader of a visitor with Japanese as language reaches the waiting picture
- **THEN** it reads a button whose name begins with "Tap to play" and says in Japanese that the film plays

### Requirement: The opening film plays with its sound

Beam and Signal SHALL each have a sound of their own, which SHALL start with the film the visitor's tap starts and SHALL follow the volume of Sound Effects. The film SHALL wait at most 1 second for a sound that is not ready; after that it SHALL start in silence, and the sound SHALL join at the moment the film has reached. The other four films SHALL have no sound, and while Sound Effects are off every film SHALL play in silence. The opening SHALL show no control for sound or pause.

#### Scenario: Film and sound start together
- **WHEN** the visitor taps the waiting picture of Beam
- **THEN** Beam plays, and its sound is heard from its start

#### Scenario: The sound is not ready yet
- **WHEN** the visitor taps the waiting picture and the sound is ready 2 seconds later
- **THEN** the film starts in silence 1 second after the tap, and its sound joins 1 second into the film

#### Scenario: The sound cannot be loaded
- **WHEN** the visitor taps the waiting picture and the app cannot load or make the sound, for example because the device is offline
- **THEN** the film plays to its complete name without sound, and no error is shown

#### Scenario: Sound Effects off
- **WHEN** a guest who turned Sound Effects off opens `/welcome` and taps the waiting picture
- **THEN** the film plays, and nothing is heard

### Requirement: The page holds still while the visitor's film plays

While a film plays that the visitor started, from the tap until the name is complete, the page SHALL NOT scroll; a scroll already under way at the tap SHALL end on the opening. The page SHALL scroll again as soon as the name is complete or the film cannot go on. The waiting picture and a film that plays by itself SHALL NOT hold the page.

#### Scenario: A swipe during the film
- **WHEN** the visitor swipes 1 second after the tap that started the film
- **THEN** the opening stays in place and the film goes on

#### Scenario: The name is complete
- **WHEN** the name is complete and the visitor swipes
- **THEN** the page scrolls to Screen 1

#### Scenario: A lost film releases the page
- **WHEN** the browser takes the drawing away while the film plays
- **THEN** the page can be scrolled

#### Scenario: A tap while the page still scrolls
- **WHEN** the visitor scrolls a little, and taps the waiting picture before the page has come to rest
- **THEN** the page comes to rest on the opening, and the film plays to its complete name

### Requirement: The opening changes into Screen 1 with the scroll

The opening and Screen 1 SHALL stay in place while one changes into the other as far as the visitor has scrolled, forwards and backwards. Beam's finished name SHALL come closer until the visitor passes through the light in its letters, and its waiting record until the grooves fill the screen. Signal's picture SHALL shrink to a line of light that opens as Screen 1. The other films, a still picture and the name as text SHALL fade into Screen 1.

#### Scenario: Through the letters of Beam
- **WHEN** the visitor scrolls slowly from Beam's finished name to Screen 1
- **THEN** the letters grow past the edges of the screen, Screen 1 appears through them, and the headline then stands alone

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

### Requirement: Only the screen in view can be reached

Of the opening, Screen 1 and Screen 2, only the one in view SHALL be reachable by keyboard and by assistive technology. When the keyboard focus is in the screen the visitor leaves, it SHALL go on to the screen that comes into view.

#### Scenario: One screen at a time
- **WHEN** Screen 1 is in view
- **THEN** the controls of Screen 1 can be reached, and those of the opening and of the demo cannot

#### Scenario: The keyboard goes along
- **WHEN** the visitor activates the scroll control with Enter, Screen 1 comes into view and they press Tab
- **THEN** the focus is on the first control of Screen 1

### Requirement: Screen 1 can be read on a low screen

When the content of Screen 1 is taller than the viewport, the visitor SHALL be able to scroll to all of it before the page moves on to the demo.

#### Scenario: A phone on its side
- **WHEN** a guest opens Welcome without preview data on a viewport of 740×320px and scrolls through Screen 1
- **THEN** the headline, `[Get Started]` and `[Log In]` can each be brought fully into the viewport

### Requirement: The sound keeps to the picture

The sound of the opening film SHALL be heard within 0.1 seconds of the movement it belongs to, allowing for the output delay the browser reports. It SHALL stop whenever the picture stands still (behind Screen 1 or Screen 2, in the background, or taken away by the browser) and SHALL go on from the same moment with the picture. The slow movement of the finished name SHALL be silent. A tap on the finished name that makes the bleed burst SHALL play the film's short tap sound.

#### Scenario: Slow headphones
- **WHEN** the browser reports an output delay of 0.2 seconds and the visitor starts the film
- **THEN** the sound starts 0.2 seconds into itself, so that what is heard matches the picture

#### Scenario: Scrolling away
- **WHEN** the visitor scrolls to Screen 1 while the sound of a tap on the finished name plays
- **THEN** the sound stops once the opening has given way to Screen 1

#### Scenario: The finished name
- **WHEN** the name has stood complete for 10 seconds
- **THEN** nothing is heard

#### Scenario: Two quick taps with sound
- **WHEN** the visitor taps the finished name twice within 0.6 seconds
- **THEN** the tap sound is heard once

### Requirement: Reduced motion shows the finished name of the film

When the device asks for reduced motion, the opening SHALL show the complete name of the film as a still picture from the first moment, without a waiting picture and without a bleed. A change of the device's setting while the page is open SHALL take effect without a reload.

#### Scenario: Still picture
- **WHEN** the device asks for reduced motion and a guest opens Welcome
- **THEN** the opening shows the finished name of Beam or Signal, nothing on it moves, and no tap is asked for

#### Scenario: A named still picture
- **WHEN** the device asks for reduced motion and a guest opens `/welcome?film=warp`
- **THEN** the opening shows the finished name of Warp without motion

### Requirement: The opening reports which film was seen, heard and left

Welcome SHALL send three events, each at most once per visit to the page and with the film's name: opening-viewed when the first picture of an opening with an assigned film, the waiting picture, is drawn; sound-played when a film first plays with its sound; hero-viewed when Screen 1 first comes into view. Opening-viewed SHALL NOT be sent for a film the address names, under reduced motion, or while the text stands in. All three SHALL follow the fan's analytics choice.

#### Scenario: Reaching Screen 1
- **WHEN** the visitor scrolls to Screen 1, returns to the opening and scrolls to Screen 1 again
- **THEN** one hero-viewed event is sent

#### Scenario: An assigned film
- **WHEN** a guest opens `/welcome` on a device assigned to Signal, and the waiting picture is drawn
- **THEN** one opening-viewed event with the film Signal is sent before any tap, and starting the film sends no second one

#### Scenario: A film named by the address
- **WHEN** a guest opens `/welcome?film=signal`
- **THEN** no opening-viewed event is sent

#### Scenario: A still picture is not counted
- **WHEN** the device asks for reduced motion and a guest opens `/welcome`
- **THEN** no opening-viewed event is sent

#### Scenario: Hearing the film
- **WHEN** the visitor starts the film with its sound and then taps the finished name
- **THEN** one sound-played event with the film's name is sent, when the film starts

#### Scenario: Analytics off
- **WHEN** a guest who turned Analytics off opens `/welcome`
- **THEN** the opening's film is Beam or Signal, and none of the three events is sent
