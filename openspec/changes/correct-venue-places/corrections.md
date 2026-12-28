# Corrections of the stored places

The rows the data migration of task 2.1 writes, as read from production on 2026-12-28. "Now" says in our own words what the stored place is; its name in the map catalog is not copied here, because the catalog's terms allow only the place id to be stored. "Evidence" is the page the concert was listed on, or a page that gives the hall's address.

## 1. Fifteen Venues get the right place

No Venue holds any of the new place ids.

| Venue | listed venue name | admin area | now | wrong place id (guard) | right place id | evidence |
|---|---|---|---|---|---|---|
| `01a2697b-810a-759f-b5b3-0b8794e60ee8` | 郡山#9 | JP-07 | a prefectural road | `EjZGdWt1c2hpbWEgUHJlZmVjdHVyYWwgUmQgOSwgS29yaXlhbWEsIEZ1a3VzaGltYSwgSmFwYW4iLiosChQKEgkz-wplugcgYBEmtSntzyq98RIUChIJk6rAHJkNIGARyzbbcxSRTrI` | [`ChIJH-nQ-YZsIGARI5Q9COSqzYI`](https://www.google.com/maps/place/?q=place_id:ChIJH-nQ-YZsIGARI5Q9COSqzYI) | <https://coldrain.jp/blogs/live>, 2027-04-06 |
| `01a21dbb-1293-7895-9100-e0a84d3595fc` | 名古屋CENTRAL | JP-23 | another building, in 名駅 | `ChIJr6S4_fx3A2ARwZ1YOhF9p54` | [`ChIJSdJNa9BwA2ARb0-9rQfllXw`](https://www.google.com/maps/place/?q=place_id:ChIJSdJNa9BwA2ARb0-9rQfllXw) | <https://eplus.jp/sf/venue/4602360>, 2026-12-09 |
| `01a0610f-df87-74b7-9841-ae4989cdb090` | ell.FITS ALL | JP-23 | the sister hall at the same address | `ChIJvVlMDjJ3A2ARM6GqVrLXltQ` | [`ChIJtaGzCDJ3A2ARKJElptGUIvw`](https://www.google.com/maps/place/?q=place_id:ChIJtaGzCDJ3A2ARKJElptGUIvw) | no Event; same address as the sister hall |
| `01a21dce-7589-7d46-99af-0256f12100eb` | The Eastern | US-GA | the whole state of Georgia | `ChIJV4FfHcU28YgR5xBP7BC8hGY` | [`ChIJxfws_-sD9YgRrGnn8JpQUx8`](https://www.google.com/maps/place/?q=place_id:ChIJxfws_-sD9YgRrGnn8JpQUx8) | <https://clutchmerch.com/pages/tour-dates>, 2027-03-27 |
| `01a19676-1323-7d1a-8dff-645efa85e094` | United Heritage Hall | US-TX | another building, in Round Rock | `ChIJDava6GbQRIYRaJMFzq7WMhE` | [`ChIJ3UlIJwC1RIYRjMAUF-Ye0tQ`](https://www.google.com/maps/place/?q=place_id:ChIJ3UlIJwC1RIYRjMAUF-Ye0tQ) | <https://chakakhan.com/events/>, 2027-04-23 |
| `01a05c58-51db-7df4-aeb4-e5190beb558b` | Veikkaus | FI-18 | the office of the company that sponsors the arena | `ChIJz55PVOL2jUYR1_apPrVdB0U` | [`ChIJg5r-l2AIkkYRLhSXDgAB59A`](https://www.google.com/maps/place/?q=place_id:ChIJg5r-l2AIkkYRLhSXDgAB59A) | <https://veikkausarena.fi>, 2027-06-01 |
| `01a19684-7ef0-75bf-ad01-0e77db439546` | La Clef | FR-IDF | a hotel in Paris | `ChIJzaSeByVu5kcRtL4twIpmyvs` | [`ChIJ41S1GwCJ5kcRBFfCYSu8mb8`](https://www.google.com/maps/place/?q=place_id:ChIJ41S1GwCJ5kcRBFfCYSu8mb8) | <https://gogopenguin.co.uk/>, 2026-11-18 |
| `01a19684-8218-727b-bef4-2571e8d2728c` | Salle La Source | FR-ARA | a waterfall in another region | `ChIJL8dqTW-BshIRVi5H2fAWFE4` | [`ChIJZa35NDoj90cR0qW3-nQV4LA`](https://www.google.com/maps/place/?q=place_id:ChIJZa35NDoj90cR0qW3-nQV4LA) | <https://gogopenguin.co.uk/>, 2026-11-24 |
| `01a11b3d-65eb-7134-ae96-c3467164e005` | La Cabane | FR-OCC | a restaurant with the same name | `ChIJDRXBzQ27rhIRaBZyKuiPs5c` | [`ChIJQaBtqti7rhIRBNpOPbd5qmU`](https://www.google.com/maps/place/?q=place_id:ChIJQaBtqti7rhIRBNpOPbd5qmU) | <https://ayronjonesmusic.com/>, 2027-03-14 |
| `01a21dbd-917a-79b3-8c2d-2df2c2b4d73e` | Gullivers | GB-ENG | a theme park in Warrington | `ChIJPUvIJgsCe0gRkHmPrE0LHnU` | [`ChIJmUsaLrmxe0gRORmvBLWiez8`](https://www.google.com/maps/place/?q=place_id:ChIJmUsaLrmxe0gRORmvBLWiez8) | <https://www.whoistml.com/>, 2027-02-09 |
| `01a2360d-2ea9-771c-afe3-f9c35dbcd90a` | Botaniska Trädgården | SE-C | the botanical garden of another city, Lund | `ChIJYzt4IcaXU0YRQ1SWh11S5M4` | [`ChIJt0BlOO7LX0YRKgXi-tjjBRg`](https://www.google.com/maps/place/?q=place_id:ChIJt0BlOO7LX0YRKgXi-tjjBRg) | <https://www.dankojones.com/tour>, 2027-07-02 |
| `01a10f5a-e5d9-70e9-bd79-2ae50b5c4331` | Macon Centreplex Convention Center | US-GA | the arena next to it, about 100 m away | `ChIJKSUTlWv-84gR0qKSzn2nRq8` | [`ChIJeSYJD2z-84gRun76kvy-tO0`](https://www.google.com/maps/place/?q=place_id:ChIJeSYJD2z-84gRun76kvy-tO0) | <https://thezappband.com>, 2026-12-31 |
| `01a05c52-3480-72fa-998f-e10b7bd6fcc4` | ソウル Seoul / Gonggam Centre | KR-11 | an unrelated arts centre | `ChIJV4ggIf-jfDUR7FH-8yJhrGs` | [`ChIJ_SpbwUCjfDURAJTn98dsoQA`](https://www.google.com/maps/place/?q=place_id:ChIJ_SpbwUCjfDURAJTn98dsoQA) | <https://popga.co.kr/popup/10710>, 2026-10-17 |
| `01a11b3f-3fff-7894-9591-7ad4f8aed9fb` | Pustervik | SE-O | the district around the hall | `ChIJY2LbvGnzT0YRP623HLnzIws` | [`ChIJmTp72GnzT0YRBd2ux6RULak`](https://www.google.com/maps/place/?q=place_id:ChIJmTp72GnzT0YRBd2ux6RULak) | <https://eaglesofdeathmetal.com/events/>, 2026-11-07 |
| `01a11b3f-455e-7e96-8135-b372439d117a` | New Century Hall | GB-ENG | the office building beside the hall, about 20 m away | `ChIJ-x2pksexe0gRH4j3oCiRLNc` | [`ChIJP1BhYgCxe0gRZ1jRxy_cUzE`](https://www.google.com/maps/place/?q=place_id:ChIJP1BhYgCxe0gRZ1jRxy_cUzE) | <https://eaglesofdeathmetal.com/events/>, 2026-11-17 |

## 2. Seven Venues are merged into the Venue that holds the right place

The Venue on the left is deleted. Its Events move to the Venue on the right, which keeps its own names and place and gets the deleted Venue's listed venue name among its other listed venue names.

| deleted Venue | listed venue name | admin area | now | wrong place id (guard) | surviving Venue | its listed venue name | Events moved |
|---|---|---|---|---|---|---|---|
| `01a10f24-d4d4-70f2-9f97-5e98f76e7d56` | Terminal 5 | US-NY | a tram stop at an airport | `ChIJnxdugVhmwokR2jclWTQno-w` | `01a05c3a-8f08-7302-87e1-ba8c64955e54` | Terminal 5 (+ SPECIAL GUEST) New York, NY | 1 |
| `01a27e18-3825-7d00-bb13-f2112c093c6c` | Wind Creek Bethlehem | US-PA | a road | `ChIJsa80DDo-xIkRRFk7fKkYQT4` | `01a19677-20b7-7526-b1de-ea0ee682e983` | Wind Creek Event Center | 0 |
| `01a2697b-df95-7f7f-be16-4cbbad91af0f` | Epic | US-WI | the head office of a software company | `ChIJKw6Yd5O6B4gRUU4Czutfj7I` | `01a11b3e-4bc9-72e9-90de-52dd64d5aaa4` | EPIC Event Center | 0 |
| `01a25934-c9be-7525-8e99-afb131c9da27` | KINTEX Hall 10 | KR-41 | exhibition centre 1; Hall 10 is in centre 2, 0.6 km away | `ChIJXTXtKS6FfDURQLqnFYreUsA` | `019e3432-881a-73e9-a1b2-e8e8ee3c0598` | KINTEX Hall 9 | 1 |
| `019e3432-9187-7f1c-9568-68bd22c3ce7c` | 大和ハウス プレミストドーム | JP-01 | the observation deck of the dome | `ChIJvUBeQe8qC18RKJYu01hpijE` | `01a10f26-5653-7bd7-ae06-74413c3419f1` | Daiwa House Premist Dome (Sapporo Dome) | 2 |
| `01a05c45-d5bf-7393-be00-43354e96d31d` | エコパアリーナ | JP-22 | the park around the arena | `ChIJTdUP5m76GmARUZYVrelZQNU` | `01a05c68-0b7e-7273-aebd-3f11df68d763` | 静岡エコパアリーナ | 2 |
| `01a05c45-d4a4-7df0-a14d-21db926dcdb6` | クロコくんホール(旧日本ガイシホール) | JP-23 | a restaurant inside the hall | `ChIJkWJj_Yp7A2ARDCbVxIL-Xg4` | `019e3432-a719-7003-b98c-769452aeed4c` | 日本ガイシホール | 4 |

- Terminal 5: both Venues have the same concert (JPEGMAFIA, 2026-10-17). Event `01a10f24-d4da-753e-9f4a-87be0c61828c` is merged into the older Event `01a05c3a-8f0d-76c2-b1d7-f06b62dd9995`. No fan tracks either.
- Wind Creek Bethlehem: the ConcertCandidate `01a27e18-385a-7e4a-9358-1abea2049df3` (2027-01-16) carries the wrong place id and gets the surviving Venue's. The surviving Venue already has that concert, so an admin who approves the ConcertCandidate is shown the conflict.
- KINTEX Hall 10: the surviving Venue already has an Event listed as "KINTEX Hall 10". One place is one Venue (Venue, "place id"), so the halls of exhibition centre 2 share it.

## 3. One Event moves to another Venue

Event `01a21dce-8134-75d7-8cc2-9375cf51b612` (2027-03-24, listed as "House of Blues", US-TX, <https://clutchmerch.com/pages/tour-dates>) takes place in Dallas and moves from Venue `01a21dce-733c-7456-8099-bac034cc826c` to Venue `01a05c5c-6c94-7394-9e44-412650e79b7c` (The Cambridge Room at House Of Blues), which holds the Dallas building. The first Venue stays as it is: its place is the hall of the same name in Houston.

## 4. Twenty-four Venues lose their place

For the first 23 the source listed only a city, so no hall can be named. Their Events are all past. The place is the city itself or some building in it.

| Venue | listed venue name | admin area | wrong place id (guard) | last Event |
|---|---|---|---|---|
| `01a12522-26d2-7413-b2ec-a7dfdbe7060c` | Vienna, Austria | AT-9 | `ChIJn8o2UZ4HbUcRRluiUYrlwv0` | 2026-11-19 |
| `01a12522-2358-7fe1-b19f-28ff7b7ecec0` | Sofia, Bulgaria | BG-22 | `ChIJ9Xsxy4KGqkARYF6_aRKgAAQ` | 2026-11-15 |
| `01a12522-24c2-7428-8b5c-190399f2fdbb` | Prague, Czech Republic | CZ-10 | `ChIJi3lwCZyTC0cRIKgUZg-vAAE` | 2026-11-17 |
| `01a1a5ce-6c29-7076-bc08-84b6e6348c1a` | Berlin, Germany | DE-BE | `ChIJAVkDPzdOqEcRcDteW0YgIQQ` | none |
| `01a12522-1fb0-799a-a300-d1501c146059` | Helsinki, Finland | FI-18 | `ChIJkQYhlscLkkYRY_fiO4S9Ts0` | 2026-11-10 |
| `01a1a5ce-6b51-7a25-949f-9fc4a81df764` | London, United Kingdom | GB-ENG | `ChIJdd4hrwug2EcRmSrV3Vo6llI` | 2026-11-28 |
| `01a12522-21a4-7268-b19e-7b8668bad3f0` | Athens, Greece | GR-I | `ChIJ8UNwBh-9oRQR3Y1mdkU1Nic` | 2026-11-13 |
| `01a12522-25e3-7e18-a74f-fb8fa71c2ee6` | Sneek, Netherlands | NL-FR | `ChIJkfc5_7fxyEcRethraRFaI3U` | 2026-11-18 |
| `01a12522-27b3-773b-b4bc-d2328c94f034` | Hoofddorp, Netherlands | NL-NH | `ChIJDeaapa_nxUcRgz4JJwaDET8` | 2026-11-20 |
| `01a12522-1b22-7623-9385-efa2ff322425` | Kraków, Poland | PL-12 | `ChIJ0RhONcBEFkcRv4pHdrW2a7Q` | 2026-11-05 |
| `01a12522-20dd-7c1f-bfdb-74fd0fcdd068` | Bucharest, Romania | RO-B | `ChIJw3aJlSb_sUARM24B2-DNqIQ` | 2026-11-12 |
| `01a1967a-3874-7bc4-9ce7-e406591df57a` | Bucharest | RO-B | `ChIJT608vzr5sUARKKacfOMyBqw` | 2026-11-12 |
| `01a12522-2267-73d4-a296-8baf48ebb58e` | Oradea, Romania | RO-BH | `ChIJUyN2aONHRkcRRFNd1oakVRs` | 2026-11-14 |
| `01a1967a-3a60-799c-91ce-d5adba58271c` | Oradea | RO-BH | `ChIJxy-q7-dHRkcRvsnRtQ2HAFA` | 2026-11-14 |
| `01a12522-1c00-774d-bcd0-1599586d2224` | Luleå, Sweden | SE-BD | `ChIJZ7jo0hRjf0YRIIaM3gZFAwQ` | 2026-11-06 |
| `01a12522-1d62-7e6f-8eb8-a16c0ec7dd88` | Gothenburg, Sweden – Early Show | SE-O | `ChIJH8xmMXbzT0YRvp1ld9EKypw` | 2026-11-07 |
| `01a12522-1eac-7aea-9d4d-95be231db8ee` | Gothenburg, Sweden – Late Show | SE-O | `ChIJ-R9TOnDzT0YRWZLrJw2C7_o` | 2026-11-07 |
| `01a1967a-36d0-75e1-a49d-63a58f0a8cd4` | Gothenburg | SE-O | `ChIJPwdslmeOT0YRQHwOKXiQAQQ` | 2026-11-07 |
| `01a12522-2873-7beb-8e77-ad2e00b708a4` | Karlstad, Sweden | SE-S | `ChIJ9ebr6NizXEYR3arESzNZgQs` | 2026-11-21 |
| `01a1967a-414d-78e9-93ae-108cd2c6d151` | Liverpool | GB-ENG | `ChIJrQ6lI0oge0gR4DNt7Z75DAQ` | 2026-11-22 |
| `01a273ec-cbb4-7930-9036-ea3d578adb90` | Arnhem | NL-GE | `ChIJcyKbzpG6x0cR18pz-eBaHBY` | 2026-12-23 |
| `019e5e72-d033-798a-9601-9c978b2434d3` | 石狩 | JP-01 | `ChIJs-YD4z5sC18RXjykGw8NQDQ` | none |
| `01a05c36-05b6-7e60-bb9c-634cbe52e96e` | 横浜 | JP-14 | `ChIJCWW2u-xbGGARAFQoYPaDlgY` | 2026-11-06 |
| `01a0610f-dca3-7e54-aa88-f346d8746d47` | REDSUN | JP-38 | `ChIJy_10uLc1-F8RuUXvnbQJODM` | none |

REDSUN is undecided: its place is in Ishikawa while the Venue is in Ehime, no hall of that name was found in Ehime, and it has no Event that could tell. A concert listed under the name later is staged for an admin.
