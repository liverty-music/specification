# Organizer Shell

## Purpose

The organizer frontend shell: a dedicated `organizer.html` entry,
bundle-isolated from the consumer SPA and admin console, authenticated
against the member's own Zitadel Organization via org-pinned entry, with a
role-claim route guard. It frames every screen of the console with the
navigation, the breadcrumb, the account menu and the help action, and opens
the Home of the member's own Organizer after sign-in.

## Requirements

### Requirement: Only owner-role members enter, and they land on Home

The organizer console SHALL guard its screens: an authenticated user is admitted only if the token's `organizer-console` project roles include `owner`; otherwise the console shows a page saying access is denied, with a sign-out action. The backend remains the source of truth for authorization; the guard is a gate for the screens. An admitted member SHALL land on the Home of their own Organizer.

#### Scenario: Owner lands on Home

- **WHEN** an authenticated member whose token carries the `owner` role opens the console
- **THEN** the Home of the member's Organizer is shown, at an address that names that Organizer

#### Scenario: Account without the owner role

- **WHEN** an authenticated user whose token lacks the `owner` role opens the console
- **THEN** the access denied page is shown with a sign-out action, and no console screen opens

### Requirement: An unauthenticated visitor is sent to sign-in

The guard of the organizer console's screens SHALL send an unauthenticated visitor to sign-in for the Organization the console knows (see "Without a known Organization the console asks for the email" for a console that knows none).

#### Scenario: Unauthenticated visitor goes to sign-in

- **WHEN** an unauthenticated visitor opens any console address on a device that remembers their Organizer's Organization, or with the Organization in the address
- **THEN** they are sent to sign-in for that Organization, and after signing in they return to the address they opened

### Requirement: An unknown address opens Home

An address the console does not know SHALL open the Home of the admitted member's own Organizer.

#### Scenario: Old or unknown address

- **WHEN** a member opens `lottery/status/abc`, `/concerts` or any other address the console does not know
- **THEN** the Home of the member's Organizer is shown

### Requirement: Persistent navigation around every screen

Every console screen except sign-in and access denied SHALL be shown inside a frame with three destinations — ホーム (Home), 公演 (Concerts) and 設定 (Settings) — with the current destination marked, the names Liverty Music and Organizer Console (in English in every language; no other or shortened product name), the Organizer's name, the represented Artist being worked on, a help action 使い方 (Help) that opens the members' guide, and an account menu holding the language switch and サインアウト (sign out).

#### Scenario: Product name in Japanese

- **WHEN** the console is shown in Japanese
- **THEN** the top of the frame reads Liverty Music and Organizer Console, and no other product name appears

### Requirement: Signing out ends the session

Signing out SHALL end the session and show the sign-in page.

#### Scenario: Sign out from any screen

- **WHEN** a member on an event page opens the account menu and chooses サインアウト
- **THEN** the session ends and the sign-in page is shown, and the back button does not reopen the event page signed in

### Requirement: Every screen belongs to one destination

Every screen inside the frame SHALL belong to one destination: Home to ホーム; Concerts, a concert, the concert editor, an event and the sale editors to 公演; Settings to 設定.

#### Scenario: Current destination on a deep page

- **WHEN** a member is on the Sales tab of an event
- **THEN** 公演 is marked as the current destination

### Requirement: 公演 opens the concerts of the Artist being worked on

公演 SHALL open the concerts of the Artist being worked on: the Artist in the current address, else the Artist last opened on this device, else the first represented Artist by name. The frame SHALL offer a menu to change that Artist when the Organizer represents two or more Artists.

#### Scenario: Change the Artist

- **WHEN** the Organizer XX Records represents Band A and Band B, a member works on Band A and chooses Band B from the Artist menu
- **THEN** the concerts of Band B are shown and 公演 opens them from now on

### Requirement: Navigation bar on a phone, navigation rail from 600 px

When the window is narrower than 600 px the destinations SHALL be shown in a navigation bar at the bottom of the window with an icon and a label each. When the window is 600 px wide or wider they SHALL be shown in a navigation rail along the left edge, with an icon and a label each. The layout SHALL change as soon as the window crosses 600 px, without a reload, and no page content SHALL be hidden behind the bar or the rail.

#### Scenario: Phone

- **WHEN** the console is opened in a 390 px wide window
- **THEN** ホーム, 公演 and 設定 are in a bar at the bottom

#### Scenario: PC

- **WHEN** the console is opened in a 1280 px wide window
- **THEN** ホーム, 公演 and 設定 are in a rail on the left and there is no bottom bar

#### Scenario: Window resized

- **WHEN** a member narrows a 1024 px window to 560 px
- **THEN** the rail is replaced by the bottom bar and the page keeps its content and scroll position

### Requirement: No screen is reachable only by its address

Every screen below a destination SHALL show a breadcrumb of its parents up to the destination (for example 公演 › XX Tour 2026 › 11月3日(火)), each part a link except the current page. In a window narrower than 600 px the breadcrumb SHALL be replaced by a back arrow in the top bar that leads to the parent. Every screen SHALL be reachable by navigation from its destination: a concert from Concerts, an event from its concert, a sale editor from its event's Sales tab.

#### Scenario: Breadcrumb on an event

- **WHEN** a member opens the event of 3 November of XX Tour 2026
- **THEN** the breadcrumb reads 公演 › XX Tour 2026 › 11月3日(火), and 公演 and XX Tour 2026 are links

#### Scenario: Breadcrumb on a phone

- **WHEN** the same page is opened in a 390 px wide window
- **THEN** a back arrow in the top bar leads back to XX Tour 2026

#### Scenario: Every screen reached by navigation

- **WHEN** a member starts at Home
- **THEN** they can reach any concert, event, Sales tab, Reception tab, sale editor and Settings by selecting links, without typing an address

### Requirement: Addresses name the Organizer and the Artist

Every console address below sign-in SHALL start with the member's Organizer (`/organizers/<organizer id>`), and every address of the 公演 destination SHALL continue with a represented Artist (`/artists/<artist id>/series/...`), so a copied address opens the same screen for any member of the same Organizer.

#### Scenario: Copied address

- **WHEN** a member copies the address of the Sales tab of the 3 November event of XX Tour 2026 and another member of the same Organizer opens it
- **THEN** the same Sales tab opens

#### Scenario: No represented Artist yet

- **WHEN** a member of an Organizer that represents no Artist selects 公演
- **THEN** the page says no Artist is represented yet and that Liverty Music adds Artists on request

### Requirement: A concert opens under each represented Artist who performs in it

A concert SHALL open under each represented Artist who performs in it, and SHALL be not found under any other Artist.

#### Scenario: Co-headlined concert

- **WHEN** Band A and Band B, both represented by XX Records, perform in XX × YY 2026
- **THEN** the concert is listed in the concerts of each, opens under either Artist's address, and its breadcrumb follows the Artist in the address

### Requirement: An address of another Organizer shows none of its data

An address naming another Organizer SHALL show that the address belongs to another Organizer, with サインアウト to switch accounts, and SHALL show none of its data; the backend stays the source of truth for what the member may read.

#### Scenario: Another Organizer's address

- **WHEN** a member of XX Records opens an address that names another Organizer
- **THEN** the page says the address belongs to another Organizer and offers サインアウト, and no console screen opens

### Requirement: Without a known Organization the console asks for the email

When an unauthenticated visitor opens any console address and the console knows no Organization - none in the address and none remembered on the device - the console SHALL open the find-organizer screen instead of starting a sign-in. When the console knows an Organization, the guard sends the visitor to sign-in for that Organization as before.

#### Scenario: New device

- **WHEN** an organizer opens `https://organizer.liverty-music.app/` on a new phone
- **THEN** the find-organizer screen is shown and no sign-in starts

#### Scenario: Remembered Organization

- **WHEN** the organizer opens the console on a device where they signed in before
- **THEN** the sign-in for their Organizer's Organization starts

### Requirement: Signing in through a link returns to the address first opened

When the console opens the find-organizer screen instead of starting a sign-in, it SHALL remember on the device, for 24 hours, the address the visitor opened and return them to it when they sign in through a link within that time; after it they land on Home. The link itself is not limited by this time.

#### Scenario: Return after a link sign-in

- **WHEN** an organizer on a new phone opens a console address, is shown the find-organizer screen and then signs in through the link in the email within 24 hours
- **THEN** the address they first opened is shown

### Requirement: Help opens the guide at the current screen's chapter

The help action SHALL be an icon in the top bar next to the account menu, named 使い方 in Japanese and Help in English for screen readers and shown as a tooltip, on every screen inside the frame and at every window width. It SHALL open the members' guide in a new browser tab, so the console keeps its state, including unsaved input in an editor, at the chapter for the current screen (see "The guide's chapter for each screen").

#### Scenario: Help while editing

- **WHEN** a member who has typed a title in the concert editor without saving selects 使い方
- **THEN** the guide opens in a new tab at 公演をつくって公開する, no unsaved-changes dialog appears, and the typed title is still in the editor

#### Scenario: Help on a phone

- **WHEN** a member opens an event page in a 390 px wide window
- **THEN** the top bar shows the back arrow, the page title, 使い方 and the account menu, none of them overlapping

### Requirement: The guide's chapter for each screen

The help action SHALL open the members' guide at the chapter for the current screen:

| screen | chapter |
|---|---|
| Home | ホームの見かた |
| Concerts, a concert, the concert editor | 公演をつくって公開する |
| an event's Sales tab, the lottery and first-come sale editors | チケットを販売する |
| an event's Reception tab | 受付リンクを発行する |
| Settings | 事業者情報と受取口座 |

The guide SHALL be in Japanese whatever language the console is set to.

#### Scenario: Help on the Sales tab

- **WHEN** a member on the Sales tab of an event selects 使い方
- **THEN** the guide opens in a new tab at the chapter チケットを販売する, and the Sales tab stays open in the console's tab

#### Scenario: Console in English

- **WHEN** the console is in English and a member selects Help on Settings
- **THEN** the guide opens in Japanese at the chapter 事業者情報と受取口座

### Requirement: The console's menus fade in and out

The menus of the console (the account menu, the artist menu and the overflow menu of a list), which share one menu style, SHALL fade in when they open and fade out when they close, over the `md.sys.spring.effects` duration (200 ms) with the effects spring's curve, instead of appearing and vanishing at once. Under reduced motion they fade over at most 100 ms.

#### Scenario: Opening and closing the account menu

- **WHEN** the person opens the account menu and then closes it
- **THEN** the menu fades in over 200 ms and, on closing, fades out and is then not rendered

### Requirement: A failure to start is readable and can be retried

When the organizer console fails before it starts, it SHALL replace the page with a static error screen. On it the screen SHALL say in Japanese that the app could not start, offer a button that reloads the page, and show text whose contrast with its background is at least 4.5:1, in the app's own colors.

#### Scenario: Configuration cannot be loaded
- **WHEN** the organizer console's `/config.json` cannot be loaded
- **THEN** the screen says アプリを起動できませんでした in readable text and offers a button that reloads the page

### Requirement: A script needed to start that cannot be loaded is a failure to start

A script the organizer console needs to start that cannot be loaded SHALL be a failure to start (see "A failure to start is readable and can be retried"); while the device is online the organizer console SHALL first reload itself, at most once in 1 minute, and show the error screen only when the script still cannot be loaded. When the script that reports this cannot be loaded either, the page is left to the browser's own reload.

#### Scenario: A script needed to start keeps failing
- **WHEN** a script the organizer console needs to start cannot be loaded, and again after one reload
- **THEN** the screen says アプリを起動できませんでした and offers a button that reloads the page
- **AND** the organizer console does not reload by itself again

### Requirement: Every screen comes with the script the organizer console starts with

The organizer console SHALL show each of its screens without loading a further script: the script it starts with, the one its page names, holds the screen it is opened on and every screen opened afterwards.

#### Scenario: No other script can be loaded
- **WHEN** the script the organizer console starts with is loaded and the server has no other script of the organizer console
- **THEN** the screen the address names is shown
- **AND** no error screen appears and the organizer console does not reload by itself

#### Scenario: A release replaces the files while the console is open
- **WHEN** a release removes the previous release's files while the organizer console is open, and the member opens another screen
- **THEN** that screen is shown, without a reload

### Requirement: Every list of the console and its guide is read as a list
Every list on every screen of the organizer console and on every page of its guide SHALL be exposed to a screen reader as a list with its items in each supported browser, whether or not the list shows bullets or numbers.

#### Scenario: A console list that shows no bullets
- **WHEN** a member reaches a list of the console that shows no bullets or numbers, outside the navigation, with a screen reader
- **THEN** it is announced as a list, in Safari too

#### Scenario: Steps in the guide
- **WHEN** a screen reader reaches the numbered steps of a chapter of the guide
- **THEN** they are announced as a list

### Requirement: A script that throws is a failure to start
When the script the organizer console starts with is loaded but throws while it runs, or the browser cannot parse it, the organizer console SHALL show the static error screen of "A failure to start is readable and can be retried". It SHALL NOT reload itself for it, because the same script would throw again.

#### Scenario: The script throws
- **WHEN** the script the organizer console starts with is loaded and throws before the organizer console starts
- **THEN** the screen says アプリを起動できませんでした and offers a button that reloads the page
- **AND** the organizer console does not reload by itself
