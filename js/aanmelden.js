// Aanmelden (Richard, 30 Dec 2026: "ik wil graag bijhouden waar mijn appjes gebruikt worden"; verplicht, zonder code, met een
// geldig e-mailadres). First start: callsign and e-mail, then the app goes on; a mail asks to confirm the address. Without
// internet the app works and the registration is sent later. The server is a Google script: ~/DXstation-V3/aanmelden/.
// SERVER empty = the whole registration is off (nothing asked, nothing sent).
import { t } from './taal.js';

const SERVER = '';
const APP = 'WPM Morse';
const MONTH = 30 * 86400000;

const CALL_RE = /^(?=[A-Z0-9]{0,2}[A-Z])[A-Z0-9]{1,3}[0-9][A-Z0-9]{0,4}[A-Z]$/; // the same rules as Code.gs
const MAIL_RE = /^[a-z0-9][a-z0-9._%+'-]*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;
export function cleanCall(s) {
  const c = String(s || '').toUpperCase().replace(/\s+/g, '');
  if (c === 'SWL' || /^[A-Z]{1,3}-?\d{2,6}$/.test(c)) return c;
  const part = c.split('/').sort((a, b) => b.length - a.length)[0];
  return c.length <= 20 && /^[A-Z0-9/]+$/.test(c) && CALL_RE.test(part) ? c : '';
}
export function cleanEmail(s) {
  const m = String(s || '').trim().toLowerCase();
  return m.length <= 120 && MAIL_RE.test(m) && !m.includes('..') ? m : '';
}
// a typing error in a well-known provider: the address that was probably meant, else ''
const TYPO = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.co': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'icloud.con': 'icloud.com', 'iclod.com': 'icloud.com', 'ziggo.n': 'ziggo.nl' };
export function mailTypo(email) {
  const [name, host] = String(email).split('@');
  return TYPO[host] ? `${name}@${TYPO[host]}` : '';
}
// what has to be sent now: 'aanmelden' | 'melden' | ''
export function due(reg, now) {
  if (!reg || !reg.call) return '';
  if (!reg.sent) return 'aanmelden';
  return reg.monthly && !reg.gone && now - (reg.last || 0) > MONTH ? 'melden' : '';
}
// only on this computer another server can be tried
export function serverUrl(loc) {
  const test = new URLSearchParams(loc.search).get('aanmeld') || '';
  return loc.hostname === 'localhost' && /^http:\/\/localhost:\d+\//.test(test) ? test : SERVER;
}
function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const h = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  return h.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

export function initRegistration({ get, put, version, call, onCall }) {
  const url = serverUrl(location);
  const $ = (id) => document.getElementById(id);
  const dlg = $('reg');
  $('reg-info').hidden = !url;
  if (!url) return;
  let reg = get('meld', null);
  let must = false; // the first time: the window stays until it is filled in
  let busy = false;
  const save = () => put('meld', reg);

  async function send() {
    const kind = due(reg, Date.now());
    if (!kind || busy || navigator.onLine === false) return;
    busy = true;
    const sent = reg;
    const base = { soort: kind, id: reg.id, app: APP, versie: version };
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 30000);
    try {
      // text/plain: a Google script does not answer the question a browser asks first for JSON
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(kind === 'aanmelden' ? { ...base, call: reg.call, email: reg.email } : base), signal: stop.signal });
      const a = await r.json();
      if (reg !== sent) return; // changed meanwhile: the next round sends the new one
      if (a.ok) reg = { ...reg, sent: true, nr: a.nr, last: Date.now() };
      else if (a.weg) reg = { ...reg, gone: true, email: '' }; // deleted by the user: the app keeps working and stays silent
      else if (a.fout === 'roepnaam' || a.fout === 'email') return void open(true);
      save();
    } catch {
      /* no internet or no answer: later again */
    } finally {
      clearTimeout(timer);
      busy = false;
      if (reg !== sent && due(reg, Date.now()) === 'aanmelden') setTimeout(send, 500);
    }
  }

  function open(first) {
    must = first;
    $('reg-call').value = (reg && reg.call) || cleanCall(call);
    $('reg-mail').value = (reg && reg.email) || '';
    $('reg-month').checked = Boolean(reg && reg.monthly);
    $('reg-err').textContent = '';
    $('reg-cancel').hidden = first;
    if (!dlg.open) dlg.showModal();
  }
  function error(text, field) {
    $('reg-err').textContent = text;
    if (field) field.focus();
  }
  let askedFor = '';
  $('reg-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const c = cleanCall($('reg-call').value);
    if (!c) return error(t('Dit is geen geldige roepnaam. Heb je er geen, vul dan SWL in.'), $('reg-call'));
    const m = cleanEmail($('reg-mail').value);
    if (!m) return error(t('Dit is geen geldig e-mailadres.'), $('reg-mail'));
    const typo = mailTypo(m);
    if (typo && askedFor !== m) {
      askedFor = m; // the second time the address is taken as it is
      return error(t('Bedoel je {adres}? Klopt het zo, tik dan nog eens.', { adres: typo }), $('reg-mail'));
    }
    const same = reg && reg.sent && !reg.gone && reg.call === c && reg.email === m;
    reg = { ...(reg || {}), id: (reg && reg.id) || newId(), call: c, email: m, monthly: $('reg-month').checked, sent: Boolean(same), gone: false };
    save();
    must = false;
    dlg.close();
    onCall(c);
    send();
    return undefined;
  });
  dlg.addEventListener('cancel', (e) => must && e.preventDefault());
  dlg.addEventListener('close', () => must && dlg.showModal());
  $('reg-cancel').addEventListener('click', () => dlg.close());
  $('reg-edit').addEventListener('click', () => {
    $('settings').close();
    open(false);
  });
  $('cog').addEventListener('click', () => {
    $('reg-who').textContent = !reg ? '' : reg.gone ? t('Je gegevens zijn verwijderd.') : reg.nr ? t('{call}, gebruiker {nr}', { call: reg.call, nr: reg.nr }) : reg.call;
  });
  window.addEventListener('online', send);
  if (!reg || !reg.call) open(true);
  else send();
}
