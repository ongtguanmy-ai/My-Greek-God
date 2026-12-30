import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LOCALE,
  TRACKS,
  UNITS,
  UNIT_BY_ID,
  CARDS,
  CARD_BY_ID,
  PHONICS_IDS,
  MINIMAL_PAIRS,
  PHRASES,
  DIALOGUES,
  PATTERN_NOTES,
  TOO_ALIKE,
  stripForSyllableCheck,
} from '../js/words.js';
import { pickDistractors, planMatchRound } from '../js/session.js';

const COMBINING_MARKS_RE = /[\u0300-\u036f]/;
const REWARD_BLOAT_KEYS = new Set([
  'coins',
  'gems',
  'stars',
  'streak',
  'streaks',
  'lives',
  'hearts',
  'xp',
  'trophy',
  'trophies',
  'shop',
  'wardrobe',
  'confetti',
  'loot',
  'leaderboard',
]);

function collectStrings(value, path = 'root', out = []) {
  if (typeof value === 'string') {
    out.push({ path, value });
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) => collectStrings(item, `${path}[${idx}]`, out));
    return out;
  }
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      collectStrings(value[key], `${path}.${key}`, out);
    }
  }
  return out;
}

function assertDeepFrozen(value, path = 'root') {
  if (!value || typeof value !== 'object') return;
  assert.equal(Object.isFrozen(value), true, `${path} should be frozen`);
  for (const key of Reflect.ownKeys(value)) {
    assertDeepFrozen(value[key], `${path}.${String(key)}`);
  }
}

function collectObjectKeys(value, out = new Set()) {
  if (!value || typeof value !== 'object') return out;
  if (Array.isArray(value)) {
    for (const item of value) collectObjectKeys(item, out);
    return out;
  }
  for (const key of Object.keys(value)) {
    out.add(key.toLowerCase());
    collectObjectKeys(value[key], out);
  }
  return out;
}

test('locale, tracks, and curriculum counts match Modern Greek contract', () => {
  assert.equal(LOCALE, 'el-GR');
  assert.deepEqual([...TRACKS], ['adult']);
  assert.equal(UNITS.length, 6);
  assert.equal(UNITS.filter((u) => u.track === 'adult').length, 6);
  assert.equal(CARDS.length, 93);
  assert.equal(CARDS.filter((c) => c.track === 'adult').length, 93);
  assert.equal(CARDS.filter((c) => c.unitId === 'sound').length, 33);
  assert.equal(PHONICS_IDS.length, 33);
  assert.equal(DIALOGUES.length, 3);

  const noteIds = new Set(PATTERN_NOTES.map((n) => n.id));
  for (const required of [
    'gender_o_i_to',
    'verb_tiles',
    'tonos_stress',
    'polite_plural',
    'greek_questions',
    'word_pairs_sounds',
  ]) {
    assert.equal(noteIds.has(required), true, `Missing pattern note ${required}`);
  }
});

test('all curriculum strings are UTF-8 NFC with zero combining marks or em-dashes', () => {
  const datasets = {
    UNITS,
    CARDS,
    MINIMAL_PAIRS,
    PHRASES,
    DIALOGUES,
    PATTERN_NOTES,
    TOO_ALIKE,
  };
  for (const [name, data] of Object.entries(datasets)) {
    const strings = collectStrings(data, name);
    for (const { path, value } of strings) {
      assert.equal(value, value.normalize('NFC'), `${path} is not NFC: ${value}`);
      assert.equal(COMBINING_MARKS_RE.test(value), false, `${path} has combining mark: ${value}`);
      assert.equal(value.includes('\u2014'), false, `${path} contains em-dash: ${value}`);
      assert.equal(value.includes(' \u2013 '), false, `${path} contains spaced en-dash: ${value}`);
    }
  }
});

test('every card has exact syllables join match and valid stress indices', () => {
  for (const card of CARDS) {
    assert.equal(Array.isArray(card.syllables) && card.syllables.length > 0, true, card.id);
    assert.equal(
      stripForSyllableCheck(card.el),
      stripForSyllableCheck(card.syllables.join('')),
      `Syllable mismatch on ${card.id}: ${card.el} vs ${card.syllables.join('-')}`
    );
    assert.equal(Array.isArray(card.stress) && card.stress.length > 0, true, card.id);
    const seen = new Set();
    for (const idx of card.stress) {
      assert.equal(Number.isInteger(idx), true, `${card.id} non-integer stress`);
      assert.equal(idx >= 0 && idx < card.syllables.length, true, `${card.id} stress OOB: ${idx}`);
      assert.equal(seen.has(idx), false, `${card.id} duplicate stress idx: ${idx}`);
      seen.add(idx);
    }
  }

  // Leading syllable "la" in "lata" must not be stripped by stripForSyllableCheck.
  assert.equal(stripForSyllableCheck('lata'), 'lata');
  assert.equal(stripForSyllableCheck('ο καφές'), 'καφέσ');
  assert.equal(stripForSyllableCheck('η πόλη'), 'πόλη');
  assert.equal(stripForSyllableCheck('το γάλα'), 'γάλα');
  assert.equal(stripForSyllableCheck('ένας καφές'), 'καφέσ');
  assert.equal(stripForSyllableCheck('ένα λεπτό'), 'λεπτό');
  assert.equal(stripForSyllableCheck('η τουαλέτα'), 'τουαλέτα');
});

test('zero duplicate IDs and valid unit/card/dialogue/pattern references', () => {
  const checkUnique = (items, label) => {
    const seen = new Set();
    for (const item of items) {
      assert.equal(typeof item.id === 'string' && item.id.length > 0, true, `${label} empty id`);
      assert.equal(seen.has(item.id), false, `Duplicate ${label} id: ${item.id}`);
      seen.add(item.id);
    }
    return seen;
  };

  const unitIds = checkUnique(UNITS, 'UNITS');
  const cardIds = checkUnique(CARDS, 'CARDS');
  checkUnique(MINIMAL_PAIRS, 'MINIMAL_PAIRS');
  checkUnique(PHRASES, 'PHRASES');
  const dialogueIds = checkUnique(DIALOGUES, 'DIALOGUES');
  const patternIds = checkUnique(PATTERN_NOTES, 'PATTERN_NOTES');

  const assignedCards = new Set();
  for (const unit of UNITS) {
    assert.equal(new Set(unit.cardIds).size, unit.cardIds.length, `Duplicate cardId in ${unit.id}`);
    for (const id of unit.cardIds) {
      assert.equal(cardIds.has(id), true, `Unit ${unit.id} references missing card ${id}`);
      assert.equal(CARD_BY_ID[id].unitId, unit.id, `Card ${id} unitId mismatch`);
      assert.equal(CARD_BY_ID[id].track, unit.track, `Card ${id} track mismatch`);
      assignedCards.add(id);
    }
    if (unit.dialogueId) {
      assert.equal(dialogueIds.has(unit.dialogueId), true, `Missing dialogue ${unit.dialogueId}`);
    }
    for (const pid of unit.patternNoteIds) {
      assert.equal(patternIds.has(pid), true, `Missing pattern note ${pid}`);
    }
  }

  for (const card of CARDS) {
    if (card.unitId === 'sound') {
      assert.equal(card.track, 'adult', card.id);
      assert.equal(PHONICS_IDS.includes(card.id), true, card.id);
    } else {
      assert.equal(unitIds.has(card.unitId), true, card.id);
      assert.equal(assignedCards.has(card.id), true, `Unassigned card ${card.id}`);
    }
  }
});

test('TOO_ALIKE guards are valid and distractor / Match boards are feasible', () => {
  const seenPairs = new Set();
  const conflictMap = new Map();
  const addConflict = (a, b) => {
    if (!conflictMap.has(a)) conflictMap.set(a, new Set());
    conflictMap.get(a).add(b);
  };

  for (const pair of TOO_ALIKE) {
    assert.equal(Array.isArray(pair) && pair.length === 2, true);
    const [a, b] = pair;
    assert.notEqual(a, b, `Self pair in TOO_ALIKE: ${a}`);
    assert.equal(Object.hasOwn(CARD_BY_ID, a), true, `Unknown TOO_ALIKE id: ${a}`);
    assert.equal(Object.hasOwn(CARD_BY_ID, b), true, `Unknown TOO_ALIKE id: ${b}`);
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    assert.equal(seenPairs.has(key), false, `Duplicate TOO_ALIKE pair: ${key}`);
    seenPairs.add(key);
    addConflict(a, b);
    addConflict(b, a);
  }

  // Every unit must support non-confusable distractors for up to 3 (child) / 4 (adult) choices.
  for (const unit of UNITS) {
    const need = unit.track === 'child' ? 2 : 3;
    for (const targetId of unit.cardIds) {
      const distractors = pickDistractors(targetId, unit.cardIds, need, `unit-${unit.id}-${targetId}`);
      assert.equal(distractors.length, need, `Unit ${unit.id} lacks distractors for ${targetId}`);
      for (const d of distractors) {
        assert.notEqual(d, targetId);
        assert.equal(conflictMap.get(targetId)?.has(d) ?? false, false);
      }
    }

    const expectedPairs = unit.track === 'child' ? 4 : 6;
    const board = planMatchRound(unit.track, unit.id, `match-${unit.id}`);
    assert.equal(board.length, expectedPairs, `Match board size mismatch for ${unit.id}`);
    for (let i = 0; i < board.length; i++) {
      for (let j = i + 1; j < board.length; j++) {
        assert.notEqual(board[i].cardId, board[j].cardId);
        assert.equal(
          conflictMap.get(board[i].cardId)?.has(board[j].cardId) ?? false,
          false,
          `Conflict in ${unit.id} match board: ${board[i].cardId} vs ${board[j].cardId}`
        );
      }
    }
  }

  // Phonics Lab distractor and match board feasibility.
  for (const phId of PHONICS_IDS) {
    const distractors = pickDistractors(phId, PHONICS_IDS, 3, `ph-${phId}`);
    assert.equal(distractors.length, 3, `Phonics lacks distractors for ${phId}`);
    for (const d of distractors) {
      assert.equal(conflictMap.get(phId)?.has(d) ?? false, false);
    }
  }
  const phBoard = planMatchRound('adult', 'sound', 'ph-match');
  assert.equal(phBoard.length, 6);
});

test('Greek noun genders use ο/η/το and adult cards contain Greek script', () => {
  assert.equal(CARD_BY_ID.a1_kafes.gender, 'm');
  assert.equal(CARD_BY_ID.a1_kafes.article, 'ένας');
  assert.equal(CARD_BY_ID.a1_logariasmos.gender, 'm');
  assert.equal(CARD_BY_ID.a1_logariasmos.article, 'ο');
  assert.equal(CARD_BY_ID.a6_polli.gender, 'f');
  assert.equal(CARD_BY_ID.a6_polli.article, 'η');
  assert.equal(CARD_BY_ID.a1_gala.gender, 'n');
  assert.equal(CARD_BY_ID.a1_gala.article, 'το');
  assert.equal(CARD_BY_ID.a6_provlima.gender, 'n');
  assert.equal(CARD_BY_ID.a6_provlima.article, 'το');

  const adultCards = CARDS.filter((c) => c.track === 'adult' && c.unitId !== 'sound');
  assert.equal(adultCards.length, 60);
  for (const card of adultCards) {
    assert.match(card.el, /[\u0370-\u03FF]/, `Expected Greek letters in ${card.id}: ${card.el}`);
    assert.ok(card.phonetic && card.phonetic.length > 0, `Missing phonetic guide for ${card.id}`);
    assert.match(card.phonetic, /(?:^|[\s-])[A-Z]+(?:$|[\s-.,!?])/, `Expected CAPS stressed syllable in ${card.id}: ${card.phonetic}`);
    assert.ok(card.en && card.en.length > 0, `Missing English translation for ${card.id}`);
  }

  const phCards = PHONICS_IDS.map((id) => CARD_BY_ID[id]);
  assert.equal(phCards.filter((c) => c.group === 'vowel' || c.group === 'consonant').length, 24);
  const pairTexts = new Set(phCards.filter((c) => c.group === 'pair').map((c) => c.el));
  for (const req of ['ου', 'αι', 'ει', 'οι', 'μπ', 'ντ', 'γκ', 'τσ', 'τζ']) {
    assert.equal(pairTexts.has(req), true, `Missing required Greek letter pair ${req}`);
  }
  for (const mp of MINIMAL_PAIRS) {
    assert.match(mp.a, /[\u0370-\u03FF]/);
    assert.match(mp.b, /[\u0370-\u03FF]/);
  }
});

test('Modern Greek conventions: question mark semicolon, monosyllabic/tonos, zero Spanish defaults', () => {
  assert.match(CARD_BY_ID.a1_poso_kanei.el, /;$/);
  assert.match(CARD_BY_ID.a2_apo_pou_eisai.el, /;$/);
  assert.match(CARD_BY_ID.a3_pou_einai_i_toualeta.el, /;$/);
  assert.match(CARD_BY_ID.a4_dehaste_karta.el, /;$/);
  assert.match(CARD_BY_ID.a5_einai_konta.el, /;$/);

  for (const card of CARDS.filter((c) => c.track === 'adult')) {
    assert.equal(card.el.includes('?'), false, `Use Greek semicolon ; not ? in ${card.id}`);
    assert.equal(/¿|¡/.test(card.el), false, `Spanish inverted punctuation found in ${card.id}`);
  }

  for (const d of DIALOGUES) {
    assert.match(d.titleEl, /[\u0370-\u03FF]/);
    for (const t of d.turns) {
      assert.match(t.promptEl, /[\u0370-\u03FF]/);
      for (const ch of t.choices) {
        assert.match(ch.textEl, /[\u0370-\u03FF]/);
      }
    }
  }
});

test('PHRASES and DIALOGUES are structurally sound', () => {
  for (const phrase of PHRASES) {
    assert.equal(TRACKS.includes(phrase.track), true, phrase.id);
    assert.equal(Object.hasOwn(UNIT_BY_ID, phrase.unitId), true, phrase.id);
    assert.equal(UNIT_BY_ID[phrase.unitId].track, phrase.track, phrase.id);
    assert.equal(phrase.blocks.length >= 2, true, phrase.id);
    assert.equal(phrase.distractors.length >= 1, true, phrase.id);

    const tileIds = [...phrase.blocks, ...phrase.distractors].map((t) => t.id);
    assert.equal(new Set(tileIds).size, tileIds.length, `Duplicate tile id in ${phrase.id}`);

    const joined = phrase.blocks.map((b) => b.text).join(' ').replace(/\s+/g, ' ').trim();
    assert.equal(joined, phrase.el.replace(/\s+/g, ' ').trim(), `Block join mismatch in ${phrase.id}`);
  }

  for (const dlg of DIALOGUES) {
    assert.equal(TRACKS.includes(dlg.track), true, dlg.id);
    assert.equal(Object.hasOwn(UNIT_BY_ID, dlg.unitId), true, dlg.id);
    assert.equal(dlg.turns.length >= 3 && dlg.turns.length <= 5, true, dlg.id);

    const turnIds = new Set();
    for (const turn of dlg.turns) {
      assert.equal(turnIds.has(turn.id), false, `${dlg.id} duplicate turn ${turn.id}`);
      turnIds.add(turn.id);
      assert.equal(turn.choices.length >= 2, true, `${dlg.id}.${turn.id}`);
      const choiceIds = new Set();
      let correctCount = 0;
      for (const choice of turn.choices) {
        assert.equal(choiceIds.has(choice.id), false, `${dlg.id}.${turn.id} duplicate choice`);
        choiceIds.add(choice.id);
        if (choice.correct) {
          correctCount += 1;
          assert.ok(choice.replyEl && choice.replyEn, `${dlg.id}.${turn.id}.${choice.id} reply`);
        } else {
          assert.ok(choice.hintEn, `${dlg.id}.${turn.id}.${choice.id} hintEn`);
        }
      }
      assert.equal(correctCount, 1, `${dlg.id}.${turn.id} must have exactly 1 correct choice`);
    }
  }
});

test('exports are deeply frozen, maps have null prototype, zero DOM refs, zero reward bloat', () => {
  assert.equal(Object.getPrototypeOf(UNIT_BY_ID), null);
  assert.equal(Object.getPrototypeOf(CARD_BY_ID), null);
  assertDeepFrozen(TRACKS, 'TRACKS');
  assertDeepFrozen(UNITS, 'UNITS');
  assertDeepFrozen(UNIT_BY_ID, 'UNIT_BY_ID');
  assertDeepFrozen(CARDS, 'CARDS');
  assertDeepFrozen(CARD_BY_ID, 'CARD_BY_ID');
  assertDeepFrozen(PHONICS_IDS, 'PHONICS_IDS');
  assertDeepFrozen(MINIMAL_PAIRS, 'MINIMAL_PAIRS');
  assertDeepFrozen(PHRASES, 'PHRASES');
  assertDeepFrozen(DIALOGUES, 'DIALOGUES');
  assertDeepFrozen(PATTERN_NOTES, 'PATTERN_NOTES');
  assertDeepFrozen(TOO_ALIKE, 'TOO_ALIKE');

  const keys = collectObjectKeys({ UNITS, CARDS, MINIMAL_PAIRS, PHRASES, DIALOGUES, PATTERN_NOTES });
  for (const bad of REWARD_BLOAT_KEYS) {
    assert.equal(keys.has(bad), false, `Forbidden reward key found in words.js: ${bad}`);
  }

  const src = readFileSync(new URL('../js/words.js', import.meta.url), 'utf8');
  assert.equal(/\b(?:window|document|localStorage|sessionStorage|navigator)\b/.test(src), false);
});
