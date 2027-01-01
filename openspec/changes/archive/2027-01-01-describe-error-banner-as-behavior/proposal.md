## Why

Several requirements of `global/error-banner` describe the error service, the router's configuration and the banner's DOM instead of what a fan sees and can do. This is the last change of the series that started with `describe-timetable-grid-as-behavior`.

## What Changes

- Three requirements whose subject is a service or the router are replaced by requirements about what a fan sees.
- The others lose their component, service and DOM names.
- The contact address in the text becomes `support@liverty-music.app`, which the app has used since frontend v1.191.0 (`src/constants/support.ts`).
- `prepare-fan-web-for-public-launch` changed two of these requirements only to state that address. This change covers that text, so the other change drops its `global/error-banner` delta on its own branch before it archives.

No fan-visible change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/error-banner`: requirements stated as fan-visible behaviour.

## Impact

- specification: the living spec.
- frontend: `@spec` annotations and missing tests only.
