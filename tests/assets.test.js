// Every drawing, recording and icon the app refers to must exist and match the lesson text.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { CARDS, UNITS, PHRASES, DIALOGUES, MINIMAL_PAIRS } from '../js/words.js';
import { TALK_LINES } from '../js/talk.js';
import { listKnownArtIds, renderArt } from '../js/art.js';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const onDisk = (p) => existsSync(new URL(p, root));

test('every card, unit, phrase and dialogue scene has its own drawing', () => {
  const known = new Set(listKnownArtIds());
  const wanted = [
    ...CARDS.map((c) => c.artId), ...UNITS.map((u) => u.iconId),
    ...PHRASES.map((p) => p.artId), ...DIALOGUES.map((d) => d.sceneArtId), 'logo_greek', 'unit_sound',
  ];
  assert.deepEqual(wanted.filter((id) => !known.has(id)), []);
});

test('number drawings show exactly 1 to 10 dots', () => {
  for (let n = 1; n <= 10; n += 1) {
    assert.equal((renderArt(`count_${n}`).match(/class="count-dot"/g) || []).length, n);
  }
});

test('manifest recordings are valid and no stray audio files exist', () => {
  const { locale, clips } = JSON.parse(read('audio/manifest.json'));
  assert.equal(locale, 'el-GR');
  const lines = new Map();
  const add = (id, text) => lines.set(id, text.normalize('NFC'));
  CARDS.forEach((c) => add(c.id, c.carrierText || c.ttsText || c.el));
  MINIMAL_PAIRS.forEach((m) => { add(m.audioIdA, m.a); add(m.audioIdB, m.b); });
  PHRASES.forEach((p) => add(p.audioId, p.el));
  DIALOGUES.forEach((d) => d.turns.forEach((t) => {
    add(t.audioId, t.promptEl);
    t.choices.forEach((c) => { add(c.audioId, c.textEl); if (c.replyEl) add(c.replyAudioId, c.replyEl); });
  }));
  TALK_LINES.forEach((l) => { add(l.id, l.el); if (l.reply) add(l.reply.id, l.reply.el); });
  const clipIds = Object.keys(clips).sort();
  if (clipIds.length > 0) {
    assert.deepEqual(clipIds, [...lines.keys()].sort());
  }
  const used = new Set(['manifest.json']);
  for (const id of clipIds) {
    assert.ok(lines.has(id), id);
    assert.equal(clips[id].text, lines.get(id), id);
    for (const url of [clips[id].audioUrl, clips[id].slowUrl]) {
      assert.match(url, /^audio\/[\w-]+\.mp3$/);
      assert.ok(onDisk(url) && statSync(new URL(url, root)).size > 1000, url);
      used.add(url.slice('audio/'.length));
    }
  }
  assert.deepEqual(readdirSync(new URL('audio/', root)).filter((f) => !f.startsWith('.') && !used.has(f)), []);
});

test('app icons exist and use relative paths', () => {
  const { icons, start_url: start } = JSON.parse(read('manifest.webmanifest'));
  assert.ok(!start.startsWith('/'));
  for (const { src } of icons) assert.ok(!src.startsWith('/') && onDisk(src), src);
});
