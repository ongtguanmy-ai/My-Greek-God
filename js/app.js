// My Greek God: interactive app (hash router, hub, six modes). Adults only.
// Calm by design: no coins, streaks, lives or confetti. Never "wrong", only "try again".
import {
  UNITS, UNIT_BY_ID, CARD_BY_ID, PHONICS_IDS, MINIMAL_PAIRS, PATTERN_NOTES,
} from './words.js';
import {
  loadTrackState, saveTrackState, loadPrefs, savePrefs, markHeard, recordAnswer,
  finishVisit, unitProgress, trackSummary, planListenRound, planMatchRound,
  planBuildRound, planDialogueRound, masteryLevel,
} from './session.js';
import { initAudio, unlockAudio, playClip, stopAudio, playSfx } from './audio.js';
import { isMicSupported, startRecording, playLastEcho, stopAll as stopMic } from './record.js';
import { renderArt, loadPicturesManifest, attachArtFallbacks } from './art.js';
import { LESSONS } from './lesson.js';
import { renderSpeak, handleSpeakClick, planSpeak, readSpeak, today, SPEAK_KEY } from './speak.js';

const app = document.getElementById('app');
const root = document.body;
const TRACK = 'adult'; // the only track: My Greek God is for adults
const MODE_LABEL = {
  discover: 'Discover', listen: 'Listen & Tap', match: 'Match Pairs',
  build: 'Build the Phrase', dialogue: 'Mini-Dialogue', patterns: 'Patterns',
};

// Phones show the short part only; the rest stays in the accessible name.
const rest = (t) => `<span class="mode-rest">${t}</span>`;
const MODE_TAB = {
  ...MODE_LABEL, listen: `Listen${rest(' &amp; Tap')}`, match: `Match${rest(' Pairs')}`,
  build: `Build${rest(' the Phrase')}`, dialogue: `${rest('Mini-')}Dialogue`,
};

const states = { adult: loadTrackState('adult') };
let prefs = loadPrefs();
let ctx = null; // per-view mutable state
let timers = [];

/* ---------- helpers ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const art = (id, opts = {}) => renderArt(id, { decorative: true, ...opts });
const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
function clearTimers() { timers.forEach(clearTimeout); timers = []; }
function announce(msg) {
  const el = document.getElementById('app-status');
  if (el) el.textContent = msg;
}
function persist(track) { saveTrackState(states[track]); }
function setPrefs(next) { prefs = next; savePrefs(prefs); }
function sfx(kind) { playSfx(kind, prefs.chimes); }
function say(clipId, text, slow = false) {
  unlockAudio();
  return playClip(clipId, { text, slow });
}
/** Runs fn once the clip has finished (never sooner than minMs, never later than 4.5 s). */
function afterSay(handle, minMs, fn) {
  const view = ctx;
  const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
  Promise.all([Promise.race([handle.done, wait(4500)]), wait(minMs)]).then(() => { if (ctx === view) fn(); });
}
/** Shows a gentle feedback line and reads it to screen readers. */
function feedback(msg) {
  const fb = document.getElementById('fb');
  if (fb) fb.textContent = msg;
  announce(msg);
}
function reloadSaved() {
  prefs = loadPrefs();
  states.adult = loadTrackState('adult');
}
function seedRng() { return Math.random; }

function splitArticle(card) {
  const a = card.article;
  if (a && card.el.toLowerCase().startsWith(`${a.toLowerCase()} `)) {
    return { art: card.el.slice(0, a.length), rest: card.el.slice(a.length + 1) };
  }
  return { art: '', rest: card.el };
}
function genderClass(g) { return g === 'm' ? 'gender-m' : g === 'f' ? 'gender-f' : g === 'n' ? 'gender-n' : ''; }
function wordHtml(card) {
  const { art: a, rest } = splitArticle(card);
  const cls = genderClass(card.gender);
  const artHtml = a ? `<span class="article-cue article-cue--${card.gender || 'm'}">${esc(a)}</span> ` : '';
  return `<span lang="el" class="${cls}">${artHtml}${esc(rest)}</span>`;
}
function sylHtml(card) {
  if (!card.syllables || !card.syllables.length) return '';
  const stress = new Set(card.stress || []);
  return card.syllables.map((s, i) =>
    `<span class="syl syl--${i % 6}${stress.has(i) ? ' syl--stressed' : ''}" lang="el">${esc(s)}</span>`
  ).join('<span aria-hidden="true">·</span>');
}
function masteryHtml(card, track) {
  const level = masteryLevel(states[track].cards[card.id]);
  const rank = { new: 0, heard: 1, practiced: 2, ready: 3 }[level];
  const names = ['heard', 'practiced', 'ready'];
  const dots = names.map((n, i) =>
    `<span class="mastery-dot${rank > i ? ` mastery-dot--filled mastery-dot--${n}` : ''}"></span>`).join('');
  const label = { new: 'New', heard: 'Heard', practiced: 'Practised', ready: 'Ready' }[level];
  return `<div class="mastery" aria-label="Mastery: ${label}"><span class="mastery-dots" aria-hidden="true">${dots}</span><span class="mastery-label">${label}</span></div>`;
}
function btn(action, label, cls = 'btn-quiet', extra = '') {
  return `<button type="button" class="btn ${cls}" data-action="${action}" ${extra}>${label}</button>`;
}
const ICON_SPEAKER = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M3 8v4h3l4 3V5L6 8z" fill="currentColor"/><path d="M13 7.5a3.5 3.5 0 0 1 0 5M15 5a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const ICON_TURTLE = '<span aria-hidden="true">0.75×</span>';

function unitCards(unitId) {
  if (unitId === 'sound') return PHONICS_IDS.map((id) => CARD_BY_ID[id]);
  return UNIT_BY_ID[unitId].cardIds.map((id) => CARD_BY_ID[id]);
}

/* ---------- header ---------- */
function renderHeaderControls(track) {
  const nav = document.querySelector('.header-nav');
  if (!nav) return;
  let box = document.getElementById('header-controls');
  if (!box) {
    box = document.createElement('div');
    box.id = 'header-controls';
    box.style.display = 'contents';
    nav.prepend(box);
  }
  box.innerHTML = `
    <button type="button" class="btn btn-quiet btn-toggle" data-action="toggle-chimes" aria-pressed="${prefs.chimes}">Chimes ${prefs.chimes ? 'on' : 'off'}</button>`;
}

/* ---------- router ---------- */
function parseRoute() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === TRACK) parts.shift(); // #/adult/... is the same as #/...
  if (!parts.length) return { view: 'hub', track: TRACK };
  const track = TRACK;
  if (parts[0] === 'speak') return { view: 'speak', track, sub: parts[1] || null };
  if (parts[0] === 'sound') {
    return parts[1] === 'match'
      ? { view: 'unit', track, unitId: 'sound', mode: 'match' }
      : { view: 'sound', track };
  }
  const unit = UNIT_BY_ID[parts[0]];
  if (!unit) return { view: 'hub', track };
  return { view: 'unit', track, unitId: unit.id, mode: parts[1] || 'discover' };
}

function route() {
  clearTimers();
  stopAudio();
  stopMic();
  reloadSaved(); // check.html or another tab may have changed progress or settings
  const r = parseRoute();
  ctx = { route: r };
  const track = r.track;
  root.dataset.track = track;
  root.dataset.view = r.view === 'unit' || r.view === 'sound' ? 'lesson' : 'browse'; // lessons fit one phone screen
  app.dataset.track = track;
  renderHeaderControls(track);
  if (r.view === 'hub') renderHub(r.track);
  else if (r.view === 'sound') renderSoundLab(r.track);
  else if (r.view === 'speak') renderSpeak(app, r.sub);
  else renderUnit(r);
  attachArtFallbacks(app);
  const h = app.querySelector('h1, h2');
  if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  window.scrollTo(0, 0);
  app.dataset.route = location.hash || '#/';
}

/* ---------- hub ---------- */
function renderHub(track) {
  const s = trackSummary(states[track], track);
  const units = UNITS.filter((u) => u.track === track).sort((a, b) => a.order - b.order);
  const cards = units.map((u) => {
    const p = unitProgress(states[track], u.id);
    return `<a class="unit-card${p.pctReady === 100 ? ' unit-card--complete' : ''}" href="#/${u.id}/discover">
      <div class="unit-art">${art(u.iconId)}</div>
      <div class="unit-body">
        <h2 class="unit-title">${esc(u.titleEn)}</h2>
        <p class="unit-el" lang="el">${esc(u.titleEl)}</p>
        <p class="unit-meta">${esc(u.subtitle)}</p>
      </div>
      <div>
        <div class="progress-bar" role="img" aria-label="${p.ready} of ${p.total} ready"><div class="progress-fill" style="inline-size:${p.pctReady}%"></div></div>
        <p class="unit-meta tabular">${p.ready} of ${p.total} ready</p>
      </div>
    </a>`;
  }).join('');
  app.innerHTML = `
    <section>
      <header class="hub-header">
        <h1 class="visually-hidden">My Greek God</h1>
        <p class="hub-summary tabular">${s.ready} of ${s.total} words ready, ${s.practiced} practised, ${s.heard} heard</p>
      </header>
      ${talkCards()}
      <div class="unit-grid-wrap"><div class="unit-grid">
        <a class="unit-card" href="#/sound">
          <div class="unit-art">${art('unit_sound')}</div>
          <div class="unit-body">
            <h2 class="unit-title">Sound Lab</h2>
            <p class="unit-el" lang="el">Το αλφάβητο</p>
            <p class="unit-meta">The Greek alphabet and letter pairs such as ου, αι, ει, οι, μπ, ντ, γκ, τσ and τζ.</p>
          </div>
          <div><p class="unit-meta">24 letters and 9 pairs</p></div>
        </a>
        ${cards}
      </div></div>
    </section>`;
}

function talkCards() {
  let raw = null;
  try { raw = localStorage.getItem(SPEAK_KEY); } catch { /* storage blocked */ }
  const state = readSpeak(raw);
  const n = planSpeak(state, today()).length;
  const talk = (cls) => `<a class="talk-card${cls}" href="#/speak"><h2>Talk to your colleague</h2>
    <p>${n ? `${n} lines to say out loud today` : 'Today is done. Rehearse a chat any time.'}</p></a>`;
  const next = LESSONS.find((x) => !state[x.flag]);
  const list = LESSONS.map((x) => `<a class="lesson-pick${state[x.flag] ? ' is-done' : ''}" href="#/speak/${x.route}"
    aria-label="Lesson ${x.n}: ${esc(x.title)}${state[x.flag] ? ', done' : ''}">${x.n}</a>`).join('');
  const links = `<nav class="lesson-picks" aria-label="All lessons"><span>Lessons</span>${list}</nav>`;
  if (!next) return talk('') + links;
  return `<a class="talk-card" href="#/speak/${next.route}"><h2>${next.n === 1 ? 'Start here: lesson 1' : `Next: lesson ${next.n}`}</h2>
    <p>${next.blurb}, about five minutes. You hear each one before you have to say it.</p></a>${talk(' talk-card--later')}${links}`;
}

/* ---------- unit shell ---------- */
function modesFor(unit) {
  const modes = ['discover', 'listen', 'match'];
  if (planBuildRound(unit.track, unit.id).length) modes.push('build');
  if (unit.dialogueId) modes.push('dialogue');
  if ((unit.patternNoteIds || []).length) modes.push('patterns');
  return modes;
}
function modeBar(track, unitId, modes, current) {
  if (!modes.length) return '';
  return `<nav class="mode-bar" aria-label="Modes">${modes.map((m, i) =>
    `<a class="mode-tab" href="#/${unitId}/${m}" ${m === current ? 'aria-current="page"' : ''}><span class="visually-hidden">Mode ${i + 1}: </span><span>${MODE_TAB[m]}</span></a>`).join('')}</nav>`;
}
function shell(track, unitId, title, modes, current, inner) {
  app.innerHTML = `
    <section class="lesson">
      <div class="lesson-top"><p><a class="nav-link" href="#/">← All units</a></p>
      <h1>${esc(title)}</h1></div>
      ${modeBar(track, unitId, modes, current)}
      <div id="stage" class="stage-wrap">${inner}</div>
      <div id="app-status" class="visually-hidden" role="status" aria-live="polite"></div>
    </section>`;
}
function renderUnit(r) {
  const { track, unitId } = r;
  if (unitId === 'sound') {
    const title = 'Sound Lab: match the letters';
    shell(track, 'sound', title, [], 'match', '');
    return startMatch(track, 'sound');
  }
  const unit = UNIT_BY_ID[unitId];
  const modes = modesFor(unit);
  const mode = modes.includes(r.mode) ? r.mode : 'discover';
  shell(track, unitId, unit.titleEn, modes, mode, '');
  ({ discover: startDiscover, listen: startListen, match: (t, u) => startMatch(t, u),
    build: startBuild, dialogue: startDialogue, patterns: startPatterns })[mode](track, unitId);
}
const stage = () => document.getElementById('stage');

function completeCard(track, unitId, text) {
  const unit = UNIT_BY_ID[unitId];
  const modes = unit ? modesFor(unit) : [];
  const nextUnit = unit && UNITS.filter((u) => u.track === track).find((u) => u.order === unit.order + 1);
  const next = nextUnit
    ? `<a class="btn btn-sage" href="#/${nextUnit.id}/discover">Next: ${esc(nextUnit.titleEn)}</a>` : '';
  const other = modes.filter((m) => m !== ctx.route.mode).slice(0, 1)
    .map((m) => `<a class="btn btn-quiet" href="#/${unitId}/${m}">Try ${MODE_LABEL[m]}</a>`).join('');
  stage().innerHTML = `<div class="complete-card"><h2>${esc(text)}</h2>
    <div class="unit-actions">${btn('again', 'Play again')}${other}${next}<a class="btn btn-quiet" href="#/">All units</a></div></div>`;
  sfx('complete');
  announce(text);
}

/* ---------- Discover ---------- */
function startDiscover(track, unitId) {
  ctx.cards = unitCards(unitId);
  ctx.idx = 0;
  drawDiscover(track, unitId);
}
function drawDiscover(track, unitId) {
  const card = ctx.cards[ctx.idx];
  const focused = stage().contains(document.activeElement) ? document.activeElement.dataset.action : null;
  stopMic();
  states[track] = markHeard(states[track], card.id);
  persist(track);
  const showEn = prefs.showEnglish[track];
  const syl = prefs.syllables[track];
  const mic = isMicSupported() && prefs.micEnabled;
  stage().innerHTML = `
    <article class="flashcard">
      <div class="flashcard-art">${art(card.artId, { decorative: false, alt: card.en })}</div>
      <div class="flashcard-body">
        <p class="word-el">${wordHtml(card)}</p>
        ${syl ? `<p class="syllables">${sylHtml(card)}</p>` : ''}
        <p class="phonetic-guide">${esc(card.phonetic)}</p>
        ${showEn ? `<p class="word-en">${esc(card.en)}</p>` : ''}
        ${card.noteEn ? `<p class="word-note">${esc(card.noteEn)}</p>` : ''}
        <div class="audio-controls">
          ${btn('hear', `${ICON_SPEAKER} Hear it`, 'btn-primary', `data-id="${card.id}"`)}
          ${btn('hear-slow', `${ICON_TURTLE} Slow`, 'btn-quiet', `data-id="${card.id}"`)}
          ${mic ? btn('echo', 'Say it back', 'btn-cobalt') : ''}
        </div>
        ${masteryHtml(card, track)}
      </div>
    </article>
    <div class="seg-group card-options">
      <button type="button" class="seg-item btn-toggle" data-action="toggle-syl" aria-pressed="${syl}">Syllable colours</button>
      <button type="button" class="seg-item btn-toggle" data-action="toggle-en" aria-pressed="${showEn}">English</button>
    </div>
    <div class="stage-nav">
      ${btn('prev', '← Back', 'btn-quiet', ctx.idx === 0 ? 'disabled' : '')}
      <span class="tabular" aria-live="polite">${ctx.idx + 1} of ${ctx.cards.length}</span>
      ${ctx.idx === ctx.cards.length - 1
        ? `<a class="btn btn-sage" href="#/${unitId}/listen">Now listen &amp; tap →</a>`
        : btn('next', 'Next →', 'btn-sage')}
    </div>
    <p class="feedback-line" id="fb"></p>`;
  attachArtFallbacks(stage());
  if (focused) stage().querySelector(`[data-action="${focused}"]:not(:disabled)`)?.focus({ preventScroll: true });
  say(card.id, card.ttsText || card.el);
}

/* ---------- Listen & Tap ---------- */
function startListen(track, unitId) {
  ctx.plan = planListenRound(states[track], track, unitId, seedRng());
  ctx.step = 0;
  ctx.misses = 0;
  drawListen(track, unitId);
}
function drawListen(track, unitId) {
  if (ctx.step >= ctx.plan.length) {
    states[track] = finishVisit(states[track], unitId);
    persist(track);
    return completeCard(track, unitId, 'Unit visit done. Well listened.');
  }
  const { cardId, choiceIds } = ctx.plan[ctx.step];
  const target = CARD_BY_ID[cardId];
  ctx.misses = 0;
  const choices = choiceIds.map((id) => {
    const c = CARD_BY_ID[id];
    return `<button type="button" class="choice-card" data-action="choose" data-choice data-id="${id}">
      <span class="art-wrap">${art(c.artId)}</span><span class="word-el" style="font-size:var(--text-body)" lang="el">${esc(c.el)}</span>
    </button>`;
  }).join('');
  stage().innerHTML = `
    <div class="listen-prompt">
      <p class="tabular">${ctx.step + 1} of ${ctx.plan.length}</p>
      ${btn('hear', `${ICON_SPEAKER} Listen`, 'btn-primary', `data-id="${cardId}"`)}
      ${btn('hear-slow', `${ICON_TURTLE} Slow`, 'btn-quiet', `data-id="${cardId}"`)}
    </div>
    <div class="choice-grid choice-grid--${choiceIds.length}">${choices}</div>
    <p class="feedback-line" id="fb"></p>`;
  attachArtFallbacks(stage());
  later(() => say(cardId, target.ttsText || target.el), 250);
}
function chooseListen(btnEl) {
  const track = ctx.route.track;
  const { cardId } = ctx.plan[ctx.step];
  const id = btnEl.dataset.id;
  const fb = document.getElementById('fb');
  if (id === cardId) {
    sfx('chime');
    if (ctx.misses === 0) states[track] = recordAnswer(states[track], cardId, true).state;
    persist(track);
    btnEl.classList.add('choice-card--picked');
    stage().querySelectorAll('.choice-card').forEach((b) => { b.disabled = true; });
    const c = CARD_BY_ID[cardId];
    if (fb) fb.innerHTML = `${wordHtml(c)} · ${esc(c.en)}`;
    announce(`Yes. ${c.el}`);
    afterSay(say(cardId, c.ttsText || c.el), 1500, () => { ctx.step += 1; drawListen(track, ctx.route.unitId); });
  } else {
    ctx.misses += 1;
    if (ctx.misses === 1) states[track] = recordAnswer(states[track], cardId, false).state;
    persist(track);
    sfx('soft');
    btnEl.classList.add('choice-card--soft-miss');
    btnEl.disabled = true;
    feedback('Listen once more and try again.');
    later(() => say(cardId, CARD_BY_ID[cardId].ttsText), 300);
    if (ctx.misses >= 2) {
      const right = stage().querySelector(`[data-id="${cardId}"].choice-card`);
      if (right) right.classList.add('choice-card--hint');
    }
  }
}

/* ---------- Match ---------- */
function startMatch(track, unitId) {
  const pairs = planMatchRound(track, unitId, seedRng());
  const shuffled = [...pairs].sort(() => Math.random() - 0.5);
  ctx.pairs = pairs;
  ctx.matched = new Set();
  ctx.pickPic = null;
  ctx.pickWord = null;
  const pics = pairs.map((p) => `<button type="button" class="match-card" data-action="match-pic" data-tile data-id="${p.cardId}" aria-label="Picture ${esc(p.en)}">${art(p.artId)}</button>`).join('');
  const words = shuffled.map((p) => {
    const word = `<span class="word-el" style="font-size:var(--text-body)" lang="el">${esc(p.el)}</span>`;
    return `<button type="button" class="match-card" data-action="match-word" data-tile data-id="${p.cardId}">${word}</button>`;
  }).join('');
  stage().innerHTML = `
    <p class="listen-prompt">Match each picture to its Greek.</p>
    <div class="match-grid" id="mg-pics">${pics}</div>
    <hr class="match-divider">
    <div class="match-grid" id="mg-words">${words}</div>
    <p class="feedback-line" id="fb"></p>`;
  attachArtFallbacks(stage());
}
function tryMatch(track, unitId) {
  if (!ctx.pickPic || !ctx.pickWord) return;
  const a = ctx.pickPic.dataset.id;
  const b = ctx.pickWord.dataset.id;
  const els = [ctx.pickPic, ctx.pickWord];
  ctx.pickPic = ctx.pickWord = null;
  if (a === b) {
    sfx('chime');
    ctx.matched.add(a);
    els.forEach((e) => { e.classList.remove('match-card--selected'); e.classList.add('match-card--matched'); e.disabled = true; });
    feedback(ctx.pairs.length === ctx.matched.size ? 'All matched.' : 'That is a pair.');
    if (ctx.pairs.length === ctx.matched.size) {
      if (unitId !== 'sound') {
        ctx.pairs.forEach((p) => { states[track] = recordAnswer(states[track], p.cardId, true).state; });
        states[track] = finishVisit(states[track], unitId);
        persist(track);
      }
      later(() => completeCard(track, unitId, 'All matched. Lovely and calm.'), 900);
    }
  } else {
    sfx('soft');
    els.forEach((e) => { e.classList.remove('match-card--selected'); e.classList.add('match-card--soft-miss'); });
    later(() => els.forEach((e) => e.classList.remove('match-card--soft-miss')), 700);
    feedback('Not that pair. Have another go.');
  }
}

/* ---------- Build the Phrase ---------- */
function startBuild(track, unitId) {
  ctx.plan = planBuildRound(track, unitId, seedRng());
  ctx.step = 0;
  drawBuild(track, unitId);
}
function drawBuild(track, unitId) {
  if (ctx.step >= ctx.plan.length) {
    states[track] = finishVisit(states[track], unitId);
    persist(track);
    return completeCard(track, unitId, 'Phrases built. Nicely said.');
  }
  const p = ctx.plan[ctx.step];
  ctx.tray = [];
  ctx.done = false;
  paintBuild(track, unitId);
}
function paintBuild(track, unitId) {
  const p = ctx.plan[ctx.step];
  const tile = (t, action) => `<button type="button" class="lego-block lego-block--${t.role}" data-action="${action}" data-id="${t.id}" lang="el">${esc(t.text)}</button>`;
  const bank = p.tiles.filter((t) => !ctx.tray.includes(t.id)).map((t) => tile(t, 'tile-add')).join('');
  const tray = ctx.tray.map((id) => tile(p.tiles.find((t) => t.id === id), 'tile-remove')).join('');
  stage().innerHTML = `
    <div class="build-art">${art(p.artId)}</div>
    <p class="build-prompt">${esc(p.en)}</p>
    <p class="tabular build-count">${ctx.step + 1} of ${ctx.plan.length}</p>
    <div class="build-tray" aria-label="Your phrase">${tray || '<span class="field-hint">Tap the blocks in order.</span>'}</div>
    <div class="build-bank" aria-label="Blocks">${bank}</div>
    <div class="build-actions">
      ${btn('hear-phrase', `${ICON_SPEAKER} Hear it`, 'btn-primary')}
      ${btn('undo', 'Undo', 'btn-quiet', ctx.tray.length && !ctx.done ? '' : 'disabled')}
      ${ctx.done ? btn('build-next', 'Next →', 'btn-sage') : ''}
    </div>
    <p class="feedback-line" id="fb">${ctx.done ? `<span lang="el">${esc(p.el)}</span>` : ''}</p>`;
}
function addTile(track, unitId, id) {
  const p = ctx.plan[ctx.step];
  ctx.tray.push(id);
  paintBuild(track, unitId);
  if (ctx.tray.length === p.answerIds.length) {
    const ok = p.answerIds.every((x, i) => ctx.tray[i] === x);
    if (ok) {
      ctx.done = true;
      sfx('chime');
      paintBuild(track, unitId);
      announce(`Yes. ${p.el}`);
      say(p.audioId, p.el);
    } else {
      sfx('soft');
      feedback('Nearly. Listen to the phrase and rearrange the blocks.');
      say(p.audioId, p.el);
    }
  }
}

/* ---------- Mini-Dialogue ---------- */
function startDialogue(track, unitId) {
  const unit = UNIT_BY_ID[unitId];
  ctx.dlg = planDialogueRound(unit.dialogueId);
  ctx.turn = 0;
  stage().innerHTML = `
    <div class="dialogue-head"><div class="dialogue-scene">${art(ctx.dlg.sceneArtId, { decorative: false, alt: ctx.dlg.titleEn })}</div>
    <h2>${esc(ctx.dlg.titleEn)} <span lang="el" class="unit-el">${esc(ctx.dlg.titleEl)}</span></h2></div>
    <div class="dialogue-log" id="dlg-log" aria-live="polite"></div>
    <div class="audio-controls">
      ${btn('dlg-hear', `${ICON_SPEAKER} Hear it`, 'btn-primary')}
      ${btn('dlg-hear-slow', `${ICON_TURTLE} Slow`)}
    </div>
    <div class="dialogue-choices" id="dlg-choices"></div>
    <p class="feedback-line" id="fb"></p>`;
  attachArtFallbacks(stage());
  showTurn(track);
}
function bubble(kind, speaker, el, en) {
  const showEn = prefs.showEnglish[ctx.route.track];
  return `<div class="bubble bubble--${kind}"><span class="bubble-speaker">${esc(speaker)}</span><p class="bubble-el" lang="el">${esc(el)}</p>${showEn && en ? `<p class="bubble-en">${esc(en)}</p>` : ''}</div>`;
}
function addBubble(html) {
  const log = document.getElementById('dlg-log');
  log.insertAdjacentHTML('beforeend', html);
  log.scrollTop = log.scrollHeight; // on phones the log scrolls inside its own box
}
function partnerSays(speaker, el, en, audioId) {
  addBubble(bubble('partner', speaker, el, en));
  ctx.heard = { id: audioId, el };
  return say(audioId, el);
}
const sentences = (s) => String(s || '').toLowerCase().split(/[.!?¡¿]+/).map((x) => x.trim()).filter(Boolean);
/** How a reply leads into the next prompt: it may already ask it, overlap with it, or add something new. */
function replyFit(replyEl, nextEl) {
  const reply = sentences(replyEl);
  const next = sentences(nextEl);
  if (!reply.length) return 'skip';
  if (next.every((s) => reply.includes(s))) return 'replaces';
  return next.some((s) => reply.some((r) => s.startsWith(r))) ? 'skip' : 'before';
}
function showTurn(track, reply = null) {
  const turn = ctx.dlg.turns[ctx.turn];
  if (reply) partnerSays(turn.speakerName, reply.replyEl, reply.replyEn, reply.replyAudioId);
  else partnerSays(turn.speakerName, turn.promptEl, turn.promptEn, turn.audioId);
  document.getElementById('fb').textContent = '';
  document.getElementById('dlg-choices').innerHTML = turn.choices.map((c) => `<div class="dialogue-choice">
    <button type="button" class="btn btn-quiet" data-action="dlg-choose" data-id="${c.id}"><span lang="el">${esc(c.textEl)}</span></button></div>`).join('');
  // The conversation grows downwards, so keep the new answers on screen.
  const log = document.getElementById('dlg-log');
  log.scrollTop = log.scrollHeight;
  if (ctx.turn > 0) document.getElementById('dlg-choices').scrollIntoView({ block: 'nearest' });
}
function chooseDialogue(el) {
  const track = ctx.route.track;
  const turn = ctx.dlg.turns[ctx.turn];
  const c = turn.choices.find((x) => x.id === el.dataset.id);
  const spoken = say(c.audioId, c.textEl);
  if (!c.correct) {
    sfx('soft');
    el.disabled = true;
    el.classList.add('choice-card--soft-miss');
    feedback(c.hintEn || 'Try another answer.');
    return;
  }
  sfx('chime');
  addBubble(bubble('learner', 'You', c.textEl, c.textEn));
  document.getElementById('dlg-choices').innerHTML = '';
  const last = ctx.turn === ctx.dlg.turns.length - 1;
  const reply = () => partnerSays(turn.speakerName, c.replyEl, c.replyEn, c.replyAudioId);
  if (!last) {
    ctx.turn += 1;
    const fit = replyFit(c.replyEl, ctx.dlg.turns[ctx.turn].promptEl);
    afterSay(spoken, 1400, () => {
      if (fit === 'before') afterSay(reply(), 1200, () => showTurn(track));
      else showTurn(track, fit === 'replaces' ? c : null);
    });
  } else {
    afterSay(spoken, 1400, () => {
      states[track] = finishVisit(states[track], ctx.route.unitId);
      persist(track);
      const done = () => completeCard(track, ctx.route.unitId, 'Conversation finished. Μπράβο!');
      if (c.replyEl) afterSay(reply(), 2600, done);
      else done();
    });
  }
}

/* ---------- Patterns ---------- */
function startPatterns(track, unitId) {
  const unit = UNIT_BY_ID[unitId];
  const notes = unit.patternNoteIds.map((id) => PATTERN_NOTES.find((n) => n.id === id)).filter(Boolean);
  const ex = (e) => `<p class="pattern-pair"><span class="pattern-el" lang="el">${esc(e.el)}</span> <span class="pattern-en">${esc(e.en)}</span></p>`;
  const verbs = (n) => `<section class="pattern-card pattern-card--verbs"><h2>${esc(n.titleEn)}: endings</h2>
    ${n.tileGroups.map((g) => `<p><strong>${esc(g.label)}</strong></p><div class="verb-grid">${g.endings.map((e) =>
      `<span class="verb-tile"><span class="pattern-en">${esc(e.tag)}</span> <span lang="el">${esc(e.full)}</span></span>`).join('')}</div>`).join('')}</section>`;
  stage().innerHTML = `<div class="pattern-grid" id="pages">${notes.map((n) => `
    <section class="pattern-card"><h2>${esc(n.titleEn)}</h2><p>${esc(n.summaryEn)}</p>
    ${(n.examples || []).map(ex).join('')}
    ${n.tipEn ? `<p class="word-note">${esc(n.tipEn)}</p>` : ''}</section>${n.tileGroups ? verbs(n) : ''}`).join('')}</div>${PAGER}`;
  turnPage(0);
}

/* Phones show one #pages item at a time with Back and Next; wider screens show them all. */
const PAGER = `<div class="stage-nav pager">${btn('page-prev', '← Back')}<span class="tabular" id="page-count" aria-live="polite"></span>${btn('page-next', 'Next →', 'btn-sage')}</div>`;
function turnPage(step) {
  const items = [...document.getElementById('pages').children];
  app.querySelector('.pager').hidden = items.length < 2;
  ctx.page = Math.min(items.length - 1, Math.max(0, (ctx.page || 0) + step));
  items.forEach((el, i) => el.classList.toggle('is-current', i === ctx.page));
  document.getElementById('page-count').textContent = `${ctx.page + 1} of ${items.length}`;
  app.querySelector('[data-action="page-prev"]').disabled = ctx.page === 0;
  app.querySelector('[data-action="page-next"]').disabled = ctx.page === items.length - 1;
}

/* ---------- Sound Lab ---------- */
function renderSoundLab(track) {
  const cards = PHONICS_IDS.map((id) => CARD_BY_ID[id]);
  const tile = (c) => `<button type="button" class="phonics-tile phonics-tile--${c.group === 'vowel' ? 'vowel' : c.group === 'pair' ? 'tricky' : 'plain'}" data-action="phon" data-id="${c.id}" data-card-id="${c.id}" aria-pressed="false">
      <span class="phonics-glyph" lang="el">${esc(c.el)}</span></button>`;
  const letters = cards.filter((c) => c.group !== 'pair').map(tile).join('');
  const digraphs = cards.filter((c) => c.group === 'pair').map(tile).join('');
  const detail = '<article class="flashcard phon-detail" hidden></article>';
  const pairs = MINIMAL_PAIRS.map((m) => `
    <div class="minimal-pair"><button type="button" class="btn btn-quiet" data-action="hear-raw" data-id="${m.audioIdA}" data-text="${esc(m.a)}"><span class="pair-side" lang="el">${esc(m.a)}</span></button>
    <button type="button" class="btn btn-quiet" data-action="hear-raw" data-id="${m.audioIdB}" data-text="${esc(m.b)}"><span class="pair-side" lang="el">${esc(m.b)}</span></button>
    <p class="field-hint">${esc(m.aEn)} vs ${esc(m.bEn)}. ${esc(m.hintEn)}</p></div>`).join('');
  app.innerHTML = `
    <section class="lesson sound-lab" data-pane="letters">
      <div class="lesson-top"><p><a class="nav-link" href="#/">← All units</a></p>
      <h1>Sound Lab</h1></div>
      <div class="mode-bar lab-tabs">
        <button type="button" class="mode-tab" data-action="lab-pane" data-pane-to="letters" aria-pressed="true">Alphabet</button>
        <button type="button" class="mode-tab" data-action="lab-pane" data-pane-to="digraphs" aria-pressed="false">Letter pairs</button>
        <button type="button" class="mode-tab" data-action="lab-pane" data-pane-to="pairs" aria-pressed="false">Spot the difference</button>
      </div>
      <div class="lab-letters">
      <p class="field-hint lab-hint">Tap a letter to hear its name and sound. Greek has 24 letters. A mark like ά shows which syllable is stressed.</p>
      <div class="phonics-grid">${letters}</div>
      ${detail}
      </div>
      <div class="lab-digraphs">
      <p class="field-hint lab-hint">Two letters can make one sound. Tap a pair to hear it.</p>
      <div class="phonics-grid">${digraphs}</div>
      ${detail}
      </div>
      <div class="lab-pairs"><h2>Spot the difference</h2><div id="pages">${pairs}</div>${PAGER}</div>
      <p class="lab-match"><a class="btn btn-sage" href="#/sound/match">Match the letters →</a></p>
      <div id="app-status" class="visually-hidden" role="status" aria-live="polite"></div>
    </section>`;
  turnPage(0);
}
function showPhonic(el) {
  const track = ctx.route.track;
  const c = CARD_BY_ID[el.dataset.id];
  ctx.heard = { id: c.id, el: c.ttsText || c.el };
  states[track] = markHeard(states[track], c.id);
  persist(track);
  app.querySelectorAll('.phonics-tile').forEach((t) => t.setAttribute('aria-pressed', String(t === el)));
  const pane = el.closest('.lab-letters, .lab-digraphs');
  const d = pane.querySelector('.phon-detail');
  d.hidden = false;
  pane.querySelector('.lab-hint').classList.add('is-read');
  d.innerHTML = `<div class="flashcard-art">${art(c.artId, { decorative: false, alt: c.en })}</div>
    <div class="flashcard-body"><p class="word-el" lang="el">${esc(c.el)}</p><p class="phonetic-guide">${esc(c.phonetic)}</p>
    <p class="word-en">${esc(c.en)}</p>
    <p class="word-note">${esc(c.noteEn || '')}</p>
    <div class="audio-controls">${btn('hear', `${ICON_SPEAKER} Hear it`, 'btn-primary', `data-id="${c.id}"`)}${btn('hear-slow', `${ICON_TURTLE} Slow`, 'btn-quiet', `data-id="${c.id}"`)}</div></div>`;
  attachArtFallbacks(d);
  say(c.id, c.ttsText || c.el);
}

/* ---------- events ---------- */
let micHandle = null;
function toggleEcho(el) {
  if (micHandle) { micHandle.stop(); return; }
  stopAudio();
  feedback('');
  el.textContent = 'Stop';
  let refused = false;
  const handle = startRecording({
    onError: () => { refused = true; },
    onStop: (result) => {
      if (micHandle === handle) micHandle = null;
      el.textContent = 'Say it back';
      if (refused) feedback('The microphone is not available. Allow it in your browser settings, or just say it aloud.');
      else if (result && result.hasEcho) playLastEcho();
    },
  });
  micHandle = handle;
}
/** The clip that S (slow) and Space or Enter (normal) replay in the current mode. */
function currentClip() {
  const mode = ctx.route.mode;
  let c = null;
  if (mode === 'discover' && ctx.cards) c = ctx.cards[ctx.idx];
  else if (mode === 'listen' && ctx.plan && ctx.plan[ctx.step]) c = CARD_BY_ID[ctx.plan[ctx.step].cardId];
  else if (mode === 'build' && ctx.plan && ctx.plan[ctx.step]) return { id: ctx.plan[ctx.step].audioId, el: ctx.plan[ctx.step].el };
  else return ctx.heard || null;
  return c && { id: c.id, el: c.ttsText || c.el };
}
app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const a = el.dataset.action;
  const track = ctx.route && ctx.route.track;
  const unitId = ctx.route && ctx.route.unitId;
  unlockAudio();
  const card = el.dataset.id ? CARD_BY_ID[el.dataset.id] : null;
  switch (a) {
    case 'hear': say(el.dataset.id, card && (card.ttsText || card.el)); break;
    case 'hear-slow': say(el.dataset.id, card && (card.ttsText || card.el), true); break;
    case 'hear-raw': say(el.dataset.id, el.dataset.text); break;
    case 'hear-phrase': { const p = ctx.plan[ctx.step]; say(p.audioId, p.el); break; }
    case 'prev': ctx.idx -= 1; drawDiscover(track, unitId); break;
    case 'next': ctx.idx += 1; drawDiscover(track, unitId); break;
    case 'toggle-syl': setPrefs({ ...prefs, syllables: { ...prefs.syllables, [track]: !prefs.syllables[track] } }); drawDiscover(track, unitId); break;
    case 'toggle-en': setPrefs({ ...prefs, showEnglish: { ...prefs.showEnglish, [track]: !prefs.showEnglish[track] } }); drawDiscover(track, unitId); break;
    case 'echo': toggleEcho(el); break;
    case 'choose': chooseListen(el); break;
    case 'match-pic':
      if (ctx.pickPic) ctx.pickPic.classList.remove('match-card--selected');
      ctx.pickPic = el; el.classList.add('match-card--selected'); sfx('tick');
      say(el.dataset.id, card.ttsText || card.el); tryMatch(track, unitId); break;
    case 'match-word':
      if (ctx.pickWord) ctx.pickWord.classList.remove('match-card--selected');
      ctx.pickWord = el; el.classList.add('match-card--selected'); sfx('tick');
      say(el.dataset.id, card.ttsText || card.el); tryMatch(track, unitId); break;
    case 'tile-add': sfx('pop'); addTile(track, unitId, el.dataset.id); break;
    case 'tile-remove': if (!ctx.done) { ctx.tray = ctx.tray.filter((x) => x !== el.dataset.id); paintBuild(track, unitId); } break;
    case 'undo': ctx.tray.pop(); paintBuild(track, unitId); break;
    case 'build-next': ctx.step += 1; drawBuild(track, unitId); break;
    case 'dlg-hear': say(ctx.heard.id, ctx.heard.el); break;
    case 'dlg-hear-slow': say(ctx.heard.id, ctx.heard.el, true); break;
    case 'again': route(); break;
    case 'dlg-choose': chooseDialogue(el); break;
    case 'phon': showPhonic(el); break;
    case 'page-prev': turnPage(-1); break;
    case 'page-next': turnPage(1); break;
    case 'lab-pane':
      app.querySelector('.sound-lab').dataset.pane = el.dataset.paneTo;
      app.querySelectorAll('.lab-tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
      break;
    default: break;
  }
});
app.addEventListener('click', handleSpeakClick);
document.querySelector('.site-header').addEventListener('click', (e) => {
  if (e.target.closest('[data-action="toggle-chimes"]')) {
    setPrefs({ ...prefs, chimes: !prefs.chimes });
    renderHeaderControls(ctx.route && ctx.route.track);
  }
});
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return;
  const mode = ctx && ctx.route && ctx.route.mode;
  if (mode === 'discover' && ctx.cards) {
    if (e.key === 'ArrowRight' && ctx.idx < ctx.cards.length - 1) { ctx.idx += 1; drawDiscover(ctx.route.track, ctx.route.unitId); }
    else if (e.key === 'ArrowLeft' && ctx.idx > 0) { ctx.idx -= 1; drawDiscover(ctx.route.track, ctx.route.unitId); }
  }
  const slow = e.key.toLowerCase() === 's';
  // Space and Enter keep their normal job when a button or link has focus.
  const replay = (e.key === ' ' || e.key === 'Enter') && !e.target.closest('a, button');
  const clip = (slow || replay) && ctx && ctx.route ? currentClip() : null;
  if (clip) { e.preventDefault(); say(clip.id, clip.el, slow); }
  if (/^[1-4]$/.test(e.key) && (mode === 'listen' || mode === 'dialogue')) {
    const b = stage().querySelectorAll('[data-action="choose"], [data-action="dlg-choose"]')[Number(e.key) - 1];
    if (b && !b.disabled) b.click();
  }
});

window.addEventListener('hashchange', route);
window.addEventListener('storage', reloadSaved);
window.addEventListener('pageshow', (e) => { if (e.persisted) route(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { stopAudio(); stopMic(); } });

(async function boot() {
  // Load the clip list first so the first word uses the recording, but never keep a slow network waiting.
  await Promise.race([
    Promise.all([initAudio(), loadPicturesManifest()]),
    new Promise((r) => { setTimeout(r, 2500); }),
  ]);
  route();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}());
