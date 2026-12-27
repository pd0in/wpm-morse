// Which decoder writes the received CW text in the CW pane (Transceiver, CW-QSO). Richard, 26 Dec 2026: "ja doe maar".
//   1 = the decoder of DX Station (js/cw-decoder.js): always runs, also gives speed, pitch, level and the tone LED
//   2 = DeepCW (deepcw/), 3 = Richard's own model (deepcw/eigen/): a neural network in a worker of the pane itself
// Only what is written changes; nothing here tunes, corrects text or transmits.
import { MORSE } from './cw-decoder-tables.js';

export const ENGINE_KEY = 'dxs.cwTextEngine';
export const ENGINES = [
  { id: '1', label: 'Engine 1: DX Station' },
  { id: '2', label: 'Engine 2: DeepCW' },
  { id: '3', label: 'Engine 3: eigen model' },
];
// the one decoder of testers and users, without a choice (Richard, 26 Dec 2026: "de nieuwe engine, dat is engine 3")
export const USER_ENGINE = '3';
// A slow computer: the model reads every 0.5 s. Longer than this for so many readings in a row = it cannot keep up and
// would lose sound, so Engine 1 takes over.
const SLOW_MS = 450;
const SLOW_COUNT = 8;
const HANG_SECONDS = 8; // so much sound sent without any answer: the worker hangs, Engine 1 takes over
const URLS = { 2: '../deepcw/deepcw-worker.mjs', 3: '../deepcw/eigen/eigen-worker.mjs' };
const PATTERN = MORSE;
const WORD_MS = 2500; // nothing read for so long: the last word is finished (its colour, the call in the log line)
const ACK_MS = 3000; // a reset the worker never answered (its queue was full): listen again after this

export const cleanEngine = (id) => (ENGINES.some((e) => e.id === String(id)) ? String(id) : '1');

// text -> the characters the text view takes; a prosign (<AR>) is one character. No confidence: these engines give none.
// The pattern is only the Morse of the letter, for comparing calls (cw-calls.js).
export function charsOf(text) {
  return (String(text || '').match(/<[A-Z]+>|[^]/g) || []).map((ch) => (/\s/.test(ch) ? { ch: ' ', pattern: '' } : { ch, pattern: PATTERN[ch] || '' }));
}

// opts: onChar(c), onPending(text), onState(state, error) ('laden' | 'aan' | 'fout'), makeWorker(url) and now() for tests
export function createTextEngine(id, { onChar, onPending, onState, makeWorker, now = Date.now } = {}) {
  let worker = null;
  let state = 'laden';
  let pending = '';
  let last = ' '; // the last character given out: never two spaces in a row, no space at the start
  let lastAt = 0;
  let waitAck = 0; // resets not yet answered: what comes in before that is audio from before the reset
  let resetAt = 0;
  let slow = 0; // readings in a row that took too long
  const time = { n: 0, sum: 0, max: 0 }; // reading times since the last take(), for hamlog.log
  let unanswered = 0; // seconds of sound since the last answer
  const setState = (s, error = '') => {
    state = s;
    if (onState) onState(s, error);
  };
  const give = (text) => {
    for (const c of charsOf(text)) {
      if (c.ch === ' ' && last === ' ') continue;
      last = c.ch;
      lastAt = now();
      onChar(c);
    }
  };
  const setPending = (t) => {
    if (t === pending) return;
    pending = t;
    if (onPending) onPending(t);
  };
  const fail = (message) => {
    if (state === 'fout') return;
    if (worker) worker.terminate();
    worker = null;
    setPending('');
    setState('fout', message);
  };
  function onMessage(ev) {
    const m = ev.data || {};
    unanswered = 0;
    if (m.t === 'ready') return setState('aan');
    if (m.t === 'error') return fail(m.message || 'onbekende fout');
    if (m.t === 'reset') return void (waitAck = Math.max(0, waitAck - 1));
    if (m.t !== 'text' || state === 'fout') return undefined;
    slow = m.ms > SLOW_MS ? slow + 1 : 0;
    if (m.ms >= 0) {
      time.n++;
      time.sum += m.ms;
      time.max = Math.max(time.max, m.ms);
    }
    if (slow >= SLOW_COUNT) {
      return fail(`computer te traag (${m.ms} ms per keer)`);
    }
    if (waitAck) {
      if (now() - resetAt < ACK_MS) return undefined;
      waitAck = 0;
    }
    if (m.text) give(m.text);
    setPending(m.pending || '');
    if (!m.text && !pending.trim() && last !== ' ' && now() - lastAt > WORD_MS) give(' ');
    return undefined;
  }
  try {
    const url = new URL(URLS[id], import.meta.url);
    worker = makeWorker ? makeWorker(url) : new Worker(url, { type: 'module' });
    worker.onmessage = onMessage;
    worker.onerror = (e) => fail(e.message || 'worker');
  } catch (e) {
    queueMicrotask(() => fail(e.message || String(e)));
  }
  const reset = () => {
    setPending('');
    if (!worker) return;
    waitAck++;
    resetAt = now();
    worker.postMessage({ t: 'reset' });
  };
  return {
    id,
    get state() { return state; },
    // how long a reading takes on this computer: {avg, max} in ms, null without readings
    takeTime() {
      const r = time.n ? { avg: Math.round(time.sum / time.n), max: time.max } : null;
      Object.assign(time, { n: 0, sum: 0, max: 0 });
      return r;
    },
    audio(block, rate, pitchHz) {
      if (!worker || state === 'fout') return;
      if (state === 'aan') unanswered += block.length / rate;
      if (unanswered > HANG_SECONDS) return void fail('geen antwoord meer');
      const copy = block.slice();
      worker.postMessage({ t: 'audio', block: copy, rate, pitch: pitchHz || 0 }, [copy.buffer]);
    },
    // the audio stops here (you start transmitting): what was still being read is kept as it stands
    finish() {
      const t = pending;
      if (t.trim()) give(t);
      if (last !== ' ') give(' ');
      reset();
    },
    // a clean start (screen cleared, back to receiving)
    reset() {
      reset();
      last = ' ';
    },
    stop() {
      setPending('');
      if (worker) worker.terminate();
      worker = null;
    },
  };
}
