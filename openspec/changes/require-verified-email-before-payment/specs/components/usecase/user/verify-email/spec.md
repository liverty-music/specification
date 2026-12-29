## REMOVED Requirements

### Requirement: The link's User and code verify the address
**Reason**: A call without sign-in lets whoever received the email confirm a mistyped address.
**Migration**: Replaced by EmailVerificationUseCase.Confirm, which needs the signed-in fan.

### Requirement: Attempts per client and per User are limited
**Reason**: Attempts are counted on the EmailVerification.
**Migration**: Replaced by EmailVerification.CountAttempt.
