# Learnings — My Greek God

## Font Support for Greek with Tonos Accents
- **Finding**: `Andika` (from `@fontsource/andika@6.0.1`, used by the reference Spanish app) contains **no Greek glyphs** and cannot render Modern Greek letters or tonos accents (`ά έ ή ί ό ύ ώ ΐ ΰ ϊ ϋ`).
- **Fix**: Replaced with self-hosted **Noto Sans** (OFL, `@fontsource/noto-sans@6.0.1`) in `fonts/` with `latin`, `latin-ext`, and `greek` subsets (`400` and `700`). Verified in headless Chromium that `Noto Sans:400` and `Noto Sans:700` load cleanly with zero external requests.

## Greek Article & Final Sigma Normalisation
- In `stripForSyllableCheck`, final sigma (`ς`) must be converted to `σ` **after** stripping leading Greek articles (`ένας`), otherwise `ένας` becomes `ένασ` and fails to match the article regex.

## Service Worker Cache Isolation
- When multiple apps share an origin (e.g. GitHub Pages user site serving both `/spanish-latte/` and `/My-Greek-God/`), the `activate` clean-up handler must filter strictly by its own prefix (`k.startsWith('my-greek-god-') && k !== CACHE_NAME`). Verified in Playwright that `spanish-latte-keep-me` survives while `my-greek-god-stale-old` is deleted.

## Single-Track Curriculum & Sound Lab Fit
- With 24 alphabet letters and 9 letter pairs split into separate tabs (`Alphabet` / `Letter pairs` / `Spot the difference`), the entire Sound Lab fits comfortably in a single `390x844` phone screen with zero horizontal or vertical overflow.
