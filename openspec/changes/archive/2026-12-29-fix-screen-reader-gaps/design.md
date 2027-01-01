## Context

`shared/styles/reset.css` removes the markers of every `ul` and `ol` of the fan app and the organizer console. The admin console, the reception app and the two guides remove them per list in their own CSS.

WebKit decides whether a `<ul>` or `<ol>` without a role is a list (`AccessibilityNodeObject::determineListRoleWithCleanChildren`, [WebKit `main`, read at d04bfcb](https://github.com/WebKit/WebKit/blob/d04bfcb6ac29116e00a6a659a87de36c97ad47e2/Source/WebCore/accessibility/AccessibilityNodeObject.cpp)): it is one when an item shows a visible marker or the list is inside a navigation landmark, and a plain group otherwise. An item laid out with `display: flex` or `grid` has no marker whatever `list-style` says. A list with `role="list"` is a list whenever it has an item. The comment above that function says an ordered list is always a list; the code does not do that.

The fan app translates in templates (`t`, `& t`); `frontend` AGENTS.md rejects a view-model getter that returns translated text, because it does not follow a language switch.

## Goals / Non-Goals

**Goals:**

- One rule per gap that a test can check from the files alone, with no per-list judgement.

**Non-Goals:**

- Dates, times and prices formatted with a fixed `ja-JP` locale (`concert-store.ts`, `order-route.ts`, the Welcome demo's date labels and others). The fan `i18n` spec "Locale-Aware Date and Number Formatting" already forbids this; it is a separate follow-up.
- The brand lettering of the browser handoff gate (「Welcome to / Your Greatest Live Experience!!」) stays English in both languages.
- Translating the admin console (English only) and the reception app (Japanese only).
- Telling a screen reader which stage lane a Timetable card is in.

## Decisions

### D1: every list outside `<nav>` declares `role="list"`

Every `<ul>` and `<ol>` in an app's HTML has a `role` attribute or an ancestor `<nav>` (or `role="navigation"`). The rule does not ask whether the markers are removed. A list that shows bullets gets a redundant `role="list"`, which some lists in the app already carry.

Alternatives:

- Require it only for lists whose markers are removed: the answer depends on CSS in another file, including `display` on the items, so a test cannot tell from the markup, and a later style change breaks a list silently.
- `list-style-type: ""` in the reset: it keeps WebKit's "visible marker" true while drawing nothing, but it relies on an undocumented heuristic, fails for `flex` and `grid` items and is undone by a component's own `list-style: none`.
- `::before` content on the items: MDN recommends it only where an HTML solution is unavailable.

### D2: a static test, not a browser test

`scripts/template-accessibility.spec.ts` (Vitest `scripts` project and `bun test`) parses every tracked `*.html` under `src/`, `shared/`, `admin/`, `organizer/`, `reception/` and the four entry documents (the root `index.html`, `admin.html`, `organizer.html` and `reception.html`, each an app's first page) with `jsdom`, walking into `<template>` contents, and reports each list that breaks D1 by file and line.

Alternatives:

- Playwright WebKit: Playwright computes roles from the DOM itself, so it reports a list where Safari's VoiceOver does not.
- Storybook or E2E checks of computed styles: they see only the screens and states that get rendered.
- A `make lint` grep like the other template rules: it cannot express "inside `<nav>`".

### D3: the same test forbids one-language literals in fan and organizer templates

In templates under `src/`, `organizer/` and `shared/` (`organizer/guide/guide.html`, `reception/public/guide.html` and the entry documents excluded):

- no literal value in `aria-label`, `aria-description`, `aria-roledescription`, `aria-placeholder`, `aria-valuetext`, `title`, `placeholder`, `alt`, `heading`, `label`, `message` or `close-label` (an empty value and a value made only of `${…}` are not literals);
- no Japanese character in an attribute value, outside `${…}`;
- no text node with a letter outside `${…}`, unless every part of it that holds a letter (parts are split by `·`) is one of the brand strings listed in the test: `Liverty Music`, the Hype tier names `Watch`, `Home`, `Nearby`, `Away`, the browser handoff gate's lettering, and the lettering printed on the drawn tickets (`LIVERTY MUSIC`, `ADMIT ONE`, `ADMITTED`, `Interest!`, `LIVE`). The test found the ticket lettering during implementation; it is artwork (all `aria-hidden`), written in English in both languages, so it is recorded as brand.

The list holds brand strings only, so a new literal in either language fails the test until it is translated or recorded as brand. Text set by a view-model or a `@bindable` default (the order screen, the loading placeholder) is covered by that component's own test.

### D4: how each string is fixed

| Where | Fix |
|---|---|
| artist bubble field | `t="[aria-label]discovery.…"` |
| Timetable lane lists | remove `aria-label="Concerts"`; the date above the list already names it |
| filter sheet and date facet | new keys, bound with `t` and `heading.bind="… & t"` |
| order screen | the view-model returns translation keys, the template binds them with `t.bind` |
| My Artists edit bar | `t="[aria-label]myArtists.edit"` |
| Welcome language choice | `<legend t="settings.language">` |
| loading placeholder | no English `label` default; without a `label` the template shows `t="common.loading"` |
| `/about` | translate its body; its title is the existing `nav.about` |
| Welcome notification mock | its time `now` becomes a key (「今」 in Japanese), as a real push shows it |
| `index.html` `#callback-loading` | `aria-label="読み込み中"` |
| `organizer.html` `#bootstrap-loading` | text 「読み込み中…」 and no `aria-label`, which only repeated the text |

The two entry documents cannot use `t`: they render before any script has chosen a language, and both declare `lang="ja"`. Removing the fan indicator's name instead was rejected, because the spinner has no other text.

## Risks / Trade-offs

- [VoiceOver itself is not checked: CI cannot run it and the owner has no iPhone] → D1 follows MDN and WebKit's source.
- [An English-language user meets Japanese start-up text for the seconds before the app starts] → it matches the language the page declares, so a screen reader pronounces it correctly.
- [The test reads Aurelia templates as HTML] → it needs only element names, attributes and nesting, which are plain HTML.

## Migration Plan

One `frontend` pull request and one release. Rollback is a revert.

- **Preview:** no. The change is small, breaks no flow, and the preview would not let anyone without an Apple device check VoiceOver.
- **Approval before archive:** yes, because English fans see new text on the filter sheet and the order screen.
