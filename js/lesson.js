// Lesson 1 for someone who has never spoken Greek: each word is heard and repeated before it is tested.
// `id` points at a recording the app already has.
const word = (id, el, phonetic, en, note = '') => Object.freeze({ id, el, phonetic, en, note });

export const LESSON1 = Object.freeze([
  word('a2_geia_sou', 'Γεια σου!', 'YA soo', 'Hi', 'For one person you know. It also means bye.'),
  word('a2_efharisto', 'Ευχαριστώ', 'ef-ha-ri-STO', 'Thank you'),
  word('a2_kali_mera', 'Παρακαλώ', 'pa-ra-ka-LO', "Please, or you're welcome"),
  word('tk_coffee_r', 'Ναι, ευχαριστώ', 'NE, ef-ha-ri-STO', 'Yes, thank you', 'Ναι sounds like "no" but means yes.'),
  word('tk_help_r', 'Όχι, ευχαριστώ', 'O-hi, ef-ha-ri-STO', 'No, thank you'),
  word('a2_ta_leme', 'Τα λέμε!', 'ta LE-me', 'See you!'),
]);

/** Two words at a time: hear and repeat both, pick their meanings, then say them from English. */
export function planLesson(words = LESSON1) {
  const steps = [];
  for (let i = 0; i < words.length; i += 2) {
    const pair = words.slice(i, i + 2);
    for (const w of pair) steps.push({ kind: 'listen', word: w }, { kind: 'repeat', word: w });
    for (const w of [...pair].reverse()) steps.push({ kind: 'recognise', word: w });
    for (const w of pair) steps.push({ kind: 'say', word: w });
  }
  return steps;
}

/** The right meaning plus two others, in an order that changes from step to step. */
export function meaningChoices(w, turn, words = LESSON1) {
  const others = words.filter((o) => o.id !== w.id);
  const picks = [others[turn % others.length], others[(turn + 2) % others.length]];
  picks.splice(turn % 3, 0, w);
  return picks;
}
