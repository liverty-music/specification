## Context

See proposal.md, Why. Measured on 2026-12-22: `grep -rn "page-shell\|Page Shell"` over frontend `src`, `e2e` and `test` returns nothing, and no other spec under `openspec/specs/` names `page-shell`. The element was deleted in frontend commit adbf33a8.

## Goals / Non-Goals

**Goals:** make the `app-shell` spec describe only what the app does.

**Non-Goals:** reintroducing a shared page layout element. If one is wanted later, it is its own change.

## Decisions

- **Remove the requirement; do not rewrite it.** Its four scenarios (standard layout, header actions slot, hidden header, excluded pages) test a component that does not exist, so none can have an `@spec` test. A rewrite would invent behavior nobody asked for.
- **Preview:** no. Nothing ships; the change is a spec edit.
- **Approval before archive:** not needed. No UI, data, payment, sign-in or infrastructure is touched.

## Risks / Trade-offs

- The `check-scenario-coverage.py` gate looks only at ADDED and MODIFIED scenarios, so a removal cannot fail it.
