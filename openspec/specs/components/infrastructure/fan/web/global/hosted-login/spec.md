# Hosted Login

## Purpose

Manage identity, authentication, and authorization policies for the Liverty Music platform. It also holds how the two sign-in servers keep connections, finish their requests and are restarted behind the load balancer, and that the load balancer records their requests.

## Requirements

### Requirement: Configure Login Policy

The system SHALL establish a login policy on the **`liverty-music` product
org** (the org that hosts the OIDC application and end-user accounts) that
makes passkeys the only sign-in credential for every fan other than the automated end-to-end test fans. This policy SHALL apply ONLY to the
`liverty-music` product org and MUST NOT be inherited by the `admin` role
org, which has its own admin-oriented login policy governed by separate
requirements.

#### Scenario: Admin org isolation

- **WHEN** the `liverty-music` product org login policy is applied
- **THEN** the policy SHALL NOT be applied to the `admin` role org
- **AND** the `admin` role org SHALL retain a separate login policy that
  allows sign-in only through the admin Google identity provider, with local
  sign-in and self-registration disabled

### Requirement: Passkey-only keeps local authentication on

Passkey-only SHALL be expressed by allowing passwordless sign-in and never issuing
a fan a password, NOT by disabling local authentication: `UserLogin` gates all
local authentication (email plus passkey or password), and with it off the
hosted login renders no usable form. The product SHALL offer fans no password
sign-up and no password reset (see "The hosted login offers no way to set a
password").

#### Scenario: Apply Strict Passkeys Policy on product org

- **WHEN** Pulumi stack is applied
- **THEN** the login policy for the `liverty-music` product org SHALL be
  configured
- **AND** `PasswordlessType` SHALL be "ALLOWED"
- **AND** `UserLogin` SHALL be true, because it also gates passkey sign-in
- **AND** `HidePasswordReset` SHALL be true
- **AND** `AllowExternalIdp` SHALL be false

### Requirement: Only the end-to-end test fans have a password

The only identities in the product org with a password SHALL be the
automated end-to-end test fans, in every environment that runs them,
production included; they sign in with that password. No request a fan
makes to the Zitadel API SHALL set a password on their identity; only
provisioning sets the end-to-end test fans' passwords.

#### Scenario: Fan sets a password through the Zitadel API

- **WHEN** a signed-in fan asks the Zitadel API to set, change or reset the password of their own identity, as the Zitadel Console's self-service page does
- **THEN** the request is refused and no password is set
- **AND** provisioning still sets the end-to-end test fans' passwords

### Requirement: Configure Login UI Branding

The system SHALL configure Liverty Music brand colors for the hosted Login UI v2 of the `liverty-music` product application, so its login flow presents product branding instead of the default Zitadel appearance.

#### Scenario: Hosted Login UI v2 reflects the brand colors

- **WHEN** an end user reaches the hosted login screen (`/ui/v2/login/*`) through the product OIDC flow
- **THEN** the screen SHALL display the Liverty Music brand colors (buttons, links, background, text)
- **AND** it SHALL NOT display the default unbranded Zitadel colors or watermark

#### Scenario: Light and dark themes are branded

- **WHEN** the login screen is rendered in either light or dark mode
- **THEN** the corresponding brand colors SHALL be applied for that theme

#### Scenario: Logo and login text remain out of scope

- **WHEN** the login branding is applied
- **THEN** only brand colors and theme SHALL be customized
- **AND** no login logo SHALL be set (deferred until a brand logo asset exists)
- **AND** login interface text strings SHALL remain the Zitadel Login UI v2 defaults except where a later capability (Localize Login UI Text for the Product) provisions a translation override

### Requirement: The product org's label policy carries the login branding

Because Zitadel defines branding only at instance or organization level (there is no application-level label policy), the system SHALL define an org-level label policy on the product org AND enforce it for the product application via the project's private-labeling setting. Branding SHALL be provisioned declaratively via the Zitadel Pulumi provider and activated.

#### Scenario: Brand colors on the product org label policy

- **WHEN** the Zitadel resources for the `liverty-music` product org are provisioned
- **THEN** a label policy SHALL be applied to that org with the Liverty Music brand colors (primary, background, font, warn — including dark variants) sourced from the product's brand palette
- **AND** the policy SHALL set `disableWatermark` so no Zitadel watermark is shown
- **AND** the policy SHALL be activated (set active) so the hosted Login UI v2 renders it

#### Scenario: Enforce product branding per application

- **WHEN** the product `Project` is provisioned
- **THEN** its private-labeling setting SHALL be `ENFORCE_PROJECT_RESOURCE_OWNER_POLICY`
- **AND** the product application's login flow SHALL render the product org's label policy regardless of the logging-in user's organization
- **AND** the separate admin/console org login SHALL remain unaffected (it is a different org)

### Requirement: Configure OIDC Token Lifetimes

The system SHALL manage Zitadel instance-level OIDC token lifetimes explicitly via Infrastructure as Code, rather than relying on Zitadel built-in defaults.

**Rationale**: A never-miss-a-live notification app benefits from long-lived sessions so fans stay signed in across gaps, while a short access-token lifetime keeps the security exposure window small. Pinning these values in IaC makes the intent durable and reviewable instead of implicitly inheriting whatever Zitadel ships as defaults.

#### Scenario: OIDC token lifetimes provisioned via IaC

- **WHEN** the Zitadel Pulumi stack is applied in an environment
- **THEN** the instance-level OIDC settings SHALL set `accessTokenLifetime` to `30m`
- **AND** SHALL set `refreshTokenIdleExpiration` to `30d`
- **AND** SHALL set `refreshTokenExpiration` to `90d`

### Requirement: The OIDC token lifetimes

The configured OIDC token lifetimes SHALL be:

| Setting | Value | Purpose |
|---|---|---|
| `accessTokenLifetime` | `30m` | Short-lived access token limits exposure if leaked; cannot be revoked before expiry once issued. |
| `refreshTokenIdleExpiration` | `30d` | Inactivity window — a refresh token unused for 30 days becomes invalid. |
| `refreshTokenExpiration` | `90d` | Absolute lifetime — after 90 days the user must re-authenticate regardless of activity. |

#### Scenario: Access token rejected after its lifetime

- **WHEN** an access token is older than `30m`
- **THEN** the backend JWT validation SHALL reject requests bearing that token as expired
- **AND** the client SHALL obtain a fresh access token via the refresh-token grant

#### Scenario: Session ends after refresh token absolute expiry

- **WHEN** a refresh token reaches its `90d` absolute expiration
- **THEN** Zitadel SHALL reject further refresh-token grants for that token
- **AND** the user SHALL be required to re-authenticate

### Requirement: Localize Login UI Text for the Product

The system SHALL ensure the hosted Login UI v2 for the `liverty-music` product application renders correctly localized, product-branded interface text: Japanese for end users whose login language is Japanese (never falling back to English), and the product "Liverty Music" branding in the English login/register copy. It SHALL provision only a minimal English override that carries the product rebrand.

#### Scenario: Japanese login screen renders Japanese

- **WHEN** an end user reaches the hosted login screen (`/ui/v2/login/*`) through the product OIDC flow with a Japanese language preference (browser `accept-language` or the in-login language selector set to 日本語)
- **THEN** the login interface text (titles, labels, buttons) SHALL be displayed in Japanese
- **AND** it SHALL NOT fall back to English

#### Scenario: English login copy carries the product rebrand

- **WHEN** an end user reaches the hosted login/register screen with an English language preference
- **THEN** the product-org override SHALL replace the "Zitadel" wording with "Liverty Music" in the login title and the register description
- **AND** the override SHALL carry only those rebrand keys, every other English key being back-filled from the running Zitadel version's English default

#### Scenario: Other languages and the default are unaffected

- **WHEN** the product-org hosted-login overrides are provisioned
- **THEN** users with other language preferences (e.g. German) SHALL continue to see their existing language unchanged
- **AND** the admin/console org login SHALL remain unaffected (the overrides are scoped to the product org)

#### Scenario: Client recreation runbook covers prod

- **WHEN** the prod OAuth client is accidentally deleted in the Google
  Cloud Console
- **THEN** the cloud-provisioning runbook (`docs/runbooks/zitadel-oauth-client-recreate.md`)
  SHALL document the manual recreation steps for the prod project
  (Internal consent screen → Web application client → prod redirect
  URI → `esc env set liverty-music/prod`)
- **AND** following the runbook SHALL restore the prod admin Google
  sign-in flow without any spec change

### Requirement: Japanese login text comes from Zitadel's own defaults

As of Zitadel v4.17.0 the built-in hosted-login default translations include Japanese, and `GetHostedLoginTranslation` merges any product-org override **over** those defaults, back-filling keys absent from the override from the system default of the requested locale. The system SHALL therefore rely on those defaults for Japanese and SHALL NOT provision a Japanese Hosted Login Translation override carrying a pinned Japanese key set.

#### Scenario: Japanese hosted login translation is provisioned

- **WHEN** the Zitadel resources for the `liverty-music` product org are provisioned
- **THEN** the product `ja` Hosted Login Translation override SHALL be provisioned as an **empty** payload (Settings v2 `SetHostedLoginTranslation`), neutralizing any historical pinned override
- **AND** no pinned Japanese key set SHALL be applied, because Zitadel's built-in hosted-login defaults include Japanese as of v4.17.0
- **AND** an empty upsert SHALL be used rather than deleting the resource, because Zitadel exposes no reset/delete API for hosted-login translations and the provider's delete is a no-op

#### Scenario: Override is retired once upstream ships Japanese defaults

- **WHEN** the deployed Zitadel version includes Japanese in its hosted-login default translations (v4.17.0+)
- **THEN** the product SHALL NOT carry a pinned Japanese override
- **AND** the Japanese login SHALL still render Japanese from the upstream defaults

### Requirement: A fan signs in with their email as before

The product organization SHALL keep its identities' sign-in names equal to their emails, unique across the identity provider's product and admin organizations, so a fan keeps signing in by typing their email and their passkey shows that email, whatever an Organizer's Organization does with the same email.

#### Scenario: Fan whose email also runs an Organizer

- **WHEN** a fan whose email is also the owner email of an Organizer signs in to the fan app with that email
- **THEN** they sign in to their fan account with its passkey, and the sign-in name shown is their email

### Requirement: Login Screen Follows the Language the App Requests

The hosted login screen SHALL choose its language with one rule: the language the app asked for when it redirected to the hosted login, else the browser's preferred language when the hosted login supports it, else English. A language the app asks for that the hosted login does not allow SHALL be ignored, and the rest of the rule applies. The rule is the same for every app that sends users to the shared hosted login (fan app, organizer console, admin app).

#### Scenario: App language wins over the browser language

- **WHEN** the app asks for Japanese
- **AND** the browser's preferred language is English
- **THEN** the hosted login screen is in Japanese

#### Scenario: No language requested

- **WHEN** the app redirects to the hosted login without asking for a language
- **AND** the browser's preferred language is Japanese
- **THEN** the hosted login screen is in Japanese

#### Scenario: Unsupported browser language and no request

- **WHEN** the app redirects to the hosted login without asking for a language
- **AND** the browser's preferred language is one the hosted login does not offer
- **THEN** the hosted login screen is in English

#### Scenario: App in English on a browser in another supported language

- **WHEN** the fan app, showing English on a browser whose preferred language is German, sends the user to the hosted login
- **THEN** the hosted login screen is in English, matching the app

### Requirement: A language the hosted login remembers does not win over the app's

A language remembered by the hosted login from an earlier visit (including one picked with the in-login language selector) SHALL NOT win over the language the app asks for.

#### Scenario: App language wins over a language remembered from an earlier visit

- **WHEN** a user picked English with the in-login language selector on an earlier visit
- **AND** the app now asks for Japanese
- **THEN** the hosted login screen is in Japanese

### Requirement: Fans have a recovery path for lost passkeys

A fan account SHALL never depend on a single passkey with no way back in. A fan SHALL be able to register more than one passkey, and a fan who can use none of them SHALL be able to register a new one through an emailed link sent to the account's verified address (see the sign-in help screen). Synced passkeys survive the loss of one device, so a second hardware authenticator is NOT required.

#### Scenario: Fan lost every passkey

- **WHEN** a fan with a verified address can use none of their passkeys
- **THEN** they can request a link from the sign-in help screen, register a new passkey with it and sign in to the same account

### Requirement: The hosted login registers a passkey from a registration link

When a person opens a passkey registration link within its 1-hour validity, the hosted login SHALL let them create a passkey for the identity the link was sent for without signing in first, and SHALL then send them to the fan app, where they sign in with the new passkey. A link that is expired or was already used SHALL register nothing, and the person SHALL be able to request a new link from the sign-in help screen.

#### Scenario: Valid link

- **WHEN** a fan opens a 10-minute-old registration link on a laptop and confirms a new passkey
- **THEN** the passkey is registered for their identity, they arrive in the fan app and can sign in with that passkey

#### Scenario: Cancelled passkey prompt

- **WHEN** the fan cancels the device's passkey prompt on the link's page
- **THEN** no passkey is registered and the link cannot be used again; the fan requests a new link

### Requirement: A signed-in fan adds a passkey on the device in hand

When the fan app sends a fan who signed in within the last 5 minutes to add a passkey, the hosted login SHALL create a new passkey for that fan's identity on the device in hand, keep the fan's other passkeys, and return the fan to the fan app. A passkey already registered on the same passkey provider SHALL NOT be registered twice.

#### Scenario: Second device

- **WHEN** a fan who signed in on a Windows laptop with their phone's passkey adds a passkey there
- **THEN** the identity has a passkey on the laptop's passkey provider as well as the phone's, and the fan returns to the fan app

#### Scenario: Same provider again

- **WHEN** the fan tries to add a passkey on a provider that already holds one of theirs
- **THEN** no second passkey is created there

### Requirement: The hosted login offers no way to set a password

No page of the hosted login SHALL let a person set a password on an identity: not on sign-up, when choosing a credential, through a reset code or by changing a password. A page that would do so SHALL show the not-found page, reached by a link or by its address, and a request that reaches the hosted login's server without those pages SHALL be refused. An identity that already has a password SHALL still sign in with it.

#### Scenario: Sign-up offers only a passkey

- **WHEN** a person opens the hosted login's sign-up page from the fan app and fills in their email
- **THEN** the page offers no Password choice, and continuing takes them to the code screen and, after the right code, to passkey registration

#### Scenario: Choosing a credential to set up offers no password

- **WHEN** the hosted login asks a person which credential to set up for their identity
- **THEN** Passkey is offered and Password is not

#### Scenario: Password pages opened by address

- **WHEN** a person opens the sign-up password step, the set-password page or the change-password page by typing its address, with or without a reset code
- **THEN** the hosted login shows its not-found page and no password is set

#### Scenario: Password sent to the hosted login without its pages

- **WHEN** a request carrying a new password is sent to the hosted login's server directly, for sign-up, a reset code or a signed-in session, without opening any of its pages
- **THEN** the hosted login refuses it and no password is set

#### Scenario: No password reset on the password page

- **WHEN** a person reaches the hosted login's password page
- **THEN** it offers no way to request a password reset

#### Scenario: Existing password still signs in

- **WHEN** an automated end-to-end test fan signs in with their email and password
- **THEN** sign-in succeeds as before

### Requirement: Idle connections to the sign-in servers outlive the load balancer's

The load balancer keeps an idle connection to a server for 600 seconds and may send the next request on it at any moment until then. The two sign-in servers (the one that serves the login pages and the one that serves the sign-in API) SHALL keep an idle connection for more than 600 seconds, so that a sign-in step never fails with a gateway error (502 or 503) because the server closed the connection first.

#### Scenario: Login form sent after a pause

- **WHEN** a fan sends a form of the login page and the load balancer forwards it on a connection that has been idle for 600 seconds
- **THEN** the connection is still open and the login page's server answers the form

### Requirement: A stopping sign-in server finishes its requests

When an instance of a sign-in server stops, the load balancer SHALL let the requests it has already sent there finish for up to 30 seconds, and the instance SHALL keep running for at least that long.

#### Scenario: Upgrade during a sign-in

- **WHEN** an upgrade replaces an instance of a sign-in server while it works on a request
- **THEN** the caller receives the answer of that request

### Requirement: A sign-in server that fails its health check is stopped without the wait for draining

The wait that lets a stopping instance finish its requests SHALL NOT delay the restart of an instance that failed its health check: such an instance SHALL be stopped within 15 seconds.

#### Scenario: Restart of a sign-in server that stopped answering

- **WHEN** an instance of a sign-in server fails its health check
- **THEN** it is stopped within 15 seconds and started again

### Requirement: The load balancer records every sign-in request

The load balancer SHALL write a log entry for every request to a sign-in server, with its time, address, status and duration and with the reason when the load balancer ended it.

#### Scenario: Failed login form

- **WHEN** a form of the login page ends in a gateway error
- **THEN** the load balancer's log has an entry for that request with its status and the reason

### Requirement: A passkey sign-in keeps the passkey's name current

After a fan signed in with a passkey, the hosted login SHALL give the browser the current sign-in name of that identity and an empty display name, so the device's password manager shows the sign-in name alone on the fan's passkeys. Where the browser or the password manager does not support this, the sign-in SHALL go on as before, without an error.

#### Scenario: Name after a change

- **WHEN** a fan who changed `fan@example.com` to `new@example.com` signs in with `new@example.com` and their passkey in a browser that supports it
- **THEN** the password manager shows the passkey under `new@example.com`

#### Scenario: Browser without support

- **WHEN** the browser cannot rename passkeys
- **THEN** the fan signs in and returns to the app as usual

#### Scenario: Passkey from before

- **WHEN** a fan whose passkey still has a second name from an earlier sign-up signs in with it in a browser that supports it
- **THEN** the passkey has no second name any more

### Requirement: Only the hosted login may use its passkeys

The hosted login SHALL serve no list of related origins (`/.well-known/webauthn`), so a browser lets no other origin, the fan app included, create, use or rename its passkeys. The identity provider does not check the origin of an assertion, so nothing else would keep another origin out.

#### Scenario: Another origin

- **WHEN** a page of another origin asks the browser for a passkey of the hosted login
- **THEN** the browser refuses it

### Requirement: A changed email becomes the sign-in name

After a fan's email changed, the hosted login SHALL sign the fan in with the new address and their existing passkeys, and the old address SHALL sign nobody in. The device on which the fan changed it SHALL stay signed in.

#### Scenario: Next sign-in

- **WHEN** a fan who changed `fan@example.com` to `new@example.com` signs in with `new@example.com`
- **THEN** they are in the same account with their existing passkey

#### Scenario: Still signed in

- **WHEN** a fan has confirmed a new address in the fan app
- **THEN** the app goes on working without a new sign-in

### Requirement: The account list shows the current sign-in name

The hosted login's account list SHALL show each account once, under the sign-in name it has now, and picking it SHALL lead to the sign-in with that name. An account that no longer exists SHALL NOT be listed.

#### Scenario: Picked after a change

- **WHEN** a fan whose email changed from a@example.com to b@example.com, and whose session ended, picks their account in the list
- **THEN** the list shows b@example.com, and their passkey signs them in

#### Scenario: Account deleted

- **WHEN** a browser that was signed in to a since deleted account shows the list
- **THEN** that account is not in it

### Requirement: A sign-up confirms the address before the passkey

After a fan typed an email address to sign up, the hosted login SHALL email a code to it and ask for that code. It SHALL offer to register a passkey only after the right code was typed. Without a passkey nobody can sign in, so no fan SHALL reach the app from a sign-up without a confirmed address. The hosted login SHALL offer no way to skip the code.

#### Scenario: New fan

- **WHEN** a fan types `fan@example.com` to sign up and then the code from the email
- **THEN** the hosted login offers to register a passkey, and the fan returns to the app signed in

#### Scenario: Passkey screen opened without the code

- **WHEN** a fan who has not typed the code opens the address of the passkey screen
- **THEN** no passkey can be registered

### Requirement: The sign-up code works for 24 hours and three tries

The sign-up code SHALL have 6 characters, capital letters and digits. It SHALL work once, for 24 hours, until a newer one is sent or three wrong codes were typed. The code screen SHALL say which address the code went to and SHALL show no name, and SHALL offer to send another one and to go back and type another address. The invite code in an Organizer owner's invitation SHALL work for 24 hours too, and its code screen SHALL offer to send another one.

#### Scenario: Code used after a day

- **WHEN** a fan types the code more than 24 hours after it was sent
- **THEN** the code is refused, and a new one can be sent

#### Scenario: Owner invitation opened after a day

- **WHEN** an Organizer owner opens the invitation more than 24 hours after it was sent and continues
- **THEN** the code is refused, and the owner can have a new invitation sent from the code screen

#### Scenario: Wrong three times

- **WHEN** a fan types a wrong code three times and then the right one, and fewer than 3 codes went to the address in the last 10 minutes
- **THEN** the right one is refused, and a new code can be sent

#### Scenario: Mistyped address

- **WHEN** a fan sees `fan@exmaple.com` on the code screen, goes back and types `fan@example.com`
- **THEN** a code goes to `fan@example.com` and the sign-up goes on with that address

### Requirement: An unfinished sign-up goes on with the same address

Typing an address to sign up whose identity has no passkey and no password SHALL go on with that identity in the language of this sign-up: a new code is sent and the code screen opens, on any device and whoever typed the address first. A name the identity still holds from an earlier sign-up SHALL be removed. An address whose identity can already sign in SHALL be refused as before, and no code SHALL be sent to it.

#### Scenario: Left before the code

- **WHEN** a fan typed `fan@example.com`, left the hosted login, and types the same address to sign up a week later on another device
- **THEN** a new code is sent, and with it the fan registers a passkey and is signed in

#### Scenario: Left after the code

- **WHEN** a fan typed the right code, closed the passkey prompt, and signs up again with the same address
- **THEN** a new code is sent and the sign-up goes on

#### Scenario: Somebody else typed the address first

- **WHEN** a stranger typed `fan@example.com` by mistake and left, and the person it belongs to signs up with it
- **THEN** that person gets the code and the account, and the stranger's browser cannot register a passkey for it

#### Scenario: Name from an earlier sign-up

- **WHEN** a sign-up for `fan@example.com` was left when the page still asked for a name, with `山田 花子` typed, and somebody signs up with that address now
- **THEN** the identity no longer holds `山田 花子`

#### Scenario: Address already in use

- **WHEN** a person types an address whose fan has a passkey
- **THEN** the sign-up is refused and no code is sent

### Requirement: One address gets few emails from the hosted login

Anybody can type anybody's address to sign up and ask for the email again, so one address SHALL get at most 3 sign-up emails in 10 minutes, whatever the browser sends with the request. Past that no email is sent and the code screen opens as before. The same limit SHALL hold for the verification email of an identity that can already sign in. Sign-up SHALL accept only a plain address, with no quotes, brackets or comments, which would name the same mailbox another way.

#### Scenario: Address typed again and again

- **WHEN** an address is typed to sign up five times within 10 minutes
- **THEN** 3 emails are sent in all, and the unused last code still works

#### Scenario: Code screen address changed

- **WHEN** someone who typed another person's address changes the code screen's address in the browser and asks for a new email five times within 10 minutes
- **THEN** no more than 3 emails reach that address in those 10 minutes

#### Scenario: Address written another way

- **WHEN** somebody asks to sign up with `"fan"@example.com`
- **THEN** it is refused and no email is sent

#### Scenario: Identity that can sign in

- **WHEN** the verification email of an identity that can sign in is asked for five times within 10 minutes
- **THEN** 3 emails are sent in all

### Requirement: The sign-up email carries the code and no name

The sign-up email SHALL be in Japanese when the hosted login is in Japanese and in English otherwise, and SHALL carry the code and say that it can be ignored by somebody who did not sign up. It SHALL NOT greet the fan by a name or call the sign-up an invitation. Emails that invite a member to the organizer console SHALL stay as they are, and one sent again from the code screen SHALL name Liverty Music Organizer, as the first does.

#### Scenario: Japanese sign-up

- **WHEN** a fan signs up in Japanese
- **THEN** the email is in Japanese, carries the code, and names no person

#### Scenario: Member invitation

- **WHEN** a member is invited to the organizer console
- **THEN** the invitation email has the text it had before

#### Scenario: Invitation sent again

- **WHEN** an invited member asks the code screen for a new invitation email
- **THEN** it names Liverty Music Organizer

### Requirement: The sign-up email's button fills the code in

The button of the sign-up email SHALL open the code screen with the code filled in, without confirming anything: the fan continues. The link SHALL carry the code only where no server receives or logs it, and the code screen SHALL then take it out of the address. Continuing in the browser that started the sign-up, within 1 hour of it, SHALL bring the fan back to the app signed in; elsewhere the fan ends signed out. Where the fan goes next SHALL NOT be chosen by the link.

#### Scenario: Button in the email

- **WHEN** a fan presses the button of the email, on any device
- **THEN** the code screen opens with the code filled in and no longer in the address, and the address is confirmed only when the fan continues

#### Scenario: Button in the browser that started the sign-up

- **WHEN** a fan starts to sign up, presses the button in the same browser within 1 hour, continues and registers a passkey
- **THEN** they are back in the app, signed in

#### Scenario: Button in another browser

- **WHEN** a fan opens the button in another browser, continues and registers a passkey
- **THEN** the address is confirmed and the fan is not signed in to the app

#### Scenario: Link that names a sign-in request

- **WHEN** a link like the email's button, with its code, also names a sign-in request, and the fan continues
- **THEN** that request is not followed

#### Scenario: Link opened by a mail scanner

- **WHEN** a mail scanner opens every link of the email
- **THEN** the address is not confirmed and the code still works

### Requirement: Sign-up asks for the email address only

The hosted login's sign-up page SHALL ask for the email address and for no name. The identity it creates SHALL hold no name the person gave.

#### Scenario: One field
- **WHEN** a person opens the sign-up page from the fan app
- **THEN** the page has one field, the email address, and no field for a first name, a last name or any other name

#### Scenario: Identity without a name
- **WHEN** the person enters `fan@example.com` and continues
- **THEN** their identity is created with no name of theirs, and the sign-up goes on with the code sent to that address

#### Scenario: Account named by its email
- **WHEN** the fan who signed up with `fan@example.com` sees their account on a page of the hosted login, such as the account list
- **THEN** the account is named `fan@example.com`, and no other name is shown for it

### Requirement: A passkey carries the email and no second name

A passkey registered at the hosted login SHALL be given the person's sign-in name as its name and an empty display name, whether it is registered at sign-up, added later or registered from a recovery link.

#### Scenario: Passkey of a new fan
- **WHEN** `fan@example.com` registers a passkey at sign-up
- **THEN** the passkey's name is `fan@example.com` and its display name is empty

#### Scenario: Fan with a display name
- **WHEN** a fan whose display name is `りん` adds a passkey
- **THEN** the passkey does not contain `りん`

### Requirement: The sign-in field asks for the email address

The hosted login's sign-in screen SHALL label its one input as the email address, in Japanese and in English.

#### Scenario: Sign-in field asks for the email address
- **WHEN** a fan opens the sign-in screen from the fan app
- **THEN** the input is labelled メールアドレス in Japanese and Email in English, and no page text calls it a login name

### Requirement: The sign-in service shows its metrics to nobody outside

The public address of the sign-in service SHALL NOT answer with the service's own metrics, such as how often each of its operations is called. A request for them SHALL be answered as not found.

#### Scenario: Metrics asked for from outside

- **WHEN** anyone requests the metrics path of the sign-in service on its public address
- **THEN** the answer is 404 and holds no metric
