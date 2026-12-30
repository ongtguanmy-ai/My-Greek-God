# My Greek God — Progress

## Overview
Building **My Greek God**, an adults-only Modern Greek (`el-GR`) learning PWA copied from the reference `spanish-latte` repository (read-only; never modified or pushed to).

## Stages

- [x] **Stage 1: Copy and clean-up** (`8c9e365`)
- [x] **Stage 2: Content** (committed & pushed)
- [ ] **Stage 3: Sound Lab** (Greek alphabet 24 letters + 9 letter pairs `ου, αι, ει, οι, μπ, ντ, γκ, τσ, τζ`, Greek minimal pairs, layout check on 390x844)
- [ ] **Stage 4: Tests** (update `tests/tools_test.py` and full Playwright e2e suite in `tests/e2e/` for Greek, adults-only, `/My-Greek-God/`, Noto Sans, and `my-greek-god-` cache isolation)
- [ ] **Stage 5: Documents** (update `README.md`, `PROJECT.md`, `docs/PLAN.md`, `docs/LEARNINGS.md`, `TEST_INFRA.md`, `TEST_READY.md`, final `PROGRESS.md`)

## Stage 1: Copy and clean-up — Done (`8c9e365`)
- Copied latest `main` of `spanish-latte` (excluding `.git` and `audio/*.mp3`).
- Emptied `audio/manifest.json` (`locale: "el-GR"`, `clips: {}`, `voices: {}`, `generatedAt: null`); phone's Greek voice used (`el-GR` -> `el`).
- Replaced Andika (no Greek glyphs) with self-hosted **Noto Sans** (OFL) with Greek subset in `fonts/`.
- Removed children's side completely; plain "Progress & audio" link replaces press-and-hold gate.
- Renamed to **My Greek God**, added `logo_greek` temple + laurel SVG and regenerated PNG icons.
- Storage/cache isolation: `mgg1-adult`, `mgg1-prefs`, `MGG1.`, SW cache prefix `my-greek-god-`, `/My-Greek-God/` precache stripping.
- Updated `.gitignore` to ignore `.agents/`.

## Stage 2: Content — Done
- Replaced all 60 adult cards in `js/words.js` with **6 Modern Greek units x 10 cards**:
  - `a1` Café & Drinks (`Στο καφέ`)
  - `a2` Greetings & Small Talk (`Χαιρετισμοί`)
  - `a3` Everyday Survival Phrases (`Χρήσιμες φράσεις`)
  - `a4` Numbers, Time & Shopping (`Αριθμοί και αγορές`)
  - `a5` Travel & Getting Around (`Ταξίδια και πόλη`)
  - `a6` Useful Patterns & Core Verbs (`Χρήσιμα μοτίβα`)
- Every card includes NFC monotonic Greek (`el`), syllables (`syllables`) + stress indices (`stress`), simple pronunciation guide with stressed syllable in CAPS (`phonetic`), and British English (`en`).
- Added **8 phrase-building exercises** (`PHRASES`) spanning all 6 units (`a1`–`a6`).
- Added **3 Greek dialogues** (`dlg_a1` café, `dlg_a2` meeting a friend, `dlg_a3` asking for help & directions).
- Added **6 grammar / pattern notes** (`PATTERN_NOTES`): `gender_o_i_to`, `verb_tiles`, `tonos_stress`, `polite_plural`, `greek_questions`, `word_pairs_sounds`.
- Added neuter gender (`n`, green `το`) styling in `js/app.js` and `style.css` alongside masculine (`m`, blue `ο`) and feminine (`f`, rose `η`).
- Rewrote `stripForSyllableCheck` in `js/words.js` for Greek articles (`ο, η, το, ένας, μία, μια, ένα`), Greek punctuation (`;`, `·`, `«»`), and final sigma (`ς` -> `σ`).
- Updated `js/art.js` header comment and `ART_LABELS` (`unit_a1`, `scene_cafe`, `scene_help_street`). Reused existing SVG art IDs for matching concepts.
- Updated `tests/session.test.js` and `tests/words.test.js` to use the new Greek card IDs and assert Greek script, CAPS stress guide, Greek question mark (`;`), and gender articles `ο/η/το`.
- Rebuilt `sw.js` (`version=035bd9e120e3`, `precache=25 files`).

## Real Test Results (Stage 2)
- `python3 tools/build.py`: **Built sw.js: version=035bd9e120e3 precache=25 files**
- `node --test tests/*.test.js`: **22 tests, 22 pass, 0 fail**
  - `tests/assets.test.js`: 4/4 pass
  - `tests/session.test.js`: 9/9 pass
  - `tests/words.test.js`: 9/9 pass
- `python3 -m unittest tests.tools_test`: *(not re-run in Stage 2; Stage 1 baseline was 17 run, 4 fail, 1 skip; will update in Stage 4)*

## Greek Content I Am Unsure About
*(Please have a native Modern Greek speaker review these items:)*
1. **`a1_zesto` (`ζεστός`)**: Shown in masculine singular to match `ο καφές` (hot coffee). Learners will also hear `ζεστό` (neuter) and `ζεστή` (feminine).
2. **`a2_kali_mera` (`Παρακαλώ`)**: Internal card ID says `kali_mera` while the displayed Greek is `Παρακαλώ` ("Please / You are welcome") to balance the greetings unit.
3. **`a3_boreite_na_to_xanapeite` (`Μπορείτε να επαναλάβετε;`)**: Uses polite/formal `επαναλάβετε` while the ID references the more casual `ξαναπείτε` (`Μπορείτε να το ξαναπείτε;`).
4. **`a4_dehaste_karta` (`Δέχεστε κάρτα;`)**: Greek text is right (`THE-he-ste KAR-ta?`); internal ID has a minor spelling slip (`dehaste`).
5. **`a6_polli` (`η πόλη`)**: Greek text is right (single `λ`, `i PO-li`); internal ID has double `l`.
6. **`a6_hora` (`η χώρα`)**: Translated as "the country / town" (on Greek islands `η Χώρα` often refers to the main town).
7. **Pronunciation guide nuance**:
   - `γ` before `α/ο/ω` is rendered as `gh` (voiced velar fricative, softer than English `g`).
   - `δ` is rendered as `th` (voiced, as in "this"), and `θ` also as `th` (unvoiced, as in "think").
   - Multi-word phrases (`a2_apo_pou_eisai`, `a3_pou_einai_i_toualeta`, etc.) mark tones on every stressed word in `stress`; double-check natural sentence rhythm on unstressed clitics.
8. **`dlg_a1_t3` price (`Δύο ευρώ`)**: 2 euros for a takeaway coffee (reasonable in many parts of Greece, though prices vary by café/city).
9. *(Sound Lab minimal pairs to be added and listed in Stage 3.)*
