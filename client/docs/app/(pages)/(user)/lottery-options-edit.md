# `app/(pages)/(user)/lottery-options-edit.tsx`

[← app](../../README.md)

## Route

`/lottery-options-edit?gameId=...&instanceId=...&draft=...&from=...`
(`instanceId` omitted = create mode)

## Purpose

Admin-only screen for creating and managing an options lottery, split into tabs
so that each task fits on one page:

| Tab | Content |
|---|---|
| Settings | Name, pulls per table, "same result for all tables", delete the lottery |
| Options | [`OptionsEditor`](../../../lib/components/lottery/OptionsEditor.md) |
| Table rules | [`TableRulesEditor`](../../../lib/components/lottery/TableRulesEditor.md) |
| Draw | [`DrawTab`](../../../lib/components/lottery/DrawTab.md) |

An existing lottery opens on "Draw", which is what is needed during the event.
A new one opens on "Settings"; its "Draw" tab is locked until it is saved, and
opens by itself after that.

## Exports

| Export | Signature | Purpose |
| --- | --- | --- |
| `LotteryOptionsEditScreen` (default) | `(): JSX.Element \| null` | Screen component for `/lottery-options-edit?gameId=...&instanceId=...&draft=...`. Resolves the existing instance (if any) and this game's table numbers, gates on admin status, then renders `LotteryOptionsEditForm` keyed to force a remount on each logically distinct visit. |

### Internal: `tabForError(code: string): EditorTab`

The tab on which a validation error can be fixed.

### Internal: `LotteryOptionsEditForm(props): JSX.Element`

Header, [`TabBar`](../../../lib/components/ui/TabBar.md), the open tab, and the save bar. All edits live here, so switching tabs loses nothing.

| Prop | Type | Meaning |
| --- | --- | --- |
| `gameId` | `string` | Game this instance belongs (or will belong) to. |
| `draft` | `string \| undefined` | Fresh id minted by `lottery-add.tsx` for a new-instance attempt; preserved through the create→edit-mode redirect. |
| `from` | `string \| undefined` | Where "back" should return to, forwarded from whichever screen navigated here (see "How it works" on [`lottery-add.tsx`](lottery-add.md#why-from-exists)); carried through the create→edit-mode redirect alongside `draft`. |
| `instance` | `OptionsLottery \| null` | The parsed existing instance being edited, or `null` in create mode. |
| `tableNumbers` | `number[]` | Every table number for this game, used for the draw, the table pickers, and to disable Pull when there are no tables yet. |
| `colors` | `ReturnType<typeof useTheme>["colors"]` | Current theme colors. |
| `styles` | `ReturnType<typeof makeStyles>` | Shared stylesheet. |
| `backToLottery` | `() => void` | Pops the recorded origin via [`goBackTo`](../../../lib/utils/navigation.md), falling back to the `from` query param and then the lottery list; used by the back button and after a successful delete. The non-admin bounce returns expo-router's `<Redirect>` instead, since a render-phase redirect must not consume a back-history entry. |

### `removeOption(id: string): Promise<void>`

If editing an existing `instance` and `actions.canRemoveOption(instance, id)` is false (the option is still referenced by a saved result), shows a blocking explanatory dialog and leaves `options` unchanged; otherwise removes the row with that `id` from `options`.

### `handleSave(): Promise<void>`

No-ops if `validationError` is set. Otherwise builds a `LotteryConfigInput` (`{ name, pullsPerTable: pullsPerTableNumber, sameForAllTables, options, tableRules }`) and either calls `actions.update(instance, config)` (editing) or `actions.create(gameId, config)` (creating); on successful create, replaces the route to the same screen with the new `instanceId` attached (keeping `draft` so the form doesn't remount — see "How it works").

### `handleDelete(): Promise<void>`

No-ops if there's no `instance`. Calls `actions.remove(instance, ...)` with a translated destructive confirm dialog; if it resolves truthy, calls `backToLottery()`.

### `makeStyles(colors: ReturnType<typeof useTheme>["colors"]): StyleSheet`

Builds all form/card/button styles from theme colors; memoized via `useMemo` on `colors`.

## How it works

- Not admin → `<Redirect>` to the game's drawings.
- `isSaved` compares every field with the saved instance. While it is `false`,
  a save bar stays at the bottom of all tabs and pulling is disabled.
- If the form can't be saved, the save bar shows why; pressing the message
  opens the tab where it can be fixed, which also carries a red dot.
- Removing an option also removes it from the table rules. It is blocked with
  a dialog while a result still uses the option.
- The first save calls `actions.create` and then `router.replace`s to the same
  route with the new `instanceId`, so no create-mode entry stays in the history.
- The full-screen results ([`lottery-results.tsx`](lottery-results.md)) belong
  to the game, not to this lottery, so they get no `instanceId`.

### `key={draft ?? instanceId ?? "new"}` remount strategy

`LotteryOptionsEditForm` is deliberately remounted (all local form state reset) whenever the visit is logically different: a different existing `instanceId`, or a fresh create attempt (`draft` is a new id minted by `lottery-add.tsx` on every tap of the "Options" tile, so two separate create attempts never collide even though both lack an `instanceId`). Crucially, `draft` (and `from`, URL-encoded) is carried through the create→edit-mode redirect in `handleSave` (`&draft=${draft}&instanceId=${created.$id}&from=...`), so the key stays the same across that transition and the form does *not* remount — preserving whatever the admin just saved instead of discarding it back to a blank/seeded state, while `backToLottery()` still knows where to return to afterward.

## Related

- [`lib/hooks/useOptionsLotteryActions.ts`](../../../lib/hooks/useOptionsLotteryActions.md)
- [`lib/utils/lottery-draw.ts`](../../../lib/utils/lottery-draw.md), [`options-lottery.ts`](../../../lib/utils/options-lottery.md)
- [`lottery.tsx`](lottery.md), [`lottery-add.tsx`](lottery-add.md), [`lottery-results.tsx`](lottery-results.md)
