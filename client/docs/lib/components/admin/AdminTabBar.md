# `lib/components/admin/AdminTabBar.tsx`

[← lib/components/admin](README.md)

## Purpose

Two-level navigation of the admin dashboard: four main tabs by task, and the
views of the open one below.

| Main tab | Views |
|---|---|
| Results | Tables (`results`), Rankings, Statistics |
| Schedule | `schedule` |
| Message | `message` |
| Setup | Games, Tournament (`tournamentSettings`), Import |

## Exports

| Export | Signature | Purpose |
|---|---|---|
| `AdminTab` | `"results" \| "rankings" \| "statistics" \| "schedule" \| "message" \| "games" \| "tournamentSettings" \| "import"` | Key of a view; the value of the dashboard's `tab` URL parameter |
| `parseAdminTab` | `(value: string \| undefined): AdminTab` | The view for a URL value; unknown or missing values give `"results"` |
| `AdminTabBar` | `(props: Props): JSX.Element` | The navigation itself |

### Props

| Prop | Type | Meaning |
|---|---|---|
| `active` | `AdminTab` | The open view; its main tab is derived from it |
| `onChange` | `(tab: AdminTab) => void` | A view was pressed. A main tab opens its first view |
| `locked` | `boolean` | Disables all switching and greys out everything but the open view |

## How it works

Only views are addressable, main tabs just group them, so links such as
[`gameSettingsHref`](../../utils/scheduled-games.md) don't depend on the
grouping. The second row is left out for main tabs with a single view. Below
`ui.breakpointTablet` the main tabs share the full width with the icon above
the label, so all four fit on a phone without scrolling.

## Used by

- [`app/(pages)/(admin)/admin/index.tsx`](../../../app/(pages)/(admin)/admin/index.md)
