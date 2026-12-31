# My-Greek-God

An adults-only, offline-ready Modern Greek (`el-GR`) learning web app (PWA) designed for a calm, one-screen phone layout.

## What's Inside
- **6 adult units x 10 cards (60 cards)**:
  - `a1` Café & Drinks (`Στο καφέ`)
  - `a2` Greetings & Small Talk (`Χαιρετισμοί`)
  - `a3` Everyday Survival Phrases (`Χρήσιμες φράσεις`)
  - `a4` Numbers, Time & Shopping (`Αριθμοί και αγορές`)
  - `a5` Travel & Getting Around (`Ταξίδια και πόλη`)
  - `a6` Useful Patterns & Core Verbs (`Χρήσιμα μοτίβα`)
- **Card format**: Monotonic Modern Greek (`lang="el"`) with gender colour cues (`ο` blue, `η` rose, `το` green), syllable colours, a simple pronunciation guide with the stressed syllable in CAPS, and British English.
- **Sound Lab (`#/sound`)**: All 24 Greek alphabet letters (`Αα`–`Ωω`) plus 9 key letter pairs (`ου, αι, ει, οι, μπ, ντ, γκ, τσ, τζ`), 6 minimal pairs, and a letter-matching game (`#/sound/match`).
- **Practice modes**: Discover, Listen & Tap, Match Pairs, Phrase Build (8 exercises), Dialogues (3 conversations), and Pattern Notes (6 grammar notes).
- **Lessons 1 to 9**: a start for complete beginners. First words (`#/speak/start`) getting unstuck (`#/speak/lesson2`) coffee, work, lunch, quick answers, her and Greece, getting around and shopping (`#/speak/lesson3` to `lesson9`); each is heard, repeated, recognised, then said from memory.
- **Talk to your colleague**: 25 lines for a real chat (hello, work, coffee and food, Greece), with her likely replies. You see the English, say it aloud, then check. Five new lines a day, and lines come back after 1, 2, 4 and 7 days. Written for a man speaking informally to a woman.
- **Photos**: openly licensed photos from Wikimedia Commons (`pictures/`), credited on the Progress & audio page. Words no photo can show keep a drawing.
- **Audio**: 214 ElevenLabs recordings in Greek, each with a slow version (`audio/`), saved for offline use once played. If a recording cannot play, the device's Greek voice (`el-GR` -> `el`) is used. The recordings have not yet been checked by ear; see PROGRESS.md.
- **Typography**: Self-hosted **Noto Sans** (OFL) with `latin`, `latin-ext`, and `greek` subsets (weights 400 and 700). Andika was replaced because it lacks Greek glyphs.
- **Offline & isolation**: Service worker (`sw.js`) caches under `my-greek-god-<version>` and only cleans up its own stale caches. Storage keys are `mgg1-adult` and `mgg1-prefs`; backups use prefix `MGG1.`. Subpath `/My-Greek-God/` is supported.

## Running Locally & Testing
```bash
python3 tools/build.py                   # Rebuild sw.js
node --test tests/*.test.js              # JS unit tests (22/22 pass)
python3 -m unittest tests.tools_test     # Python tool tests (18/18 pass)
python3 tests/e2e_greek_smoke.py         # Playwright E2E at / and /My-Greek-God/ (26/26 pass)
```

See [PROGRESS.md](PROGRESS.md) for the stage-by-stage build log and Greek items flagged for native-speaker review.