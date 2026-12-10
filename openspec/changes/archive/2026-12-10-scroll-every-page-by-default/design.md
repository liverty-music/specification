## Context

See proposal.md - Why. The shell is a `100dvh` grid (header, viewport, nav) whose viewport row is `minmax(0, 1fr)`, and `html` / `body` are a non-scrolling frame (living spec "Document root is a non-scrolling frame"). The routed component is appended into `<au-viewport>`, which does not scroll, so each route's stylesheet repeats `overflow-y: auto; block-size: 100%` on its host. The split into per-route layout comes from the 2026-03-16 change `fix-header-footer-scroll`, whose goal was to keep the shell from styling route components. Sixteen routes declare a page scroll today; several declare none.

## Goals / Non-Goals

**Goals:**
- Scrolling is the default a page gets by existing, not a line each page has to remember.
- No page has to opt out.

**Non-Goals:**
- The organizer, admin and reception apps.
- Changing how the lists of Timetable, Settings, My Artists or Discovery scroll.
- Restoring a page's scroll position on back navigation (not provided today either).

## Decisions

### D1: The page's host element is the default scroll container

A composition rule in the shared stylesheet makes every routed component's host a scroll container:

```css
@layer composition {
	au-viewport > * {
		display: block;
		overflow-y: auto;
		overscroll-behavior: contain;
		block-size: 100%;
		min-block-size: 0;
	}
}
```

It sits in the `composition` layer, below `block` (frontend `src/styles/main.css:1` declares `reset, tokens, global, composition, utility, block, exception`, and route stylesheets are in `block`), so a route that lays itself out as a grid or flex box overrides `display` in its own stylesheet as it does now. A route with a fixed part and an inner scroller fills exactly the host's height, so the host has nothing to scroll and no opt-out concept is needed.

Each page is its own element, so a newly opened page starts at its top without any script.

Frameworks that own the app frame do the same: Ionic's `ion-content` scrolls by default (`scrollY` default `true`; "If you want to disable the content scrolling in the Y axis, set this property to `false`", https://ionicframework.com/docs/api/content). No web standard prescribes either arrangement.

**Alternatives:**
- *`<au-viewport>` as the one scroll container* (what the organizer console's shell does with `.main`). One element persists across pages, so its scroll position carries over and has to be reset by script on every navigation. Rejected.
- *A shared class each route adds to its host.* Still something a new page can forget, which is the defect. Rejected.
- *Fix only the two broken pages.* Leaves the next page to repeat it. Rejected.

### D2: Route stylesheets stop declaring the page scroll

`overflow-y: auto`, `block-size: 100%` and `min-block-size: 0` that only served the page scroll are removed from route hosts. A route keeps what is its own (padding, grid or flex layout, scroll snapping on Welcome). This leaves one place that says how a page scrolls.

### D3: Pages with their own layout do not clip their states

The default covers only what overflows the page's host. My Artists wraps its content in a `main` with `overflow: hidden` (`my-artists-route.css`), so its empty state is cut off inside the host, and the Timetable centres its placeholder in a grid cell (`place-self: center`), which pushes the top of a taller placeholder out of reach. In both, the state is laid out so that it grows from the top of its area when it does not fit, and the page scrolls to it (`my-artists-route` `main` no longer clips; the Timetable's placeholder uses safe alignment). Their lists keep their own scrollers.

Found while writing the test: Welcome has the same defect by another route. Its hero section was fixed at `100svh` under `scroll-snap-type: y mandatory`, so on a short screen the buttons ran past the only snap area and the page snapped back from them. The hero is `min-block-size: 100svh` instead: a snap area taller than the screen can be scrolled through. Welcome's demo section keeps a definite height, which its timetable fills, but that height has a floor (`max(100svh, 32rem)`): at 300px the texts and buttons squeezed the timetable preview to 0. The test also caught the passkeys page, which declared no scroll and is covered by D1.

### D4: One test over the route table

An end-to-end test opens every route of the app's route table at 390 × 300, scrolls with the mouse wheel, and checks that the page's last text or control is fully visible. A wheel scroll is used because `scrollIntoView` also moves an `overflow: hidden` box and would pass on a broken page. My Artists and the Timetable are also opened with no follows, so their empty states are covered, and for those the first line is checked too. The list of pages comes from the route table, and a route with no entry in the test fails it, so a new page is covered without anyone remembering.

## Risks / Trade-offs

- [A page's decoration that overflows sideways is now clipped or gives a horizontal scroll, because `overflow-y: auto` makes the other axis `auto`] → Compare the layout record (`LAYOUT_DIR`, frontend AGENTS.md "Layout record") before and after, and look at every page on a phone-sized screen.
- [A page that relied on `display: inline` or on its content's height now gets `display: block` and the full height] → Same comparison.

## Migration Plan

A frontend release. Rollback is the previous release.

## Verification results (task 1.5)

224 end states compared. Differences: running animations (confetti, the FAB's equalizer, sparkles, tab indicators, snack and pressed-button motion), and the `sign-in-help` host now filling the viewport with its content unmoved. No page overflows sideways at 390 × 844 or 1280 × 800. 22 functional tests fail on the implementer's machine both before and after the change.

Route stories mount a page inside `<au-viewport>`, as the app does, because the page's height and scroll come from there.
