## Context

See proposal.md for why. The sources were read on 2027-01-01 and 2027-01-02; no lawyer has reviewed the conclusions.

| Fact | Source |
|---|---|
| The contract party for PostHog Cloud, the EU one included, is PostHog, Inc., San Francisco | [PostHog's DPA](https://posthog.com/dpa), parties and Annex I; [terms](https://posthog.com/terms) |
| EU Cloud data is stored with Amazon Web Services in Germany | [subprocessors](https://posthog.com/subprocessors) |
| PostHog processes the data "outside of the Protected Area including in the US and elsewhere" | DPA 10.2 |
| The DPA binds only once it is generated in the app and signed. Every plan can do so, and PostHog has signed it beforehand | DPA page, introduction |
| PostHog may use customer content for its own product and model development, aggregated or de-identified, until the customer opts out in the settings | terms 5.1 |
| A transfer to a foreign recipient needs the person's consent, unless the country is designated or the recipient keeps measures equivalent to the Act | 個人情報保護法 第28条 |
| The Act asks for no consent to use one's own records for a published purpose | 個人情報保護法 第18条, 第21条 |

## Goals / Non-Goals

**Goals:**

- Every sentence about analytics that a fan can read is true.
- The transfer to PostHog has a basis that holds before the words say so.

**Non-Goals:**

- Stopping the backend's events for a fan who turned the setting off. The owner decided to keep them.
- A consent gate, or any change of the defaults.
- The transfers to Resend, Stripe and Google, which were not examined here.

## Decisions

### The basis is a contract, not consent

Consent under 第28条 would need a screen that every guest and fan answers before the first event, with information about the United States' legal system, and no analytics for anyone who declines. A contract that holds the recipient to equivalent measures asks nothing of the fan. PostHog's Data Processing Agreement is such a contract: it binds PostHog, Inc. to security measures, confidentiality, notice of a breach, subprocessors, deletion and audits.

It also leaves duties with us (第28条第3項): check once a year that PostHog keeps the measures and that no law of the recipient's country gets in the way, and tell a fan about the measures on request. The yearly check is an issue, not a task.

### An individual signs under their own name

Liverty Music is not incorporated. `pannpers.dev` is a trade name, which cannot be a party to a contract: the party is the individual behind it. PostHog's terms define the customer as "you and any entity that you represent", and the DPA asks for a company name, an address, and a representative's name and title. Nothing read there excludes an individual. The form is filled in with the individual's name together with the trade name as the company name. Whether the form accepts this is known only once it is tried.

After incorporation the company is a new party. It signs its own agreement, because PostHog's terms allow an assignment only with the other party's consent.

Neither the name nor the address is written into a repository. `docs/analytics/posthog-project-setup.md` records only that the agreement is signed, and when.

### PostHog's own use of the data is turned off

The Privacy Policy says that PostHog handles the data only on our behalf. The terms let PostHog also use it for its own products and models until the customer opts out. The owner turns this off, so the sentence is true. The setting applies from then on, not to the past.

### The words

| Place | Japanese |
|---|---|
| Settings, label | 画面の利用状況を共有する |
| Settings, last paragraph of the description | オフにすると、見た画面や操作の記録を送らなくなります。アカウントの作成、ログイン、フォロー、購入など、サービスに保存される記録は、オフでも改善のための分析に使います。エラーの情報もオフでも送りますが、アカウントや直前の操作の情報は付けません。 |
| Consent notice, introduction | アプリをもっと良くするために、利用状況の分析を最初からオンにしています。ログインしている間は、アカウントに紐づけて記録します。見た画面や操作の記録は、設定からいつでもオフにできます。 |
| Consent notice, recipient | label: PostHog に分析を委託しています. Text: 利用データは、米国の PostHog, Inc. に分析を委託し、EU (ドイツ) のデータセンターに保存します。米国などで取り扱われることもあります。 |
| Consent notice, opt-out | label: 画面の記録はいつでもオフ、販売はしません. Text: 氏名・連絡先・要配慮情報は分析に使わず、データを販売することもありません。「画面の利用状況を共有する」と「画面操作ログを共有する」は、設定でいつでもオフにできます。 |
| Privacy Policy 2 and 5 | 2 adds that the analytics data includes records of creating an account, signing in, follows, ticket journeys, notification settings, lottery results, purchases, admissions and plans: every backend event about a fan in `docs/analytics/event-catalog.md`. 5 stays as it is: it lists what the device sends directly to others, and its PostHog row already names only the data recorded in cookies and localStorage and the error reports |
| Privacy Policy 4 | PostHog（プロダクト分析およびエラー情報の収集）。米国の PostHog, Inc. が運営します。 |
| Privacy Policy 6, recipient and basis | 本サービスは、利用状況の分析データおよびエラー情報を、米国の PostHog, Inc. に移転します。データは EU (ドイツ) のデータセンターに保存され、米国その他の国で取り扱われることがあります。PostHog, Inc. は当方の委託先として、当方の指示に基づきこのデータを取り扱います。当方は、個人情報保護法第28条に基づき、同法が求める措置に相当する措置を PostHog, Inc. が継続して講じることを契約で定めています。この措置の内容は、お問い合わせいただいた場合に遅滞なくお知らせします。 |
| Privacy Policy 6, data | The records taken on the device, the records the service keeps with the user id, and the error reports. The screens never recorded also name 公式リセール申込 |
| Privacy Policy 7 | Heading 利用状況の分析の停止. 設定画面の「画面の利用状況を共有する」をオフにすると、見た画面や操作の記録の送信を停止します。アカウントの作成、ログイン、フォロー、チケット状況、通知の設定、抽選の結果、購入、入場、プランの記録は、本サービスの提供のために保存するものであり、オフの間も本サービスの改善のための分析に利用します。The sentences on error reports and recordings stay, with the toggle's new name. |

The label says 画面 because the setting governs what happens on the screen. English follows the same meaning, with the label "Share screen usage".

Section 7 no longer says 同意の撤回: the basis was never consent, and a fan who reads it would expect every use to end.

### The release waits for the agreement, and needs no preview

The new words claim a contract, so the release comes after the owner signed it. They change no layout or flow, and component tests check them in both languages, so the release goes straight to production.

## Risks / Trade-offs

- [PostHog's form refuses an individual] → write to `privacy@posthog.com`, the contact the DPA names. Until an agreement exists the frontend release stays held, and the basis is decided again with the owner.
- [A fan reads the old promise and expects that nothing is sent] → two people besides the owner have an account. The owner tells them directly.
- [The longer description makes Settings harder to read] → it stays behind the row's existing disclosure. It is looked at on a 360 px wide screen.

## Migration Plan

1. The owner signs the agreement and turns off PostHog's own use.
2. specification documents, then the frontend release. The backend test can merge at any time.
3. Rollback is a release of the previous words.
