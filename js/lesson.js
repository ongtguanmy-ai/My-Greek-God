// Short lessons for someone who has never spoken Greek: each word is heard and repeated before it is tested.
// `id` points at a recording the app already has.
import { TALK_LINES } from './talk.js';

const word = (id, el, phonetic, en, note = '') => Object.freeze({ id, el, phonetic, en, note });

// A line or reply from the colleague chat, so its Greek and sound guide are written in one place only.
const TALK = new Map(TALK_LINES.flatMap((l) => [[l.id, l], ...(l.reply ? [[l.reply.id, l.reply]] : [])]));
const chat = (id, note = '') => {
  const l = TALK.get(id);
  return word(id, l.el, l.phonetic, l.cue || l.en, note);
};

export const LESSON1 = Object.freeze([
  word('a2_geia_sou', 'Γεια σου!', 'YA soo', 'Hi', 'For one person you know. It also means bye.'),
  word('a2_efharisto', 'Ευχαριστώ', 'ef-ha-ri-STO', 'Thank you'),
  word('a2_kali_mera', 'Παρακαλώ', 'pa-ra-ka-LO', "Please, or you're welcome"),
  word('tk_coffee_r', 'Ναι, ευχαριστώ', 'NE, ef-ha-ri-STO', 'Yes, thank you', 'Ναι sounds like "no" but means yes.'),
  word('tk_help_r', 'Όχι, ευχαριστώ', 'O-hi, ef-ha-ri-STO', 'No, thank you'),
  word('a2_ta_leme', 'Τα λέμε!', 'ta LE-me', 'See you!'),
]);

const LESSON2 = Object.freeze([
  word('a2_sygnomi', 'Συγγνώμη', 'si-GHNO-mi', 'Sorry, or excuse me'),
  word('a3_den_katalavaino', 'Δεν καταλαβαίνω', 'then ka-ta-la-VE-no', "I don't understand"),
  word('tk_slower', 'Πιο αργά, σε παρακαλώ', 'pyo ar-GHA, se pa-ra-ka-LO', 'Slower, please', 'σε παρακαλώ is the friendly "please", for someone you know.'),
  word('tk_again', 'Δεν κατάλαβα. Το λες ξανά;', 'then ka-TA-la-va. to LES ksa-NA?', "I didn't catch that. Say it again?", 'In Greek the ; is a question mark.'),
  word('tk_learning', 'Μαθαίνω λίγα ελληνικά', 'ma-THE-no LI-gha e-li-ni-KA', "I'm learning a bit of Greek"),
  word('tk_say', 'Πώς το λένε στα ελληνικά;', 'POS to LE-ne sta e-li-ni-KA?', 'How do you say it in Greek?', 'Point at something while you ask.'),
]);

const LESSON3 = Object.freeze([
  word('tk_coffee', 'Θέλεις καφέ;', 'THE-lis ka-FE?', 'Do you want a coffee?', 'This is the one to ask your colleague.'),
  word('phr_a1_coffee', 'Έναν καφέ με πάγο, παρακαλώ', 'E-nan ka-FE me PA-gho, pa-ra-ka-LO', 'An iced coffee, please'),
  word('dlg_a1_t2_ok', 'Χωρίς ζάχαρη, παρακαλώ', 'ho-RIS ZA-ha-ri, pa-ra-ka-LO', 'No sugar, please'),
  word('a1_poso_kanei', 'Πόσο κάνει;', 'PO-so KA-ni?', 'How much is it?'),
  word('a4_dehaste_karta', 'Δέχεστε κάρτα;', 'THE-he-ste KAR-ta?', 'Do you take card?'),
  word('phr_a1_bill', 'Τον λογαριασμό, παρακαλώ', 'ton lo-gha-ryaz-MO, pa-ra-ka-LO', 'The bill, please'),
]);

const LESSON4 = Object.freeze([
  chat('tk_job'),
  chat('tk_busy'),
  chat('tk_tired', 'You say κουρασμένος. A woman says κουρασμένη.'),
  chat('tk_finish'),
  chat('tk_strength', 'Said to someone who is still working. Greeks use it a lot.'),
  chat('tk_tomorrow'),
]);

const LESSON5 = Object.freeze([
  chat('tk_lunch'),
  chat('tk_eating'),
  chat('tk_enjoy', 'Say it when you see someone eating.'),
  chat('tk_tasty'),
  chat('tk_how', 'Τον means the coffee.'),
  chat('tk_how_r', 'Σκέτο is coffee with nothing in it.'),
]);

const LESSON6 = Object.freeze([
  word('a2_kalimera', 'Καλημέρα!', 'ka-li-ME-ra', 'Good morning'),
  word('a3_entaxei', 'Εντάξει', 'en-DAK-si', 'OK'),
  word('a3_vevaia', 'Βέβαια!', 'VE-ve-a', 'Of course!'),
  chat('tk_busy_r'),
  word('a3_lypamai', 'Λυπάμαι', 'li-PA-me', "I'm sorry to hear that"),
  chat('tk_weekend_r', 'The reply to any good wish: "you too".'),
]);

const LESSON7 = Object.freeze([
  chat('tk_from'),
  chat('tk_miss'),
  chat('tk_go'),
  chat('tk_go_r'),
  chat('tk_plans'),
  chat('tk_weekend'),
]);

const LESSON8 = Object.freeze([
  word('phr_a5_station', 'Πού είναι ο σταθμός;', 'POO I-ne o stath-MOS?', 'Where is the station?'),
  word('a3_pou_einai_i_toualeta', 'Πού είναι η τουαλέτα;', 'POO I-ne i too-a-LE-ta?', 'Where is the toilet?'),
  word('a5_dexia', 'δεξιά', 'dhek-si-A', 'right'),
  word('a5_aristera', 'αριστερά', 'a-ri-ste-RA', 'left'),
  word('a5_efthia', 'ευθεία', 'ef-THI-a', 'straight on'),
  word('a5_einai_konta', 'Είναι κοντά;', 'I-ne kon-DA?', 'Is it near?'),
]);

const LESSON9 = Object.freeze([
  word('a4_tha_ithela_afto', 'Θα ήθελα αυτό', 'tha I-the-la af-TO', "I'd like this one"),
  word('a4_pio_megalo', 'Έχετε πιο μεγάλο;', 'E-he-te pyo me-GHA-lo?', 'Do you have a bigger one?'),
  word('a4_me_metrita', 'με μετρητά', 'me me-tri-TA', 'in cash'),
  word('a4_ti_ora_anoigei', 'Τι ώρα ανοίγει;', 'ti O-ra a-NI-yi?', 'What time does it open?'),
  word('a4_simera', 'σήμερα', 'SI-me-ra', 'today'),
  word('a4_avrio', 'αύριο', 'AV-ri-o', 'tomorrow'),
]);

/** `route` follows #/speak/, `flag` is what gets saved once the lesson is finished. */
export const LESSONS = Object.freeze([
  Object.freeze({ n: 1, route: 'start', flag: 'lesson1', title: 'First words', blurb: 'New to Greek? Six first words', words: LESSON1 }),
  Object.freeze({ n: 2, route: 'lesson2', flag: 'lesson2', title: 'Getting unstuck', blurb: 'Six phrases for when you get stuck', words: LESSON2 }),
  Object.freeze({ n: 3, route: 'lesson3', flag: 'lesson3', title: 'Coffee', blurb: 'Six phrases for the coffee shop', words: LESSON3 }),
  Object.freeze({ n: 4, route: 'lesson4', flag: 'lesson4', title: 'Work day', blurb: 'Six things to say at work', words: LESSON4 }),
  Object.freeze({ n: 5, route: 'lesson5', flag: 'lesson5', title: 'Lunch and coffee', blurb: 'Six phrases for lunch and coffee', words: LESSON5 }),
  Object.freeze({ n: 6, route: 'lesson6', flag: 'lesson6', title: 'Quick answers', blurb: 'Six quick answers', words: LESSON6 }),
  Object.freeze({ n: 7, route: 'lesson7', flag: 'lesson7', title: 'Her and Greece', blurb: 'Six things to ask about her and Greece', words: LESSON7 }),
  Object.freeze({ n: 8, route: 'lesson8', flag: 'lesson8', title: 'Getting around', blurb: 'Six phrases for finding your way', words: LESSON8 }),
  Object.freeze({ n: 9, route: 'lesson9', flag: 'lesson9', title: 'Shopping', blurb: 'Six phrases for shops', words: LESSON9 }),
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
