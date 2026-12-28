# `lib/utils/save-text-file.ts`

[← lib/utils](README.md)

## Purpose

Hands a generated text file to the user on every platform.

## Exports

### `saveTextFile(name: string, content: string, mimeType: string): Promise<void>`

- **Web:** browser download.
- **iOS:** writes to the cache directory and opens the share sheet.
- **Android:** lets the user pick a folder and creates the file there. React
  Native's `Share` can't share files on Android, and the folder picker avoids
  an extra dependency. Cancelling the picker resolves silently.

Files are written with `writeSync`: since Expo SDK 58 `File.write()` is async,
and the share sheet must not open before the content is on disk.

Rejects if the file can't be written.

## Used by

- [`lib/components/statistics/QuestionStatistics.tsx`](../components/statistics/QuestionStatistics.md)
