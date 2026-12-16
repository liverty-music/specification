## MODIFIED Requirements

### Requirement: A new discovered sale reaches the fans tracking its series

When ticket sale discovery (TicketSaleDiscoveryUseCase.DiscoverForArtist, run daily or by DiscoverOnTracking) finds, for a series that a fan tracks, a ticket sale that has not closed and was not known before, TicketSaleAnnouncementUseCase.AnnounceDiscoveredSale SHALL announce it. Every fan whose ticket journey is Tracking on an event the sale is for (every event of the series when the sale is series-wide) SHALL then:

- receive one push notification about it on each registered browser, naming the artist, the opening date or, for a sale that was already open when it was found, the closing date, the method and the tour, in their language
- have one ticket sale announcement Notification recorded for them

Tapping the push SHALL open the detail sheet of the fan's earliest upcoming tracked event that the sale is for.

#### Scenario: Tracking fan hears about the new phase
- **WHEN** a fan tracks the 20 December event of 星降る晩餐会 by Vaundy, and the daily discovery finds a first-come presale opening on 6 October 19:00
- **THEN** the fan's browser receives one push titled Vaundy whose text is チケット先着販売が10/6(火) 19:00スタート!! followed by a line break and 星降る晩餐会
- **AND** the fan has one ticket sale announcement Notification

#### Scenario: Lottery opened before the daily run
- **WHEN** a fan tracks an event of 星降る晩餐会 by Vaundy, and the 21:00 discovery on 18 December finds a lottery that opened at 12:00 that day and closes on 21 December 23:59
- **THEN** the fan's browser receives one push titled Vaundy whose text is チケット抽選受付中!! 締切は12/21(月) 23:59 followed by a line break and 星降る晩餐会

#### Scenario: Tapping the push
- **WHEN** the fan taps that push
- **THEN** the app opens the detail sheet of the fan's tracked 20 December event

#### Scenario: Presale for two dates does not reach a fan tracking another date
- **WHEN** a discovered presale names the Miyagi and Kanagawa events of a tour, fan A tracks the Miyagi event and fan B tracks only the Fukuoka event
- **THEN** fan A receives the push and has the Notification, and fan B receives nothing about that sale

#### Scenario: Series-wide sale reaches the whole tour
- **WHEN** a discovered sale is series-wide, fan A tracks the Miyagi event and fan B tracks only the Fukuoka event
- **THEN** both fans receive the push

#### Scenario: Follower who tracks nothing
- **WHEN** a fan follows the artist but tracks no event of the tour
- **THEN** the tour is not searched, and the fan receives no push and has no Notification about its sales

#### Scenario: Fan who has already applied
- **WHEN** a fan's only journey on the tour is Applied
- **THEN** the fan receives no push about the new sale

## ADDED Requirements

### Requirement: A fan who starts tracking hears without waiting for the daily run

When a fan starts tracking an event of a tour that has not been searched in the last 10 days and has no sale that is not yet over, the tour SHALL be searched within 5 minutes of the fan setting Tracking, not at the next daily run, and a sale found SHALL reach the fans tracking it as a new discovered sale does.

#### Scenario: Tracking at noon
- **WHEN** at 12:00 a fan sets Tracking on an event of a tour that was never searched, and the tour's official page lists a lottery open until next week
- **THEN** the fan receives the push about that lottery by 12:05, before the 21:00 run
