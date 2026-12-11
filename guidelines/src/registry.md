---
category: Colors
---

# Accent registry — which colour is which app's

`app-registry.js` is the single source of truth for which hue belongs to which app. This page is that file written out, so it can't disagree with it. To design for one of these apps, use its row: the accent is the only colour that differs between them. What the accent is for is in [accent](accent.md).

{{registry:table}}

- One row per app, and an app uses the row with its own key: a row is what the app looks like.
- iDroveWhere's row is the default accent in `tokens/colors.css`, so a page that sets no accent is drawn in its blue.
- Renamed keys that still work until 2.0: {{registry:aliases}}. `appFor(key)` returns an app's row by either name.

## What an app sets

An app pastes the block `accentCssFor("<key>")` prints, and sets nothing else. Neutrals, status colours and the data palette are the same in every app. For WashMyCar:

```css
{{registry:css:washmycar}}
```

- The last part is the app's high-contrast accent, used when the reader's system asks for more contrast: the fill darkens in light so a white label reaches 7:1, and lightens a little in dark. Paste all three parts. An app's block comes after the package's CSS, so one without the high-contrast part overrides the package's high-contrast accent with the normal one.
- Every app's primary button label clears 4.5:1 in both themes, and 7:1 in high contrast. `npm run check` fails for a row that doesn't.

## Data order

"Data order" is the order the app takes the six data colours in, from `dataOrderFor("<key>")`: its first series gets the first slot listed, its second the next. Every slot that sits close to the app's accent, in the light or the dark theme, moves to the end, the nearest last, so the app's first series never reads as its accent. In a design for IdleAirport the first series is `--data-2`, not `--data-1`. The palette itself is in [data](data.md).

## Adding an app

1. Find an open hue. `suggestOpenSlots()` gives the middle of the widest gaps, each at least 50° wide. Today: {{registry:open-slots}}.
2. Pick one, or keep a real brand colour and accept that it lands near another app. `crowdedPairs()` flags hues under 25° apart. Today: {{registry:crowded}}. Greens and cyans (roughly H156–226) need chroma of 0.13 or less, or the white label misses 4.5:1.
3. Add a row to `app-registry.js` and run `npm run check`. It fails if the new label misses its floor, and names the `dataOrder` to set. Then `npm run build`, which rewrites this page.

`--warning` sits at H98, near Wes Cup's accent (95): in that app a warning chip and an accent chip look like siblings. That is accepted: both mean attention.
