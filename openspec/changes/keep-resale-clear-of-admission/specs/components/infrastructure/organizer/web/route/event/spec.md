## MODIFIED Requirements

### Requirement: The Reception tab lists one Scanner per device

The Reception tab SHALL list the event's Scanners by number, labelled 受付1, 受付2 and so on, with their state: 未使用 (Unused), 使用中 (InUse) with the time it was first opened in the time zone of the event's Venue, labelled with that zone's name, or 取り消し済み (Revoked). It SHALL let the member issue a Scanner with one action, without asking for a name, and show the new Scanner's link with actions to copy and share it; the new row SHALL enter the list with a short motion. The link SHALL be on the reception origin, which is separate from the console origin, and carry the token in its fragment, so that the token never reaches a web server or its access logs. An InUse or Revoked Scanner SHALL no longer show its link. The tab SHALL show that each link works only on the first device that opens it, and offer a link to the reception guide, opened in a new tab, to hand to venue staff with the links.

#### Scenario: Issue two scanners

- **WHEN** a member issues two Scanners for an event without Scanners
- **THEN** 受付1 and 受付2 are listed as 未使用, each with a link to copy

#### Scenario: Scanner opened by staff

- **WHEN** staff open 受付1 of an event at a Venue in Tokyo at 14:10 Japan time
- **THEN** the tab shows 受付1 as 使用中 since 14:10 日本時間 and no longer shows its link

#### Scenario: Scanner opened abroad

- **WHEN** staff open 受付1 of an event at a Venue in London at 17:40 London time, and the member's device is set to Japan time
- **THEN** the tab shows 受付1 as 使用中 since 17:40 ロンドン時間

## ADDED Requirements

### Requirement: The Reception tab shows the event's admission window

The Reception tab SHALL show the event's admission window (entity/scanner "Admission window"), which opens 3 hours before the start time whatever the open time is.

#### Scenario: Admission window of an event with an open time

- **WHEN** a member opens the tab of an event on 2026-11-20 with open time 18:00 and start time 19:00
- **THEN** the tab shows that reception runs from 16:00 on 11月20日 to 04:00 on 11月21日
