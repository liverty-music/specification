## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: A passkey sign-in keeps the passkey's name current

After a fan signed in with a passkey, the hosted login SHALL give the browser the current sign-in name of that identity, so the device's password manager shows it on the fan's passkeys. Where the browser or the password manager does not support this, the sign-in SHALL go on as before, without an error.

#### Scenario: Name after a change

- **WHEN** a fan who changed `fan@example.com` to `new@example.com` signs in with `new@example.com` and their passkey in a browser that supports it
- **THEN** the password manager shows the passkey under `new@example.com`

#### Scenario: Browser without support

- **WHEN** the browser cannot rename passkeys
- **THEN** the fan signs in and returns to the app as usual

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

Typing an address to sign up whose identity has no passkey and no password SHALL go on with that identity in the language of this sign-up: a new code is sent and the code screen opens, on any device and whoever typed the address first. An address whose identity can already sign in SHALL be refused as before, and no code SHALL be sent to it.

#### Scenario: Left before the code

- **WHEN** a fan typed `fan@example.com`, left the hosted login, and types the same address to sign up a week later on another device
- **THEN** a new code is sent, and with it the fan registers a passkey and is signed in

#### Scenario: Left after the code

- **WHEN** a fan typed the right code, closed the passkey prompt, and signs up again with the same address
- **THEN** a new code is sent and the sign-up goes on

#### Scenario: Somebody else typed the address first

- **WHEN** a stranger typed `fan@example.com` by mistake and left, and the person it belongs to signs up with it
- **THEN** that person gets the code and the account, and the stranger's browser cannot register a passkey for it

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
