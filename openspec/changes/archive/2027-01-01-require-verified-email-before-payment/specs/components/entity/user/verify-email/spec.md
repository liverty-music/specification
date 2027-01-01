## REMOVED Requirements

### Requirement: VerifyEmail confirms the address with a valid code
**Reason**: The User keeps the verified state, not the identity provider.
**Migration**: Replaced by EmailVerification.CountAttempt and EmailVerification.Confirm.
