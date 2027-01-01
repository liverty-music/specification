# Design Tokens

## Purpose

Establishes the Material 3 semantic token layer for the frontend — color roles with guaranteed `on-*`
pairings, state-layer opacities, spatial/effects motion, shape roles, and tonal surface tiers — expressed in
the project's oklch + CUBE CSS idiom so every component consumes M3 tokens instead of ad-hoc values.

## Requirements

### Requirement: Color roles with guaranteed on-color pairing

The token layer SHALL expose Material 3 color **roles** (`primary`, `secondary`, `tertiary`, their
`*-container` variants, `surface`, `surface-container-*` tiers, `outline`, `error`) where every fill role
has a paired `on-*` role. Components SHALL reference roles, not raw palette values, and any text/icon placed
on a fill SHALL use that fill's matching `on-*` role. Roles SHALL be expressed in oklch as aliases over the
existing brand/surface tokens; no hex or hsl literals are introduced.

#### Scenario: Fill and text use a matched role pair

- **WHEN** a component renders content on a `primary` (or `*-container`) fill
- **THEN** its text/icon color is the matching `on-primary` (or `on-*-container`) role, and the pair meets
  the contrast target (4.5:1 body text, 3:1 large text / UI boundaries)

#### Scenario: Dynamic-hue surfaces guarantee contrast

- **WHEN** a surface color is derived from a variable hue (e.g. an artist-hue card)
- **THEN** the on-color is chosen from the role system such that legibility holds across the full hue range,
  rather than assuming a fixed white/black overlay

#### Scenario: No raw palette leakage

- **WHEN** the stylesheet is audited for color usage
- **THEN** interactive component colors resolve through M3 role tokens (or their host aliases), and there are
  zero hard-coded hex/hsl color literals

### Requirement: State-layer opacity scale

The token layer SHALL define a single set of state-layer opacity tokens — hover 8%, focus 10%, pressed 10%, dragged 16%, selected 12% — applied by overlaying the component's `on-*` role at that opacity. Interaction
feedback SHALL use these tokens rather than per-component one-off opacities or color swaps.

#### Scenario: Hover applies the shared 8% overlay

- **WHEN** a pointer hovers an interactive element
- **THEN** an 8% `on-*` state layer is composited over its base fill using the shared token, not a bespoke
  opacity value

#### Scenario: Keyboard focus uses focus-visible

- **WHEN** an element receives focus from the keyboard
- **THEN** the 10% focus state layer shows via `:focus-visible` (not bare `:focus`), so mouse clicks do not
  leave a stuck state layer

#### Scenario: Selected state persists and stacks

- **WHEN** an element is in a selected/activated state and is also hovered
- **THEN** the 12% selected layer persists and the hover layer stacks on top of it

#### Scenario: Press applies the shared 10% overlay

- **WHEN** a pointer presses an interactive element
- **THEN** a 10% `on-*` state layer is composited over its base fill

### Requirement: Motion tokens split by property class

The token layer SHALL define motion tokens as standard and emphasized **easing** curves, a **duration**
scale, and **spring** approximations partitioned into **spatial** (with visible overshoot, for
transform/size/radius) and **effects** (no overshoot, for color/opacity). Components SHALL select a token by
the property being animated: spatial for movement/scale/shape, effects/standard for color/opacity.

#### Scenario: Positional change uses a spatial spring

- **WHEN** an element animates position, scale, or corner radius
- **THEN** it uses a spatial spring/emphasized token that may overshoot

#### Scenario: Opacity/color change uses a non-bouncy token

- **WHEN** an element animates color or opacity
- **THEN** it uses an effects/standard token with no overshoot

#### Scenario: Scattered raw timings are consolidated

- **WHEN** a transition or animation specifies timing
- **THEN** it references a motion duration/easing token rather than an inline raw millisecond value or an
  ad-hoc cubic-bezier

### Requirement: Shape roles including expressive steps

The token layer SHALL expose Material 3 shape **roles** at their Material 3 values: extra-small 4 px, small 8 px, medium 12 px, large 16 px, large-increased 20 px, extra-large 28 px, extra-large-increased 32 px, extra-extra-large 48 px and full. It SHALL use logical radius properties so shapes mirror correctly in RTL. Radius SHALL match component size.

#### Scenario: Radius matches component size

- **WHEN** a component picks a corner radius
- **THEN** it selects the shape role appropriate to its size (small controls small radius, sheets extra-large,
  pills/avatars full), and an emphasis element may step up to an `-increased` role

#### Scenario: Directional rounding is RTL-safe

- **WHEN** only some corners are rounded (e.g. a bottom sheet's top edge)
- **THEN** logical radius properties are used so the rounding mirrors under RTL

### Requirement: Tonal surface-container tiers

The token layer SHALL provide at least five tonal surface tiers (`surface-container-lowest` through
`-highest`) so depth can be expressed by surface tier rather than shadow alone. Shadow SHALL be reserved for
genuinely floating overlays and, where used, SHALL be themeable (brand-tinted or via a shadow role), never a
hard-coded black shadow that disappears under `forced-colors`.

#### Scenario: Resting depth uses a tonal tier

- **WHEN** a resting (non-floating) surface needs to read as raised
- **THEN** it uses a higher surface-container tier rather than a cast shadow

#### Scenario: Surfaces survive forced-colors

- **WHEN** the UI renders under `forced-colors: active` / high-contrast
- **THEN** surfaces remain distinguishable via their tonal tier, not by shadow alone

### Requirement: Easing curves and durations match Material 3

The motion tokens SHALL use the Material 3 values: easing standard `cubic-bezier(0.2, 0, 0, 1)`, standard-decelerate `cubic-bezier(0, 0, 0, 1)`, standard-accelerate `cubic-bezier(0.3, 0, 1, 1)`, emphasized-decelerate `cubic-bezier(0.05, 0.7, 0.1, 1)` and emphasized-accelerate `cubic-bezier(0.3, 0, 0.8, 0.15)`; durations short 50/100/150/200 ms, medium 250/300/350/400 ms, long 450/500/550/600 ms and extra-long 700/800/900/1000 ms.

#### Scenario: Leaving element accelerates

- **WHEN** an element leaves the screen with the emphasized-accelerate token
- **THEN** its timing curve is `cubic-bezier(0.3, 0, 0.8, 0.15)`: slow at first and fastest at the end

### Requirement: State and motion tokens are shared with the organizer console

The state-layer opacities, easing curves, durations, type styles, elevation levels, focus ring size and minimum touch target SHALL be defined once and used by both the fan app and the organizer console. Noto Sans JP, which every type style uses, and the breakpoints are also the same in both. Colors and shapes are not shared: each app keeps its own values under the same role names. The brand and logo typefaces belong to the fan app.

#### Scenario: One edit applies to both apps

- **WHEN** the hover opacity is changed in the shared definition
- **THEN** the fan app and the organizer console both use the new value, with no other edit

#### Scenario: Colors stay per app

- **WHEN** the organizer console renders its light `surface`
- **THEN** the fan app's dark navy `surface` is unchanged

### Requirement: Primary role takes a white label at every size

The `primary` colour role SHALL keep brand-primary's hue and chroma at a lightness where its paired `on-primary` role, white, measures at least 4.5:1, so that text on a primary fill passes at every size and does not depend on WCAG's large-text minimum. The brand colour itself (`--color-brand-primary`) SHALL stay unchanged for surfaces that carry no text on it: the action menu's gradient, brand lines and glows.

#### Scenario: Primary role takes a white label at every size
- **WHEN** white `on-primary` text of any size is placed on the `primary` fill
- **THEN** the pair SHALL measure at least 4.5:1
- **AND** the `primary` fill SHALL have brand-primary's hue and chroma

#### Scenario: The brand colour stays for surfaces without text
- **WHEN** the action menu, a brand-gradient line or a brand glow is rendered
- **THEN** it SHALL use the brand colour, not the darker `primary` role

### Requirement: Status colors are named by meaning

A status SHALL be colored by its meaning, through one token per meaning: done or verified uses the success color, selected uses the primary role, a warning uses the warning color, and an error uses the error color. The same meaning SHALL use the same color on every screen, and every color a stylesheet references SHALL be a defined token. The success color SHALL stay green and SHALL be distinguishable from the brand accent and the stage colors: at least 0.1 apart in OKLab from each.

#### Scenario: Done looks the same everywhere

- **WHEN** a screen shows that something is done or verified (an email address verified, an identity verified, a ticket paid)
- **THEN** its status mark uses the success color

#### Scenario: Selected is not shown as done

- **WHEN** a list marks the item the fan has chosen (a followed artist in Discovery, the current language)
- **THEN** the mark uses the primary color, not the success color

#### Scenario: No undefined color

- **WHEN** the stylesheets are checked
- **THEN** every color they reference is defined by the tokens

#### Scenario: Success is not the brand accent

- **WHEN** the success color and the brand accent are compared
- **THEN** they are at least 0.1 apart in OKLab, and so are the success color and each stage color

### Requirement: Installed Noto is used before a download

On Windows 10 or 11 with Noto Sans JP installed, and on Android 15 or later, the fan app SHALL draw its plain text with the installed Noto Sans JP (every weight from 100 to 900) or Noto Sans CJK JP (every weight from 400 to 900, the lightest the app uses), and SHALL NOT download Noto Sans JP. Every other device, including Android 14 or earlier, whose Noto Sans CJK JP has only the Regular weight, SHALL download Noto Sans JP as before.

#### Scenario: Windows with Noto Sans JP installed

- **WHEN** the fan opens the app in Chrome on Windows 11 with Noto Sans JP installed
- **THEN** Japanese text is drawn in Noto Sans JP and no Noto Sans JP font file is downloaded

#### Scenario: Android 14 or earlier

- **WHEN** the fan opens the app in Chrome on Android 14 and a screen shows regular and bold Japanese text
- **THEN** Noto Sans JP is downloaded and draws both at their own weights

#### Scenario: iPhone

- **WHEN** the fan opens the app in Safari on an iPhone, which has no Noto font
- **THEN** Noto Sans JP is downloaded and used

### Requirement: Bold text keeps its weight in the operating system's Noto

On Windows and Android, with the Noto that comes with the operating system, bold text SHALL NOT be drawn at the regular weight or in a synthesized bold. A Noto Sans JP or Noto Sans CJK JP in separate files per weight, whether the fan installed it or a Linux distribution ships it, is outside this guarantee and may draw bold at the regular weight.

#### Scenario: Android 15 or later

- **WHEN** the fan opens the app in Chrome on Android 15 and a screen shows regular and bold Japanese text
- **THEN** both are drawn in the installed Noto Sans CJK JP at their own weights, and no Noto Sans JP font file is downloaded

### Requirement: Japanese text is set for reading

All text in the fan app SHALL be set with the proportional widths its typeface has for Japanese characters and punctuation, SHALL put a small space between Japanese and Latin letters or digits where the browser can, except in the hook of a quest ticket, SHALL apply strict Japanese line-break rules, and SHALL break Japanese lines between phrases rather than inside a word where the browser can. Headings SHALL balance their lines. Text set in a type style SHALL keep these settings.

#### Scenario: Mixed Japanese and Latin text

- **WHEN** a line reads 「Zepp Tokyo公演」 in a browser that can space mixed text
- **THEN** a space narrower than a full space appears between "Tokyo" and "公演"

#### Scenario: A phrase is not split

- **WHEN** a Japanese sentence wraps in a browser that can break between phrases
- **THEN** the line ends between two phrases, not inside one

#### Scenario: Small kana at the start of a line

- **WHEN** a line would start with a small kana such as 「ッ」 or a prolonged sound mark
- **THEN** the break moves so the line does not start with it

#### Scenario: Text in a type style

- **WHEN** a line is set in one of the Material 3 type styles
- **THEN** its Japanese characters and punctuation keep their proportional widths

#### Scenario: Hook of a quest ticket with Latin letters or digits

- **WHEN** a line of the hook reads 「Tier表を」
- **THEN** no space is added between "Tier" and "表", and the line fits the ticket's width

### Requirement: Material 3 type styles

Text SHALL take its size, line height, weight and tracking from one of the Material 3 type styles in the type style table, or from that style's emphasized version, which is the same style one step heavier (400 becomes 500, 500 becomes 600). The "Medium line height" values of the type style table are the Material 3 `md.ref.typeface.<style>.line-height` tokens for the Medium language height (Web).

#### Scenario: The type style table

- **WHEN** text takes a Material 3 type style
- **THEN** its size, line height, weight and tracking are as this table says:

| Style | Size / line height (px) | Medium line height (px) | Weight | Tracking (px) |
|---|---|---|---|---|
| display-large | 57 / 64 | 73 | 400 | -0.25 |
| display-medium | 45 / 52 | 56 | 400 | 0 |
| display-small | 36 / 44 | 47 | 400 | 0 |
| headline-large | 32 / 40 | 42 | 400 | 0 |
| headline-medium | 28 / 36 | 38 | 400 | 0 |
| headline-small | 24 / 32 | 35 | 400 | 0 |
| title-large | 22 / 28 | 31 | 400 | 0 |
| title-medium | 16 / 24 | 27 | 500 | 0.15 |
| title-small | 14 / 20 | 23 | 500 | 0.1 |
| body-large | 16 / 24 | 27 | 400 | 0.5 |
| body-medium | 14 / 20 | 23 | 400 | 0.25 |
| body-small | 12 / 16 | 18 | 400 | 0.4 |
| label-large | 14 / 20 | 23 | 500 | 0.1 |
| label-medium | 12 / 16 | 18 | 500 | 0.5 |
| label-small | 11 / 16 | 18 | 500 | 0.5 |

#### Scenario: Emphasized style is one step heavier

- **WHEN** a label in the emphasized label-large style is rendered next to one in the label-large style
- **THEN** the two have the same size and line height, and the emphasized one has weight 600 where the other has 500

### Requirement: Type sizes are fixed and follow the browser text size

The sizes of the Material 3 type styles SHALL be fixed, apart from the exceptions named under "Text styles are not set per screen": they SHALL NOT change with the width of the window or of a container, and they SHALL scale with the text size the user sets in the browser. Sizes are stated at the browser's default text size of 16 px.

#### Scenario: Title at any window width

- **WHEN** a heading in the title-large style is rendered in a 360 px wide window and in a 1280 px wide window
- **THEN** it is 22 px on a 28 px line in both

#### Scenario: Larger browser text size

- **WHEN** the user sets the browser's default text size to 20 px
- **THEN** text in the body-large style is 20 px

### Requirement: Japanese text takes the medium line height

The line heights in the "Size / line height" column of the type style table in "Material 3 type styles" are the small language height, used for Latin text. While the app's language is Japanese, text SHALL use the medium language height of its style, given in the "Medium line height" column, which is taller than the small value, so that Japanese characters, which fill the full height of the line, do not touch the line above and below.

#### Scenario: Japanese text takes the medium line height

- **WHEN** a heading in the display-large style is shown with the app language set to Japanese, and again with it set to English
- **THEN** it is on a 73 px line in Japanese and on a 64 px line in English
- **AND** the two have the same size, weight and tracking

### Requirement: Text styles are not set per screen

Body text SHALL use the body-large style unless a screen gives it another type style. A heading's look SHALL come from the type style it is given, independently of its heading level, and a screen SHALL NOT define a look of its own for text. The exceptions are an artist name on a timetable card, which is sized to its lane; and the labels of the navigation bar on a window narrower than 360 px, which take the label-small size without its tracking (`bottom-nav-bar`).

#### Scenario: Same role, same look

- **WHEN** the step titles of the checkout, lottery entry and resale entry screens are compared
- **THEN** they use the same type style

#### Scenario: Heading level does not decide the look

- **WHEN** a sheet heading is an `h2` and a page section heading in the same style is an `h3`
- **THEN** the two look the same

### Requirement: Fan app typefaces

Every type style SHALL use Noto Sans JP, display and headline styles included. A text uses another typeface only where "Names and invitations use the brand typeface", "The logo typeface" or the spec of its own surface says so, or in the print and drawing of a virtual ticket or a quest ticket: what a text is decides its typeface, not its size. If a font cannot be loaded, text SHALL show in the device's Japanese system font. Weights a typeface does not have SHALL NOT be synthesized.

#### Scenario: Japanese text looks the same on every device

- **WHEN** the same screen with Japanese text is opened on an iPhone and on an Android phone with network access
- **THEN** the Japanese body text is drawn in Noto Sans JP on both

#### Scenario: Japanese in a headline

- **WHEN** a screen title in the headline-small style reads 「Liverty 公演の詳細 2026」
- **THEN** all its characters, Latin letters and digits included, are drawn in Noto Sans JP

#### Scenario: Confirm dialog and event title of the same size

- **WHEN** the heading 「サインアウトしますか？」 and an event title are both in the headline-small style
- **THEN** the heading is drawn in Noto Sans JP and the event title in 851マカポップ

#### Scenario: Offline

- **WHEN** the app opens with no network access and the font is not cached
- **THEN** text shows in the device's Japanese system font and the layout is usable

### Requirement: A fixed spacing scale

Space between and inside elements SHALL come from one fixed scale: 4, 8, 12, 16, 24, 32, 48, 64 and 96 px. The values SHALL NOT change with the width of the window. Only a value the scale cannot express, such as an offset derived from another element's size, MAY differ.

#### Scenario: Same spacing on any width

- **WHEN** the same screen is rendered in a 360 px wide window and in a 1280 px wide window
- **THEN** the space between its elements is the same in both

### Requirement: Elevation levels

A shadow SHALL come from one of the Material 3 elevation levels: level 0 (none), and levels 1 to 5 at 1, 3, 6, 8 and 12 dp. A glow in a brand or artist colour is not elevation and MAY be used where a surface's own spec describes it.

#### Scenario: A floating surface at a named level

- **WHEN** a menu or a floating button casts a shadow
- **THEN** the shadow is the one defined for its elevation level, and two surfaces at the same level cast the same shadow

### Requirement: One keyboard focus ring

An element focused from the keyboard SHALL show one ring, the same in every screen: 3 px thick, 2 px outside the element, with a contrast ratio of at least 3:1 against the surface behind it. A pointer click SHALL NOT show the ring.

#### Scenario: Tabbing through a screen

- **WHEN** a fan moves through a screen with the Tab key
- **THEN** each focused element shows the 3 px ring at a 2 px offset

#### Scenario: Pointer click

- **WHEN** a fan clicks a button with a pointer
- **THEN** the button shows no focus ring

### Requirement: A field or a full-width element places the focus ring differently

Where a focused control sits inside a field that shows the focus for it, the field SHALL show the keyboard focus ring in place of the control. An element that spans its container from edge to edge (a list row, a menu item, a scrolling region) SHALL draw the ring just inside its edge instead, where a neighbour or the container's clipping would cover a ring drawn outside.

#### Scenario: Focus on a list row

- **WHEN** a fan moves focus with the keyboard to a list row that spans its container from edge to edge
- **THEN** the focus ring is drawn just inside the row's edge

### Requirement: Every control is at least 48 × 48 px to touch

Every button, link, tab, checkbox, radio, chip, menu item and navigation item in the fan app SHALL have a touch target of at least 48 × 48 px, even when its visible shape is smaller. Neighbouring targets SHALL NOT overlap. A link inside a sentence of body text is exempt, as in WCAG 2.5.8: its size is set by the line it sits on.

#### Scenario: Compact button

- **WHEN** a snack bar shows a 32 px tall compact action button
- **THEN** the area that responds to a tap is at least 48 × 48 px

#### Scenario: Neighbouring controls

- **WHEN** a row holds several small controls side by side
- **THEN** a tap in the target of one never activates its neighbour

### Requirement: Layout breakpoints

A layout that changes with the width of the window SHALL change at the Material 3 breakpoints: compact below 600 px, medium from 600 px, expanded from 840 px, large from 1200 px and extra-large from 1600 px. A component that adapts to its own container MAY use other widths. A rule that tightens spacing on a short window (a height query) MAY add a width bound to tell a small phone from a larger window, because it changes no layout, only the space between items.

#### Scenario: Window width crosses a breakpoint

- **WHEN** a window narrows from 900 px to 700 px wide and a screen's layout changes on the way
- **THEN** the change happens when the width passes 840 px

### Requirement: Higher contrast when the system asks for it

When the operating system asks for more contrast, body text SHALL have a contrast ratio of at least 7:1 against its background, and control boundaries and icons SHALL have at least 4.5:1.

#### Scenario: Secondary text with more contrast

- **WHEN** a screen with secondary text is opened on a device set to increase contrast
- **THEN** that text has a contrast ratio of at least 7:1 against its background

#### Scenario: Regular contrast is unchanged

- **WHEN** the same screen is opened on a device with the default contrast setting
- **THEN** the colours are the regular ones

### Requirement: Reduced motion keeps a short fade

Apart from the changes and motion that "Some changes stay immediate or keep moving under reduced motion" and "Motion the Animation setting covers follows that setting" name, under `prefers-reduced-motion: reduce` the app SHALL replace every movement (a slide, a growth, a turn, a scale) with a fade of at most 100 ms (`md.sys.motion.duration.short2`) and no movement, and SHALL stop decorative loops and effects (a shimmer, a pulse, a parallax, a flare, an ambient background).

#### Scenario: A surface appears under reduced motion

- **WHEN** a surface that normally slides, grows or turns in appears while `prefers-reduced-motion: reduce` is active
- **THEN** it fades in over at most 100 ms and does not move

### Requirement: Reduced motion sets the movement duration tokens to 0 ms

The duration tokens that drive movement SHALL be 0 ms under reduced motion; the effects spring's duration, which drives opacity only, SHALL be 100 ms.

#### Scenario: Duration tokens under reduced motion

- **WHEN** `prefers-reduced-motion: reduce` is active
- **THEN** the duration tokens that drive movement are 0 ms and the effects spring's duration is 100 ms

### Requirement: Some changes stay immediate or keep moving under reduced motion

A section the fan opens to read more (a disclosure), an in-place edit of a list, a long scroll the app makes for the fan (the month jump), a bottom sheet's close and the welcome demonstration SHALL still change at once under `prefers-reduced-motion: reduce`. A progress indicator keeps moving, since a still one reads as a frozen app, and the drawing of the artist bubble field is outside "Reduced motion keeps a short fade".

#### Scenario: Month jump under reduced motion

- **WHEN** the fan jumps to a month while `prefers-reduced-motion: reduce` is active
- **THEN** the long scroll the app makes changes at once

### Requirement: Motion the Animation setting covers follows that setting

The motion that route/settings "The fan can stop the decorative motion" lists SHALL follow, instead of the rules for `prefers-reduced-motion: reduce`, the Animation setting, which follows the device setting until the fan chooses.

#### Scenario: A decorative loop under reduced motion

- **WHEN** `prefers-reduced-motion: reduce` is active and the fan has not turned Animation on
- **THEN** no shimmer, pulse, parallax, flare or ambient background animation plays

### Requirement: Control boundaries reach 3:1

An edge that is the only thing showing a control's shape or extent SHALL measure at least 3:1 against what is painted behind it: a text field's border (the `outline` role, opaque, on every surface tier) and the edge of the onboarding progress track, which marks its full length. An outlined chip or button, which its label already identifies, keeps the `outline-variant` border.

#### Scenario: Control boundaries reach 3:1

- **WHEN** a text field rests on any surface tier, or the onboarding progress track is empty
- **THEN** the field's border and the track's edge each measure at least 3:1 against the surface behind them

### Requirement: Long text is set to be read

Text of three lines or more in the fan app SHALL use the full width its card or sheet offers, SHALL hold one topic to a paragraph, SHALL set parallel conditions as a list with one condition to an item, and SHALL NOT be faded with opacity.

#### Scenario: Resale terms before listing
- **WHEN** a fan opens the confirmation to list a ticket for official resale
- **THEN** its conditions are shown as a list, one condition to an item, across the sheet's width

#### Scenario: A consent description
- **WHEN** a fan opens a description under サービス改善の協力
- **THEN** it spans the card's width and each of its topics is its own paragraph

### Requirement: Artist colours

Each artist SHALL have one set of artist colours, derived from the artist's hue alone, the hue coming from the artist's name. The set SHALL name each colour by what it is used for, as the requirements below on the cards, the poster, the card fill and the dark halo state. Every screen and every image that draws an artist in its colour SHALL use these colours, so the same artist looks the same everywhere.

#### Scenario: One artist, one set of colours
- **WHEN** Vaundy is shown on the Timetable, in the Tier view, on the list view's 🔥 dots, in the tier list image and in the live lineup images
- **THEN** each takes its colours from Vaundy's one set, and the card fill of the Tier view equals that of the Timetable's unmatched card

#### Scenario: Images use the same colours
- **WHEN** the tier list image draws Vaundy's card
- **THEN** its fill and halo are the colours the Tier view draws, and the name is white

### Requirement: The artist colours of the cards and the list view

The set of artist colours SHALL name, by what each is used for: the card fill (the timetable's unmatched card, the Tier view's card, the tier list image's card and the live lineup timetable image's card), the lit card fill (the timetable's matched card) and the lit card's border, glow, beam and laser beam, the accent (the list view's 🔥 dots and the light that spreads from them).

#### Scenario: Matched card's colours
- **WHEN** the timetable shows a matched card of an artist
- **THEN** its fill, border, glow, beam and laser beam are the artist's lit card colours

### Requirement: The artist colours of the poster, the bubbles and the ticket

The set of artist colours SHALL also name, by what each is used for: the poster name and its glow (the live lineup poster's glowing names), the bubble (the body, glow and particles of an artist's bubble on Discovery), the halo, and the virtual ticket's paper and inks.

#### Scenario: Discovery's bubbles
- **WHEN** Discovery shows Vaundy's bubble
- **THEN** the bubble's body has the radial look of route/discovery "Artist bubbles look like soft foam" in Vaundy's bubble colours, with the card fill's chroma where its colour is strongest, and its name is white with the halo

### Requirement: The artist card fill is a diagonal gradient of the hue

The card fill SHALL run diagonally from `oklch(80% 0.26 h)` to `oklch(74% 0.26 h+40)`, where h is the artist's hue; the timetable's matched card's border and beam and the virtual ticket SHALL keep the colours they have now.

#### Scenario: Card fill of one hue
- **WHEN** the card fill of an artist whose hue is 40 is drawn
- **THEN** it runs diagonally from `oklch(80% 0.26 40)` to `oklch(74% 0.26 80)`

### Requirement: White text on artist cards carries a dark halo

White text on an artist's card fill or lit card fill SHALL carry a dark halo in the artist's hue (the halo colour, `oklch(15% 0.04 h)`), drawn tight around each letter and fading out softly beyond it, so that every hue from 0 to 359 degrees reads at least 4.5:1 in the automated contrast check, on screens and in images alike.

#### Scenario: Readable on every hue
- **WHEN** a white name with the halo is drawn on the card fill of each hue from 0 to 359 degrees
- **THEN** the halo colour measures at least 4.5:1 against both ends of the card fill, white text under the halo measures at least 4.5:1 on both ends of the lit card fill, and the automated contrast check passes on each

### Requirement: Artist fills have a limited chroma

The card fill, the lit card fill, the bubble and the accent SHALL have a chroma of 0.26 or less, on any screen or image, so that artists shown side by side do not fill the screen with the strongest colours it can draw. The light of a lit card (its border, glow and beam) is not under this limit.

#### Scenario: Every fill is within the limit
- **WHEN** the set of artist colours is computed for an artist of any hue from 0 to 359 degrees
- **THEN** the card fill, the lit card fill, the accent and every colour of the bubble have a chroma of 0.26 or less

### Requirement: Icons come in shared sizes and take the text colour

Every icon in the fan app SHALL come from one shared set and take the colour of the text around it. It SHALL be as large as that text unless a screen asks for a size: 16, 20, 24 or 40 px, or one its own style gives. An icon that stands on its own, as in a list row, the navigation bar or a floating button, SHALL be 24 px.

#### Scenario: An icon beside text

- **WHEN** an icon is shown and no size is asked for
- **THEN** it is as wide and as tall as the font size of the text around it

#### Scenario: The size steps

- **WHEN** a screen asks for the small, medium, large or extra-large icon
- **THEN** the icon is 16, 20, 24 or 40 px wide and tall

#### Scenario: An icon standing on its own

- **WHEN** an icon stands on its own, as in a list row, the navigation bar or a floating button
- **THEN** it is 24 px wide and tall

#### Scenario: A screen that sizes an icon itself

- **WHEN** a screen's own style gives an icon a size
- **THEN** the icon is drawn at that size

#### Scenario: An icon in coloured text

- **WHEN** an icon is shown inside text or a control of a given colour
- **THEN** its lines and fills are that colour

### Requirement: Names and invitations use the brand typeface

The brand typeface SHALL be 851マカポップ. It SHALL set the names of events and artists in large text, and the words that invite or celebrate, as the scenario "Texts in the brand typeface" lists them, in Japanese and in Latin letters and digits alike. An artist name on a Timetable card or in the tier list, and the print on a ticket, SHALL NOT use it.

#### Scenario: Texts in the brand typeface

- **WHEN** one of these texts is shown
- **THEN** it is drawn in 851マカポップ:

| text | style |
|---|---|
| event title, where its style is title-large or larger | the style its screen gives it |
| artist name, where its style is title-large or larger | the style its screen gives it; title-large on the concert sheet |
| hero title of Welcome | headline-large |
| lines that introduce the sections of Welcome | headline-small |
| message of a celebration | display-small |
| title of a prompt card | title-large |
| hook of a small quest ticket | sized to the ticket's width |
| hook of an opened quest ticket | sized to the ticket's width, 22 px or larger |
| message of a quest ticket whose Quest is done | 25 px |

#### Scenario: Event title and artist on the concert sheet

- **WHEN** the concert sheet of 羊文学 "Hall Tour 2027" is opened
- **THEN** the title and the artist's name are both drawn in 851マカポップ, the title at 24 px and the name at 22 px

#### Scenario: Latin artist name

- **WHEN** the concert sheet of ONE OK ROCK is opened
- **THEN** the artist's name is drawn in 851マカポップ

#### Scenario: Event title in small text

- **WHEN** the checkout repeats the event title in the title-medium style
- **THEN** it is drawn in Noto Sans JP

#### Scenario: Quest ticket

- **WHEN** a quest ticket is shown in the Timetable and then opened
- **THEN** its hook is drawn in 851マカポップ in both, and its text and buttons in Noto Sans JP

### Requirement: The brand typeface is set at 22 px or larger

Text in the brand typeface SHALL be at least 22 px, because its thin strokes are hard to read below that. The one exception is the hook of a small quest ticket, whose lines are sized to the ticket's width. Each line SHALL fit that width in the typeface it is drawn in.

#### Scenario: Smallest brand text on a screen

- **WHEN** My Artists shows a prompt card
- **THEN** its title is 22 px

#### Scenario: Quest ticket without the brand typeface

- **WHEN** the brand typeface cannot be fetched and a quest ticket is shown
- **THEN** its hook is drawn in Noto Sans JP, and no line passes the ticket's edge

### Requirement: The logo typeface

Righteous, the typeface of the Liverty Music logo, SHALL set the app's name where it stands as the logo, the lane names HOME, NEAR and AWAY, artist names on Timetable cards, and the print on tickets that names no typeface of its own. Characters Righteous does not have SHALL be drawn in Noto Sans JP. No other text SHALL use it.

#### Scenario: Artist names on Timetable cards

- **WHEN** the Timetable shows a card of Vaundy and a card of 羊文学
- **THEN** Vaundy is drawn in Righteous and 羊文学 in Noto Sans JP

#### Scenario: Lane names

- **WHEN** the Timetable is shown
- **THEN** HOME, NEAR and AWAY are drawn in Righteous

### Requirement: The brand typeface never holds text back

Text in the brand typeface SHALL be readable at once in Noto Sans JP or the device's Japanese font, and SHALL change to the brand typeface when it arrives. Loading it SHALL NOT delay the first render. A character the brand typeface does not draw SHALL be drawn in Noto Sans JP, never left blank. Installing the app's offline files SHALL NOT download the brand typeface.

#### Scenario: Slow connection

- **WHEN** the concert sheet opens and the brand typeface has not arrived
- **THEN** the event title is readable in the fallback typeface, and changes to 851マカポップ when the font arrives

#### Scenario: First visit to Welcome

- **WHEN** a visitor opens Welcome for the first time and the opening fills the viewport
- **THEN** the font file with the hero title's characters is requested then, before the visitor scrolls to the title

#### Scenario: A character the typeface does not draw

- **WHEN** an event title reads 「TOUR 2027 – 春 –」
- **THEN** the dashes are drawn in Noto Sans JP and the other characters in 851マカポップ

#### Scenario: Offline files

- **WHEN** the service worker installs the app's offline files
- **THEN** no file of the brand typeface is among them
