## REMOVED Requirements

### Requirement: Resending issues a fresh code
**Reason**: Asking again creates a new EmailVerification.
**Migration**: Replaced by EmailVerification.Create and EmailVerification.SendCode.

### Requirement: Resending fails when it cannot issue or send a code
**Reason**: Asking again creates a new EmailVerification.
**Migration**: Replaced by "SendCode reports what the mail service said".

### Requirement: The resent verification email carries its Email id
**Reason**: Asking again creates a new EmailVerification.
**Migration**: Replaced by "SendCode reports what the mail service said".
