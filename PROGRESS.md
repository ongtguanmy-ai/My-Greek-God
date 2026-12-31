# My Greek God — Progress

## Overview
Building **My Greek God**, an adults-only Modern Greek (`el-GR`) learning PWA copied from the reference `spanish-latte` repository (read-only; never modified or pushed to).

## Stages

- [x] **Stage 1: Copy and clean-up** (`8c9e365`)
- [x] **Stage 2: Content** (`d92abbb`)
- [x] **Stage 3: Sound Lab** (`8918ca9`)
- [x] **Stage 4: Tests** (committed & pushed)
- [x] **Stage 5: Documents** (done — `af60dec`)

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

## Audio generation (Modern Greek, `el-GR`) — Done

**What was generated**
- 168 clips, each normal and slow (336 MP3s, about 4.9 MB), from 157 unique recordings (repeated lines share one take).
- Format `mp3_44100_64`, loudness-normalised with ffmpeg. Slow versions are made locally with `atempo=0.75` at no credit cost.
- Model `eleven_multilingual_v2`.
- `adult` voice: Alexandra (`iD1CdT9HdIBnt5baHaQ0`). `barista` voice: Stavros (`3NIJOdpOh5ailCXf4Qmi`). Both were chosen from their library descriptions.

**How it was generated**
- The ElevenLabs connector was used, not `tools/generate_audio.py`'s API calls, because the API key saved for this environment is a key ID, not a key (the API rejects it).
- The manifest uses the script's own cache hashes, so a later run of the script with the same two voices should skip unchanged lines.

**Cost**
- 2,293 characters sent for the 157 recordings (`totalCharacterCost` in the manifest).
- Credits: 1,146.5 for those recordings plus 5 for one test clip. The account's usage counter rose by 1,140 (27,862 to 29,002 of 36,685).

**Retakes**
- Three new takes each of `μπάλα`, `ντάμα`, `τάμα`, `πενήντα` and `Εντάξει, ευχαριστώ πολύ!`, scored with both speech-to-text models. Four were swapped in; `ντάμα` kept its original.
- Cost 66 credits (usage 29,002 to 29,068).

**Test results after adding audio**
- `node --test tests/*.test.js`: 22 pass, 0 fail (`assets.test.js` now validates the real MP3s).
- `python3 -m unittest tests.tools_test`: 18 tests, OK.
- `python3 tests/e2e_greek_smoke.py`: 26 pass, 0 fail.

## Pronunciation spot-check — needs a human ear

**Nobody has listened to these clips.** The check was automatic speech-to-text (Whisper `medium` on every clip, then `large-v3` on the doubtful ones). It often mishears single words and letter names, so a flag means "listen to this", not "this is wrong". A pass does not prove the stress or accent is good.

Minimal pairs:

| Pair | Result |
|---|---|
| `μπάλα` / `πάλα` | `μπάλα` re-recorded: the larger model now hears `μπάλα`, the smaller still hears `βάλα`. Listen. `πάλα` fine. |
| `ντάμα` / `τάμα` | **Listen first:** `ντάμα` is still heard as `δάμα` (three new takes did no better, so the original is kept). `τάμα` re-recorded and both models now hear it correctly. |
| `νόμος` / `νομός` | Check the stress on `νομός` (one model heard `νόμος`). |
| `πόλη` / `πολύ` | Check the stress on `πόλη` (heard as `πολύ` by one model). |
| `κόρη` / `κούρα` | No clear problem. |
| `χωρίς` / `χορός` | No clear problem. |

Other clips to listen to:
- `a4_peninta` (`πενήντα`): re-recorded. Heard as `Παινίντα`/`Πενίντα`, which sound the same as `πενήντα`.
- `dlg_a3_t3_ok`: re-recorded; both models now hear the whole line.
- `dlg_a1_t3_reply`: `ή` may sound like `είμαι`.
- `dlg_a1_t4`: the final `ς` of `καφές` may be faint.
- Sound Lab letter and letter-pair clips (`ph_*`): many are misheard, especially `ph_mu`, `ph_nu`, `ph_sigma`, `ph_ai`, `ph_ei`, `ph_oi`, `ph_mp`, `ph_nt`, `ph_tz`. Short letter names are hard for both speech synthesis and speech-to-text.

The `a1` café cards raised no flags.

## White and gold redesign with day and night views — Done
- Colours: marble white, navy ink and gold by day; Aegean blue, ivory and gold by night (`style.css` tokens).
- Sun/moon button on the home and Progress screens (`js/theme.js`). Follows the device setting until chosen, then remembers it (`mgg1-theme`).
- Gold Greek-key band under the header, arched picture frames, GFS Didot (OFL) for headings and Greek card words.
- New app icons in gold.
- Tests after the change: Node 22/22, Python 18/18, Greek end-to-end 26/26.

## De-slop pass (unslop + frontend-design) — Done
- Fixed: unreadable skip link on hover, skipped heading level on the hub, left-bar callout, stray space on the Progress page, `·`-joined copy.
- Phone layout: compact unit rows; app name no longer shown twice; "on" toggles are a soft tint.
- Left on purpose: GFS Didot headings (Greek inscription face), coloured edge on Build blocks (marks the word's role), the hand-drawn SVG illustrations.
- Tests after the change: Node 22/22, Python 18/18, Greek end-to-end 26/26.

## Speaking practice and photos — Done
- `js/talk.js` + `js/speak.js`: 25 lines and 21 replies; new route `#/speak`; progress in `mgg1-speak`, included in backup and reset.
- 46 recordings added (your lines male voice, her replies female), with slow versions. Speech recognition flagged five; three were re-recorded and now match, two were same-sounding spellings. Not checked by ear or by a Greek speaker.
- Photos for 46 word, unit and scene pictures; the rest keep drawings.
- Tests: Node 26/26, Python 18/18, Greek end-to-end 26/26, plus a browser run of the practice screens in day and night views.

## Lesson 1 — Done
- `js/lesson.js`, route `#/speak/start`, modelled on French Bread's lesson 1. Uses recordings the app already had (female voice). Finishing it is saved with speaking progress.
- Tests: Node 30/30, Python 18/18, Greek end-to-end 26/26, plus browser runs of the lesson in day and night views.

## Lesson 2 — Done
- "Getting unstuck", route `#/speak/lesson2`: six phrases, all using recordings the app already had. The home card offers the first unfinished lesson.

## Lesson 3 — Done
- "Coffee", route `#/speak/lesson3`: six phrases, all using recordings the app already had. No ElevenLabs use. The owner wants a warning before any future ElevenLabs use.

## Lessons 4 to 9 — Done
- Work day, lunch and coffee, quick answers, her and Greece, getting around, shopping: all from existing recordings, no ElevenLabs use. A numbered row on the home screen opens any lesson.
- Further topics (numbers, days, family, good night, nice to meet you) need new recordings. Ask the owner first.

## Apple look — Done
- System type (San Francisco on Apple devices), grouped surfaces, large titles, segmented controls, frosted top bar where it stays on screen (wider screens). White and gold and the day/night toggle kept; night view is now black rather than navy. Greek-key frieze and arched picture frames removed. Styles are the "Apple look" block at the end of `style.css`.
