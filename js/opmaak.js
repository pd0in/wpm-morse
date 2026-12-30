// The look of the received text, as in DX Station (Richard, 30 Dec 2026): abbreviations and contest words yellow with a
// dotted line, calls bold and underlined, your own call in a frame, the word after CQ dashed, and a word that was taken
// back with the error sign struck through. Only the look: the characters themselves never change.
// A call heard once has a wavy line, heard again a solid one (here is no log or call list to look it up in).
import { ABBR, CQ_WORDS, PREFIX } from './cw-woorden.js';

const NOT_CALLS = new Set(['5NN', '599', '579', '559', '73', '72', '88', '4U', 'QRP', 'QRO']);
// looksLikeCall and callInWord: as in js/cw-macros.js of DX Station
export function looksLikeCall(word) {
  const w = String(word || '').toUpperCase();
  if (w.length < 3 || w.length > 12 || NOT_CALLS.has(w)) return false;
  const parts = w.split('/');
  if (parts.length > 3 || parts.some((p) => !p)) return false;
  const core = core_(w);
  return /^(?:[A-Z]{1,2}|[0-9][A-Z]{1,2}|[A-Z][0-9])[0-9]{1,2}[A-Z]{1,4}$/.test(core) || /^[A-Z][0-9][A-Z][0-9]?[A-Z]{1,3}$/.test(core);
}
const core_ = (w) => w.split('/').sort((a, b) => b.length - a.length)[0];
export function hasCountry(call) {
  const c = core_(call);
  for (let n = 1; n <= c.length; n++) if (PREFIX.has(c.slice(0, n))) return true;
  return false;
}
export function callInWord(word, isValid) {
  const w = String(word || '').toUpperCase();
  const score = (c) => (looksLikeCall(c) ? Number(isValid(c)) || 0 : 0);
  if (score(w) > 0) return { call: w, from: 0, to: w.length };
  let best = null;
  for (let a = 0; a <= 3; a++) {
    for (let b = 0; b <= 2; b++) {
      if (!a && !b) continue;
      const c = w.slice(a, w.length - b);
      if (c.length < 4 || c.startsWith('/') || c.endsWith('/')) continue;
      let sc = score(c);
      if (sc === 1 && !/^[0-9?]*$/.test(w.slice(0, a) + w.slice(w.length - b))) sc = 0;
      if (sc > 0 && (!best || sc > best.sc || (sc === best.sc && c.length > best.call.length))) best = { call: c, from: a, to: w.length - b, sc };
    }
  }
  return best;
}
// an abbreviation, activity, contest word or a cut number (5NN, ENN, A4), punctuation round it ignored
export function isAbbr(word) {
  const w = String(word || '').toUpperCase();
  const b = w.replace(/^[.,:;!"'()]+|[.,:;!?"'()]+$/g, '');
  if (ABBR.has(w) || ABBR.has(b)) return true;
  return (/^[5E][1-9N][1-9N]$/.test(b) && /[EN]/.test(b)) || (/^[0-9TONAEUVBD]{2,4}$/.test(b) && /\d/.test(b) && /[TONAEUVBD]/.test(b));
}
// the error sign heard as letters: one word of only S, H and 5 with at least 8 dots
const DOTS = { S: 3, H: 4, 5: 5 };
export function isErrorWord(txt) {
  const t = String(txt || '').toUpperCase();
  if (t === '<HH>') return true;
  if (t.length < 2 || t.length > 4 || ![...t].every((ch) => DOTS[ch]) || !/[SH]/.test(t)) return false;
  return [...t].reduce((s, ch) => s + DOTS[ch], 0) >= 8;
}

// add(span, ch) for every character put in the text; endWord() at a pause; clear() when the text is wiped.
export function createMarkup(ownCall) {
  let word = [];
  let done = []; // the last words, for the error sign
  let prev = '';
  let seen = new Map(); // call -> how often, and its pieces of text
  const strike = (spans) => (spans || []).forEach((s) => s.classList.add('w-weg'));
  const wrap = (spans, cls) => {
    const box = document.createElement('span');
    box.className = cls;
    spans[0].before(box);
    box.append(...spans);
    return box;
  };
  // the letters from..to of the word (a prosign is one piece of several characters)
  const part = (spans, from, to) => {
    let pos = 0;
    return spans.filter((s) => {
      const at = pos;
      pos += s.textContent.length;
      return at >= from && pos <= to;
    });
  };
  function endWord() {
    const spans = word;
    word = [];
    if (!spans.length || !spans[0].isConnected) return;
    const txt = spans.map((s) => s.textContent).join('').toUpperCase();
    if (isErrorWord(txt)) {
      spans.forEach((s) => s.classList.add('w-hh'));
      strike(done.pop());
      return;
    }
    done.push(spans);
    if (done.length > 20) done.shift();
    const before = prev;
    prev = txt;
    const me = ownCall();
    if (me && txt.split('/').includes(me)) return void wrap(spans, 'w-me');
    const after = before === 'CQ' ? txt : txt.length > 2 && txt.startsWith('CQ') ? txt.slice(2) : '';
    if (CQ_WORDS.has(after)) return void wrap(spans, `w-cq${ABBR.has(after) && after.length > 2 ? ' w-geel' : ''}`); // TEST, POTA: yellow too; DX, EU: not
    const hit = callInWord(txt, (c) => (seen.has(c) ? 2 : hasCountry(c) ? 1 : 0));
    if (hit) {
      const p = part(spans, hit.from, hit.to);
      if (!p.length) return;
      const o = seen.get(hit.call) || { n: 0, first: null };
      const box = wrap(p, `w-call${o.n ? '' : ' w-once'}`);
      if (o.n++ === 0) o.first = box;
      else if (o.first) {
        o.first.classList.remove('w-once');
        o.first = null;
      }
      seen.set(hit.call, o);
      return;
    }
    if (isAbbr(txt)) wrap(spans, 'w-abbr');
  }
  return {
    add(span, ch) {
      if (/^\s$/.test(ch)) return endWord();
      if (ch === '<HH>') {
        span.classList.add('w-hh');
        const own = word;
        word = [];
        strike(own.length ? own : done.pop());
        return;
      }
      word.push(span);
    },
    endWord,
    clear() {
      word = [];
      done = [];
      prev = '';
      seen = new Map();
    },
  };
}
