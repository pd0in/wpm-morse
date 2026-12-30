// The colour themes of the transceiver panel of DX Station (Richard, 30 Dec 2026: "dezelfde thema's als in dxstation").
// The names are colours, not brands: 'yaesu' there is "Grijs en oranje" here. The colours are in css/thema.css, made by
// proef/maak-themas.mjs, on <html data-theme="...">.
export const THEMES = ['yaesu', 'zwartblauw', 'amber', 'green', 'ice', 'night', 'diepblauw', 'zeegroen', 'neon'];
export const themeOf = (choice) => (THEMES.includes(choice) ? choice : 'yaesu');

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((x, i) => x + k * (b[i] - x));
// waterfall: from the background through the scope colour and the accent to nearly white
export function fallStops(back, scope, accent, top) {
  const [b, s, a, t] = [back, scope, accent, top].map(rgb);
  return [[0, b], [0.35, mix(b, s, 0.35)], [0.65, s], [0.85, a], [1, mix(a, t, 0.85)]];
}
// level 0..1 -> [red, green, blue]
export function fallColor(stops, v) {
  v = Math.max(0, Math.min(1, v));
  for (let i = 1; i < stops.length; i++) {
    const [p, a] = stops[i - 1];
    const [q, b] = stops[i];
    if (v <= q) return mix(a, b, (v - p) / (q - p));
  }
  return stops[stops.length - 1][1];
}

// apply(choice): puts the theme on the page and returns its colours for the waterfall
export function applyTheme(choice) {
  const root = document.documentElement;
  root.dataset.theme = themeOf(choice);
  const css = getComputedStyle(root);
  const c = (name) => css.getPropertyValue(`--${name}`).trim();
  document.querySelector('meta[name=theme-color]').content = c('bg');
  return { back: c('fall'), mark: c('amber'), stops: fallStops(c('fall'), c('scope'), c('amber'), c('strong')) };
}
