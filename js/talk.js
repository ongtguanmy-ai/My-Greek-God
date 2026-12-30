// Lines for a real chat with a Greek colleague. You are a man; she is a woman; you use the informal "you".
// `you` is what you say (male voice). `her` is a likely reply (female voice).
export const TALK_TOPICS = Object.freeze([
  { id: 'hello', title: 'Say hello' },
  { id: 'work', title: 'Work day' },
  { id: 'food', title: 'Coffee and food' },
  { id: 'greece', title: 'Her and Greece' },
]);

const line = (id, topic, cue, el, phonetic, reply) => Object.freeze({
  id, topic, cue, el, phonetic,
  reply: reply ? Object.freeze({ id: `${id}_r`, el: reply[0], phonetic: reply[1], en: reply[2] }) : null,
});

export const TALK_LINES = Object.freeze([
  line('tk_hi', 'hello', 'Hi! How are you?', 'Γεια σου! Τι κάνεις;', 'YA soo! ti KA-nis?', ['Καλά, ευχαριστώ. Εσύ;', 'ka-LA, ef-ha-ri-STO. e-SI?', 'Good, thanks. You?']),
  line('tk_well', 'hello', "I'm good, thank you.", 'Καλά, ευχαριστώ.', 'ka-LA, ef-ha-ri-STO', null),
  line('tk_learning', 'hello', "I'm learning a bit of Greek.", 'Μαθαίνω λίγα ελληνικά.', 'ma-THE-no LI-gha e-li-ni-KA', ['Αλήθεια; Μπράβο!', 'a-LI-thya? BRA-vo!', 'Really? Well done!']),
  line('tk_mistake', 'hello', 'Tell me if I get it wrong.', 'Πες μου αν κάνω λάθος.', 'PES moo an KA-no LA-thos', ['Εντάξει, θα σου πω.', 'en-DAK-si, tha soo PO', "OK, I'll tell you."]),
  line('tk_slower', 'hello', 'Slower, please.', 'Πιο αργά, σε παρακαλώ.', 'pyo ar-GHA, se pa-ra-ka-LO', ['Ναι, βέβαια.', 'NE, VE-ve-a', 'Yes, of course.']),
  line('tk_say', 'hello', 'How do you say it in Greek?', 'Πώς το λένε στα ελληνικά;', 'POS to LE-ne sta e-li-ni-KA?', null),
  line('tk_again', 'hello', "I didn't catch that. Say it again?", 'Δεν κατάλαβα. Το λες ξανά;', 'then ka-TA-la-va. to LES ksa-NA?', null),

  line('tk_job', 'work', "How's work going?", 'Πώς πάει η δουλειά;', 'POS PA-i i thoo-LYA?', ['Καλά, αλλά έχω πολλή δουλειά.', 'ka-LA, a-LA E-ho po-LI thoo-LYA', "Fine, but I've got a lot on."]),
  line('tk_busy', 'work', "I've got a lot of work today.", 'Έχω πολλή δουλειά σήμερα.', 'E-ho po-LI thoo-LYA SI-me-ra', ['Κι εγώ!', 'ki e-GHO!', 'Me too!']),
  line('tk_tired', 'work', "I'm tired.", 'Είμαι κουρασμένος.', 'I-me koo-raz-ME-nos', ['Ναι, φαίνεσαι!', 'NE, FE-ne-se!', 'Yes, you look it!']),
  line('tk_help', 'work', 'Do you need help?', 'Χρειάζεσαι βοήθεια;', 'hri-A-ze-se vo-I-thi-a?', ['Όχι, ευχαριστώ.', 'O-hi, ef-ha-ri-STO', 'No, thank you.']),
  line('tk_finish', 'work', 'What time do you finish?', 'Τι ώρα τελειώνεις;', 'ti O-ra te-LYO-nis?', ['Στις πέντε.', 'stis PEN-de', 'At five.']),
  line('tk_strength', 'work', 'Good luck with the rest of your shift.', 'Καλή δύναμη!', 'ka-LI THI-na-mi!', ['Ευχαριστώ, επίσης!', 'ef-ha-ri-STO, e-PI-sis!', 'Thanks, you too!']),
  line('tk_tomorrow', 'work', 'See you tomorrow.', 'Τα λέμε αύριο.', 'ta LE-me AV-ri-o', ['Τα λέμε!', 'ta LE-me!', 'See you!']),

  line('tk_coffee', 'food', 'Would you like a coffee?', 'Θέλεις καφέ;', 'THE-lis ka-FE?', ['Ναι, ευχαριστώ!', 'NE, ef-ha-ri-STO!', 'Yes, thanks!']),
  line('tk_how', 'food', 'How do you take it?', 'Πώς τον πίνεις;', 'POS ton PI-nis?', ['Σκέτο, παρακαλώ.', 'SKE-to, pa-ra-ka-LO', 'No sugar, please.']),
  line('tk_lunch', 'food', 'Shall we go and eat?', 'Πάμε για φαγητό;', 'PA-me ya fa-yi-TO?', ['Πάμε!', 'PA-me!', "Let's go!"]),
  line('tk_eating', 'food', 'What are you eating?', 'Τι τρως;', 'ti TROS?', ['Μια σαλάτα.', 'mya sa-LA-ta', 'A salad.']),
  line('tk_enjoy', 'food', 'Enjoy your meal!', 'Καλή όρεξη!', 'ka-LI O-rek-si!', ['Ευχαριστώ!', 'ef-ha-ri-STO!', 'Thanks!']),
  line('tk_tasty', 'food', 'This is really tasty.', 'Είναι πολύ νόστιμο.', 'I-ne po-LI NOS-ti-mo', null),

  line('tk_from', 'greece', 'Where in Greece are you from?', 'Από πού είσαι στην Ελλάδα;', 'a-PO POO I-se stin e-LA-tha?', ['Από τη Θεσσαλονίκη.', 'a-PO ti the-sa-lo-NI-ki', 'From Thessaloniki.']),
  line('tk_miss', 'greece', 'Do you miss Greece?', 'Σου λείπει η Ελλάδα;', 'soo LI-pi i e-LA-tha?', ['Ναι, πάρα πολύ.', 'NE, PA-ra po-LI', 'Yes, very much.']),
  line('tk_go', 'greece', 'When are you next going to Greece?', 'Πότε θα πας στην Ελλάδα;', 'PO-te tha PAS stin e-LA-tha?', ['Το καλοκαίρι.', 'to ka-lo-KE-ri', 'In the summer.']),
  line('tk_plans', 'greece', 'What are you doing at the weekend?', 'Τι θα κάνεις το Σαββατοκύριακο;', 'ti tha KA-nis to sa-va-to-KI-rya-ko?', ['Θα ξεκουραστώ.', 'tha kse-koo-ra-STO', "I'm going to rest."]),
  line('tk_weekend', 'greece', 'Have a good weekend!', 'Καλό Σαββατοκύριακο!', 'ka-LO sa-va-to-KI-rya-ko!', ['Επίσης!', 'e-PI-sis!', 'You too!']),
]);
