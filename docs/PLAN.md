# Plan — My Greek God

1. **Stage 1: Copy and clean-up** — Done (`8c9e365`)
   - Copy `spanish-latte` (read-only) excluding `.git` and `audio/*.mp3`.
   - Remove children's side, rename to My Greek God, add `logo_greek` + icons, isolate storage (`mgg1-*`, `MGG1.`) and cache (`my-greek-god-*`, `/My-Greek-God/`), replace Andika with Noto Sans (Greek subset).
2. **Stage 2: Content** — Done (`d92abbb`)
   - 6 adult units x 10 Modern Greek cards, 8 phrases, 3 dialogues, 6 grammar notes, neuter gender cue (`το`), Greek `stripForSyllableCheck`.
3. **Stage 3: Sound Lab** — Done (`8918ca9`)
   - 24 Greek alphabet letters + 9 letter pairs (`ου, αι, ει, οι, μπ, ντ, γκ, τσ, τζ`), 6 minimal pairs, 33 Greek `ph_*` SVG badges, `390x844` layout check.
4. **Stage 4: Tests** — Done (`d9c268f`)
   - Update `tests/tools_test.py` and add `tests/e2e_greek_smoke.py` covering both `/` and `/My-Greek-God/` plus SW cache isolation.
5. **Stage 5: Documents** — Done
   - Update `README.md`, `PROJECT.md`, `docs/PLAN.md`, `docs/LEARNINGS.md`, `TEST_INFRA.md`, `TEST_READY.md`, and `PROGRESS.md`.
