import test from 'node:test';
import assert from 'node:assert/strict';
import { TALK_LINES, TALK_TOPICS } from '../js/talk.js';
import { NEW_PER_DAY, planSpeak, gradeSpeak, readSpeak } from '../js/speak.js';
import { encodeBackup, decodeBackup, defaultState, defaultPrefs } from '../js/session.js';

test('every speaking line has a topic, Greek, a sound guide and a unique id', () => {
  const ids = TALK_LINES.flatMap((l) => [l.id, ...(l.reply ? [l.reply.id] : [])]);
  assert.equal(new Set(ids).size, ids.length);
  for (const l of TALK_LINES) {
    assert.ok(TALK_TOPICS.some((t) => t.id === l.topic), l.id);
    assert.ok(l.cue && l.phonetic && /[α-ωά-ώ]/i.test(l.el), l.id);
  }
});

test('a day has five new lines and grading them does not pull in more', () => {
  let s = readSpeak(null);
  const first = planSpeak(s, 100);
  assert.equal(first.length, NEW_PER_DAY);
  for (const id of first) s = gradeSpeak(s, id, true, 100);
  assert.deepEqual(planSpeak(s, 100), []);
  assert.deepEqual(planSpeak(s, 101).slice(0, 5), first);
  assert.equal(planSpeak(s, 101).length, 10);
});

test('good goes space a line out; a miss brings it back the same day', () => {
  let s = readSpeak(null);
  const id = TALK_LINES[0].id;
  s = gradeSpeak(s, id, true, 10);
  assert.equal(s.lines[id].due, 11);
  s = gradeSpeak(s, id, true, 11);
  assert.equal(s.lines[id].due, 13);
  s = gradeSpeak(s, id, false, 13);
  assert.deepEqual(s.lines[id], { box: 0, due: 13, first: 10 });
});

test('speaking progress survives a backup and bad data is dropped', () => {
  const s = gradeSpeak(readSpeak(null), TALK_LINES[0].id, true, 10);
  const back = decodeBackup(encodeBackup(defaultState('adult'), defaultPrefs(), JSON.stringify(s)));
  assert.deepEqual(readSpeak(back.speak), s);
  assert.equal(decodeBackup(encodeBackup(defaultState('adult'), defaultPrefs())).speak, null);
  assert.deepEqual(readSpeak('{"lines":{"nope":{"box":1,"due":1,"first":1}}}').lines, {});
  assert.deepEqual(readSpeak('not json').lines, {});
});
