# Proposal

## Why

A first visit to Discovery on a slow phone shows nothing for many seconds (liverty-music/frontend#1224). The page delays its own scripts, downloads more bytes than it needs, and fetches usage analytics while the first artist names are still loading.

## What Changes

- Pages send their Content Security Policy as a response header, so the browser can look ahead for scripts while it parses.
- The fan app's scripts and styles are served precompressed, and its start-up JavaScript has a size budget.
- On Discovery, the usage analytics SDK and the session recorder load after the first artist name.
- The fan service worker no longer caches console code (admin or organizer).

## Capabilities

### New Capabilities

- `components/infrastructure/fan/web/global/page-delivery`: how the fan app's pages and start-up code are delivered.

### Modified Capabilities

- `components/infrastructure/fan/web/global/analytics`: when the SDK loads.
- `components/infrastructure/fan/web/global/service-worker`: what it caches ahead of use.

## Impact

frontend only: `index.html` and the Caddyfiles of the four web apps, the build, the analytics service and CI.
