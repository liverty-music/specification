## MODIFIED Requirements

### Requirement: Change a sale's verification requirement

Until a sale opens, it SHALL offer a choice of its verification requirement — 本人確認なし (None), 本人確認済み (Verified-any) or マイナンバーカードで本人確認済み (JPKI-only) — saying that it cannot change once the sale opens. From its start time on, the sale SHALL show the requirement without the choice. A change SHALL be saved when chosen; on failure the choice SHALL return to the saved value and the snackbar SHALL offer 再試行, except when the sale opened meanwhile: the snackbar SHALL then say so and the choice SHALL be gone.

#### Scenario: Tighten while open

- **WHEN** a member opens the Sales tab while a sale is open
- **THEN** the sale shows its requirement and offers no choice

#### Scenario: Change fails

- **WHEN** the change fails because the network is down
- **THEN** the choice shows 本人確認なし again and the snackbar offers 再試行

#### Scenario: Tighten before the opening

- **WHEN** a member changes a sale that opens tomorrow from 本人確認なし to マイナンバーカードで本人確認済み
- **THEN** the sale's requirement is JPKI-only and the snackbar confirms it

#### Scenario: Sale opens while the screen is shown

- **WHEN** a member changes the requirement a minute after the sale opened, on a screen loaded before
- **THEN** the requirement is unchanged, the snackbar says that the sale has opened, and the choice is gone
