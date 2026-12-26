## ADDED Requirements

### Requirement: The concert's dates are published or cancelled together

While the concert has a draft date, the page SHALL offer 公開する (publish), which publishes the draft dates the member chooses in one action (SeriesUseCase.Publish with those dates). While it has a published or draft date, the page SHALL offer 公演を中止 (cancel the concert) in its menu of further actions, which cancels every published and draft date in one action (SeriesUseCase.Cancel with no date named). On success the page SHALL show the new states and confirm them in the snackbar.

#### Scenario: Additional date on a published tour

- **WHEN** XX Tour 2026 has three published dates and one draft date added later, and the member presses 公開する and confirms
- **THEN** only the draft date is published and the three published dates are unchanged

#### Scenario: Whole concert cancelled

- **WHEN** a member presses 公演を中止 on a concert with published dates and confirms
- **THEN** one cancel is made with no date named and every date is shown as 中止

#### Scenario: Nothing to publish

- **WHEN** every date of a concert is published or cancelled
- **THEN** 公開する is not offered

### Requirement: The publish confirmation lets the member choose the dates

公開する SHALL open a confirmation that lists the draft dates with each one chosen at first. It SHALL say that the performers' followers are notified once for the dates published together (a PUBLIC concert) or that no follower is notified (an UNLISTED concert), and that a published date cannot return to draft.

#### Scenario: New tour published at once

- **WHEN** a member presses 公開する on XX Tour 2026 with four draft dates, keeps all four chosen and confirms
- **THEN** one publish names the four dates, they are shown as 公開中, and the dialog had said followers are notified once

#### Scenario: One date left out

- **WHEN** the member unchecks 24 November in the dialog and confirms
- **THEN** the other draft dates are published and 24 November stays draft

### Requirement: The cancel confirmation says what cannot be undone

公演を中止 SHALL ask for confirmation first, saying that fans are told once, that draft dates are removed and that it cannot be undone.

#### Scenario: Concert with a draft date cancelled

- **WHEN** a member presses 公演を中止 on a concert with one published and one draft date
- **THEN** the confirmation says that fans are told once, that the draft date is removed and that it cannot be undone, and nothing is cancelled until the member confirms

### Requirement: A refused publish shows the dates' current states

When the publish is refused with FailedPrecondition, the snackbar SHALL say that a chosen date cannot be published as it is and that the concert editor shows what is missing, SHALL offer no retry, and the page SHALL show the dates' current states.

#### Scenario: Publish refused

- **WHEN** another member published a chosen date a moment before and this member confirms the publish
- **THEN** the snackbar says that a chosen date cannot be published as it is, no retry is offered, and the page shows that date 公開中

## REMOVED Requirements

### Requirement: Publish or cancel the concert's dates together

**Reason**: A venue, date and start time used by another concert is refused when the date is saved, so the publish message about it is gone.

**Migration**: See "The concert's dates are published or cancelled together".
