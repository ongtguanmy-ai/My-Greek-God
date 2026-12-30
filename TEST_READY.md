# Test Readiness — My Greek God

## Latest Real Results
- **`python3 tools/build.py`**: `Built sw.js: version=5a4e800a77a8 precache=25 files`
- **`node --test tests/*.test.js`**: **22 tests, 22 pass, 0 fail**
  - `tests/assets.test.js`: 4/4 pass
  - `tests/session.test.js`: 9/9 pass
  - `tests/words.test.js`: 9/9 pass
- **`python3 -m unittest tests.tools_test`**: **17 tests run, OK (1 skipped — live API integration test)**
- **`python3 tests/e2e_greek_smoke.py`**: **26 tests, 26 pass, 0 fail**
  - 13/13 pass at `/`
  - 13/13 pass at `/My-Greek-God/`
  - Confirmed `Noto Sans:400` and `Noto Sans:700` loaded, `390x844` single-screen layout with zero overflow, `spanish-latte-keep-me` foreign cache preserved on SW activate, `my-greek-god-stale-old` deleted, offline reload succeeded, zero console/page errors.

## Known Gaps
- The inherited 203-test Spanish Latte Playwright suite in `tests/e2e/tier*.py` has not yet been ported case-by-case to Greek/adults-only.
- No audio recordings are bundled (`audio/manifest.json` has `clips: {}`); playback relies on the device's `el-GR` / `el` browser voice.
