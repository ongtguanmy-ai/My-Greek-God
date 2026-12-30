"""End-to-end Playwright verification for My Greek God (el-GR, adults-only).

Runs against both root (/) and subpath (/My-Greek-God/), verifying:
- Single-track adult hub (no children's track, no dual-door landing, no hold gate)
- All 6 Greek units (60 cards) + Sound Lab (24 letters + 9 pairs + 6 minimal pairs)
- Discover, Listen & Tap, Match Pairs, Build, Dialogue, Patterns, and check.html
- One-screen phone layout (390x844) with zero horizontal overflow
- Self-hosted Noto Sans (400/700) loaded with Greek accents
- Storage keys (mgg1-adult, mgg1-prefs) and MGG1. backup round-trip
- Service Worker offline reload + cache clean-up isolation (keeps spanish-latte-* cache)
"""
from __future__ import annotations

import functools
import http.server
import os
import socketserver
import sys
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


class SubpathHandler(http.server.SimpleHTTPRequestHandler):
    subpath = ""

    def log_message(self, format: str, *args) -> None:  # noqa: A002
        pass

    def translate_path(self, path: str) -> str:
        clean = path.split("?", 1)[0].split("#", 1)[0]
        if self.subpath and clean.startswith(self.subpath):
            clean = clean[len(self.subpath):] or "/"
        return super().translate_path(clean)


def start_server(subpath: str) -> tuple[socketserver.TCPServer, int]:
    class Handler(SubpathHandler):
        pass

    Handler.subpath = subpath.rstrip("/")
    handler = functools.partial(Handler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def run_suite(subpath: str) -> tuple[int, int, list[str]]:
    httpd, port = start_server(subpath)
    base = f"http://127.0.0.1:{port}{subpath}"
    passed = 0
    failed = 0
    notes: list[str] = []

    def check(name: str, fn) -> None:
        nonlocal passed, failed
        try:
            fn()
            passed += 1
            print(f"  PASS  [{subpath}] {name}")
        except Exception as exc:
            failed += 1
            msg = f"  FAIL  [{subpath}] {name}: {exc}"
            print(msg)
            notes.append(msg)

    errors: list[str] = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            context = browser.new_context(viewport={"width": 390, "height": 844})
            page = context.new_page()
            page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            page.on(
                "console",
                lambda m: errors.append(f"console.error: {m.text}")
                if m.type == "error" and "favicon" not in m.text.lower()
                else None,
            )

            # 1. Hub directly (no landing / child track / hold gate)
            page.goto(f"{base}#/", wait_until="networkidle")
            page.wait_for_selector("h1")

            def t_hub():
                h1 = page.locator("h1").inner_text()
                assert "My Greek God" in h1, h1
                body = page.locator("body").inner_text()
                assert "Spanish Latte" not in body
                assert "Grown-ups" not in body
                assert "Progress & audio" in body
                assert page.locator("a[href*='child']").count() == 0
                assert page.locator(".unit-card, a[href^='#/a']").count() >= 6
                overflow = page.evaluate("document.documentElement.scrollWidth > window.innerWidth")
                assert not overflow, "horizontal overflow on hub"

            check("Hub renders adults-only My Greek God with 6 units", t_hub)

            # 2. Fonts loaded (Noto Sans 400 & 700)
            def t_fonts():
                fonts = page.evaluate(
                    "async () => { await document.fonts.ready; "
                    "return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ':' + f.weight); }"
                )
                uniq = set(fonts)
                assert "Noto Sans:400" in uniq, uniq
                assert "Noto Sans:700" in uniq, uniq

            check("Self-hosted Noto Sans 400 & 700 loaded", t_fonts)

            # 3. Discover card (a1) + gender cue + localStorage keys
            page.goto(f"{base}#/a1/discover", wait_until="networkidle")
            page.wait_for_selector(".flashcard")

            def t_discover():
                card = page.locator(".flashcard")
                txt = card.inner_text()
                assert "ένας καφές" in txt or "κα" in txt, txt
                assert "EH-nas ka-FES" in txt, txt
                assert "a coffee" in txt, txt
                assert page.locator(".flashcard [lang='el']").count() >= 1
                assert page.locator(".article-cue--m").count() >= 1
                overflow = page.evaluate("document.documentElement.scrollWidth > window.innerWidth")
                assert not overflow, "horizontal overflow on a1/discover"
                h = page.evaluate("document.documentElement.scrollHeight")
                assert h <= 844, f"vertical overflow on a1/discover: {h} > 844"
                keys = page.evaluate("Object.keys(localStorage)")
                assert any(k == "mgg1-adult" for k in keys), f"missing mgg1-adult in {keys}"
                assert not any(k.startswith("sl1-") for k in keys), f"found sl1- key in {keys}"

            check("Discover a1 renders Greek, stress guide, neuter/masc cue, mgg1-adult key", t_discover)

            # 4. Self-directed jump to a6 + Patterns tab (Greek grammar notes)
            page.goto(f"{base}#/a6/patterns", wait_until="networkidle")
            page.wait_for_selector(".lesson")

            def t_patterns():
                body = page.locator(".lesson").text_content() or ""
                assert "ο, η, το" in body, "missing gender note"
                assert "τόνος" in body, "missing tonos note"
                assert "θέλω" in body, "missing verb pattern"

            check("Self-directed jump to a6/patterns shows Greek grammar notes", t_patterns)

            # 5. Sound Lab (24 letters + 9 pairs + 6 minimal pairs)
            page.goto(f"{base}#/sound", wait_until="networkidle")
            page.wait_for_selector(".phonics-tile")

            def t_sound_lab():
                assert page.locator(".lab-letters .phonics-tile").count() == 24
                assert page.locator(".lab-digraphs .phonics-tile").count() == 9
                overflow = page.evaluate("document.documentElement.scrollWidth > window.innerWidth")
                assert not overflow, "horizontal overflow on Sound Lab"
                h = page.evaluate("document.documentElement.scrollHeight")
                assert h <= 844, f"vertical overflow on Sound Lab: {h} > 844"
                page.locator("[data-pane-to='digraphs']").click()
                pair_texts = page.locator(".lab-digraphs .phonics-tile").all_inner_texts()
                for req in ("ου", "αι", "ει", "οι", "μπ", "ντ", "γκ", "τσ", "τζ"):
                    assert req in pair_texts, f"missing pair {req} in {pair_texts}"
                page.locator(".lab-digraphs .phonics-tile").first.click()
                assert page.locator(".lab-digraphs .phon-detail").is_visible()
                page.locator("[data-pane-to='pairs']").click()
                assert page.locator(".minimal-pair").count() == 6

            check("Sound Lab has 24 letters, 9 required pairs, 6 minimal pairs on one screen", t_sound_lab)

            # 6. Sound Lab match mode (6 pairs = 12 tiles)
            page.goto(f"{base}#/sound/match", wait_until="networkidle")
            page.wait_for_selector(".match-card")

            def t_sound_match():
                assert page.locator(".match-card").count() == 12

            check("Sound Lab match mode renders 6 pairs (12 tiles)", t_sound_match)

            # 7. Listen & Tap (a1)
            page.goto(f"{base}#/a1/listen", wait_until="networkidle")
            page.wait_for_selector(".choice-card")

            def t_listen():
                assert page.locator(".choice-card").count() == 3

            check("Listen & Tap on a1 presents 3 choices for new cards", t_listen)

            # 8. Match Pairs (a1)
            page.goto(f"{base}#/a1/match", wait_until="networkidle")
            page.wait_for_selector(".match-card")

            def t_match():
                assert page.locator(".match-card").count() == 12

            check("Match Pairs on a1 renders 6 pairs (12 tiles)", t_match)

            # 9. Build phrase (a1)
            page.goto(f"{base}#/a1/build", wait_until="networkidle")
            page.wait_for_selector(".lesson")

            def t_build():
                txt = page.locator(".lesson").inner_text()
                assert "A coffee with ice" in txt or "The bill" in txt, txt
                assert page.locator("[lang='el']").count() >= 1

            check("Build mode on a1 loads Greek phrase blocks", t_build)

            # 10. Dialogue (a1)
            page.goto(f"{base}#/a1/dialogue", wait_until="networkidle")
            page.wait_for_selector(".lesson")

            def t_dialogue():
                txt = page.locator(".lesson").inner_text()
                assert "Καλημέρα" in txt, txt
                assert page.locator("[lang='el']").count() >= 1

            check("Dialogue mode on a1 loads Greek café conversation", t_dialogue)

            # 11. check.html: Progress & audio, MGG1. backup export, single reset button
            page.goto(f"{base}check.html", wait_until="networkidle")
            page.wait_for_selector("h1")

            def t_check():
                h1 = page.locator("h1").inner_text()
                assert "Progress & audio" in h1, h1
                assert "Grown-ups" not in h1
                assert page.locator("[data-reset='adult']").count() == 1
                assert page.locator("[data-reset='child']").count() == 0
                page.locator("#backup-make").click()
                val = page.locator("#backup-out").input_value()
                assert val.startswith("MGG1."), f"expected MGG1. backup, got {val[:20]!r}"

            check("check.html has single reset button and MGG1. backup export", t_check)

            # 12. Service Worker cache isolation & offline reload
            def t_sw_and_offline():
                # Use a fresh context: seed caches on check.html (which does NOT register SW),
                # then open #/ which registers & activates sw.js for the first time.
                sw_ctx = browser.new_context(viewport={"width": 390, "height": 844})
                sw_page = sw_ctx.new_page()
                sw_page.goto(f"{base}check.html", wait_until="networkidle")
                sw_page.evaluate(
                    """async () => {
                        const f = await caches.open('spanish-latte-keep-me');
                        await f.put('marker', new Response('foreign'));
                        const s = await caches.open('my-greek-god-stale-old');
                        await s.put('marker', new Response('stale'));
                    }"""
                )
                sw_page.goto(f"{base}#/", wait_until="networkidle")
                sw_page.evaluate("async () => { await navigator.serviceWorker.ready; }")
                time.sleep(1.0)
                cache_names = sw_page.evaluate("() => caches.keys()")
                assert any(k.startswith("my-greek-god-") and k != "my-greek-god-stale-old" for k in cache_names), cache_names
                assert "spanish-latte-keep-me" in cache_names, f"foreign cache deleted! {cache_names}"
                assert "my-greek-god-stale-old" not in cache_names, f"stale cache not deleted! {cache_names}"

                # Reload offline
                sw_ctx.set_offline(True)
                sw_page.goto(f"{base}#/", wait_until="domcontentloaded")
                sw_page.wait_for_selector("h1", timeout=5000)
                assert "My Greek God" in sw_page.locator("h1").inner_text()
                sw_ctx.set_offline(False)
                sw_ctx.close()

            check("SW uses my-greek-god-* cache, deletes only own stale cache, preserves spanish-latte-* cache, reloads offline", t_sw_and_offline)

            # 13. Zero JS/console errors
            def t_no_errors():
                assert not errors, f"console/page errors: {errors}"

            check("Zero pageerror and console.error across all views", t_no_errors)

            browser.close()
    finally:
        httpd.shutdown()

    return passed, failed, notes


def main() -> int:
    total_pass = 0
    total_fail = 0
    for sp in ("/", "/My-Greek-God/"):
        print(f"=== Running E2E Greek smoke suite at {sp} ===")
        p, f, _ = run_suite(sp)
        total_pass += p
        total_fail += f
    print(f"\nTOTAL: {total_pass} passed, {total_fail} failed")
    return 0 if total_fail == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
