// What the CW pane tells about the signal it hears (Richard, 6 Nov 2026): morse, a tone without morse, noise, or a radio
// that is not in CW at all (SSB: a voice is not morse). Pure, for the tests; the pane (cw-pane.js) shows it.
//
// Honest limit: the decoder cannot tell a voice from other noise. "Geluid, maar geen CW" is said when there is sound
// with a clear level but no morse for a while; whether it is a voice (SSB), a carrier or interference is for you to hear.

export const NO_CW_AFTER_S = 8; // seconds of sound without morse before it is called "geen CW"

// s: the decoder's status {morse, level (0-1), snrDb}. ctx: {quietSecs: seconds since morse was last heard,
// radio: {cw: bool, name: 'USB'} (optional: where the radio is)}. Returns {kind, text}; text '' = nothing to say.
export function signalNote(s, ctx = {}) {
  const radio = ctx.radio;
  if (radio && radio.cw === false) {
    return { kind: 'mode', text: `De radio staat op ${radio.name || 'een andere stand'}, niet op CW. De decoder leest alleen CW, geen stem (SSB).` };
  }
  if (s && s.morse) return { kind: 'morse', text: '' };
  const quiet = Number(ctx.quietSecs) || 0;
  const sound = Boolean(s) && s.level > 0.05 && s.snrDb > 9;
  if (sound && quiet >= NO_CW_AFTER_S) return { kind: 'nocw', text: 'Geluid, maar geen CW-signaal. Is dit een stem (SSB) of storing? Stem af op een CW-station.' };
  if (sound) return { kind: 'tone', text: 'Toon gehoord, nog geen morse' };
  return { kind: 'noise', text: 'Geen morse, alleen ruis' };
}

// The speed as shown: the measured WPM while there is morse; without morse the last measured one, dimmed (stale).
// Returns {text, stale, last}: pass `last` back in next time.
export function wpmDisplay(s, last = null) {
  const w = s && typeof s.wpm === 'number' && s.wpm > 0 ? Math.round(s.wpm) : null;
  if (s && s.morse && w) return { text: String(w), stale: false, last: w };
  return { text: last ? String(last) : '--', stale: Boolean(last), last };
}

// ---------- the signal line (Richard 24 Dec 2026: "een indicatie... of daar fading op het signaal aanwezig is. Of
// ruis. Te veel ruis. Slecht handschrift") ----------
// Why reading is hard right now, so a bad decode is seen to be the signal and not the program. Only shown, it never
// changes the decoder or the text. One note at a time, the worst first: noise > QSB > fist > speed.
export const QUALITY_WINDOW_S = 10; // the marks of the last 10 s
const db = (q) => 20 * Math.log10(Math.max(q, 1e-3));
const med = (a) => {
  if (!a.length) return 0;
  const b = [...a].sort((x, y) => x - y);
  return b[Math.floor(b.length / 2)];
};
const pct = (a, p) => {
  const b = [...a].sort((x, y) => x - y);
  return b[Math.min(b.length - 1, Math.max(0, Math.round(p * (b.length - 1))))];
};
const cv = (a) => {
  const m = a.reduce((s, x) => s + x, 0) / a.length;
  return m > 0 ? Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length) / m : 0;
};

export const QUALITY_TEXT = {
  good: { word: 'signaal goed', title: 'Het signaal is goed te lezen.' },
  noise: { word: 'veel ruis', title: 'Het signaal komt maar net boven de ruis uit: de decoder kan letters missen of verkeerd lezen. Een smaller filter of de ruisonderdrukking van de radio kan helpen.' },
  qsb: { word: 'QSB (fading)', title: 'Het signaal zakt weg en komt terug (QSB): in de zwakke stukken kan de decoder letters missen.' },
  fist: { word: 'onregelmatig seinen', title: 'De punten en strepen zijn ongelijk van lengte (handsleutel of bug): de decoder kan letters verwisselen.' },
  fast: { word: 'hoog tempo', title: 'Er wordt erg snel geseind (meer dan 35 WPM): de decoder kan letters missen.' },
};

// One look at the signal. q: status.quality {marks [{dur, level, at}], gaps [s], dot, now}; s: the status (morse, wpm).
// Returns {kind: 'good'|'noise'|'qsb'|'fist'|'fast'|'', medDb, spreadDb, ...} ('' = too little to say).
export function qualityLook(q, s) {
  if (!s || !s.morse || !q || !q.dot) return { kind: '' };
  const from = (q.now || 0) - QUALITY_WINDOW_S;
  const marks = (q.marks || []).filter((m) => m.at >= from);
  if (marks.length < 8) return { kind: '' };
  const lv = marks.map((m) => db(m.level));
  const medDb = med(lv);
  const dahs = marks.filter((m) => m.dur >= 2 * q.dot);
  const dits = marks.filter((m) => m.dur < 2 * q.dot);
  // fading: the spread of the dash levels (dots are short, their level comes out lower), else of all marks
  const base = dahs.length >= 5 ? dahs.map((m) => db(m.level)) : lv;
  const spreadDb = pct(base, 0.9) - pct(base, 0.1);
  const ditCv = dits.length >= 6 ? cv(dits.map((m) => m.dur)) : 0;
  const ratio = dits.length >= 6 && dahs.length >= 4 ? med(dahs.map((m) => m.dur)) / med(dits.map((m) => m.dur)) : 3;
  const out = { medDb, spreadDb, ditCv, ratio };
  if (medDb < 18) return { kind: 'noise', ...out };
  if (spreadDb > 9) return { kind: 'qsb', ...out };
  if (medDb >= 24 && (ditCv > 0.3 || ratio < 2.0 || ratio > 4.5)) return { kind: 'fist', ...out };
  if (s.wpm && s.wpm > 35) return { kind: 'fast', ...out };
  return { kind: 'good', ...out };
}

// Steady over time: a note shows after it was seen 3 s in a row, and goes after 5 s without it. No blinking.
export function createQualityTracker({ showS = 3, hideS = 5 } = {}) {
  let shown = '';
  let cand = '';
  let candAt = 0;
  let lastSeen = 0;
  return {
    // nowS: seconds (any clock). Returns {kind, word, title}; kind '' = nothing (no morse: signalNote speaks then).
    update(q, s, nowS) {
      const k = qualityLook(q, s).kind;
      if (k && k !== 'good') {
        if (k !== cand) {
          cand = k;
          candAt = nowS;
        }
        if (k === shown) lastSeen = nowS;
        else if (nowS - candAt >= showS) {
          shown = k;
          lastSeen = nowS;
        }
      } else {
        cand = k;
        candAt = nowS;
      }
      if (shown && shown !== 'good' && nowS - lastSeen >= hideS) shown = '';
      if (!shown && k === 'good') shown = 'good';
      if (!k && shown === 'good') shown = '';
      if (!shown && !k) return { kind: '', word: '', title: '' };
      const kind = shown || 'good';
      return { kind, ...QUALITY_TEXT[kind] };
    },
    reset() {
      shown = cand = '';
    },
  };
}
