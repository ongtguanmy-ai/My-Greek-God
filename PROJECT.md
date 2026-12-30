# My Greek God — Project Guide

## Overview
Adults-only Modern Greek (`el-GR`) learning PWA adapted from the `spanish-latte` reference app.

## Architecture
- `index.html`, `style.css`, `manifest.webmanifest`, `sw.js`: static PWA shell designed for a one-screen `390x844` phone viewport.
- `check.html`, `js/check.js`: Progress & audio check page (voice/clip status, microphone echo check, `MGG1.` backup/restore, single adult progress reset).
- `js/words.js`: Pure ES module holding the 6 adult units (60 cards), 33 Sound Lab cards (24 letters + 9 pairs), 6 minimal pairs, 8 phrases, 3 dialogues, 6 pattern notes, and `TOO_ALIKE` guards.
- `js/session.js`: Leitner SRS, immutable state helpers, localStorage persistence (`mgg1-adult`, `mgg1-prefs`), and `MGG1.` UTF-8 backup codec.
- `js/app.js`: Hash router (`#/`, `#/a1/discover`..`#/a6/patterns`, `#/sound`, `#/sound/match`) and UI views.
- `js/art.js`: Inline SVG illustrations (`logo_greek`, unit icons, scenes, and 33 Greek `ph_*` badges).
- `js/audio.js`: Clip manifest loader (empty by default) with Web Speech fallback (`el-GR` -> `el`).
- `js/record.js`: Local-only microphone echo helper.
- `fonts/`: Self-hosted **Noto Sans** (OFL) with Greek subset (`400`, `700`).
- `tools/build.py`: Generates `sw.js` with `my-greek-god-<hash>` cache prefix and `/My-Greek-God/` subpath support.
