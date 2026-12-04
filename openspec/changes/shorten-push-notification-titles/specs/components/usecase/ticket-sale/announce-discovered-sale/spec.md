## MODIFIED Requirements

### Requirement: The announcement names the sale and the tour

Each recipient's announcement SHALL be the message the Notification entity renders for a ticket_sale_announcement of the sale, in the recipient's preferred language: it names the sale's method and start time, the artist alone as its title, and the series title on its last line.

#### Scenario: First-come sale in Japanese
- **WHEN** a FirstCome sale of the series 星降る晩餐会 by Vaundy opens on 6 October 19:00 Asia/Tokyo and the recipient's language is `ja`
- **THEN** the title is Vaundy and the body is チケット先着販売が10/6(火) 19:00スタート!! followed by a line break and 星降る晩餐会

#### Scenario: Lottery in English
- **WHEN** a Lottery sale opens on 5 October 18:00 Asia/Tokyo and the recipient's language is `fr`
- **THEN** the title is the artist's name and the body is Ticket lottery opens Oct 5 (Mon) 18:00! followed by a line break and the series title
