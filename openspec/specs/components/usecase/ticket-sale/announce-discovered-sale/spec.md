# components/usecase/ticket-sale/announce-discovered-sale Specification

## Purpose
TicketSaleAnnouncementUseCase.AnnounceDiscoveredSale tells the fans tracking the events a new discovered sale is for that it has been published: the events it names, or every event of its Series when it is series-wide. It runs once for each newly created discovered sale. It sends each recipient a short message in their language that names the opening time (the closing time for a sale already open when it was found), the method and the tour, and opens the recipient's tracked event.

## Requirements

### Requirement: Runs once for each newly created discovered sale

AnnounceDiscoveredSale SHALL run for each discovered sale that TicketSale.UpsertDiscovered announces as created, with that sale and its series as input. An announced sale without a series SHALL be ignored without an error. An Organizer's sale SHALL NOT be announced.

#### Scenario: New discovered sale created
- **WHEN** TicketSale.UpsertDiscovered creates and announces a discovered sale for a series
- **THEN** AnnounceDiscoveredSale runs once for that sale

#### Scenario: Request without a series
- **WHEN** AnnounceDiscoveredSale receives an announced sale that names no series
- **THEN** nothing is announced and it succeeds

#### Scenario: Organizer's sale created
- **WHEN** an Organizer creates a sale with TicketSaleUseCase.Create
- **THEN** AnnounceDiscoveredSale does not run for it

### Requirement: The audience is the fans tracking the sale's events

AnnounceDiscoveredSale SHALL announce the sale to exactly the fans returned by TicketJourney.ListUserIDsTrackingEvents for the events the sale names, and to nobody else. When the sale is series-wide it SHALL announce to exactly the fans returned by TicketJourney.ListUserIDsTrackingSeries for the sale's series. A sale that names no event and is not series-wide is for no event, and SHALL be announced to nobody. When the list is empty it SHALL succeed without announcing.

#### Scenario: Tracking fan
- **WHEN** the sale is series-wide and ListUserIDsTrackingSeries returns a fan for the series
- **THEN** the fan receives the announcement

#### Scenario: Presale for two dates does not reach a fan tracking another date
- **WHEN** a presale names the Miyagi and Kanagawa events of a tour, fan A tracks the Miyagi event and fan B tracks only the Fukuoka event
- **THEN** fan A receives the announcement and fan B does not

#### Scenario: Series-wide sale reaches the whole series
- **WHEN** a sale is series-wide, fan A tracks the tour's Miyagi event and fan B tracks only its Fukuoka event
- **THEN** both fans receive the announcement

#### Scenario: Sale for no event
- **WHEN** a sale names no event and is not series-wide because the events it named were deleted
- **THEN** nothing is announced and AnnounceDiscoveredSale succeeds

#### Scenario: Nobody tracking
- **WHEN** the list of fans for the sale returns no fan
- **THEN** nothing is announced and AnnounceDiscoveredSale succeeds

### Requirement: A fan with an unreadable profile is skipped in the announcement

A fan whose profile cannot be read SHALL be skipped by AnnounceDiscoveredSale and the others SHALL still be announced to.

#### Scenario: Profile unreadable
- **WHEN** one of two tracking fans' profile cannot be read
- **THEN** the other fan still receives the announcement

### Requirement: The announcement is sent immediately

AnnounceDiscoveredSale SHALL send the announcement as soon as it runs, whatever the recipient's local time; quiet hours SHALL NOT apply.

#### Scenario: Late evening
- **WHEN** AnnounceDiscoveredSale runs at 23:00 in a recipient's time zone
- **THEN** the recipient is sent the announcement at once

### Requirement: One ticket sale announcement notification requested per recipient

For each recipient AnnounceDiscoveredSale SHALL start NotificationUseCase.Deliver with one notification of type ticket_sale_announcement whose subject is the TicketSale and that recipient's linked event, named after the recipient and the TicketSale, so a recipient is notified of a sale once: a repeated run for the same sale starts nothing new for a recipient already started. The story stories/hear-about-a-new-ticket-sale covers the whole flow from discovery to the fan's device.

#### Scenario: Two recipients
- **WHEN** two fans track events the sale is for
- **THEN** one ticket_sale_announcement notification is started for each of them

#### Scenario: Same sale announced twice
- **WHEN** AnnounceDiscoveredSale runs twice for the same sale and the same recipient
- **THEN** the recipient is notified once

### Requirement: A notification that cannot be started makes the announcement run again

NotificationUseCase.Deliver records and delivers each ticket_sale_announcement notification on its own, and whether it reaches the recipient's devices does not change the result. When a recipient's notification cannot be started, AnnounceDiscoveredSale SHALL fail so it runs again; the recipients already started are not started again.

#### Scenario: Request fails
- **WHEN** the notification for the second of three recipients cannot be started
- **THEN** the third recipient's notification is not started, AnnounceDiscoveredSale fails, and when it runs again the second and third recipients are notified and the first is not notified again

### Requirement: The announcement names the sale and the tour

Each recipient's announcement SHALL be the message the Notification entity renders for a ticket_sale_announcement of the sale, in the recipient's preferred language: it names the sale's method and its start time, or its end time when the sale was already open when it was found, the artist alone as its title, and the series title on its last line.

#### Scenario: First-come sale in Japanese
- **WHEN** a FirstCome sale of the series 星降る晩餐会 by Vaundy opens on 6 October 19:00 Asia/Tokyo and the recipient's language is `ja`
- **THEN** the title is Vaundy and the body is チケット先着販売が10/6(火) 19:00スタート!! followed by a line break and 星降る晩餐会

#### Scenario: Lottery in English
- **WHEN** a Lottery sale opens on 5 October 18:00 Asia/Tokyo and the recipient's language is `fr`
- **THEN** the title is the artist's name and the body is Ticket lottery opens Oct 5 (Mon) 18:00! followed by a line break and the series title

### Requirement: The announcement opens the recipient's tracked event

Each recipient's announcement SHALL link to that recipient's linked event as the Notification entity renders it, as returned by the list of fans for the sale (TicketJourney.ListUserIDsTrackingEvents, or ListUserIDsTrackingSeries when the sale is series-wide) (the event's entry on the timetable for a discovered concert, which has no concert page), so that tapping it opens that event's detail sheet.

#### Scenario: Two fans tracking different shows
- **WHEN** fan A tracks the series' Osaka event and fan B tracks its Tokyo event
- **THEN** fan A's announcement opens the Osaka event and fan B's opens the Tokyo event

### Requirement: Repeated deliveries of a sale's announcement replace each other

The link and the grouping tag of a sale's announcement do not depend on the language. Repeated deliveries of the same sale's announcement SHALL replace each other on the device.

#### Scenario: Announcement delivered twice
- **WHEN** the same sale's announcement is delivered twice to a recipient's device
- **THEN** the second delivery replaces the first on the device
