# My Greek God — Progress

## Overview
Building **My Greek God**, an adults-only Modern Greek (`el-GR`) learning PWA copied from the reference `spanish-latte` repository (read-only; never modified or pushed to).

## Stages

- [x] **Stage 1: Copy and clean-up** (`8c9e365`)
- [x] **Stage 2: Content** (`d92abbb`)
- [x] **Stage 3: Sound Lab** (committed & pushed)
- [ ] **Stage 4: Tests** (update `tests/tools_test.py` and Playwright e2e suite in `tests/e2e/` for Greek, adults-only, `/My-Greek-God/`, Noto Sans, and `my-greek-god-` cache isolation)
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

## Stage 3: Sound Lab — Done
- Replaced the 14 temporary Spanish phonics cards in `js/words.js` with **33 Modern Greek Sound Lab cards** (all `track: "adult"`, `unitId: "sound"`):
  - **24 alphabet letters** (`Αα`–`Ωω`, grouped as `vowel` or `consonant`)
  - **9 letter pairs** (`ου`, `αι`, `ει`, `οι`, `μπ`, `ντ`, `γκ`, `τσ`, `τζ`, grouped as `pair`)
- Replaced `MINIMAL_PAIRS` with **6 Greek minimal pairs**: `μπάλα/πάλα`, `ντάμα/τάμα`, `νόμος/νομός`, `πόλη/πολύ`, `κόρη/κούρα`, `χωρίς/χορός`.
- Updated `TOO_ALIKE` guards for confusable Greek sounds (`ι/η/υ/ει/οι`, `ο/ω`, `ε/αι`, `μπ/π`, `ντ/τ`, `δ/θ`, `τσ/τζ`).
- Replaced the 14 Spanish `ph_*` SVGs in `js/art.js` with a clean generator producing all **33 Greek `ph_*` badges** using **Noto Sans**.
- Updated `tests/words.test.js` for 93 total cards (60 unit + 33 Sound Lab), 24 alphabet letters, all 9 required letter pairs, Greek minimal pairs, and `unitId === 'sound'` (single-track adult).
- Verified **one-screen phone layout (`390x844`)** in headless Chromium: zero horizontal overflow and `844/844` height on Hub, Sound Lab (Alphabet & Letter pairs), and `a1/discover`; `Noto Sans` weights 400 and 700 loaded; zero console or page errors.
- Rebuilt `sw.js` (`version=5a4e800a77a8`, `precache=25 files`).

## Real Test Results (Stage 3)
- `python3 tools/build.py`: **Built sw.js: version=5a4e800a77a8 precache=25 files**
- `node --test tests/words.test.js`: **9 tests, 9 pass, 0 fail** (Stage 2 full suite was **22/22 pass**; `assets.test.js` and `session.test.js` unchanged except counts)
- Playwright `390x844` layout smoke check (Hub, Sound Lab Alphabet/Letter pairs/Spot the difference, `a1/discover`):
  - `letters=24, pairs=9, minimal_pairs=6`
  - `horiz overflow: False` on all checked views
  - `scrollHeight/innerHeight: 844/844` on Sound Lab and `a1/discover`
  - `Loaded fonts: ['Noto Sans:400', 'Noto Sans:700']`
  - `Errors: []`

## Greek Content I Am Unsure About
*(Please have a native Modern Greek speaker review these items:)*
1. **`a1_zesto` (`ζεστός`)**: Shown in masculine singular to match `ο καφές` (hot coffee). Learners will also hear `ζεστό` (neuter) and `ζεστή` (feminine).
2. **`a2_kali_mera` (`Παρακαλώ`)**: Internal card ID says `kali_mera` while the displayed Greek is `Παρακαλώ` ("Please / You are welcome").
3. **`a3_boreite_na_to_xanapeite` (`Μπορείτε να επαναλάβετε;`)**: Polite/formal `επαναλάβετε` while ID references `ξαναπείτε`.
4. **`a4_dehaste_karta` (`Δέχεστε κάρτα;`)**: Greek text is right (`THE-he-ste KAR-ta?`); internal ID has a minor spelling slip (`dehaste`).
5. **`a6_polli` (`η πόλη`)**: Greek text is right (single `λ`, `i PO-li`); internal ID has double `l`.
6. **`a6_hora` (`η χώρα`)**: Translated as "the country / town" (on Greek islands `η Χώρα` often refers to the main town).
7. **Pronunciation guide nuance**:
   - `γ` before `α/ο/ω` rendered as `gh` (voiced velar fricative); `δ` and `θ` both rendered as `th` (voiced vs unvoiced).
   - `μπ`/`ντ`/`γκ` examples note word-initial (`b`/`d`/`g`) vs word-medial (`mb`/`nd`/`ng`) sounds; real-world speech varies slightly by word and region (especially loanwords vs native words).
   - `ph_sigma` displays `Σσς` in Sound Lab tile, while its SVG badge displays `Σσ` (so it fits comfortably inside the badge box).
   - Multi-word phrases (`a2_apo_pou_eisai`, `a3_pou_einai_i_toualeta`, etc.) mark tones on every stressed word in `stress`; double-check natural sentence rhythm on unstressed clitics.
8. **`dlg_a1_t3` price (`Δύο ευρώ`)**: 2 euros for a takeaway coffee (reasonable in many parts of Greece, though prices vary).
9. **Sound Lab minimal pairs (`MINIMAL_PAIRS`)**: Please double-check the English glosses and contrast clarity for `μπάλα/πάλα` ("ball" vs "handle/paddle" — `πάλα` is less common than `μπάλα`), `ντάμα/τάμα` ("queen (cards)" vs "votive offering"), `κόρη/κούρα` ("daughter" vs "treatment/cure"), and `χωρίς/χορός` ("without" vs "dance" — contrasts both stress position and vowel). `νόμος/νομός` and `πόλη/πολύ` are standard textbook pairs.
