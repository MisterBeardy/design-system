---
category: Colors
---
<!-- Generated from guidelines/src/registry.md by scripts/build-guidelines.mjs, with values from app-registry.js and tokens/*.css. Edit that file, not this one, then run npm run build. -->

# Accent registry — which colour is which app's

`app-registry.js` is the single source of truth for which hue belongs to which app. This page is that file written out, so it can't disagree with it. To design for one of these apps, use its row: the accent is the only colour that differs between them. What the accent is for is in [accent](accent.md).

| App | Key | Hue | Chroma | Light accent | Dark accent | Data order | Note |
|---|---|---|---|---|---|---|---|
| OneOfUs | `oneofus` | 70 | 0.17 | `oklch(0.54 0.17 70)` | `oklch(0.74 0.1445 70)` | 2 3 4 6 1 5 | Real brand color #d97706 |
| IdleAirport | `idleairport` | 75 | 0.14 | `oklch(0.54 0.14 75)` | `oklch(0.74 0.119 75)` | 2 3 4 6 1 5 | Real brand color #ffd24a |
| Wes Cup | `wescup` | 95 | 0.15 | `oklch(0.54 0.15 95)` | `oklch(0.74 0.1275 95)` | 2 3 4 6 5 1 |  |
| ParametricChaos | `parametricchaos` | 155 | 0.13 | `oklch(0.54 0.13 155)` | `oklch(0.74 0.1105 155)` | 1 2 4 5 6 3 |  |
| That'll Be 5 Bucks | `fivebucks` | 45 | 0.15 | `oklch(0.54 0.15 45)` | `oklch(0.74 0.1275 45)` | 1 2 3 4 6 5 | The orange added in 1.4.0 as `commandcenter` for the surfacebuddy web app, since archived and folded into this one |
| WashMyCar | `washmycar` | 230 | 0.13 | `oklch(0.54 0.13 230)` | `oklch(0.74 0.1105 230)` | 1 2 5 6 3 4 |  |
| iDroveWhere | `idrovewhere` | 256 | 0.15 | `oklch(0.54 0.15 256)` | `oklch(0.74 0.1275 256)` | 1 2 5 3 6 4 |  |
| Modeler | `modeler` | 300 | 0.16 | `oklch(0.54 0.16 300)` | `oklch(0.74 0.136 300)` | 1 3 5 2 6 4 |  |
| ScoreACardGame | `scoreacardgame` | 20 | 0.16 | `oklch(0.54 0.16 20)` | `oklch(0.74 0.136 20)` | 1 3 4 6 2 5 |  |
| Session Log | `sessionlog` | 340 | 0.15 | `oklch(0.54 0.15 340)` | `oklch(0.74 0.1275 340)` | 1 3 6 5 4 2 |  |
| Infra Console | `infraconsole` | 125 | 0.13 | `oklch(0.54 0.13 125)` | `oklch(0.74 0.1105 125)` | 2 3 4 5 6 1 |  |

- One row per app, and an app uses the row with its own key: a row is what the app looks like.
- iDroveWhere's row is the default accent in `tokens/colors.css`, so a page that sets no accent is drawn in its blue.
- Renamed keys that still work until 2.0: `drinkwin` to `wescup`, `whatwillithink` to `modeler` and `commandcenter` to `fivebucks`. `appFor(key)` returns an app's row by either name.

## What an app sets

An app pastes the block `accentCssFor("<key>")` prints, and sets nothing else. Neutrals, status colours and the data palette are the same in every app. For WashMyCar:

```css
:root {
  --accent: oklch(0.54 0.13 230);
  --accent-soft: oklch(0.95 0.03 230);
  --accent-text: oklch(0.42 0.13 230);
  --on-accent: #ffffff;
}
[data-theme="dark"] {
  --accent: oklch(0.74 0.1105 230);
  --accent-soft: oklch(0.32 0.07 230);
  --accent-text: oklch(0.85 0.1 230);
  --on-accent: #211f1c;
}
@media (prefers-contrast: more) {
  :root {
    --accent: oklch(0.42 0.13 230);
    --accent-text: oklch(0.39 0.13 230);
  }
  [data-theme="dark"] {
    --accent: oklch(0.76 0.1105 230);
    --accent-text: oklch(0.85 0.1 230);
  }
}
```

- The last part is the app's high-contrast accent, used when the reader's system asks for more contrast: the fill darkens in light so a white label reaches 7:1, and lightens a little in dark. Paste all three parts. An app's block comes after the package's CSS, so one without the high-contrast part overrides the package's high-contrast accent with the normal one.
- Every app's primary button label clears 4.5:1 in both themes, and 7:1 in high contrast. `npm run check` fails for a row that doesn't.

## Data order

"Data order" is the order the app takes the six data colours in, from `dataOrderFor("<key>")`: its first series gets the first slot listed, its second the next. Every slot that sits close to the app's accent, in the light or the dark theme, moves to the end, the nearest last, so the app's first series never reads as its accent. In a design for IdleAirport the first series is `--data-2`, not `--data-1`. The palette itself is in [data](data.md).

## Adding an app

1. Find an open hue. `suggestOpenSlots()` gives the middle of the widest gaps, each at least 50° wide. Today: H193 (between ParametricChaos and WashMyCar).
2. Pick one, or keep a real brand colour and accept that it lands near another app. `crowdedPairs()` flags hues under 25° apart. Today: IdleAirport and Wes Cup (20° apart) and OneOfUs and IdleAirport (5° apart). Greens and cyans (roughly H156–226) need chroma of 0.13 or less, or the white label misses 4.5:1.
3. Add a row to `app-registry.js` and run `npm run check`. It fails if the new label misses its floor, and names the `dataOrder` to set. Then `npm run build`, which rewrites this page.

`--warning` sits at H98, near Wes Cup's accent (95): in that app a warning chip and an accent chip look like siblings. That is accepted: both mean attention.
