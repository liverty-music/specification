## REMOVED Requirements

### Requirement: Spotlight Visual Layer via Box-Shadow

**Reason**: The coach mark is replaced by the tutorial screen, the one presentation of every guide (global/guide-moment).
**Migration**: The tutorial screen dims the screen except the target (global/guide-moment "Every guide is a tutorial screen that never blocks").

### Requirement: Coach Mark Overlay System

**Reason**: The coach mark is replaced by the tutorial screen, the one presentation of every guide (global/guide-moment).
**Migration**: The Welcome demo uses the tutorial screen (route/welcome "The demo's guide points to a concert card").

### Requirement: Route Detach Spotlight Cleanup

**Reason**: The coach mark is replaced by the tutorial screen, the one presentation of every guide (global/guide-moment).
**Migration**: Leaving the screen ends a guide (global/guide-moment "A guide moment ends when the fan acts or moves on", route/welcome "The demo's guide points to a concert card").

### Requirement: Tooltip Anchor Positioning

**Reason**: The coach mark is replaced by the tutorial screen, the one presentation of every guide (global/guide-moment).
**Migration**: The line is shown on the tutorial screen's LED wall, which never covers the target.

### Requirement: Tooltip Visual Treatment

**Reason**: The coach mark is replaced by the tutorial screen, the one presentation of every guide (global/guide-moment).
**Migration**: The line is shown on the tutorial screen's LED wall.

### Requirement: Invisible Target Rejection

**Reason**: The coach mark is replaced by the tutorial screen, the one presentation of every guide (global/guide-moment).
**Migration**: route/welcome "The demo's guide points to a concert card" keeps the wait for a visible card.

### Requirement: One non-blocking coach mark rendered by the screen that uses it

**Reason**: The coach mark is replaced by the tutorial screen, the one presentation of every guide (global/guide-moment).
**Migration**: global/guide-moment states that one guide is shown at a time and that it does not block.

### Requirement: Welcome demo coach mark timing

**Reason**: The coach mark is replaced by the tutorial screen, the one presentation of every guide (global/guide-moment).
**Migration**: Moved to route/welcome "The demo's guide points to a concert card".

### Requirement: The coach mark fades in and out

**Reason**: The coach mark is replaced by the tutorial screen, the one presentation of every guide (global/guide-moment).
**Migration**: global/guide-moment "The tutorial screen turns on and fades out".

### Requirement: Escape closes the coach mark

**Reason**: The coach mark is replaced by the tutorial screen, the one presentation of every guide (global/guide-moment).
**Migration**: global/guide-moment "Every guide is a tutorial screen that never blocks".

### Requirement: The tip stays on screen at an edge

**Reason**: The coach mark is replaced by the tutorial screen, the one presentation of every guide (global/guide-moment).
**Migration**: global/guide-moment "Every guide is a tutorial screen that never blocks".

### Requirement: A screen reader reads the tip at the target

**Reason**: The coach mark is replaced by the tutorial screen, the one presentation of every guide (global/guide-moment).
**Migration**: global/guide-moment: a screen reader gets the whole line from the start.
