# `app/(pages)/(admin)/admin/index.tsx`

[← app](../../../README.md)

## Route

`/admin` — the admin dashboard.

## Purpose

Hosts the eight admin surfaces: results, rankings,
statistics, schedule, games, message of the day, tournament settings (+ feature flags), and data import.

## Exports

| Export | Signature | Purpose |
| --- | --- | --- |
| `AdminDashboard` (default) | `(): JSX.Element` | Screen component for `/admin`. Wraps `AdminDashboardContent` in `ImportActivityProvider` so import/delete activity state is available to both the tab bar and the import tab. |

### Internal: `AdminDashboardContent(): JSX.Element`

Renders [`AdminTabBar`](../../../../lib/components/admin/AdminTabBar.md) and the active tab's content. Derives `activeTab: AdminTab` from the `tab` URL parameter (default `"results"`) and reads `busy` from `useImportActivity()` to disable switching to any tab other than the currently-active one while an import/delete run is in progress.

### `makeStyles(colors: ReturnType<typeof useTheme>["colors"]): StyleSheet`

Builds all dashboard styles (content area, settings scroll section) from theme colors; memoized via `useMemo` on `colors`.

## How it works

Wraps its content in
[`ImportActivityProvider`](../../../../lib/components/admin/ImportActivityContext.md)
so the tab bar can be locked (`locked={busy}`) and nobody switches *away*
from the import tab while an import/delete run is active —
the same guard the import tab's own internal sub-tab switcher uses.

The open tab, the selected game and where its settings were opened from are
URL parameters (`tab`, `gameId`, `from`), not state. That lets other screens
link to a game's settings and lets the rules and drawing screens return to
them.

| Function | Signature | Behavior |
| --- | --- | --- |
| `showTab` | `(key: AdminTab): void` | Switches tabs and clears the game |
| `openGameSettings` | `(id: string, origin?: AdminTab): void` | Opens a game in the games tab; `origin` is the tab "back" returns to |
| `leaveGameSettings` | `(): void` | Goes to `from`: a route via `goBackTo`, a tab key by switching tabs (statistics keeps the game selected), otherwise the games list |

Each tab is a plain conditional render (`{activeTab === "..." && <Tab
/>}`) — inactive tabs unmount entirely rather than staying mounted-but-hidden.

## Renders

- [`AdminTabBar`](../../../../lib/components/admin/AdminTabBar.md)
- [`ResultsAdminTab`](../../../../lib/components/results/ResultsAdminTab.md)
- [`RankingsTab`](../../../../lib/components/admin/RankingsTab.md)
- [`StatisticsTab`](../../../../lib/components/admin/StatisticsTab.md)
- [`ScheduleList`](../../../../lib/components/schedule/Schedule.md)
- [`GamesTab`](../../../../lib/components/admin/GamesTab.md)
- [`MessageTab`](../../../../lib/components/admin/MessageTab.md)
- [`TournamentSettings`](../../../../lib/components/admin/TournamentSettings.md) + [`FeatureFlags`](../../../../lib/components/admin/FeatureFlags.md)
- [`ImportTab`](../../../../lib/components/admin/ImportTab.md)

## Related

- [`app/(pages)/(admin)/admin/_layout.tsx`](_layout.md) — the route guard above this screen
