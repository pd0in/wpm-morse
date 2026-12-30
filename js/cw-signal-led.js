// One LED bar under the received CW text (Richard, 26 Dec 2026: "1 lange led ... van links naar rechts ... net als een
// soort VU-meter", loose blocks): how far the station stands above the noise. It keeps standing between dots and dashes
// (26 Dec 2026: "iets meer constanter ... iets sneller"), follows fading at once and only falls when the station stops.
// A peak block stays on the highest point for a moment. Not the S-meter: a strong station in strong noise stays on the left.
// The colours change where the words of the signal line change (cw-signal.js): red = "veel ruis" (below 18 dB).
// Copy of js/cw-signal-led.js of DX Station; only this small helper stands in for its ui.js.
const el = (tag, attrs) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};

export const BLOCKS = 12; // 4 red, 4 amber, 4 green (Richard, 26 Dec 2026: "wel heel lang ... 4 lampjes per kleur")
export const RED_TO = 1 / 3;
export const AMBER_TO = 2 / 3;
const SCALE = [[0, 0], [18, RED_TO], [24, AMBER_TO], [40, 1]]; // dB above the noise -> place on the bar
const PEAK_HOLD_S = 0.9;
const PEAK_FALL = 0.6; // of the bar per second
const FRESH_S = 1.2; // no dot or dash for so long (longer than a word space at 12 WPM): the station stopped
const LAST_MARKS = 5; // the middle one of the last few marks, so one wrong mark does not make it jump
const SILENT_MS = 1500; // no status at all any more (sound stopped): dark

export function ledPos(db) {
  if (!Number.isFinite(db) || db <= 0) return 0;
  for (let i = 1; i < SCALE.length; i++) {
    const [a, pa] = SCALE[i - 1];
    const [b, pb] = SCALE[i];
    if (db <= b) return pa + ((db - a) / (b - a)) * (pb - pa);
  }
  return 1;
}

// dB above the noise of the last dots and dashes; null without Morse (a voice, a carrier or noise never fills the bar)
export function markDb(s) {
  if (!s || !s.morse || !s.quality) return null;
  const { marks = [], now = 0 } = s.quality;
  const last = marks[marks.length - 1];
  if (!last || now - last.at > FRESH_S) return null;
  const levels = marks.slice(-LAST_MARKS).filter((m) => m.level > 0 && now - m.at <= 2 * FRESH_S).map((m) => m.level).sort((a, b) => a - b);
  return levels.length ? 20 * Math.log10(levels[levels.length >> 1]) : null;
}

// The movement: quick up, slower down, the peak held and then falling. Pure; dt in seconds.
export function createLedMotion() {
  let level = 0;
  let peak = 0;
  let held = 0;
  return {
    step(goal, seconds) {
      // a frame's time stamp can lie just before the wake-up: never step back (the bar would go below zero)
      const dt = Math.max(0, seconds) || 0;
      level += (goal - level) * (1 - Math.exp(-dt / (goal > level ? 0.05 : 0.15)));
      if (Math.abs(goal - level) < 0.002) level = goal;
      if (level >= peak) {
        peak = level;
        held = 0;
      } else {
        held += dt;
        if (held > PEAK_HOLD_S) peak = Math.max(level, peak - dt * PEAK_FALL);
      }
      return { level, peak, rest: level === goal && peak === level };
    },
  };
}

// Returns {el, status(s), destroy}. Runs only while something moves and the bar is in view.
export function createSignalLed() {
  const root = el('div', { class: 'cw-q-led', 'aria-hidden': 'true' });
  const motion = createLedMotion();
  const blocks = Array.from({ length: BLOCKS }, (_, i) => el('i', { class: (i + 0.5) / BLOCKS < RED_TO ? 'r' : (i + 0.5) / BLOCKS < AMBER_TO ? 'a' : 'g' }));
  root.append(...blocks);
  let lit = 0;
  let mark = -1;
  let db = null;
  let silent = 0;
  let raf = 0;
  let was = 0;
  function paint(level, peak) {
    const n = Math.round(level * blocks.length);
    const m = peak > 0.02 ? Math.min(blocks.length - 1, Math.round(peak * blocks.length)) : -1;
    if (n === lit && m === mark) return;
    for (let i = Math.min(n, lit); i < Math.max(n, lit); i++) blocks[i].classList.toggle('on', i < n);
    if (m !== mark) {
      if (blocks[mark]) blocks[mark].classList.remove('pk');
      if (blocks[m]) blocks[m].classList.add('pk');
    }
    lit = n;
    mark = m;
  }
  function frame(t) {
    raf = 0;
    const dt = Math.min(2, Math.max(0, t - was) / 1000);
    was = t;
    const r = motion.step(db !== null ? ledPos(db) : 0, dt);
    paint(r.level, r.peak);
    if (!r.rest && root.isConnected) raf = requestAnimationFrame(frame);
  }
  const wake = () => {
    if (raf || !root.offsetParent) return;
    was = performance.now();
    raf = requestAnimationFrame(frame);
  };
  return {
    el: root,
    status(s) {
      db = markDb(s);
      clearTimeout(silent);
      if (db !== null) {
        silent = setTimeout(() => {
          db = null;
          wake();
        }, SILENT_MS);
      }
      if (db !== null || lit || mark >= 0) wake();
    },
    destroy() {
      clearTimeout(silent);
      if (raf) cancelAnimationFrame(raf);
    },
  };
}
