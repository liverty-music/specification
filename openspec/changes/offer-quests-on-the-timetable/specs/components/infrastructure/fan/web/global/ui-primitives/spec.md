# Spec Delta

## MODIFIED Requirements

### Requirement: A card keeps the shared style on every screen and when pressed

A screen SHALL NOT give a card its own corner radius, border colour or fill, except a quest ticket, which is printed paper and not a card (quest-ticket), and the brand gradient line that replaces the top of the prompt card's outline (prompt-card "The prompt card's presentation"). A tappable card SHALL acknowledge a press with the shared state layer and SHALL keep its shape (app-shell "Press is acknowledged by a state layer and shape morph").

#### Scenario: Cards on different screens
- **WHEN** the prompt card on My Artists is compared with any card on another screen
- **THEN** both have 12 px corners and use the outlined or filled variant's fill and border, except that the prompt card has the brand gradient line in place of its top border
