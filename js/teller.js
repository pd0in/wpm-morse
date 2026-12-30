// A count per country without names (Richard, 30 Dec 2026: "ik wil graag weten waar de app gebruikt wordt").
const DAY_LEN = 10; // yyyy-mm-dd
export const dayOf = (ms) => new Date(ms).toISOString().slice(0, DAY_LEN);

// GoatCounter (goatcounter.com, servers in the EU, no cookies, no IP address kept): one count per day per device, only from the
// real address of the app. COUNTER = the name of Richard's account there; empty = nothing is counted.
const COUNTER = 'pd0in';
export function countUrl(code, now) {
  return /^[a-z0-9-]+$/.test(code) ? `https://${code}.goatcounter.com/count?p=/wpm-morse&rnd=${now}` : '';
}
// a failed count (offline, or the server drops the connection) is tried again every few minutes while the app is open
export function countVisit({ get, put }, tries = 6) {
  const now = Date.now();
  const url = countUrl(COUNTER, now);
  if (!url || location.hostname !== 'pd0in.github.io' || navigator.onLine === false || get('geteld', '') === dayOf(now)) return;
  const img = new Image();
  img.referrerPolicy = 'no-referrer';
  img.onload = () => put('geteld', dayOf(now));
  img.onerror = () => tries > 1 && setTimeout(() => countVisit({ get, put }, tries - 1), 180000);
  img.src = url;
}
