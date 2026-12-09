## ADDED Requirements

### Requirement: Every page's content can be reached by scrolling

The app shell SHALL let the fan scroll to the end of every page's content, whatever the screen's height, without the page declaring its own scrolling. The page header and the bottom navigation bar SHALL stay where they are, and the document root SHALL NOT scroll. A page that keeps a part fixed and scrolls another part SHALL behave as its own requirements say.

#### Scenario: A page taller than the screen

- **WHEN** a signed-in fan opens the delete-account page on a screen too short to show all of it
- **THEN** the fan can scroll until its last control is fully visible

#### Scenario: Every page on a short screen

- **WHEN** any page of the app is shown on a 390 × 300 px screen
- **THEN** the fan can scroll until the last text or control of the page is fully visible

#### Scenario: The shell stays in place

- **WHEN** the fan scrolls a page to its end
- **THEN** the page header and the bottom navigation bar, where the page shows them, have not moved

#### Scenario: A newly opened page starts at its top

- **WHEN** the fan scrolls a page down and then opens another page
- **THEN** the other page is shown from its top
