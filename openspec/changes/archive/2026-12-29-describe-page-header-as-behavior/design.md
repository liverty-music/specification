## Context

See proposal.md, "Why". The app shell shows one page header for every screen that has one.

## Goals / Non-Goals

**Goals:**
- Each requirement of the page header spec says what a fan sees or does.
- The platform choices worth keeping are recorded here.

**Non-Goals:**
- Any change a fan can see, and any code change.
- The `<page-header>` wording in `global/bottom-nav-bar` ("App shell uses CSS Grid layout with named areas") and in `route/settings` ("Settings Page Header Label"): later changes of the series take them.

## Decisions

### Each removed requirement has a new home or none

| removed | new home |
|---|---|
| Auth Status UI Redesign | none: no screen does it |
| Page header renders i18n title | "Page identity follows the displayed route" and "A screen has one English title". Both its scenarios are dropped: `settings.title` no longer names a header (titles are `nav.*` keys), and no title changes with the language |
| Page header supports trailing actions via slot | none. The My Artists count and button it shows are gone; Discovery's onboarding progress is stated by the Discovery spec |
| Page header participates in route grid layout | "How the header is built", below; `global/bottom-nav-bar` also states the grid areas |
| Page header is globally registered | "How the header is built", below |
| Page header is a single shell-hosted instance bound to the displayed route | "Page identity follows the displayed route". "Single shell-hosted instance across route changes" becomes "The header stays while its title changes", and "Title bound to the displayed route, not per-route markup" becomes "A screen keeps its title while shown" |

### How the header is built

- One `<page-header>` instance is rendered by the app shell (`app-shell.html`), not one per route. No route template authors its own.
- Its title is the displayed route's `titleKey`, so there is one source of page identity and no second copy to keep in step.
- The element is registered globally (`main.ts`) and places itself in the shell's `header` grid area.
- It has its own `view-transition-name`, and the transition's old and new snapshots of it do not animate (`styles/global.css`). This is why the header does not fade with the screen.
- A route that shows something of its own in the header asks for the shell's trailing slot (`IPageHeaderSlot`); Discovery's onboarding progress is the only user.

### Purpose is edited by hand

A delta spec cannot change the Purpose of an existing spec, so the plan commit edits it in `openspec/specs` directly. Archiving keeps it.

### Release

- **Preview:** none. Nothing a fan sees changes.
- **Approval before archive:** not needed. No UI, stored data, sign-in, payment or infrastructure change.
- **Analytics:** no event.

## Risks / Trade-offs

- [Folding requirements could lose a behaviour] → the table above gives each scenario's new home.
