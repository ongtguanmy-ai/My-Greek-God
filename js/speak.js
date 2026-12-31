// Speaking practice: see the English, say it aloud, then check. Spaced over days (Leitner boxes).
import { TALK_LINES, TALK_TOPICS } from './talk.js';
import { LESSONS, planLesson, meaningChoices } from './lesson.js';
import { playClip, stopAudio, unlockAudio } from './audio.js';
import { isMicSupported, startRecording, playLastEcho } from './record.js';

export const SPEAK_KEY = 'mgg1-speak';
export const NEW_PER_DAY = 5;
const GAPS = [1, 2, 4, 7]; // days until a line comes back, after 1, 2, 3, 4 good goes
const BY_ID = Object.fromEntries(TALK_LINES.map((l) => [l.id, l]));

export function today(now = new Date()) {
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
}

export function readSpeak(raw) {
  const out = { v: 1, lines: {} };
  let data = raw;
  if (typeof raw === 'string') { try { data = JSON.parse(raw); } catch { return out; } }
  for (const [id, e] of Object.entries((data && data.lines) || {})) {
    if (BY_ID[id] && e && Number.isInteger(e.box) && Number.isInteger(e.due) && Number.isInteger(e.first)) {
      out.lines[id] = { box: Math.max(0, Math.min(GAPS.length, e.box)), due: e.due, first: e.first };
    }
  }
  for (const { flag } of LESSONS) if (data && data[flag] === true) out[flag] = true;
  return out;
}

/** Lines due for review, then up to NEW_PER_DAY new ones (counting any already started today). */
export function planSpeak(state, day) {
  const due = TALK_LINES.filter((l) => state.lines[l.id] && state.lines[l.id].due <= day).map((l) => l.id);
  const startedToday = Object.values(state.lines).filter((e) => e.first === day).length;
  const fresh = TALK_LINES.filter((l) => !state.lines[l.id]).slice(0, Math.max(0, NEW_PER_DAY - startedToday)).map((l) => l.id);
  return [...due, ...fresh];
}

export function gradeSpeak(state, id, good, day) {
  const old = state.lines[id] || { box: 0, first: day };
  const box = good ? Math.min(GAPS.length, old.box + 1) : 0;
  return { ...state, lines: { ...state.lines, [id]: { box, due: good ? day + GAPS[box - 1] : day, first: old.first } } };
}

function load() {
  try { return readSpeak(localStorage.getItem(SPEAK_KEY)); } catch { return readSpeak(null); }
}
function save(state) {
  try { localStorage.setItem(SPEAK_KEY, JSON.stringify(state)); } catch { /* private mode: lasts until reload */ }
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const btn = (action, label, cls, data = '') => `<button type="button" class="btn ${cls}" data-speak="${action}" ${data}>${label}</button>`;
const say = (id, text, slow = false) => { unlockAudio(); playClip(id, { text, slow }); };

let state = load();
let run = null; // { queue, pos, graded, shown }
let lesson = null; // { info, steps, pos, shown, picked }
let root = null;
let mic = null;

function top(title, back = '#/speak', backLabel = 'All practice') {
  return `<div class="lesson-top"><p><a class="nav-link" href="${back}">← ${backLabel}</a></p><h1>${esc(title)}</h1></div>`;
}

export function renderSpeak(app, sub) {
  root = app;
  state = load();
  run = null;
  lesson = null;
  const info = LESSONS.find((x) => x.route === sub);
  if (info) { lesson = { info, steps: planLesson(info.words), pos: 0, shown: false, picked: null }; return drawLesson(); }
  if (sub === 'lines') return renderList();
  if (sub === 'today') return start(planSpeak(state, today()), true);
  const topic = TALK_TOPICS.find((t) => t.id === sub);
  if (topic) return start(TALK_LINES.filter((l) => l.topic === sub).map((l) => l.id), false, topic.title);
  const n = planSpeak(state, today()).length;
  const known = Object.values(state.lines).filter((e) => e.box >= 2).length;
  app.innerHTML = `<section class="speak">${top('Talk to your colleague', '#/', 'Home')}
    <p>Say each line out loud before you look. ${known} of ${TALK_LINES.length} lines are sticking.</p>
    ${n ? `<a class="btn btn-primary speak-main" href="#/speak/today">Practise today's ${n} lines</a>`
      : '<p class="speak-done">Done for today. Come back tomorrow, or rehearse a chat below.</p>'}
    <h2>Rehearse a chat</h2>
    <div class="speak-topics">${TALK_TOPICS.map((t) => `<a class="btn btn-quiet" href="#/speak/${t.id}">${esc(t.title)}</a>`).join('')}</div>
    <p><a class="nav-link" href="#/speak/lines">See all lines before you meet her</a></p>
  </section>`;
  return undefined;
}

function renderList() {
  root.innerHTML = `<section class="speak">${top('All lines')}${TALK_TOPICS.map((t) => `<h2>${esc(t.title)}</h2><ul class="speak-list">${
    TALK_LINES.filter((l) => l.topic === t.id).map((l) => `<li><button type="button" data-speak="play" data-id="${l.id}">
      <span class="speak-cue">${esc(l.cue)}</span><span class="speak-el" lang="el">${esc(l.el)}</span><span class="phonetic-guide">${esc(l.phonetic)}</span></button></li>`).join('')
  }</ul>`).join('')}</section>`;
}

function nextLink(info) {
  const next = LESSONS.find((x) => x.n === info.n + 1);
  return next
    ? `<a class="btn btn-primary speak-main" href="#/speak/${next.route}">Next: lesson ${next.n}</a>`
    : '<a class="btn btn-primary speak-main" href="#/speak">Next: talk to your colleague</a>';
}

function drawLesson() {
  stopAudio();
  const { info } = lesson;
  const step = lesson.steps[lesson.pos];
  if (!step) {
    state = { ...state, [info.flag]: true };
    save(state);
    root.innerHTML = `<section class="speak">${top(`Lesson ${info.n} done`, '#/', 'Home')}
      <p>You can now say:</p>
      <ul class="speak-list">${info.words.map((w) => `<li><button type="button" data-speak="word" data-id="${w.id}">
        <span class="speak-el" lang="el">${esc(w.el)}</span><span class="speak-cue">${esc(w.en)}</span></button></li>`).join('')}</ul>
      ${nextLink(info)}</section>`;
    return undefined;
  }
  const w = step.word;
  const teach = step.kind === 'listen' || step.kind === 'repeat';
  const greek = `<p class="speak-el speak-el--big" lang="el">${esc(w.el)}</p><p class="phonetic-guide">${esc(w.phonetic)}</p>`;
  const audio = `<div class="audio-controls">${btn('word', 'Hear it', 'btn-primary', `data-id="${w.id}"`)}${btn('word-slow', 'Slow', 'btn-quiet', `data-id="${w.id}"`)}</div>`;
  let title; let body; let actions;
  if (teach) {
    title = step.kind === 'listen' ? 'Listen' : 'Say it with the voice';
    body = `<p class="speak-ask">${step.kind === 'listen' ? 'Nothing to answer yet. Play it as often as you like.' : 'Say it out loud with the slow voice, then at normal speed.'}</p>
      ${greek}<p class="speak-cue">${esc(w.en)}</p>${audio}
      ${w.note ? `<p class="speak-ask">${esc(w.note)}</p>` : ''}
      ${lesson.pos === 0 ? '<p class="speak-ask">The line under the Greek shows how to say it. Say the CAPITALS a little more strongly.</p>' : ''}`;
    actions = btn('forward', step.kind === 'listen' ? 'Next' : 'I said it', 'btn-sage speak-main');
  } else if (step.kind === 'recognise') {
    title = 'What does it mean?';
    const done = lesson.picked !== null;
    body = `${greek}${audio}
      <div class="speak-choices">${meaningChoices(w, lesson.pos, info.words).map((c) => `<button type="button" class="btn ${done && c.id === w.id ? 'btn-sage' : 'btn-quiet'}" data-speak="pick" data-id="${c.id}" ${done ? 'disabled' : ''}>${esc(c.en)}</button>`).join('')}</div>
      <p class="feedback-line" role="status">${done ? (lesson.picked === w.id ? 'Yes.' : `Not that one. It means "${esc(w.en)}".`) : ''}</p>`;
    actions = done ? btn('forward', 'Next', 'btn-sage speak-main') : '';
  } else {
    title = 'Now from memory';
    body = `<p class="speak-ask">Say this in Greek, out loud:</p><p class="speak-cue speak-cue--big">${esc(w.en)}</p>${lesson.shown ? greek + audio : ''}`;
    actions = lesson.shown ? btn('forward', 'Next', 'btn-sage speak-main') : btn('reveal', 'Show me', 'btn-primary speak-main');
  }
  root.innerHTML = `<section class="speak">${top(`Lesson ${info.n}: ${info.title}`, '#/', 'Home')}
    <p class="speak-count tabular">${lesson.pos + 1} of ${lesson.steps.length}</p>
    <div class="speak-card"><h2>${title}</h2>${body}</div>
    <div class="speak-actions">${actions}</div></section>`;
  const focus = root.querySelector('.speak-actions button');
  if (focus) focus.focus({ preventScroll: true });
  return undefined;
}

function lessonClick(a, el) {
  const step = lesson.steps[lesson.pos];
  const w = lesson.info.words.find((x) => x.id === el.dataset.id) || (step && step.word);
  if (a === 'word' || a === 'word-slow') { say(w.id, w.el, a === 'word-slow'); return; }
  if (!step) return;
  if (a === 'pick') { lesson.picked = el.dataset.id; drawLesson(); say(step.word.id, step.word.el); }
  else if (a === 'reveal') { lesson.shown = true; drawLesson(); say(step.word.id, step.word.el); }
  else if (a === 'forward') {
    lesson.pos += 1; lesson.shown = false; lesson.picked = null; drawLesson();
    const n = lesson.steps[lesson.pos];
    if (n && n.kind !== 'say') say(n.word.id, n.word.el, n.kind === 'repeat');
  }
}

function start(queue, graded, title = "Today's lines") {
  run = { queue: [...queue], pos: 0, graded, shown: false, title };
  draw();
}

function draw() {
  stopAudio();
  const l = BY_ID[run.queue[run.pos]];
  if (!l) {
    root.innerHTML = `<section class="speak">${top(run.title)}<p class="speak-done">${run.graded
      ? 'Done for today. Say them once more on your way in to work.' : 'End of the chat. Run it again until you can do it without looking.'}</p>
      <a class="btn btn-primary speak-main" href="#/speak">Back to practice</a></section>`;
    return;
  }
  const r = l.reply;
  root.innerHTML = `<section class="speak">${top(run.title)}
    <p class="speak-count tabular">${run.pos + 1} of ${run.queue.length}</p>
    <div class="speak-card">
      <p class="speak-ask">Say this in Greek, out loud:</p>
      <p class="speak-cue speak-cue--big">${esc(l.cue)}</p>
      ${run.shown ? `<p class="speak-el speak-el--big" lang="el">${esc(l.el)}</p><p class="phonetic-guide">${esc(l.phonetic)}</p>
        <div class="audio-controls">${btn('play', 'Hear it', 'btn-primary', `data-id="${l.id}"`)}${btn('slow', 'Slow', 'btn-quiet', `data-id="${l.id}"`)}${isMicSupported() ? btn('echo', 'Record me', 'btn-cobalt') : ''}</div>
        <p class="feedback-line" id="speak-fb" role="status"></p>
        ${r ? `<div class="speak-reply"><p>She might answer:</p>
          ${btn('reply', 'Hear her answer', 'btn-quiet')}${btn('meaning', 'What did she say?', 'btn-quiet')}
          <div class="speak-meaning" hidden><p class="speak-el" lang="el">${esc(r.el)}</p><p class="phonetic-guide">${esc(r.phonetic)}</p><p>${esc(r.en)}</p></div></div>` : ''}` : ''}
    </div>
    <div class="speak-actions">${!run.shown ? btn('show', 'Show me', 'btn-primary speak-main')
      : run.graded ? `${btn('again', 'Not yet', 'btn-quiet')}${btn('got', 'I said it', 'btn-sage')}` : btn('next', 'Next', 'btn-sage speak-main')}</div>
  </section>`;
  const focus = root.querySelector('.speak-actions button');
  if (focus) focus.focus({ preventScroll: true });
}

function echo(el) {
  if (mic) { mic.stop(); return; }
  stopAudio();
  const fb = root.querySelector('#speak-fb');
  let refused = false;
  el.textContent = 'Stop';
  const handle = startRecording({
    onError: () => { refused = true; },
    onStop: (result) => {
      if (mic === handle) mic = null;
      el.textContent = 'Record me';
      if (refused && fb) fb.textContent = 'The microphone is not available. Allow it in your browser settings, or just say it aloud.';
      else if (result && result.hasEcho) playLastEcho();
    },
  });
  mic = handle;
}

export function handleSpeakClick(e) {
  const el = e.target.closest('[data-speak]');
  if (!el || el.disabled) return;
  const a = el.dataset.speak;
  if (lesson) { lessonClick(a, el); return; }
  if (a === 'play' || a === 'slow') { const l = BY_ID[el.dataset.id]; say(l.id, l.el, a === 'slow'); return; }
  const l = run && BY_ID[run.queue[run.pos]];
  if (!l) return;
  if (a === 'show') { run.shown = true; draw(); say(l.id, l.el); }
  else if (a === 'echo') echo(el);
  else if (a === 'reply') say(l.reply.id, l.reply.el);
  else if (a === 'meaning') root.querySelector('.speak-meaning').hidden = false;
  else if (a === 'got' || a === 'again' || a === 'next') {
    if (run.graded) {
      state = gradeSpeak(state, l.id, a === 'got', today());
      save(state);
      if (a === 'again') run.queue.push(l.id); // comes round again before you finish
    }
    run.pos += 1; run.shown = false; draw();
  }
}
