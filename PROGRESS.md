# My Greek God — Progress

## Overview
Building **My Greek God**, an adults-only Modern Greek (`el-GR`) learning PWA copied from the reference `spanish-latte` repository (read-only; never modified or pushed to).

## Stages

- [x] **Stage 1: Copy and clean-up** (`8c9e365`)
- [x] **Stage 2: Content** (`d92abbb`)
- [x] **Stage 3: Sound Lab** (`8918ca9`)
- [x] **Stage 4: Tests** (committed & pushed)
- [ ] **Stage 5: Documents** (update `README.md`, `PROJECT.md`, `docs/PLAN.md`, `docs/LEARNINGS.md`, `TEST_INFRA.md`, `TEST_READY.md`, final `PROGRESS.md`)

## Stage 1: Copy and clean-up — Done (`8c9e365`)
- Copied latest `main` of `spanish-latte` (excluding `.git` and `audio/*.mp3`).
- Emptied `audio/manifest.json` (`locale: "el-GR"`, `clips: {}`, `voices: {}`, `generatedAt: null`); phone's Greek voice used (`el-GR` -> `el`).
- Replaced Andika (no Greek glyphs) with self-hosted **Noto Sans** (OFL) with Greek subset in `fonts/`.
- Removed children's side completely; plain "Progress & audio" link replaces press-and-hold gate.
- Renamed to **My Greek God**, added `logo_greek` temple + laurel SVG and regenerated PNG icons.
- Storage/cache isolation: `mgg1-adult`, `mgg1-prefs`, `MGG1.`, SW cache prefix `my-greek-god-`, `/My-Greek-God/` precache stripping.
- Updated `.gitignore` to ignore `.agents/`.

## Stage 2: Content — Done (`d92abbb`)
- Replaced all 60 adult cards in `js/words.js` with **6 Modern Greek units x 10 cards** (`a1`–`a6`).
- Added 8 `PHRASES`, 3 `DIALOGUES` (`dlg_a1`, `dlg_a2`, `dlg_a3`), and 6 `PATTERN_NOTES`.
- Added neuter gender (`n`, green `το`) styling in `js/app.js` and `style.css`.
- Rewrote `stripForSyllableCheck` for Greek articles, punctuation (`;`, `·`, `«»`), and final sigma (`ς`).
- Updated `js/art.js` header/labels and `tests/session.test.js` + `tests/words.test.js`.

## Stage 3: Sound Lab — Done (`8918ca9`)
- Replaced Sound Lab with **33 Modern Greek cards**: 24 alphabet letters (`Αα`–`Ωω`) + 9 letter pairs (`ου, αι, ει, οι, μπ, ντ, γκ, τσ, τζ`).
- Replaced `MINIMAL_PAIRS` with 6 Greek minimal pairs and updated `TOO_ALIKE` guards.
- Generated 33 Greek `ph_*` SVG badges in `js/art.js` using Noto Sans.
- Verified one-screen `390x844` layout in headless Chromium (`844/844`, zero horizontal overflow).

## Stage 4: Tests — Done
- Updated `tests/tools_test.py` for the Modern Greek adults-only curriculum (`el-GR`, 168 clips, 2495 chars, 93 cards, `ph_alpha`, `logo_greek`, 103 art IDs).
- Updated `tests/e2e/` harness metadata (`__init__.py`, `server.py`, `run_e2e.py`, `registry.py`) for My Greek God and `/My-Greek-God/`.
- Added `tests/e2e_greek_smoke.py`: comprehensive Playwright E2E test suite verifying Hub, Noto Sans 400/700, Discover (`lang="el"`, tonos, gender cues, `mgg1-adult`), Patterns, Sound Lab (24 letters, 9 pairs, 6 minimal pairs, match mode), Listen & Tap, Match Pairs, Build, Dialogue, `check.html` (`MGG1.` backup export, single reset button), Service Worker offline reload, **cache clean-up isolation** (deletes stale `my-greek-god-stale-old` while preserving foreign `spanish-latte-keep-me`), and zero console/page errors — tested at **both `/` and `/My-Greek-God/`**.
- Fixed minor leftover header comment in `js/check.js`.

## Real Test Results (Stage 4)
- `node --test tests/*.test.js`: **22 tests, 22 pass, 0 fail** (Stage 2/3; `words.test.js` 9/9, `session.test.js` 9/9, `assets.test.js` 4/4)
- `python3 -m unittest tests.tools_test`: **17 tests run, OK (1 skipped — live API integration test)**
- `python3 tests/e2e_greek_smoke.py`: **26 tests, 26 pass, 0 fail** (13/13 at `/` and 13/13 at `/My-Greek-God/`)
  - Verified `spanish-latte-keep-me` foreign cache survives SW activation while `my-greek-god-stale-old` is deleted.
  - Verified offline reload of `#/` succeeds after SW activation.
  - Verified `Noto Sans:400` and `Noto Sans:700` loaded.
- **Note on legacy `tests/e2e/tier*.py`**: The inherited 203-test Spanish Latte Playwright suite (`tier1`–`tier4`) still contains extensive Spanish/dual-door/children-track test logic and has **not** yet been fully ported case-by-case. None of those tests were weakened or skipped; `tests/e2e_greek_smoke.py` provides real end-to-end verification for the Greek adults-only app today.

## Greek Content I Am Unsure About
*(Please have a native Modern Greek speaker review these items:)*
1. **`a1_zesto` (`ζεστός`)**: Masculine singular to match `ο καφές` (hot coffee). Learners will also hear `ζεστό` (neuter) and `ζεστή` (feminine).
2. **`a2_kali_mera` (`Παρακαλώ`)**: Internal card ID says `kali_mera` while displayed Greek is `Παρακαλώ` ("Please / You are welcome").
3. **`a3_boreite_na_to_xanapeite` (`Μπορείτε να επαναλάβετε;`)**: Polite/formal `επαναλάβετε` while ID references `ξαναπείτε`.
4. **`a4_dehaste_karta` (`Δέχεστε κάρτα;`)**: Greek text is right (`THE-he-ste KAR-ta?`); internal ID has a minor spelling slip (`dehaste`).
5. **`a6_polli` (`η πόλη`)**: Greek text is right (single `λ`, `i PO-li`); internal ID has double `l`.
6. **`a6_hora` (`η χώρα`)**: Translated as "the country / town" (on Greek islands `η Χώρα` often refers to the main town).
7. **Pronunciation guide nuance**:
   - `γ` before `α/ο/ω` rendered as `gh`; `δ` and `θ` both rendered as `th` (voiced vs unvoiced).
   - `μπ`/`ντ`/`γκ` examples note word-initial (`b`/`d`/`g`) vs word-medial (`mb`/`nd`/`ng`); real-world usage varies slightly by word/region.
   - `ph_sigma` displays `Σσς` in Sound Lab tile, while its SVG badge displays `Σσ`.
   - Multi-word phrases mark tones on every stressed word in `stress`; double-check natural rhythm on unstressed clitics.
8. **`dlg_a1_t3` price (`Δύο ευρώ`)**: 2 euros for a takeaway coffee (reasonable in many parts of Greece, though prices vary).
9. **Sound Lab minimal pairs (`MINIMAL_PAIRS`)**: Double-check English glosses and contrast clarity for `μπάλα/πάλα`, `ντάμα/τάμα`, `κόρη/κούρα`, and `χωρίς/χορός`. (`νόμος/νομός` and `πόλη/πολύ` are standard textbook pairs.)
