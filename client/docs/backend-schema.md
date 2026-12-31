# Appwrite schema changes

[← docs](README.md)

The Appwrite schema isn't stored in this repository. This file lists the
changes the client needs that have to be made by hand in the Appwrite
console, in the database from `EXPO_PUBLIC_APPWRITE_DATABASE_ID`. Make them
**before** releasing a client that uses the feature.

## Message of the day (#85)

New table with the id `message_of_the_day`:

| Column | Type | Size | Required | Default |
|---|---|---|---|---|
| `text` | string | 2500 | yes | – |
| `publishedAt` | datetime | – | yes | – |
| `expiresAt` | datetime | – | no | null |

- **Permissions:** the same as on the `schedule` table: everyone who can read
  the schedule can read it, only admins can create, update and delete. Read
  access is also what lets players receive the message in realtime.
- **Indexes:** none.
- The table holds at most one row, with the id `current`, created by the app.
- `text` contains both languages as JSON (see `writeLocalizedText` in
  `lib/i18n/content.ts`), which is why it is larger than the 500 characters
  per language the form allows.

Without the table the app keeps working: no banner is shown, and publishing
reports an error.

## Additional result statistics (#84)

| Table | New column | Type | Size | Required | Default |
|---|---|---|---|---|---|
| `games` | `resultQuestions` | string | 20000 | no | null |
| `results` | `statistics` | string | 20000 | no | null |

- **Permissions:** unchanged. Admins need update access to `games`, which the
  timer settings already require.
- `games.resultQuestions` is a JSON array of
  [`ResultQuestion`](lib/models/result-question.md).
- `results.statistics` is a JSON object from question id to a list of answers:
  one entry for a question asked per table, four (in seat order) for one
  asked per player. Unanswered is `null`. Example:
  `{"66f…a1":[true],"66f…b2":["Red","Blue",null,"Green"]}`

Create **both** columns before setting up the first question. Appwrite rejects
a write that contains an unknown column, so with only `resultQuestions` in
place, tables of a game with questions couldn't save their results. Games
without questions never send `statistics` and are unaffected.

## Table rules for drawings (#87)

| Table | New column | Type | Size | Required | Default |
|---|---|---|---|---|---|
| `options-lotteries` | `tableRulesJson` | string | 20000 | no | null |

- **Permissions:** unchanged.
- A JSON array of [`LotteryTableRule`](lib/models/options-lottery.md).

Without the column, saving a drawing that has table rules fails. Drawings
without rules never send it and are unaffected.
