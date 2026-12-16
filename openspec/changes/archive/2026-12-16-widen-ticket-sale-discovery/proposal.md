## Why

The product promises that fans learn about live shows without searching for them, yet ticket sale discovery misses sales that fans most need to hear about. It returns only sales that have not opened, so a lottery announced and opened on the same day is dropped by the 21:00 run. It runs only once a day, so a fan who starts tracking an event waits until 21:00 for the first search. And a discovered sale names no event, so no screen or notification can tell which dates of a tour a sale is for: a presale for the Miyagi and Kanagawa dates looks like a sale for the Fukuoka date too. The screens and notifications planned after this change (the timetable markers, the 「アクション待ち」 tab, asking fans with a matching hype level) all need these three gaps closed first.

## What Changes

- Discovery also returns sales that are open now (they have started and not ended), not only sales that have not opened. A fan is told about a sale found open with a message that says it is open and when it closes, instead of a past opening time.
- When a fan starts tracking an event (TicketJourney status changes to Tracking), discovery runs right away for the artists of that event's concert, under the same rules as the daily run, including the 10-day interval between searches of a series.
- A discovered sale names the events of its Series it is for. The search is given each series' upcoming events and returns, per sale, the events the pages say it covers. When the pages do not say, or the answer names no given event, the sale is series-wide, which means it is for every event of its Series. A discovered sale is either series-wide or names events. The events and the attribute are set when the sale is created and kept on later discoveries. Stored discovered sales are made series-wide by a data migration. A merge of a discovered event into an event of another Series drops a discovered sale's link instead of moving it; a sale left naming no event and not series-wide is for no event.
- The announcement and the reminders of a discovered sale that names events go only to the fans tracking one of those events; a series-wide sale still reaches every fan tracking the series.
- The fan `ListByEvent` returns Organizers' sales only.
- **Gate:** before the event linking is built, its accuracy is measured locally against the real search service on fixtures taken from production, and the owner decides whether to adopt it. If it is not adopted, the event linking is removed from this change and the other two parts ship alone.
- The published-sale search's usage report counts the kept sales whose events were not read, and the ticket sale search signal carries what started the search (the daily run or a fan's tracking).

## Capabilities

### New Capabilities
- `components/usecase/ticket-sale/discover-on-tracking`: TicketSaleDiscoveryUseCase.DiscoverOnTracking, which runs discovery for the artists of an event's concert when a fan's journey on the event changes to Tracking.

### Modified Capabilities
- `components/entity/ticket-sale`: a discovered sale names the events of its Series it is for, or is series-wide (the rule "An Organizer's sale names events, a discovered sale none" is replaced by "The events a sale is for"); (Purpose) the events and series wide attributes and the ER label.
- `components/entity/concert/delete`: only an Organizer's sale left with no events is removed.
- `components/usecase/ticket-sale/announce-discovered-sale` and `/scan-due-reminders`: the audience of a discovered sale is the fans tracking the events it is for.
- `components/usecase/ticket-sale/list-by-event`: returns Organizers' sales only.
- `components/entity/concert/merge`: a discovered sale's link moves only to an event of its own Series.
- `components/entity/ticket-sale/search-published-sales`: returns sales that have not closed; is given each series' upcoming events and returns the events each sale covers; reports the sales whose events were not read.
- `components/entity/ticket-sale/upsert-discovered`: stores the events or the series-wide attribute of a created sale and keeps them on an update.
- `components/usecase/ticket-sale/discover-for-artist`: gives the search each series' upcoming events; the search signal carries its trigger; (Purpose) the sequence diagram.
- `components/entity/notification`: the announcement of a sale that was already open when it was found says it is open and when it closes.
- `stories/hear-about-a-new-ticket-sale`: a sale found open is announced, and a fan who starts tracking hears about a sale without waiting for the daily run; (Purpose) the eventmodeling diagram.

Entity behaviors the usecases rely on and that stay unchanged: `components/entity/ticket-journey/list-user-ids-tracking-series` (who qualifies a series and who hears of a series-wide sale), `components/entity/ticket-journey/list-user-ids-tracking-events`, `components/entity/ticket-sale/list-by-series`, `components/entity/ticket-sale-search/list-by-series` and `/record` (the 10-day interval), `components/entity/concert/list-events-by-series`. Which reader needs every sale that is *for* an event, discovered ones included, is decided with the screens in the following change. `components/usecase/ticket-sale/scan-due-reminders` already skips a stage whose anchor is before the find time, so a sale found open gets no late opening reminder.

## Impact

- **Backend**: the Gemini published-sale searcher (prompt, response schema with the given event ids, open-sale filter, usage report), the discovery usecase and its daily job, a new consumer of `TicketJourney.StatusChanged` that runs DiscoverOnTracking, `UpsertDiscovered` writing `ticket_sale_events` for discovered sales, the entity rule that allows events on a discovered sale, the series-wide attribute, the narrowed audiences, the fan `ListByEvent` filter, `Concert.Merge` dropping a discovered sale's link to another Series' event, and the announcement message rows. A local evaluation test (build tag `integration`) with fixtures from production measures the event linking before it is built.
- **Database**: a new boolean column `ticket_sales.series_wide` and one data migration that sets it for the stored discovered sales. `ticket_sale_events` holds rows for discovered sales too; its comments change.
- **Specification**: `TicketSale.event_ids` already exists and now carries a discovered sale's events; its `min_items = 1` rule is relaxed so a discovered sale may name none (the organizer `Create` request keeps it), released to BSR before the backend work. `docs/analytics/event-catalog.md` adds the `trigger` property to `ticket_sale.search.completed`.
- **Frontend**: none in this change. The screens that read the new data come in the following changes.
- **Cost**: more searches, because a fan's tracking can start one outside the daily run. The 10-day interval per series still bounds it.
