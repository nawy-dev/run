# Icons

Google Material Symbols, Outlined, 24px (plus `star-fill` for the filled state).
Source: https://github.com/google/material-design-icons, path `symbols/web/<name>/materialsymbolsoutlined/<name>_24px.svg`, commit `10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7`.
License: Apache-2.0 (`LICENSE` in this folder).

Rules (from the Nawy design system): local files only, `currentColor`, no emoji as UI icons, decorative icons are `aria-hidden`, icon-only buttons are labelled on the button.

After adding or removing an SVG run `npm run build:icons`: it regenerates `../icons.js` (a test fails if it is stale).
