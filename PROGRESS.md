# My Greek God — Progress

## Overview
Building **My Greek God**, an adults-only Modern Greek (`el-GR`) learning PWA copied from the reference `spanish-latte` repository (read-only; never modified or pushed to).

## Stages

- [x] **Stage 1: Copy and clean-up** (committed & pushed)
- [ ] **Stage 2: Content** (6 adult units x 10 Greek cards, phrases, dialogues, grammar notes, neutral art IDs & SVGs)
- [ ] **Stage 3: Sound Lab** (Greek alphabet 24 letters + 9 letter pairs `ου, αι, ει, οι, μπ, ντ, γκ, τσ, τζ`, Greek minimal pairs, layout check on 390x844)
- [ ] **Stage 4: Tests** (update `tests/words.test.js`, `tests/tools_test.py`, and full Playwright e2e suite in `tests/e2e/` for Greek, adults-only, `/My-Greek-God/`, Noto Sans, and `my-greek-god-` cache isolation)
- [ ] **Stage 5: Documents** (update `README.md`, `PROJECT.md`, `docs/PLAN.md`, `docs/LEARNINGS.md`, `TEST_INFRA.md`, `TEST_READY.md`, final `PROGRESS.md`)

## Stage 1: Copy and clean-up — Done
- Copied latest `main` of `spanish-latte` into `My-Greek-God` (excluding `.git` and `audio/*.mp3`).
- Emptied `audio/manifest.json` (`locale: "el-GR"`, `clips: {}`, `voices: {}`, `generatedAt: null`). No recordings generated; app uses the phone's Greek voice (`el-GR` -> `el`).
- Checked **Andika** font: confirmed missing Greek glyphs. Replaced with self-hosted **Noto Sans** (OFL) from `@fontsource/noto-sans@6.0.1` (`latin`, `latin-ext`, `greek`, weights 400 and 700) in `fonts/`. Verified Greek subset covers monotonic Greek letters and tonos accents (`ά έ ή ί ό ύ ώ ΐ ΰ ϊ ϋ`, `ς`, capitals).
- Removed the children's side completely (single adult track, landing/door switcher removed, press-and-hold "Grown-ups" gate removed and replaced with plain "Progress & audio" link).
- Renamed app to **My Greek God** in `index.html`, `check.html`, `manifest.webmanifest`, `js/app.js`, `js/check.js`, `js/audio.js`, `js/record.js`, `js/art.js`, `style.css`.
- Created new Greek temple + laurel logo (`logo_greek`) and regenerated `icons/icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`.
- Renamed storage keys and backup prefix so they cannot clash with Spanish Latte on the same phone: `mgg1-adult`, `mgg1-prefs`, `MGG1.`.
- Updated `tools/build.py` and rebuilt `sw.js`: cache name prefix is `my-greek-god-`, activate clean-up only deletes `my-greek-god-*` caches, and relative precache stripping uses `/My-Greek-God/` (fixed leftover `/spanish-latte/` regex in `tools/build.py`).
- Updated `.gitignore` to ignore the entire `.agents/` directory.
- Updated `js/session.js` and `tests/session.test.js` for single adult track, `mgg1-*`, `MGG1.`, and `['el-GR', 'el']` voice cascade.
- Adapted `tests/assets.test.js`: uses `logo_greek`, and adapts the recordings test to allow an intentionally empty clip list while still validating every manifest entry's files/text if any are added later and ensuring no stray audio files exist.
- Updated `tools/generate_audio.py` field names (`es` -> `el`, `el-GR`) and `tools/generate_images.py` (`logo_latte` -> `logo_greek`).
- Updated `tests/words.test.js` track assertions to adult-only.

## Real Test Results (Stage 1)
- `python3 tools/build.py`: **Built sw.js: version=ee28e7e70d44 precache=25 files**
- `node --test tests/*.test.js`: **22 tests, 19 pass, 3 fail**
  - All `tests/assets.test.js` (4/4) and `tests/session.test.js` (9/9) pass.
  - Remaining 3 failures are all Spanish-content-specific tests in `tests/words.test.js` (to be updated in Stage 2/3 when Greek content replaces Spanish):
    1. `locale, tracks, and curriculum counts match Spain Spanish contract`
    2. `el agua exception and count_1..count_10 exact integers`
    3. `Castilian el-GR dialect rules: distinción, yeísmo, Peninsular vocab, zero LatAm defaults`
- `python3 -m unittest tests.tools_test`: **17 tests run, 4 failures, 1 skipped**
  - Remaining failures are expected until Stage 2/4 updates content & tools (`count_1..10` removed with child track, and audio tool tests still expecting Spanish voice/track fixtures).

## Greek Content I Am Unsure About
*(To be populated in Stage 2 and Stage 3 when Greek vocabulary, phrases, dialogues, and minimal pairs are written.)*
