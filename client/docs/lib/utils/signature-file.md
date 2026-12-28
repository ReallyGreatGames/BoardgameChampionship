# `lib/utils/signature-file.ts`

[← lib/utils](README.md)

## Purpose

Turns a drawn signature into a file object that can be uploaded on every
platform.

## Exports

### `createSignatureFile(svgContent: string, gameId: string | undefined, active: number)`

Builds `signature_<gameId>_<active>.svg` from the SVG markup in `svgContent`;
`active` is the index of the signing player.

- **Web:** returns a browser `File`.
- **Native:** writes the SVG to the cache directory and returns
  `{ name, type, size, uri, bytes }`. `bytes()` reads the file content, which
  Expo's fetch needs because it rejects URI-only form parts.

## How it works

The native branch uses `writeSync`: since Expo SDK 58 `File.write()` is async,
so `size` would be read before the content is on disk.

## Used by

- [`app/(pages)/(user)/signature.tsx`](../../app/(pages)/(user)/signature.md)
