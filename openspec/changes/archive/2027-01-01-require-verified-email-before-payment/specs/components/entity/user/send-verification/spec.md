## REMOVED Requirements

### Requirement: Sending a verification email
**Reason**: The product issues the code itself and emails no link.
**Migration**: Replaced by EmailVerification.SendCode.

### Requirement: SendVerification fails when it cannot or need not send
**Reason**: The product issues the code itself.
**Migration**: Replaced by "SendCode reports what the mail service said".

### Requirement: The verification email carries its Email id
**Reason**: The product issues the code itself.
**Migration**: Replaced by "SendCode reports what the mail service said".
