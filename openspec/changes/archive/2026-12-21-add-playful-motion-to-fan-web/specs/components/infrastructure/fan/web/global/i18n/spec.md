## ADDED Requirements

### Requirement: Empty screens speak in the friend voice

The empty states of the Timetable, My Artists, Notifications and Discovery's Concerts view SHALL use these texts, in the short friend voice the app uses for guides and celebrations. The buttons and links of these empty states keep their labels, and the texts follow "Deprecated Colloquial Terms": an artist the fan follows is an アーティスト, never 推し.

| empty state | Japanese | English |
|---|---|---|
| Timetable, title | 新しいライブが見つかったら、すぐここに並べるね | New shows land here the moment we find them |
| Timetable, subtitle | フォローを増やすと、タイムテーブルがもっとにぎやかになるよ | Follow more artists and your timetable fills up |
| Timetable for a guest, title | タイムテーブル、準備中… | Your timetable is warming up… |
| Timetable for a guest, subtitle | 好きなアーティストをフォローすると、ここにライブが集まってくるよ | Follow your favourites and their shows gather here |
| My Artists, title | まだ誰もフォローしてないね | No one followed yet |
| My Artists, subtitle | 好きなアーティストを探して、ここに並べよう！ | Find your favourites and line them up here! |
| Notifications | まだ通知はないよ。新しいライブが見つかったらすぐ知らせるね | Nothing yet. We'll ping you the moment a new show turns up |
| Concerts view, title | このエリア・期間には、ライブが見つからなかった… | No shows in this area and period… |
| Concerts view, subtitle | 期間を広げるか、別のエリアで探してみて！ | Try a longer period or another area! |

#### Scenario: Empty My Artists in Japanese
- **WHEN** a fan who follows no artist opens My Artists in Japanese
- **THEN** the empty state reads 「まだ誰もフォローしてないね」 and 「好きなアーティストを探して、ここに並べよう！」, with its button unchanged

#### Scenario: Empty notifications in English
- **WHEN** a fan with no notifications opens Notifications in English
- **THEN** it reads "Nothing yet. We'll ping you the moment a new show turns up"
