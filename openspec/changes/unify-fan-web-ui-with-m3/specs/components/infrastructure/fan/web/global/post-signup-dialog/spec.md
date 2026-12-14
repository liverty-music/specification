## MODIFIED Requirements

### Requirement: Install step asks for one thing

The install step SHALL be shown only when the browser can install the app and the app is not installed. It SHALL say what the fan gains, not name the task: the app icon, the title 「ワンタップでタイムテーブルへ」, the body 「ホーム画面に置いておけば、アプリのようにすぐ開けます。」, the primary action 「ホーム画面に置く」 and the text action 「あとで」. 「ホーム画面に置く」 SHALL install as home-screen-install "Installing by platform" describes: it opens the browser's own install prompt when the browser has offered one, and otherwise closes the dialog and opens the 開演準備 guide. If the browser's own install prompt becomes available while the step is open, 「ホーム画面に置く」 SHALL open it from then on.

#### Scenario: Browser offers an install prompt

- **WHEN** the install step is shown and the browser offers its own install prompt
- **AND** the fan taps 「ホーム画面に置く」
- **THEN** the browser's install prompt SHALL open
- **AND** the dialog SHALL close after the prompt is answered

#### Scenario: No install prompt available

- **WHEN** the install step is shown and the browser offers no install prompt
- **AND** the fan taps 「ホーム画面に置く」
- **THEN** the dialog SHALL close and the 開演準備 guide SHALL open at its first step

#### Scenario: App already installed

- **WHEN** the dialog runs and the app is already installed
- **THEN** the install step SHALL NOT be shown

### Requirement: iOS and iPadOS show the add-to-home-screen steps instead

On iOS and iPadOS when the app is not installed, the dialog SHALL show a single step instead of both steps, because notifications there work only for an app added to the home screen. The step SHALL show the title 「新着ライブをいち早くお知らせ」, the body 「iPhone では、ホーム画面に追加すると通知を受け取れます。」, the primary action 「ホーム画面に追加」 and the text action 「あとで」. 「ホーム画面に追加」 SHALL close the dialog and open the 開演準備 guide (home-screen-install), which walks the fan through the steps done in the browser. It SHALL NOT show a 「通知をオンにする」 action.

#### Scenario: iPhone without the app installed

- **WHEN** the dialog opens on an iPhone in Safari and the app is not on the home screen
- **THEN** the dialog SHALL show the title, the body, 「ホーム画面に追加」 and 「あとで」
- **AND** no 「通知をオンにする」 action SHALL be shown
- **AND** tapping 「ホーム画面に追加」 SHALL close the dialog and open the 開演準備 guide

#### Scenario: iPhone with the app installed

- **WHEN** the dialog opens in the app launched from the iPhone home screen
- **THEN** the dialog SHALL show the notification step as on other platforms
