# `lib/utils`

[← lib](../README.md)

Specialized, topic-specific utility modules (as opposed to the general
helpers in [`lib/utils.ts`](../utils.md)).

## Files

| File | Purpose |
|---|---|
| [navigation.md](navigation.md) | Back-navigation helpers: record where each screen was opened from and return there |
| [lottery.md](lottery.md) | Filename convention & parsing for lottery photos in the storage bucket |
| [upload-lottery-photo.md](upload-lottery-photo.md) | Chunked lottery-photo upload straight over the Appwrite REST endpoint |
| [histogram.md](histogram.md) | Groups entered numbers into histogram columns |
| [lottery-table-rules.md](lottery-table-rules.md) | Special drawing rules for certain tables |
| [lottery-draw.md](lottery-draw.md) | Pure weighted-draw algorithm for options lotteries |
| [options-lottery.md](options-lottery.md) | Raw-row ↔ derived-shape conversion and lookups for options lotteries |
| [message-of-the-day.md](message-of-the-day.md) | Which message of the day counts and whether it has expired |
| [placements.md](placements.md) | Validation of placements and computation of tournament points/team rankings |
| [player-drawings.md](player-drawings.md) | What was drawn for a player in one game |
| [player-results.md](player-results.md) | One player's table, place, score and points in one game |
| [result-questions.md](result-questions.md) | Parsing/validation of additional result questions and answers |
| [result-question-stats.md](result-question-stats.md) | Summaries and JSON/CSV export of those answers |
| [result-window.md](result-window.md) | Whether a game currently accepts results from players |
| [save-text-file.md](save-text-file.md) | Download/share a generated text file on every platform |
| [scheduled-games.md](scheduled-games.md) | The games on the schedule and the link to their settings |
| [signature-file.md](signature-file.md) | Build an uploadable SVG signature file on every platform |
| [statistics.md](statistics.md) | Per-seat statistics across all results |
| [timerColors.md](timerColors.md) | Player-color palettes for the timer |
