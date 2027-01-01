# components/infrastructure/fan/web/route/new-resale-entry Specification

## Purpose
The fan screen where a signed-in fan applies for official resale (公式リセール) tickets of one seat type of a sold-out event. The fan follows the entries on the resale entries screen.

## Requirements

### Requirement: The resale application screen shows the ticket and the draw terms

Opened for a TicketStock from the concert page, the screen SHALL show the concert's title, date and venue, the seat type and its price 税込 (tax-inclusive), that tickets are allocated by a draw every day at 12:00 up to the day before the event, and a last time at the resale deadline, 4 hours before the start time, that a group's tickets are allocated together or not at all, and that the card is charged only when the fan wins.

#### Scenario: Terms shown when the resale screen opens

- **WHEN** a fan opens the screen from the concert page for a TicketStock of S席 priced 3000 yen
- **THEN** the screen shows the concert's title, date and venue, S席 and 3,000円 税込, the daily 12:00 draw with its last time at the resale deadline, that a group's tickets are allocated together or not at all, and that the card is charged only on a win

### Requirement: Applying for official resale

Opened for a TicketStock from the concert page, the screen SHALL let the fan choose a ticket count from 1 to the event's per-account limit minus the tickets they hold, confirm their full name and phone number, and authorize their card with ResaleEntryService.AuthorizeCard, then make the entry with ResaleEntryService.Confirm. After the entry is made it SHALL say 申し込みました (applied) and the time of the next draw.

#### Scenario: Applying for two tickets

- **WHEN** a fan holding no ticket for the event chooses 2 tickets of S席 and authorizes their card
- **THEN** the screen says 申し込みました and the next draw time

#### Scenario: Already applied

- **WHEN** a fan with an Entered entry for the event opens the screen
- **THEN** the screen shows that entry and its next draw and offers no second application

### Requirement: A fan holding another seat type is offered no resale application

When the fan holds tickets of another seat type for the event, the resale application screen SHALL say that one account can hold only one seat type and offer no application.

#### Scenario: Another seat type held

- **WHEN** a fan holding A席 tickets opens the screen for S席
- **THEN** the screen says one account can hold only one seat type and offers no application

### Requirement: 特商法 final confirmation of a resale application

The final confirmation SHALL be shown before the card is authorized, on the step where the fan enters their card: an entry is made as soon as the card authorization is authorized, by the screen or by the payment provider's authorization notice (ResaleEntryUseCase.Confirm), so the apply action is the one that authorizes the card.

#### Scenario: Nothing is applied before the action

- **WHEN** the fan sees the final confirmation and leaves without tapping the action
- **THEN** no card is authorized and no entry exists

### Requirement: The resale final confirmation shows the event, the tickets and the payment

The final confirmation of a resale application, on the card step, SHALL show:
- the event, its date, venue, and open and start times;
- the seat type's name, the number of tickets, with the price per ticket and the total that will be charged on a win, 税込;
- the payment method, credit card, that the total is held on the card when the fan applies and charged only when the fan wins, and that a hold that is not charged is given back;
- that the application can be withdrawn while it waits for a draw.

#### Scenario: Final confirmation shown

- **WHEN** a fan reaches the card step for 2 S席 resale tickets of 3000 yen for an event starting 14:00 on 11月10日
- **THEN** every listed item is shown, including that 6,000円 is charged only on a win and that resale closes at 10:00 on 11月10日, and the action reads 6,000円で申し込む

### Requirement: The resale final confirmation explains the resale tickets and the draws

The final confirmation of a resale application, on the card step, SHALL show:
- that the tickets are official resale tickets, sold at face value, that fans who cannot attend have listed;
- when the draws run (every day at 12:00 up to the day before the event, and a last time at the resale deadline, 4 hours before the start time), and this event's resale deadline as a date and time, which is the last draw;
- that a group's tickets are allocated together or not at all.

#### Scenario: Draw times of an evening show

- **WHEN** a fan reaches the card step for an event starting at 19:00 on 10 November, whose resale deadline is 15:00 that day
- **THEN** the draws are described as daily at 12:00 up to the day before the event, and the last one as 15:00 on 10 November, so no draw is promised at 12:00 on 10 November

### Requirement: The resale final confirmation states what holds after a win

The final confirmation of a resale application, on the card step, SHALL show:
- that the tickets are available in the app's Tickets screen after a win;
- that after a win the purchase cannot be cancelled or refunded except when the event is 中止 (cancelled);
- that no cooling-off applies;
- that resale of the tickets without the Organizer's consent is prohibited, and that the tickets are issued to the fan's own account and name.

#### Scenario: Terms on the resale final confirmation

- **WHEN** a fan reaches the card step of a resale application
- **THEN** the step says the tickets are in the app's Tickets screen after a win, after a win the purchase cannot be cancelled or refunded except when the event is 中止, no cooling-off applies, resale without the Organizer's consent is prohibited, and the tickets are issued to the fan's own account and name

### Requirement: The resale final confirmation shows the Organizer's business details

The final confirmation of a resale application, on the card step, SHALL show:
- the Organizer's business details, carried by the Series of the event's Concert: legal name, representative name, business address, business phone number and contact email.

#### Scenario: Organizer's business details on the resale final confirmation

- **WHEN** a fan reaches the card step of a resale application
- **THEN** the step shows the Organizer's legal name, representative name, business address, business phone number and contact email, as carried by the Series of the event's Concert

### Requirement: The resale final confirmation offers going back and a clear apply action

The final confirmation of a resale application SHALL offer to go back and change the number of tickets or the personal details from the step where the fan enters their card; nothing is authorized yet, so the count chosen when the fan applies is the count authorized. The apply action SHALL state that it applies, with the amount charged on a win, and SHALL be disabled while the card is being authorized.

#### Scenario: Double tap on the action

- **WHEN** the fan taps the apply action twice
- **THEN** one entry is made

### Requirement: The screen's address

The official resale application for one sold-out seat type SHALL be served at `/concerts/<id>/resale-entries/new?stock=<stockId>`; the concert page's resale action for that seat type and the apply-again action on the resale entries screen open it.

#### Scenario: Opening the application
- **WHEN** a fan taps the resale action of a sold-out seat type on `/concerts/<id>`
- **THEN** the app shows the application at `/concerts/<id>/resale-entries/new?stock=<stockId>`

### Requirement: A count above the fan's allowance is not sent to AuthorizeCard

The screen SHALL call ResaleEntryService.AuthorizeCard only with a count from 1 to the event's per-account limit minus the tickets the fan holds; for any other count it SHALL return to the count step, say the per-account limit and send nothing.

#### Scenario: Count above the limit is not sent

- **WHEN** the fan holds 3 tickets for the event, the event's per-account limit is 4 and the count to apply for is 2
- **THEN** the screen returns to the count step, says the per-account limit and AuthorizeCard is not called

### Requirement: A refused card authorization is explained

When ResaleEntryService.AuthorizeCard fails with InvalidArgument, the screen SHALL return to the personal details step with the entered name and phone number and say that they could not be used. When AuthorizeCard fails with FailedPrecondition, the screen SHALL re-read what the fan holds and the stock's resale and say why the application was refused, as it does when the screen opens.

#### Scenario: Name or phone number refused

- **WHEN** a fan holding no ticket for the event chooses 2 tickets with a limit of 4 and AuthorizeCard fails with InvalidArgument
- **THEN** the screen shows the personal details step with the entered name and phone number and says to check them

### Requirement: The card step needs a verified email

When a fan whose email is not verified reaches the card step, the screen SHALL ask for no card, SHALL say that the email address has to be verified first, and SHALL offer to open Settings. When AuthorizeCard fails with FailedPrecondition, the screen SHALL read the User again and say the same when the email is not verified, before it looks for another reason.

#### Scenario: Not verified

- **WHEN** a fan whose email is not verified continues from the personal details
- **THEN** no card is asked for, and the screen says that the address has to be verified and offers Settings

#### Scenario: Refused by the server

- **WHEN** AuthorizeCard fails with FailedPrecondition and the User read again has an email that is not verified
- **THEN** the screen says that the address has to be verified, and gives no other reason
