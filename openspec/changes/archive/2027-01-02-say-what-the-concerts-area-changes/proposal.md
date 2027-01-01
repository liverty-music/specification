## Why

Settings and Discovery's Concerts view open the same sheet to choose an area, with the same title and the same line: 「HOMEエリアを選択」 and 「住んでるエリアを教えてね！近くのライブを HOME に並べるよ」. In Settings that is true: the choice becomes the home area. In the Concerts view it is not: the choice only changes which concerts the view lists, is kept on the device and never becomes the home area. A fan who looks for concerts at a travel destination is told that their home area will change (frontend#1499).

The living spec asks for the wrong words: "The choices SHALL be titled `HOMEエリアを選択`", wherever they are shown.

## What Changes

- The sheet that the Concerts view opens has its own title and line, which say that the home area stays as it is. The owner approved the words on 2027-01-02:

  | | Japanese | English |
  |---|---|---|
  | Title | エリアを選ぶ | Choose an area |
  | Line | 選んだエリアの近くのライブを表示するよ。HOMEエリアはそのまま！ | See concerts near the area you choose. Your Home Area stays the same. |

- Settings keeps its words.
- In both places the line no longer touches the label 「主要都市」 below it: today nothing separates them.

No screen and no fan action is added, so no analytics event is needed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/home-area-selector`: the title and the line about the home area belong to Settings, where the choice becomes the home area.
- `components/infrastructure/fan/web/route/discovery`: a new requirement gives the words over the area choices of the Concerts view.

## Impact

- frontend: `home-area-sheet`, the two screens that open it, and the fan app's two translation files. It reaches production with a fan-web release.
- No change in backend, proto, cloud-provisioning or the database.
