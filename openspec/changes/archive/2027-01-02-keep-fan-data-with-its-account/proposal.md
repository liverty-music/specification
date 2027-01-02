## Why

After the public launch a browser will be used by more than one person, in more than one tab, and on bad networks. Reading the code showed four cases in which a fan's data then reaches the wrong person, is lost, or is not there without a word. None of them was reproduced in a browser yet.

## What Changes

- **Notifications end with the session**: after a sign-out the browser gets no more notifications of that account. Today they go on until another fan registers the browser.
- **Every end of a session clears the same data**: a session the identity provider rejects when the app starts now clears the same data as a sign-out. Today the saved tickets, with name and phone number, stay on the device and the next fan can see them.
- **Every tab follows**: when a session ends in one tab, the other tabs end it too.
- **Notifications stay off**: a fan who turns notifications off in Settings is no longer subscribed again at the next start.
- **Two tabs of a guest keep all follows**: today a tab that was opened earlier overwrites what another tab saved.
- **A consent choice holds in every tab**: a tab opened earlier can no longer turn a purpose on again that the fan turned off elsewhere.
- **A failed account load is shown**: when the account cannot be created or read after hosted login, the fan gets a message with a way to try again, and the guest's follows are merged as soon as it works. Today nothing is said and the follows seem gone until the next start.
- **The official site button opens only web pages**: the address comes from a search of pages outside the product, and a link of another kind could run with the fan's session. The browser's security policy most likely stops such a link already, which was not tested.

## Capabilities

### New Capabilities

- `components/infrastructure/fan/web/global/account-load-notice`: the message a signed-in fan sees while the account cannot be loaded

### Modified Capabilities

- `stories/maintain-authenticated-session`: one way to end a session, in every tab
- `stories/merge-guest-data-on-signup`: the merge starts when the account is first loaded; two tabs keep all guest follows; an account that cannot be loaded costs a guest nothing
- `components/infrastructure/fan/web/global/app-shell`: push ends with the session and is recovered only for a fan who did not turn it off
- `components/infrastructure/fan/web/route/settings`: notifications turned off stay off, also when the server cannot be reached; a consent choice holds in every tab
- `components/infrastructure/fan/web/route/timetable`: the concerts are read again when a merge of guest follows ends
- `components/infrastructure/fan/web/global/concert-sheet`: the official site button opens only an http or https address

`PushSubscriptionService` and `UserService` are used as they are.

## Impact

- **frontend**: session, push, follow, consent, ticket storage and analytics services, one new notice, and the official site button. No other repository changes.
- **Analytics**: `account.load_failed` measures how often the notice is shown and whether the fan gets past it. The others change no screen and need no event.
- **Other changes**: `prepare-fan-web-for-public-launch` and `offer-quests-on-the-timetable` edit other requirements of the same specs.
