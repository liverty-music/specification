## REMOVED Requirements

### Requirement: Each resend request sends one fresh code to an unverified address
**Reason**: First and repeated requests are one operation now.
**Migration**: Replaced by EmailVerificationUseCase.Send.

### Requirement: Nothing is sent when email verification is not configured
**Reason**: The processes that need the key of the codes do not start without it.
**Migration**: None.

### Requirement: A failed verification email is retried or reported
**Reason**: First and repeated requests are one operation now.
**Migration**: Replaced by "Send stops when the code stops working" of EmailVerificationUseCase.Send.
