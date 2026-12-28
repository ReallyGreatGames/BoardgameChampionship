# `lib/components/home`

[← lib/components](../README.md)

The participant start page ([`app/index.tsx`](../../../app/index.md)):
a branded hero, one main card (the running game, or the next one while nothing
is running), and the player's own score. The data comes from
[`useParticipantOverview`](../../hooks/useParticipantOverview.md), except for
`MessageBanner` and the embedded [`DrawingResults`](../game/DrawingResults.md),
which read their own stores.

## Files

| File | Purpose |
|---|---|
| [MatchFacts.md](MatchFacts.md) | Table number and round |
| [MessageBanner.md](MessageBanner.md) | The admins' message of the day |
| [NextGameCard.md](NextGameCard.md) | The next game, as the main card or a quiet one |
| [NowPlayingCard.md](NowPlayingCard.md) | The running match: table, time left, drawing results, seating, "open match" |
| [ParticipantHero.md](ParticipantHero.md) | Branded header: menu button, tournament logo, greeting, team |
| [PlayerGameList.md](PlayerGameList.md) | One row per game of the tournament with placement and points |
| [PlayerScoreSummary.md](PlayerScoreSummary.md) | Points and games played, expandable to the list of games |
| [ScheduleNote.md](ScheduleNote.md) | A break or other non-game item as plain text |
