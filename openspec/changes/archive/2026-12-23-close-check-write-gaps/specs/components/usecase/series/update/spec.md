## ADDED Requirements

### Requirement: The checks and the edit take effect together

What Update checked about the Series, its Events and their sales SHALL still hold when the edit is applied: Update runs one after the other with every other change of the same Series, of its Events and of its sales by an Organizer. An Update refused because of such a change SHALL change nothing of the Series.

#### Scenario: Published while the visibility is edited
- **WHEN** a member changes a draft Series from PUBLIC to UNLISTED while another member publishes it as PUBLIC
- **THEN** either the Series is published as UNLISTED, or it is published as PUBLIC and Update fails with FailedPrecondition
