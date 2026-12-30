# Test Infrastructure — My Greek God

## Suites
1. **JS Unit Tests** (`node --test tests/*.test.js`):
   - `tests/assets.test.js`: SVG art coverage, icon paths, and manifest validation (allows intentionally empty `audio/manifest.json` while ensuring no stray files and full validation if clips are added).
   - `tests/session.test.js`: Leitner SRS, 400-learner fuzz simulation (adult), round planners, corruption/prototype-pollution resistance, cross-tab safe merge, `mgg1-*` storage keys, `MGG1.` backup round-trip, `el-GR -> el` Web Speech cascade, and `record.js`.
   - `tests/words.test.js`: Curriculum counts (6 adult units, 60 cards + 33 Sound Lab cards), NFC/no em-dash, Greek `stripForSyllableCheck`, gender `ο/η/το`, Greek semicolon question marks, all 24 letters + 9 pairs (`ου, αι, ει, οι, μπ, ντ, γκ, τσ, τζ`), and Greek minimal pairs.
2. **Python Tool Tests** (`python3 -m unittest tests.tools_test`):
   - Tests `tools/build.py`, `tools/generate_audio.py`, and `tools/generate_images.py` against the Modern Greek curriculum (`el-GR`, 168 clips, 103 art IDs, `logo_greek`).
3. **Playwright E2E Smoke Suite** (`python3 tests/e2e_greek_smoke.py`):
   - Runs at both `/` and `/My-Greek-God/` on a `390x844` viewport.
   - Verifies hub, Noto Sans fonts, Discover, Patterns, Sound Lab (24 letters + 9 pairs + 6 minimal pairs + match), Listen & Tap, Match Pairs, Build, Dialogue, `check.html` (`MGG1.` export + single reset), SW offline reload, cache isolation (`spanish-latte-*` preserved), and zero console/page errors.
4. **Legacy E2E Suite** (`tests/e2e/tier*.py`):
   - Inherited 203-test Spanish Latte suite (harness metadata updated to My Greek God / `/My-Greek-God/`; individual Spanish/dual-door test bodies have not yet been ported).
