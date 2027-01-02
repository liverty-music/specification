# Spec Delta

## ADDED Requirements

### Requirement: For the tier list onboarding story the first guide names the tier list

For a fan whose onboarding story is the tier list (stories/recommend-liverty-music-to-a-friend "A friend from a tier list makes one first"), the bubble field's guide moment SHALL show, instead of its usual line, 「あなただけの遠征 Tier 表を作ろう！まずはフォロー！」 (EN "Make your own travel tier list! Follow artists first!"). Everything else of the moment stays as "The bubble field's guide moment" states.

#### Scenario: A friend from a shared tier list opens Discovery
- **WHEN** a new guest who arrived with `utm_source=share` and `utm_campaign=tier` taps `[Get Started]`, and the first artist name appears on Discovery
- **THEN** the guide moment shows 「あなただけの遠征 Tier 表を作ろう！まずはフォロー！」 on the tutorial screen

#### Scenario: A visitor from a shared Timetable image
- **WHEN** a new guest who arrived with `utm_campaign=timetable` opens Discovery and the first artist name appears
- **THEN** the guide moment shows its usual line
