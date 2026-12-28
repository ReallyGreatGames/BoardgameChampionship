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
