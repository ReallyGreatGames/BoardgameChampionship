# `lib/components/ui/Button.tsx`

[← lib/components/ui](README.md)

## Purpose

The app's standard pressable button: five variants, an optional leading
icon, and a loading state that swaps the content for a spinner.

## Exports

| Export | Signature | Purpose |
|---|---|---|
| `Button` | `(props: Props): JSX` | Renders a themed `Pressable` with icon + label (or a spinner while loading). |

### Props

| Property | Type | Meaning |
|---|---|---|
| `label` | `string` | Button text. |
| `onPress` | `() => void` | Press handler; not called while `disabled` or `loading`. |
| `variant` | `"primary" \| "secondary" \| "ghost" \| "danger" \| "success"?` | Visual weight — filled accent, outlined surface, transparent, filled error, or filled `colors.success`. Defaults to `primary`. |
| `icon` | `Ionicons` glyph name (optional) | Icon rendered next to the label, in the label's color. |
| `iconPosition` | `"left" \| "right"?` | Which side of the label the icon sits on. Defaults to `"left"`; the welcome screen's "Zum Login" button uses `"right"`. |
| `disabled` | `boolean?` | Blocks presses and dims the button. Defaults to `false`. |
| `loading` | `boolean?` | Blocks presses and replaces icon+label with an `ActivityIndicator`. Defaults to `false`. |
| `style` | `StyleProp<ViewStyle>?` | Extra style merged last onto the container (e.g. `flex: 1` in a button row). |

### `makeStyles(colors: ReturnType<typeof useTheme>["colors"]): StyleSheet`

Builds the base button style plus one style per variant from theme colors;
memoized via `useMemo` on `colors`.

## How it works

The foreground color is derived from the variant (`onAccent` on the three
filled variants — `primary`, `danger`, `success` — `text` on the two flat
ones) and passed to the icon, the label, and the spinner alike, so all
three stay legible on whichever background the variant paints.

`minHeight: 44` keeps every button at the platform minimum touch target
regardless of label length, and `accessibilityState` reports the disabled
and busy flags so screen readers announce a loading button as busy rather
than as an ordinary button that does nothing.

## Used by

- [`lib/components/lottery/DrawTab.tsx`](../lottery/DrawTab.md), [`OptionsEditor.tsx`](../lottery/OptionsEditor.md), [`lottery-options-edit.tsx`](../../../app/(pages)/(user)/lottery-options-edit.md)
- [`lib/components/timer/TimerMenu.tsx`](../timer/TimerMenu.md) — including the `success` variant for an acknowledged table bell
- [`lib/components/results/PlayerResultsSheet.tsx`](../results/PlayerResultsSheet.md)
- [`lib/components/home/NowPlayingCard.tsx`](../home/NowPlayingCard.md), [`NextGameCard.tsx`](../home/NextGameCard.md)
- [`app/(pages)/(user)/signature.tsx`](../../../app/(pages)/(user)/signature.md) — Clear/Confirm actions
- [`lib/components/onboarding/WelcomeScreen.tsx`](../onboarding/WelcomeScreen.md) — "Zum Login" with trailing arrow
- [`app/(pages)/login.tsx`](../../../app/(pages)/login.md) — full-width submit with `loading`
