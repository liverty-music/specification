# Spec Delta

## MODIFIED Requirements

### Requirement: What a timetable share carries and reports

The address of a timetable share SHALL carry the campaign values of a timetable share (stories/recommend-liverty-music-to-a-friend), and its usage analytics event SHALL state which images were shared, how many concerts they show and whether it was made on the Timetable or on the picking screen.

#### Scenario: Share the live lineup
- **WHEN** a signed-in fan with 5 concerts in the live lineup uses the share action, keeps the poster selected and completes the share
- **THEN** the share sheet receives the festival poster and the Welcome address with `utm_campaign=timetable`, and one share event with the outcome completed, the poster and 5 concerts is sent

#### Scenario: Share from the picking screen
- **WHEN** a fan shares the festival poster with 3 concerts from the picking screen and completes the share
- **THEN** one share event with the outcome completed, the poster, 3 concerts and the picking screen is sent

## ADDED Requirements

### Requirement: The picking screen's poster is reported as a preview

Each time the picking screen shows the festival poster large, the app SHALL send the preview event of the live lineup ("Previews and shares are reported", global/share-preview) with the picking screen and the number of concerts on the poster. A poster that could not be drawn SHALL send none.

#### Scenario: Third stub shows the poster

- **WHEN** a fan with 2 concerts in the live lineup tears a ticket and the poster is shown
- **THEN** one preview event is sent with the picking screen and 3 concerts

#### Scenario: Poster cannot be drawn

- **WHEN** drawing the poster fails
- **THEN** no preview event is sent
