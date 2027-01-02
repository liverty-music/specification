## ADDED Requirements

### Requirement: Inverse roles for a surface that stands out

The fan app SHALL define the Material 3 roles `inverse-surface` and `inverse-on-surface`, a light surface with dark text over the dark theme, for a surface laid over the screen that must stand out. The text SHALL measure at least 4.5:1 and a status icon at least 3:1 against the surface.

#### Scenario: An error snack

- **WHEN** an error snack is shown
- **THEN** its text measures at least 4.5:1 and its icon at least 3:1 against its background
