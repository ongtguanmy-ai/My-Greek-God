import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LESSON1, planLesson, meaningChoices } from '../js/lesson.js';
import { readSpeak, gradeSpeak } from '../js/speak.js';

const clips = JSON.parse(readFileSync(new URL('../audio/manifest.json', import.meta.url))).clips;

test('every lesson word has a recording of that word', () => {
  const bare = (t) => t.replace(/[.!;]/g, '');
  for (const w of LESSON1) assert.equal(bare(clips[w.id].text), bare(w.el), w.id);
});

test('each word is heard and repeated before it is tested', () => {
  const steps = planLesson();
  assert.equal(steps.length, LESSON1.length * 4);
  for (const w of LESSON1) {
    const kinds = steps.filter((s) => s.word === w).map((s) => s.kind);
    assert.deepEqual(kinds, ['listen', 'repeat', 'recognise', 'say'], w.id);
  }
});

test('three different meanings are offered, one of them right', () => {
  planLesson().forEach((s, turn) => {
    const picks = meaningChoices(s.word, turn);
    assert.equal(new Set(picks).size, 3);
    assert.ok(picks.includes(s.word));
  });
});

test('finishing the lesson is remembered alongside speaking progress', () => {
  const s = readSpeak('{"lines":{},"lesson1":true}');
  assert.equal(readSpeak(JSON.stringify(gradeSpeak(s, 'tk_hi', true, 5))).lesson1, true);
});
