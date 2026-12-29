## REMOVED Requirements

### Requirement: At most 3 resends per 10 minutes per User
**Reason**: First and repeated requests are one operation now.
**Migration**: Replaced by "At most 3 verifications per 10 minutes per User" of EmailVerificationUseCase.Create.

### Requirement: Each allowed request starts one fresh verification email
**Reason**: First and repeated requests are one operation now.
**Migration**: Replaced by EmailVerificationUseCase.Create.

### Requirement: A resend that cannot be started still counts toward the limit
**Reason**: First and repeated requests are one operation now.
**Migration**: Replaced by "At most 3 verifications per 10 minutes per User" of EmailVerificationUseCase.Create.
