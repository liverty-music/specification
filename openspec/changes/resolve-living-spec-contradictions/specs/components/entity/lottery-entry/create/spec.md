## MODIFIED Requirements

### Requirement: A repeated card authorization returns the first entry

When an Order already holds the given card authorization, Create SHALL return that Order and its entry and store nothing, also when a new entry would be refused, as after the end time.

#### Scenario: Same card authorization again
- **WHEN** Create is called with a card authorization an Order already holds, before or after the end time, or twice at the same time
- **THEN** that one Order and its entry are returned and nothing else is stored
