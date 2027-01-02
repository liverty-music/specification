## REMOVED Requirements

### Requirement: A failed account load is shown with a way to try again

**Reason**: The card at the top of every screen is removed: the failure is shown in the place of what could not be read.

**Migration**: `components/infrastructure/fan/web/global/error-messages` "A User that cannot be loaded is told where it is needed" and "An account that cannot be used leads to sign-out and support".

### Requirement: An account that cannot be created leads to support

**Reason**: The card at the top of every screen is removed: the failure is shown in the place of what could not be read.

**Migration**: `components/infrastructure/fan/web/global/error-messages` "A User that cannot be loaded is told where it is needed" and "An account that cannot be used leads to sign-out and support".

### Requirement: A failed account load is reported once per session

**Reason**: The card at the top of every screen is removed: the failure is shown in the place of what could not be read.

**Migration**: `components/infrastructure/fan/web/global/analytics` "A failed account load is reported once per session".
