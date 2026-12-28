## ADDED Requirements

### Requirement: Terms of Service state the ticket purchase terms

The Terms of Service SHALL include a ticket purchase article. It SHALL state that the platform sells tickets on behalf of the Organizer, who is the business selling them (販売業者), and collects the payment as the Organizer's 収納代行 (collection agency), so that paying the platform discharges the fan's debt to the Organizer. It SHALL state that the purchase contract is concluded when the order is placed on the final confirmation screen.

#### Scenario: Purchase article present
- **WHEN** the Terms of Service is displayed
- **THEN** it states the Organizer as the business selling the tickets, the platform's collection on its behalf, and when the contract is concluded

### Requirement: Terms of Service state the ticket refund and resale terms

The ticket purchase article SHALL state that tickets cannot be cancelled or refunded except when the event is 中止 (cancelled), when the full price of the tickets still held is refunded to the card used, and that no cooling-off applies. It SHALL state that tickets are bound to the fan's account and name and that resale without the Organizer's consent is prohibited.

#### Scenario: Refund and resale terms present
- **WHEN** the Terms of Service is displayed
- **THEN** it states the cancellation-only refund rule, that no cooling-off applies, and that resale without the Organizer's consent is prohibited
